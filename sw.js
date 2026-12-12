// CAPPYLORD sw.js - NEVER cache /.netlify/functions/*
// Bump CACHE_NAME every icon / manifest change
const CACHE_NAME = 'cappylord-v2.1.0';
const SHELL = ['./', './index.html', './style.css', './game.js', './cards.js', './manifest.json', './assets/icon-192.png', './assets/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME ? caches.delete(k) : null))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.includes('/.netlify/functions/')) return;
  if (e.request.method !== 'GET') return;
  if (url.pathname.endsWith('/manifest.json') || url.pathname.includes('icon-')) {
    e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match('./index.html'))));
});