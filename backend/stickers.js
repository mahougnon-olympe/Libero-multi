// Album d'autocollants (event des 12 et 13 decembre 2026, heure du Benin).
// 24 autocollants : 0-11 communs, 12-19 rares, 20-23 dores.
// Regles : un sachet par partie terminee (rien si on abandonne), 6 par jour au plus,
// chances 70 % commun / 25 % rare / 5 % dore. Le tirage est fait par le serveur a la fin
// de la partie et stocke dans entry.stk.packs : un F5 ne le change pas.
// Echange : 1 double contre 1 double de l'ami, chacun ne possedant pas l'autocollant recu.
// Album complet : fond d'ecran exclusif, personnalisable (entry.stk.wp).
// Pendant l'event seulement : sachets et echanges. Ensuite l'album reste consultable.
const N = 24;
const COMMON = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const RARE = [12, 13, 14, 15, 16, 17, 18, 19];
const GOLD = [20, 21, 22, 23];
const DAILY_CAP = 6;
const MAX_OUT = 4;
const START = Date.parse('2026-12-12T00:00:00+01:00');
const END = START + 2 * 86_400_000;
const PATTERNS = ['grid', 'lines', 'dots', 'stripes', 'plain', 'zig'];

let D = null; // dependances injectees par server.js (init)
function init(deps) { D = deps; }

function active() {
  if (process.env.STICKER_EVENT_FORCE === '1') return true;
  const now = Date.now();
  return now >= START && now < END;
}
function dayKey() { return D._beninDay().toISOString().slice(0, 10); }
function fresh() {
  return { have: Array(N).fill(0), packs: [], day: null, today: 0, out: [], inn: [], wall: false, wallNew: false, wpOn: false, wp: null, seq: 0 };
}
function norm(entry) {
  let s = entry.stk;
  if (!s || typeof s !== 'object') s = entry.stk = fresh();
  if (!Array.isArray(s.have) || s.have.length !== N) s.have = Array.from({ length: N }, (_, i) => Math.max(0, parseInt((s.have || [])[i], 10) || 0));
  if (!Array.isArray(s.packs)) s.packs = [];
  if (!Array.isArray(s.out)) s.out = [];
  if (!Array.isArray(s.inn)) s.inn = [];
  if (typeof s.today !== 'number') s.today = 0;
  if (typeof s.seq !== 'number') s.seq = 0;
  return s;
}
function roll() {
  const r = Math.random();
  const set = r < 0.70 ? COMMON : r < 0.95 ? RARE : GOLD;
  return set[Math.floor(Math.random() * set.length)];
}
function complete(s) { return s.have.every(n => n > 0); }

function pidByRef(entry, ref) {
  return (entry.friends || []).find(p => D._playerRef(p).slice(0, 8) === String(ref || ''));
}
function nameOf(pid) { const e = D.libs.get(pid); return e && e.name && e.name !== 'Anonyme' ? e.name : null; }

// Etat envoye au client (jamais les offres brutes des autres, seulement leur resume).
function state(entry) {
  const s = norm(entry);
  const d = dayKey();
  const today = s.day === d ? s.today : 0;
  return {
    active: active(), start: START, end: END, cap: DAILY_CAP, today,
    have: s.have, packs: s.packs.length,
    inn: s.inn.map(o => ({ id: o.id, fromName: nameOf(o.from) || '?', fromRef: D._playerRef(o.from).slice(0, 8), give: o.give, want: o.want })),
    out: s.out.map(o => ({ id: o.id, toName: nameOf(o.to) || '?', toRef: D._playerRef(o.to).slice(0, 8), give: o.give, want: o.want })),
    wall: !!s.wall, wallNew: !!s.wallNew, wpOn: !!s.wpOn, wp: s.wp || null,
  };
}
function push(pid, entry) { D._emitToPlayer(pid, 'stk-state', state(entry)); }
function save(pid, entry) { D.libs.set(pid, entry); D.dbUpsertLibs(pid, entry); }

// Appelee a la fin d'une partie terminee (pas d'abandon). Tire un sachet si l'event est en cours.
function grant(pid, entry) {
  if (!active() || !D || !entry) return;
  const s = norm(entry);
  const d = dayKey();
  if (s.day !== d) { s.day = d; s.today = 0; }
  if (s.today >= DAILY_CAP) return;
  s.today++;
  s.packs.push(roll());
  save(pid, entry);
  D._emitToPlayer(pid, 'stk-pack', { packs: s.packs.length });
  push(pid, entry);
}

function checkWall(s) {
  if (!s.wall && complete(s)) { s.wall = true; s.wallNew = true; return true; }
  return false;
}

function cleanWp(wp, have) {
  if (!wp || typeof wp !== 'object') return null;
  const num = (v, a, b, def) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : def; };
  const seen = new Set();
  const items = (Array.isArray(wp.items) ? wp.items : []).slice(0, N).map(o => {
    const i = parseInt(o && o.i, 10);
    if (!(i >= 0 && i < N) || !have[i] || seen.has(i)) return null;
    seen.add(i);
    return { i, x: num(o.x, 0, 100, 50), y: num(o.y, 0, 100, 50), w: num(o.w, 6, 30, 12), r: num(o.r, -180, 180, 0) };
  }).filter(Boolean);
  return {
    bg: Math.round(num(wp.bg, 0, 9, 0)),
    pat: PATTERNS.includes(wp.pat) ? wp.pat : 'grid',
    ps: Math.round(num(wp.ps, 14, 60, 28)),
    mar: !!wp.mar, sh: !!wp.sh, ct: Math.round(num(wp.ct, 0, 3, 1)), ar: num(wp.ar, 0.4, 2.6, 1.78),
    items,
  };
}

function bind(socket) {
  const who = (playerId) => {
    const id = D.safePlayerId(playerId);
    if (!id) return null;
    D.socketPlayerIds.set(socket.id, id);
    const entry = D.getLibsEntry(id);
    return { id, entry };
  };
  const named = (p) => p && p.entry.name && p.entry.name !== 'Anonyme';
  const err = (e) => socket.emit('stk-err', { err: e });

  socket.on('stk-get', ({ playerId } = {}) => {
    const p = who(playerId); if (!p) return;
    socket.emit('stk-state', state(p.entry));
  });

  // Ouvre le premier sachet en attente (tirage deja fait a la fin de la partie).
  socket.on('stk-open', ({ playerId } = {}) => {
    const p = who(playerId); if (!p) return;
    const s = norm(p.entry);
    if (!s.packs.length) { err('nopack'); return; }
    const i = s.packs.shift();
    const isNew = s.have[i] === 0;
    s.have[i]++;
    const full = checkWall(s);
    save(p.id, p.entry);
    socket.emit('stk-opened', { sticker: i, isNew, full, state: state(p.entry) });
  });

  // Collection d'un ami (pour proposer un echange).
  socket.on('stk-friend', ({ playerId, ref } = {}) => {
    const p = who(playerId); if (!p) return;
    const pid = pidByRef(p.entry, ref); if (!pid) { err('nofriend'); return; }
    const f = D.libs.get(pid); if (!f) { err('nofriend'); return; }
    socket.emit('stk-friend-data', { ref: String(ref), name: f.name, have: norm(f).have });
  });

  socket.on('stk-offer', ({ playerId, ref, give, want } = {}) => {
    const p = who(playerId); if (!p) return;
    if (!named(p)) { err('need-name'); return; }
    if (!active()) { err('closed'); return; }
    give = parseInt(give, 10); want = parseInt(want, 10);
    if (!(give >= 0 && give < N && want >= 0 && want < N)) { err('bad'); return; }
    const pid = pidByRef(p.entry, ref); if (!pid) { err('nofriend'); return; }
    const me = norm(p.entry), fe = D.getLibsEntry(pid), fr = norm(fe);
    if (me.have[give] < 2 || me.have[want] > 0 || fr.have[want] < 2 || fr.have[give] > 0) { err('rule'); return; }
    if (me.out.length >= MAX_OUT) { err('toomany'); return; }
    if (me.out.some(o => o.to === pid && o.give === give && o.want === want)) { err('dupoffer'); return; }
    const id = Date.now().toString(36) + (++me.seq).toString(36) + Math.random().toString(36).slice(2, 5);
    const o = { id, from: p.id, to: pid, give, want, at: Date.now() };
    me.out.push(o);
    fr.inn.push(o);
    if (fr.inn.length > 12) fr.inn.shift();
    save(p.id, p.entry); save(pid, fe);
    push(p.id, p.entry); push(pid, fe);
    D._emitToPlayer(pid, 'stk-incoming', { fromName: p.entry.name });
  });

  const drop = (o) => {
    const a = D.libs.get(o.from), b = D.libs.get(o.to);
    if (a) { norm(a).out = norm(a).out.filter(x => x.id !== o.id); save(o.from, a); push(o.from, a); }
    if (b) { norm(b).inn = norm(b).inn.filter(x => x.id !== o.id); save(o.to, b); push(o.to, b); }
  };

  socket.on('stk-answer', ({ playerId, id, accept } = {}) => {
    const p = who(playerId); if (!p) return;
    const s = norm(p.entry);
    const o = s.inn.find(x => x.id === String(id));
    if (!o) { err('gone'); return; }
    if (!accept) { drop(o); D._emitToPlayer(o.from, 'stk-refused', { byName: p.entry.name }); return; }
    if (!active()) { drop(o); err('closed'); return; }
    const sender = D.getLibsEntry(o.from), ss = norm(sender);
    // Revalidation : les collections ont pu changer depuis l'offre.
    if (ss.have[o.give] < 2 || ss.have[o.want] > 0 || s.have[o.want] < 2 || s.have[o.give] > 0) { drop(o); err('stale'); return; }
    ss.have[o.give]--; ss.have[o.want]++;
    s.have[o.want]--; s.have[o.give]++;
    const fullS = checkWall(ss), fullR = checkWall(s);
    drop(o);
    save(o.from, sender); save(p.id, p.entry);
    push(o.from, sender); push(p.id, p.entry);
    D._emitToPlayer(o.from, 'stk-swapped', { give: o.give, got: o.want, withName: p.entry.name, full: fullS });
    socket.emit('stk-swapped', { give: o.want, got: o.give, withName: sender.name, full: fullR });
  });

  socket.on('stk-cancel', ({ playerId, id } = {}) => {
    const p = who(playerId); if (!p) return;
    const o = norm(p.entry).out.find(x => x.id === String(id));
    if (o) drop(o);
  });

  socket.on('stk-wall-seen', ({ playerId } = {}) => {
    const p = who(playerId); if (!p) return;
    const s = norm(p.entry);
    if (s.wallNew) { s.wallNew = false; save(p.id, p.entry); }
  });

  // Enregistre la composition du fond (et s'il est equipe). Seulement une fois l'album complet.
  socket.on('stk-wall-save', ({ playerId, wp, on } = {}) => {
    const p = who(playerId); if (!p) return;
    const s = norm(p.entry);
    if (!s.wall) { err('locked'); return; }
    s.wp = cleanWp(wp, s.have);
    s.wpOn = !!on;
    save(p.id, p.entry);
    socket.emit('stk-state', state(p.entry));
  });
  socket.on('stk-wall-toggle', ({ playerId, on } = {}) => {
    const p = who(playerId); if (!p) return;
    const s = norm(p.entry);
    if (!s.wall) return;
    s.wpOn = !!on;
    save(p.id, p.entry);
    socket.emit('stk-state', state(p.entry));
  });
}

module.exports = { init, bind, grant, state, norm, fresh, active, N, COMMON, RARE, GOLD, _cleanWp: cleanWp, _roll: roll };
