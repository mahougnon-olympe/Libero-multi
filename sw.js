/* Service worker de Libero's Multi.
   Objectif : le site s'ouvre meme avec une connexion tres mauvaise, et tout le monde finit sur la MEME version.
   - Chaque fichier est range sous son empreinte. Une mise a jour ne telecharge que ce qui a change, reprend la ou elle
     s'etait arretee si le reseau coupe, et refuse un fichier qui n'est pas exactement celui de sa version.
   - La nouvelle version attend que la page l'autorise (app.js, « Mise a jour du site ») : jamais au milieu d'une partie,
     jamais un melange ancienne page + nouveaux modules.
   - Images, sons, polices : cache a part, garde d'une version a l'autre.
   - Recoit les notifications push (tournoi, defis, annonces). */

const CACHE = 'libero-v263';            // numero de version, a augmenter a chaque deploiement
const FICHIERS = 'libero-fichiers';     // le code du site, range par empreinte
const MEDIA = 'libero-media-v1';
/* <empreintes> genere par scripts/gen-sw.js, ne pas modifier a la main */
const COQUILLE = {
  'index.html': 'f6b2cd56f014dec8',
  'style.css': '7e5c6e47b9fbdfc6',
  'cahier.css': 'e43dcfb67b2b8b61',
  'config.js': 'bd542e724366a8f3',
  'vendor/socket.io.min.js': '7bcff1b4f1442787',
  'app.js': 'e25ab6f1a2bb3cef',
  'wordle-words.js': '1cc49e1d0f543ae4',
  'libe-faq.js': '7d7e983c42e90453',
  'portrait.js': 'f7a14e2c078719aa',
  'onb-quick.js': '61761c95cccdaaab',
  'flags-data.js': '16854d1d6c8ba07d',
  'snake-modes.js': 'c1bdc79af5d3fa5e',
  'weekend.css': '514b277a0c77adbb',
  'stickers.css': '11cba9b74286700b',
  'quickplay.css': '3e276cf6fc98a4bf',
  'weekend.js': '410063cf8fc75348',
  'evenements.js': '6ddf851ef995b67d',
  'advent.js': '2d979343540dd668',
  'stickers-art.js': '122763712e66a6fa',
  'stickers.js': '63aeedab803e48e7',
  'quickplay.js': 'daf0f01a46efafef',
  'regles.js': '69a98405c8233fa6',
  'jeux-plus.css': '7d609c5e996d953e',
  'qg.js': 'd6d1a41976023484',
  'icons3d.js': '32ea3a41d8cf16bb',
  'manifest.json': '759e1e158591c2a4',
  'assets/icon-192.png': '7f0aaa294b107ace',
  'assets/logo-full.svg': '52b25ea48f80f39b',
  'assets/logo-icon.svg': 'f636b1170a334dcb',
};
const MODULES = {
  'bingo.css': '74e7761f5c47368f',
  'bingo.js': 'b7796d8f40109a55',
  'chat.js': '012753bbd1fbfe36',
  'evenements.css': '85a59a5ae0046b88',
  'evt-dessins.js': '3271973bc97b8038',
  'evt-ecran.js': 'cf0d21244a6e004c',
  'evt-tournoi.js': 'e872ca41471f1f67',
  'flags.css': 'f6bae9ba4e5345ae',
  'flags.js': 'a308fd77e1c7afca',
  'hacker.css': '22541fa785bb3bd5',
  'hacker.js': '3593b294f83fe5a7',
  'live-gift.css': '8557cc7cdd3fa7d5',
  'live-gift.js': '29068cb0333cded4',
  'live.css': '1a4754690b97ff4e',
  'live.js': '57793ac106dd6550',
  'mix.css': '28f2cc41f456056e',
  'mix.js': '582d9d5e42f93c42',
  'podium.js': '8c3e6a0431b394f9',
  'qg-data.js': '28b4666791d27d58',
  'qg.css': '3110763e555d3367',
  'qr.css': '2c83a443c6ce15d9',
  'qr.js': '22b74436797c5d76',
  'undercover-local.js': '057b0a3ac874a098',
  'undercover.css': 'ed646e9e38b4b87c',
  'undercover.js': '8e6d2a5755d73484',
  'uno.css': '906ca440e6773f8f',
  'uno.js': '9d26a2cd37aacf36',
  'vendor/jsQR.js': 'bc40c8a15196236b',
  'vendor/qrcode.min.js': '164fc2c1c9eaf0a0',
};
/* </empreintes> */
const POLICES = ['fonts.googleapis.com', 'fonts.gstatic.com'];
// En local, on veut toujours voir les derniers fichiers : tout vient du reseau.
const LOCAL = ['localhost', '127.0.0.1'].includes(self.location.hostname);
const cleDe = h => new URL('./__f/' + h, self.registration.scope).href;
const pause = ms => new Promise(r => setTimeout(r, ms));
async function empreinte(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return [...d.slice(0, 8)].map(x => x.toString(16).padStart(2, '0')).join('');
}
// Range une reponse seulement si son contenu est bien celui attendu. Renvoie true si c'est fait.
async function ranger(res, h) {
  if (!res || res.status !== 200) return false;
  const buf = await res.arrayBuffer();
  if (await empreinte(buf) !== h) return false;
  await (await caches.open(FICHIERS)).put(cleDe(h), new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream' } }));
  return true;
}
async function obtenir(f, h, anciens, essais = 4) {
  const c = await caches.open(FICHIERS);
  if (await c.match(cleDe(h))) return;                          // deja la (inchange, ou telecharge la fois d'avant)
  for (const nom of anciens) { const m = await (await caches.open(nom)).match('./' + f, { ignoreSearch: true }); if (m && await ranger(m, h)) return; }
  for (let i = 0; ; i++) {
    try { if (await ranger(await fetch('./' + f, { cache: i ? 'reload' : 'no-cache' }), h)) return; } catch (_) {}
    if (i + 1 >= essais) throw new Error('indisponible : ' + f); // l'ancienne version reste en place, on reprendra au prochain passage
    await pause(1000 * 2 ** i);
  }
}
const anciensCaches = async () => (await caches.keys()).filter(k => /^libero-v\d+$/.test(k));

self.addEventListener('install', e => {
  if (LOCAL) { self.skipWaiting(); return; }
  e.waitUntil((async () => {
    const anciens = await anciensCaches(), file = Object.entries(COQUILLE);
    await Promise.all([0, 1, 2].map(async () => { while (file.length) { const [f, h] = file.shift(); await obtenir(f, h, anciens); } }));
    if (anciens.length) await self.skipWaiting(); // l'ancienne generation du site ne sait pas demander la mise a jour
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await anciensCaches()) await caches.delete(k);
    const garde = new Set([...Object.values(COQUILLE), ...Object.values(MODULES)].map(cleDe)), c = await caches.open(FICHIERS);
    for (const r of await c.keys()) if (!garde.has(r.url)) await c.delete(r);
    await self.clients.claim();
  })());
});

let enReserve = null;
self.addEventListener('message', e => {
  if (e.data === 'maj') self.skipWaiting();
  // La page est au repos et la connexion est bonne : on met les autres jeux en reserve, un par un.
  if (e.data === 'modules' && !LOCAL && !enReserve) {
    enReserve = (async () => { for (const [f, h] of Object.entries(MODULES)) await obtenir(f, h, [], 1); })().catch(() => {}).finally(() => { enReserve = null; });
    e.waitUntil(enReserve);
  }
});

// Va chercher sur le reseau et garde une copie des reponses completes (pas les morceaux 206).
function reseauEtGarde(e) {
  return fetch(e.request).then(res => {
    if (res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(MEDIA).then(c => c.put(e.request, copy)).catch(() => {})); }
    return res;
  });
}
// La copie gardee d'abord ; on ne la rafraichit que si elle a plus d'un jour (les polices ne changent pas).
async function copieDabord(e, fixe) {
  const m = await (await caches.open(MEDIA)).match(e.request);
  if (!m) return reseauEtGarde(e);
  const age = Date.now() - Date.parse(m.headers.get('date') || 0);
  if (!fixe && !(age < 86400000)) e.waitUntil(reseauEtGarde(e).then(() => {}, () => {}));
  return m;
}
const range = async h => (await caches.open(FICHIERS)).match(cleDe(h));
async function fichier(e, h) {
  const m = await range(h); if (m) return m;
  const res = await fetch(e.request);
  if (res.status === 200) {
    const copy = res.clone();
    // Le reseau sert deja une version plus recente que la notre : on cherche la mise a jour sans attendre.
    e.waitUntil(ranger(copy, h).then(ok => { if (!ok) return self.registration.update(); }).catch(() => {}));
  }
  return res;
}

const BASE = new URL('./', self.location.href).pathname;
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  // Jamais de cache pour les requetes non GET, les morceaux de fichiers (audio) et l'admin.
  if (LOCAL || req.method !== 'GET' || req.headers.has('range')) return;
  if (url.origin !== location.origin) {
    if (POLICES.includes(url.hostname)) e.respondWith(copieDabord(e, true));
    return;                                   // l'API et le socket (autre origine) ne sont jamais gardes
  }
  const f = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname;
  if (f.startsWith('stats') || f.startsWith('backend') || f === 'sw.js') return;
  // La page du jeu (avec ou sans ?join=CODE) et tout le code : la copie de NOTRE version.
  const h = f === '' ? COQUILLE['index.html'] : (COQUILLE[f] || MODULES[f]);
  if (h) { e.respondWith(fichier(e, h)); return; }
  if (/^(assets|sounds)\//.test(f)) { e.respondWith(copieDabord(e)); return; }
  if (req.mode === 'navigate') e.respondWith(reseauEtGarde(e).catch(async () => (await (await caches.open(MEDIA)).match(req)) || (await range(COQUILLE['index.html'])) || Response.error()));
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
