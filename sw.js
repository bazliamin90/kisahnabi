/* Pekerja servis (service worker) – Kisah Para Nabi.
   Fail tempatan: rangkaian dahulu, simpanan (cache) jika luar talian,
   supaya kandungan batch baharu sentiasa dimuatkan apabila ada internet.
   Fon & peta dari luar: simpanan dahulu. */
var SIMPANAN = 'kpn-v6';
var ASAS = ['./', './index.html', './css/style.css', './js/app.js', './js/icons.js', './js/pasang.js', './js/potret.js',
  './data/manifest.js', './img/favicon.svg', './img/corak.svg', './manifest.webmanifest'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SIMPANAN).then(function (c) { return c.addAll(ASAS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n !== SIMPANAN; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) { var salin = res.clone(); caches.open(SIMPANAN).then(function (c) { c.put(req, salin); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
    }));
  } else if (/fonts\.(googleapis|gstatic)\.com|unpkg\.com/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) { var salin = res.clone(); caches.open(SIMPANAN).then(function (c) { c.put(req, salin); }); }
        return res;
      });
    }));
  }
});
