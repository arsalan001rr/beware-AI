/**
 * Server-only Supabase PostgreSQL REST/RPC client.
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server environment variables.
 * Never exposed to frontend JavaScript.
 */

export function isSupabaseConfigured() {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

function getHeaders(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

export async function supabaseFetch(relativePath, { method = 'GET', body, headers = {}, timeoutMs = 4500 } = {}) {
  if (!isSupabaseConfigured()) {
    return { ok: false, configured: false, data: null, error: 'Supabase not configured' };
  }

  const baseUrl = process.env.SUPABASE_URL.trim().replace(/\/+$/, '');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${baseUrl}/rest/v1/${relativePath}`, {
      method,
      headers: getHeaders(headers),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      return { ok: false, configured: true, status: res.status, data: null, error: 'Database query error' };
    }
    return { ok: true, configured: true, status: res.status, data };
  } catch {
    clearTimeout(timer);
    return { ok: false, configured: true, data: null, error: 'Database connection unavailable' };
  }
}

export async function supabaseRpc(fnName, params, timeoutMs = 3000) {
  return supabaseFetch(`rpc/${encodeURIComponent(fnName)}`, {
    method: 'POST',
    body: params,
    timeoutMs,
  });
}

export async function checkDatabaseHealth() {
  if (!isSupabaseConfigured()) {
    return { configured: false, reachable: false, mode: 'local-fallback' };
  }
  const res = await supabaseFetch('scam_alerts?select=id&limit=1', { timeoutMs: 3000 });
  return {
    configured: true,
    reachable: res.ok,
    mode: res.ok ? 'supabase-postgres' : 'degraded-fallback',
  };
}
