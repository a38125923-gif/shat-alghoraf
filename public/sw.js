'use strict';

const PWA_CACHE_NAME = 'asil-pwa-netfirst-v1';
const CORE_PRECACHE_URLS = [
  '/',
  '/manifest.json',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/assets/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PWA_CACHE_NAME)
      .then((cache) => cache.addAll(CORE_PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== PWA_CACHE_NAME)
          .map((key) => caches.delete(key).catch(() => {}))
      ))
      .then(() => self.clients.claim())
  );
});

function shouldBypassCache(request, url) {
  if (request.method !== 'GET') return true;
  if (url.origin !== self.location.origin) return true;
  const p = url.pathname;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/socket.io/') ||
    p.startsWith('/admin') ||
    p === '/app.js' ||
    p === '/firebase-client.js' ||
    p === '/media-resizer.js' ||
    p === '/sw.js'
  ) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (shouldBypassCache(request, url)) return;

  // Network-First: always fetch fresh data from server first so updates apply immediately without trapping stale versions
  event.respondWith(
    fetch(request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const clone = networkRes.clone();
          caches.open(PWA_CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => {});
        }
        return networkRes;
      })
      .catch(() => caches.match(request).then((cached) => cached || (request.mode === 'navigate' ? caches.match('/') : undefined)))
  );
});
