import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
} from './_helpers.js';

const DATA_FILE = path.join(process.cwd(), '.familyshield-store.json');
const TMP_FAMILY_FILE = path.join(os.tmpdir(), '.familyshield-store.json');
const sseClientsByGroup = new Map(); // groupId => Set<res>

function getFamilySecret() {
  const secret = process.env.FAMILY_TOKEN_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return secret;
}

function loadStore() {
  for (const file of [DATA_FILE, TMP_FAMILY_FILE]) {
    try {
      if (fs.existsSync(file)) {
        const raw = fs.readFileSync(file, 'utf8');
        const parsed = JSON.parse(raw);
        return {
          users: parsed.users || {},
          groups: parsed.groups || {},
          invites: parsed.invites || [],
        };
      }
    } catch {
      // Try next file
    }
  }
  return { users: {}, groups: {}, invites: [] };
}

let store = loadStore();

function saveStore() {
  for (const file of [DATA_FILE, TMP_FAMILY_FILE]) {
    try {
      fs.writeFileSync(file, JSON.stringify(store, null, 2), 'utf8');
      return;
    } catch {
      // Ignore read-only filesystem and fall back to /tmp
    }
  }
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
}

function signToken(payload) {
  const secret = getFamilySecret();
  if (!secret) return null;
  const enriched = {
    ...payload,
    jti: crypto.randomUUID(),
    iat: Date.now(),
  };
  const data = Buffer.from(JSON.stringify(enriched)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  const secret = getFamilySecret();
  if (!secret) return null;
  const [data, sig] = String(token || '').split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getAuthUser(req) {
  const authHeader = req.headers?.authorization || '';
  const urlObj = new URL(req.url || '/', 'http://localhost');
  const rawToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : urlObj.searchParams.get('token') || '';
  const decoded = verifyToken(rawToken);
  if (!decoded?.userId) return null;
  const user = store.users[decoded.userId];
  if (!user) return null;
  user.lastActiveAt = new Date().toISOString();
  return user;
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    relationship: u.relationship || 'Family Member',
    contact: u.contact || '',
    role: u.role || 'Member',
    groupId: u.groupId || null,
    lastActiveAt: u.lastActiveAt,
    isOnline: Date.now() - Date.parse(u.lastActiveAt || 0) < 120000,
  };
}

function buildGroupSnapshotForUser(user) {
  const pendingInvites = store.invites.filter(
    (inv) => inv.targetEmail.toLowerCase() === user.email.toLowerCase() && inv.status === 'PENDING'
  );

  if (!user.groupId || !store.groups[user.groupId]) {
    return {
      user: sanitizeUser(user),
      group: null,
      pendingInvites,
    };
  }

  const group = store.groups[user.groupId];
  const now = Date.now();
  const activeLocations = Object.values(group.locations || {}).filter((loc) => {
    if (!loc.enabled) return false;
    if (loc.expiresAt && now > Date.parse(loc.expiresAt)) return false;
    return true;
  });

  const members = group.memberIds
    .map((id) => store.users[id])
    .filter(Boolean)
    .map(sanitizeUser);

  return {
    user: sanitizeUser(user),
    pendingInvites,
    group: {
      id: group.id,
      name: group.name,
      inviteCode: group.inviteCode,
      createdAt: group.createdAt,
      members,
      sosAlerts: group.sosAlerts || [],
      scamAlerts: group.scamAlerts || [],
      checkIns: group.checkIns || [],
      chatMessages: group.chatMessages || [],
      timeline: group.timeline || [],
      locations: activeLocations,
      auditLog: group.auditLog || [],
    },
  };
}

function addTimeline(group, text) {
  group.timeline = [
    {
      id: `TL-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      at: new Date().toISOString(),
      text,
    },
    ...(group.timeline || []).slice(0, 49),
  ];
}

function addAudit(group, actor, action, detail) {
  group.auditLog = [
    {
      id: `AUD-${Date.now()}`,
      at: new Date().toISOString(),
      actor: actor.name,
      role: actor.role,
      action,
      detail,
    },
    ...(group.auditLog || []).slice(0, 49),
  ];
}

function broadcastGroupUpdate(groupId) {
  const clients = sseClientsByGroup.get(groupId);
  if (!clients) return;
  for (const client of clients) {
    const user = store.users[client._familyUserId];
    if (!user || user.groupId !== groupId) continue;
    const payload = JSON.stringify(buildGroupSnapshotForUser(user));
    try {
      client.write(`event: state_update\ndata: ${payload}\n\n`);
    } catch {
      clients.delete(client);
    }
  }
}

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const urlObj = new URL(req.url || '/', 'http://localhost');
  const action = urlObj.searchParams.get('action') || '';

  if (['register', 'login'].includes(action) && !getFamilySecret()) {
    return sendJson(res, 503, {
      error:
        'FamilyShield authentication requires FAMILY_TOKEN_SECRET (min 16 characters) in server environment variables.',
      code: 'FAMILY_SECRET_NOT_CONFIGURED',
    });
  }

  // SSE Real-Time Stream
  if (req.method === 'GET' && action === 'stream') {
    const user = getAuthUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'Unauthorized SSE stream.', code: 'UNAUTHORIZED' });
    }
    if (!user.groupId) {
      return sendJson(res, 400, { error: 'Join or create a family group first.', code: 'NO_GROUP' });
    }

    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    res._familyUserId = user.id;
    if (!sseClientsByGroup.has(user.groupId)) {
      sseClientsByGroup.set(user.groupId, new Set());
    }
    sseClientsByGroup.get(user.groupId).add(res);

    res.write(`event: state_update\ndata: ${JSON.stringify(buildGroupSnapshotForUser(user))}\n\n`);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
      }
    }, 20000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClientsByGroup.get(user.groupId)?.delete(res);
    });
    return;
  }

  if (req.method === 'GET' && action === 'state') {
    const user = getAuthUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'Authentication required.', code: 'UNAUTHORIZED' });
    }
    saveStore();
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
  }

  if (!(await enforceRateLimit(req, res, `family:${action || 'post'}`, 45, 60_000))) {
    return;
  }

  let body;
  try {
    body = await readRequestBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message, code: err.code || 'BAD_REQUEST' });
  }

  // Account Registration
  if (action === 'register') {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const relationship = String(body.relationship || 'Family Member').trim();
    const contact = String(body.contact || '').trim();

    if (!name || !email || password.length < 4) {
      return sendJson(res, 400, {
        error: 'Name, valid email, and password (min 4 chars) are required.',
        code: 'INVALID_REGISTRATION',
      });
    }

    const exists = Object.values(store.users).some((u) => u.email === email);
    if (exists) {
      return sendJson(res, 409, { error: 'An account with this email already exists.', code: 'EMAIL_EXISTS' });
    }

    const id = `USR-${crypto.randomUUID().slice(0, 8)}`;
    const user = {
      id,
      name,
      email,
      passwordHash: hashPassword(password),
      relationship,
      contact,
      role: 'Member',
      groupId: null,
      lastActiveAt: new Date().toISOString(),
    };
    store.users[id] = user;
    saveStore();

    const token = signToken({ userId: id, exp: Date.now() + 7 * 86400000 });
    return sendJson(res, 201, { token, ...buildGroupSnapshotForUser(user) });
  }

  // Account Login
  if (action === 'login') {
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = Object.values(store.users).find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
    }
    user.lastActiveAt = new Date().toISOString();
    saveStore();

    const token = signToken({ userId: user.id, exp: Date.now() + 7 * 86400000 });
    return sendJson(res, 200, { token, ...buildGroupSnapshotForUser(user) });
  }

  // All remaining actions require authentication
  const user = getAuthUser(req);
  if (!user) {
    return sendJson(res, 401, { error: 'Authentication required.', code: 'UNAUTHORIZED' });
  }

  if (action === 'delete-account') {
    if (user.groupId && store.groups[user.groupId]) {
      const grp = store.groups[user.groupId];
      grp.memberIds = grp.memberIds.filter((id) => id !== user.id);
      if (grp.locations) delete grp.locations[user.id];
      addTimeline(grp, `${user.name} deleted their account and left the group.`);
      broadcastGroupUpdate(grp.id);
    }
    delete store.users[user.id];
    saveStore();
    return sendJson(res, 200, { deleted: true });
  }

  if (action === 'create-group') {
    const groupName = String(body.groupName || `${user.name}'s Family`).trim();
    const groupId = `GRP-${crypto.randomUUID().slice(0, 8)}`;
    const inviteCode = `FAM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    user.role = 'Admin';
    user.groupId = groupId;
    store.groups[groupId] = {
      id: groupId,
      name: groupName,
      inviteCode,
      createdAt: new Date().toISOString(),
      memberIds: [user.id],
      sosAlerts: [],
      scamAlerts: [],
      checkIns: [],
      chatMessages: [],
      timeline: [],
      locations: {},
      auditLog: [],
    };
    addTimeline(store.groups[groupId], `${user.name} created family group "${groupName}".`);
    addAudit(store.groups[groupId], user, 'CREATE_GROUP', groupName);
    saveStore();
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'join-code') {
    const code = String(body.inviteCode || '').trim().toUpperCase();
    const group = Object.values(store.groups).find((g) => g.inviteCode === code);
    if (!group) {
      return sendJson(res, 404, { error: 'Invalid or expired family invitation code.', code: 'INVALID_CODE' });
    }
    if (!group.memberIds.includes(user.id)) {
      group.memberIds.push(user.id);
    }
    user.groupId = group.id;
    user.role = body.role === 'Emergency Contact' ? 'Emergency Contact' : 'Member';
    addTimeline(group, `${user.name} (${user.relationship}) joined the family group.`);
    addAudit(group, user, 'JOIN_GROUP', `Joined via invite code ${code}`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'respond-invite') {
    const inviteId = String(body.inviteId || '');
    const accept = Boolean(body.accept);
    const inv = store.invites.find(
      (i) => i.id === inviteId && i.targetEmail.toLowerCase() === user.email.toLowerCase()
    );
    if (!inv) {
      return sendJson(res, 404, { error: 'Invitation not found.', code: 'INVITE_NOT_FOUND' });
    }
    inv.status = accept ? 'ACCEPTED' : 'REJECTED';
    if (accept && store.groups[inv.groupId]) {
      const grp = store.groups[inv.groupId];
      if (!grp.memberIds.includes(user.id)) grp.memberIds.push(user.id);
      user.groupId = grp.id;
      user.role = inv.role || 'Member';
      addTimeline(grp, `${user.name} accepted the family invitation.`);
      addAudit(grp, user, 'ACCEPT_INVITE', inv.id);
      broadcastGroupUpdate(grp.id);
    }
    saveStore();
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  // Group-scoped actions
  const group = user.groupId ? store.groups[user.groupId] : null;
  if (!group || !group.memberIds.includes(user.id)) {
    return sendJson(res, 403, { error: 'You are not a member of any private family group.', code: 'FORBIDDEN' });
  }

  if (action === 'send-invite') {
    if (user.role !== 'Admin') {
      return sendJson(res, 403, { error: 'Only family Admin can send invitations.', code: 'ADMIN_ONLY' });
    }
    const targetEmail = String(body.targetEmail || '').trim().toLowerCase();
    const role = ['Member', 'Emergency Contact'].includes(body.role) ? body.role : 'Member';
    if (!targetEmail) {
      return sendJson(res, 400, { error: 'Target email is required.', code: 'INVALID_EMAIL' });
    }
    const invite = {
      id: `INV-${crypto.randomUUID().slice(0, 6)}`,
      groupId: group.id,
      groupName: group.name,
      invitedBy: user.name,
      targetEmail,
      role,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    store.invites.push(invite);
    addAudit(group, user, 'SEND_INVITE', `Invited ${targetEmail} as ${role}`);
    saveStore();
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'remove-member') {
    if (user.role !== 'Admin') {
      return sendJson(res, 403, { error: 'Only family Admin can remove members.', code: 'ADMIN_ONLY' });
    }
    const targetId = String(body.targetUserId || '');
    if (targetId === user.id) {
      return sendJson(res, 400, { error: 'Admin cannot remove themselves; use Leave Group.', code: 'BAD_REQUEST' });
    }
    const targetUser = store.users[targetId];
    group.memberIds = group.memberIds.filter((id) => id !== targetId);
    if (group.locations) delete group.locations[targetId];
    if (targetUser && targetUser.groupId === group.id) {
      targetUser.groupId = null;
      targetUser.role = 'Member';
      addTimeline(group, `${targetUser.name} was removed from the family group by ${user.name}.`);
      addAudit(group, user, 'REMOVE_MEMBER', `Removed ${targetUser.name}`);
    }
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'leave-group') {
    group.memberIds = group.memberIds.filter((id) => id !== user.id);
    if (group.locations) delete group.locations[user.id];
    user.groupId = null;
    user.role = 'Member';
    addTimeline(group, `${user.name} left the family group.`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'trigger-sos') {
    const sos = {
      id: `SOS-${Date.now()}`,
      triggeredBy: user.name,
      triggeredById: user.id,
      relationship: user.relationship,
      note: String(body.note || 'Emergency SOS triggered! Please call or check in immediately.').trim(),
      location: body.location || null,
      status: 'Family notified',
      responders: [],
      createdAt: new Date().toISOString(),
    };
    group.sosAlerts = [sos, ...(group.sosAlerts || []).slice(0, 19)];
    addTimeline(group, `🚨 ${user.name} triggered an Emergency SOS alert.`);
    addAudit(group, user, 'TRIGGER_SOS', sos.id);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'ack-sos') {
    const sos = (group.sosAlerts || []).find((s) => s.id === body.sosId);
    if (!sos) return sendJson(res, 404, { error: 'SOS alert not found.' });
    const allowedStatuses = [
      'Someone is responding',
      'Member confirmed safe',
      'Emergency resolved',
    ];
    const nextStatus = allowedStatuses.includes(body.status)
      ? body.status
      : 'Someone is responding';
    sos.status = nextStatus;
    if (!sos.responders.includes(user.name)) {
      sos.responders.push(user.name);
    }
    addTimeline(group, `${user.name} updated SOS status: ${nextStatus}.`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'share-scam-alert') {
    const alert = {
      id: `ALT-${Date.now()}`,
      reportedBy: user.name,
      reportedById: user.id,
      riskLevel: String(body.riskLevel || 'HIGH'),
      riskScore: Number(body.riskScore || 75),
      scamType: String(body.scamType || 'Suspicious Activity'),
      verdictHeadline: String(body.verdictHeadline || 'Suspicious contact or message detected.'),
      recommendedActions: Array.isArray(body.recommendedActions) ? body.recommendedActions.slice(0, 4) : [],
      acknowledgedBy: [],
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    group.scamAlerts = [alert, ...(group.scamAlerts || []).slice(0, 29)];
    addTimeline(group, `${user.name} shared a ${alert.riskLevel} risk alert: ${alert.scamType}.`);
    addAudit(group, user, 'SHARE_SCAM_ALERT', `${alert.scamType} (${alert.riskLevel})`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'ack-alert') {
    const alert = (group.scamAlerts || []).find((a) => a.id === body.alertId);
    if (!alert) return sendJson(res, 404, { error: 'Alert not found.' });
    if (!alert.acknowledgedBy.includes(user.name)) {
      alert.acknowledgedBy.push(user.name);
      addTimeline(group, `${user.name} acknowledged ${alert.reportedBy}'s alert.`);
    }
    if (body.resolve) {
      alert.resolved = true;
      addTimeline(group, `${user.name} marked ${alert.scamType} alert as resolved.`);
    }
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'update-location') {
    const enabled = Boolean(body.enabled);
    if (!enabled) {
      if (group.locations) delete group.locations[user.id];
      addTimeline(group, `${user.name} turned OFF location sharing.`);
      saveStore();
      broadcastGroupUpdate(group.id);
      return sendJson(res, 200, buildGroupSnapshotForUser(user));
    }

    const durationMin = Number(body.durationMinutes);
    const expiresAt =
      Number.isFinite(durationMin) && durationMin > 0
        ? new Date(Date.now() + durationMin * 60000).toISOString()
        : null;

    group.locations = group.locations || {};
    group.locations[user.id] = {
      userId: user.id,
      name: user.name,
      enabled: true,
      latitude: Number(body.latitude),
      longitude: Number(body.longitude),
      precision: body.precision === 'GPS' ? 'GPS-Derived' : 'Approximate',
      updatedAt: new Date().toISOString(),
      expiresAt,
    };
    addTimeline(
      group,
      `${user.name} shared ${group.locations[user.id].precision.toLowerCase()} location${durationMin ? ` for ${durationMin} min` : ''}.`
    );
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'send-checkin') {
    const checkin = {
      id: `CHK-${Date.now()}`,
      requestedBy: user.name,
      prompt: String(body.prompt || 'Are you safe?').trim(),
      responses: [],
      createdAt: new Date().toISOString(),
    };
    group.checkIns = [checkin, ...(group.checkIns || []).slice(0, 19)];
    addTimeline(group, `${user.name} sent a safety check-in: "${checkin.prompt}"`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'respond-checkin') {
    const chk = (group.checkIns || []).find((c) => c.id === body.checkinId);
    if (!chk) return sendJson(res, 404, { error: 'Check-in not found.' });
    const respText = String(body.response || "I'm safe");
    chk.responses = [
      ...chk.responses.filter((r) => r.userId !== user.id),
      { userId: user.id, name: user.name, response: respText, at: new Date().toISOString() },
    ];
    addTimeline(group, `${user.name} responded to check-in: "${respText}".`);
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 200, buildGroupSnapshotForUser(user));
  }

  if (action === 'send-chat') {
    const text = String(body.text || '').trim();
    if (!text) return sendJson(res, 400, { error: 'Message cannot be empty.' });
    const msg = {
      id: `MSG-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      text: text.slice(0, 2000),
      incidentRef: body.incidentRef || null,
      readBy: [user.name],
      createdAt: new Date().toISOString(),
    };
    group.chatMessages = [...(group.chatMessages || []).slice(-49), msg];
    saveStore();
    broadcastGroupUpdate(group.id);
    return sendJson(res, 201, buildGroupSnapshotForUser(user));
  }

  if (action === 'ask-family-ai') {
    const question = String(body.question || '').trim();
    if (!question) return sendJson(res, 400, { error: 'Question is required.' });
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

    if (!apiKey) {
      return sendJson(res, 200, {
        engine: 'offline',
        answer:
          'Offline Family Guidance: Stay calm and pause before sending money or sharing OTPs. If someone threatens arrest on a video call, hang up immediately—police never conduct digital arrests. For financial fraud in India, call 1930 and report at https://cybercrime.gov.in/. (Note: BEWARE AI cannot contact police or banks automatically.)',
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: question }] }],
        config: {
          systemInstruction:
            'You are FAMILY AI inside BEWARE AI. Give calm, simple-English cyber-safety advice for Indian families. Include 1930 and cybercrime.gov.in for financial fraud. Never claim to contact police or banks automatically.',
          temperature: 0.3,
        },
      });
      return sendJson(res, 200, {
        engine: 'gemini',
        model,
        answer: response?.text?.trim() || 'Please call 1930 for urgent cyber fraud help.',
      });
    } catch {
      return sendJson(res, 200, {
        engine: 'offline',
        answer:
          'Gemini is currently unavailable. Please call 1930 for financial cyber fraud in India, never share OTPs/PINs, and verify any caller through official numbers.',
      });
    }
  }

  return sendJson(res, 400, { error: 'Unknown action.', code: 'UNKNOWN_ACTION' });
}
