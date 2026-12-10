'use strict';

const OFFLINE_DURATION = 30 * 86400;
const CLOCK_TOLERANCE = 120;
const LICENSE_STORAGE = 'bs-nhi-offline-license-v1';

async function verifyOfflineLicense(token, publicKey, origin) {
  if (!publicKey || typeof token !== 'string' || token.length > 2048) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 2 || parts.some(part => !/^[\w-]+$/.test(part))) return null;
    const decode = value => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('jwk', publicKey, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['verify']);
    if (!await crypto.subtle.verify({name: 'ECDSA', hash: 'SHA-256'}, key, decode(parts[1]), new TextEncoder().encode(parts[0]))) return null;
    const claims = JSON.parse(new TextDecoder().decode(decode(parts[0])));
    if (claims.v !== 1 || claims.aud !== origin || !Number.isSafeInteger(claims.iat) ||
        !Number.isSafeInteger(claims.exp) || claims.exp - claims.iat !== OFFLINE_DURATION) return null;
    return claims;
  } catch {
    return null;
  }
}

function offlineStatus(claims, now, lastSeen) {
  if (!claims) return 'missing';
  if (now + CLOCK_TOLERANCE < Math.max(lastSeen, claims.iat)) return 'clock';
  return Math.max(now, lastSeen) >= claims.exp ? 'expired' : 'valid';
}

if (typeof module !== 'undefined') module.exports = {verifyOfflineLicense, offlineStatus, OFFLINE_DURATION};

if (typeof document !== 'undefined') (() => {
  const byId = id => document.getElementById(id);
  const status = byId('offlineRightStatus');
  const dates = byId('offlineRightDates');
  const lock = byId('offlineRightLock');
  const wallTime = () => Math.floor(Date.now() / 1000);
  const monotonic = () => performance.now() / 1000;
  const format = seconds => new Date(seconds * 1000).toLocaleString('vi-VN');
  const messages = {
    missing: 'Cần kết nối Internet để xác minh quyền sử dụng.',
    expired: 'Quyền offline đã hết hạn. Kết nối Internet để xác minh lại.',
    clock: 'Đồng hồ thiết bị có dấu hiệu bị chỉnh lùi. Kiểm tra ngày giờ và xác minh lại.',
    denied: 'Máy chủ xác nhận quyền truy cập đã bị từ chối.',
    session: 'Cần đăng nhập lại qua Cloudflare Access.',
    server: 'Máy chủ xác minh tạm thời không khả dụng.',
    network: 'Không kết nối được máy chủ xác minh. Kiểm tra kết nối mạng.',
    storage: 'Không thể lưu quyền offline trên thiết bị này.',
    config: 'Bản này chưa được cấu hình khóa xác minh offline.'
  };
  let claims, record, anchor, lastContact = -Infinity, busy = false, deniedInMemory = false, outcome = '';
  const dateLabel = c => 'Xác minh: ' + format(c.iat) + ' · Hết hạn: ' + format(c.exp);
  const save = value => localStorage.setItem(LICENSE_STORAGE, JSON.stringify(value));
  function current() {
    const now = wallTime();
    const seen = record?.seen || 0;
    const elapsed = anchor ? Math.floor(anchor.wall + monotonic() - anchor.mono) : 0;
    return {now, high: Math.max(seen, elapsed)};
  }

  function render() {
    const {now, high} = current();
    const state = deniedInMemory || record?.denied ? 'denied' : offlineStatus(claims, now, high);
    const valid = state === 'valid';
    const soon = valid && claims.exp - Math.max(now, high) <= 3 * 86400;
    document.body.classList.toggle('offline-right-locked', !valid);
    lock.hidden = valid;
    byId('offlineRightLogin').hidden = outcome !== 'session';
    byId('offlineRightMenuLogin').hidden = outcome !== 'session';
    const detail = outcome && outcome !== state ? ' ' + messages[outcome] : '';
    status.textContent = (valid ? (soon ? 'Quyền offline sắp hết hạn.' : 'Quyền offline còn hiệu lực.') : messages[state]) + detail;
    byId('offlineRightLockMessage').textContent = status.textContent;
    dates.textContent = claims ? dateLabel(claims) : '';
  }

  function parseRecord(raw) {
    try { return JSON.parse(raw || 'null'); } catch { return null; }
  }

  async function read() {
    const raw = localStorage.getItem(LICENSE_STORAGE);
    const parsed = parseRecord(raw);
    const next = parsed?.denied === true || Number.isSafeInteger(parsed?.seen) ? parsed : null;
    const verified = next?.denied ? null : await verifyOfflineLicense(next?.token, OFFLINE_LICENSE_PUBLIC_KEY, location.origin);
    if (raw !== localStorage.getItem(LICENSE_STORAGE)) return;
    if (record?.token !== next?.token) anchor = null;
    record = next;
    claims = verified;
  }

  async function tick() {
    try {
      await read();
      const {now, high} = current();
      if (claims && offlineStatus(claims, now, high) === 'valid') {
        const seen = Math.max(now, high);
        if (seen > record.seen) save({...record, seen});
        record.seen = seen;
        anchor = {wall: seen, mono: monotonic()};
      }
    } catch {
      claims = null;
      outcome = 'storage';
    }
    render();
  }

  async function renew() {
    if (busy) return;
    if (!OFFLINE_LICENSE_PUBLIC_KEY) { outcome = 'config'; render(); return; }
    if (!navigator.onLine) { outcome = 'network'; render(); return; }
    busy = true;
    lastContact = monotonic();
    byId('offlineRightRenew').disabled = byId('offlineRightRetry').disabled = true;
    try {
      const initialRecord = parseRecord(localStorage.getItem(LICENSE_STORAGE));
      let response;
      try {
        response = await fetch('/api/offline-license', {
          method: 'POST', credentials: 'same-origin', redirect: 'manual', cache: 'no-store',
          headers: {'X-Offline-Renewal': '1'}, signal: AbortSignal.timeout(12000)
        });
      } catch (error) {
        outcome = error.name === 'TimeoutError' ? 'server' : 'network';
        return;
      }
      const body = await response.json().catch(() => null);
      if (response.status === 403 && body?.status === 'denied') {
        claims = null;
        deniedInMemory = true;
        record = {denied: true};
        save(record);
        outcome = '';
      } else if (response.type === 'opaqueredirect' || response.redirected ||
                 [302, 401, 403].includes(response.status)) {
        outcome = 'session';
      } else if (response.ok && body?.status === 'granted') {
        const verified = await verifyOfflineLicense(body.license, OFFLINE_LICENSE_PUBLIC_KEY, location.origin);
        if (!verified) { outcome = 'config'; return; }
        const latest = parseRecord(localStorage.getItem(LICENSE_STORAGE));
        if (latest?.denied !== initialRecord?.denied || latest?.token !== initialRecord?.token) return;
        const seen = verified.iat;
        const next = {token: body.license, seen};
        save(next);
        deniedInMemory = false;
        record = next;
        claims = verified;
        anchor = {wall: seen, mono: monotonic()};
        outcome = '';
      } else {
        outcome = 'server';
      }
    } catch {
      outcome = 'storage';
    } finally {
      busy = false;
      byId('offlineRightRenew').disabled = byId('offlineRightRetry').disabled = false;
      render();
    }
  }

  async function check() {
    await tick();
    if (navigator.onLine && monotonic() - lastContact >= 3600) await renew();
  }
  byId('offlineRightRenew').addEventListener('click', renew);
  byId('offlineRightRetry').addEventListener('click', renew);
  window.addEventListener('online', renew);
  window.addEventListener('storage', event => { if (!event.key || event.key === LICENSE_STORAGE) void tick(); });
  window.addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void check(); });
  setInterval(check, 30000);
  void check();
})();
