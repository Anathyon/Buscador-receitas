/* RecipeApp service worker
 * - Navegação: network-first com fallback para o shell em cache (SPA offline)
 * - /assets/* (hash no nome): cache-first
 * - API TheMealDB: network-first com fallback para a última resposta salva
 * - Imagens das receitas: stale-while-revalidate com limite de entradas
 */
const VERSION = 'v2';
const SHELL_CACHE = `recipe-shell-${VERSION}`;
const API_CACHE = `recipe-api-${VERSION}`;
const IMG_CACHE = `recipe-img-${VERSION}`;
const ALL_CACHES = [SHELL_CACHE, API_CACHE, IMG_CACHE];
const MAX_API = 80;
const MAX_IMG = 150;

const PRECACHE = ['/', '/manifest.json', '/icon/recipe-app.svg', '/icon/cook-book.png', '/icon/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !ALL_CACHES.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

async function networkFirst(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
      if (max) trim(cacheName, max);
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      // respostas opacas (no-cors) têm status 0 e também podem ser guardadas
      if (response.ok || response.type === 'opaque') {
        cache.put(request, response.clone());
        if (max) trim(cacheName, max);
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((c) => c.put('/', copy));
          return response;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/assets/')) {
      event.respondWith(cacheFirst(request, SHELL_CACHE));
    } else {
      event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
    }
    return;
  }

  if (url.hostname === 'www.themealdb.com') {
    if (url.pathname.startsWith('/api/')) {
      event.respondWith(networkFirst(request, API_CACHE, MAX_API));
    } else {
      event.respondWith(staleWhileRevalidate(request, IMG_CACHE, MAX_IMG));
    }
  }
});
