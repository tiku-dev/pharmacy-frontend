/*
 * Lightweight Service Worker for PharmaCM PWA.
 *
 * Purpose:
 * Caches the weekly 'Pharmacies de Garde' API response so patients can still
 * view on-duty pharmacies and tap phone call buttons even with zero mobile data.
 */

const CACHE_NAME = 'pharmacm-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Network-first with cache fallback for the Pharmacies de Garde directory
  if (request.url.includes('/api/pharmacies/garde/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request))
    );
  }
});
