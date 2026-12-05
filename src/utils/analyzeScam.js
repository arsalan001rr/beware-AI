import { analyzeWithRules } from './ruleBasedAnalyzer.js';

export async function checkServerStatus(endpoint = '/api/analyze') {
  try {
    const res = await fetch(endpoint, { method: 'GET' });
    if (!res.ok) {
      return { reachable: false, configured: false };
    }
    const data = await res.json();
    return {
      reachable: true,
      configured: Boolean(data.configured),
      provider: data.provider || 'gemini',
      defaultModel: data.defaultModel || 'gemini-2.5-flash',
      supportedModels: data.supportedModels || ['gemini-2.5-flash', 'gemini-2.5-pro'],
    };
  } catch {
    return { reachable: false, configured: false };
  }
}

export async function analyzeScam({
  message,
  imageBase64,
  imageMimeType,
  mode = 'auto',
  endpoint = '/api/analyze',
  model = 'gemini-2.5-flash',
}) {
  const hasImage = Boolean(imageBase64);

  if (mode === 'offline') {
    return {
      ...analyzeWithRules({ message, hasImage }),
      fallbackReason: null,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        imageBase64,
        imageMimeType,
        model,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        data?.error || `Server returned status ${response.status}.`;
      const errorCode = data?.code || 'API_ERROR';

      if (mode === 'gemini') {
        const err = new Error(errorMessage);
        err.code = errorCode;
        throw err;
      }

      const fallback = analyzeWithRules({ message, hasImage });
      return {
        ...fallback,
        fallbackReason:
          errorCode === 'NO_API_KEY'
            ? 'Gemini API key is not configured on the server. Using Offline Rule-Based Shield.'
            : `Gemini AI unavailable (${errorMessage}). Using Offline Rule-Based Shield.`,
      };
    }

    return {
      ...data,
      engine: 'gemini',
      fallbackReason: null,
    };
  } catch (err) {
    if (mode === 'gemini') {
      throw err;
    }

    const fallback = analyzeWithRules({ message, hasImage });
    return {
      ...fallback,
      fallbackReason:
        'Could not reach the AI server. Using Offline Rule-Based Shield.',
    };
  }
}
