import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
  isOriginAllowed,
} from './_helpers.js';
import {
  sanitizeText,
  validateUpiId,
  validateIfsc,
  validateBankAccount,
  validatePhoneNumber,
  validateSafeUrl,
} from '../src/utils/validators.js';
import {
  getStore,
  saveStore,
  hashIdentifier,
  mergeOrCreateReport,
  recordAuditLog,
  revokeTokenJti,
  isTokenJtiRevoked,
  getIntegrationHealth,
} from './_platformStore.js';
import { isSupabaseConfigured, supabaseFetch } from './_supabase.js';

function getRequiredAdminSecret() {
  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return secret;
}

function signAdminToken(username, role = 'ADMIN') {
  const secret = getRequiredAdminSecret();
  if (!secret) return null;

  const now = Date.now();
  const payload = {
    sub: username,
    role,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + 8 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

async function verifyAdminToken(req) {
  const secret = getRequiredAdminSecret();
  if (!secret) return null;

  const auth = req.headers?.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed?.exp || Date.now() > parsed.exp) return null;
    if (!['ADMIN', 'MODERATOR'].includes(parsed.role)) return null;
    if (await isTokenJtiRevoked(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadSanitizedFamilyOverview() {
  for (const file of [
    path.join(process.cwd(), '.familyshield-store.json'),
    path.join(os.tmpdir(), '.familyshield-store.json'),
  ]) {
    try {
      if (fs.existsSync(file)) {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        const groups = Object.values(parsed.groups || {});
        return {
          totalUsers: Object.keys(parsed.users || {}).length,
          totalGroups: groups.length,
          activeSosCount: groups.reduce(
            (acc, g) => acc + (g.sosAlerts || []).filter((s) => s.status !== 'Resolved').length,
            0
          ),
          recentGroups: groups.slice(0, 10).map((g) => ({
            id: g.id,
            name: g.name,
            memberCount: Array.isArray(g.memberIds) ? g.memberIds.length : 0,
            scamAlertCount: Array.isArray(g.scamAlerts) ? g.scamAlerts.length : 0,
            sosCount: Array.isArray(g.sosAlerts) ? g.sosAlerts.length : 0,
            createdAt: g.createdAt,
          })),
        };
      }
    } catch {
      // Skip unreadable file
    }
  }
  return { totalUsers: 0, totalGroups: 0, activeSosCount: 0, recentGroups: [] };
}

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (!isOriginAllowed(req)) {
    return sendJson(res, 403, { error: 'Origin not allowed.', code: 'FORBIDDEN_ORIGIN' });
  }

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const url = new URL(req.url, 'http://localhost');
  const action = url.searchParams.get('action') || '';
  const store = getStore();

  // Public feed (alerts & educational library — no sensitive admin or user data exposed)
  if (req.method === 'GET' && action === 'public-feed') {
    return sendJson(res, 200, {
      lastUpdated: store.lastUpdated,
      alerts: (store.alerts || []).filter((a) => a.active !== false),
      awarenessGuides: store.awarenessGuides || [],
      adminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim() && getRequiredAdminSecret()),
    });
  }

  // Public submission: user scam report with duplicate detection & rate limiting
  if (req.method === 'POST' && action === 'submit-report') {
    if (!(await enforceRateLimit(req, res, 'public-report', 12, 60_000))) return;

    let body;
    try {
      body = await readRequestBody(req);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const identifierType = ['upi', 'bank', 'phone', 'url'].includes(body.identifierType)
      ? body.identifierType
      : 'upi';
    const rawIdentifier = sanitizeText(body.identifier, 200);
    const category = sanitizeText(body.category || 'Suspected Fraud', 80);
    const summary =
      sanitizeText(body.summary, 600) ||
      `Suspected ${category} reported via BEWARE AI.`;

    if (!rawIdentifier) {
      return sendJson(res, 400, {
        error: 'Identifier is required to submit a report.',
      });
    }

    let normalizedIdentifier = rawIdentifier.toLowerCase();
    let identifierHash = null;
    let displayIdentifier = rawIdentifier;

    if (identifierType === 'upi') {
      const v = validateUpiId(rawIdentifier);
      if (!v.valid) return sendJson(res, 400, { error: v.error });
      normalizedIdentifier = v.normalized;
      displayIdentifier = v.normalized;
    } else if (identifierType === 'bank') {
      const v = validateBankAccount(rawIdentifier);
      if (!v.valid) return sendJson(res, 400, { error: v.error });
      identifierHash = hashIdentifier(`bank:${v.digits}`);
      normalizedIdentifier = v.masked;
      displayIdentifier = v.masked;
      if (body.ifsc) {
        const ifscV = validateIfsc(body.ifsc);
        if (!ifscV.valid) return sendJson(res, 400, { error: ifscV.error });
      }
    } else if (identifierType === 'phone') {
      const v = validatePhoneNumber(rawIdentifier);
      if (!v.valid) return sendJson(res, 400, { error: v.error });
      normalizedIdentifier = v.normalized;
      displayIdentifier = v.normalized;
    } else if (identifierType === 'url') {
      const v = validateSafeUrl(rawIdentifier);
      if (!v.valid) return sendJson(res, 400, { error: v.error });
      normalizedIdentifier = v.hostname;
      displayIdentifier = v.hostname;
    }

    const { report, duplicateMerged } = await mergeOrCreateReport({
      identifierType,
      normalizedIdentifier,
      displayIdentifier,
      identifierHash,
      category,
      summary,
    });

    return sendJson(res, duplicateMerged ? 200 : 201, {
      message: duplicateMerged
        ? `Duplicate identifier merged (${report.reportCount} total reports logged for moderation). Note: Filing here does not replace official 1930 / cybercrime.gov.in reporting.`
        : 'Report submitted for moderation review. Note: Filing here does not replace official 1930 / cybercrime.gov.in reporting.',
      reportId: report.id,
      reportCount: report.reportCount,
      duplicateMerged,
      status: report.status,
    });
  }

  if (req.method === 'POST' && action === 'submit-feedback') {
    if (!(await enforceRateLimit(req, res, 'public-feedback', 10, 60_000))) return;
    let body;
    try {
      body = await readRequestBody(req);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const name = sanitizeText(body.name || 'Anonymous User', 80);
    const topic = sanitizeText(body.topic || 'General Feedback', 80);
    const message = sanitizeText(body.message, 1000);
    if (!message || message.length < 6) {
      return sendJson(res, 400, {
        error: 'Please enter a message of at least 6 characters.',
      });
    }

    const item = {
      id: `FBK-${Date.now()}`,
      name,
      topic,
      message,
      status: 'NEW',
      createdAt: new Date().toISOString(),
    };

    store.feedback = [item, ...(store.feedback || []).slice(0, 199)];
    saveStore();

    if (isSupabaseConfigured()) {
      await supabaseFetch('user_feedback', {
        method: 'POST',
        body: {
          id: item.id,
          name: item.name,
          topic: item.topic,
          message: item.message,
          status: item.status,
          created_at: item.createdAt,
        },
      });
    }

    return sendJson(res, 201, {
      message: 'Thank you. Your feedback has been received safely.',
      feedbackId: item.id,
    });
  }

  // Admin Login — STRICTly requires ADMIN_PASSWORD + cryptographic ADMIN_SECRET (>= 16 chars)
  if (req.method === 'POST' && action === 'login') {
    if (!(await enforceRateLimit(req, res, 'admin-login', 8, 60_000))) return;

    const configuredPassword = process.env.ADMIN_PASSWORD?.trim();
    const configuredUser = process.env.ADMIN_USERNAME?.trim() || 'admin';
    const adminSecret = getRequiredAdminSecret();

    if (!configuredPassword || !adminSecret) {
      return sendJson(res, 503, {
        error:
          'Administrator authentication requires BOTH ADMIN_PASSWORD and ADMIN_SECRET (min 16 characters) in server environment variables.',
        code: 'ADMIN_NOT_CONFIGURED',
      });
    }

    let body;
    try {
      body = await readRequestBody(req);
    } catch (err) {
      return sendJson(res, err.statusCode || 400, { error: err.message });
    }

    const username = sanitizeText(body.username, 64);
    const password = String(body.password || '');

    const userMatches =
      username.length === configuredUser.length &&
      crypto.timingSafeEqual(Buffer.from(username), Buffer.from(configuredUser));
    const passMatches =
      password.length === configuredPassword.length &&
      crypto.timingSafeEqual(Buffer.from(password), Buffer.from(configuredPassword));

    if (!userMatches || !passMatches) {
      await recordAuditLog({
        actor: username || 'unknown',
        role: 'ANONYMOUS',
        action: 'ADMIN_LOGIN_FAILED',
        target: 'Admin Console',
      });
      return sendJson(res, 401, {
        error: 'Invalid admin credentials.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const token = signAdminToken(username, 'ADMIN');
    await recordAuditLog({
      actor: username,
      role: 'ADMIN',
      action: 'ADMIN_LOGIN_SUCCESS',
      target: 'Admin Console',
    });

    return sendJson(res, 200, {
      token,
      username,
      role: 'ADMIN',
      expiresInHours: 8,
    });
  }

  // Protected Admin Endpoints (strict token + role verification)
  const admin = await verifyAdminToken(req);
  if (!admin) {
    return sendJson(res, 401, {
      error: 'Administrator authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (admin.role !== 'ADMIN') {
    return sendJson(res, 403, {
      error: 'Insufficient privileges for administrator action.',
      code: 'FORBIDDEN',
    });
  }

  if (req.method === 'POST' && action === 'logout') {
    await revokeTokenJti(admin.jti, admin.exp);
    await recordAuditLog({
      actor: admin.sub,
      role: admin.role,
      action: 'ADMIN_LOGOUT',
      target: admin.jti,
    });
    return sendJson(res, 200, { signedOut: true });
  }

  if (req.method === 'GET' && action === 'dashboard') {
    const integrations = await getIntegrationHealth();
    return sendJson(res, 200, {
      admin: admin.sub,
      role: admin.role,
      lastUpdated: store.lastUpdated,
      analytics: store.analytics,
      integrations,
      familyOverview: loadSanitizedFamilyOverview(),
      reports: store.reports || [],
      alerts: store.alerts || [],
      awarenessGuides: store.awarenessGuides || [],
      feedback: store.feedback || [],
      auditLogs: (store.auditLogs || []).slice(0, 40),
    });
  }

  if (req.method === 'POST' && action === 'moderate-report') {
    const body = await readRequestBody(req);
    const report = (store.reports || []).find((r) => r.id === body.reportId);
    if (!report) return sendJson(res, 404, { error: 'Report not found.' });
    const nextStatus = ['REPORTED_UNCONFIRMED', 'CONFIRMED_SCAM', 'DISMISSED'].includes(body.status)
      ? body.status
      : report.status;
    report.status = nextStatus;
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch(`user_reports?id=eq.${encodeURIComponent(report.id)}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'MODERATE_REPORT',
      target: `${report.id} -> ${nextStatus}`,
    });
    return sendJson(res, 200, { report, reports: store.reports });
  }

  if (req.method === 'POST' && action === 'delete-report') {
    const body = await readRequestBody(req);
    const before = (store.reports || []).length;
    store.reports = (store.reports || []).filter((r) => r.id !== body.reportId);
    if (store.reports.length === before) {
      return sendJson(res, 404, { error: 'Report not found.' });
    }
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch(`user_reports?id=eq.${encodeURIComponent(body.reportId)}`, {
        method: 'DELETE',
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'DELETE_REPORT',
      target: String(body.reportId || ''),
    });
    return sendJson(res, 200, { reports: store.reports });
  }

  if (req.method === 'POST' && action === 'save-alert') {
    const body = await readRequestBody(req);
    const title = sanitizeText(body.title, 140);
    const summary = sanitizeText(body.summary, 500);
    const severity = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].includes(body.severity)
      ? body.severity
      : 'HIGH';
    const category = sanitizeText(body.category || 'Fraud Advisory', 60);
    if (!title || !summary) {
      return sendJson(res, 400, { error: 'Alert title and summary are required.' });
    }
    const alert = {
      id: body.id || `ALR-${Date.now()}`,
      title,
      summary,
      severity,
      category,
      publishedAt: new Date().toISOString(),
      active: body.active !== false,
    };
    const existingIdx = (store.alerts || []).findIndex((a) => a.id === alert.id);
    if (existingIdx >= 0) {
      store.alerts[existingIdx] = alert;
    } else {
      store.alerts = [alert, ...(store.alerts || [])];
    }
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch('scam_alerts?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: {
          id: alert.id,
          title: alert.title,
          severity: alert.severity,
          category: alert.category,
          summary: alert.summary,
          active: alert.active,
          published_at: alert.publishedAt,
        },
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'SAVE_ALERT',
      target: `${alert.id} (${alert.severity})`,
    });
    return sendJson(res, 200, { alerts: store.alerts });
  }

  if (req.method === 'POST' && action === 'toggle-alert') {
    const body = await readRequestBody(req);
    const alert = (store.alerts || []).find((a) => a.id === body.alertId);
    if (!alert) return sendJson(res, 404, { error: 'Alert not found.' });
    alert.active = !alert.active;
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch(`scam_alerts?id=eq.${encodeURIComponent(alert.id)}`, {
        method: 'PATCH',
        body: { active: alert.active },
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'TOGGLE_ALERT',
      target: `${alert.id} -> ${alert.active ? 'ACTIVE' : 'PAUSED'}`,
    });
    return sendJson(res, 200, { alerts: store.alerts });
  }

  if (req.method === 'POST' && action === 'save-guide') {
    const body = await readRequestBody(req);
    const title = sanitizeText(body.title, 120);
    const summary = sanitizeText(body.summary, 400);
    const riskTag = ['CRITICAL', 'HIGH', 'MEDIUM'].includes(body.riskTag) ? body.riskTag : 'HIGH';
    if (!title || !summary) {
      return sendJson(res, 400, { error: 'Guide title and summary are required.' });
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const guide = {
      id: body.id || `EDU-${Date.now()}`,
      slug,
      title,
      riskTag,
      summary,
      redFlags: Array.isArray(body.redFlags)
        ? body.redFlags.map((x) => sanitizeText(x, 200)).filter(Boolean)
        : [sanitizeText(body.redFlags || 'Verify independently via official sources.', 200)],
      prevention: Array.isArray(body.prevention)
        ? body.prevention.map((x) => sanitizeText(x, 200)).filter(Boolean)
        : [sanitizeText(body.prevention || 'Never share OTPs, UPI PINs, or passwords.', 200)],
      ifTargeted: sanitizeText(body.ifTargeted || 'Call 1930 immediately and file a complaint at cybercrime.gov.in.', 260),
      updatedAt: new Date().toISOString(),
    };
    const idx = (store.awarenessGuides || []).findIndex((g) => g.id === guide.id);
    if (idx >= 0) {
      store.awarenessGuides[idx] = guide;
    } else {
      store.awarenessGuides = [guide, ...(store.awarenessGuides || [])];
    }
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch('awareness_guides?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: {
          id: guide.id,
          slug: guide.slug,
          title: guide.title,
          risk_tag: guide.riskTag,
          summary: guide.summary,
          red_flags: guide.redFlags,
          prevention: guide.prevention,
          if_targeted: guide.ifTargeted,
          updated_at: guide.updatedAt,
        },
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'SAVE_GUIDE',
      target: guide.id,
    });
    return sendJson(res, 200, { awarenessGuides: store.awarenessGuides });
  }

  if (req.method === 'POST' && action === 'resolve-feedback') {
    const body = await readRequestBody(req);
    const item = (store.feedback || []).find((f) => f.id === body.feedbackId);
    if (!item) return sendJson(res, 404, { error: 'Feedback entry not found.' });
    item.status = item.status === 'REVIEWED' ? 'NEW' : 'REVIEWED';
    saveStore();
    if (isSupabaseConfigured()) {
      await supabaseFetch(`user_feedback?id=eq.${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        body: { status: item.status },
      });
    }
    await recordAuditLog({
      actor: admin.sub,
      action: 'RESOLVE_FEEDBACK',
      target: `${item.id} -> ${item.status}`,
    });
    return sendJson(res, 200, { feedback: store.feedback });
  }

  return sendJson(res, 400, { error: 'Unknown admin action.' });
}
