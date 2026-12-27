// ── Saison « Le tour du Benin » (2 au 24 janvier 2027) ──────────────────────────────
// Quatre cartes postales, une par week-end : Ganvie, Ouidah, Abomey, Pendjari. Chaque partie finie (robot compris,
// defaite comprise) = 1 pas. 3 pas : 20 Libs, 6 pas : 40 Libs, 10 pas : la carte et 60 Libs.
// Une carte ouverte le reste jusqu'a la fin de la saison : un week-end manque se rattrape, l'absence n'est jamais punie.
// Les 4 cartes : fond « Carnet de voyage », titre « Grand voyageur » et 200 Libs.
const CARTES = ['2027-01-02', '2027-01-09', '2027-01-16', '2027-01-23'];
const BUT = 10, PALIERS = [[3, 20], [6, 40], [BUT, 60]];
const FINAL = { libs: 200, items: ['bg-carnet', 'title-voyageur'] };
const ECART_MS = 10_000; // deux parties comptees sont espacees d'au moins 10 s : enchainer des abandons ne rapporte rien

module.exports = function createSaison(ctx) {
  const { now, FIN } = ctx;
  const debut = CARTES.map(d => Date.parse(d + 'T00:00:00+01:00'));
  let st = { j: {} };
  const save = () => ctx.save('evt_saison', () => st);
  const phase = () => { const t = now(); return t < debut[0] ? 'avant' : t < FIN ? 'live' : 'fini'; };
  const ouverte = k => now() >= debut[k] && now() < FIN;
  const joueur = (pid, cree) => st.j[pid] || (cree ? (st.j[pid] = { p: [0, 0, 0, 0], c: null, l: 0, f: 0, t: 0 }) : null);

  // La carte qui recoit la prochaine partie : celle que le joueur a choisie, sinon la plus recente a finir.
  function cible(j) {
    if (j && j.c != null && ouverte(j.c) && j.p[j.c] < BUT) return j.c;
    for (let k = CARTES.length - 1; k >= 0; k--) if (ouverte(k) && (!j || j.p[k] < BUT)) return k;
    return null;
  }
  function vue(pid) {
    const j = pid ? joueur(pid) : null;
    return { phase: phase(), fin: FIN, but: BUT, cartes: debut.map((d, k) => ({ du: d, ouverte: ouverte(k) || (phase() === 'fini') })), p: j ? j.p.slice() : [0, 0, 0, 0], cible: cible(j), fini: !!(j && j.f), libs: j ? j.l : 0 };
  }
  // Une partie vient de finir pour ce joueur.
  function pas(pid) {
    if (phase() !== 'live' || !ctx.nomme(pid)) return null;
    const j = joueur(pid, true), t = now();
    if (t - j.t < ECART_MS) return null;
    const k = cible(j); if (k == null) return null;
    j.t = t; const n = ++j.p[k]; let libs = 0;
    for (const [but, l] of PALIERS) if (n === but) libs += l;
    const carte = n === BUT; let tout = false;
    if (carte) { if (j.c === k) j.c = null; if (!j.f && j.p.every(x => x >= BUT)) { j.f = 1; tout = true; } }
    if (libs) { j.l += libs; ctx.credit(pid, libs); }
    if (tout) { j.l += FINAL.libs; ctx.credit(pid, FINAL.libs); ctx.grant(pid, FINAL.items); }
    save();
    const e = { type: 'pas', carte: k, n, libs, gagnee: carte, tout, libsTout: tout ? FINAL.libs : 0 };
    ctx.emitTo(pid, 'evt-event', { ...e, state: { saison: vue(pid) } });
    if (tout) ctx.alerte('Tour du Benin', `${ctx.nomme(pid)} a les quatre cartes postales.`);
    return e;
  }
  function choisit(pid, k) {
    k = Number(k); if (!Number.isInteger(k) || !ouverte(k) || !ctx.nomme(pid)) return false;
    const j = joueur(pid, true); if (j.p[k] >= BUT) return false;
    j.c = k; save(); return true;
  }
  const load = v => { if (v && v.j) st = v; };
  const reset = () => { st = { j: {} }; save(); };
  const stats = () => { const l = Object.values(st.j); return { phase: phase(), joueurs: l.length, pas: l.reduce((s, j) => s + j.p.reduce((a, b) => a + b, 0), 0), cartes: CARTES.map((_, k) => l.filter(j => j.p[k] >= BUT).length), carnets: l.filter(j => j.f).length, libs: l.reduce((s, j) => s + j.l, 0) }; };
  return { vue, pas, choisit, phase, load, reset, stats, _j: joueur };
};
module.exports.CARTES = CARTES;
module.exports.PALIERS = PALIERS;
