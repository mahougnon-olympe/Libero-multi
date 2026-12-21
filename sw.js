/* Service worker de Libero's Multi.
   Objectif : le site doit s'ouvrir meme avec une connexion tres mauvaise.
   - Code (HTML, JS, CSS) : servi depuis le cache de la version, tout de suite.
     Une nouvelle version s'installe en arriere-plan et sert a l'ouverture suivante.
     L'installation est « tout ou rien » : si un fichier manque (reseau coupe), on
     garde l'ancienne version complete au lieu de se retrouver sans rien.
     Consequence : TOUJOURS bumper CACHE a chaque deploiement.
   - Images, sons, polices, icones : cache a part, garde d'une version a l'autre.
   - Recoit les notifications push (tournoi, defis, annonces). */

const CACHE = 'libero-v258';
const MEDIA = 'libero-media-v1';
const SHELL = ['./index.html', './style.css', './cahier.css', './weekend.css?v=4', './advent.js?v=4', './stickers-art.js?v=1', './stickers.js?v=1', './stickers.css?v=1', './quickplay.js?v=1', './quickplay.css?v=1', './qg.js?v=1', './qg.css?v=1', './qg-data.js?v=1', './snake-modes.js?v=1', './app.js', './weekend.js?v=1', './portrait.js', './onb-quick.js', './config.js', './wordle-words.js', './libe-faq.js', './flags-data.js', './icons3d.js',
  './vendor/socket.io.min.js', './manifest.json', './assets/icon-192.png', './assets/logo-full.svg?v=2', './assets/logo-icon.svg'];
const POLICES = ['fonts.googleapis.com', 'fonts.gstatic.com', 'esm.sh'];
// En local, on veut toujours voir les derniers fichiers : le reseau passe d'abord.
const LOCAL = ['localhost', '127.0.0.1'].includes(self.location.hostname);

self.addEventListener('install', (e) => {
  // Pas de .catch ici : un echec doit faire echouer l'installation (l'ancienne version reste en place).
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== MEDIA).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Va chercher sur le reseau et garde une copie des reponses completes (pas les morceaux 206).
function reseauEtGarde(e, nom, cle) {
  return fetch(e.request).then(res => {
    if (res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(nom).then(c => c.put(cle || e.request, copy)).catch(() => {})); }
    return res;
  });
}
// La copie gardee d'abord, et on la rafraichit en arriere-plan.
function cacheEtRafraichit(e) {
  return caches.open(MEDIA).then(c => c.match(e.request)).then(m => {
    const r = reseauEtGarde(e, MEDIA);
    if (!m) return r;
    e.waitUntil(r.catch(() => {}));
    return m;
  });
}
const copieDeVersion = (cle) => caches.open(CACHE).then(c => c.match(cle));

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  // Jamais de cache pour les requetes non GET, les morceaux de fichiers (audio) et l'admin.
  if (req.method !== 'GET' || req.headers.has('range')) return;
  if (url.origin !== location.origin) {
    if (POLICES.includes(url.hostname)) e.respondWith(cacheEtRafraichit(e));
    return;                                   // l'API et le socket (autre origine) ne sont jamais gardes
  }
  if (url.pathname.startsWith('/stats') || url.pathname.startsWith('/backend')) return;

  if (/\/(assets|sounds)\//.test(url.pathname)) {
    e.respondWith(copieDeVersion(req).then(m => m || cacheEtRafraichit(e)));
    return;
  }

  // La page du jeu (avec ou sans ?join=CODE) : toujours la meme copie, celle de la version.
  const accueil = req.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname);
  const cle = accueil ? './index.html' : req;
  if (LOCAL) {
    e.respondWith(reseauEtGarde(e, CACHE, cle).catch(() => copieDeVersion(cle).then(m => m || Response.error())));
    return;
  }
  if (req.mode === 'navigate' && !accueil) {  // autres pages (mentions legales) : reseau, puis copie
    e.respondWith(reseauEtGarde(e, CACHE).catch(() => copieDeVersion(req).then(m => m || copieDeVersion('./index.html'))));
    return;
  }
  e.respondWith(copieDeVersion(cle).then(m => m || reseauEtGarde(e, CACHE, cle)));
});

// ── Notifications push ────────────────────────────────────────────────────────
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { body: e.data ? e.data.text() : '' }; }
  const title = data.title || "Libero's Multi";
  e.waitUntil(self.registration.showNotification(title, {
    body: data.body || '',
    icon: './assets/icon-192.png',
    badge: './assets/icon-192.png',
    data: { url: data.url || './index.html' },
    tag: data.tag || undefined,
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
