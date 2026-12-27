// ── Chasse au tresor (dimanche 31 janvier 2027, 8 h a minuit) ──────────────────────
// Cinq indices, cinq mots a toucher dans le chapitre 1 de « L'Affaire endormie » (gratuit). Chaque mot donne sa premiere
// lettre ; les cinq lettres forment un mot secret. Recompense : le chapitre 2 et 100 Libs.
// Le depot est public : les reponses n'y sont que sous forme d'empreintes. Au demarrage, le serveur retrouve les mots
// en comparant l'empreinte de chaque mot du chapitre.
const crypto = require('crypto');
const JOUR = '2027-01-31';
const LIVRE = 'affaire-endormie', CHAPITRE = 1, CADEAU = 2;
const LIBS = 100, LIBS_DEJA = 200; // 200 si le joueur possedait deja le chapitre 2
const COUP_DE_POUCE = 3;           // apres trois erreurs, on donne la premiere lettre
const SEL = 'A4h6zqLmj7xd';
const H = {
  fr: { i: [['d004e4dce55b68dbef98', '200155c22fc84b40ec89'], ['819d8fc6eade36ee4347'], ['b043253844b33a117057'], ['0a88bc304a64c69900d4'], ['acf6360af44e7749e9ff']], m: '54d04540d2c4202a225d' },
  en: { i: [['22223464c8ff1148bdca'], ['2390b38956843cf8e604'], ['117088ac53faa9c6c9b1'], ['15f62c9c1fc5d1789b7a'], ['d5254d35daaea637ee89']], m: '720bfbc32c317e89ae42' },
};
const INDICES = {
  fr: ["Chez les gens qui vivent seuls avec des cartons, ils s'usent.", "Selon Vance, ce n'est que ça, et il y en a beaucoup.", 'Rouge, il barre la première chemise.', "Le surnom que Cole donne au dossier qui n'a rien à faire là.", "On la confie à Cole, et il trouve le moyen d'y agrafer sa cravate."],
  en: ['Herrera had none.', 'What Cole calls the file that does not belong there.', 'Cole manages to staple his own.', 'Others tell its beads; Cole goes down a list line by line.', 'Vance moves like one, and it walks.'],
};
const ENIGME = { fr: "Un bon limier la suit. Une fausse peut l'égarer.", en: 'A good bloodhound follows it until it goes cold.' };

const norm = s => String(s == null ? '' : s).slice(0, 60).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^[^a-z0-9]*[a-z]{1,2}['’]/, '').replace(/[^a-z0-9]/g, '');
const empreinte = (l, mot) => crypto.createHash('sha256').update(`${SEL}:${l}:${mot}`).digest('hex').slice(0, 20);

module.exports = function createChasse(ctx) {
  const { now } = ctx;
  const T0 = Date.parse(JOUR + 'T08:00:00+01:00'), T1 = Date.parse(JOUR + 'T00:00:00+01:00') + 86_400_000;
  let st = { j: {} };
  const save = () => ctx.save('evt_chasse', () => st);
  const phase = () => { const t = now(); return t < T0 ? 'avant' : t < T1 ? 'live' : 'fini'; };
  const L = l => (l === 'en' ? 'en' : 'fr');
  // Les mots en clair, retrouves dans le texte : servent au coup de pouce et a montrer la reponse apres coup.
  const clair = {};
  function mots(l) {
    if (clair[l]) return clair[l];
    const t = ctx.chapitre(LIVRE, CHAPITRE, l) || '', vus = new Map();
    for (const w of t.split(/\s+/)) { const n = norm(w); if (n && !vus.has(n)) vus.set(n, empreinte(l, n)); }
    const r = H[l].i.map(liste => { for (const [n, h] of vus) if (liste.includes(h)) return n; return null; });
    if (r.some(x => !x)) ctx.logError('chasse', new Error(`indice introuvable dans le chapitre (${l})`));
    return (clair[l] = r);
  }
  const joueur = (pid, cree) => st.j[pid] || (cree ? (st.j[pid] = { fini: null, l: 0 }) : null);
  const prog = (j, l, cree) => (j && j[l]) || (cree ? (j[l] = { m: [], x: 0 }) : { m: [], x: 0 });
  const lettres = p => p.m.map(w => norm(w)[0].toUpperCase());
  function vue(pid, lang) {
    const l = L(lang), ph = phase(), out = { phase: ph, debut: T0, fin: T1, libs: LIBS, livre: LIVRE, chapitre: CHAPITRE, cadeau: CADEAU, lang: l };
    if (ph === 'avant') return out;
    const j = pid ? joueur(pid) : null, p = prog(j, l), k = p.m.length;
    Object.assign(out, { k, mots: p.m, lettres: lettres(p), indice: k < 5 ? INDICES[l][k] : null, enigme: k >= 5 ? ENIGME[l] : null, x: p.x, aide: k < 5 && p.x >= COUP_DE_POUCE ? (mots(l)[k] || '?')[0].toUpperCase() : null, fini: j ? j.fini : null });
    if (ph === 'fini') { const m = mots(l); out.rep = m.map((w, i) => [INDICES[l][i], w]); out.gagnants = Object.values(st.j).filter(x => x.fini).length; }
    return out;
  }
  function touche(pid, { mot, lang } = {}) {
    if (phase() !== 'live') return { err: 'ferme' };
    if (!ctx.nomme(pid)) return { err: 'pseudo' };
    const l = L(lang), j = joueur(pid, true), p = prog(j, l, true), n = norm(mot);
    if (j.fini || p.m.length >= 5 || !n) return { err: 'fini' };
    const ok = H[l].i[p.m.length].includes(empreinte(l, n));
    if (ok) { p.m.push(n); p.x = 0; } else p.x++;
    save();
    return { ok: true, bon: ok, lettre: ok ? n[0].toUpperCase() : null, state: { chasse: vue(pid, l) } };
  }
  function verifie(pid, { mot, lang } = {}) {
    if (phase() !== 'live') return { err: 'ferme' };
    if (!ctx.nomme(pid)) return { err: 'pseudo' };
    const l = L(lang), j = joueur(pid), p = prog(j, l), n = norm(mot);
    if (!j || j.fini || p.m.length < 5) return { err: 'fini' };
    if (empreinte(l, n) !== H[l].m) return { ok: true, bon: false, state: { chasse: vue(pid, l) } };
    const neuf = ctx.offreChapitre(pid, LIVRE, CADEAU), libs = neuf ? LIBS : LIBS_DEJA;
    j.fini = { mot: n.toUpperCase(), lang: l, deja: !neuf, libs }; j.l = libs; save(); ctx.credit(pid, libs);
    ctx.alerte('Chasse au tresor', `${ctx.nomme(pid)} a trouve le mot secret.`);
    return { ok: true, bon: true, libs, state: { chasse: vue(pid, l) } };
  }
  const load = v => { if (v && v.j) st = v; };
  const reset = () => { st = { j: {} }; save(); };
  const stats = () => { const l = Object.values(st.j); return { phase: phase(), joueurs: l.length, trouve: l.filter(j => j.fini).length, libs: l.reduce((s, j) => s + (j.l || 0), 0) }; };
  return { vue, touche, verifie, phase, load, reset, stats, mots, _j: joueur };
};
Object.assign(module.exports, { norm, empreinte, H });
