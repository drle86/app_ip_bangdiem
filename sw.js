const APP_VERSION = '0.8.12g';
const CACHE_NAME = 'lam-sang-v0-8-12g';
const RELEASE_ID = '510f4d529ddd302ddf2bc7b8ee0ca588c3f98bc9ac3d3ef2ab40347347a3ce75';
const RELEASE_ASSETS = {
  "./": "39ebd17c86f6cbcffa3bd433454e00b98cb1c3c0288cfcff87a74a08c516cb7b",
  "./index.html": "39ebd17c86f6cbcffa3bd433454e00b98cb1c3c0288cfcff87a74a08c516cb7b",
  "./manifest.webmanifest": "52f2a872ee1b664f31d836c98e9b1bda4d1ae80fa74b9bdebb19d8bd8918e13c",
  "./icon-180.png": "519627f9942e00f716b0c493539d416b54a7b2b8402db9328ec4147c232af76b",
  "./icon-192.png": "b7e1a39bd8443459dab918a52d69527333f826864a9928fa25ca54ffbeab861d",
  "./icon-512.png": "118e4ea64c69d155adde3ee1b04850916afea213df5300634dab7de780e1ec6c",
  "./config.js": "f04580428bc3b0feb3e0448aa289574799a312f199ae2d476b247991e97a3319",
  "./score-engine.js": "8f6ab95bd0d14f3ccba8b8501cb09df2efe7caef0574c5cce04d3f31b7374455",
  "./data-bangdiem.js": "f0eb315dffac335dc08c7323736d8a1b983a58b625ab39c93329f0d64685d07c",
  "./diagnosis-engine.js": "0431cc3b6d9e9d0f58bb3fe20adc0ea9c2b7dc32952a04d49e15f1aae511a5c6",
  "./data-chandoan.js": "1bec4a702b637b1dcd303248d2497aba2f10a7bc52d97c9e7c21f16127536a1a",
  "./protocol-schema.js": "c1e35ec14c4e42570110a05f39e242241303657f48f06669bf402922a44961b0",
  "./protocol-validator.js": "fdc02562c1374c8fe2a0d04cf94038dfb8157386a2a3a16108d0994171f97b3a",
  "./protocol-catalog.js": "f02251172b876aa7206574bb41954be44e4d3d67c39e32ab471c3defada74d38",
  "./data-phacdo.js": "9eaf840ba68b982508e45f16196f1b18ae80f5983b24636126edf3fdf3264d10",
  "./protocol-engine.js": "f85146e147305611f57985e5e1db3bd3916b0f083ecae980af77b9a1d19b9ed9",
  "./calculation-engine.js": "2fff5261d95dce7b8fe4adae8da67cf5120eac25ad71a01feafc436fb4fe5617",
  "./blood-gas-engine.js": "5c9fbe13d1a3e1f463958f69431367f11887f77c2122b7fea7f9fe8c5b7a09db",
  "./data-tinhlieu.js": "ab17e023faefdb4f17664ede8d7c50a519814e38693dd1609d5d7e30174ad0a9"
};
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'lam-sang:' + encodeURIComponent(SCOPE) + ':';
const STORAGE_NAME = CACHE_PREFIX + CACHE_NAME + ':' + RELEASE_ID;
const REQUIRED = Object.keys(RELEASE_ASSETS);
const ASSETS = new Map(REQUIRED.map(path => {
  const url = new URL(path, SCOPE);
  return [url.pathname, {path, url: url.href, hash: RELEASE_ASSETS[path]}];
}));
const INTEGRITY_HEADER = 'x-lam-sang-sha256';
let recovery;

function canonicalBytes(path, bytes) {
  return path.endsWith('.png') ? bytes : new TextEncoder().encode(
    new TextDecoder().decode(bytes).replace(/\r\n/g, '\n')
  );
}

async function matchesRelease(asset, bytes) {
  const digest = await crypto.subtle.digest('SHA-256', canonicalBytes(asset.path, bytes));
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return hex === asset.hash;
}

async function downloadAsset(asset) {
  const response = await fetch(asset.url, {cache: 'reload', redirect: 'error'});
  if (!response.ok) throw new Error('Không tải được ' + asset.path);
  const bytes = await response.arrayBuffer();
  if (!(await matchesRelease(asset, bytes))) throw new Error('Sai bản phát hành: ' + asset.path);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.set(INTEGRITY_HEADER, asset.hash);
  return [asset.url, new Response(bytes, {headers})];
}

function markedForRelease(response, asset) {
  return response?.ok && response.headers.get(INTEGRITY_HEADER) === asset.hash;
}

async function checkRelease() {
  const base = {version: APP_VERSION, cache: CACHE_NAME, scope: SCOPE, required: REQUIRED};
  try {
    const checks = await Promise.all([...ASSETS.values()].map(async asset => {
      const response = await caches.match(asset.url, {cacheName: STORAGE_NAME});
      if (!response) return {path: asset.path, problem: 'missing'};
      if (!markedForRelease(response, asset)) return {path: asset.path, problem: 'invalid'};
      const bytes = await response.arrayBuffer();
      return await matchesRelease(asset, bytes)
        ? {path: asset.path, bytes: bytes.byteLength}
        : {path: asset.path, problem: 'invalid'};
    }));
    const issues = checks.filter(row => row.problem);
    const bytes = checks.reduce((sum, row) => sum + (row.bytes || 0), 0);
    return {...base, state: issues.length ? 'incomplete' : 'ready', issues, bytes};
  } catch {
    return {...base, state: 'error', issues: [], bytes: null};
  }
}

async function installRelease() {
  // Xác minh toàn bộ bản phát hành trước khi ghi vào cache riêng của bản này.
  const entries = await Promise.all([...ASSETS.values()].map(downloadAsset));
  const existed = await caches.has(STORAGE_NAME);
  const cache = await caches.open(STORAGE_NAME);
  try {
    for (const [url, response] of entries) await cache.put(url, response);
  } catch (error) {
    if (!existed) await caches.delete(STORAGE_NAME).catch(() => {});
    throw error;
  }
}

async function repairRelease() {
  const before = await checkRelease();
  if (before.state !== 'incomplete') return before;
  try {
    const paths = new Set(before.issues.map(row => row.path));
    const damaged = [...ASSETS.values()].filter(asset => paths.has(asset.path));
    const entries = await Promise.all(damaged.map(downloadAsset));
    const cache = await caches.open(STORAGE_NAME);
    for (const [url, response] of entries) await cache.put(url, response);
    return await checkRelease();
  } catch {
    return {...await checkRelease(), repairFailed: true};
  }
}

self.addEventListener('install', event => {
  event.waitUntil(installRelease());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(key =>
        key.startsWith(CACHE_PREFIX) && key !== STORAGE_NAME
      ).map(key => caches.delete(key)));
    } catch {
      // Lỗi dọn cache cũ không làm gián đoạn bản vừa cài.
    }
  })());
});

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !event.source?.url?.startsWith(SCOPE)) return;
  let response;
  if (event.data?.type === 'cache-status') response = checkRelease();
  else if (event.data?.type === 'cache-repair' && event.data.version === APP_VERSION) {
    if (!recovery) recovery = repairRelease().finally(() => { recovery = undefined; });
    response = recovery;
  } else return;
  event.waitUntil(response.then(result => port.postMessage(result)));
});

function repairPageScript(version) {
  const button = document.getElementById('repair');
  const status = document.getElementById('result');
  button.addEventListener('click', () => {
    const controller = navigator.serviceWorker?.controller;
    if (!controller || typeof MessageChannel !== 'function' || navigator.onLine === false) {
      status.textContent = 'Kết nối mạng và mở lại ứng dụng trước khi thử phục hồi.';
      return;
    }
    const channel = new MessageChannel();
    button.disabled = true;
    const finish = message => {
      clearTimeout(timeout);
      channel.port1.close();
      status.textContent = message;
      button.disabled = false;
    };
    const timeout = setTimeout(() => finish('Chưa nhận được kết quả. Kiểm tra kết nối và thử lại.'), 15000);
    channel.port1.onmessage = ({data}) => finish(data?.version === version && data.state === 'ready'
      ? 'Đã xác minh cache. Bạn có thể tải lại trang này.'
      : 'Chưa thể phục hồi. Hãy kiểm tra kết nối và thử lại sau.');
    try {
      controller.postMessage({type: 'cache-repair', version}, [channel.port2]);
    } catch {
      channel.port2.close();
      finish('Không thể liên lạc với Service Worker.');
    }
  });
}

function unavailableResponse(navigation) {
  if (!navigation) return new Response('Bộ đệm ứng dụng thiếu hoặc không hợp lệ.', {status: 503});
  const html = '<!doctype html><html lang="vi"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Phục hồi Sổ Tay Lâm Sàng</title>' +
    '<body style="font:16px system-ui;max-width:38rem;margin:2rem auto;padding:1rem">' +
    '<h1>Ứng dụng chưa mở được</h1><p>Bộ đệm ứng dụng thiếu hoặc không hợp lệ. Kết nối mạng rồi chọn Phục hồi cache.</p>' +
    '<p>Hoàn tất công việc trong các cửa sổ ứng dụng khác trước khi tải lại.</p>' +
    '<button id="repair" style="min-height:44px">Phục hồi cache</button><p id="result" role="status"></p>' +
    '<script>(' + repairPageScript.toString() + ')(' + JSON.stringify(APP_VERSION) + ')</script></body></html>';
  return new Response(html, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const asset = ASSETS.get(url.pathname);
  if (!asset) return;
  if (url.href !== asset.url) {
    event.respondWith(new Response('Đường dẫn tài nguyên không hợp lệ.', {status: 400}));
    return;
  }
  event.respondWith((async () => {
    try {
      const cached = await caches.match(asset.url, {cacheName: STORAGE_NAME});
      if (markedForRelease(cached, asset)) return cached;
    } catch {
      // Tài nguyên ứng dụng chỉ được phục vụ từ cache đã xác minh của bản đang chạy.
    }
    return unavailableResponse(request.mode === 'navigate' && (asset.path === './' || asset.path === './index.html'));
  })());
});
