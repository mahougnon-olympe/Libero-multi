/* Objectif commun (5 et 6 dec. 2026) : tout le site joue pour le meme compteur, un baton a la craie par victoire.
   Panneau en haut de l'ecran Evenements (#goal-box) + bandeau d'accueil (#goal-home). Le serveur compte et paie
   (goal-state / goal-tick / goal-event). Survit au F5 : l'etat est redemande a la connexion ; ce qui a deja ete vu
   (batons, tampons) est garde dans localStorage, seul le nouveau s'anime. */
(function () {
  'use strict';
  if (typeof socket === 'undefined') return;
  const SEEN = 'libero_goal_seen';
  const TX = {
    fr: {
      eyebrow: 'Week-end du 5 et 6 décembre', title: 'Objectif commun', hand: 'Tout Libero joue pour le même compteur',
      wins: g => `victoires sur ${g}`, legend: '1 bâton = 1 victoire',
      cdBefore: x => `Début dans ${x}`, cdLive: x => `Fin dans ${x}`, cdEnd: 'Terminé', d: 'j', h: 'h', m: 'min',
      bBefore: 'Le compteur démarre samedi à 00 h 00', bLive: 'Chaque victoire ajoute un bâton', bTier: (i, l) => `Palier ${i} atteint : +${l} Libs`, bTierNot: (i, l, m) => `Palier ${i} atteint : ${l} Libs dès ${m} victoires`,
      bWon: 'Objectif atteint, bravo à tous !', bOver: (n, t) => `Terminé : ${n} palier${n > 1 ? 's' : ''} sur ${t}`,
      mine: 'Ta part', joined: 'Tu participes', notyet: 'Pas encore inscrit',
      need: n => `Encore ${n} victoire${n > 1 ? 's' : ''} pour toucher la récompense.`, counted: (n, c) => `${n} sur ${c} victoires comptées.`, capped: c => `Tu as atteint le maximum de ${c}. Merci.`,
      got: n => `Tu as gagné ${n} Libs`, next: (l, g) => `Prochain palier : +${l} Libs à ${g}`, nothing: 'Tu n\'as pas encore de récompense',
      play: 'Jouer pour l\'équipe', rulesT: 'Les règles',
      rules: s => [`Chaque victoire compte pour un : jeux classiques, Uno, Ludo, Undercover et quiz à plusieurs.`, `Contre le robot, seulement en moyen ou difficile. Uno, Undercover et quiz : deux joueurs au moins.`, `${s.cap} victoires comptées au plus par joueur.`, `${s.min} victoires au moins pour être payé. Les paliers déjà atteints te sont versés dès ta ${s.min}e victoire.`],
      feed: 'En direct', top: 'Meilleurs renforts', you: 'Toi', empty: 'Les victoires s\'afficheront ici.',
      won: (n, g) => `${n} gagne ${g}`, games: { connect4: 'au Puissance 4', tictactoe: 'au Morpion', chess: 'aux échecs', checkers: 'aux dames', ludo: 'au Ludo', uno: 'au Uno', undercover: 'à Undercover', trivia: 'au quiz', flags: 'aux drapeaux', mix: 'au quiz mixte' },
      plus: 'Objectif commun : +1', plusSub: (c, g) => `${c} sur ${g}`, reward: n => `Objectif commun : +${n} Libs`,
      homeBefore: 'Samedi : tout Libero vise le même objectif.', homeLive: (c, g) => `Objectif commun : ${c} sur ${g}. Viens ajouter ta victoire.`, homeWon: 'Objectif commun atteint. Merci à tous.', homeOver: c => `L'objectif commun est terminé à ${c} victoires.`, see: 'Voir',
    },
    en: {
      eyebrow: 'Weekend of 5 and 6 December', title: 'Common goal', hand: 'All of Libero plays for one counter',
      wins: g => `wins out of ${g}`, legend: '1 stroke = 1 win',
      cdBefore: x => `Starts in ${x}`, cdLive: x => `Ends in ${x}`, cdEnd: 'Over', d: 'd', h: 'h', m: 'min',
      bBefore: 'The counter starts Saturday at 00:00', bLive: 'Every win adds a stroke', bTier: (i, l) => `Tier ${i} reached: +${l} Libs`, bTierNot: (i, l, m) => `Tier ${i} reached: ${l} Libs from ${m} wins`,
      bWon: 'Goal reached, well done all!', bOver: (n, t) => `Over: ${n} of ${t} tiers`,
      mine: 'Your share', joined: 'You are in', notyet: 'Not in yet',
      need: n => `${n} more win${n > 1 ? 's' : ''} to earn the reward.`, counted: (n, c) => `${n} of ${c} wins counted.`, capped: c => `You reached the cap of ${c}. Thank you.`,
      got: n => `You earned ${n} Libs`, next: (l, g) => `Next tier: +${l} Libs at ${g}`, nothing: 'No reward yet',
      play: 'Play for the team', rulesT: 'The rules',
      rules: s => [`Every win counts as one: classic games, Uno, Ludo, Undercover and multiplayer quizzes.`, `Against the bot, medium or hard only. Uno, Undercover and quizzes: at least two players.`, `At most ${s.cap} wins counted per player.`, `At least ${s.min} wins to be paid. Tiers already reached are paid with your win number ${s.min}.`],
      feed: 'Live', top: 'Top helpers', you: 'You', empty: 'Wins will show up here.',
      won: (n, g) => `${n} wins ${g}`, games: { connect4: 'at Connect 4', tictactoe: 'at Tic Tac Toe', chess: 'at chess', checkers: 'at checkers', ludo: 'at Ludo', uno: 'at Uno', undercover: 'at Undercover', trivia: 'the quiz', flags: 'the flag quiz', mix: 'the mixed quiz' },
      plus: 'Common goal: +1', plusSub: (c, g) => `${c} of ${g}`, reward: n => `Common goal: +${n} Libs`,
      homeBefore: 'Saturday: all of Libero aims for one goal.', homeLive: (c, g) => `Common goal: ${c} of ${g}. Add your win.`, homeWon: 'Common goal reached. Thank you all.', homeOver: c => `The common goal ended at ${c} wins.`, see: 'See',
    },
  };
  const lang = () => (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'fr';
  const L = () => TX[lang()];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  let S = null, balance = null, builtLang = '', drawn = 0, from = 0, drawAt = 0, popTier = 0, raf = 0, topT = null;
  const seen = () => { try { return JSON.parse(localStorage.getItem(SEEN)) || {}; } catch { return {}; } };
  const see = o => { try { localStorage.setItem(SEEN, JSON.stringify(Object.assign(seen(), o))); } catch {} };

  const serverNow = () => S.now + Date.now() - S.t0;
  const goal = () => S.tiers[S.tiers.length - 1];
  // On montre le panneau six jours avant (annonce), pendant, et 36 h apres (recapitulatif).
  function shown() {
    if (!S) return false;
    const t = serverNow();
    return S.phase === 'live' || (S.phase === 'before' && S.start - t < 6 * 86400000) || (S.phase === 'ended' && t - S.end < 36 * 3600000);
  }
  const onScreen = () => !!$('screen-events')?.classList.contains('active');

  function build() {
    const box = $('goal-box'), x = L(); builtLang = lang();
    box.innerHTML = `
      <div class="cg-top"><div class="cg-top-l"><div class="cg-eye">${x.eyebrow}</div><h2 class="cg-title">${x.title}</h2><span class="cg-hand">${x.hand}</span></div>
        <div class="cg-pills"><span class="cg-pill cg-cd" id="cg-cd" role="timer"></span><span class="cg-pill" id="cg-wallet-pill"><span id="cg-wallet"></span> Libs</span></div></div>
      <div class="cg-grid">
        <div class="cg-col"><section class="cg-board">
          <div class="cg-count"><b id="cg-count">0</b><span id="cg-countl"></span></div>
          <div class="cg-ruler" id="cg-ruler"></div>
          <canvas class="cg-tally" id="cg-tally" role="img"></canvas>
          <div class="cg-legend">${x.legend}</div>
          <div class="cg-banner" id="cg-banner" aria-live="polite"></div>
        </section></div>
        <div class="cg-col">
          <section class="cg-card"><h3>${x.mine}</h3>
            <div class="cg-mine"><b id="cg-mine">0</b><span class="cg-badge" id="cg-badge"></span></div>
            <div class="cg-meter"><i id="cg-meter"></i></div>
            <p class="cg-note" id="cg-minen"></p><p class="cg-reward" id="cg-reward"></p>
            <button type="button" class="cg-btn" id="cg-play">${x.play}</button>
            <details class="cg-rules"><summary>${x.rulesT}</summary><ul id="cg-rules"></ul></details>
          </section>
          <section class="cg-card"><h3>${x.feed}</h3><ul class="cg-list" id="cg-feed" aria-live="polite"></ul></section>
        </div>
        <div class="cg-col cg-extra"><section class="cg-card"><h3>${x.top}</h3><ul class="cg-list" id="cg-top"></ul></section></div>
      </div>`;
    box.querySelector('#cg-play').addEventListener('click', () => showScreen('home'));
    const d = box.querySelector('.cg-rules');
    try { d.open = sessionStorage.getItem('libero_goal_rules') === '1'; } catch {}
    d.addEventListener('toggle', () => { try { sessionStorage.setItem('libero_goal_rules', d.open ? '1' : '0'); } catch {} });
  }

  function leftTxt(ms) {
    const x = L(), m = Math.max(0, Math.floor(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
    return d > 0 ? `${d} ${x.d} ${h} ${x.h}` : `${h} ${x.h} ${m % 60} ${x.m}`;
  }
  function paintClock() {
    const el = $('cg-cd'); if (!el || !S) return; const x = L(), t = serverNow();
    el.textContent = S.phase === 'before' ? x.cdBefore(leftTxt(S.start - t)) : S.phase === 'live' ? x.cdLive(leftTxt(S.end - t)) : x.cdEnd;
  }
  function banner() {
    const x = L(), n = S.reached;
    if (S.phase === 'before') return x.bBefore;
    if (S.total >= goal()) return x.bWon;
    if (S.phase === 'ended') return x.bOver(n, S.tiers.length);
    return popTier ? ((S.mine && S.mine.n >= S.min) ? x.bTier(popTier, S.libs[popTier - 1]) : x.bTierNot(popTier, S.libs[popTier - 1], S.min)) : x.bLive;
  }

  // ── Les batons : quatre debout, le cinquieme les barre ──
  function draw(now) {
    raf = 0;
    const cv = $('cg-tally'); if (!cv || !S) return;
    const w = cv.clientWidth; if (!w) return;
    const low = matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    const total = goal(), groups = Math.ceil(total / 5), gw = w < 330 ? 22 : w < 520 ? 24 : 28, per = Math.max(5, Math.floor(w / gw)), rows = Math.ceil(groups / per);
    const gh = low ? 15 : 22, h = rows * gh + 4, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const k = calm() ? 1 : Math.min(1, Math.max(0, (now - drawAt) / 900)), upTo = from + (drawn - from) * k, x0 = (w - per * gw) / 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < total; i++) {
      const g = Math.floor(i / 5), j = i % 5, gx = x0 + (g % per) * gw + 3, gy = Math.floor(g / per) * gh + 3, bh = gh - 7, step = (gw - 8) / 3, jit = ((i * 37) % 5 - 2) * .35;
      const ax = j < 4 ? gx + j * step + jit : gx - 2, ay = j < 4 ? gy : gy + bh - 2, bx = j < 4 ? gx + j * step - jit : gx + 3 * step + 2, by = j < 4 ? gy + bh : gy + 2;
      ctx.globalAlpha = .13; ctx.strokeStyle = '#eef1ea'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      const part = Math.max(0, Math.min(1, upTo - i));
      if (part > 0) { ctx.globalAlpha = 1; ctx.strokeStyle = i >= from && k < 1 ? '#ffe169' : '#eef1ea'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * part, ay + (by - ay) * part); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    if (k < 1) raf = requestAnimationFrame(draw);
  }
  const redraw = () => { if (!raf) raf = requestAnimationFrame(draw); };

  function render() {
    const box = $('goal-box'); if (!box) return;
    if (!shown()) { box.hidden = true; home(); return; }
    box.hidden = false;
    if (builtLang !== lang() || !$('cg-count')) build();
    const x = L(), g = goal(), vis = onScreen(), mem = seen(), same = mem.start === S.start;
    const seenTotal = same ? Math.min(mem.total || 0, S.total) : 0, seenTiers = same ? mem.tiers || 0 : 0;
    // Ce qui n'a pas encore ete vu s'anime, mais seulement quand l'ecran est visible.
    const newTier = vis && S.reached > seenTiers ? S.reached : 0;
    if (newTier) popTier = newTier;
    const target = Math.min(S.total, g);
    if (vis) { if (target !== drawn || seenTotal < target) { from = seenTotal < target ? Math.max(seenTotal, target - 60) : target; drawn = target; drawAt = performance.now(); } }
    else { from = drawn = Math.min(seenTotal, g); }
    const count = $('cg-count');
    if (vis && count.textContent !== String(S.total)) { count.classList.remove('bump'); void count.offsetWidth; count.classList.add('bump'); }
    count.textContent = S.total; $('cg-countl').textContent = x.wins(g);
    const oldFill = $('cg-fill') ? $('cg-fill').style.width : (seenTotal / g * 100) + '%';
    $('cg-ruler').innerHTML = `<div class="cg-track"><i id="cg-fill" style="width:${oldFill}"></i></div>` + S.tiers.map((v, i) =>
      `<div class="cg-tier${S.total >= v ? ' done' : ''}${newTier && i >= seenTiers && i < newTier ? ' fresh' : ''}" style="left:${v / g * 100}%"><span class="st">+${S.libs[i]}</span><span class="num">${v}</span></div>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => { const f = $('cg-fill'); if (f) f.style.width = Math.min(100, S.total / g * 100) + '%'; }));
    const bn = $('cg-banner'); bn.textContent = banner();
    $('cg-tally').setAttribute('aria-label', `${S.total} ${x.wins(g)}`);

    const n = (S.mine && S.mine.n) || 0, libsWon = (S.mine && S.mine.libs) || 0, b = $('cg-badge');
    $('cg-mine').textContent = n;
    b.textContent = n >= S.min ? x.joined : x.notyet; b.className = 'cg-badge' + (n >= S.min ? ' ok' : '');
    $('cg-meter').style.width = Math.min(100, n / S.cap * 100) + '%';
    $('cg-minen').textContent = n >= S.cap ? x.capped(S.cap) : n < S.min ? x.need(S.min - n) : x.counted(n, S.cap);
    $('cg-reward').textContent = libsWon ? x.got(libsWon) : (S.phase !== 'ended' && S.reached < S.tiers.length ? x.next(S.libs[S.reached], S.tiers[S.reached]) : x.nothing);
    $('cg-play').disabled = S.phase !== 'live';
    $('cg-rules').innerHTML = x.rules(S).map(r => `<li>${esc(r)}</li>`).join('');
    $('cg-feed').innerHTML = (S.feed || []).length ? S.feed.map((f, i) => `<li class="${vis && i === 0 && f.n > seenTotal ? 'new' : ''}"><span>${esc(x.won(f.name, x.games[f.game] || ''))}</span><b>+1</b></li>`).join('') : `<li><span>${x.empty}</span></li>`;
    $('cg-top').innerHTML = (S.top || []).length ? S.top.map((p, i) => `<li class="${p.me ? 'me' : ''}"><span>${i < 5 ? (i + 1) + '. ' : ''}${esc(p.me ? x.you : p.name)}</span><b>${p.n}</b></li>`).join('') : `<li><span>${x.empty}</span></li>`;
    const wallet = balance != null ? balance : (typeof libsBalance === 'number' ? libsBalance : null);
    $('cg-wallet-pill').hidden = wallet == null; if (wallet != null) $('cg-wallet').textContent = wallet;
    paintClock(); redraw(); home();
    if (vis) {
      see({ start: S.start, total: target, tiers: S.reached });
      if (newTier) { bn.classList.remove('pop'); void bn.offsetWidth; bn.classList.add('pop'); setTimeout(() => { dust(newTier === S.tiers.length ? 160 : 80); if (libsWon) coins(); }, 500); }
    }
  }
  function home() {
    const el = $('goal-home'); if (!el) return;
    if (!shown()) { el.hidden = true; return; }
    const x = L(), g = goal(); el.hidden = false;
    const txt = S.phase === 'before' ? x.homeBefore : S.total >= g ? x.homeWon : S.phase === 'ended' ? x.homeOver(S.total) : x.homeLive(S.total, g);
    el.innerHTML = `<span class="hk-home-t">${esc(txt)}</span><button type="button" class="hk-home-go">${esc(x.see)}</button>`;
    el.querySelector('.hk-home-go').addEventListener('click', () => showScreen('events'));
  }

  // ── Poussiere de craie et pieces ──
  function dust(n) {
    const box = $('goal-box'), at = $('cg-count'); if (calm() || !box || !at || box.hidden) return;
    const bb = box.getBoundingClientRect(), r = at.getBoundingClientRect(), cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = 'cg-dust'; cv.width = bb.width * dpr; cv.height = bb.height * dpr; box.appendChild(cv);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const ox = r.left - bb.left + r.width / 2, oy = r.top - bb.top + r.height / 2, cols = ['#ffe169', '#8fe3a8', '#ff8e8e', '#9db8ff'];
    const P = Array.from({ length: n }, () => { const a = Math.random() * 6.283, sp = 2 + Math.random() * 8; return { x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, s: 3 + Math.random() * 4, c: cols[(Math.random() * cols.length) | 0], life: 1, r: Math.random() * 6 }; });
    (function f() {
      ctx.clearRect(0, 0, bb.width, bb.height); let alive = false;
      for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .22; p.vx *= .985; p.life -= .012; p.r += .15; if (p.life <= 0) continue; alive = true;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6); ctx.restore(); }
      if (alive) requestAnimationFrame(f); else cv.remove();
    })();
  }
  function coins() {
    const a = $('cg-banner'), b = $('cg-wallet-pill'); if (calm() || !a || !b || b.hidden) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), sx = A.left + A.width / 2, sy = A.top + A.height / 2, ex = B.left + B.width / 2, ey = B.top + B.height / 2;
    for (let i = 0; i < 8; i++) {
      const c = document.createElement('span'); c.className = 'cg-coin'; document.body.appendChild(c);
      c.animate([{ transform: `translate(${sx}px,${sy}px) scale(.7)`, opacity: 0 }, { transform: `translate(${(sx + ex) / 2 + Math.random() * 60 - 30}px,${Math.min(sy, ey) - 50}px) scale(1.15)`, opacity: 1, offset: .45 }, { transform: `translate(${ex}px,${ey}px) scale(.6)`, opacity: .9 }], { duration: 650 + i * 60, delay: i * 55, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }).onfinish = () => c.remove();
    }
  }
  const toast = (a, b) => { if (typeof _bingoToast === 'function') _bingoToast(a, b || ''); };

  function setState(v) { if (!v || !v.tiers) return; v.t0 = Date.now(); S = v; render(); }
  socket.on('goal-state', setState);
  socket.on('goal-changed', () => socket.emit('goal-get', { playerId: getPlayerId() }));
  // Les victoires des autres : le compteur avance en direct.
  socket.on('goal-tick', d => {
    if (!S || !d) return;
    S.total = d.total; S.reached = d.reached; S.feed = d.feed; S.phase = d.phase;
    render();
    // Le classement des renforts suit, si on regarde le panneau (au plus une demande toutes les 3 s).
    if (onScreen() && !topT) topT = setTimeout(() => { topT = null; ask(); }, 3000);
  });
  socket.on('goal-event', ev => {
    if (!ev) return; const before = S ? (S.mine && S.mine.n) || 0 : 0;
    if (ev.state) setState(ev.state);
    const x = L();
    if (ev.libs > 0) { toast(x.reward(ev.libs)); try { window._notify?.add?.({ type: 'event', icon: '🎯', text: x.reward(ev.libs) }); } catch {} if (onScreen()) setTimeout(coins, 600); }
    else if (ev.type === 'win' && S && S.mine.n > before) toast(x.plus, x.plusSub(S.total, goal()));
  });
  socket.on('libs-update', d => { if (d && typeof d.balance === 'number') { balance = d.balance; const p = $('cg-wallet-pill'), w = $('cg-wallet'); if (p && w) { p.hidden = false; w.textContent = balance; } } });
  const ask = () => { try { socket.emit('goal-get', { playerId: getPlayerId() }); } catch {} };
  socket.on('connect', ask);
  if (socket.connected) ask();
  setInterval(() => { if (S) { paintClock(); } }, 30000);
  // A l'arrivee sur l'ecran Evenements (clic, retour ou F5) : on redemande l'etat et le nouveau s'anime.
  const ecran = $('screen-events');
  if (ecran) {
    let was = onScreen();
    new MutationObserver(() => { const is = onScreen(); if (is && !was) { popTier = 0; ask(); requestAnimationFrame(render); } was = is; }).observe(ecran, { attributes: true, attributeFilter: ['class'] });
  }
  if (window.ResizeObserver && $('goal-box')) new ResizeObserver(redraw).observe($('goal-box'));
  window._goalApply = () => { if (S) render(); };
})();
