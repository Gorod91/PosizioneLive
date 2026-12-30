// Come nelle app Cantina e Palestrina: i file dell'app sono sempre verificati sul server (no-cache),
// così dopo un aggiornamento non si mescolano file vecchi della cache di Safari con file nuovi.
// Resta una copia in cache, usata solo offline. Mappe, strade e traffico (altri siti) non passano di qui;
// nemmeno i riquadri delle strade pubblicati con l'app (cartella strade/), che l'app salva già in IndexedDB,
// e i file grandi della voce Miro (cartella voce/).
const CACHE = 'navigatore-v1';
const SHELL = ['./', 'index.html', 'auto3d.js', 'strisce.js', 'lib/three-0.170.0.module.min.js', 'suoni.js', 'caselli.json', 'servizi.js', 'servizi.json', 'ponti3d.js', 'citta3d.js', 'citta3d-dati.js', 'case-italiane.js', 'luoghi.js', 'luoghi-dati.js', 'treni.js', 'treni-dati.js', 'campi.js', 'campi-riquadri.js', 'acqua.js', 'acqua-dati.js', 'corsie.js', 'corsie-dati.js', 'strade-piane-dati.js', 'lib/earcut-2.2.4.min.js', 'voce.js', 'piedi.js', 'voce/worker.js', 'voce/ort.js', 'voce/fonemi.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/version.json') || url.pathname.includes('/strade/') || url.pathname.includes('/voce/miro') || /\/voce\/.*\.(wasm|data)$/.test(url.pathname)) return;
  const key = url.origin + url.pathname;
  const fresh = req.mode === 'navigate'
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(new Request(req, { cache: 'no-cache' }));
  event.respondWith(
    fresh
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(key, copy));
        }
        return res;
      })
      .catch(() => caches.match(key).then((hit) => hit || caches.match(url.origin + url.pathname.replace(/[^/]*$/, '')))),
  );
});
