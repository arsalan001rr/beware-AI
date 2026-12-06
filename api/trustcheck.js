import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_TEXT_MODELS,
  sendJson,
  setCorsHeaders,
  readRequestBody,
  mapSdkError,
  enforceRateLimit,
} from './_helpers.js';

const TRUSTCHECK_SYSTEM_PROMPT = `You are "TrustCheck AI", an evidence-based contact verification assistant for Indian users.

Your job is to evaluate whether an incoming caller, business, bank, organisation, or government representative has independently verifiable evidence or shows signs of impersonation.

STRICT RULES:
1. Never trust the caller's own phone number, caller ID, WhatsApp profile, screenshots, or sent ID cards as proof of identity.
2. Separate RISK SCORE (0-100 scam risk) from IDENTITY VERIFICATION STATUS. A low scam-risk score does NOT prove identity.
3. Never assign "GREEN" unless reliable, independent official sources (official website, published official helpline, or verified official domain) confirm the specific claimed contact details AND there are zero suspicious demands.
4. If information is incomplete or the phone/email cannot be independently confirmed against official sources, use "AMBER" (NOT_FULLY_VERIFIED).
5. If there is not enough information to assess (e.g., almost all fields blank or vague), use "GREY" (INSUFFICIENT_INFORMATION).
6. If there are impersonation signs, fake Police/CBI/TRAI/RBI threats, OTP/PIN/password requests, verification fee requests, secrecy demands, artificial urgency, or lookalike domains, use "RED" (HIGH_RISK).
7. Distinguish clearly between verified evidence and mere claims made by the caller.
8. Never invent official phone numbers, websites, or verification results. If you cannot independently verify, state "Not independently verified."

Return ONLY valid JSON matching this schema:
{
  "status": "GREEN" | "AMBER" | "RED" | "GREY",
  "riskScore": <integer 0 to 100>,
  "organisationClaimed": "<string>",
  "assessmentSummary": "<2-3 simple English sentences>",
  "detailsIndependentlyVerified": ["<only facts confirmed by official sources, or empty array if none>"],
  "detailsNotVerified": ["<claims or contact details that could not be independently verified>"],
  "evidenceSupportingAssessment": ["<concrete evidence vs caller claims>"],
  "suspiciousIndicators": ["<specific red flags found, or empty array if none>"],
  "recommendedActions": ["<3 to 5 clear next actions>"],
  "officialSources": [{"title": "<source name>", "url": "<official url>", "verifiedDetail": "<what was checked>"}]
}`;

function toStringArray(val, fallback = []) {
  return Array.isArray(val) && val.length > 0 ? val.map(String) : fallback;
}

const STATUS_COPY = {
  GREEN: {
    code: 'VERIFIED_INDICATORS',
    label: 'GREEN — VERIFIED INDICATORS',
    headline: "Available evidence supports this contact's claimed identity.",
  },
  AMBER: {
    code: 'NOT_FULLY_VERIFIED',
    label: 'AMBER — NOT FULLY VERIFIED',
    headline:
      "We couldn't fully verify this contact. Proceed only after independently contacting the organisation through its official channels.",
  },
  RED: {
    code: 'HIGH_RISK',
    label: 'RED — HIGH RISK',
    headline:
      'Potential impersonation or scam detected. Do not share money, OTPs or sensitive information.',
  },
  GREY: {
    code: 'INSUFFICIENT_INFORMATION',
    label: 'GREY — INSUFFICIENT INFORMATION',
    headline: 'Not enough information to assess this contact.',
  },
};

function normalizeTrustCheckResult(parsed, groundingSources = []) {
  let status = ['GREEN', 'AMBER', 'RED', 'GREY'].includes(parsed?.status)
    ? parsed.status
    : 'AMBER';

  const detailsVerified = toStringArray(parsed?.detailsIndependentlyVerified, []);
  const suspicious = toStringArray(parsed?.suspiciousIndicators, []);
  const modelSources = Array.isArray(parsed?.officialSources)
    ? parsed.officialSources.filter((s) => s && s.url)
    : [];

  const combinedSources = [
    ...modelSources,
    ...groundingSources.map((g) => ({
      title: g.title || 'Official Search Source',
      url: g.uri,
      verifiedDetail: 'Referenced during Google Search grounding',
    })),
  ].slice(0, 5);

  // Guardrail: Never allow GREEN without independent verified evidence & official sources, or if suspicious indicators exist
  if (status === 'GREEN') {
    if (
      suspicious.length > 0 ||
      detailsVerified.length === 0 ||
      combinedSources.length === 0
    ) {
      status = 'AMBER';
    }
  }

  const copy = STATUS_COPY[status];
  const riskScore =
    typeof parsed?.riskScore === 'number'
      ? Math.max(0, Math.min(100, Math.round(parsed.riskScore)))
      : status === 'RED'
        ? 88
        : status === 'AMBER'
          ? 48
          : status === 'GREY'
            ? 35
            : 12;

  return {
    status,
    statusCode: copy.code,
    statusLabel: copy.label,
    statusHeadline: copy.headline,
    riskScore,
    organisationClaimed: String(parsed?.organisationClaimed || 'Unspecified'),
    assessmentSummary: String(
      parsed?.assessmentSummary || copy.headline
    ),
    detailsIndependentlyVerified:
      detailsVerified.length > 0
        ? detailsVerified
        : ['Not independently verified.'],
    detailsNotVerified: toStringArray(parsed?.detailsNotVerified, [
      'Caller identity and phone number ownership could not be independently confirmed.',
    ]),
    evidenceSupportingAssessment: toStringArray(
      parsed?.evidenceSupportingAssessment,
      ['Assessment is based on the details provided by the user.']
    ),
    suspiciousIndicators: suspicious,
    recommendedActions: toStringArray(parsed?.recommendedActions, [
      'End the call politely.',
      'Do not share OTPs, passwords, or payment PINs.',
      "Find the organisation's contact information independently.",
      'Call the official number published on its website, card, or official documents.',
      'Ask the organisation to confirm whether the contact is genuine.',
    ]),
    officialSources: combinedSources,
    verificationDate: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const defaultModel = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      configured: Boolean(apiKey),
      provider: 'gemini',
      defaultModel,
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'trustcheck', 25, 60_000))) {
    return;
  }

  if (!apiKey) {
    return sendJson(res, 503, {
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'NO_API_KEY',
    });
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

  const fields = {
    callerName: String(body.callerName || '').trim(),
    organisationName: String(body.organisationName || '').trim(),
    phoneNumber: String(body.phoneNumber || '').trim(),
    department: String(body.department || '').trim(),
    reason: String(body.reason || '').trim(),
    askedToDo: String(body.askedToDo || '').trim(),
    websiteOrEmail: String(body.websiteOrEmail || '').trim(),
    summary: String(body.summary || '').trim(),
  };
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const imageMimeType =
    typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : 'image/png';

  const hasAnyText = Object.values(fields).some(Boolean);
  if (!hasAnyText && !imageBase64) {
    return sendJson(res, 400, {
      error: 'Please enter contact details or attach a screenshot.',
      code: 'EMPTY_INPUT',
    });
  }

  const promptText = [
    'Verify this incoming contact claim for an Indian user:',
    `Caller Name: ${fields.callerName || 'Not provided'}`,
    `Organisation Claimed: ${fields.organisationName || 'Not provided'}`,
    `Phone Number: ${fields.phoneNumber || 'Not provided'}`,
    `Claimed Department / Designation: ${fields.department || 'Not provided'}`,
    `Reason for Call: ${fields.reason || 'Not provided'}`,
    `What Caller Is Asking User To Do: ${fields.askedToDo || 'Not provided'}`,
    `Website or Email Provided: ${fields.websiteOrEmail || 'Not provided'}`,
    `Conversation Summary: ${fields.summary || 'Not provided'}`,
  ].join('\n');

  const parts = [{ text: promptText }];
  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType.startsWith('image/') ? imageMimeType : 'image/png',
        data: imageBase64,
      },
    });
  }

  const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
  const model = ALLOWED_TEXT_MODELS.includes(requestedModel)
    ? requestedModel
    : defaultModel;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: TRUSTCHECK_SYSTEM_PROMPT,
        temperature: 0.15,
        tools: [{ googleSearch: {} }],
      },
    });

    const rawText = response?.text;
    if (!rawText) {
      return sendJson(res, 502, {
        error: 'Gemini returned an empty TrustCheck response.',
        code: 'EMPTY_AI_RESPONSE',
      });
    }

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return sendJson(res, 502, {
        error: 'Could not parse structured JSON from TrustCheck response.',
        code: 'INVALID_AI_JSON',
      });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const groundingChunks =
      response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const groundingSources = groundingChunks
      .map((c) => ({ title: c?.web?.title || '', uri: c?.web?.uri || '' }))
      .filter((s) => s.uri);

    const normalized = normalizeTrustCheckResult(parsed, groundingSources);

    return sendJson(res, 200, {
      engine: 'gemini',
      model,
      ...normalized,
    });
  } catch (err) {
    const mapped = mapSdkError(err, 'Failed to verify contact with Gemini AI.');
    return sendJson(res, mapped.status, {
      error: mapped.error,
      code: mapped.code,
    });
  }
}
