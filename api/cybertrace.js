import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_TEXT_MODELS,
  sendJson,
  setCorsHeaders,
  readRequestBody,
  mapSdkError,
  enforceRateLimit,
} from './_helpers.js';

const CYBERTRACE_SYSTEM_PROMPT = `You are "CyberTrace AI", an evidence-based digital forensics and location intelligence assistant for authorized cybersecurity investigators.

STRICT FORENSIC RULES:
1. NEVER invent coordinates, IP lookup results, timestamps, or evidence IDs.
2. Clearly separate EXTRACTED FACTS (only what is present in submitted evidence) from AI INTERPRETATIONS / HYPOTHESES.
3. Always cite the evidence reference ID (e.g., EV-001) supporting each point.
4. Explain uncertainty and limitations clearly.
5. NEVER identify or accuse a suspect solely from an IP address or phone number.
6. Treat IP geolocation strictly as an approximate region, never an exact physical address.
7. Treat temporal correlation as circumstantial context, never proof of identity.

Respond in clear, structured plain English with sections:
- Extracted Facts (with Evidence IDs)
- AI Interpretation & Hypotheses (marked as interpretation)
- Missing Information & Gaps
- Lawful Next Investigative Steps`;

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
    return sendJson(res, 200, { configured: Boolean(apiKey), defaultModel });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' });
  }

  if (!(await enforceRateLimit(req, res, 'cybertrace', 25, 60_000))) {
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
    return sendJson(res, err.statusCode || 400, { error: err.message, code: err.code || 'BAD_REQUEST' });
  }

  const question = String(body.question || '').trim();
  const caseContext = body.caseContext || {};
  const requestedModel = String(body.model || '').trim();
  const model = ALLOWED_TEXT_MODELS.includes(requestedModel) ? requestedModel : defaultModel;

  if (!question) {
    return sendJson(res, 400, { error: 'Please provide an investigation question.', code: 'EMPTY_INPUT' });
  }

  const prompt = [
    `Case Reference: ${caseContext.caseId || 'N/A'}`,
    `Incident Category: ${caseContext.category || 'Unspecified'}`,
    `Submitted Evidence Items (${Array.isArray(caseContext.evidence) ? caseContext.evidence.length : 0}):`,
    JSON.stringify(caseContext.evidence || [], null, 2).slice(0, 6000),
    '',
    `Location Findings:`,
    JSON.stringify(caseContext.locations || [], null, 2).slice(0, 3000),
    '',
    `Timeline Notes:`,
    JSON.stringify(caseContext.timelineNotes || [], null, 2).slice(0, 1500),
    '',
    `Investigator Question: ${question}`,
  ].join('\n');

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: CYBERTRACE_SYSTEM_PROMPT,
        temperature: 0.2,
      },
    });

    const answer = response?.text?.trim();
    if (!answer) {
      return sendJson(res, 502, { error: 'Gemini returned an empty response.', code: 'EMPTY_AI_RESPONSE' });
    }

    return sendJson(res, 200, {
      engine: 'gemini',
      model,
      answer,
      answeredAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = mapSdkError(err, 'Failed to run CyberTrace AI analysis.');
    return sendJson(res, mapped.status, { error: mapped.error, code: mapped.code });
  }
}
