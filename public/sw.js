const CACHE_NAME = 'pulse-pwa-v1';
const urlsToCache = ['/'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass through fetch for dynamic real-time app requests
  return;
});
