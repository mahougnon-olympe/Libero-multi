// Evenements du 2 et 3 janvier 2027 : saison, tour du robot, echecs, chasse au tresor, Coupe Ludo.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { Chess } = require('chess.js');
const POOL = require('../evt-echecs-pool');
const moteur = require('../chess-engine');
const Echecs = require('../evt-echecs'), Chasse = require('../evt-chasse'), Coupe = require('../evt-coupe'), Tour = require('../evt-tour');

// Un faux serveur : horloge reglable, credits et messages notes.
function faux(iso, plus = {}) {
  const c = { t: Date.parse(iso), libs: {}, items: {}, msgs: [], histo: [], chap: new Set(), absents: new Set() };
  const ctx = {
    now: () => c.t, FIN: Date.parse('2027-01-25T00:00:00+01:00'), vitesse: 1, save: () => {}, nomme: p => (p && p !== 'anonyme' ? 'N' + p : null),
    credit: (p, n) => { c.libs[p] = (c.libs[p] || 0) + n; }, grant: (p, ids) => { (c.items[p] = c.items[p] || []).push(...ids); },
    emitTo: (p, ev, d) => c.msgs.push([p, ev, d]), alerte: () => {}, logError: (w, e) => { throw e; }, ref: p => 'r' + p,
    present: p => !c.absents.has(p), push: () => {}, histoire: (p, i) => c.histo.push([p, i.result]),
    chapitre: (l, n, lg) => fs.readFileSync(path.join(__dirname, '..', 'books', l, `chapitre-0${n}${lg === 'en' ? '.en' : ''}.md`), 'utf8'),
    offreChapitre: p => { if (c.chap.has(p)) return false; c.chap.add(p); return true; },
    io: { emit() {}, to: () => ({ emit: (ev, d) => c.msgs.push(['*', ev, d]) }) }, ...plus,
  };
  return { c, ctx };
}
const MIN = 60_000, H = 3_600_000, J = 24 * H;

test('saison : dix parties donnent la carte et 120 Libs, les quatre cartes le carnet', () => {
  const { c, ctx } = faux('2027-01-01T23:59:00+01:00');
  const s = require('../evt-saison')(ctx);
  assert.equal(s.pas('a'), null, 'fermee la veille');
  c.t += 2 * MIN;
  assert.equal(s.pas('anonyme'), null);
  for (let i = 0; i < 10; i++) { assert.ok(s.pas('a')); assert.equal(s.pas('a'), null, 'deux parties en moins de 10 s : une seule compte'); c.t += MIN; }
  assert.equal(c.libs.a, 120);
  assert.equal(s.pas('a'), null, 'carte pleine, les suivantes sont fermees');
  assert.equal(s.choisit('a', 1), false);
  c.t += 21 * J; // quatrieme week-end : tout est ouvert
  assert.equal(s.vue('a').cible, 3);
  assert.equal(s.choisit('a', 1), true); assert.equal(s.vue('a').cible, 1);
  for (let i = 0; i < 30; i++) { assert.ok(s.pas('a')); c.t += MIN; }
  assert.equal(c.libs.a, 4 * 120 + 200);
  assert.deepEqual(c.items.a, ['bg-carnet', 'title-voyageur']);
  assert.equal(s.pas('a'), null);
  c.t = Date.parse('2027-01-25T00:00:01+01:00'); assert.equal(s.pas('b'), null, 'saison finie');
});

test('tour : niveaux, vies, nul, une montee par jour, etages payes une fois', () => {
  const { c, ctx } = faux('2027-01-02T10:00:00+01:00');
  const t = Tour(ctx), jeux = ['connect4', 'chess'];
  const joue = (r, i = 0) => { const s = t.commence('a', jeux[i % 2], 'S' + c.t); assert.ok(s.ok, s.err); const f = t.fin('a', 'S' + c.t, r); c.t += MIN; return { ...s, ...f }; };
  assert.deepEqual([1, 2, 3, 5, 6, 8, 9, 15].map(Tour.niveau), ['easy', 'easy', 'medium', 'medium', 'hard', 'hard', 'extreme', 'extreme']);
  assert.equal(t.commence('a', 'ludo', 'x').err, 'jeu');
  assert.equal(joue('g', 0).libs, 10);
  assert.equal(t.commence('a', 'connect4', 'x').err, 'meme');
  assert.equal(joue('n', 1).r, 'n'); assert.equal(t.vue('a').m.et, 2); assert.equal(t.vue('a').m.v, 3);
  for (let i = 1; i < 6; i++) joue('g', i);
  assert.equal(c.libs.a, 60 + 50, 'etage 6 : 50 Libs en plus');
  for (let i = 6; i < 10; i++) joue('g', i);
  assert.equal(c.libs.a, 100 + 50 + 200); assert.deepEqual(c.items.a, ['title-briseur']);
  joue('p', 0); joue('p', 0); assert.equal(joue('p', 0).fin, 1);
  assert.equal(t.commence('a', 'chess', 'x').err, 'demain');
  c.t += J; joue('g', 0); assert.equal(c.libs.a, 350, 'un etage deja paye ne l\'est pas deux fois');
  // Coupures : deux gratuites, la troisieme coute une vie. Partir sans avoir joue ne coute rien.
  for (let i = 0; i < 3; i++) { assert.ok(t.commence('a', 'chess', 'k' + i).ok); t.coupe('a', 'k' + i); }
  assert.equal(t.vue('a').m.v, 2);
  assert.ok(t.commence('a', 'chess', 'q').ok); t.quitte('a', 'q', 0); assert.equal(t.vue('a').m.v, 2);
  assert.ok(t.commence('a', 'chess', 'q2').ok); t.quitte('a', 'q2', 4); assert.equal(t.vue('a').m.v, 1);
  assert.equal(t.vue('a').rang, 1);
  c.t += J; assert.equal(t.commence('a', 'chess', 'x').err, 'ferme');
});

test('echecs : chaque position du tirage a une seule solution', () => {
  for (const f of POOL.un) { assert.equal(moteur.mats1(f).length, 1, f); assert.ok(!new Chess(f).inCheck()); }
  for (const f of POOL.deux) { assert.equal(moteur.mats1(f).length, 0, f); assert.equal(moteur.clesMat2(f).length, 1, f); assert.ok(new Chess(f).moves({ verbose: true }).every(m => !m.promotion)); }
  // Le moteur rapide est controle par chess.js sur une position : memes mats, meme cle.
  const f = POOL.deux[0], c = new Chess(f), cle = moteur.clesMat2(f)[0]; c.move({ from: cle.slice(0, 2), to: cle.slice(2) });
  for (const r of c.moves()) { c.move(r); const m = c.moves().filter(x => { c.move(x); const k = c.isCheckmate(); c.undo(); return k; }); assert.equal(m.length, new Set(moteur.mats1(c.fen())).size); assert.ok(m.length); c.undo(); }
});

test('echecs : echauffement, tentative unique, solution cachee jusqu\'au lundi', () => {
  const { c, ctx } = faux('2027-01-03T07:59:00+01:00');
  const e = Echecs(ctx); assert.equal(e.joue('a', { mode: 'un' }).err, 'ferme'); assert.equal(e.vue('a').un, undefined);
  c.t += 2 * MIN;
  const v = e.vue('a'), un = Echecs.solutionUn(v.un.f), deux = Echecs.solutionDeux(v.deux.f);
  const cache = JSON.stringify(v); assert.ok(!cache.includes('"sol"') && !cache.includes('san'));
  const rate = v.un.m.find(m => m !== un.de + un.a);
  for (const essais of [2, 1]) { assert.equal(e.joue('a', { mode: 'un', de: rate.slice(0, 2), a: rate.slice(2) }).r, 'rate'); assert.equal(e.vue('a').un.e, essais); }
  assert.equal(e.joue('a', { mode: 'un', de: 'a1', a: 'a1' }).err, 'coup', 'coup illegal : aucun essai perdu');
  const g = e.joue('a', { mode: 'un', ...un }); assert.equal(g.r, 'mat'); assert.equal(g.libs, 50); assert.ok(g.att.length && g.roi);
  assert.equal(e.joue('a', { mode: 'un', ...un }).err, 'fini');
  const b = e.joue('a', { mode: 'deux', ...deux.cle }); assert.equal(b.r, 'bon'); assert.ok(b.rep);
  const fin = moteur.mats1(b.rep.f)[0], m = e.joue('a', { mode: 'deux', de: fin.slice(0, 2), a: fin.slice(2) });
  assert.equal(m.r, 'mat'); assert.equal(c.libs.a, 350);
  const faux1 = e.vue('b').deux.m.find(x => x !== deux.cle.de + deux.cle.a), k = e.joue('b', { mode: 'deux', de: faux1.slice(0, 2), a: faux1.slice(2) });
  assert.equal(k.r, 'rate'); assert.equal(e.joue('b', { mode: 'deux', ...deux.cle }).err, 'fini', 'une seule tentative');
  c.t += J; const l = e.vue('b'); assert.equal(l.sol.deux.cle.de, deux.cle.de); assert.ok(l.sol.deux.lignes.length >= 1); assert.deepEqual(l.bilan, { essai: 2, trouve: 1 });
});

test('chasse : les indices existent dans le chapitre, les lettres forment le mot, une seule recompense', () => {
  for (const lang of ['fr', 'en']) {
    const { c, ctx } = faux('2027-01-03T12:00:00+01:00'), ch = Chasse(ctx), mots = ch.mots(lang);
    assert.ok(mots.every(Boolean), lang);
    for (let i = 0; i < 3; i++) assert.equal(ch.touche('a', { mot: 'zzz', lang }).bon, false);
    assert.equal(ch.vue('a', lang).aide, mots[0][0].toUpperCase());
    mots.forEach((m, i) => { const r = ch.touche('a', { mot: `« ${m.toUpperCase()}. »`, lang }); assert.ok(r.bon, 'indice ' + (i + 1)); });
    const l = ch.vue('a', lang).lettres, perm = (a, p = []) => (a.length ? a.flatMap((x, i) => perm(a.filter((_, j) => j !== i), p.concat(x))) : [p.join('')]);
    assert.equal(ch.vue('a', lang).k, 5);
    const bons = [...new Set(perm(l))].filter(m => Chasse.empreinte(lang, Chasse.norm(m)) === Chasse.H[lang].m); assert.equal(bons.length, 1);
    assert.equal(ch.verifie('a', { mot: l.join(''), lang }).bon, l.join('') === bons[0]);
    assert.ok(ch.verifie('a', { mot: bons[0], lang }).bon); assert.equal(c.libs.a, 100); assert.ok(c.chap.has('a'));
    assert.equal(ch.verifie('a', { mot: bons[0], lang }).err, 'fini'); assert.equal(c.libs.a, 100);
    c.chap.add('b'); mots.forEach(m => ch.touche('b', { mot: m, lang })); ch.verifie('b', { mot: bons[0], lang }); assert.equal(c.libs.b, 200, 'chapitre deja achete : 200 Libs');
  }
  // Rien en clair dans le depot.
  const src = fs.readFileSync(path.join(__dirname, '..', 'evt-chasse.js'), 'utf8').toLowerCase(), { ctx } = faux('2027-01-03T12:00:00+01:00');
  for (const lang of ['fr', 'en']) for (const m of Chasse(ctx).mots(lang)) assert.ok(!new RegExp(`['"]${m}['"]`).test(src));
});

test('coupe : nombre de tables selon les inscrits', () => {
  assert.deepEqual([2, 4, 5, 16, 17, 33, 64].map(n => Coupe.tours(n)), [[1], [1], [2, 1], [4, 1], [5, 2, 1], [9, 3, 1], [16, 4, 1]]);
});

// Un tournoi complet, 400 fois plus vite.
async function tournoi(n, absents = []) {
  const { c, ctx } = faux('2027-01-02T15:59:00+01:00', { vitesse: 400 }), t0 = Date.now(), base = c.t;
  let saut = 0; ctx.now = () => base + saut + (Date.now() - t0);
  const k = Coupe(ctx), pids = Array.from({ length: n }, (_, i) => 'p' + i);
  for (const p of pids) assert.ok(k.inscrit(p, true).ok);
  const sock = { rooms: new Set(), join(r) { this.rooms.add(r); }, leave(r) { this.rooms.delete(r); } };
  saut = MIN + 10; k.tick(); assert.equal(k.vue('p0').et, 'appel');
  for (const p of absents) c.absents.add(p);
  const vus = new Set(), fin = Date.now() + 25_000;
  while (!['fini', 'annulee'].includes(k.vue('p0').et) && Date.now() < fin) {
    k.tick();
    if (k.vue('p0').et === 'jeu') for (const p of pids) { const m = k.vue(p).ma; if (!m || c.absents.has(p)) continue; if (!vus.has(p + m.id)) { vus.add(p + m.id); k.regarde(sock, p, m.id); }
      const T = k.regarde(sock, p, m.id).table; if (T && !T.clos && T.cp === T.moi) k.joue(p, { id: m.id, coup: T.de ? String(T.pl[0]) : 'de' }); }
    await new Promise(r => setTimeout(r, 8));
  }
  return { c, k, pids };
}
test('coupe : tournoi de 9 joueurs jusqu\'au podium', async () => {
  const { c, k } = await tournoi(9, ['p8']), v = k.vue('p0');
  assert.equal(v.et, 'fini'); assert.deepEqual(v.tours.map(t => t.length), [2, 1]);
  assert.equal(v.podium.length, 4); assert.deepEqual(v.podium.map(x => x.l), [2000, 500, 250, 100]);
  assert.equal(Object.values(c.libs).reduce((a, b) => a + b, 0), 2850); assert.equal(c.libs.p8, undefined, 'absent a l\'appel');
  assert.deepEqual(Object.values(c.items), [['ludoboard-pagne']]);
  assert.ok(!JSON.stringify(v).includes('"p1"'), 'aucun identifiant de joueur envoye'); assert.ok(c.histo.length >= 8);
  k.reset();
});
test('coupe : a deux, une seule table avec deux robots ; tout seul, la Coupe est annulee', async () => {
  const a = await tournoi(2); assert.equal(a.k.vue('p0').et, 'fini'); assert.equal(a.k.vue('p0').podium.length, 2); a.k.reset();
  const b = await tournoi(2, ['p1']); assert.equal(b.k.vue('p0').et, 'annulee'); assert.equal(b.c.libs.p0, 100); b.k.reset();
});
