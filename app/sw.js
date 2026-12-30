/* Piano Turni · service worker (licenza EUPL-1.2).
   L'app funziona senza rete: i file sono salvati nella cache di questa versione.
   Una versione nuova si scarica in background e resta "in attesa" finché l'app è aperta:
   si attiva alla prossima apertura o quando la caposala sceglie "Aggiorna ora".
   VERSION deve coincidere con APP_VERSION in index.html e con package.json (lo controlla il test). */
const VERSION = '1.0.3'
const CACHE = 'piano-turni-' + VERSION
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './guida.html', './guida/avvio.webp', './guida/servizi.webp', './guida/personale.webp', './guida/dettagli.webp', './guida/assenze.webp', './guida/genera.webp', './guida/mese.webp', './guida/cella.webp', './guida/avvisi.webp', './guida/esporta.webp', './guida/schema.webp', './guida/equita.webp', './guida/salvataggio.webp']

self.addEventListener('install', e => {
  // cache: 'reload' evita la cache HTTP di GitHub Pages (10 minuti): si salva davvero questa versione
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))))
})
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('piano-turni-') && x !== CACHE || x === 'turni-v1').map(x => caches.delete(x))))
    .then(() => self.clients.claim()))
})
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting() })
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  // prima la cache della versione installata: avvio immediato anche con rete lenta o assente
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? c.match('./index.html') : null))
    .then(r => r || fetch(e.request))))
})
