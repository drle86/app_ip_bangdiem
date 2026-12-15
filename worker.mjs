export default {
  async fetch(request, env) {
    const url = new URL(request.url);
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
