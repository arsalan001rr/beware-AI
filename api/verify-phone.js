import {
  sendJson,
  setCorsHeaders,
  readRequestBody,
  enforceRateLimit,
} from './_helpers.js';
import { validatePhoneNumber } from '../src/utils/validators.js';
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
      service: 'BEWARE AI Phone Number Checker',
      lastUpdated: store.lastUpdated,
      externalThreatFeedConfigured: Boolean(process.env.IPQS_API_KEY?.trim()),
      limitations:
        'Caller IDs and virtual numbers can be spoofed. No unflagged number is guaranteed safe.',
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'verify-phone', 40, 60_000))) {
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

  const validation = validatePhoneNumber(body.phoneNumber, body.countryCode || '+91');
  if (!validation.valid) {
    return sendJson(res, 400, {
      error: validation.error,
      code: 'INVALID_PHONE',
      validation,
    });
  }

  incrementMetric('phoneChecks');
  const store = getStore();
  const checkedAt = new Date().toISOString();
  const matches = await findReportedMatches({
    type: 'phone',
    normalizedValue: validation.normalized,
  });

  // Optional authorized IPQS Phone Reputation lookup when IPQS_API_KEY is configured
  let externalIntel = null;
  let externalStatus = 'External threat feed unavailable (IPQS_API_KEY not configured)';
  const ipqsKey = process.env.IPQS_API_KEY?.trim();

  if (ipqsKey && !validation.isShortHelpline) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const apiRes = await fetch(
        `https://www.ipqualityscore.com/api/json/phone/${encodeURIComponent(ipqsKey)}/${encodeURIComponent(validation.normalized)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (apiRes.ok) {
        const data = await apiRes.json();
        if (data?.success) {
          externalIntel = {
            fraudScore: data.fraud_score ?? null,
            carrier: data.carrier || null,
            lineType: data.line_type || null,
            voip: Boolean(data.VOIP),
            active: data.active ?? null,
            country: data.country || null,
          };
          externalStatus = 'Checked via authorized IPQualityScore Phone API';
        }
      }
    } catch {
      externalStatus = 'External phone intelligence request timed out';
    }
  }

  const hasReported = matches.length > 0;
  const outcome = validation.officialHelpline
    ? 'OFFICIAL_PUBLIC_HELPLINE'
    : hasReported
      ? 'REPORTED_MATCH'
      : externalIntel && externalIntel.fraudScore >= 75
        ? 'ELEVATED_THREAT_INTEL'
        : 'NO_MATCH_UNABLE_TO_VERIFY';

  return sendJson(res, 200, {
    checkedAt,
    lastUpdated: store.lastUpdated,
    normalizedNumber: validation.normalized,
    countryCode: validation.countryCode,
    officialHelpline: validation.officialHelpline,
    validationNotes: validation.notes,
    verificationOutcome: outcome,
    matchCount: matches.length,
    reportedMatches: matches.map((m) => ({
      id: m.id,
      status: m.status,
      category: m.category,
      summary: m.summary,
      reportedAt: m.createdAt,
    })),
    externalIntel,
    sourceAttribution: [
      {
        source: 'E.164 Format & India Helpline Directory',
        status: 'Completed',
        detail: validation.officialHelpline
          ? `Recognized official number: ${validation.officialHelpline}`
          : 'Validated international numbering structure.',
      },
      {
        source: 'BEWARE AI Moderated Suspect Reports',
        status: hasReported ? `${matches.length} report match(es)` : 'No local reports found',
        detail:
          'User-submitted reports indicate suspected activity only and do not constitute legal accusations.',
      },
      {
        source: 'External Threat Intelligence API',
        status: externalStatus,
        detail:
          'When no authorized threat API matches, BEWARE AI explicitly shows inability to verify caller ownership.',
      },
    ],
    disclaimer:
      'BEWARE AI never accuses a private individual based solely on an unverified phone lookup. Caller IDs can be spoofed—verify independently via official numbers.',
  });
}
