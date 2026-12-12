const CACHE_NAME = 'js2-finance-shell-v3-flat-icons';
const APP_ROOT = new URL('./', self.registration.scope);
const APP_ENTRY = new URL('./', APP_ROOT).href;
const SHELL_FILES = [
  APP_ENTRY,
  new URL('./index.html', APP_ROOT).href,
  new URL('./manifest.webmanifest?v=3', APP_ROOT).href,
  new URL('./icon-192.png?v=3', APP_ROOT).href,
  new URL('./icon-512.png?v=3', APP_ROOT).href,
  new URL('./icon-512-maskable.png?v=3', APP_ROOT).href
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL_FILES.map((url) => cache.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('js2-finance-shell-') && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone());
        return response;
      } catch (error) {
        return (await caches.match(request)) || (await caches.match(APP_ENTRY)) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone());
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
