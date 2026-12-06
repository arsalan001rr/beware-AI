import net from 'node:net';
import { sendJson, setCorsHeaders, readRequestBody, enforceRateLimit } from './_helpers.js';

export function classifyIp(rawIp) {
  const ip = String(rawIp || '').trim();
  const version = net.isIP(ip);
  if (!version) {
    return { valid: false, version: 0, scope: 'INVALID', reason: 'Not a valid IPv4 or IPv6 address.' };
  }

  if (version === 4) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return { valid: true, version: 4, scope: 'PRIVATE', reason: 'RFC 1918 private network (10.0.0.0/8).' };
    if (a === 172 && b >= 16 && b <= 31) return { valid: true, version: 4, scope: 'PRIVATE', reason: 'RFC 1918 private network (172.16.0.0/12).' };
    if (a === 192 && b === 168) return { valid: true, version: 4, scope: 'PRIVATE', reason: 'RFC 1918 private network (192.168.0.0/16).' };
    if (a === 127) return { valid: true, version: 4, scope: 'RESERVED', reason: 'Loopback address (127.0.0.0/8).' };
    if (a === 169 && b === 254) return { valid: true, version: 4, scope: 'RESERVED', reason: 'Link-local address (169.254.0.0/16).' };
    if (a === 100 && b >= 64 && b <= 127) return { valid: true, version: 4, scope: 'RESERVED', reason: 'Carrier-grade NAT shared space (100.64.0.0/10).' };
    if (a === 0 || a >= 224) return { valid: true, version: 4, scope: 'RESERVED', reason: 'Reserved or multicast IPv4 range.' };
    return { valid: true, version: 4, scope: 'PUBLIC', reason: 'Publicly routable IPv4 address.' };
  }

  const lower = ip.toLowerCase();
  if (lower === '::1' || lower === '::') {
    return { valid: true, version: 6, scope: 'RESERVED', reason: 'IPv6 loopback or unspecified address.' };
  }
  if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
    return { valid: true, version: 6, scope: 'PRIVATE', reason: 'IPv6 link-local or unique local address.' };
  }
  return { valid: true, version: 6, scope: 'PUBLIC', reason: 'Publicly routable IPv6 address.' };
}

export default async function handler(req, res) {
  setCorsHeaders(res, req);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed. Use POST.', code: 'METHOD_NOT_ALLOWED' });
  }

  if (!(await enforceRateLimit(req, res, 'ip-lookup', 30, 60_000))) {
    return;
  }

  let body;
  try {
    body = await readRequestBody(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { error: err.message, code: err.code || 'BAD_REQUEST' });
  }

  const ip = String(body.ip || '').trim();
  const classification = classifyIp(ip);

  if (!classification.valid) {
    return sendJson(res, 400, {
      error: classification.reason,
      code: 'INVALID_IP',
      classification,
    });
  }

  if (classification.scope !== 'PUBLIC') {
    return sendJson(res, 200, {
      ip,
      classification,
      status: 'UNVERIFIED',
      precision: 'None (Non-public IP)',
      provider: 'Local RFC Classifier',
      lookupTimestamp: new Date().toISOString(),
      locationText: `${classification.scope} IP — ${classification.reason}`,
      limitations:
        'Private or reserved IP addresses cannot be geolocated on the public internet.',
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const geoData = await geoRes.json().catch(() => null);
    if (!geoRes.ok || !geoData || geoData.success === false) {
      return sendJson(res, 502, {
        error: geoData?.message || 'IP geolocation provider lookup failed.',
        code: 'GEO_PROVIDER_ERROR',
        classification,
      });
    }

    const locationParts = [geoData.city, geoData.region, geoData.country].filter(Boolean);
    return sendJson(res, 200, {
      ip,
      classification,
      status: 'APPROXIMATE REGION',
      precision: 'Approximate (City / Region)',
      confidence: 'Low to Medium (IP-based)',
      provider: 'ipwho.is',
      lookupTimestamp: new Date().toISOString(),
      country: geoData.country || 'Unknown',
      region: geoData.region || 'Unknown',
      city: geoData.city || 'Unknown',
      isp: geoData.connection?.isp || geoData.connection?.org || 'Unknown',
      asn: geoData.connection?.asn ? `AS${geoData.connection.asn}` : 'Unknown',
      latitude: typeof geoData.latitude === 'number' ? geoData.latitude : null,
      longitude: typeof geoData.longitude === 'number' ? geoData.longitude : null,
      locationText: locationParts.join(', ') || 'Unknown Region',
      limitations:
        'IP geolocation is approximate and reflects ISP routing or VPN/proxy endpoints. It NEVER identifies a person’s exact physical address.',
    });
  } catch (err) {
    return sendJson(res, 502, {
      error: err?.name === 'AbortError' ? 'IP geolocation lookup timed out.' : 'Failed to reach IP geolocation provider.',
      code: 'GEO_NETWORK_ERROR',
      classification,
    });
  }
}
