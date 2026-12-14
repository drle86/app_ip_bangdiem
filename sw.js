const APP_VERSION = '1.0.1';
const CACHE_NAME = 'lam-sang-v1-0-1-offline3';
const APP_BUILD_ID = '1.0.1+offline3';
const RELEASE_ID = '332824c416c9e4ec3c94630b9765a0b0279c4278bdf718fae94df17d41c61658';
const RELEASE_ASSETS = {
  "./": "608795a1f726a9b4808ccf02454743a85bd524c6b05610ab02c15934e76b8bf0",
  "./index.html": "608795a1f726a9b4808ccf02454743a85bd524c6b05610ab02c15934e76b8bf0",
  "./manifest.webmanifest": "efdc5a7cf3af67891f0d50538ccb2be4ce1c38985dfee4246e543a80525672d9",
  "./icon-180.png": "519627f9942e00f716b0c493539d416b54a7b2b8402db9328ec4147c232af76b",
  "./icon-192.png": "b7e1a39bd8443459dab918a52d69527333f826864a9928fa25ca54ffbeab861d",
  "./icon-512.png": "118e4ea64c69d155adde3ee1b04850916afea213df5300634dab7de780e1ec6c",
  "./offline-license.js": "f2620d1b2da56f51615eee5d986257f987de922dea004d9dbe5fb5fd2e3de206",
  "./config.js": "6570d2f443ec56266fe54df75168d4872d837c0b1aab1a9f863296b064921914",
  "./score-engine.js": "1a4f1a6a9ccf451f6dcf3838b741f17a47a8f5fb6470acc25b98bdbdd67ee36d",
  "./data-bangdiem.js": "f0eb315dffac335dc08c7323736d8a1b983a58b625ab39c93329f0d64685d07c",
  "./diagnosis-engine.js": "e91fa7faf1ef7475fcdacd50e153d8bf3ccb19722709537089d0bc62d5611bcc",
  "./data-chandoan.js": "1bec4a702b637b1dcd303248d2497aba2f10a7bc52d97c9e7c21f16127536a1a",
  "./protocol-schema.js": "c1e35ec14c4e42570110a05f39e242241303657f48f06669bf402922a44961b0",
  "./protocol-validator.js": "fdc02562c1374c8fe2a0d04cf94038dfb8157386a2a3a16108d0994171f97b3a",
  "./protocol-catalog.js": "f02251172b876aa7206574bb41954be44e4d3d67c39e32ab471c3defada74d38",
  "./data-phacdo.js": "9eaf840ba68b982508e45f16196f1b18ae80f5983b24636126edf3fdf3264d10",
  "./protocol-engine.js": "f85146e147305611f57985e5e1db3bd3916b0f083ecae980af77b9a1d19b9ed9",
  "./calculation-engine.js": "62f050c5653c8d5fb7d5620194521eadf765390b780bc6a5aec182bb3451d7b5",
  "./blood-gas-engine.js": "01bf56294a8d9e683361898612aa7915fd112eb2f210e62943b5708e66e35358",
  "./antimicrobial-tools.js": "b1a5673ea7dcfbb0528138cccc11c986c58d57b88e07abe54f42400551607245",
  "./data-tinhlieu.js": "544af4c6622dfa055c47fa80aa8f0ea506fe5432d9a7879362b4df57360f4874"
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

class ReleaseMismatch extends Error {}

function validMime(response, asset) {
  const mime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (asset.path.endsWith('.js')) return /^(?:application|text)\/(?:javascript|ecmascript|x-javascript)$/.test(mime);
  if (asset.path.endsWith('.png')) return mime === 'image/png';
  if (asset.path.endsWith('.webmanifest')) return mime === 'application/manifest+json' || mime === 'application/json';
  return mime === 'text/html';
}

async function verifiedBytes(response, asset) {
  if (!markedForRelease(response, asset)) return null;
  const bytes = await response.clone().arrayBuffer();
  return await matchesRelease(asset, bytes) ? bytes : null;
}

async function downloadAsset(asset) {
  const response = await fetch(asset.url, {cache: 'reload', redirect: 'error'});
  if (!response.ok) throw new Error('Không tải được ' + asset.path);
  const bytes = await response.arrayBuffer();
  if (!validMime(response, asset) || !(await matchesRelease(asset, bytes))) {
    throw new ReleaseMismatch('Sai bản phát hành hoặc MIME: ' + asset.path);
  }
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.set(INTEGRITY_HEADER, asset.hash);
  return [asset.url, new Response(bytes, {headers})];
}

function markedForRelease(response, asset) {
  return response?.ok && validMime(response, asset) && response.headers.get(INTEGRITY_HEADER) === asset.hash;
}

async function checkRelease() {
  const base = {version: APP_VERSION, build: APP_BUILD_ID, cache: CACHE_NAME, scope: SCOPE, required: REQUIRED};
  try {
    const checks = await Promise.all([...ASSETS.values()].map(async asset => {
      const response = await caches.match(asset.url, {cacheName: STORAGE_NAME});
      if (!response) return {path: asset.path, problem: 'missing'};
      const bytes = await verifiedBytes(response, asset);
      return bytes ? {path: asset.path, bytes: bytes.byteLength} : {path: asset.path, problem: 'invalid'};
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
  const paths = new Set(before.issues.map(row => row.path));
  const damaged = [...ASSETS.values()].filter(asset => paths.has(asset.path));
  let entries;
  try {
    entries = await Promise.all(damaged.map(downloadAsset));
  } catch (error) {
    return {...await checkRelease(), repairFailed: true,
      repairReason: error instanceof ReleaseMismatch ? 'release-mismatch' : 'network'};
  }
  try {
    const cache = await caches.open(STORAGE_NAME);
    for (const [url, response] of entries) await cache.put(url, response);
  } catch {
    return {...await checkRelease(), repairFailed: true, repairReason: 'storage'};
  }
  return await checkRelease();
}

self.addEventListener('install', event => {
  // A failed or partial installation must leave the current worker in control.
  event.waitUntil(installRelease().then(() => self.skipWaiting()));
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
    channel.port1.onmessage = ({data}) => {
      if (data?.version === version && data.state === 'ready') {
        finish('Đã xác minh cache. Bạn có thể tải lại trang này.');
      } else if (data?.repairReason === 'release-mismatch') {
        finish('Máy chủ không còn cung cấp đúng bộ tài nguyên cho bản này. Hoàn tất công việc, đóng tất cả cửa sổ ứng dụng rồi mở lại khi có mạng để cập nhật.');
      } else if (data?.repairReason === 'storage' || data?.state === 'error') {
        finish('Không ghi hoặc đọc được bộ đệm. Kiểm tra dung lượng và quyền lưu trữ rồi thử lại.');
      } else {
        finish('Chưa thể phục hồi. Hãy kiểm tra kết nối và thử lại sau.');
      }
    };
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
  const freshShell = request.mode === 'navigate' && url.href === new URL('./app', SCOPE).href;
  const asset = freshShell ? ASSETS.get(new URL(SCOPE).pathname) : ASSETS.get(url.pathname);
  if (!asset) return;
  if (!freshShell && url.href !== asset.url) {
    event.respondWith(new Response('Đường dẫn tài nguyên không hợp lệ.', {status: 400}));
    return;
  }
  const shell = request.mode === 'navigate' && (asset.path === './' || asset.path === './index.html');
  event.respondWith((async () => {
    try {
      // Kiểm tra bộ tài nguyên trước khi để HTML chạy. Không tin header hash khi phục vụ mã.
      if (shell && (await checkRelease()).state !== 'ready') return unavailableResponse(true);
      const cached = await caches.match(asset.url, {cacheName: STORAGE_NAME});
      if (await verifiedBytes(cached, asset)) return cached;
    } catch {
      // Tài nguyên ứng dụng chỉ được phục vụ từ cache đã xác minh của bản đang chạy.
    }
    return unavailableResponse(shell);
  })());
});
