/* DrPhysioIQ PWA Service Worker — Fast Offline-Ready Caching */
const CACHE_NAME = 'drphysioiq-v6';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/articles.html',
  '/study-notes.html',
  '/post.html',
  '/about.html',
  '/contact.html',
  '/css/style.css?v=6',
  '/js/app.js?v=6',
  '/js/home.js?v=6',
  '/js/articles.js',
  '/js/post.js?v=6',
  '/js/exercise-anim.js?v=6',
  '/js/study-notes.js',
  '/data/posts.json?v=6',
  '/data/syllabus.json',
  '/assets/images/hero-fade-bg.jpg',
  '/manifest.json',
  '/assets/icons/icon-192.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS).catch(function () {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(req).then(function (networkRes) {
      if (networkRes && networkRes.status === 200) {
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(req, clone).catch(function () {});
        });
      }
      return networkRes;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
