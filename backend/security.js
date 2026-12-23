// Securite : adresse du visiteur, limites de tentatives, journal de securite.
// Pas de dependance externe. Le journal ne contient jamais de mot de passe, de cle ni d'identifiant de joueur.
const crypto = require('crypto');

// Derriere Render/Cloudflare, `cf-connecting-ip` est pose par le proxy. Le 1er element de `x-forwarded-for`, lui,
// est ecrit par le visiteur : s'en servir permettait de changer d'adresse a chaque essai et de contourner toutes les limites.
// Une adresse n'est jamais une preuve d'identite : les limites par compte et globales ci-dessous n'en dependent pas.
function _ip(headers, remote) {
  const cf = headers && headers['cf-connecting-ip'];
  if (typeof cf === 'string' && cf) return cf.trim().slice(0, 45);
  const xff = String((headers && headers['x-forwarded-for']) || '').split(',').map(s => s.trim()).filter(Boolean);
  return (xff.length ? xff[xff.length - 1] : remote || 'unknown').slice(0, 45);
}
const clientIp = req => _ip(req.headers, req.socket && req.socket.remoteAddress);
const socketIp = s => _ip(s.handshake.headers, s.handshake.address);
const maskIp = ip => { const s = String(ip || ''); return s.includes(':') ? s.split(':').slice(0, 3).join(':') + '::x' : s.replace(/\.\d+$/, '.x'); };

// Compteur glissant : `hit` ajoute un essai, `over` dit si la limite est atteinte. La memoire est nettoyee toute seule.
const _all = new Set();
function limiter(max, windowMs) {
  const m = new Map(), live = (k, now) => (m.get(k) || []).filter(t => now - t < windowMs);
  const L = {
    over: k => live(k, Date.now()).length >= max,
    hit(k) { const now = Date.now(), a = live(k, now); a.push(now); m.set(k, a.slice(-max - 1)); return a.length; },
    clear: k => m.delete(k),
    sweep() { const now = Date.now(); for (const k of m.keys()) if (!live(k, now).length) m.delete(k); },
    get size() { return m.size; },
  };
  _all.add(L); return L;
}
// Vide aussi les anciennes tables de limites (cle -> [dates]) du serveur, qui grossissaient sans fin.
const _maps = [];
const watchMap = (map, windowMs) => { _maps.push([map, windowMs]); };
setInterval(() => {
  _all.forEach(l => l.sweep());
  const now = Date.now();
  _maps.forEach(([m, w]) => { for (const [k, a] of m) if (!Array.isArray(a) || !a.length || now - a[a.length - 1] > w) m.delete(k); });
}, 5 * 60_000).unref();

// Journal : 300 derniers evenements, visibles par l'administrateur ; une alerte au plus par type toutes les 30 min.
const events = [], lastAlert = new Map();
let sink = { save() {}, alert() {} };
const LEVELS = ['info', 'suspect', 'grave'];
function secLog(type, level, details = {}) {
  const ev = { id: crypto.randomUUID(), at: Date.now(), type, level: LEVELS.includes(level) ? level : 'info', details };
  events.unshift(ev); if (events.length > 300) events.pop();
  try { sink.save(ev); } catch {}
  if (ev.level === 'grave' && Date.now() - (lastAlert.get(type) || 0) > 30 * 60_000) { lastAlert.set(type, Date.now()); try { sink.alert(ev); } catch {} }
  return ev;
}
const init = s => { sink = { ...sink, ...s }; };

// scrypt sans bloquer le serveur (l'ancienne version synchrone figeait tous les jeux pendant le calcul).
const hashPw = (password, salt) => new Promise((ok, ko) => crypto.scrypt(String(password).slice(0, 200), salt, 64, (e, k) => e ? ko(e) : ok(k.toString('hex'))));
async function checkPw(password, acc) {
  try {
    const h = Buffer.from(await hashPw(password, acc.salt)), ref = Buffer.from(String(acc.hash));
    return h.length === ref.length && crypto.timingSafeEqual(h, ref);
  } catch { return false; }
}
module.exports = { clientIp, socketIp, maskIp, limiter, watchMap, secLog, events, init, hashPw, checkPw };
