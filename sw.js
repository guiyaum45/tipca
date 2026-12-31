const PREFIX = "tipca-";
const VERSION = "1.05"
const CACHE = PREFIX + VERSION;
const ASSETS = [
  "./", 
  "./index.html", 
  "./manifest.json",
  "./assets/content/copyright.md",
  "./assets/css/style.css",
  "./assets/data/tyre_pressure.json",
  "./assets/images/favicon.svg",
  "./assets/images/favicon.ico",
  "./assets/images/favicon-256.png",
  "./assets/images/icon-192.png",
  "./assets/images/icon-512.png",
  "./assets/images/icon-maskable-512.png",
  "./assets/images/apple-touch-icon.png",
  "./assets/js/app.js",
  "./assets/js/calc.js",
  "./assets/js/core.js",
  "./assets/js/form.js",
  "./assets/js/picker.js",
  "./assets/js/profiles.js",
  "./assets/js/result.js",
  "./assets/js/settings.js",
  "./assets/js/slider.js"
];
self.addEventListener('install', event => {
  self.skipWaiting(); // n'attend pas la fermeture de l'appli
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll(ASSETS.map(f => new Request(f, { cache: 'reload' })))
    )
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(noms => Promise.all(
        noms.filter(n => n.startsWith(PREFIX) && n !== CACHE)
            .map(n => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(req.url, { cache: 'no-cache' })
      .then(reponse => {
        if (reponse.ok) {
          const copie = reponse.clone();
          event.waitUntil(caches.open(CACHE).then(c => c.put(req, copie)));
        }
        return reponse;
      })
      .catch(() => caches.match(req))
  );
});