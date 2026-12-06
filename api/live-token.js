import { GoogleGenAI, Modality } from '@google/genai';
import {
  DEFAULT_LIVE_MODEL,
  PAUSE_AI_SYSTEM_INSTRUCTION,
  sendJson,
  setCorsHeaders,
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
  const liveModel = process.env.GEMINI_LIVE_MODEL?.trim() || DEFAULT_LIVE_MODEL;

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      configured: Boolean(apiKey),
      liveModel,
    });
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      error: 'Method not allowed. Use GET or POST.',
      code: 'METHOD_NOT_ALLOWED',
    });
  }

  if (!(await enforceRateLimit(req, res, 'live-token', 15, 60_000))) {
    return;
  }

  if (!apiKey) {
    return sendJson(res, 503, {
      error: 'GEMINI_API_KEY is not configured on the server.',
      code: 'NO_API_KEY',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1alpha' },
    });

    const expireTime = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const newSessionExpireTime = new Date(Date.now() + 2 * 60 * 1000).toISOString();

    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime,
        newSessionExpireTime,
        liveConnectConstraints: {
          model: liveModel,
          config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: PAUSE_AI_SYSTEM_INSTRUCTION,
            inputAudioTranscription: {},
            outputAudioTranscription: {},
          },
        },
      },
    });

    if (!token?.name) {
      return sendJson(res, 502, {
        error: 'Failed to create an ephemeral Gemini Live session token.',
        code: 'TOKEN_CREATE_FAILED',
      });
    }

    return sendJson(res, 200, {
      token: token.name,
      model: liveModel,
      expiresAt: expireTime,
    });
  } catch (err) {
    const mapped = mapSdkError(
      err,
      'Could not authorize Gemini Live voice session.'
    );
    return sendJson(res, mapped.status, {
      error: mapped.error,
      code: mapped.code,
    });
  }
}
