import crypto from 'node:crypto';
import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
} from './_helpers.js';
import {
  sanitizeText,
  validateUpiId,
  validateIfsc,
  validateBankAccount,
  validatePhoneNumber,
  validateSafeUrl,
} from '../src/utils/validators.js';
import { getStore, saveStore, hashIdentifier } from './_platformStore.js';

const EPHEMERAL_ADMIN_SECRET = crypto.randomBytes(32).toString('hex');

function getAdminSecret() {
  return (
    process.env.ADMIN_SECRET?.trim() ||
    process.env.FAMILY_TOKEN_SECRET?.trim() ||
    (process.env.ADMIN_PASSWORD
      ? crypto
          .createHash('sha256')
          .update(`${process.env.ADMIN_PASSWORD}:${process.cwd()}:beware-admin`)
          .digest('hex')
      : EPHEMERAL_ADMIN_SECRET)
  );
}

function signAdminToken(username) {
  const payload = {
    sub: username,
    role: 'ADMIN',
    exp: Date.now() + 8 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAdminSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(req) {
  const auth = req.headers?.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expected = crypto
    .createHmac('sha256', getAdminSecret())
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed?.exp || Date.now() > parsed.exp || parsed.role !== 'ADMIN') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  setCorsHeaders(res);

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
      adminConfigured: Boolean(process.env.ADMIN_PASSWORD?.trim()),
    });
  }

  // Public submission: user scam report or feedback (strictly sanitized & rate-limited)
  if (req.method === 'POST' && action === 'submit-report') {
    if (!enforceRateLimit(req, res, 'public-report', 12, 60_000)) return;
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
    const summary = sanitizeText(body.summary, 600);

    if (!rawIdentifier || !summary) {
      return sendJson(res, 400, {
        error: 'Both identifier and incident summary are required.',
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

    const report = {
      id: `RPT-${Date.now()}`,
      identifierType,
      normalizedIdentifier,
      displayIdentifier,
      identifierHash,
      category,
      summary,
      status: 'REPORTED_UNCONFIRMED',
      createdAt: new Date().toISOString(),
    };

    store.reports = [report, ...(store.reports || []).slice(0, 199)];
    saveStore();
    return sendJson(res, 201, {
      message: 'Report submitted for moderation review. Note: Filing here does not replace official 1930 / cybercrime.gov.in reporting.',
      reportId: report.id,
      status: report.status,
    });
  }

  if (req.method === 'POST' && action === 'submit-feedback') {
    if (!enforceRateLimit(req, res, 'public-feedback', 10, 60_000)) return;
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
    return sendJson(res, 201, {
      message: 'Thank you. Your feedback has been received safely.',
      feedbackId: item.id,
    });
  }

  // Admin Login
  if (req.method === 'POST' && action === 'login') {
    if (!enforceRateLimit(req, res, 'admin-login', 10, 60_000)) return;
    const configuredPassword = process.env.ADMIN_PASSWORD?.trim();
    const configuredUser = process.env.ADMIN_USERNAME?.trim() || 'admin';

    if (!configuredPassword) {
      return sendJson(res, 503, {
        error:
          'Admin authentication is not enabled on this server yet. Set ADMIN_PASSWORD (and optionally ADMIN_USERNAME) in server environment variables.',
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
      return sendJson(res, 401, {
        error: 'Invalid admin credentials.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    return sendJson(res, 200, {
      token: signAdminToken(username),
      username,
      expiresInHours: 8,
    });
  }

  // Protected Admin Endpoints
  const admin = verifyAdminToken(req);
  if (!admin) {
    return sendJson(res, 401, {
      error: 'Administrator authentication required.',
      code: 'UNAUTHORIZED',
    });
  }

  if (req.method === 'GET' && action === 'dashboard') {
    return sendJson(res, 200, {
      admin: admin.sub,
      lastUpdated: store.lastUpdated,
      analytics: store.analytics,
      reports: store.reports || [],
      alerts: store.alerts || [],
      awarenessGuides: store.awarenessGuides || [],
      feedback: store.feedback || [],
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
    return sendJson(res, 200, { report, reports: store.reports });
  }

  if (req.method === 'POST' && action === 'save-alert') {
    const body = await readRequestBody(req);
    const title = sanitizeText(body.title, 140);
    const summary = sanitizeText(body.summary, 500);
    const severity = ['HIGH', 'MEDIUM', 'LOW'].includes(body.severity) ? body.severity : 'HIGH';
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
    return sendJson(res, 200, { alerts: store.alerts });
  }

  if (req.method === 'POST' && action === 'toggle-alert') {
    const body = await readRequestBody(req);
    const alert = (store.alerts || []).find((a) => a.id === body.alertId);
    if (!alert) return sendJson(res, 404, { error: 'Alert not found.' });
    alert.active = !alert.active;
    saveStore();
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
    return sendJson(res, 200, { awarenessGuides: store.awarenessGuides });
  }

  if (req.method === 'POST' && action === 'resolve-feedback') {
    const body = await readRequestBody(req);
    const item = (store.feedback || []).find((f) => f.id === body.feedbackId);
    if (!item) return sendJson(res, 404, { error: 'Feedback entry not found.' });
    item.status = item.status === 'REVIEWED' ? 'NEW' : 'REVIEWED';
    saveStore();
    return sendJson(res, 200, { feedback: store.feedback });
  }

  return sendJson(res, 400, { error: 'Unknown admin action.' });
}
