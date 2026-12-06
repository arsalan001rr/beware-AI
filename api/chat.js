import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_TEXT_MODELS,
  PAUSE_AI_SYSTEM_INSTRUCTION,
  sendJson,
  setCorsHeaders,
  readRequestBody,
  mapSdkError,
  enforceRateLimit,
} from './_helpers.js';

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
      error: 'Method not allowed.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'chat', 25, 60_000))) {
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

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return sendJson(res, 400, {
      error: 'Please enter a question or message.',
      code: 'EMPTY_INPUT',
    });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
  const requestedModel = typeof body.model === 'string' ? body.model.trim() : '';
  const model = ALLOWED_TEXT_MODELS.includes(requestedModel)
    ? requestedModel
    : defaultModel;
  const useSearch = Boolean(body.useSearch);

  const contents = [];
  for (const turn of history) {
    if (turn && typeof turn.text === 'string' && turn.text.trim()) {
      contents.push({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: turn.text.trim().slice(0, 4000) }],
      });
    }
  }
  contents.push({
    role: 'user',
    parts: [{ text: message.slice(0, 4000) }],
  });

  try {
    const ai = new GoogleGenAI({ apiKey });
    const config = {
      systemInstruction: PAUSE_AI_SYSTEM_INSTRUCTION,
      temperature: 0.4,
    };
    if (useSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    const reply = response?.text?.trim();
    if (!reply) {
      return sendJson(res, 502, {
        error: 'Gemini returned an empty reply.',
        code: 'EMPTY_AI_RESPONSE',
      });
    }

    const groundingChunks =
      response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .map((chunk) => ({
        title: chunk?.web?.title || '',
        uri: chunk?.web?.uri || '',
      }))
      .filter((s) => s.uri);

    return sendJson(res, 200, {
      engine: 'gemini',
      model,
      reply,
      sources,
      answeredAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = mapSdkError(err, 'Failed to get response from Gemini.');
    return sendJson(res, mapped.status, {
      error: mapped.error,
      code: mapped.code,
    });
  }
}
