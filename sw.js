const CACHE_NAME = 'apextrade-pro-v2026-v24';
const urlsToCache = [
  './index.html',
  './css/apex-theme.css',
  './js/apex-engines.js',
  './js/firebase-config.js',
  './manifest.json',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-1024.png',
  './assets/screenshot-mobile.png',
  './assets/screenshot-wide.png',
  './assets/pwa-icon.svg',
  './assets/logo.png'
];

self.addEventListener('install', event => {
  // Force the new service worker to take control immediately
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', event => {
  // Take control of all open pages immediately
  event.waitUntil(clients.claim());
  
  // Delete all old caches
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

self.addEventListener('fetch', event => {
  // Network-First Strategy for index.html to ensure live updates
  if (event.request.mode === 'navigate' || event.request.url.includes('index.html')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-First for other assets
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
