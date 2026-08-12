// Re:PING Service Worker
// Version: 1.0.0
// Purpose: PWA Caching, Offline Fallback, Notification Foundation

const CACHE_NAME = 'reping-pwa-v1';

// Static assets to cache on install (app shell)
const STATIC_ASSETS = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/apple-touch-icon.png',
  '/logo.png',
];

// Install: cache static app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Failed to cache some assets during install:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch strategy:
// - For navigation requests: Network first, fallback to offline.html
// - For static assets (images, icons, fonts): Cache first, then network
// - For API/auth/business data routes: Network only (never cache)
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Never cache: API routes, auth, or cross-origin requests
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/_next/static/chunks/') || // Handled by Next.js
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    return; // Fall through to normal network fetch
  }

  // Cache-first for static assets (icons, images, sounds)
  if (
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/sounds/') ||
    url.pathname === '/logo.png' ||
    url.pathname === '/favicon.ico' ||
    url.pathname === '/apple-touch-icon.png'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        return cached || fetch(request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        });
      }).catch(() => {
        // Return a transparent 1x1 PNG for failed image requests
        return new Response('', { status: 404 });
      })
    );
    return;
  }

  // Network-first for navigation/HTML: fallback to offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match('/offline.html').then((cached) => {
          return cached || new Response(
            '<!DOCTYPE html><html><head><title>Re:PING — Offline</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:system-ui;text-align:center;padding:2rem;color:#202124"><h1 style="color:#D85C9D">Re:PING</h1><p>Anda sedang offline. Periksa koneksi internet Anda.</p></body></html>',
            { headers: { 'Content-Type': 'text/html' } }
          );
        });
      })
    );
    return;
  }
});

// Notification click: focus the app or open it
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/reminders';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If a Re:PING window is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      // Otherwise open a new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

// Push notification handler (foundation for future server push)
self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch (e) {
    payload = { title: 'Re:PING', body: event.data.text() };
  }

  event.waitUntil(
    self.registration.showNotification(payload.title || 'Re:PING', {
      body: payload.body || 'Pengingat baru dari Re:PING',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: payload.url || '/reminders' },
    })
  );
});
