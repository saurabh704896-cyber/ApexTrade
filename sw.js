const CACHE_NAME = 'apextrade-pro-v2026-v28';
const urlsToCache = [
  './index.html',
  './css/apex-theme.css?v=28',
  './js/apex-engines.js?v=28',
  './js/firebase-config.js?v=28',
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
  event.waitUntil(
    Promise.all([
      clients.claim(),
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
    ])
  );
});

self.addEventListener('fetch', event => {
  const reqUrl = event.request.url || '';
  const isCodeAsset = event.request.mode === 'navigate' ||
    reqUrl.includes('index.html') ||
    reqUrl.includes('/css/') ||
    reqUrl.includes('/js/') ||
    reqUrl.includes('manifest.json');

  // Network-First Strategy for HTML, CSS, JS, and Manifest so live & app UI updates immediately
  if (isCodeAsset && event.request.method === 'GET') {
    event.respondWith(
      fetch(event.request)
        .then(networkRes => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return networkRes;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-First for static image assets
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
