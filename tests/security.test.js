import test from 'node:test';
import assert from 'node:assert/strict';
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
import { checkRateLimit } from '../api/_helpers.js';
import verifyPaymentHandler from '../api/verify-payment.js';
import verifyPhoneHandler from '../api/verify-phone.js';
import verifyUrlHandler from '../api/verify-url.js';
import adminHandler from '../api/admin.js';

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

test('checkRateLimit enforces request cap within sliding window', () => {
  const fakeReq = { headers: { 'x-forwarded-for': '203.0.113.42' } };
  const first = checkRateLimit(fakeReq, 'test-bucket', 2, 60_000);
  const second = checkRateLimit(fakeReq, 'test-bucket', 2, 60_000);
  const third = checkRateLimit(fakeReq, 'test-bucket', 2, 60_000);

  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSeconds >= 1);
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

test('API admin enforces authentication on admin dashboard and allows sanitized public feed', async () => {
  const unauth = createMockReqRes({
    method: 'GET',
    url: '/api/admin?action=dashboard',
  });
  await adminHandler(unauth.req, unauth.res);
  assert.equal(unauth.res.statusCode, 401);

  const pub = createMockReqRes({
    method: 'GET',
    url: '/api/admin?action=public-feed',
  });
  await adminHandler(pub.req, pub.res);
  assert.equal(pub.res.statusCode, 200);
  assert.ok(Array.isArray(pub.getJson().alerts));
  assert.ok(Array.isArray(pub.getJson().awarenessGuides));
});
