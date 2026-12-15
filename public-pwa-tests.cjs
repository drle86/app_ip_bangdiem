'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const {test, before} = require('node:test');

const origin = 'https://handbook.example';
const files = new Map([
  ['/index.html', fs.readFileSync('index.html', 'utf8')],
  ['/sw.js', fs.readFileSync('sw.js', 'utf8')],
  ['/config.js', fs.readFileSync('config.js', 'utf8')],
  ['/manifest.webmanifest', fs.readFileSync('manifest.webmanifest', 'utf8')]
]);
const env = {ASSETS: {fetch(request) {
  const body = files.get(new URL(request.url).pathname);
  return body === undefined ? new Response(null, {status: 404}) : new Response(body);
}}};
let worker;
before(async () => { worker = (await import('./worker.mjs')).default; });

test('Public PWA shell and recovery URL open without identity or license bindings', async () => {
  for (const path of ['/', '/app', ...files.keys()]) {
    const result = await worker.fetch(new Request(origin + path), env);
    assert.equal(result.status, 200, path);
    assert.match(result.headers.get('cache-control'), /no-cache.*must-revalidate/, path);
    assert.equal(await result.text(), files.get(path === '/' || path === '/app' ? '/index.html' : path));
  }
});

test('Former OTP and license endpoints do not issue a redirect or license', async () => {
  for (const [path, method] of [['/offline-sign-in', 'GET'], ['/api/offline-license', 'POST']]) {
    const result = await worker.fetch(new Request(origin + path, {method}), env);
    assert.equal(result.status, 404, path);
    assert.equal(result.headers.get('location'), null);
  }
});

test('Public shell keeps controls and has no access gate in its offline assets', () => {
  const html = files.get('/index.html');
  assert.match(html, /id="pwaVerify"/);
  assert.match(html, /id="pwaBuild"/);
  assert.match(html, /id="pwaReload"/);
  assert.doesNotMatch(html, /offlineRight|offline-right-locked|offline-license\.js/);
  assert.doesNotMatch(files.get('/config.js'), /OFFLINE_LICENSE_PUBLIC_KEY/);
  assert.doesNotMatch(files.get('/sw.js'), /offline-license\.js/);
  assert.equal(fs.existsSync('offline-license.js'), false);
});
