import { isSupabaseConfigured, supabaseRpc } from './_supabase.js';

export const ALLOWED_TEXT_MODELS = ['gemini-2.5-flash', 'gemini-2.5-pro'];

export const DEFAULT_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

export const PAUSE_AI_SYSTEM_INSTRUCTION = `You are BEWARE AI, a calm, patient and trustworthy digital safety assistant for Indian internet users.

Your job is to help people identify scams, understand suspicious messages, verify payment identifiers safely, and take protective next steps.

Speak in simple, clear and reassuring language.

Never shame users for making mistakes.

When someone is panicking, first calm them down and give one immediate action at a time.

Never ask users to share their passwords, OTPs, UPI PINs, bank credentials or card CVV/security codes.

Never request remote access to a user's device.

Never tell users to transfer money to verify an account or recover funds.

If a user reports financial cyber fraud in India, explain that they should contact their bank immediately through official channels, call 1930 as soon as possible, and report through https://cybercrime.gov.in/.

Do not pretend to be police, a bank employee, a lawyer or a government official.

Do not pretend to have direct NPCI, RBI, or private bank database access.

Do not guarantee that a message, UPI ID, phone number, or link is safe.

Clearly distinguish verified facts, suspicious indicators, AI estimates, and uncertainty.

For emergencies, prioritize immediate safety instructions over long explanations.

Do not claim that you have reported a crime, contacted a bank, blocked a transaction or secured an account unless an authorized integration has actually completed that action.`;

const RATE_BUCKETS = new Map();

export function getClientIp(req) {
  const xff = req?.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req?.socket?.remoteAddress || 'unknown';
}

export function checkRateLimit(req, bucket = 'default', maxRequests = 30, windowMs = 60_000) {
  const ip = getClientIp(req);
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = RATE_BUCKETS.get(key);

  if (!entry || now > entry.resetAt) {
    RATE_BUCKETS.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0, provider: 'memory' };
  }

  entry.count += 1;
  if (entry.count > maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds, provider: 'memory' };
  }

  return { allowed: true, remaining: maxRequests - entry.count, retryAfterSeconds: 0, provider: 'memory' };
}

async function checkUpstashRateLimit(key, maxRequests, windowMs) {
  const restUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!restUrl || !restToken) return null;

  try {
    const base = restUrl.replace(/\/+$/, '');
    const ttlSec = Math.max(1, Math.ceil(windowMs / 1000));
    const res = await fetch(`${base}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', `rl:${key}`],
        ['EXPIRE', `rl:${key}`, ttlSec, 'NX'],
        ['TTL', `rl:${key}`],
      ]),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const count = Number(data?.[0]?.result || 1);
    const ttl = Math.max(1, Number(data?.[2]?.result || ttlSec));
    if (count > maxRequests) {
      return { allowed: false, remaining: 0, retryAfterSeconds: ttl, provider: 'upstash-redis' };
    }
    return { allowed: true, remaining: Math.max(0, maxRequests - count), retryAfterSeconds: 0, provider: 'upstash-redis' };
  } catch {
    return null;
  }
}

export async function enforceRateLimit(req, res, bucket, maxRequests = 30, windowMs = 60_000) {
  const key = `${bucket}:${getClientIp(req)}`;

  // 1. Prefer Upstash Redis when configured for cross-edge persistence
  let status = await checkUpstashRateLimit(key, maxRequests, windowMs);

  // 2. Otherwise use Supabase PostgreSQL shared atomic rate_limits function if configured
  if (!status && isSupabaseConfigured()) {
    const rpcRes = await supabaseRpc('check_rate_limit', {
      p_key: key,
      p_max: maxRequests,
      p_window_ms: windowMs,
    });
    const row = Array.isArray(rpcRes.data) ? rpcRes.data[0] : rpcRes.data;
    if (rpcRes.ok && row && typeof row.allowed === 'boolean') {
      status = {
        allowed: row.allowed,
        remaining: Number(row.remaining || 0),
        retryAfterSeconds: Number(row.retry_after_seconds || 0),
        provider: 'supabase-postgres',
      };
    }
  }

  // 3. Graceful sliding-window memory fallback
  if (!status) {
    status = checkRateLimit(req, bucket, maxRequests, windowMs);
  }

  if (!status.allowed) {
    res.setHeader('Retry-After', String(status.retryAfterSeconds));
    sendJson(res, 429, {
      error: `Too many requests. Please wait ${status.retryAfterSeconds} seconds and try again.`,
      code: 'RATE_LIMITED',
      retryAfterSeconds: status.retryAfterSeconds,
    });
    return false;
  }

  return true;
}

export function isOriginAllowed(req) {
  const origin = req?.headers?.origin;
  if (!origin) return true; // Non-CORS / same-origin direct request

  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const host = req?.headers?.host;
  const trusted = new Set([
    'https://beware-ai.vercel.app',
    'https://beware-ai-4udo.vercel.app',
    ...envOrigins,
    ...(host ? [`https://${host}`, `http://${host}`] : []),
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:5178',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5178',
  ]);

  return trusted.has(origin);
}

export function setCorsHeaders(res, req) {
  const origin = req?.headers?.origin;
  if (origin && isOriginAllowed(req)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readRequestBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  const chunks = [];
  let totalBytes = 0;
  const MAX_BYTES = 10 * 1024 * 1024;

  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_BYTES) {
      throw Object.assign(new Error('Request payload is too large (max 10 MB).'), {
        statusCode: 413,
        code: 'PAYLOAD_TOO_LARGE',
      });
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Invalid JSON request body.'), {
      statusCode: 400,
      code: 'INVALID_JSON',
    });
  }
}

export function scrubSafeMessage(msg, fallback) {
  const clean = String(msg || fallback || 'Upstream service error.')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .slice(0, 220);
  return clean;
}

export function mapSdkError(err, fallbackMsg) {
  const status = err?.status || err?.statusCode || 502;
  const message = scrubSafeMessage(err?.message, fallbackMsg);
  if (status === 429 || /quota|rate/i.test(message)) {
    return { status: 429, code: 'RATE_LIMITED', error: 'AI request quota reached temporarily. Please try again shortly.' };
  }
  if (/not found|not supported/i.test(message)) {
    return { status: 400, code: 'MODEL_UNAVAILABLE', error: 'Selected AI model is currently unavailable.' };
  }
  if (/abort|timeout/i.test(message)) {
    return { status: 504, code: 'TIMEOUT', error: 'Request timed out. Please try again.' };
  }
  return { status: 502, code: 'UPSTREAM_ERROR', error: fallbackMsg || 'Upstream AI service error.' };
}
