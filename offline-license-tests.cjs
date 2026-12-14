'use strict';
const assert = require('node:assert/strict');
const {test, before, after} = require('node:test');
const {generateKeyPairSync, sign} = require('node:crypto');
const {verifyOfflineLicense, offlineStatus, OFFLINE_DURATION} = require('./offline-license.js');

const origin = 'https://app.example';
const issuer = 'https://test.cloudflareaccess.com';
const {privateKey, publicKey} = generateKeyPairSync('rsa', {modulusLength: 2048});
const ec = generateKeyPairSync('ec', {namedCurve: 'prime256v1'});
const pin = ec.publicKey.export({format: 'jwk'});
const keys = [{...publicKey.export({format: 'jwk'}), kid: 'access-key'}];
const env = {
  ACCESS_TEAM_ORIGIN: issuer, ACCESS_APP_AUD: 'app-aud',
  OFFLINE_SIGNING_JWK: JSON.stringify(ec.privateKey.export({format: 'jwk'})),
  OFFLINE_ALLOWED_EMAILS: '["doctor@example.com"]'
};
const originalFetch = global.fetch;
const now = Math.floor(Date.now() / 1000);
let worker;
before(async () => {
  worker = (await import('./worker.mjs')).default;
  global.fetch = async (url, options) => {
    assert.equal(url, issuer + '/cdn-cgi/access/certs');
    if (options.redirect === 'error') throw new TypeError('Unsupported redirect mode in workerd');
    assert.equal(options.redirect, 'manual');
    return Response.json({keys});
  };
});
after(() => { global.fetch = originalFetch; });

function jwt(changes = {}, headerChanges = {}) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const header = encode({alg: 'RS256', kid: 'access-key', ...headerChanges});
  const claims = encode({iss: issuer, aud: ['app-aud'], type: 'app', sub: 'doctor',
    email: 'doctor@example.com', exp: now + 3600, iat: now, ...changes});
  const input = header + '.' + claims;
  return input + '.' + sign('sha256', Buffer.from(input), privateKey).toString('base64url');
}
function request(token = jwt(), settings = env, requestOrigin = origin, method = 'POST') {
  return worker.fetch(new Request(origin + '/api/offline-license', {method, headers: {
    Origin: requestOrigin, 'X-Offline-Renewal': '1', 'Cf-Access-Jwt-Assertion': token
  }}), settings);
}

test('Authenticated grant is origin-bound, signed and never cached', async () => {
  const response = await request();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const {status, license} = await response.json();
  assert.equal(status, 'granted');
  const claims = await verifyOfflineLicense(license, pin, origin);
  assert.deepEqual(Object.keys(claims), ['v', 'aud', 'iat', 'exp']);
  assert.equal(claims.exp - claims.iat, OFFLINE_DURATION);
  assert.equal(await verifyOfflineLicense(license, pin, 'https://different.example'), null);
  assert.equal(await verifyOfflineLicense(license, null, origin), null);
});
test('Offline expiry and clock rollback at simulated boundaries', () => {
  const claims = {iat: now, exp: now + OFFLINE_DURATION};
  assert.equal(offlineStatus(claims, claims.exp - 1, now), 'valid');
  assert.equal(offlineStatus(claims, claims.exp, now), 'expired');
  assert.equal(offlineStatus(claims, now + 10, now + 131), 'clock');
  assert.equal(offlineStatus(claims, now - 121, 0), 'clock');
  assert.equal(offlineStatus(claims, claims.exp - 1, claims.exp), 'expired');
  assert.equal(offlineStatus(null, now, 0), 'missing');
});
test('Tampered payload and signature are rejected', async () => {
  const {license} = await (await request()).json();
  const [payload, signature] = license.split('.');
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  data.exp++;
  assert.equal(await verifyOfflineLicense(Buffer.from(JSON.stringify(data)).toString('base64url') + '.' + signature, pin, origin), null);
  assert.equal(await verifyOfflineLicense(payload + '.' + Buffer.alloc(64).toString('base64url'), pin, origin), null);
});
test('Access JWT must have the expected issuer, audience, type, dates, key and signature', async () => {
  for (const token of ['', jwt({iss: 'https://wrong.example'}), jwt({aud: ['wrong']}), jwt({type: 'org'}),
    jwt({exp: now - 1}), jwt({iat: now + 1000}), jwt({nbf: now + 1000}),
    jwt({}, {alg: 'none'}), jwt({}, {kid: 'unknown'}), jwt().replace(/\.[^.]+$/, '.AAAA')]) {
    assert.equal((await request(token)).status, 401);
  }
});
test('Revoked entitlement is denied even while its Access token verifies', async () => {
  const response = await request(jwt(), {...env, OFFLINE_ALLOWED_EMAILS: '[]'});
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), {status: 'denied'});
});
test('Method, cross-origin and unconfigured deployments cannot issue', async () => {
  assert.equal((await request(jwt(), env, origin, 'GET')).status, 405);
  assert.equal((await request(jwt(), env, 'https://different.example')).status, 403);
  assert.equal((await request(jwt(), {})).status, 503);
});
test('Access signing-key outage is unavailable, not a denial', async () => {
  const workingFetch = global.fetch;
  global.fetch = async () => new Response(null, {status: 503});
  try {
    const response = await request();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {status: 'unavailable'});
  } finally {
    global.fetch = workingFetch;
  }
});

test('Access JWKS redirect is rejected without contacting its destination', async () => {
  const workingFetch = global.fetch;
  let calls = 0;
  global.fetch = async (url, options) => {
    calls++;
    assert.equal(url, issuer + '/cdn-cgi/access/certs');
    assert.equal(options.redirect, 'manual');
    return Response.redirect('https://untrusted.example/keys');
  };
  try {
    assert.equal((await request()).status, 503);
    assert.equal(calls, 1);
  } finally {
    global.fetch = workingFetch;
  }
});