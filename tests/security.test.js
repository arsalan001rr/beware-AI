import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  sanitizeText,
  validateUpiId,
  validateIfsc,
  validateBankAccount,
  validatePhoneNumber,
  validateSafeUrl,
} from '../src/utils/validators.js';
import { analyzeLink } from '../src/utils/linkAnalyzer.js';
import { analyzeWithRules } from '../src/utils/ruleBasedAnalyzer.js';
import { checkRateLimit, enforceRateLimit, isOriginAllowed } from '../api/_helpers.js';
import { checkDatabaseHealth } from '../api/_supabase.js';
import verifyPaymentHandler from '../api/verify-payment.js';
import verifyPhoneHandler from '../api/verify-phone.js';
import verifyUrlHandler from '../api/verify-url.js';
import adminHandler from '../api/admin.js';
import analyzeHandler from '../api/analyze.js';
import familyHandler from '../api/family.js';
import healthHandler from '../api/health.js';
import chatHandler from '../api/chat.js';
import liveTokenHandler from '../api/live-token.js';
import { SUPPORTED_LANGUAGES, DICTIONARY, isRtlLanguage } from '../src/utils/i18nData.js';

function createMockReqRes({ method = 'GET', url = '/api/test', body = undefined, headers = {} } = {}) {
  const req = {
    method,
    url,
    body,
    headers: { 'x-forwarded-for': '198.51.100.7', ...headers },
  };
  let output = '';
  const responseHeaders = {};
  const res = {
    statusCode: 200,
    setHeader(k, v) {
      responseHeaders[k.toLowerCase()] = v;
    },
    end(chunk = '') {
      output += String(chunk);
    },
  };
  return {
    req,
    res,
    getJson: () => (output ? JSON.parse(output) : null),
    headers: responseHeaders,
  };
}

test('sanitizeText strips control characters and clamps length', () => {
  const cleaned = sanitizeText('  hello\u0000\u0007   world  ', 10);
  assert.equal(cleaned, 'hello worl');
});

test('validateUpiId recognizes valid PSP handle and flags suspicious keywords', () => {
  const clean = validateUpiId('merchant.one@okicici');
  assert.equal(clean.valid, true);
  assert.equal(clean.handle, 'okicici');
  assert.equal(clean.bankName, 'ICICI Bank');
  assert.equal(clean.upiApp, 'Google Pay');
  assert.equal(clean.suspiciousKeywords.length, 0);

  const navi = validateUpiId('user@naviaxis');
  assert.equal(navi.valid, true);
  assert.equal(navi.bankName, 'Axis Bank');
  assert.equal(navi.upiApp, 'Navi UPI');

  const suspicious = validateUpiId('sbi.kyc.refund@okaxis');
  assert.equal(suspicious.valid, true);
  assert.ok(suspicious.suspiciousKeywords.includes('kyc'));
  assert.ok(suspicious.suspiciousKeywords.includes('refund'));

  const invalid = validateUpiId('not-a-upi-id');
  assert.equal(invalid.valid, false);
});

test('validateBankAccount blocks PIN/OTP length digits and masks valid account numbers', () => {
  const pinLike4 = validateBankAccount('1234');
  assert.equal(pinLike4.valid, false);

  const otpLike6 = validateBankAccount('987654');
  assert.equal(otpLike6.valid, false);

  const validAcc = validateBankAccount('3098 1234 5678');
  assert.equal(validAcc.valid, true);
  assert.equal(validAcc.masked, '••••••••5678');
});

test('validateIfsc enforces 11-char RBI IFSC format and resolves known bank prefix', () => {
  const valid = validateIfsc('sbin0000691');
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized, 'SBIN0000691');
  assert.equal(valid.knownBankPrefix, 'State Bank of India');

  const badFifthChar = validateIfsc('SBIN1000691');
  assert.equal(badFifthChar.valid, false);
});

test('validatePhoneNumber handles India 1930 helpline, +91 numbers, and invalid strings', () => {
  const helpline = validatePhoneNumber('1930');
  assert.equal(helpline.valid, true);
  assert.equal(helpline.normalized, '1930');
  assert.ok(helpline.officialHelpline.includes('Cyber Crime'));

  const mobile = validatePhoneNumber('9876543210', '+91');
  assert.equal(mobile.valid, true);
  assert.equal(mobile.normalized, '+919876543210');

  const invalid = validatePhoneNumber('abc');
  assert.equal(invalid.valid, false);
});

test('validateSafeUrl rejects javascript/data URIs and analyzeLink catches brand impersonation', () => {
  const xss = validateSafeUrl('javascript:alert(1)');
  assert.equal(xss.valid, false);
  assert.equal(xss.dangerousScheme, true);

  const phishing = analyzeLink('http://sbi-kyc-verify-india.top/login');
  assert.equal(phishing.riskLevel, 'HIGH');
  assert.ok(phishing.riskScore >= 65);
});

test('analyzeWithRules classifies Digital Arrest scam text as HIGH risk', () => {
  const res = analyzeWithRules({
    message:
      'CBI & TRAI urgent digital arrest notice. Stay on video call, keep secret, and transfer Rs 50000 to verification UPI.',
    hasImage: false,
  });
  assert.equal(res.riskLevel, 'HIGH');
  assert.ok(res.riskScore >= 60);
});

test('checkRateLimit and enforceRateLimit enforce 429 + Retry-After', async () => {
  const fakeReq = { headers: { 'x-forwarded-for': '203.0.113.42' } };
  assert.equal(checkRateLimit(fakeReq, 'test-bucket', 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(fakeReq, 'test-bucket', 2, 60_000).allowed, true);
  const third = checkRateLimit(fakeReq, 'test-bucket', 2, 60_000);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSeconds >= 1);

  const r1 = createMockReqRes({ headers: { 'x-forwarded-for': '203.0.113.99' } });
  const r2 = createMockReqRes({ headers: { 'x-forwarded-for': '203.0.113.99' } });
  assert.equal(await enforceRateLimit(r1.req, r1.res, 'api-rl-test', 1, 60_000), true);
  assert.equal(await enforceRateLimit(r2.req, r2.res, 'api-rl-test', 1, 60_000), false);
  assert.equal(r2.res.statusCode, 429);
  assert.ok(Number(r2.headers['retry-after']) >= 1);
});

test('CORS origin helper rejects untrusted origins and allows production domain', () => {
  assert.equal(isOriginAllowed({ headers: { origin: 'https://beware-ai-4udo.vercel.app' } }), true);
  assert.equal(isOriginAllowed({ headers: { origin: 'https://evil-phish.example' } }), false);
});

test('API verify-payment rejects PIN-length account input and masks valid account output', async () => {
  const bad = createMockReqRes({
    method: 'POST',
    url: '/api/verify-payment',
    body: { checkType: 'bank', accountNumber: '1234', ifsc: 'SBIN0000691' },
  });
  await verifyPaymentHandler(bad.req, bad.res);
  assert.equal(bad.res.statusCode, 400);
  assert.equal(bad.getJson().code, 'INVALID_ACCOUNT_NUMBER');

  const upiOk = createMockReqRes({
    method: 'POST',
    url: '/api/verify-payment',
    body: { checkType: 'upi', upiId: 'alice@okicici' },
  });
  await verifyPaymentHandler(upiOk.req, upiOk.res);
  assert.equal(upiOk.res.statusCode, 200);
  const upiData = upiOk.getJson();
  assert.equal(upiData.bankName, 'ICICI Bank');
  assert.equal(upiData.verificationOutcome, 'NO_LOCAL_MATCH_UNABLE_TO_VERIFY');
  assert.equal(upiOk.headers['x-content-type-options'], 'nosniff');
});

test('API verify-phone and verify-url validate inputs and never execute unsafe schemes', async () => {
  const phoneInvalid = createMockReqRes({
    method: 'POST',
    url: '/api/verify-phone',
    body: { phoneNumber: 'not-a-number', countryCode: '+91' },
  });
  await verifyPhoneHandler(phoneInvalid.req, phoneInvalid.res);
  assert.equal(phoneInvalid.res.statusCode, 400);

  const urlXss = createMockReqRes({
    method: 'POST',
    url: '/api/verify-url',
    body: { url: 'javascript:alert(document.cookie)' },
  });
  await verifyUrlHandler(urlXss.req, urlXss.res);
  assert.equal(urlXss.res.statusCode, 400);
  assert.equal(urlXss.getJson().dangerousScheme, true);
});

test('API analyze handles missing GEMINI_API_KEY gracefully with 503', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const reqRes = createMockReqRes({
      method: 'POST',
      url: '/api/analyze',
      body: { message: 'Test message' },
    });
    await analyzeHandler(reqRes.req, reqRes.res);
    assert.equal(reqRes.res.statusCode, 503);
    assert.equal(reqRes.getJson().code, 'NO_API_KEY');
  } finally {
    if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
  }
});

test('API family refuses login/register when FAMILY_TOKEN_SECRET is missing (no deterministic fallback)', async () => {
  const prevSecret = process.env.FAMILY_TOKEN_SECRET;
  delete process.env.FAMILY_TOKEN_SECRET;
  try {
    const reqRes = createMockReqRes({
      method: 'POST',
      url: '/api/family?action=login',
      body: { email: 'user@example.com', password: 'password123' },
    });
    await familyHandler(reqRes.req, reqRes.res);
    assert.equal(reqRes.res.statusCode, 503);
    assert.equal(reqRes.getJson().code, 'FAMILY_SECRET_NOT_CONFIGURED');
  } finally {
    if (prevSecret !== undefined) process.env.FAMILY_TOKEN_SECRET = prevSecret;
  }
});

test('API admin enforces strict secrets, role access, token revocation, and duplicate report merging', async () => {
  const prevPass = process.env.ADMIN_PASSWORD;
  const prevUser = process.env.ADMIN_USERNAME;
  const prevSec = process.env.ADMIN_SECRET;
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_SECRET;

  try {
    // 1. Missing secrets must return 503 rather than falling back to hardcoded/deterministic creds
    const missingCfg = createMockReqRes({
      method: 'POST',
      url: '/api/admin?action=login',
      body: { username: 'admin', password: 'any' },
    });
    await adminHandler(missingCfg.req, missingCfg.res);
    assert.equal(missingCfg.res.statusCode, 503);
    assert.equal(missingCfg.getJson().code, 'ADMIN_NOT_CONFIGURED');

    // 2. Unauthenticated dashboard request returns 401
    const unauth = createMockReqRes({ method: 'GET', url: '/api/admin?action=dashboard' });
    await adminHandler(unauth.req, unauth.res);
    assert.equal(unauth.res.statusCode, 401);

    // 3. Configure strong test credentials for auth lifecycle + replay test
    process.env.ADMIN_USERNAME = 'secadmin';
    process.env.ADMIN_PASSWORD = 'StrongTestPassword!99';
    process.env.ADMIN_SECRET = '0123456789abcdef0123456789abcdef';

    const loginRes = createMockReqRes({
      method: 'POST',
      url: '/api/admin?action=login',
      body: { username: 'secadmin', password: 'StrongTestPassword!99' },
    });
    await adminHandler(loginRes.req, loginRes.res);
    assert.equal(loginRes.res.statusCode, 200);
    const { token } = loginRes.getJson();
    assert.ok(token);

    // 4. Non-admin role escalation attempt signed with same secret must be rejected (403)
    const fakeModPayload = Buffer.from(
      JSON.stringify({ sub: 'mod', role: 'MODERATOR', jti: 'mod-jti-1', exp: Date.now() + 60000 })
    ).toString('base64url');
    const fakeModSig = crypto
      .createHmac('sha256', process.env.ADMIN_SECRET)
      .update(fakeModPayload)
      .digest('base64url');
    const modAttempt = createMockReqRes({
      method: 'GET',
      url: '/api/admin?action=dashboard',
      headers: { authorization: `Bearer ${fakeModPayload}.${fakeModSig}` },
    });
    await adminHandler(modAttempt.req, modAttempt.res);
    assert.equal(modAttempt.res.statusCode, 403);

    // 5. Valid admin can view dashboard + health + audit logs
    const dashRes = createMockReqRes({
      method: 'GET',
      url: '/api/admin?action=dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    await adminHandler(dashRes.req, dashRes.res);
    assert.equal(dashRes.res.statusCode, 200);
    assert.ok(dashRes.getJson().integrations);
    assert.ok(Array.isArray(dashRes.getJson().auditLogs));

    // 6. Logout revokes token JTI so replay is blocked with 401
    const logoutRes = createMockReqRes({
      method: 'POST',
      url: '/api/admin?action=logout',
      headers: { authorization: `Bearer ${token}` },
    });
    await adminHandler(logoutRes.req, logoutRes.res);
    assert.equal(logoutRes.res.statusCode, 200);

    const replayRes = createMockReqRes({
      method: 'GET',
      url: '/api/admin?action=dashboard',
      headers: { authorization: `Bearer ${token}` },
    });
    await adminHandler(replayRes.req, replayRes.res);
    assert.equal(replayRes.res.statusCode, 401);

    // 7. Public duplicate report merging (same identifier twice merges count)
    const uniqueDupUpi = `fraud.dup.${Date.now()}@okaxis`;
    const rep1 = createMockReqRes({
      method: 'POST',
      url: '/api/admin?action=submit-report',
      body: { identifierType: 'upi', identifier: uniqueDupUpi, category: 'UPI / Payment Fraud' },
    });
    await adminHandler(rep1.req, rep1.res);
    assert.equal(rep1.res.statusCode, 201);
    assert.equal(rep1.getJson().reportCount, 1);

    const rep2 = createMockReqRes({
      method: 'POST',
      url: '/api/admin?action=submit-report',
      body: { identifierType: 'upi', identifier: uniqueDupUpi, category: 'UPI / Payment Fraud' },
    });
    await adminHandler(rep2.req, rep2.res);
    assert.equal(rep2.res.statusCode, 200);
    assert.equal(rep2.getJson().duplicateMerged, true);
    assert.ok(rep2.getJson().reportCount >= 2);
  } finally {
    if (prevPass === undefined) delete process.env.ADMIN_PASSWORD;
    else process.env.ADMIN_PASSWORD = prevPass;
    if (prevUser === undefined) delete process.env.ADMIN_USERNAME;
    else process.env.ADMIN_USERNAME = prevUser;
    if (prevSec === undefined) delete process.env.ADMIN_SECRET;
    else process.env.ADMIN_SECRET = prevSec;
  }
});

test('Database health gracefully reports local-fallback when Supabase credentials are unset', async () => {
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const db = await checkDatabaseHealth();
    assert.equal(db.configured, false);
    assert.equal(db.mode, 'local-fallback');
  } finally {
    if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
    if (prevKey !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
  }
});

test('Security headers, CSP, robots.txt, and sitemap.xml are present', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'vercel.json'), 'utf8'));
  const hdrs = vercelCfg.headers?.[0]?.headers || [];
  const names = new Set(hdrs.map((h) => h.key));
  for (const required of [
    'Strict-Transport-Security',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Permissions-Policy',
    'Content-Security-Policy',
  ]) {
    assert.ok(names.has(required), `Missing header ${required}`);
  }
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/robots.txt')));
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/sitemap.xml')));
  assert.ok(fs.existsSync(path.join(process.cwd(), 'supabase/migrations/001_initial_schema.sql')));
});

test('API health reports service status without exposing secrets', async () => {
  const { req, res, getJson } = createMockReqRes({ method: 'GET', url: '/api/health' });
  await healthHandler(req, res);
  assert.equal(res.statusCode, 200);
  const data = getJson();
  assert.ok(['operational', 'degraded'].includes(data.status));
  assert.ok(data.services);
  assert.equal(JSON.stringify(data).includes('GEMINI_API_KEY'), false);
});

test('API chat and live-token fail closed (503) when GEMINI_API_KEY is unset', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const chatReq = createMockReqRes({
      method: 'POST',
      url: '/api/chat',
      body: { message: 'Is this UPI safe?' },
    });
    await chatHandler(chatReq.req, chatReq.res);
    assert.equal(chatReq.res.statusCode, 503);

    const liveReq = createMockReqRes({
      method: 'POST',
      url: '/api/live-token',
      body: {},
    });
    await liveTokenHandler(liveReq.req, liveReq.res);
    assert.equal(liveReq.res.statusCode, 503);
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
  }
});

test('i18n supports 10 Indian regional languages with RTL flags for Urdu and Kashmiri', () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 10);
  for (const lang of SUPPORTED_LANGUAGES) {
    assert.ok(DICTIONARY[lang.code], `Missing dictionary for ${lang.code}`);
    assert.ok(DICTIONARY[lang.code].heroTitleTop);
    assert.ok(DICTIONARY[lang.code].emergencyBannerNote);
  }
  assert.equal(isRtlLanguage('ur'), true);
  assert.equal(isRtlLanguage('ks'), true);
  assert.equal(isRtlLanguage('en'), false);
  assert.equal(isRtlLanguage('hi'), false);
});
