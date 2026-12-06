/* Snake : les trois modes (Parcours, Territoire, Arene) et le dessin des skins.
   Moteur pur : aucun acces au reste du site. app.js lui passe des « hooks » :
     skin()  -> id du skin equipe ou null      legacy(id) -> definition d'un ancien skin ou null
     lang()  -> 'fr' | 'en'                    dark()     -> true si ardoise
     size()  -> taille CSS du plateau (px)     hud(texte) -> ligne d'infos sous le score
     score(n)  eat()  sfx(nom)  end({title, sub, score})
   Voir GUIDE-PROJET.md (section Snake, modes). */
(function () {
  'use strict';
  const D4 = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
  const KEYS = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  const TX = {
    fr: { ouch: 'Aïe !', cut: 'Coupé !', done: 'Page coloriée !', last: 'Dernier crayon !', longest: 'Le plus long !', short: 'Trop court !', erased: 'gommé !', you: 'toi', me: 'Toi', blue: 'Bleu', green: 'Vert', size: 'Taille', score: 'Score', page: 'Page coloriée', goal: 'objectif', pts: n => `${n} point${n > 1 ? 's' : ''}`, pct: n => `${n} % de la page`, len: n => `Taille ${n}` },
    en: { ouch: 'Ouch!', cut: 'Cut!', done: 'Page colored!', last: 'Last pencil!', longest: 'Longest!', short: 'Too short!', erased: 'erased!', you: 'you', me: 'You', blue: 'Blue', green: 'Green', size: 'Size', score: 'Score', page: 'Page colored', goal: 'goal', pts: n => `${n} point${n > 1 ? 's' : ''}`, pct: n => `${n}% of the page`, len: n => `Size ${n}` }
  };
  let ACTIVE = null;
  document.addEventListener('keydown', e => {
    if (!ACTIVE) return;
    if (ACTIVE.state !== 'run') return;
    const m = KEYS[e.key]; if (!m) return;
    ACTIVE.onDir({ x: m[0], y: m[1] });
    if (e.key.startsWith('Arrow')) e.preventDefault();
  });
  let ts = null;
  document.addEventListener('touchstart', e => { if (ACTIVE) ts = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ACTIVE || !ts || ACTIVE.state !== 'run') return;
    const dx = e.changedTouches[0].clientX - ts.x, dy = e.changedTouches[0].clientY - ts.y; ts = null;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    ACTIVE.onDir(Math.abs(dx) > Math.abs(dy) ? { x: dx > 0 ? 1 : -1, y: 0 } : { x: 0, y: dy > 0 ? 1 : -1 });
  }, { passive: true });
  [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]].forEach(([n, x, y]) => {
    const b = document.getElementById('dpad-' + n);
    if (b) b.addEventListener('touchstart', e => { if (ACTIVE && ACTIVE.state === 'run') { e.preventDefault(); ACTIVE.onDir({ x, y }); } }, { passive: false });
  });

  /* ───────────── dessin : skins ───────────── */
  const same = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;
  const eyes = (g, x, y, a, r, dead) => {
    const c = Math.cos(a), s = Math.sin(a);
    for (const sg of [-1, 1]) {
      const ex = x + c * r * .35 - s * r * .42 * sg, ey = y + s * r * .35 + c * r * .42 * sg;
      if (dead) { const q = r * .17; g.strokeStyle = '#22252b'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - q, ey - q); g.lineTo(ex + q, ey + q); g.moveTo(ex + q, ey - q); g.lineTo(ex - q, ey + q); g.stroke(); }
      else { g.fillStyle = '#fff'; g.strokeStyle = '#22252b'; g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, r * .27, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#22252b'; g.beginPath(); g.arc(ex + c * r * .08, ey + s * r * .08, r * .12, 0, 7); g.fill(); }
    }
  };
  // Coupe une suite de points aux sauts (le Snake classique traverse les bords).
  function runs(a, C) { const out = [[a[0]]]; for (let i = 1; i < a.length; i++) { if (Math.hypot(a[i].x - a[i - 1].x, a[i].y - a[i - 1].y) > C * 1.6) out.push([a[i]]); else out[out.length - 1].push(a[i]); } return out; }
  function strokeRuns(g, a, C) { for (const r of runs(a, C)) { g.beginPath(); g.moveTo(r[0].x, r[0].y); if (r.length === 1) g.lineTo(r[0].x + .01, r[0].y); for (let i = 1; i < r.length - 1; i++) g.quadraticCurveTo(r[i].x, r[i].y, (r[i].x + r[i + 1].x) / 2, (r[i].y + r[i + 1].y) / 2); if (r.length > 1) g.lineTo(r[r.length - 1].x, r[r.length - 1].y); g.stroke(); } }
  const kindOf = H => { const id = H.skin && H.skin(); return id === 'snakeskin-gommettes' ? 'gommettes' : id === 'snakeskin-ruban' ? 'ruban' : (id && H.legacy && H.legacy(id)) ? 'legacy' : 'crayon'; };
  function crayon(g, a, C, col, o) {
    const w = C * .78, h = a[0], ang = Math.atan2(o.dy, o.dx); g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.glow) { g.strokeStyle = '#ffd23f'; g.lineWidth = w + 14; g.globalAlpha = .55; strokeRuns(g, a, C); g.globalAlpha = 1; }
    g.strokeStyle = '#22252b'; g.lineWidth = w + 6; strokeRuns(g, a, C); g.strokeStyle = col; g.lineWidth = w; strokeRuns(g, a, C);
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 3; g.setLineDash([C * .3, C * .3]); strokeRuns(g, a, C); g.setLineDash([]);
    const l = a[a.length - 1], l2 = a[a.length - 2], same_ = Math.hypot(l.x - l2.x, l.y - l2.y) < C * 1.6, ta = same_ ? Math.atan2(l.y - l2.y, l.x - l2.x) : ang;
    g.fillStyle = '#f2a0b4'; g.strokeStyle = '#22252b'; g.lineWidth = 3; g.save(); g.translate(l.x, l.y); g.rotate(ta); g.beginPath(); g.roundRect(-C * .12, -C * .34, C * .44, C * .68, 6); g.fill(); g.stroke(); g.restore();
    g.save(); g.translate(h.x, h.y); g.rotate(ang); g.fillStyle = '#e8c58a'; g.beginPath(); g.moveTo(-C * .3, -C * .38); g.lineTo(C * .6, 0); g.lineTo(-C * .3, C * .38); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#22252b'; g.beginPath(); g.moveTo(C * .38, -C * .12); g.lineTo(C * .6, 0); g.lineTo(C * .38, C * .12); g.fill(); g.restore();
    eyes(g, h.x - Math.cos(ang) * C * .12, h.y - Math.sin(ang) * C * .12, ang, C * .5, o.dead);
  }
  const pal = col => col === '#6f9bff' ? ['#3d64b8', '#6f9bff', '#a9c4ff', '#2a4a94', '#fff'] : col === '#5fcf8a' ? ['#2f9e5b', '#5fcf8a', '#a6e6bf', '#1f7a43', '#fff'] : ['#d23a4f', '#ffd23f', '#3d64b8', '#2f9e5b', '#ff8fb1'];
  function gommettes(g, a, C, col, o) {
    const P = pal(col);
    if (o.glow) { g.fillStyle = 'rgba(255,210,63,.55)'; a.forEach(p => { g.beginPath(); g.arc(p.x, p.y, C * .72, 0, 7); g.fill(); }); }
    for (let i = a.length - 1; i >= 0; i--) { const r = i === 0 ? C * .62 : C * .5 * (1 - i / a.length * .22); g.fillStyle = P[i % 5]; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(a[i].x, a[i].y, r, 0, 7); g.stroke(); g.strokeStyle = '#22252b'; g.lineWidth = 2.4; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(a[i].x - r * .3, a[i].y - r * .3, r * .22, 0, 7); g.fill(); }
    eyes(g, a[0].x, a[0].y, Math.atan2(o.dy, o.dx), C * .62, o.dead);
  }
  function hat(g, C, ang) { g.save(); g.rotate(ang - Math.PI / 2); g.fillStyle = '#d23a4f'; g.strokeStyle = '#22252b'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-C * .5, -C * .1); g.quadraticCurveTo(-C * .2, -C * .9, C * .15, -C * .62); g.quadraticCurveTo(C * .25, -C * .3, C * .5, -C * .1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-C * .55, -C * .16, C * 1.1, C * .22, 5); g.fill(); g.stroke(); g.beginPath(); g.arc(C * .15, -C * .66, C * .12, 0, 7); g.fill(); g.stroke(); g.restore(); }
  function ruban(g, a, C, col, o) {
    const w = C * .74, sc = col === '#ffd23f' ? '#d23a4f' : col; g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.glow) { g.strokeStyle = '#ffd23f'; g.lineWidth = w + 14; g.globalAlpha = .55; strokeRuns(g, a, C); g.globalAlpha = 1; }
    g.strokeStyle = '#22252b'; g.lineWidth = w + 6; strokeRuns(g, a, C); g.strokeStyle = '#fff'; g.lineWidth = w; strokeRuns(g, a, C);
    g.strokeStyle = sc; g.lineWidth = w; g.setLineDash([C * .42, C * .42]); g.lineCap = 'butt'; strokeRuns(g, a, C); g.setLineDash([]); g.lineCap = 'round';
    const h = a[0], ang = Math.atan2(o.dy, o.dx); g.fillStyle = '#fff'; g.strokeStyle = '#22252b'; g.lineWidth = 3; g.beginPath(); g.arc(h.x, h.y, C * .56, 0, 7); g.fill(); g.stroke();
    eyes(g, h.x, h.y + C * .06, ang, C * .56, o.dead); g.save(); g.translate(h.x, h.y); hat(g, C, ang); g.restore();
  }
  function legacyBody(g, a, C, def, o, tick) {
    for (let i = a.length - 1; i >= 0; i--) {
      const p = a.length > 1 ? i / (a.length - 1) : 0, r = C * (i === 0 ? .42 : (def.square ? .1 : .35)), w = C * .8;
      g.fillStyle = def.bg(tick, p); if (i === 0) { g.shadowColor = def.glow(tick); g.shadowBlur = 10; }
      g.beginPath(); g.roundRect(a[i].x - w / 2, a[i].y - w / 2, w, w, r); g.fill(); if (i === 0) g.shadowBlur = 0;
    }
  }
  function skinned(H, g, a, C, col, o, tick) {
    if (a.length < 2) { if (a.length === 1) a = [a[0], { x: a[0].x - (o.dx || 1) * C * .5, y: a[0].y - (o.dy || 0) * C * .5 }]; else return; }
    const k = kindOf(H);
    if (k === 'gommettes') gommettes(g, a, C, col, o); else if (k === 'ruban') ruban(g, a, C, col, o);
    else if (k === 'legacy') legacyBody(g, a, C, H.legacy(H.skin()), o, tick || 0); else crayon(g, a, C, col, o);
  }
  function food(H, g, C, now) {
    const k = kindOf(H); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#22252b';
    if (k === 'gommettes') { g.save(); g.rotate(now / 900); g.fillStyle = '#ffd23f'; g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? C * .2 : C * .46, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.strokeStyle = '#22252b'; g.lineWidth = 2.4; g.stroke(); g.fill(); g.restore(); }
    else if (k === 'ruban') { const w = C * .62; g.fillStyle = '#d23a4f'; g.fillRect(-w / 2, -w / 2 + 4, w, w - 4); g.strokeRect(-w / 2, -w / 2 + 4, w, w - 4); g.fillStyle = '#fff'; g.fillRect(-3.5, -w / 2 + 4, 7, w - 4); g.strokeRect(-3.5, -w / 2 + 4, 7, w - 4); g.fillStyle = '#d23a4f'; g.beginPath(); g.ellipse(-8, -w / 2 + 1, 8, 5, -.5, 0, 7); g.ellipse(8, -w / 2 + 1, 8, 5, .5, 0, 7); g.fill(); g.stroke(); }
    else if (k === 'legacy') { g.font = `${C * .9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(H.legacy(H.skin()).food || '', 0, 0); }
    else { g.fillStyle = '#d23a4f'; g.beginPath(); g.moveTo(0, -C * .22); g.bezierCurveTo(C * .5, -C * .5, C * .55, C * .3, 0, C * .38); g.bezierCurveTo(-C * .55, C * .3, -C * .5, -C * .5, 0, -C * .22); g.fill(); g.stroke(); g.fillStyle = '#2f9e5b'; g.beginPath(); g.ellipse(C * .16, -C * .38, C * .17, C * .08, -.6, 0, 7); g.fill(); g.stroke(); }
  }
  function bhead(H, g, C, ang, dead) {
    const k = kindOf(H); g.lineJoin = 'round'; g.strokeStyle = '#22252b'; g.lineWidth = 3;
    if (k === 'gommettes') { g.fillStyle = '#d23a4f'; g.beginPath(); g.arc(0, 0, C * .62, 0, 7); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#22252b'; g.lineWidth = 2.4; g.stroke(); g.fill(); eyes(g, 0, 0, ang, C * .62, dead); }
    else if (k === 'ruban') { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, C * .56, 0, 7); g.fill(); g.stroke(); eyes(g, 0, C * .06, ang, C * .56, dead); hat(g, C, ang); }
    else if (k === 'legacy') { const d = H.legacy(H.skin()); g.fillStyle = d.bg(0, 0); g.shadowColor = d.glow(0); g.shadowBlur = 10; g.beginPath(); g.roundRect(-C * .45, -C * .45, C * .9, C * .9, C * .3); g.fill(); g.shadowBlur = 0; }
    else { g.rotate(ang); g.fillStyle = '#e8c58a'; g.beginPath(); g.moveTo(-C * .6, -C * .42); g.lineTo(C * .6, 0); g.lineTo(-C * .6, C * .42); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-C * .6, -C * .42); g.lineTo(-C * .22, -C * .2); g.lineTo(-C * .22, C * .2); g.lineTo(-C * .6, C * .42); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#22252b'; g.beginPath(); g.moveTo(C * .38, -C * .12); g.lineTo(C * .6, 0); g.lineTo(C * .38, C * .12); g.fill(); }
  }
  /* Pour le Snake classique : dessine un serpent en cellules (x, y entiers) a la taille cell px. */
  function drawClassic(H, g, cells, foodCell, cell) {
    const U = 32, pts = cells.map(c => ({ x: (c.x + .5) * U, y: (c.y + .5) * U })), dx = cells.length > 1 ? Math.sign(cells[0].x - cells[1].x) : 1, dy = cells.length > 1 ? Math.sign(cells[0].y - cells[1].y) : 0;
    const wrapDx = cells.length > 1 && Math.abs(cells[0].x - cells[1].x) > 1 ? -dx : dx, wrapDy = cells.length > 1 && Math.abs(cells[0].y - cells[1].y) > 1 ? -dy : dy;
    g.save(); g.scale(cell / U, cell / U);
    if (kindOf(H) !== 'legacy') { g.save(); g.translate((foodCell.x + .5) * U, (foodCell.y + .5) * U + Math.sin(performance.now() / 260) * 2); g.scale(1.3, 1.3); food(H, g, U, performance.now()); g.restore(); }
    skinned(H, g, pts, U, '#ffd23f', { dx: wrapDx, dy: wrapDy }, 0);
    g.restore();
  }

  /* ───────────── socle commun ───────────── */
  function Base(cv, o, H) {
    const N = o.N, W = 640, C = W / N, g = cv.getContext('2d');
    cv.width = cv.height = W; const css = H.size ? H.size() : 420; cv.style.width = css + 'px'; cv.style.height = css + 'px';
    const T = () => TX[H.lang ? H.lang() : 'fr'] || TX.fr;
    const api = { state: 'idle', gt: 0, g, C, W, N, hooks: H, T, mode: o.id, paused: false };
    let raf = 0, last = 0, acc = 0, k = 0, timers = [];
    const dk = () => H.dark ? H.dark() : false;
    api.dark = dk; api.INK = () => dk() ? '#eef1ea' : '#22252b'; api.PAGE = () => dk() ? '#1f2a26' : '#fdfdf9';
    api.after = (ms, fn) => timers.push({ at: api.gt + ms, fn });
    api.die = (ms, res) => { api.state = 'dying'; api.after(ms, () => { api.state = 'over'; ACTIVE === api && (ACTIVE = null); H.end && H.end(res()); }); };
    function board() {
      const legacy = kindOf(H) === 'legacy' ? H.legacy(H.skin()) : null;
      g.fillStyle = legacy ? legacy.boardBg : api.PAGE(); g.fillRect(0, 0, W, W);
      g.strokeStyle = legacy ? 'rgba(255,255,255,.06)' : (dk() ? 'rgba(238,241,234,.07)' : 'rgba(80,130,205,.28)'); g.lineWidth = 1.5;
      for (let i = 1; i < N; i++) { g.beginPath(); g.moveTo(i * C, 0); g.lineTo(i * C, W); g.moveTo(0, i * C); g.lineTo(W, i * C); g.stroke(); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop); const dt = Math.min(60, now - last); last = now;
      if (api.state === 'run' || api.state === 'dying') api.gt += dt;
      if (api.state === 'run') { acc += dt; const sm = o.stepMs(); while (acc >= sm && api.state === 'run') { acc -= sm; o.step(api.gt); } k = Math.min(1, acc / o.stepMs()); }
      if (api.state !== 'paused') timers = timers.filter(t => { if (api.gt >= t.at) { t.fn(); return false; } return true; });
      board(); o.draw(api.state === 'run' ? k : 1, api.gt);
      if (api.state === 'over' || api.state === 'idle') { cancelAnimationFrame(raf); raf = 0; }
    }
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    api.onDir = d => o.onDir(d);
    api.start = () => { ACTIVE = api; timers = []; api.gt = 0; acc = 0; k = 0; o.init(); api.state = 'run'; api.paused = false; kick(); };
    api.pause = () => { if (api.state === 'run') { api.state = 'paused'; api.paused = true; } };
    api.resume = () => { if (api.state === 'paused') { api.state = 'run'; api.paused = false; last = performance.now(); } };
    api.stop = () => { api.state = 'idle'; api.paused = false; timers = []; if (ACTIVE === api) ACTIVE = null; cancelAnimationFrame(raf); raf = 0; };
    api.save = () => (api.state === 'run' || api.state === 'paused') ? { gt: api.gt, st: o.snap() } : null;
    api.load = d => { ACTIVE = api; timers = []; acc = 0; k = 0; api.gt = d.gt || 0; o.restore(d.st); api.state = 'paused'; api.paused = true; kick(); };
    api.skinIs = kindOf(H);
    api.score = () => o.score ? o.score() : 0;
    return api;
  }
  const lerpPts = (s, k, C) => s.c.map((c, i) => { const p = s.p[i] || c; return { x: (p.x + (c.x - p.x) * k) * C + C / 2, y: (p.y + (c.y - p.y) * k) * C + C / 2 }; });
  function star(g, x, y, r, col) { g.fillStyle = col; g.strokeStyle = '#22252b'; g.lineWidth = 2; g.beginPath(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? r * .4 : r, an = q * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); }
  function koFx(api, e, hx, hy, text) {
    const g = api.g, W = api.W;
    if (e < 1400) for (let i = 0; i < 4; i++) { const a = e / 260 + i * Math.PI / 2; star(g, hx + Math.cos(a) * 34, hy - 30 + Math.sin(a) * 10, 9, '#ffd23f'); }
    if (e > 150 && e < 1700) { g.save(); const kk = Math.min(1, (e - 150) / 200); g.globalAlpha = e > 1300 ? 1 - (e - 1300) / 400 : 1; g.translate(W / 2, W * .3); g.rotate(-.08); g.scale(.6 + kk * .5, .6 + kk * .5); g.font = '700 64px Caveat,cursive'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = api.PAGE(); g.strokeText(text, 0, 0); g.fillStyle = '#d23a4f'; g.fillText(text, 0, 0); g.restore(); }
  }
  function pop(api, p, gt) {
    const g = api.g, C = api.C, k = (gt - p.t) / 900; if (k > 1) return false;
    g.save(); g.globalAlpha = 1 - k; g.translate(p.x * C + C / 2, p.y * C - k * 40); g.font = '700 32px Caveat,cursive'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = api.PAGE(); g.strokeText(p.s, 0, 0); g.fillStyle = p.col || '#d23a4f'; g.fillText(p.s, 0, 0); g.restore(); return true;
  }
  const foodAt = (api, H, c, gt) => { const g = api.g, C = api.C; g.save(); g.translate(c.x * C + C / 2, c.y * C + C / 2 + Math.sin(gt / 260) * 2.5); g.scale(1.4, 1.4); food(H, g, C, gt); g.restore(); };
  const clone = a => a.map(c => ({ ...c }));

  /* ───────────── A. Parcours ───────────── */
  function Parcours(cv, H) {
    const N = 18; let api, g, C, snake, dir, q, apple, bolt, eraser, blots, score, mult, napples, pops, dyingAt;
    const rnd = () => ({ x: (Math.random() * N) | 0, y: (Math.random() * N) | 0 });
    const occ = c => snake.c.some(s => same(s, c)) || blots.some(b => same(b, c)) || same(apple, c) || same(bolt, c) || same(eraser, c);
    const spawn = far => { let c, n = 0; do { c = rnd(); n++; } while ((occ(c) || (far && Math.abs(c.x - snake.c[0].x) + Math.abs(c.y - snake.c[0].y) < 5)) && n < 200); return c; };
    const hud = gt => { const t = api.T(); H.score && H.score(score); H.hud && H.hud(gt < mult ? `x2  ${Math.ceil((mult - gt) / 1000)} s` : ''); };
    const o = {
      id: 'parcours', N, stepMs: () => Math.max(85, 175 - Math.floor(score / 4) * 9), score: () => score,
      init() { snake = { c: [{ x: 4, y: 9 }, { x: 3, y: 9 }, { x: 2, y: 9 }], p: [{ x: 4, y: 9 }, { x: 3, y: 9 }, { x: 2, y: 9 }] }; dir = { x: 1, y: 0 }; q = []; blots = []; bolt = eraser = null; score = 0; mult = 0; napples = 0; pops = []; apple = spawn(); hud(0); },
      onDir(d) { const l = q.length ? q[q.length - 1] : dir; if ((d.x === -l.x && d.y === -l.y) || (d.x === l.x && d.y === l.y)) return; if (q.length < 2) q.push(d); },
      step(gt) {
        snake.p = clone(snake.c); if (q.length) dir = q.shift(); const h = { x: snake.c[0].x + dir.x, y: snake.c[0].y + dir.y };
        if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.c.slice(0, -1).some(s => same(s, h)) || blots.some(b => same(b, h))) { dyingAt = gt; H.sfx && H.sfx('over'); api.die(1750, () => ({ title: api.T().ouch, sub: api.T().pts(score), score })); return; }
        snake.c.unshift(h); let ate = false;
        if (same(h, apple)) { ate = true; const add = gt < mult ? 2 : 1; score += add; napples++; pops.push({ x: h.x, y: h.y, t: gt, s: '+' + add }); apple = spawn(); snake.p.push({ ...snake.p[snake.p.length - 1] }); H.eat && H.eat();
          if (napples % 4 === 0) blots.push(spawn(true)); if (!bolt && Math.random() < .35) bolt = { ...spawn(), until: gt + 6500 }; if (!eraser && snake.c.length > 9 && Math.random() < .4) eraser = spawn(); }
        if (!ate) snake.c.pop();
        if (bolt && gt > bolt.until) bolt = null;
        if (bolt && same(h, bolt)) { score += 5; mult = gt + 8000; pops.push({ x: h.x, y: h.y, t: gt, s: '+5 x2', col: '#c98a00' }); bolt = null; H.sfx && H.sfx('coin'); }
        if (eraser && same(h, eraser)) { for (let i = 0; i < 3 && snake.c.length > 3; i++) snake.c.pop(); pops.push({ x: h.x, y: h.y, t: gt, s: api.T().erased, col: '#d4688a' }); eraser = null; H.sfx && H.sfx('pop'); }
        while (snake.p.length > snake.c.length) snake.p.pop(); while (snake.p.length < snake.c.length) snake.p.push({ ...snake.p[snake.p.length - 1] });
        hud(gt);
      },
      draw(k, gt) {
        if (!snake) return;
        for (const b of blots) { g.save(); g.translate(b.x * C + C / 2, b.y * C + C / 2); g.fillStyle = api.INK(); g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = C * (i % 2 ? .34 : .5) + Math.sin(b.x * 7 + b.y * 3 + i) * 3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
        const bob = Math.sin(gt / 260) * 2.5, it = (c, fn) => { g.save(); g.translate(c.x * C + C / 2, c.y * C + C / 2 + bob); g.scale(1.4, 1.4); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = '#22252b'; fn(); g.restore(); };
        if (apple) foodAt(api, H, apple, gt);
        if (bolt) it(bolt, () => { const f = Math.max(0, (bolt.until - gt) / 6500); g.globalAlpha = f < .25 && Math.floor(gt / 120) % 2 ? .3 : 1; g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(C * .12, -C * .5); g.lineTo(-C * .3, C * .06); g.lineTo(-C * .02, C * .06); g.lineTo(-C * .14, C * .5); g.lineTo(C * .3, -C * .1); g.lineTo(C * .02, -C * .1); g.closePath(); g.fill(); g.stroke(); });
        if (eraser) it(eraser, () => { g.rotate(-.4); g.fillStyle = '#f2a0b4'; g.beginPath(); g.roundRect(-C * .4, -C * .24, C * .8, C * .48, 5); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-C * .1, -C * .24, C * .22, C * .48); g.strokeRect(-C * .1, -C * .24, C * .22, C * .48); });
        const dead = api.state === 'dying' || api.state === 'over', dy = dead ? gt - dyingAt : 0; let pts = lerpPts(snake, dead ? 1 : k, C); const vis = dy > 450 ? Math.max(0, pts.length - Math.floor((dy - 450) / 60)) : pts.length; pts = pts.slice(0, vis);
        g.save(); if (dy && dy < 350) g.translate(Math.sin(dy / 18) * (1 - dy / 350) * 7, Math.cos(dy / 23) * (1 - dy / 350) * 7); if (pts.length > 1) skinned(H, g, pts, C, '#ffd23f', { dx: dir.x, dy: dir.y, dead: !!dy, glow: gt < mult }, gt / 16); g.restore();
        if (dy) koFx(api, dy, snake.c[0].x * C + C / 2, snake.c[0].y * C + C / 2, api.T().ouch);
        pops = pops.filter(p => pop(api, p, gt));
      },
      snap: () => ({ snake, dir, q, apple, bolt, eraser, blots, score, mult, napples }),
      restore(s) { ({ snake, dir, q, apple, bolt, eraser, blots, score, mult, napples } = s); pops = []; hud(0); }
    };
    api = Base(cv, o, H); g = api.g; C = api.C; return api;
  }

  /* ───────────── B. Territoire ───────────── */
  function Territoire(cv, H) {
    const N = 26; let api, g, C, own, claim, trail, tset, pl, pp, dir, q, bots, dyingAt, pct;
    const idx = (x, y) => y * N + x, inb = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
    function fill(gt) {
      const seen = new Uint8Array(N * N), st = [], seed = (x, y) => { if (inb(x, y) && !own[idx(x, y)] && !seen[idx(x, y)]) { seen[idx(x, y)] = 1; st.push([x, y]); } };
      for (let i = 0; i < N; i++) { seed(i, 0); seed(i, N - 1); seed(0, i); seed(N - 1, i); } bots.forEach(b => seed(b.x, b.y));
      while (st.length) { const [x, y] = st.pop(); seed(x + 1, y); seed(x - 1, y); seed(x, y + 1); seed(x, y - 1); }
      for (let i = 0; i < N * N; i++) if (!own[i] && !seen[i]) { own[i] = 1; claim[i] = gt; }
    }
    const count = () => { let n = 0; for (let i = 0; i < N * N; i++) n += own[i]; return Math.round(n / (N * N) * 100); };
    const hud = () => { H.score && H.score(pct); H.hud && H.hud(`${api.T().page} ${pct} %   ${api.T().goal} 70 %`); };
    const FILL = () => { const k = kindOf(H); return k === 'gommettes' ? ['rgba(255,143,177,.38)', 'rgba(255,143,177,.5)'] : k === 'ruban' ? ['rgba(210,58,79,.34)', 'rgba(210,58,79,.26)'] : ['rgba(255,210,63,.42)', 'rgba(255,210,63,.55)']; };
    const HATCH = () => kindOf(H) === 'crayon' ? 'rgba(160,110,0,.28)' : 'rgba(255,255,255,.65)';
    const o = {
      id: 'territoire', N, stepMs: () => 105, score: () => pct,
      init() { own = new Uint8Array(N * N); claim = new Float32Array(N * N); for (let y = N / 2 - 1; y <= N / 2 + 1; y++) for (let x = 1; x <= 3; x++) own[idx(x, y)] = 1; trail = []; tset = new Set(); pl = { x: 3, y: N / 2 }; pp = { ...pl }; dir = { x: 1, y: 0 }; q = [];
        bots = [0, 1].map(i => ({ x: 14 + i * 6, y: 7 + i * 10, dx: i ? -1 : 1, dy: 1 })); bots.forEach(b => { b.px = b.x; b.py = b.y; }); pct = count(); hud(); },
      onDir(d) { const l = q.length ? q[q.length - 1] : dir; if ((d.x === -l.x && d.y === -l.y) || (d.x === l.x && d.y === l.y)) return; if (q.length < 2) q.push(d); },
      step(gt) {
        pp = { ...pl }; bots.forEach(b => { b.px = b.x; b.py = b.y; });
        const die = () => { dyingAt = gt; H.sfx && H.sfx('over'); api.die(1600, () => ({ title: api.T().cut, sub: api.T().pct(pct), score: pct })); };
        if (q.length) dir = q.shift(); const nx = pl.x + dir.x, ny = pl.y + dir.y;
        if (!inb(nx, ny) || tset.has(idx(nx, ny))) { pl = { x: Math.max(0, Math.min(N - 1, nx)), y: Math.max(0, Math.min(N - 1, ny)) }; return die(); }
        pl = { x: nx, y: ny };
        if (!own[idx(nx, ny)]) { trail.push({ x: nx, y: ny }); tset.add(idx(nx, ny)); }
        else if (trail.length) { trail.forEach(t => { own[idx(t.x, t.y)] = 1; claim[idx(t.x, t.y)] = gt; }); trail = []; tset.clear(); fill(gt); H.sfx && H.sfx('success'); }
        for (const b of bots) {
          const bl = (x, y) => !inb(x, y) || own[idx(x, y)];
          if (bl(b.x + b.dx, b.y)) b.dx *= -1; if (bl(b.x, b.y + b.dy)) b.dy *= -1;
          const bx = b.x + b.dx, by = b.y + b.dy; if (!bl(bx, by)) { b.x = bx; b.y = by; }
          if (tset.has(idx(b.x, b.y)) || (b.x === pl.x && b.y === pl.y)) return die();
        }
        pct = count(); hud();
        if (pct >= 70) { dyingAt = gt - 2000; H.sfx && H.sfx('win'); api.die(900, () => ({ title: api.T().done, sub: api.T().pct(pct), score: pct })); }
      },
      draw(k, gt) {
        if (!own) return; const kk = k, dead = api.state === 'dying' || api.state === 'over';
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (own[idx(x, y)]) { const age = gt - claim[idx(x, y)], f = age >= 0 && age < 450 ? 1 - age / 450 : 0; g.fillStyle = FILL()[api.dark() ? 0 : 1]; g.fillRect(x * C, y * C, C + .5, C + .5); if (f) { g.fillStyle = `rgba(255,255,255,${f * .7})`; g.fillRect(x * C, y * C, C, C); } }
        g.save(); g.strokeStyle = HATCH(); g.lineWidth = 1.4; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (own[idx(x, y)] && (x + y) % 2 === 0) { g.beginPath(); g.moveTo(x * C, y * C + C); g.lineTo(x * C + C, y * C); g.stroke(); } g.restore();
        const px = (pp.x + (pl.x - pp.x) * kk) * C + C / 2, py = (pp.y + (pl.y - pp.y) * kk) * C + C / 2;
        g.save(); g.lineCap = 'round'; g.strokeStyle = '#d23a4f'; g.lineWidth = 7; g.setLineDash([2, 12]); if (trail.length) { g.beginPath(); trail.forEach((t, i) => i ? g.lineTo(t.x * C + C / 2, t.y * C + C / 2) : g.moveTo(t.x * C + C / 2, t.y * C + C / 2)); g.lineTo(px, py); g.stroke(); } g.restore();
        for (const b of bots) { const x = (b.px + (b.x - b.px) * kk) * C + C / 2, y = (b.py + (b.y - b.py) * kk) * C + C / 2; g.save(); g.translate(x, y); g.rotate(gt / 380); g.fillStyle = '#f2a0b4'; g.strokeStyle = '#22252b'; g.lineWidth = 3; g.beginPath(); g.roundRect(-C * .55, -C * .38, C * 1.1, C * .76, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-C * .1, -C * .38, C * .26, C * .76); g.strokeRect(-C * .1, -C * .38, C * .26, C * .76); g.restore(); g.fillStyle = '#22252b'; g.beginPath(); g.arc(x - 6, y - 2, 3, 0, 7); g.arc(x + 6, y - 2, 3, 0, 7); g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#22252b'; g.beginPath(); g.moveTo(x - 10, y - 8); g.lineTo(x - 3, y - 5); g.moveTo(x + 10, y - 8); g.lineTo(x + 3, y - 5); g.stroke(); }
        const dy = dead ? gt - dyingAt : 0;
        g.save(); g.translate(px + (dy && dy < 350 ? Math.sin(dy / 18) * 5 : 0), py); bhead(H, g, C, Math.atan2(dir.y, dir.x), !!dy); g.restore();
        if (dy && dy < 1800) koFx(api, dy, px, py, pct >= 70 ? api.T().done : api.T().cut);
      },
      snap: () => ({ own: Array.from(own), trail, pl, dir, q, bots, pct }),
      restore(s) { own = Uint8Array.from(s.own); claim = new Float32Array(N * N); trail = s.trail; tset = new Set(trail.map(t => idx(t.x, t.y))); pl = s.pl; pp = { ...pl }; dir = s.dir; q = s.q; bots = s.bots; bots.forEach(b => { b.px = b.x; b.py = b.y; }); pct = s.pct; hud(); }
    };
    api = Base(cv, o, H); g = api.g; C = api.C; return api;
  }

  /* ───────────── C. Arene : toi contre deux crayons, la page se dechire ───────────── */
  function Arene(cv, H) {
    const N = 20, TIME = 75000, GROWN = 4; let api, g, C, S, apples, ring, pops, human;
    const rnd = () => ({ x: (Math.random() * N) | 0, y: (Math.random() * N) | 0 });
    const voidc = (x, y) => Math.min(x, y, N - 1 - x, N - 1 - y) < ring;
    const body = (x, y) => S.some(s => s.alive && s.c.some((c, i) => !(i === s.c.length - 1 && !s.grow) && c.x === x && c.y === y));
    const bad = (x, y) => x < 0 || y < 0 || x >= N || y >= N || voidc(x, y) || body(x, y);
    const spawn = () => { let c, n = 0; do { c = rnd(); n++; } while ((bad(c.x, c.y) || apples.some(a => same(a, c))) && n < 200); return c; };
    function ai(s) {
      const h = s.c[0], ok = D4.filter(d => !(d.x === -s.dir.x && d.y === -s.dir.y) && !bad(h.x + d.x, h.y + d.y));
      if (!ok.length) return s.dir;
      const reach = d => { const seen = new Set([(h.x + d.x) + ',' + (h.y + d.y)]), qq = [{ x: h.x + d.x, y: h.y + d.y }]; let n = 0; while (qq.length && n < 70) { const p = qq.shift(); n++; for (const e of D4) { const x = p.x + e.x, y = p.y + e.y, key = x + ',' + y; if (!bad(x, y) && !seen.has(key)) { seen.add(key); qq.push({ x, y }); } } } return n; };
      const good = ok.filter(d => reach(d) > s.c.length + 3), pool = good.length ? good : ok;
      const near = apples.slice().sort((a, b) => Math.abs(a.x - h.x) + Math.abs(a.y - h.y) - Math.abs(b.x - h.x) - Math.abs(b.y - h.y))[0] || { x: N / 2, y: N / 2 };
      pool.sort((a, b) => (Math.abs(h.x + a.x - near.x) + Math.abs(h.y + a.y - near.y)) - (Math.abs(h.x + b.x - near.x) + Math.abs(h.y + b.y - near.y)) + (Math.random() - .5) * .8);
      return pool[0];
    }
    const mk = (x, y, dx, col, hum) => { const c = [{ x, y }, { x: x - dx, y }, { x: x - 2 * dx, y }]; return { c, p: clone(c), dir: { x: dx, y: 0 }, q: [], alive: true, col, human: hum, grow: 0, deadAt: 0 }; };
    const len = s => s.alive ? s.c.length : 0;
    const hud = gt => { const t = api.T(), rem = Math.max(0, Math.ceil((TIME - gt) / 1000)); H.score && H.score(len(S[0])); H.hud && H.hud(`${t.me} ${len(S[0])}   ${t.blue} ${len(S[1])}   ${t.green} ${len(S[2])}   ${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}`); };
    function kill(s, gt) {
      if (!s.alive) return; s.alive = false; s.deadAt = gt;
      s.c.forEach((c, i) => { if (i % 2 === 1 && !voidc(c.x, c.y) && apples.length < 14) apples.push({ x: c.x, y: c.y }); });
      api.after(1200, () => { if (!s.alive) s.c = []; });
      if (s.human && api.state === 'run') { H.sfx && H.sfx('over'); api.die(1750, () => ({ title: api.T().ouch, sub: api.T().len(Math.max(1, s.p.length)), score: Math.max(1, s.p.length) })); }
    }
    const o = {
      id: 'arena', N, stepMs: () => 140, score: () => human ? len(human) || human.c.length : 0,
      init() { ring = 0; pops = []; apples = []; S = [mk(4, 4, 1, '#ffd23f', true), mk(N - 5, N - 5, -1, '#6f9bff', false), mk(N - 5, 4, -1, '#5fcf8a', false)]; human = S[0]; for (let i = 0; i < GROWN; i++) apples.push(spawn()); hud(0); },
      onDir(d) { const s = human; if (!s || !s.alive) return; const l = s.q.length ? s.q[s.q.length - 1] : s.dir; if ((d.x === -l.x && d.y === -l.y) || (d.x === l.x && d.y === l.y)) return; if (s.q.length < 2) s.q.push(d); },
      step(gt) {
        if (ring < 4 && gt >= 14000 * (ring + 1)) { ring++; apples = apples.filter(a => !voidc(a.x, a.y)); S.forEach(s => { if (s.alive && s.c.some(c => voidc(c.x, c.y))) { s.c = s.c.filter(c => !voidc(c.x, c.y)); if (s.c.length < 2) kill(s, gt); } }); }
        const live = S.filter(s => s.alive), nh = new Map();
        live.forEach(s => { s.p = clone(s.c); if (s.human) { if (s.q.length) s.dir = s.q.shift(); } else s.dir = ai(s); nh.set(s, { x: s.c[0].x + s.dir.x, y: s.c[0].y + s.dir.y }); });
        const dead = [];
        live.forEach(s => { const h = nh.get(s); if (bad(h.x, h.y) && !(same(h, s.c[s.c.length - 1]) && !s.grow)) dead.push(s); else if (live.some(o2 => o2 !== s && same(nh.get(o2), h))) dead.push(s); });
        live.forEach(s => {
          if (dead.includes(s)) return; const h = nh.get(s); s.c.unshift(h);
          const ai_ = apples.findIndex(a => same(a, h));
          if (ai_ >= 0) { apples.splice(ai_, 1); s.grow = 1; pops.push({ x: h.x, y: h.y, t: gt, s: '+1', col: s.human ? '#d23a4f' : '#6b6f78' }); if (s.human) { H.eat && H.eat(); } }
          if (s.grow) { s.grow = 0; s.p.push({ ...s.p[s.p.length - 1] }); } else s.c.pop();
        });
        dead.forEach(s => kill(s, gt));
        while (apples.length < GROWN) apples.push(spawn());
        hud(gt); if (api.state !== 'run') return;
        if (!S[1].alive && !S[2].alive) { H.sfx && H.sfx('win'); api.die(900, () => ({ title: api.T().last, sub: api.T().len(S[0].c.length), score: S[0].c.length })); }
        else if (gt >= TIME) { const w = S[0].c.length >= Math.max(len(S[1]), len(S[2])); H.sfx && H.sfx(w ? 'win' : 'over'); api.die(900, () => ({ title: w ? api.T().longest : api.T().short, sub: api.T().len(S[0].c.length), score: S[0].c.length })); }
      },
      draw(k, gt) {
        if (!S) return; const dead = api.state === 'dying' || api.state === 'over';
        if (ring > 0 || gt > 9000) {
          const nr = Math.min(4, ring + 1), warn = api.state === 'run' && gt > 14000 * (ring + 1) - 3500 && ring < 4;
          g.save(); g.fillStyle = api.dark() ? '#10171a' : '#d9d2bf'; g.beginPath(); g.rect(0, 0, api.W, api.W); g.rect(ring * C + 4, ring * C + 4, (N - 2 * ring) * C - 8, (N - 2 * ring) * C - 8); g.fill('evenodd'); g.strokeStyle = api.INK(); g.lineWidth = 2.4; g.setLineDash([9, 5]); if (ring) g.strokeRect(ring * C + 4, ring * C + 4, (N - 2 * ring) * C - 8, (N - 2 * ring) * C - 8); g.restore();
          if (warn && Math.floor(gt / 200) % 2) { g.save(); g.strokeStyle = '#d23a4f'; g.lineWidth = 5; g.setLineDash([12, 8]); g.strokeRect(nr * C, nr * C, (N - 2 * nr) * C, (N - 2 * nr) * C); g.restore(); }
        }
        for (const a of apples) foodAt(api, H, a, gt);
        for (const s of S) {
          if (!s.c.length) continue; const dd = s.alive ? 0 : gt - s.deadAt; if (dd > 1100) continue;
          let pts = lerpPts(s, s.alive ? k : 1, C); if (dd > 300) pts = pts.slice(0, Math.max(0, pts.length - Math.floor((dd - 300) / 40))); if (pts.length < 2) continue;
          g.save(); if (dd && dd < 300) g.translate(Math.sin(dd / 18) * 5, 0); skinned(H, g, pts, C, s.col, { dx: s.dir.x, dy: s.dir.y, dead: !s.alive }, gt / 16); g.restore();
          if (s.human && s.alive) { g.save(); g.font = '700 22px Caveat,cursive'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = api.PAGE(); g.strokeText(api.T().you, pts[0].x, pts[0].y - C * .8); g.fillStyle = '#d23a4f'; g.fillText(api.T().you, pts[0].x, pts[0].y - C * .8); g.restore(); }
        }
        pops = pops.filter(p => pop(api, p, gt));
        if (dead && human && !human.alive) koFx(api, gt - human.deadAt, human.c[0] ? human.c[0].x * C + C / 2 : 0, human.c[0] ? human.c[0].y * C + C / 2 : 0, api.T().ouch);
      },
      snap: () => ({ S, apples, ring, hi: 0 }),
      restore(s) { S = s.S; apples = s.apples; ring = s.ring; pops = []; human = S[0]; hud(api.gt); }
    };
    api = Base(cv, o, H); g = api.g; C = api.C; return api;
  }

  window.SnakeModes = {
    MODES: ['parcours', 'territoire', 'arena'],
    create(mode, cv, hooks) { return (mode === 'parcours' ? Parcours : mode === 'territoire' ? Territoire : Arene)(cv, hooks); },
    drawClassic,
    texts: TX
  };
})();
