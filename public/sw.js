// InvoicePro Service Worker v2.0
const CACHE_NAME     = 'invoicepro-v2';
const OFFLINE_URL    = '/offline.html';
const STATIC_ASSETS  = [
  '/',
  '/create/',
  '/history/',
  '/settings/',
  '/manifest.json',
  '/offline.html',
];

// ── Install: pre-cache shell ──────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Pre-caching shell');
      return cache.addAll(STATIC_ASSETS).catch(err => {
        console.warn('[SW] Pre-cache partial failure:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// ── Activate: clean old caches ────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => {
          console.log('[SW] Deleting old cache:', k);
          return caches.delete(k);
        })
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: network-first with cache fallback ──────────────────────────────────
self.addEventListener('fetch', event => {
  // Skip non-GET, cross-origin, and extension requests
  if (
    event.request.method !== 'GET' ||
    !event.request.url.startsWith(self.location.origin) ||
    event.request.url.includes('chrome-extension') ||
    event.request.url.includes('adsbygoogle')
  ) return;

  const isNavigation = event.request.mode === 'navigate';

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Cache successful responses for HTML pages and static assets
        if (
          response.ok &&
          (isNavigation || event.request.destination === 'script' ||
           event.request.destination === 'style' || event.request.destination === 'font')
        ) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => {
        // Offline fallback
        return caches.match(event.request).then(cached => {
          if (cached) return cached;
          if (isNavigation) return caches.match(OFFLINE_URL);
          return new Response('Offline', { status: 503 });
        });
      })
  );
});

// ── Background sync (future) ──────────────────────────────────────────────────
self.addEventListener('sync', event => {
  console.log('[SW] Sync event:', event.tag);
});

// ── Push notifications (future) ───────────────────────────────────────────────
self.addEventListener('push', event => {
  const data = event.data?.json() ?? { title: 'InvoicePro', body: 'You have a new notification' };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-72.png',
    })
  );
});
