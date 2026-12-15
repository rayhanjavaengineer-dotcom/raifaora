self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Deliberately do not cache storefront or Admin responses: order and account
// data must always be fetched from the live application and authorization layer.
self.addEventListener('fetch', () => {});
