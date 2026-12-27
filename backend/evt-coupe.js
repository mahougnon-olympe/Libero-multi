// ── La Coupe Ludo (samedi 16 janvier 2027, 16 h au Benin) ──────────────────────────
// Tournoi en direct : inscription gratuite, appel, tirage au sort, tables de 4, le premier passe au tour suivant.
// Format court : 2 pions par joueur, l'un deja sorti, 12 minutes au plus par table ; a la fin du temps, le plus avance gagne.
// Des robots remplissent les places vides mais ne peuvent pas se qualifier : c'est alors le meilleur humain qui passe.
// Les tables vivent ici (pas dans les salles de server.js), avec le moteur du Ludo du site. L'etat est enregistre souvent :
// un redemarrage du serveur en plein tournoi reprend les tables ou elles en etaient.
//
// Etapes : ins (inscriptions) -> appel -> tirage -> jeu -> pause -> jeu ... -> fini (ou annulee si moins de 2 presents).
const crypto = require('crypto');
const ludo = require('./game-ludo');
const DEPART = '2027-01-16T16:00:00+01:00';
const MAX = 64, MIN = 2, FIN_PION = 57;
const COUL = ['R', 'G', 'Y', 'B'], ORDRE_SIEGES = ['R', 'Y', 'G', 'B'];
const PRIX = [2000, 500, 250, 100], PLATEAU = 'ludoboard-pagne', LOT_ANNULE = 100;
const DUREES = { appel: 90_000, prolonge: 600_000, tirage: 11_000, partie: 720_000, pause: 40_000, tour: 20_000, absent: 8_000, relais: 60_000 };
const ROBOTS = ['Robo Léa', 'Robo Max', 'Robo Zoé', 'Robo Tom', 'Robo Eva', 'Robo Sam', 'Robo Mia', 'Robo Leo', 'Robo Ana'];
const melange = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = pions => Math.round(pions.reduce((s, p) => s + p + 1, 0) / (2 * (FIN_PION + 1)) * 100);
// Nombre de tables de chaque tour pour n joueurs : [4, 1], [16, 4, 1]...
const tours = n => { const r = [Math.max(1, Math.ceil(n / 4))]; while (r[r.length - 1] > 1) { const t = r[r.length - 1]; r.push(t <= 4 ? 1 : Math.ceil(t / 4)); } return r; };

module.exports = function createCoupe(ctx) {
  const { io, now } = ctx, k = ctx.vitesse || 1;
  const D = {}; for (const c of Object.keys(DUREES)) D[c] = DUREES[c] / k;
  const T0 = Date.parse(DEPART);
  const vide = () => ({ ins: {}, et: 'ins', au: 0, tours: [], podium: null, elim: [], ann: {}, sauve: 0 });
  let st = vide();
  const save = () => ctx.save('evt_coupe', () => { st.sauve = now(); return st; });
  const minuteurs = new Map();                       // id de table -> prochain coup automatique
  const salle = id => 'evt-ct-' + id;
  const enCours = () => (st.tours.length ? st.tours[st.tours.length - 1] : []);
  const table = id => { for (const t of st.tours) for (const x of t) if (x.id === id) return x; return null; };
  const siege = (T, pid) => COUL.find(c => T.sg[c].p === pid) || null;
  const maTable = pid => { if (!pid) return null; for (const T of enCours()) { const c = siege(T, pid); if (c) return { id: T.id, c }; } return null; };

  // ── Ce que voient les joueurs (jamais d'identifiant, seulement une empreinte) ──
  const resume = T => ({ id: T.id, clos: !!T.clos, g: T.g || null, j: COUL.map(c => { const s = T.sg[c]; return { c, n: s.n, b: s.b ? 1 : undefined, r: s.p ? ctx.ref(s.p) : undefined, q: T.clos ? T.res[c] : undefined }; }) });
  function pub() {
    const pids = Object.keys(st.ins);
    return { et: st.et, depart: T0, now: now(), au: st.au, n: pids.length, pres: st.et === 'appel' ? pids.filter(ctx.present).length : undefined, max: MAX, prix: PRIX, duree: DUREES.partie, tours: st.tours.map(t => t.map(resume)), podium: st.podium };
  }
  const vue = pid => ({ ...pub(), ins: !!(pid && st.ins[pid]), moi: pid ? ctx.ref(pid) : null, ma: maTable(pid) });
  const compact = T => ({ p: T.s.pawns, cp: T.s.currentPlayer, de: T.s.dice, pl: T.s.dice ? ludo.playablePawns(T.s, T.s.currentPlayer) : [], lim: Math.max(0, T.lim - now()), reste: Math.max(0, T.fin - now()), a: COUL.filter(c => T.sg[c].a), no: T.no });
  const plein = (T, pid) => ({ id: T.id, clos: !!T.clos, g: T.g || null, ord: T.ord || null, cause: T.cause || null, sg: COUL.map(c => ({ c, n: T.sg[c].n, b: T.sg[c].b ? 1 : undefined })), moi: pid ? siege(T, pid) : null, res: T.res || null, ...(T.clos ? { p: T.s.pawns, no: T.no, a: [], pl: [], reste: 0, lim: 0 } : compact(T)) });
  let pubT = null;
  const diffuse = () => { if (pubT) return; pubT = setTimeout(() => { pubT = null; io.to('evt-coupe').emit('evt-coupe', pub()); }, 600); };
  const previens = (pid, type, plus) => ctx.emitTo(pid, 'evt-event', { type, ...plus, state: { coupe: vue(pid) } });

  // ── Inscriptions ──
  function inscrit(pid, oui) {
    if (!['ins', 'appel'].includes(st.et)) return { err: 'ferme' };
    if (!ctx.nomme(pid)) return { err: 'pseudo' };
    if (oui && !st.ins[pid] && Object.keys(st.ins).length >= MAX) return { err: 'complet' };
    if (oui) st.ins[pid] = st.ins[pid] || now(); else delete st.ins[pid];
    save(); diffuse();
    return { ok: true, state: { coupe: vue(pid) } };
  }

  // ── Tirage : les humains sont repartis sur les tables, les robots completent ──
  function forme(joueurs, nt) {
    const n = st.tours.length + 1, robots = melange(ROBOTS), T = Array.from({ length: nt }, (_, i) => ({ id: `${n}-${i + 1}`, h: [] }));
    joueurs.forEach((pid, i) => T[i % nt].h.push(pid));
    let r = 0;
    const tb = melange(T.map(t => t.h)).map((h, i) => {
      const s = ludo.createState(COUL); for (const c of COUL) s.pawns[c] = [0, -1];
      const sg = {}, places = melange(h);
      ORDRE_SIEGES.forEach((c, q) => { const p = places[q] || null; sg[c] = p ? { p, n: ctx.nomme(p) || '?', b: 0, a: 0, v: 0, t: 0, k: 0, o: 0 } : { p: null, n: robots[r++ % robots.length], b: 1, a: 0 }; });
      s.currentPlayer = COUL[crypto.randomInt(4)];
      return { id: `${n}-${i + 1}`, s, sg, fin: 0, lim: 0, no: 0, libre: 0, clos: 0 };
    });
    st.tours.push(tb);
  }
  function tirage(presents) {
    forme(melange(presents), tours(presents.length)[0]);
    st.et = 'tirage'; st.au = now() + D.tirage; save(); diffuse();
    for (const pid of presents) previens(pid, 'tirage', {});
  }
  function lance() {
    st.et = 'jeu'; st.au = 0;
    for (const T of enCours()) { T.fin = now() + D.partie; T.libre = now() + 1200 / k; arme(T); }
    save(); diffuse();
    for (const T of enCours()) for (const c of COUL) if (T.sg[c].p) previens(T.sg[c].p, 'table', { id: T.id });
  }

  // ── Une table : le serveur joue a la place des robots, des absents et des joueurs trop lents ──
  function arme(T) {
    clearTimeout(minuteurs.get(T.id)); if (T.clos || st.et !== 'jeu') return;
    const s = T.sg[T.s.currentPlayer], t = now(), anim = Math.max(0, T.libre - t);
    let att = 650 / k;
    if (!s.b && !s.a) att = ctx.present(s.p) ? D.tour : D.absent;
    T.lim = t + anim + att;
    minuteurs.set(T.id, setTimeout(() => { try { auto(T); } catch (e) { ctx.logError('coupe.auto', e); arme(T); } }, Math.max(20, Math.min(anim + att, Math.max(anim, T.fin - t)))));
  }
  function auto(T) {
    if (T.clos || st.et !== 'jeu') return;
    if (COUL.some(c => T.s.pawns[c].every(p => p === FIN_PION))) return clore(T, 'arrive');
    if (now() >= T.fin) return clore(T, 'temps');
    const s = T.sg[T.s.currentPlayer];
    if (!s.b && !s.a) {
      if (now() < T.lim - 30) return arme(T);
      // Absent depuis une minute, ou trois actions manquees de suite : un robot prend le relais, la place reste reservee.
      if (!ctx.present(s.p)) { s.o = s.o || now(); if (now() - s.o >= D.relais) s.a = 1; }
      else { s.o = 0; if (++s.t >= 3) s.a = 1; }
    }
    agit(T, ludo.botMove(T.s, 'medium'));
  }
  function agit(T, coup) {
    const c = T.s.currentPlayer, r = coup && ludo.applyMove(T.s, coup);
    if (!r) { arme(T); return false; }
    const m = r.state.lastMove; T.s = r.state; T.no++;
    let e, ms;
    if (coup.roll) { e = { t: 'de', c, d: r.state.lastDice, ev: r.state.ev ? r.state.ev.t : undefined }; ms = 850; }
    else { e = { t: 'pion', c, i: m.pawn, de: m.from, a: m.to, v: m.victims.map(v => ({ c: v.player, i: v.pawn, de: v.from })), h: m.home ? 1 : undefined }; ms = 300 + 125 * Math.max(1, m.from < 0 ? 1 : m.to - m.from) + (m.captured ? 850 : 0) + (m.home ? 300 : 0); }
    T.libre = now() + ms / k;
    if (r.status === 'won') { io.to(salle(T.id)).emit('evt-ct', { id: T.id, e, s: compact(T) }); clearTimeout(minuteurs.get(T.id)); minuteurs.set(T.id, setTimeout(() => clore(T, 'arrive'), ms / k + 300 / k)); save(); return true; }
    arme(T);
    io.to(salle(T.id)).emit('evt-ct', { id: T.id, e, s: compact(T) });
    save();
    return true;
  }
  // Un humain venu jouer, et toujours la : seul lui peut se qualifier.
  const joueLui = s => !!(s.p && s.v && !s.a);
  // La table est finie : le classement compte les quatre places, le qualifie est le meilleur humain venu jouer.
  function clore(T, cause) {
    if (T.clos) return; clearTimeout(minuteurs.get(T.id)); minuteurs.delete(T.id);
    const score = c => pct(T.s.pawns[c]) * 1000 + ((T.s.stats[c] || {}).captures || 0) + Math.random() * 0.5;
    const val = {}; COUL.forEach(c => { val[c] = score(c); });
    T.ord = cause === 'arrive' && T.s.ranking ? T.s.ranking.slice() : COUL.slice().sort((a, b) => val[b] - val[a]);
    T.res = {}; COUL.forEach(c => { T.res[c] = pct(T.s.pawns[c]); });
    T.clos = 1; T.cause = cause; T.g = T.ord.find(c => joueLui(T.sg[c])) || null;
    for (const c of COUL) { const s = T.sg[c]; if (s.p && s.k >= 5) ctx.histoire(s.p, { game: 'ludo', result: c === T.g ? 'win' : 'loss' }); }
    io.to(salle(T.id)).emit('evt-ct', { id: T.id, e: { t: 'fin', cause, ord: T.ord, g: T.g, res: T.res }, s: { p: T.s.pawns, no: ++T.no, a: [], pl: [], reste: 0, lim: 0 } });
    save(); diffuse();
    if (enCours().every(x => x.clos)) setTimeout(suite, 5000 / k);
  }
  // Tour termine : les premiers, puis les meilleurs deuxiemes, remplissent les tables du tour suivant.
  function suite() {
    if (st.et !== 'jeu') return;
    const tb = enCours(), nt = tb.length, prem = [], autres = [];
    for (const T of tb) for (const [rang, c] of T.ord.entries()) { const s = T.sg[c]; if (!joueLui(s)) continue; (c === T.g ? prem : autres).push({ pid: s.p, rang, q: T.res[c] }); }
    autres.sort((a, b) => a.rang - b.rang || b.q - a.q);
    if (nt === 1) return podium(prem.concat(autres));
    const nt2 = nt <= 4 ? 1 : Math.ceil(nt / 4), qual = prem.concat(autres).slice(0, nt2 * 4), dedans = new Set(qual.map(x => x.pid));
    st.elim = prem.concat(autres).filter(x => !dedans.has(x.pid)).concat(st.elim);
    if (!qual.length) return podium([]);
    forme(melange(qual.map(x => x.pid)), Math.ceil(qual.length / 4)); st.et = 'pause'; st.au = now() + D.pause; save(); diffuse();
    for (const x of qual) previens(x.pid, 'qualifie', {});
    for (const x of prem.concat(autres)) if (!dedans.has(x.pid)) previens(x.pid, 'elimine', {});
  }
  function podium(finale) {
    const l = finale.concat(st.elim).slice(0, 4);
    st.podium = l.map((x, i) => ({ n: ctx.nomme(x.pid) || '?', r: ctx.ref(x.pid), l: PRIX[i] })); st.et = 'fini'; st.au = 0; save();
    l.forEach((x, i) => { ctx.credit(x.pid, PRIX[i]); if (!i) ctx.grant(x.pid, [PLATEAU]); });
    diffuse(); for (const pid of Object.keys(st.ins)) previens(pid, 'podium', { place: l.findIndex(x => x.pid === pid) + 1 });
    if (l.length) ctx.alerte('Coupe Ludo', `${st.podium[0].n} gagne la Coupe.`);
  }

  // ── Horloge generale, appelee chaque seconde ──
  function tick() {
    const t = now(), pids = Object.keys(st.ins);
    if (st.et === 'ins') {
      if (t >= T0 - 15 * 60_000 && t < T0 && !st.ann.quart) { st.ann.quart = 1; save(); ctx.push(pids, ['La Coupe Ludo commence dans 15 minutes', 'Tu es inscrit. Le tirage au sort se fait à 16 h.'], ['The Ludo Cup starts in 15 minutes', 'You are signed up. The draw takes place at 4 pm Benin time.']); }
      if (t >= T0 + 6 * 3_600_000) { st.et = 'annulee'; save(); diffuse(); } // serveur eteint a l'heure dite
      else if (t >= T0) { st.et = 'appel'; st.au = t + D.appel; save(); diffuse(); ctx.push(pids.filter(p => !ctx.present(p)), ["La Coupe Ludo commence, c'est l'appel", 'Ouvre le site maintenant pour garder ta place.'], ['The Ludo Cup is starting, roll call', 'Open the site now to keep your seat.']); for (const p of pids) previens(p, 'appel', {}); }
    } else if (st.et === 'appel') {
      if (t < st.au) { if (Math.floor(t / 5000) !== st.ann.b) { st.ann.b = Math.floor(t / 5000); diffuse(); } return; }
      const la = pids.filter(ctx.present);
      if (la.length >= MIN) return tirage(la);
      if (t < T0 + D.prolonge) { st.au = t + 30_000 / k; save(); diffuse(); return; }
      st.et = 'annulee'; save(); diffuse(); for (const p of la) { ctx.credit(p, LOT_ANNULE); previens(p, 'annulee', { libs: LOT_ANNULE }); }
    } else if (st.et === 'tirage' || st.et === 'pause') { if (t >= st.au) lance(); }
    else if (st.et === 'jeu') { const tb = enCours(); for (const T of tb) if (!T.clos && !minuteurs.has(T.id)) arme(T); if (tb.every(x => x.clos) && t - (st.fige || (st.fige = t)) > 8000 / k) { st.fige = 0; suite(); } else if (!tb.every(x => x.clos)) st.fige = 0; }
  }

  // ── Messages du client ──
  function regarde(socket, pid, id) {
    const T = table(String(id)); if (!T) return { err: 'table' };
    for (const r of socket.rooms) if (typeof r === 'string' && r.startsWith('evt-ct-')) socket.leave(r);
    socket.join(salle(T.id));
    const c = siege(T, pid);
    if (c && !T.clos) { const s = T.sg[c], av = s.a; Object.assign(s, { v: 1, a: 0, t: 0, o: 0 }); if (av) { if (T.s.currentPlayer === c) arme(T); io.to(salle(T.id)).emit('evt-ct', { id: T.id, e: { t: 'retour', c }, s: compact(T) }); } save(); }
    return { ok: true, table: plein(T, pid) };
  }
  function joue(pid, { id, coup } = {}) {
    const T = table(String(id)), c = T && siege(T, pid);
    if (!c || T.clos || st.et !== 'jeu') return { err: 'table' };
    const s = T.sg[c]; Object.assign(s, { v: 1, t: 0, o: 0 }); if (s.a) { s.a = 0; }
    // 250 ms de tolerance : le client finit l'animation un peu avant le serveur.
    if (T.s.currentPlayer !== c || now() < T.libre - 250 / k) return { err: 'attends', table: plein(T, pid) };
    const m = coup === 'de' ? { roll: true } : { pawn: Number(coup) };
    if (!agit(T, m)) return { err: 'coup', table: plein(T, pid) };
    s.k++; return { ok: true };
  }
  const quitte = socket => { for (const r of socket.rooms) if (typeof r === 'string' && r.startsWith('evt-ct-')) socket.leave(r); };
  // Reprise apres un redemarrage : on decale les horaires du temps d'arret.
  const load = v => {
    if (!v || !v.ins) return; st = Object.assign(vide(), v);
    const d = Math.max(0, now() - (st.sauve || now()));
    if (st.au && st.et !== 'appel') st.au += d;
    for (const T of enCours()) if (!T.clos) { T.fin += d; T.libre = now() + 1500; }
  };
  const reset = () => { for (const t of minuteurs.values()) clearTimeout(t); minuteurs.clear(); st = vide(); save(); diffuse(); };
  const stats = () => ({ etape: st.et, inscrits: Object.keys(st.ins).length, tours: st.tours.map(t => t.length), podium: st.podium });
  return { vue, inscrit, regarde, joue, quitte, tick, load, reset, stats, _st: () => st, _D: D };
};
Object.assign(module.exports, { tours, pct, PRIX });
