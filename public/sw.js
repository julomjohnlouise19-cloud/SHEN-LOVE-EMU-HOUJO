const CACHE = 'cozy-science-v1';
const PRECACHE = [];
const BASE_URL = new URL('./', self.location.href).pathname;
self.addEventListener('install', event => {
  // A new shell and its lazy chunks must become available as one release.
  // Never replace a working snapshot with a partial network update.
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(PRECACHE.length ? PRECACHE : [BASE_URL]);
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cozy-science-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function cachedDocument(request, response) {
  const range = request.headers.get('range');
  if (!range || !response.headers.get('content-type')?.includes('application/pdf')) return response;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const data = await response.arrayBuffer();
  const size = data.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.set('accept-ranges', 'bytes');
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= size || (!match[1] && Number(match[2]) === 0)) {
    headers.set('content-range', `bytes */${size}`);
    headers.set('content-length', '0');
    return new Response(null, { status: 416, headers });
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}
async function cachedResponse(request) {
  // An older worker can finish a fetch during activation. Only read this release.
  const options = { ignoreVary: true, cacheName: CACHE };
  const cached = await caches.match(request, options);
  if (cached) return cachedDocument(request, cached);
  if (request.mode === 'navigate') return caches.match(BASE_URL, options);
}
const files = new Set(PRECACHE);
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const asset = files.has(url.pathname + url.search);
  if (!asset && !(request.mode === 'navigate' && url.pathname.startsWith(BASE_URL))) return;
  event.respondWith((async () => {
    // Only the installer writes to Cache Storage. In particular, never persist
    // recovery links, API responses or HTML referencing another build.
    if (asset && request.cache === 'default' && url.pathname.startsWith(BASE_URL + 'assets/')) {
      const bundled = await cachedResponse(request);
      if (bundled) return bundled;
    }
    try {
      const response = await fetch(request);
      if (response.status === 404 || response.status === 408 || response.status === 429 || response.status >= 500)
        return (await cachedResponse(request)) || response;
      return response;
    } catch {
      return (await cachedResponse(request)) || Response.error();
    }
  })());
});
