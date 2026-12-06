import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
} from './_helpers.js';
import { validateSafeUrl } from '../src/utils/validators.js';
import { analyzeLink } from '../src/utils/linkAnalyzer.js';
import {
  getStore,
  incrementMetric,
  findReportedMatches,
} from './_platformStore.js';

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method === 'GET') {
    const store = getStore();
    return sendJson(res, 200, {
      service: 'BEWARE AI Website & URL Checker',
      lastUpdated: store.lastUpdated,
      safeBrowsingConfigured: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY?.trim()),
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'verify-url', 45, 60_000))) {
    return;
  }

  let body;
  try {
    body = await readRequestBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, {
      error: err.message,
      code: err.code || 'BAD_REQUEST',
    });
  }

  const rawUrl = String(body.url || '').trim();
  const safeCheck = validateSafeUrl(rawUrl);
  if (!safeCheck.valid) {
    return sendJson(res, 400, {
      error: safeCheck.error,
      code: safeCheck.dangerousScheme ? 'DANGEROUS_URI_SCHEME' : 'INVALID_URL',
      dangerousScheme: Boolean(safeCheck.dangerousScheme),
    });
  }

  incrementMetric('urlChecks');
  const store = getStore();
  const checkedAt = new Date().toISOString();
  const localAnalysis = analyzeLink(safeCheck.normalized);

  const reportedMatches = await findReportedMatches({
    type: 'url',
    normalizedValue: safeCheck.hostname,
  });

  // Optional authorized Google Safe Browsing v4 check when API key is configured
  const gsbKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY?.trim();
  let safeBrowsingMatches = [];
  let safeBrowsingStatus = 'Google Safe Browsing not configured (GOOGLE_SAFE_BROWSING_API_KEY missing)';

  if (gsbKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const gsbRes = await fetch(
        `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(gsbKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            client: { clientId: 'beware-ai', clientVersion: '1.0.0' },
            threatInfo: {
              threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
              platformTypes: ['ANY_PLATFORM'],
              threatEntryTypes: ['URL'],
              threatEntries: [{ url: safeCheck.normalized }],
            },
          }),
        }
      );
      clearTimeout(timer);
      if (gsbRes.ok) {
        const gsbData = await gsbRes.json();
        safeBrowsingMatches = Array.isArray(gsbData?.matches) ? gsbData.matches : [];
        safeBrowsingStatus =
          safeBrowsingMatches.length > 0
            ? `Threat match found (${safeBrowsingMatches.map((m) => m.threatType).join(', ')})`
            : 'No match in Google Safe Browsing threat list';
      } else {
        safeBrowsingStatus = 'Google Safe Browsing returned an error';
      }
    } catch {
      safeBrowsingStatus = 'Google Safe Browsing lookup timed out';
    }
  }

  const boostedRisk =
    safeBrowsingMatches.length > 0 || reportedMatches.length > 0
      ? Math.max(localAnalysis.riskScore, 92)
      : localAnalysis.riskScore;
  const riskLevel =
    boostedRisk >= 65 ? 'HIGH' : boostedRisk >= 35 ? 'MEDIUM' : 'LOW';

  return sendJson(res, 200, {
    checkedAt,
    lastUpdated: store.lastUpdated,
    ...localAnalysis,
    riskScore: boostedRisk,
    riskLevel,
    reportedMatches: reportedMatches.map((m) => ({
      id: m.id,
      status: m.status,
      category: m.category,
      summary: m.summary,
      reportedAt: m.createdAt,
    })),
    safeBrowsingMatches,
    sourceAttribution: [
      {
        source: 'BEWARE AI Static URL Pattern & Brand Impersonation Engine',
        status: 'Completed (URL never opened or fetched)',
        detail: `Inspected hostname ${safeCheck.hostname} without navigating to it.`,
      },
      {
        source: 'Google Safe Browsing Threat Intelligence',
        status: safeBrowsingStatus,
        detail: 'Checks URL reputation without rendering page content.',
      },
      {
        source: 'BEWARE AI Moderated URL Reports',
        status:
          reportedMatches.length > 0
            ? `${reportedMatches.length} domain report(s)`
            : 'No local domain reports',
        detail: 'Always visit bank and government sites by typing official domains manually.',
      },
    ],
  });
}
