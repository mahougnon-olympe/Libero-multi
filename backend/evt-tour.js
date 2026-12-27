// ── La tour du robot (samedi 9 et dimanche 10 janvier 2027) ─────────────────────────
// Une victoire fait monter d'un etage, une defaite coute une vie, un nul fait rejouer. 3 vies, une montee par jour,
// reprise possible a tout moment. Etages 1-2 Facile, 3-5 Moyen, 6-8 Difficile, 9 et plus Extreme.
// Les parties sont de vraies parties contre le robot (salles de server.js) : ce module ne fait qu'autoriser et compter.
const JOURS = ['2027-01-09', '2027-01-10'];
const JEUX = ['connect4', 'checkers', 'chess'];
const VIES = 3, PAR_ETAGE = 10, MI = 6, MI_LIBS = 50, HAUT = 10, HAUT_LIBS = 200, TITRE = 'title-briseur';
const COUPURES = 2; // coupures de connexion sans perte de vie, par montee
const niveau = e => (e < 3 ? 'easy' : e < 6 ? 'medium' : e < 9 ? 'hard' : 'extreme');

module.exports = function createTour(ctx) {
  const { now } = ctx;
  const T0 = Date.parse(JOURS[0] + 'T00:00:00+01:00'), T1 = Date.parse(JOURS[JOURS.length - 1] + 'T00:00:00+01:00') + 86_400_000;
  let st = { j: {} };
  const save = () => ctx.save('evt_tour', () => st);
  const phase = () => { const t = now(); return t < T0 ? 'avant' : t < T1 ? 'live' : 'fini'; };
  const jour = () => new Date(now() + 3_600_000).toISOString().slice(0, 10);
  const neuve = () => ({ et: 1, v: VIES, der: '', fin: 0, jour: jour(), cp: 0, ec: null });
  const joueur = (pid, cree) => st.j[pid] || (cree ? (st.j[pid] = { best: 0, at: 0, l: 0, n: 0, m: null, res: null, seq: 0 }) : null);
  // Montee utilisable maintenant : celle en cours, ou une nouvelle si celle d'aujourd'hui n'a pas encore servi.
  const peut = j => phase() === 'live' && (!j || !j.m || !j.m.fin || j.m.jour !== jour());

  // Le classement est refait au plus une fois par seconde, et seulement s'il a change.
  let cl = null, clAt = 0;
  function classement() {
    if (cl && now() - clAt < 1000) return cl;
    cl = Object.entries(st.j).filter(([, j]) => j.best > 0).sort((a, b) => b[1].best - a[1].best || a[1].at - b[1].at).map(([pid, j]) => ({ pid, et: j.best })); clAt = now();
    return cl;
  }
  function vue(pid) {
    const j = pid ? joueur(pid) : null, live = phase() === 'live';
    let m = j && j.m; if (live && (!m || (m.fin && m.jour !== jour()))) m = { et: 1, v: VIES, der: '', fin: 0, neuve: 1 };
    const c = classement(), moi = c.findIndex(x => x.pid === pid);
    return {
      phase: phase(), debut: T0, fin: T1, vies: VIES, best: j ? j.best : 0, peut: peut(j), res: j ? j.res : null,
      m: m ? { et: m.et, v: m.v, der: m.der, fin: !!m.fin, neuve: !!m.neuve, ec: m.ec ? m.ec.g : null, coupures: Math.max(0, COUPURES - (m.cp || 0)) } : null,
      cl: c.slice(0, 8).map(x => ({ n: ctx.nomme(x.pid) || '?', et: x.et, moi: x.pid === pid || undefined })), rang: moi >= 0 ? moi + 1 : null, total: c.length,
    };
  }
  // Le joueur veut defier le robot. Renvoie { ok, diff, et } ou { ok:false, err }.
  function commence(pid, jeu, code) {
    if (phase() !== 'live') return { ok: false, err: 'ferme' };
    if (!ctx.nomme(pid)) return { ok: false, err: 'pseudo' };
    if (!JEUX.includes(jeu)) return { ok: false, err: 'jeu' };
    const j = joueur(pid, true);
    if (j.m && j.m.ec) coupe(pid, j.m.ec.code); // une autre partie etait ouverte ailleurs : elle compte comme une coupure
    if (!peut(j)) return { ok: false, err: 'demain' };
    if (!j.m || j.m.fin) { j.m = neuve(); j.n++; }
    if (j.m.der === jeu) return { ok: false, err: 'meme' };
    j.m.ec = { code, g: jeu, at: now() }; save();
    return { ok: true, diff: niveau(j.m.et), et: j.m.et };
  }
  // Fin d'une partie de la tour : 'g' gagnee, 'n' nulle, 'p' perdue.
  function fin(pid, code, r) {
    const j = joueur(pid), m = j && j.m; if (!m || !m.ec || m.ec.code !== code) return null;
    const res = { k: ++j.seq, r, et: m.et, jeu: m.ec.g, libs: 0, v: m.v }; m.ec = null;
    if (r === 'g') {
      if (m.et > j.best) { // chaque etage n'est paye qu'une fois sur le week-end
        res.libs = PAR_ETAGE + (m.et === MI ? MI_LIBS : 0) + (m.et === HAUT ? HAUT_LIBS : 0);
        j.best = m.et; j.at = now(); j.l += res.libs; ctx.credit(pid, res.libs); cl = null;
        if (m.et === HAUT) { res.titre = 1; ctx.grant(pid, [TITRE]); ctx.alerte('Tour du robot', `${ctx.nomme(pid)} a battu l'etage 10.`); }
      }
      m.der = res.jeu; m.et++;
    } else if (r === 'p') { m.v--; res.v = m.v; if (m.v <= 0) { m.fin = 1; res.fin = 1; } }
    j.res = res; save();
    ctx.emitTo(pid, 'evt-event', { type: 'tour', ...res, state: { tour: vue(pid) } });
    return res;
  }
  // Le joueur quitte la partie de lui-meme : sans avoir joue, rien ; sinon c'est une defaite.
  function quitte(pid, code, coups) {
    const j = joueur(pid), m = j && j.m; if (!m || !m.ec || m.ec.code !== code) return;
    if (coups > 0) return void fin(pid, code, 'p');
    m.ec = null; save(); ctx.emitTo(pid, 'evt-state', { tour: vue(pid) });
  }
  // Coupure de connexion : les deux premieres ne coutent rien, on rejoue l'etage.
  function coupe(pid, code) {
    const j = joueur(pid), m = j && j.m; if (!m || !m.ec || m.ec.code !== code) return;
    m.cp = (m.cp || 0) + 1;
    if (m.cp > COUPURES) return void fin(pid, code, 'p');
    m.ec = null; j.res = { k: ++j.seq, r: 'c', et: m.et, v: m.v, libs: 0, reste: COUPURES - m.cp }; save();
    ctx.emitTo(pid, 'evt-state', { tour: vue(pid) });
  }
  // Au redemarrage du serveur, les salles n'existent plus : la partie ouverte est annulee sans perdre de vie.
  const load = v => { if (v && v.j) { st = v; for (const j of Object.values(st.j)) if (j.m) j.m.ec = null; } };
  const reset = () => { st = { j: {} }; cl = null; save(); };
  const stats = () => { const l = Object.values(st.j); return { phase: phase(), joueurs: l.length, montees: l.reduce((s, j) => s + j.n, 0), meilleur: l.reduce((s, j) => Math.max(s, j.best), 0), briseurs: l.filter(j => j.best >= HAUT).length, libs: l.reduce((s, j) => s + j.l, 0) }; };
  return { vue, commence, fin, quitte, coupe, phase, load, reset, stats, _j: joueur };
};
module.exports.niveau = niveau;
