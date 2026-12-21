/* Fahrtenbuch – Offline-Speicher für die App-Oberfläche.
   Immer zuerst das Netz (damit Updates sofort ankommen), ohne Netz die gespeicherte Version. */
const CACHE = 'fahrtenbuch-v21';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './jspdf.umd.min.js', './jspdf.plugin.autotable.min.js', './jszip.min.js', './reisekosten-vorlage.xlsx', './logo-oekonzept.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Server-Aufrufe nie zwischenspeichern
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
