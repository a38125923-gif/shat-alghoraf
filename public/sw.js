const PWA_ICON_CACHE = 'asil-pwa-icon-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== PWA_ICON_CACHE).map((k) => caches.delete(k)));
    } catch {
      // ignore cache cleanup errors
    }
    await self.clients.claim();
  })());
});

// Network-First for PWA manifest & dynamic app icon, plus lightweight navigation pass-through
// (no Socket.io or general API interception) to keep chat instant and auto-refresh icons.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (!req || req.method !== 'GET') return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const isManifestOrAppIcon =
    url.pathname === '/manifest.json' ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname === '/api/app-icon.png';

  if (isManifestOrAppIcon) {
    event.respondWith((async () => {
      try {
        const netResp = await fetch(req, { cache: 'no-cache' });
        if (netResp && netResp.ok) {
          const clone = netResp.clone();
          caches.open(PWA_ICON_CACHE).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return netResp;
      } catch {
        const cached = await caches.match(req);
        if (cached) return cached;
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  if (req.mode !== 'navigate') return;
  if (url.pathname.startsWith('/socket.io/') || url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(req, { cache: 'no-store' }).catch(() => new Response(
      '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>شات العرب الاصيل</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:sans-serif;text-align:center;padding:24px;"><div><h2 style="color:#f59e0b;margin:0 0 10px;">شات العرب الاصيل</h2><p style="margin:0 0 16px;color:#cbd5e1;">تعذر الاتصال بالإنترنت حالياً. تحقق من الشبكة ثم أعد المحاولة.</p><button onclick="location.reload()" style="background:#d97706;color:#fff;border:0;border-radius:10px;padding:10px 20px;font-size:15px;cursor:pointer;">إعادة المحاولة</button></div></body></html>',
      {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
      }
    ))
  );
});
