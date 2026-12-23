// ── Objectif commun : tout le site joue pour le meme compteur ────────────────────
// Samedi 5 dec. 2026 00:00 au lundi 7 dec. 00:00 (heure du Benin).
// Chaque victoire ajoute un baton. Paliers : 100 (50 Libs), 250 (75 de plus), 500 (125 de plus).
// Regles : 30 victoires comptees au plus par joueur ; 3 au moins pour etre paye (un joueur qui les
// atteint plus tard recoit les paliers deja gagnes) ; contre le robot, seulement en moyen ou difficile ;
// Uno, Ludo sans niveau, Undercover et quiz : au moins deux vrais joueurs.
// Le serveur l'alimente avec `commonGoal.win(pid, { game, humans, diff })`.
const CFG = {
  edition: '2026-12-05',
  start: '2026-12-05T00:00:00+01:00',
  end: '2026-12-07T00:00:00+01:00',
  tiers: [100, 250, 500],
  libs: [50, 75, 125],
  cap: 30, min: 3,
};

module.exports = function createCommonGoal(ctx) {
  const { io } = ctx;
  const cfg = Object.assign({}, CFG);
  if (process.env.GOAL_START) cfg.start = process.env.GOAL_START;
  if (process.env.GOAL_END) cfg.end = process.env.GOAL_END;
  if (process.env.GOAL_TIERS) cfg.tiers = process.env.GOAL_TIERS.split(',').map(Number);
  const offset = Number(process.env.GOAL_NOW_OFFSET || 0);
  const now = () => Date.now() + offset;
  const T0 = () => Date.parse(cfg.start), T1 = () => Date.parse(cfg.end);
  const fresh = () => ({ edition: cfg.edition, total: 0, players: {}, feed: [], ann: {} });
  let st = fresh();
  let saveT = null;
  const saveNow = () => { clearTimeout(saveT); saveT = null; try { ctx.saveConfig('goal_state', st); } catch (_) {} };
  const save = () => { if (!saveT) saveT = setTimeout(saveNow, 1500); };
  const phase = () => { const t = now(); return t < T0() ? 'before' : t < T1() ? 'live' : 'ended'; };
  const reached = () => cfg.tiers.filter(t => st.total >= t).length;
  const entry = pid => (pid ? ctx.getEntry(pid) : null);
  const named = e => !!(e && e.name && e.name !== 'Anonyme');

  // Ce que tout le monde voit (aucun identifiant de joueur ne sort).
  function shared() {
    return { phase: phase(), total: st.total, reached: reached(), feed: st.feed.slice(0, 4).map(f => ({ name: f.name, game: f.game, n: f.n })) };
  }
  function view(pid) {
    const p = pid ? st.players[pid] : null;
    const top = Object.entries(st.players).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([id, q]) => ({ name: q.name, n: q.n, me: id === pid }));
    if (p && !top.some(t => t.me)) top.push({ name: p.name, n: p.n, me: true });
    return Object.assign(shared(), { now: now(), start: T0(), end: T1(), tiers: cfg.tiers, libs: cfg.libs, cap: cfg.cap, min: cfg.min,
      mine: { n: p ? p.n : 0, libs: p ? p.libs : 0 }, top });
  }

  // Verse a ce joueur les paliers atteints qu'il n'a pas encore touches.
  function pay(pid) {
    const p = st.players[pid]; if (!p || p.n < cfg.min) return 0;
    let total = 0;
    for (let i = p.paid, r = reached(); i < r; i++) { total += cfg.libs[i]; p.paid = i + 1; }
    if (total) { p.libs += total; ctx.credit(pid, total); }
    return total;
  }

  // Diffusion a tout le site, au plus une fois par seconde.
  let tickOut = null;
  const broadcast = () => { if (!tickOut) tickOut = setTimeout(() => { tickOut = null; io.emit('goal-tick', shared()); }, 1000); };

  function win(pid, info) {
    try {
      pid = ctx.safePlayerId(pid);
      if (!pid || phase() !== 'live' || !info) return;
      // Seul face au robot : il faut un niveau moyen ou difficile.
      if (!(info.humans >= 2) && !['medium', 'hard', 'extreme'].includes(info.diff)) return;
      const e = entry(pid); if (!named(e)) return;
      const p = st.players[pid] || (st.players[pid] = { n: 0, paid: 0, libs: 0, name: e.name });
      p.name = e.name;
      if (p.n >= cfg.cap) return;
      const before = reached();
      p.n++; st.total++;
      st.feed.unshift({ name: e.name, game: String(info.game || ''), n: st.total }); st.feed.length = Math.min(st.feed.length, 8);
      const after = reached(), gained = pay(pid);
      ctx.emitTo(pid, 'goal-event', { type: 'win', libs: gained, state: view(pid) });
      if (after > before) {
        for (const other of Object.keys(st.players)) {
          if (other === pid) continue;
          const got = pay(other);
          if (got) ctx.emitTo(other, 'goal-event', { type: 'tier', libs: got, state: view(other) });
        }
        announce('tier' + after, MSG.tier(after, cfg.tiers[after - 1], cfg.libs[after - 1]));
        if (ctx.adminAlert) { try { ctx.adminAlert('Objectif commun', `Palier ${after} atteint (${st.total} victoires).`); } catch (_) {} }
        saveNow();
      } else if (gained) saveNow(); else save();
      broadcast();
    } catch (err) { if (ctx.logError) ctx.logError('goal.win', err); }
  }

  // ── Annonces (jamais entre 22 h et 8 h) ──
  const MSG = {
    soon: [['Demain : Objectif commun', 'Tout Libero joue pour le même compteur. Jusqu\'à 250 Libs à la clé.'], ['Tomorrow: Common goal', 'All of Libero plays for one counter. Up to 250 Libs at stake.']],
    start: [['L\'Objectif commun commence !', 'Chaque victoire ajoute un bâton. Gagne 3 parties pour toucher les récompenses.'], ['The Common goal starts!', 'Every win adds a stroke. Win 3 games to earn the rewards.']],
    tier: (i, wins, libs) => [[`Palier ${i} atteint !`, `${wins} victoires : +${libs} Libs pour ceux qui ont au moins ${cfg.min} victoires.`], [`Tier ${i} reached!`, `${wins} wins: +${libs} Libs for players with at least ${cfg.min} wins.`]],
    last: left => [['Objectif commun : dernières heures', `Plus que ${left} victoires avant le prochain palier. Viens aider !`], ['Common goal: last hours', `Only ${left} wins to the next tier. Come and help!`]],
  };
  const quiet = () => { const h = ctx.beninHour ? ctx.beninHour() : 12; return h >= 22 || h < 8; };
  function announce(kind, msg) {
    if (st.ann[kind] || quiet()) return;
    try { ctx.pushAll(msg[0], msg[1]); } catch (_) {}
    st.ann[kind] = true; save();
  }
  let sig = null;
  function tick() {
    const ph = phase(), t = now(), h = ctx.beninHour ? ctx.beninHour() : 12;
    if (sig !== null && sig !== ph) io.emit('goal-changed'); sig = ph;
    if (ph === 'before' && T0() - t < 24 * 3600_000 && h >= 18) announce('soon', MSG.soon);
    if (ph !== 'live') return;
    announce('start', MSG.start);
    const r = reached();
    // Palier atteint la nuit : annonce au matin.
    if (r) announce('tier' + r, MSG.tier(r, cfg.tiers[r - 1], cfg.libs[r - 1]));
    if (t > T1() - 8 * 3600_000 && t < T1() - 2 * 3600_000 && r < cfg.tiers.length) announce('last', MSG.last(cfg.tiers[r] - st.total));
  }

  function attach(socket) {
    socket.on('goal-get', ({ playerId } = {}) => { const pid = ctx.safePlayerId(playerId); socket.emit('goal-state', view(pid)); });
  }
  function load(saved) { if (saved && typeof saved === 'object' && saved.edition === cfg.edition) st = Object.assign(fresh(), saved); }
  function start() { setInterval(tick, 20_000); setTimeout(tick, 5500); }
  function admin(action) {
    if (action === 'reset') { st = fresh(); saveNow(); io.emit('goal-changed'); return { ok: true }; }
    const ps = Object.values(st.players);
    return { ok: true, phase: phase(), total: st.total, reached: reached(), players: ps.length, eligible: ps.filter(p => p.n >= cfg.min).length,
      capped: ps.filter(p => p.n >= cfg.cap).length, libsPaid: ps.reduce((s, p) => s + p.libs, 0) };
  }
  return { attach, load, start, win, view, admin, phase, tick, _st: () => st };
};
