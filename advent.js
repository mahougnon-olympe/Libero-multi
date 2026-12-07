/* Noel 2026 : calendrier de l'Avent + decor de fetes.
   - Calendrier : ecran #screen-advent, 24 portes (1er au 24 dec.) + enveloppe du 25. Le serveur est le seul juge
     (get-advent / open-advent-door / advent-state / advent-opened / advent-error), heure du Benin, rattrapage jusqu'au 31 dec.
   - Decor : classe html.xmas (ruban rayé en haut, petits sapins qui descendent, rangee de sapins), du 1er dec. au 6 janv.
     Pas de neige : on est au Benin. Interrupteur dans les reglages (libero_xmas_off), coupe en connexion faible,
     animations reduites, onglet cache ou ecran de jeu.
   L'etat du calendrier est cote serveur : un F5 redemande l'etat, l'ecran se restaure via libero_screen. */
(function () {
  'use strict';
  if (typeof socket === 'undefined') return;
  const FROM = Date.parse('2026-12-01T00:00:00+01:00'), TO = Date.parse('2027-01-07T00:00:00+01:00');
  const OFF = 'libero_xmas_off';
  const TX = {
    fr: {
      title: 'Calendrier de l’Avent', hand: 'Une porte par jour jusqu’à Noël',
      homeT: 'Calendrier de l’Avent', homeS: n => n ? `Porte du jour à ouvrir` : 'Tu as ouvert la porte du jour', homeAll: 'Toutes les portes sont ouvertes',
      homeGo: 'Ouvrir', homeSee: 'Voir',
      door: d => `Porte ${d}`, today: 'Aujourd’hui', miss: 'À rattraper', inDays: n => n === 1 ? 'Demain' : `Dans ${n} j`,
      catchT: n => `${n} porte${n > 1 ? 's' : ''} à rattraper`, catchS: 'Tu peux les ouvrir jusqu’au 31 décembre.', catchB: 'Tout ouvrir',
      next: 'Prochaine porte dans', opened: n => `${n} porte${n > 1 ? 's' : ''} ouverte${n > 1 ? 's' : ''}`, allOpen: 'Toutes les portes sont ouvertes',
      envT: 'L’enveloppe du 25', envS: 'S’ouvre le 25 décembre, quand les 24 portes sont ouvertes.', envReady: 'Elle est prête, ouvre-la !', envNeed: n => `Encore ${n} porte${n > 1 ? 's' : ''} à ouvrir.`,
      rulesT: 'Les règles', rules: ['Une porte par jour, ouverte à partir de minuit (heure du Bénin).', 'Les portes manquées s’ouvrent jusqu’au 31 décembre.', 'Chaque porte cache des Libs ou un objet pour ton casier.', 'Un objet que tu as déjà est remplacé par des Libs.'],
      closed: 'Le calendrier est terminé. Joyeuses fêtes !', back: 'Retour',
      sheetBtn: 'Génial !', libs: n => `${n} Libs`, plus: n => `+${n} Libs sur ton solde`, gotItem: 'Dans ton casier', dup: 'Tu l’avais déjà : échangé contre des Libs',
      sumT: 'Portes rattrapées', sumS: (n, l) => `${n} porte${n > 1 ? 's' : ''} ouverte${n > 1 ? 's' : ''}, +${l} Libs`, sumItems: 'Nouveaux objets dans ton casier :',
      needName: 'Choisis d’abord un pseudo dans ton profil.', err: 'Impossible d’ouvrir cette porte pour le moment.', lock: 'Pas encore, reviens le jour J.',
      setT: 'Décor de Noël', tree: 'Sapin', treeFull: 'Le sapin est complet',
      names: { 'bubble-menthe': 'Bulle menthe', 'bg-etoile': 'Fond étoilé', 'clickfx-confetti': 'Clic confettis', 'emojipack-party': 'Pack fête', 'title-generous': 'Titre Généreux', 'bubble-rubis': 'Bulle rubis', 'clickfx-stars': 'Clic étoiles', 'bg-crepuscule': 'Fond crépuscule', 'emojipack-hearts': 'Pack cœurs', 'color-pagne': 'Pseudo pagne', 'bubble-or': 'Bulle or', 'victoryban-confetti': 'Bannière confettis' },
    },
    en: {
      title: 'Advent calendar', hand: 'One door a day until Christmas',
      homeT: 'Advent calendar', homeS: n => n ? 'Today’s door is waiting' : 'You opened today’s door', homeAll: 'All doors are open',
      homeGo: 'Open', homeSee: 'See',
      door: d => `Door ${d}`, today: 'Today', miss: 'Catch up', inDays: n => n === 1 ? 'Tomorrow' : `In ${n} d`,
      catchT: n => `${n} door${n > 1 ? 's' : ''} to catch up`, catchS: 'You can open them until 31 December.', catchB: 'Open all',
      next: 'Next door in', opened: n => `${n} door${n > 1 ? 's' : ''} open`, allOpen: 'All doors are open',
      envT: 'The envelope of the 25th', envS: 'Opens on 25 December, once the 24 doors are open.', envReady: 'It is ready, open it!', envNeed: n => `${n} more door${n > 1 ? 's' : ''} to open.`,
      rulesT: 'The rules', rules: ['One door a day, open from midnight (Benin time).', 'Missed doors can be opened until 31 December.', 'Each door hides Libs or an item for your locker.', 'An item you already own is swapped for Libs.'],
      closed: 'The calendar is over. Happy holidays!', back: 'Back',
      sheetBtn: 'Great!', libs: n => `${n} Libs`, plus: n => `+${n} Libs added to your balance`, gotItem: 'In your locker', dup: 'You already had it: swapped for Libs',
      sumT: 'Doors caught up', sumS: (n, l) => `${n} door${n > 1 ? 's' : ''} opened, +${l} Libs`, sumItems: 'New items in your locker:',
      needName: 'Pick a nickname in your profile first.', err: 'This door cannot be opened right now.', lock: 'Not yet, come back on the day.',
      setT: 'Christmas look', tree: 'Tree', treeFull: 'The tree is complete',
      names: { 'bubble-menthe': 'Mint bubble', 'bg-etoile': 'Starry background', 'clickfx-confetti': 'Confetti click', 'emojipack-party': 'Party pack', 'title-generous': 'Generous title', 'bubble-rubis': 'Ruby bubble', 'clickfx-stars': 'Star click', 'bg-crepuscule': 'Dusk background', 'emojipack-hearts': 'Hearts pack', 'color-pagne': 'Pagne name color', 'bubble-or': 'Gold bubble', 'victoryban-confetti': 'Confetti banner' },
    },
  };
  const lang = () => (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'fr';
  const L = () => TX[lang()];
  const $ = id => document.getElementById(id);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = n => String(n).padStart(2, '0');
  const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s % 3600 / 60))}:${pad2(s % 60)}`; };

  /* ── Saison et interrupteur du decor ─────────────────────────────────────── */
  const inSeason = () => { const n = Date.now(); return n >= FROM && n < TO; };
  const hidden = () => { try { return localStorage.getItem(OFF) === '1'; } catch { return false; } };
  function syncClass() { document.documentElement.classList.toggle('xmas', inSeason() && !hidden()); drawHome(); }
  window._xmOn = inSeason;
  window._xmHidden = hidden;
  window._xmLabel = () => L().setT;
  window._xmSetHidden = h => { try { localStorage.setItem(OFF, h ? '1' : '0'); } catch {} syncClass(); fx.sync(); };

  /* ── Petits sapins et etoiles qui descendent (un seul canvas) ────────────── */
  const GAME = ['screen-game', 'screen-trivia-game', 'screen-snake', 'screen-luffy', 'screen-wordle', 'screen-trivia-waiting', 'screen-waiting', 'screen-uno', 'screen-undercover', 'screen-flag-game'];
  const fx = (function () {
    let cv = null, g = null, parts = [], raf = 0, W = 0, H = 0;
    const count = () => (innerWidth < 700 ? 9 : 16);
    const make = init => ({ x: Math.random() * W, y: init ? Math.random() * H : -20, r: 1.5 + Math.random() * 1.3, star: Math.random() < .25, v: .35 + Math.random() * .7, a: Math.random() * 6, s: .6 + Math.random() * 1.2 });
    function size() { if (!cv) return; const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
    function allowed() {
      if (!inSeason() || hidden() || calm() || window.__netLent || document.hidden) return false;
      const act = document.querySelector('.screen.active'); return !(act && GAME.includes(act.id));
    }
    function frame() {
      raf = requestAnimationFrame(frame);
      g.clearRect(0, 0, W, H); if (!allowed()) return;
      const dark = !document.documentElement.classList.contains('light');
      for (const f of parts) {
        f.y += f.v * .6; f.a += .01; f.x += Math.sin(f.a) * .3 * f.s; if (f.y > H + 20) Object.assign(f, make(false));
        const k = f.r * 8; g.save(); g.translate(f.x, f.y); g.rotate(Math.sin(f.a) * .18); g.lineWidth = 1.3; g.lineJoin = 'round';
        if (f.star) { g.fillStyle = '#e0a800'; g.strokeStyle = dark ? '#ffe169' : '#22252b'; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? k * .22 : k * .5, an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); }
        else { g.fillStyle = dark ? '#2f6b4a' : '#bfe3c9'; g.strokeStyle = dark ? '#8fe3a8' : '#1f5c3a'; g.beginPath(); g.moveTo(0, -k * .6); g.lineTo(k * .32, -k * .1); g.lineTo(k * .16, -k * .1); g.lineTo(k * .42, k * .38); g.lineTo(-k * .42, k * .38); g.lineTo(-k * .16, -k * .1); g.lineTo(-k * .32, -k * .1); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, k * .38); g.lineTo(0, k * .56); g.stroke(); }
        g.restore();
      }
    }
    function sync() {
      const want = inSeason() && !hidden() && !calm() && !window.__netLent;
      if (!want) { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (cv) { cv.remove(); cv = null; } return; }
      if (!cv) {
        cv = document.createElement('canvas'); cv.id = 'xm-fx'; cv.setAttribute('aria-hidden', 'true'); g = cv.getContext('2d'); document.body.appendChild(cv);
        size(); parts = Array.from({ length: count() }, () => make(true));
      }
      if (!raf) frame();
    }
    addEventListener('resize', () => { if (cv) { size(); parts = Array.from({ length: count() }, () => make(true)); } });
    return { sync };
  })();

  /* ── Calendrier ─────────────────────────────────────────────────────────── */
  let S = null, cdT = 0, busy = false, queue = [], summary = null, toastT = 0;
  const MOT = ['star', 'bauble', 'cane', 'sock', 'bell', 'pine', 'gift', 'candle'];
  const SYM = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + '<symbol id="xm-star" viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></symbol>'
    + '<symbol id="xm-bauble" viewBox="0 0 24 24"><circle cx="12" cy="14" r="6.5"/><path d="M10 7.5h4M12 7.5V4M9.5 12a3.5 3.5 0 0 1 3-2"/></symbol>'
    + '<symbol id="xm-cane" viewBox="0 0 24 24"><path d="M9 21V8a4 4 0 0 1 8 0v1M9 17l4-2M9 13l4-2"/></symbol>'
    + '<symbol id="xm-sock" viewBox="0 0 24 24"><path d="M8 3h8v9l4 4a3.5 3.5 0 0 1-5 5l-7-7z"/><path d="M8 7h8"/></symbol>'
    + '<symbol id="xm-bell" viewBox="0 0 24 24"><path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/></symbol>'
    + '<symbol id="xm-pine" viewBox="0 0 24 24"><path d="M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5"/></symbol>'
    + '<symbol id="xm-gift" viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9C9 9 8 4 11 4c2 0 1 5 1 5zM12 9c3 0 4-5 1-5-2 0-1 5-1 5z"/></symbol>'
    + '<symbol id="xm-candle" viewBox="0 0 24 24"><rect x="8" y="10" width="8" height="11" rx="1"/><path d="M12 10V7M12 2c2 2 2 4 0 5-2-1-2-3 0-5z"/></symbol>'
    + '<symbol id="xm-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></symbol>'
    + '<symbol id="xm-drop" viewBox="0 0 24 24"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/></symbol>'
    + '<symbol id="xm-img" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-5 5 5 3-3 5 5"/></symbol>'
    + '<symbol id="xm-face" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9.5h.01M15 9.5h.01"/></symbol>'
    + '<symbol id="xm-frame" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/></symbol>'
    + '</defs></svg>';
  const sv = (id, cls) => `<svg class="${cls || 'xm-i'}" viewBox="0 0 24 24" aria-hidden="true"><use href="#xm-${id}"/></svg>`;
  const iconFor = cid => !cid ? '' : cid.startsWith('bg-') ? 'img' : cid.startsWith('title-') ? 'star' : cid.startsWith('color') ? 'drop' : cid.startsWith('emojipack') || cid.startsWith('clickfx') ? 'face' : 'frame';
  const bolt = '<i class="bolt" aria-hidden="true"></i>';

  function stOf(d) {
    if (S.open.includes(d)) return 'open';
    if (S.phase !== 'on') return 'closed';
    if (d <= S.day) return d === S.day ? 'today' : 'miss';
    return 'lock';
  }
  const missed = () => { const m = []; for (let d = 1; d <= Math.min(24, S.day); d++) if (!S.open.includes(d) && S.phase === 'on') m.push(d); return m; };
  const openCount = () => S.open.filter(d => d <= 24).length;
  const envReady = () => S && S.phase === 'on' && S.day >= 25 && openCount() >= 24 && !S.open.includes(25);

  function doorHtml(d) {
    const st = stOf(d), tx = L();
    const tag = st === 'miss' ? tx.miss : st === 'today' ? tx.today : st === 'lock' ? tx.inDays(d - S.day) : '';
    const dis = st === 'open' || st === 'lock' || st === 'closed';
    return `<button type="button" class="xd st-${st}" data-d="${d}" aria-label="${tx.door(d)}${tag ? ', ' + tag : ''}"${st === 'open' ? ' aria-disabled="true"' : ''}>
      <b class="xd-n">${d}</b>${sv(MOT[d % 8], 'xd-mo')}${st === 'lock' ? sv('lock', 'xd-lk') : ''}<span class="xd-tag">${st === 'open' ? '' : tag}</span>${st === 'open' ? `<span class="xd-ok" aria-hidden="true">${sv('star', 'xd-okic')}</span>` : ''}</button>`;
  }
  function treeSvg() {
    const rows = [3, 4, 5, 6, 6], y0 = 52; let s = '', i = 0;
    rows.forEach((n, r) => { for (let k = 0; k < n && i < 24; k++, i++) { const w = 22 + r * 18, x = 120 - w + (w * 2) * ((k + .5) / n), y = y0 + r * 28 + (k % 2) * 7; s += `<circle class="orn k${i % 4}" data-i="${i}" cx="${x.toFixed(1)}" cy="${y}" r="5.5"/>`; } });
    return `<svg class="xt" id="xm-tree" viewBox="0 0 240 230" role="img" aria-label="${L().tree}"><path class="pine" d="M120 18l36 52h-18l44 56h-24l50 64H32l50-64H58l44-56H84z"/><rect x="108" y="190" width="24" height="26" class="trunk"/>${s}<g id="xm-gifts"></g><path class="star" d="M120 2l4.4 9.6 10.4 1.2-7.7 7.1 2.1 10.3-9.2-5.2-9.2 5.2 2.1-10.3-7.7-7.1 10.4-1.2z"/></svg>`;
  }
  function render() {
    const root = $('advent-root'); if (!root) return;
    const tx = L();
    if (!S) { root.innerHTML = ''; return; }
    let doors = ''; for (let d = 1; d <= 24; d++) doors += doorHtml(d);
    root.innerHTML = SYM + `<div class="xm-wrap">
      <div class="xm-main">
        <p class="xm-hand">${tx.hand}</p>
        <div class="xm-catch" id="xm-catch" hidden><div><b id="xm-catch-t"></b><span>${tx.catchS}</span></div><button type="button" class="btn btn-primary" id="xm-catch-b">${tx.catchB}</button></div>
        <div class="xm-doors" id="xm-doors">${doors}</div>
        <button type="button" class="xm-env" id="xm-env"><svg class="xm-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 7l9 6 9-6"/></svg><span><b>${tx.envT}</b><em id="xm-env-s"></em></span></button>
        <p class="xm-closed" id="xm-closed" hidden>${tx.closed}</p>
      </div>
      <aside class="xm-side">
        <div class="xm-card xm-treebox">${treeSvg()}<div class="xm-count" id="xm-count"></div><span class="xm-sub" id="xm-opened"></span><div class="xm-cd" id="xm-cd"></div><span class="xm-eye" id="xm-cd-l"></span></div>
        <div class="xm-card"><span class="xm-eye">${tx.rulesT}</span><ul class="xm-rules">${tx.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
      </aside></div>`;
    sync();
  }
  function sync() {
    if (!S || !$('xm-doors')) return;
    const tx = L(), m = missed(), n = openCount();
    $('xm-catch').hidden = !m.length; $('xm-catch-t').textContent = tx.catchT(m.length);
    $('xm-count').innerHTML = `${n}<small> / 24</small>`; $('xm-opened').textContent = n >= 24 ? tx.treeFull : tx.opened(n);
    const tr = $('xm-tree'); $$('.orn', tr).forEach((o, i) => o.classList.toggle('on', i < n)); tr.classList.toggle('full', n >= 24); gifts();
    const env = $('xm-env'), ready = envReady(), done = S.open.includes(25);
    env.classList.toggle('ready', ready); env.classList.toggle('done', done); env.disabled = !ready;
    $('xm-env-s').textContent = done ? tx.allOpen : ready ? tx.envReady : (S.phase === 'on' && S.day >= 25 ? tx.envNeed(24 - n) : tx.envS);
    $('xm-closed').hidden = S.phase === 'on';
    tick();
  }
  function tick() {
    const cd = $('xm-cd'); if (!cd || !S) return;
    if (S.phase !== 'on' || S.day >= 25) { cd.textContent = ''; cd.dataset.v = ''; $('xm-cd-l').textContent = ''; return; }
    flip(cd, hms(S.nextAt - Date.now())); $('xm-cd-l').textContent = L().next;
    const h = $('xm-home-cd'); if (h) h.textContent = hms(S.nextAt - Date.now());
  }
  const $$ = (q, r) => Array.from((r || document).querySelectorAll(q));

  /* ── Ouverture d'une porte ──────────────────────────────────────────────── */

  /* ── Animations de fete ─────────────────────────────────────────────────── */
  const BOLT = 'M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z';
  let fxCv = null, fxP = [], fxRaf = 0;
  function fxLoop() {
    const g = fxCv.getContext('2d'), W = innerWidth, H = innerHeight; g.clearRect(0, 0, W, H);
    fxP = fxP.filter(p => {
      if (p.d > 0) { p.d--; return true; }
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= p.fr; p.r += p.vr;
      if (p.bolt && p.y > H - 24 && p.vy > 0 && p.bn < 1) { p.y = H - 24; p.vy *= -.45; p.bn++; }
      if (p.bolt && p.life-- < 0 || p.y > H + 30 && !p.bolt || p.life < -40) return false;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      if (p.bolt) { g.scale(p.s, p.s); g.translate(-12, -12); const q = new Path2D(BOLT); g.fillStyle = '#ffd84a'; g.strokeStyle = '#1d2433'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.fill(q); g.stroke(q); }
      else { g.scale(1, Math.abs(Math.cos(p.r * 1.7)) * .8 + .2); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      g.restore(); return p.bolt ? p.life > -40 : true;
    });
    if (fxP.length) fxRaf = requestAnimationFrame(fxLoop); else { fxRaf = 0; fxCv.remove(); fxCv = null; }
  }
  function fxAdd(list) {
    if (calm()) return;
    if (!fxCv) { fxCv = document.createElement('canvas'); fxCv.id = 'xm-fx2'; fxCv.setAttribute('aria-hidden', 'true'); const d = 1; fxCv.width = innerWidth; fxCv.height = innerHeight; fxCv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:10000;pointer-events:none'; document.body.appendChild(fxCv); }
    fxP.push(...list); if (!fxRaf) fxRaf = requestAnimationFrame(fxLoop);
  }
  /* 1. canons a confettis : deux canons dans les coins du bas, papier qui tourne en tombant */
  const snd = n => { try { window._sound?.play(n); } catch {} };
  function cannons(n) {
    snd('xm-pop');
    const cols = ['#ffd23f', '#d23a4f', '#2fa35c', '#4c8dff', '#ff8fb1', '#ffffff'], W = innerWidth, H = innerHeight, list = [];
    for (let i = 0; i < (n || 70); i++) {
      const left = i % 2 === 0, a = (left ? -62 : -118) * Math.PI / 180 + (Math.random() - .5) * .5, v = (H > 600 ? 13 : 10) + Math.random() * 7;
      list.push({ x: left ? 16 : W - 16, y: H - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .32, fr: .985, c: cols[i % 6], w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - .5) * .4, d: (i >> 1) % 6, life: 1e3 });
    }
    fxAdd(list);
  }
  /* 2. pluie de Libs : des eclairs tombent, rebondissent, puis volent vers le compteur */
  function rain(libs) {
    if (!(libs > 0)) return; snd('xm-rain'); const W = innerWidth, list = [], n = Math.max(8, Math.min(16, 6 + Math.round(libs / 20)));
    for (let i = 0; i < n; i++) list.push({ bolt: 1, x: 30 + Math.random() * (W - 60), y: -20 - i * 30, vx: 0, vy: 0, g: .38, fr: 1, r: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .08, s: .8 + Math.random() * .6, d: 0, bn: 0, life: 70 + i * 4 });
    fxAdd(list); setTimeout(() => { try { window._libsBolts && window._libsBolts(libs); } catch {} }, calm() ? 0 : 1100);
  }
  /* 3. cadeaux sous le sapin : un paquet par porte recente, qui tombe avec un rebond */
  let giftN = -1;
  function gifts() {
    const g = $('xm-gifts'); if (!g) return; const n = openCount(), slots = [58, 80, 154, 176, 100, 134, 118, 68], cols = ['#d23a4f', '#4c8dff', '#ffd23f', '#2f9e5b', '#f5f5f0'];
    const show = Math.min(n, slots.length), had = giftN < 0 ? show : Math.min(giftN, show);
    let h = ''; for (let i = 0; i < show; i++) { const x = slots[i], w = 16 - (i % 3) * 2, hh = 12 + (i % 2) * 3, c = cols[i % 5]; h += `<g class="xg${i >= had ? ' drop' : ''}" style="--i:${i - had}" transform="translate(${x},${216 - hh})"><rect width="${w}" height="${hh}" rx="1.5" fill="${c}"/><path d="M${w / 2} 0v${hh}M0 ${hh / 2}h${w}" stroke="#22252b" stroke-width="1.4"/><path d="M${w / 2} 0c-5-5-8-1-4 0M${w / 2} 0c5-5 8-1 4 0" fill="none" stroke="#22252b" stroke-width="1.4"/><rect width="${w}" height="${hh}" rx="1.5" fill="none" stroke="#22252b" stroke-width="1.6"/></g>`; }
    g.innerHTML = h; if (show > had) setTimeout(() => snd('xm-gift'), 450); giftN = show;
  }
  /* 4. Libe en bonnet de Noel qui traverse l'ecran en trottinant */
  function libeWalk() {
    if (calm() || !inSeason() || hidden() || document.getElementById('xm-walk')) return;
    const d = document.createElement('div'); d.id = 'xm-walk'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<svg viewBox="0 0 44 54"><rect x="14" y="14" width="16" height="30" rx="3" fill="#fff" stroke="#22252b" stroke-width="2.4"/><path d="M14 34h16" stroke="#22252b" stroke-width="2"/><path d="M10 14h24c-1-9-5-13-12-13S11 5 10 14z" fill="#d23a4f" stroke="#22252b" stroke-width="2.4" stroke-linejoin="round"/><rect x="9" y="12" width="26" height="6" rx="3" fill="#fff" stroke="#22252b" stroke-width="2.2"/><circle cx="32" cy="3" r="3.4" fill="#fff" stroke="#22252b" stroke-width="2"/><circle cx="19" cy="24" r="1.7" fill="#22252b"/><circle cx="26" cy="24" r="1.7" fill="#22252b"/><path d="M19 44v8M26 44v8" stroke="#22252b" stroke-width="2.4" stroke-linecap="round"/></svg>';
    document.body.appendChild(d); d.addEventListener('animationend', e => { if (e.animationName === 'xmWalk') d.remove(); });
    setTimeout(() => d.remove(), 9000);
  }
  /* 6. chiffres du compte a rebours qui basculent comme un tableau de gare */
  function flip(el, txt) {
    if (el.dataset.v === txt) return; const parts = txt.split(':');
    if (el.children.length !== parts.length) { el.innerHTML = parts.map(() => '<b></b>').join('<i>:</i>').replace(/<\/b><i>:<\/i><b>/g, '</b><i>:</i><b>'); }
    const bs = el.querySelectorAll('b');
    parts.forEach((p, i) => { if (bs[i] && bs[i].textContent !== p) { const first = !el.dataset.v; bs[i].textContent = p; if (!first && !calm()) { bs[i].classList.remove('f'); void bs[i].offsetWidth; bs[i].classList.add('f'); } } });
    el.dataset.v = txt; el.setAttribute('aria-label', txt);
  }
  function toast(msg) {
    let t = $('xm-toast'); if (!t) { t = document.createElement('div'); t.id = 'xm-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function confetti(x, y) {
    if (calm()) return; const host = $('screen-advent'); const cols = ['#e0a800', '#d23a4f', '#1f9a52', '#3d64b8', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('i'), a = Math.random() * 6.28, d = 50 + Math.random() * 90; c.className = 'xm-conf';
      c.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 5]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 40}px;--r:${(Math.random() * 540) | 0}deg`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 1100);
    }
  }
  // Filet de securite : si la reponse du serveur ne vient jamais (connexion coupee), on debloque les portes
  // et on redemande l'etat reel, au lieu de rester bloque jusqu'a un F5.
  let askT = 0;
  function unstick() { clearTimeout(askT); askT = 0; }
  function ask(d) {
    clearTimeout(askT);
    askT = setTimeout(() => {
      askT = 0; if (!busy) return;
      queue = []; summary = null; busy = false;
      try { socket.emit('get-advent', { playerId: getPlayerId() }); } catch {}
      toast(L().err);
    }, 10000);
    socket.emit('open-advent-door', { playerId: getPlayerId(), day: d });
  }
  function onDoor(el) {
    if (busy && !queue.length) return;
    const d = +el.dataset.d, st = stOf(d);
    if (st === 'lock') { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); toast(L().lock); return; }
    if (st !== 'today' && st !== 'miss') return;
    busy = true; summary = null; el._at = el.getBoundingClientRect(); ask(d);
  }
  function sheet(r, many) {
    const tx = L(), ov = $('overlay-advent'); if (!ov) return;
    const box = $('advent-sheet'); let h;
    if (many) {
      h = `<h2 class="profile-modal-title">${tx.sumT}</h2><p class="recovery-intro">${tx.sumS(many.n, many.libs)}</p>`
        + (many.items.length ? `<p class="xm-sh-sub">${tx.sumItems}</p><ul class="xm-sh-list">${many.items.map(c => `<li>${sv(iconFor(c))} ${tx.names[c] || c}</li>`).join('')}</ul>` : '');
    } else {
      const item = r.cosmeticId, big = r.day === 25 ? '<div class="xm-env2"><div class="bk"></div><div class="ltr">' + (lang() === 'en' ? 'Merry<br>Christmas!' : 'Joyeux<br>Noël !') + '</div><div class="fr2"></div><div class="flp"></div></div>' : item ? sv(iconFor(item), 'xm-sh-ic') : `<span class="xm-sh-coin">${bolt}</span>`;
      h = `<h2 class="profile-modal-title">${tx.door(r.day === 25 ? 25 : r.day)}</h2><div class="${r.day === 25 ? 'xm-sh-env' : 'xm-sh-gem'}">${big}</div>`
        + `<p class="xm-sh-nm">${item ? (tx.names[item] || item) : tx.libs(r.libs)}</p>`
        + (item && r.libs ? `<p class="recovery-intro">${tx.plus(r.libs)}</p>` : item ? `<p class="recovery-intro">${tx.gotItem}</p>` : `<p class="recovery-intro">${tx.plus(r.libs)}</p>`)
        + (r.dup ? `<p class="xm-sh-sub">${tx.dup}</p>` : '');
    }
    box.innerHTML = h + `<button type="button" class="btn btn-primary recovery-reset-btn" id="advent-ok">${tx.sheetBtn}</button>`;
    ov.classList.remove('hidden'); if (r && r.day === 25) snd('xm-env'); else snd('success');
    setTimeout(() => $('advent-ok')?.focus(), 40);
  }
  function closeSheet() { $('overlay-advent')?.classList.add('hidden'); }

  socket.on('advent-state', s => { S = s; if ($('advent-root') && $('screen-advent')?.classList.contains('active')) render(); drawHome(); });
  socket.on('advent-opened', ({ reward, state }) => {
    unstick();
    S = state;
    const el = $('xm-doors') && document.querySelector(`.xd[data-d="${reward.day}"]`);
    if (reward.day === 25) { render(); } else if (el) { const r = el._at || el.getBoundingClientRect(); snd('xm-door'); el.className = 'xd st-open pop'; el.innerHTML = doorHtml(reward.day).replace(/^<button[^>]*>|<\/button>$/g, ''); sync(); confetti(r.left + r.width / 2, r.top + r.height / 2); if (!queue.length && !summary) cannons(60); }
    else render();
    if (reward.libs && !queue.length) rain(reward.libs);
    drawHome();
    if (queue.length) { summary = summary || { n: 0, libs: 0, items: [] }; }
    if (summary) { summary.n++; summary.libs += reward.libs || 0; if (reward.cosmeticId) summary.items.push(reward.cosmeticId); }
    if (queue.length) { const nx = queue.shift(); setTimeout(() => ask(nx), calm() ? 60 : 360); return; }
    busy = false;
    if (summary) { const sm = summary; summary = null; sheet(null, sm); cannons(80); rain(sm.libs); } else { sheet(reward); if (reward.day !== 25) { /* confetti deja lance */ } else { const e = $('xm-env'); if (e) { const r = e.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2); cannons(110); } } }
  });
  socket.on('advent-error', ({ err, state } = {}) => {
    if (state) { S = state; if ($('screen-advent')?.classList.contains('active')) render(); drawHome(); }
    unstick(); queue = []; summary = null; busy = false;
    toast(err === 'need-name' ? L().needName : err === 'locked' ? L().lock : L().err);
  });
  socket.on('connect', () => { unstick(); busy = false; queue = []; summary = null; try { socket.emit('get-advent', { playerId: getPlayerId() }); } catch {} });

  /* ── Bandeau d'accueil ──────────────────────────────────────────────────── */
  function drawHome() {
    const el = $('advent-home'); if (!el) return;
    const on = inSeason() && !hidden() && S && S.phase === 'on';
    el.hidden = !on; if (!on) return;
    const tx = L(), left = missed().length > 0 || S.open.indexOf(Math.min(S.day, 24)) < 0 && S.day <= 24;
    const todayOpen = S.day > 24 ? true : S.open.includes(S.day), all = openCount() >= 24 && S.open.includes(25);
    const sub = all ? tx.homeAll : todayOpen && !missed().length ? tx.homeS(false) : tx.homeS(true);
    el.innerHTML = `<span class="xh-door" aria-hidden="true"><b>${Math.min(S.day, 24)}</b></span><span class="xh-tx"><b>${tx.homeT}</b><em>${sub}</em><span class="xh-cd" id="xm-home-cd"></span></span><span class="xh-go">${todayOpen && !missed().length ? tx.homeSee : tx.homeGo}</span>`;
    el.classList.toggle('new', !todayOpen || missed().length > 0);
    tick();
  }

  /* ── Ecran ──────────────────────────────────────────────────────────────── */
  function enter() { try { socket.emit('get-advent', { playerId: getPlayerId() }); } catch {} giftN = -1; render(); drawTitle(); setTimeout(libeWalk, 900); }
  function drawTitle() { const t = $('advent-title'); if (t) t.textContent = L().title; const b = $('btn-back-advent'); if (b) b.querySelector('.xm-back')?.replaceChildren(document.createTextNode(' ' + L().back)); }
  window._advent = { enter, retexte() { drawTitle(); render(); drawHome(); } };

  document.addEventListener('click', e => {
    const dr = e.target.closest && e.target.closest('.xd'); if (dr && $('xm-doors')?.contains(dr)) { onDoor(dr); return; }
    if (e.target.closest && e.target.closest('#xm-catch-b')) { const m = missed(); if (!m.length || busy) return; busy = true; summary = { n: 0, libs: 0, items: [] }; queue = m.slice(1); ask(m[0]); return; }
    if (e.target.closest && e.target.closest('#xm-env')) { if (envReady() && !busy) { busy = true; const b = $('xm-env'); b._at = b.getBoundingClientRect(); ask(25); } return; }
    if (e.target.closest && e.target.closest('#advent-ok')) { closeSheet(); return; }
    if (e.target.closest && e.target.closest('#advent-home')) { showScreen('advent'); return; }
    if (e.target.closest && e.target.closest('#btn-back-advent')) { showScreen('landing'); return; }
  });
  $('overlay-advent')?.addEventListener('click', e => { if (e.target === $('overlay-advent')) closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('overlay-advent')?.classList.contains('hidden')) closeSheet(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { fx.sync(); if (S) tick(); } });
  setInterval(tick, 1000);

  /* ── Demarrage ──────────────────────────────────────────────────────────── */
  syncClass(); fx.sync(); drawTitle();
  try { if (socket.connected) socket.emit('get-advent', { playerId: getPlayerId() }); } catch {}
  if ($('screen-advent')?.classList.contains('active')) enter();
  // Entre deux jours (onglet reste ouvert) : a minuit l'etat change, on le redemande.
  setInterval(() => { if (S && S.phase === 'on' && Date.now() > S.nextAt + 500) { try { socket.emit('get-advent', { playerId: getPlayerId() }); } catch {} } syncClass(); }, 30000);
})();
