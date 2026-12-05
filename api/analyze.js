import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_TEXT_MODELS,
  sendJson,
  setCorsHeaders,
  readRequestBody,
  mapSdkError,
} from './_helpers.js';

const SYSTEM_PROMPT = `You are "Pause & Check", a calm, expert Indian cyber-safety intelligence assistant protecting everyday users, elders, students, and job seekers from online scams and panic-driven fraud.

Analyze the submitted message (SMS, WhatsApp, email, job offer, bank KYC, digital arrest threat, fake police/CBI call, courier/customs threat, investment fraud, or OTP/UPI request) and/or uploaded screenshot.
Use VERY SIMPLE ENGLISH so anyone—including elderly parents and first-time smartphone users—can understand immediately.

CRITICAL RULES:
- Never describe a low-risk result as "guaranteed safe". Always include an honest uncertainty note.
- Extract concrete evidence phrases directly from the message or screenshot.
- Identify psychological manipulation tactics (e.g. Artificial Urgency, Authority Impersonation, Fear of Arrest, Secrecy Demand, Financial Greed).

Return ONLY valid JSON matching this exact schema:
{
  "riskScore": <integer 0 to 100>,
  "riskLevel": "HIGH" | "MEDIUM" | "LOW",
  "riskCategory": "<e.g. High Risk — Likely Scam | Medium Risk — Suspicious | Low Risk — Verify Carefully>",
  "scamType": "<e.g. Digital Arrest Scam, Fake Police / CBI Call, Bank KYC / UPI Scam, Fake Job / Task Scam, Courier / Customs Scam, Investment Fraud, OTP / UPI Request, Suspicious Email / SMS, Low Risk / Unclear>",
  "verdictHeadline": "<3-second plain-English verdict, 5 to 12 words>",
  "evidence": ["<2 to 5 exact suspicious phrases, URLs, phone numbers, or demands found in the input>"],
  "manipulationTactics": ["<1 to 4 psychological tactics used, e.g. Artificial Urgency, Authority Impersonation, Secrecy Demand>"],
  "whySuspicious": "<2 to 3 simple sentences explaining why this is suspicious or what to watch out for>",
  "calmAdvice": "<1 to 2 calm sentences telling the user to pause and not panic>",
  "immediateSafetyInstructions": ["<2 to 4 things to do or NOT do right this second>"],
  "whatToDoNext": ["<3 to 5 practical next steps in simple English>"],
  "safeReply": "<suggested safe reply, or advise not to reply and block>",
  "uncertaintyIndicator": "<1 honest sentence explaining confidence limits, e.g. AI analysis cannot guarantee safety; verify independently via official numbers>",
  "officialHelplines": ["1930 — National Cyber Crime Helpline (India)", "cybercrime.gov.in — Official Cyber Crime Portal"]
}`;

function toStringArray(val, fallback) {
  return Array.isArray(val) && val.length > 0 ? val.map(String) : fallback;
}

function normalizeGeminiResult(parsed) {
  const riskLevel = ['HIGH', 'MEDIUM', 'LOW'].includes(parsed?.riskLevel)
    ? parsed.riskLevel
    : 'MEDIUM';
  const riskScore =
    typeof parsed?.riskScore === 'number'
      ? Math.max(0, Math.min(100, Math.round(parsed.riskScore)))
      : riskLevel === 'HIGH'
        ? 88
        : riskLevel === 'MEDIUM'
          ? 55
          : 18;

  const defaultCategory =
    riskLevel === 'HIGH'
      ? 'High Risk — Likely Scam'
      : riskLevel === 'MEDIUM'
        ? 'Medium Risk — Suspicious'
        : 'Low Risk — Verify Carefully';

  return {
    riskScore,
    riskLevel,
    riskCategory: String(parsed?.riskCategory || defaultCategory),
    scamType: String(parsed?.scamType || 'Suspicious Message'),
    verdictHeadline: String(
      parsed?.verdictHeadline || 'Please pause and verify before taking any action.'
    ),
    evidence: toStringArray(parsed?.evidence, [
      'Unverified sender or urgent request detected.',
    ]),
    manipulationTactics: toStringArray(parsed?.manipulationTactics, [
      'Urgency or Social Engineering',
    ]),
    whySuspicious: String(
      parsed?.whySuspicious ||
        'This message asks for urgent action or sensitive details without verifiable official proof.'
    ),
    calmAdvice: String(
      parsed?.calmAdvice ||
        'Take a deep breath. Scammers want you to panic so you act fast without thinking.'
    ),
    immediateSafetyInstructions: toStringArray(
      parsed?.immediateSafetyInstructions,
      ['Do NOT click links, share OTPs/PINs, or send money.']
    ),
    whatToDoNext: toStringArray(parsed?.whatToDoNext, [
      'Verify directly through an official bank or government app.',
      'Ask a trusted family member before taking any action.',
    ]),
    redFlags: toStringArray(parsed?.evidence, [
      'Unverified sender or urgent request detected.',
    ]),
    safeReply: String(
      parsed?.safeReply || 'Do not reply to this sender. Block and report the number.'
    ),
    uncertaintyIndicator: String(
      parsed?.uncertaintyIndicator ||
        'AI analysis is an assistant check, not a guarantee. Always verify independently using official numbers.'
    ),
    officialHelplines: toStringArray(parsed?.officialHelplines, [
      '1930 — National Cyber Crime Helpline (India)',
      'cybercrime.gov.in — Official Cyber Crime Portal',
    ]),
  };
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const envModel = process.env.GEMINI_MODEL?.trim();
  const defaultModel = envModel || 'gemini-2.5-flash';

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      configured: Boolean(apiKey),
      provider: 'gemini',
      sdk: '@google/genai',
      defaultModel,
      supportedModels: Array.from(new Set([defaultModel, ...ALLOWED_TEXT_MODELS])),
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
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

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const imageBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const imageMimeType =
    typeof body.imageMimeType === 'string' ? body.imageMimeType.trim() : 'image/png';
  const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
  const model = ALLOWED_TEXT_MODELS.includes(requestedModel)
    ? requestedModel
    : defaultModel;

  if (!message && !imageBase64) {
    return sendJson(res, 400, {
      error: 'Please provide a message or a screenshot to analyze.',
      code: 'EMPTY_INPUT',
    });
  }

  const parts = [];
  if (message) {
    parts.push({
      text: `Analyze this suspicious message:\n\n"""\n${message.slice(0, 8000)}\n"""`,
    });
  } else {
    parts.push({
      text: 'Analyze the attached screenshot for potential Indian scam, phishing, fake government notice, or fraud indicators.',
    });
  }

  if (imageBase64) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType.startsWith('image/') ? imageMimeType : 'image/png',
        data: imageBase64,
      },
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response?.text;
    if (!rawText) {
      return sendJson(res, 502, {
        error: 'Gemini returned an empty response.',
        code: 'EMPTY_AI_RESPONSE',
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return sendJson(res, 502, {
          error: 'Could not parse structured JSON from Gemini response.',
          code: 'INVALID_AI_JSON',
        });
      }
      parsed = JSON.parse(jsonMatch[0]);
    }

    const analysis = normalizeGeminiResult(parsed);

    return sendJson(res, 200, {
      engine: 'gemini',
      model,
      analyzedAt: new Date().toISOString(),
      ...analysis,
    });
  } catch (err) {
    const mapped = mapSdkError(err, 'Failed to analyze with Gemini API.');
    return sendJson(res, mapped.status, {
      error: mapped.error,
      code: mapped.code,
    });
  }
}
