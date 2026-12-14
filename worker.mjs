// Access must protect the entire workers.dev host.
const DAY = 86400;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const decode = value => {
  if (!/^[\w-]+$/.test(value)) throw new Error('Invalid base64url');
  return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
};
const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const json = (status, body) => Response.json(body, {status, headers: {
  'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'
}});

async function identity(token, issuer, audience, now) {
  if (!token || token.length > 16384) return null;
  let header, claims, signature, input;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    [header, claims] = parts.slice(0, 2).map(part => JSON.parse(decoder.decode(decode(part))));
    signature = decode(parts[2]);
    input = encoder.encode(parts.slice(0, 2).join('.'));
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || claims.iss !== issuer ||
        !Array.isArray(claims.aud) || !claims.aud.includes(audience) || claims.type !== 'app' ||
        !Number.isSafeInteger(claims.exp) || claims.exp <= now ||
        !Number.isSafeInteger(claims.iat) || claims.iat > now + 60 ||
        (claims.nbf !== undefined && (!Number.isSafeInteger(claims.nbf) || claims.nbf > now)) ||
        typeof claims.sub !== 'string' || !claims.sub || typeof claims.email !== 'string') return null;
  } catch {
    return null;
  }
  const response = await fetch(issuer + '/cdn-cgi/access/certs', {redirect: 'manual', signal: AbortSignal.timeout(6000)});
  if (!response.ok) throw new Error('Access keys unavailable');
  const {keys} = await response.json();
  const jwk = keys.find(key => key.kid === header.kid && key.kty === 'RSA');
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, {name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256'}, false, ['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, input) ? claims : null;
}

async function renew(request, env, url) {
  if (request.method !== 'POST') return json(405, {status: 'method'});
  if (request.headers.get('Origin') !== url.origin || request.headers.get('X-Offline-Renewal') !== '1') {
    return json(403, {status: 'origin'});
  }
  try {
    const issuer = env.ACCESS_TEAM_ORIGIN;
    if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) ||
        !env.ACCESS_APP_AUD || !env.OFFLINE_SIGNING_JWK || !env.OFFLINE_ALLOWED_EMAILS) {
      return json(503, {status: 'unavailable'});
    }
    const allowed = JSON.parse(env.OFFLINE_ALLOWED_EMAILS);
    if (!Array.isArray(allowed) || allowed.some(email => typeof email !== 'string')) {
      return json(503, {status: 'unavailable'});
    }
    const now = Math.floor(Date.now() / 1000);
    const claims = await identity(request.headers.get('Cf-Access-Jwt-Assertion'), issuer, env.ACCESS_APP_AUD, now);
    if (!claims) return json(401, {status: 'session'});
    if (!allowed.some(email => email.trim().toLowerCase() === claims.email.toLowerCase())) {
      return json(403, {status: 'denied'});
    }
    const key = await crypto.subtle.importKey('jwk', JSON.parse(env.OFFLINE_SIGNING_JWK),
      {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
    const payload = encode(encoder.encode(JSON.stringify({v: 1, aud: url.origin, iat: now, exp: now + 30 * DAY})));
    const signature = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, encoder.encode(payload));
    return json(200, {status: 'granted', license: payload + '.' + encode(new Uint8Array(signature))});
  } catch {
    return json(503, {status: 'unavailable'});
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/offline-license') return renew(request, env, url);
    if (url.pathname === '/offline-sign-in') return Response.redirect(new URL('/', url), 303);
    if (url.pathname === '/' || url.pathname === '/app') {
      url.pathname = '/index.html';
      request = new Request(url, request);
    }
    const asset = await env.ASSETS.fetch(request);
    if (['/index.html', '/sw.js', '/config.js', '/manifest.webmanifest'].includes(url.pathname)) {
      const headers = new Headers(asset.headers);
      headers.set('Cache-Control', 'private, no-cache, must-revalidate');
      return new Response(asset.body, {status: asset.status, statusText: asset.statusText, headers});
    }
    return asset;
  }
};
