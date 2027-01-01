import { sendJson, setCorsHeaders } from './_helpers.js';
import { checkDatabaseHealth } from './_supabase.js';

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'GET') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  const db = await checkDatabaseHealth();
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const upstashConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
  const safeBrowsingConfigured = Boolean(
    process.env.GOOGLE_SAFE_BROWSING_API_KEY?.trim()
  );
  const ipqsConfigured = Boolean(process.env.IPQS_API_KEY?.trim());
  const adminConfigured = Boolean(
    process.env.ADMIN_PASSWORD?.trim() &&
      (process.env.ADMIN_SECRET?.trim() || '').length >= 16
  );
  const familyConfigured = Boolean(
    (process.env.FAMILY_TOKEN_SECRET?.trim() || '').length >= 16
  );

  const overallStatus =
    geminiConfigured && db.mode !== 'error'
      ? 'operational'
      : 'degraded';

  return sendJson(res, 200, {
    status: overallStatus,
    checkedAt: new Date().toISOString(),
    services: {
      geminiAi: geminiConfigured ? 'operational' : 'not_configured',
      database: db.configured
        ? db.reachable
          ? 'operational'
          : 'unavailable'
        : 'not_configured',
      rateLimiting: upstashConfigured
        ? 'operational'
        : db.configured
          ? 'operational'
          : 'degraded',
      safeBrowsing: safeBrowsingConfigured ? 'operational' : 'not_configured',
      ipqsPhoneIntel: ipqsConfigured ? 'operational' : 'not_configured',
      adminAuth: adminConfigured ? 'operational' : 'not_configured',
      familyAuth: familyConfigured ? 'operational' : 'not_configured',
    },
  });
}
