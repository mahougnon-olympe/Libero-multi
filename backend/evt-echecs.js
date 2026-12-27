// ── Le probleme du dimanche (dimanche 24 janvier 2027, 8 h a minuit) ───────────────
// Echauffement : mat en 1, trois essais, 50 Libs. Le probleme : mat en 2, une seule tentative, 300 Libs et le tampon
// « Stratege ». Le site joue la defense des Noirs. La solution ne part vers les joueurs qu'a partir du lundi.
const crypto = require('crypto');
const { Chess } = require('chess.js');
const moteur = require('./chess-engine');
const POOL = require('./evt-echecs-pool');
const JOUR = '2027-01-24';
const ESSAIS = 3, LIBS_UN = 50, LIBS_DEUX = 300;

const coupDe = m => ({ de: m.from, a: m.to, san: m.san });
const adv = c => (c === 'w' ? 'b' : 'w');
const caseRoi = (c, coul) => { for (const l of c.board()) for (const p of l) if (p && p.type === 'k' && p.color === coul) return p.square; return null; };
// Ce qu'il faut pour montrer un mat : la case du roi et les pieces qui lui font echec.
function finMat(c) { const roi = caseRoi(c, c.turn()); return { roi, att: c.attackers(roi, adv(c.turn())) }; }
// Defense la plus parlante : une prise d'abord, puis un coup du roi, sinon la premiere.
const choisitDef = l => l.find(m => m.captured) || l.find(m => m.piece === 'k') || l[0];

// La recherche passe par le moteur rapide du site (quelques millisecondes) ; chess.js ne sert qu'a ecrire les coups.
const va = (c, m) => c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: 'q' });
function solutionUn(fen) { const c = new Chess(fen), m = va(c, moteur.mats1(fen)[0]); return { ...coupDe(m), f: c.fen(), ...finMat(c) }; }
function solutionDeux(fen) {
  const c = new Chess(fen), cle = moteur.clesMat2(fen)[0]; if (!cle) return null;
  const m = va(c, cle), f1 = c.fen(), lignes = [];
  for (const rep of c.moves({ verbose: true })) {
    c.move(rep); const f2 = c.fen(), fin = va(c, moteur.mats1(f2)[0]);
    lignes.push({ rep: { ...coupDe(rep), prise: !!rep.captured, f: f2 }, mat: { ...coupDe(fin), f: c.fen(), ...finMat(c) } });
    c.undo(); c.undo();
  }
  // Trois variantes au plus, avec des mats differents.
  const vus = new Set(), choix = [];
  for (const l of lignes.sort((a, b) => b.rep.prise - a.rep.prise)) { const k = l.mat.de + l.mat.a; if (!vus.has(k)) { vus.add(k); choix.push(l); } }
  return { cle: { ...coupDe(m), f: f1 }, lignes: choix.slice(0, 3), total: lignes.length };
}

module.exports = function createEchecs(ctx) {
  const { now } = ctx;
  const T0 = Date.parse(JOUR + 'T08:00:00+01:00'), T1 = Date.parse(JOUR + 'T00:00:00+01:00') + 86_400_000, T2 = T1 + 14 * 86_400_000; // T2 : la solution reste affichee jusqu'a FIN_TOUT (evenements.js)
  let st = { un: null, deux: null, j: {} }, sol = null;
  const save = () => ctx.save('evt_echecs', () => st);
  const phase = () => { const t = now(); return t < T0 ? 'avant' : t < T1 ? 'live' : 'fini'; };
  // Les positions sont tirees au sort a l'ouverture, puis ne changent plus.
  function tire() {
    if (st.un && st.deux) return;
    st.un = POOL.un[crypto.randomInt(POOL.un.length)]; st.deux = POOL.deux[crypto.randomInt(POOL.deux.length)]; save();
  }
  const coups = fen => new Chess(fen).moves({ verbose: true }).map(m => m.from + m.to);
  const joueur = (pid, cree) => st.j[pid] || (cree ? (st.j[pid] = { e: ESSAIS, un: 0, et: 0, f: null, lm: null, deux: null, l: 0 }) : null);
  function vue(pid) {
    const ph = phase(), out = { phase: ph, debut: T0, fin: T1, essais: ESSAIS, libsUn: LIBS_UN, libsDeux: LIBS_DEUX };
    if (ph === 'avant') return out;
    tire();
    const j = pid ? joueur(pid) : null;
    const f = j && j.f ? j.f : st.deux, fini = !!(j && j.deux);
    out.un = { f: j && j.un ? solUn().f : st.un, m: ph === 'live' && !(j && (j.un || !j.e)) ? coups(st.un) : [], e: j ? j.e : ESSAIS, ok: !!(j && j.un) };
    out.deux = { f, m: ph === 'live' && !fini ? coups(f) : [], et: j ? j.et : 0, res: j ? j.deux : null, lm: j ? j.lm : null };
    if (ph === 'fini' && now() < T2) {
      if (!sol) sol = { un: { f0: st.un, ...solUn() }, deux: { f0: st.deux, ...solutionDeux(st.deux) } };
      out.sol = sol; const l = Object.values(st.j); out.bilan = { essai: l.filter(x => x.deux).length, trouve: l.filter(x => x.deux === 'ok').length };
    }
    return out;
  }
  let _un = null; const solUn = () => _un || (_un = solutionUn(st.un));

  // Un coup du joueur. Reponse : ce qui s'est passe, avec les positions a montrer, puis le nouvel etat.
  function joue(pid, { mode, de, a } = {}) {
    if (phase() !== 'live') return { err: 'ferme' };
    if (!ctx.nomme(pid)) return { err: 'pseudo' };
    tire();
    const j = joueur(pid, true), un = mode === 'un';
    if (un ? (j.un || !j.e) : j.deux) return { err: 'fini' };
    const c = new Chess(un ? st.un : (j.f || st.deux)); let m;
    try { m = c.move({ from: String(de), to: String(a), promotion: 'q' }); } catch { m = null; }
    if (!m) return { err: 'coup' };
    const r = { ...coupDe(m), f: c.fen(), libs: 0 };
    if (un) {
      if (c.isCheckmate()) { j.un = 1; r.r = 'mat'; Object.assign(r, finMat(c)); r.libs = LIBS_UN; }
      else { j.e--; r.r = 'rate'; r.roi = caseRoi(c, 'b'); }
    } else if (j.et) {
      j.lm = [m.from, m.to]; j.f = c.fen();
      if (c.isCheckmate()) { j.deux = 'ok'; r.r = 'mat'; Object.assign(r, finMat(c)); r.libs = LIBS_DEUX; ctx.alerte("Probleme d'echecs", `${ctx.nomme(pid)} a trouve le mat en 2.`); }
      else { j.deux = 'ko'; r.r = 'pasmat'; }
    } else {
      const ref = moteur.sansMat(c.fen()), rep = c.moves({ verbose: true }), def = ref === null ? null : choisitDef(ref.length ? rep.filter(x => ref.includes(x.from + x.to)) : rep);
      if (ref && !ref.length) { r.r = 'bon'; j.et = 1; } else { r.r = 'rate'; j.deux = 'ko'; }
      j.lm = [m.from, m.to];
      if (def) { c.move(def); r.rep = { ...coupDe(def), prise: !!def.captured, f: c.fen() }; j.lm = [def.from, def.to]; }
      j.f = c.fen();
    }
    if (r.libs) { j.l += r.libs; ctx.credit(pid, r.libs); }
    save();
    return { ok: true, ...r, state: { echecs: vue(pid) } };
  }
  const load = v => { if (v && v.j) { st = v; _un = sol = null; } };
  const reset = () => { st = { un: null, deux: null, j: {} }; _un = sol = null; save(); };
  const stats = () => { const l = Object.values(st.j); return { phase: phase(), joueurs: l.length, echauffement: l.filter(j => j.un).length, tentatives: l.filter(j => j.deux).length, resolus: l.filter(j => j.deux === 'ok').length, libs: l.reduce((s, j) => s + j.l, 0) }; };
  return { vue, joue, phase, load, reset, stats, _j: joueur, _st: () => st };
};
Object.assign(module.exports, { solutionUn, solutionDeux });
