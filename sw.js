/* Dr PHYSIO iQ PWA Service Worker — v7 Network-First */
const CACHE_NAME = 'drphysioiq-v8';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/study-notes.html',
  '/exercises.html',
  '/articles.html',
  '/post.html',
  '/about.html',
  '/contact.html',
  '/css/style.css?v=8',
  '/js/app.js?v=7',
  '/js/home.js?v=7',
  '/js/post.js?v=8',
  '/js/exercise-anim.js?v=7',
  '/js/articles.js?v=7',
  '/js/study-notes.js?v=7',
  '/assets/icons/logo-circle.png',
  '/assets/icons/grad-cap.png',
  '/assets/images/hero-books.png',
  '/assets/images/bg-aqua-waves.jpg',
  '/data/posts.json?v=7',
  '/manifest.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE_NAME).then(function (c) { return c.addAll(CORE_ASSETS).catch(function () {}); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(function (c) { c.put(req, clone).catch(function () {}); });
      }
      return res;
    }).catch(function () { return caches.match(req); })
  );
});
