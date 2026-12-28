/* Boony senza rete.
   A ogni pubblicazione cambia VERSIONE: i telefoni scaricano i file nuovi tutti insieme e tolgono quelli vecchi.
   I dati della persona non stanno qui: sono in localStorage e non vengono toccati. */
const VERSIONE = 'beta-1.1.1';
const PREFISSO = 'boony-file-';
const DEPOSITO = PREFISSO + VERSIONE;
const FILE = [
  './',
  'manifest.webmanifest',
  'css/boony.css',
  'fonts/outfit.woff2',
  'fonts/figtree.woff2',
  'icone/icona.svg',
  'icone/icona-32.png',
  'icone/icona-192.png',
  'icone/apple-touch-icon.png',
  ...[
    'subito',
    'ingredienti',
    'ricette',
    'motore',
    'testi',
    'archivio',
    'dispensa',
    'calcolo',
    'lavoro',
    'disegni',
    'schermate',
    'spesa',
    'schede',
    'rimedi',
    'pagine',
    'azioni',
    'pwa',
    'avvio'
  ].map(x => `js/${x}.js`)
];
/* o tutti i file o nessuno: se la rete cade a metà resta la versione precedente */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(DEPOSITO).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(k => Promise.all(k.filter(x => x.startsWith(PREFISSO) && x != DEPOSITO).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('message', e => {
  if (e.data == 'aggiorna') self.skipWaiting();
});
/* prima i file salvati, così l'app è sempre tutta della stessa versione */
self.addEventListener('fetch', e => {
  const r = e.request,
    u = new URL(r.url);
  if (r.method != 'GET' || u.origin != location.origin || !u.href.startsWith(self.registration.scope)) return;
  const pagina = r.mode == 'navigate' && ['', 'index.html'].includes(u.href.slice(self.registration.scope.length).split(/[?#]/)[0]);
  e.respondWith(
    caches
      .open(DEPOSITO)
      .then(c => c.match(pagina ? './' : r, { ignoreSearch: true }))
      .then(x => x || fetch(r))
  );
});
