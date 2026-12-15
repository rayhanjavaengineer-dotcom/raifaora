self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Keep requests network-only. Do not cache storefront, Admin, order, or account data.
self.addEventListener('fetch', () => {});
