/* Event Album d'autocollants (12 et 13 decembre 2026).
   Le serveur est le seul juge (backend/stickers.js) : tirage des sachets a la fin d'une partie,
   ouverture, echanges entre amis, fond d'ecran exclusif. Ici : l'album, l'ouverture animee du sachet,
   les echanges, l'editeur du fond et le fond equipe derriere tout le site.
   F5 : l'etat vient du serveur (stk-get) ; la fenetre, l'onglet, la page et l'ouverture en cours
   sont rememores en sessionStorage (libero_stk) ; le brouillon du fond en libero_stk_draft. */
(function () {
  'use strict';
  if (typeof socket === 'undefined' || !window.STKART) return;
  const { stk, NAMES, RAR } = window.STKART;
  const $ = id => document.getElementById(id);
  const LG = () => (currentLang === 'en' ? 'en' : 'fr');
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'libero_stk', DKEY = 'libero_stk_draft';
  const TOTAL = 24;
  const COL = ['#f6f1e3', '#fffdf6', '#dbe9ff', '#ffe3ea', '#e1f3e4', '#fbef9c', '#1b3a8c', '#161d2b', '#e0435a', '#2f9e6f'];
  const DARK = ['#1b3a8c', '#161d2b', '#e0435a', '#2f9e6f'];
  const PATS = ['grid', 'lines', 'dots', 'stripes', 'plain', 'zig'];

  const TX = {
    fr: {
      title: "Album d'autocollants", close: 'Fermer',
      tabs: ['Album', 'Échanges', 'Mon fond'],
      count: (n) => `${n} / ${TOTAL}`, today: (n, c) => `Aujourd'hui ${n} / ${c}`,
      pages: ['Les jeux', 'Le cartable'],
      packs: n => `${n} sachet${n > 1 ? 's' : ''} à ouvrir`, packGo: 'Touche pour ouvrir',
      tap: 'Touche le sachet', win: 'Un sachet pour toi', newl: 'Nouveau !', dbl: 'Double !',
      paste: "Coller dans l'album", toTray: 'Ajouter aux doubles', next: 'Sachet suivant', back: "Voir l'album",
      rar: ['', 'Commun', 'Rare', 'Doré'], doubles: 'Mes doubles', noDoubles: 'Pas encore de double',
      rules: ["Un sachet par partie terminée (rien si tu abandonnes), 6 par jour au plus.", 'Chances : commun 70 %, rare 25 %, doré 5 %.', "Échange : 1 double contre 1 double de l'ami, chacun doit manquer de l'autre.", 'Album complet : un fond d\'écran exclusif à personnaliser.', "Après l'event, l'album reste consultable, les échanges se ferment."],
      closed: "L'event est terminé : les sachets et les échanges sont fermés, l'album reste à toi.",
      inT: 'Propositions reçues', outT: 'Mes propositions', none: 'Aucune pour le moment',
      offerIn: n => `${n} te propose`, youGet: 'Tu reçois', youGive: 'Tu donnes', accept: 'Accepter', refuse: 'Refuser', cancel: 'Annuler',
      newOffer: 'Proposer un échange', pickFriend: 'Choisis un ami', noFriends: "Ajoute des amis pour échanger (profil, Mes amis).",
      mine: 'Mon double', theirs: 'Son double', send: 'Envoyer la proposition', sent: 'Proposition envoyée',
      noSwap: n => `Rien à échanger avec ${n} pour l'instant (il faut un double chacun, que l'autre n'a pas).`, loading: 'Chargement...',
      swapDone: n => `Échange fait avec ${n}`, refused: n => `${n} a refusé`, incoming: n => `${n} te propose un échange`,
      errs: { rule: "Cet échange n'est plus possible.", toomany: 'Trop de propositions en attente.', closed: 'Les échanges sont fermés.', stale: "L'échange n'est plus possible, les collections ont changé.", gone: 'Proposition introuvable.', 'need-name': 'Choisis d\'abord un pseudo.', dupoffer: 'Tu as déjà proposé ça.', nopack: 'Aucun sachet à ouvrir.', bad: 'Choix invalide.', nofriend: 'Ami introuvable.', locked: "Termine l'album d'abord." },
      lockT: "Termine l'album", lockS: n => `Plus que ${n} autocollant${n > 1 ? 's' : ''} pour débloquer ton fond d'écran exclusif.`, missing: 'Il te manque',
      unlocked: 'Album complet !', rewT: 'Récompense débloquée', rewS: "Fond d'écran exclusif", customize: 'Personnaliser',
      edBg: 'Fond', edPat: 'Motif', edSize: 'Taille', edRot: 'Rotation', edOut: 'Contour', edMargin: 'Marge rouge', edShadow: 'Ombres',
      edFront: 'Devant', edBack: 'Derrière', edDel: 'Retirer', edShuffle: 'Mélanger', edReset: 'Remettre', edSave: 'Enregistrer et équiper', edOff: 'Retirer le fond du site',
      edHint: "Glisse un autocollant pour le placer. Tire le point rouge pour le grossir. Touche un autocollant de la liste pour l'ajouter ou le retirer.",
      pats: { grid: 'Carreaux', lines: 'Lignes', dots: 'Points', stripes: 'Rayures', plain: 'Uni', zig: 'Zigzag' }, edPs: 'Motif',
      saved: 'Fond équipé, il reste après un rafraîchissement.', offed: 'Fond retiré.',
      homeT: "Album d'autocollants", homeS: (n, p) => p ? `${n} / ${TOTAL} · ${p} sachet${p > 1 ? 's' : ''} à ouvrir` : `${n} / ${TOTAL} autocollants`, homeGo: 'Ouvrir',
      toastPack: 'Un sachet t\'attend !', toastOpen: 'Ouvrir',
    },
    en: {
      title: 'Sticker album', close: 'Close',
      tabs: ['Album', 'Swaps', 'My wallpaper'],
      count: (n) => `${n} / ${TOTAL}`, today: (n, c) => `Today ${n} / ${c}`,
      pages: ['The games', 'The schoolbag'],
      packs: n => `${n} pack${n > 1 ? 's' : ''} to open`, packGo: 'Tap to open',
      tap: 'Tap the pack', win: 'A pack for you', newl: 'New!', dbl: 'Duplicate!',
      paste: 'Stick in the album', toTray: 'Add to duplicates', next: 'Next pack', back: 'See the album',
      rar: ['', 'Common', 'Rare', 'Gold'], doubles: 'My duplicates', noDoubles: 'No duplicates yet',
      rules: ['One pack per finished game (nothing if you quit), 6 a day at most.', 'Odds: common 70%, rare 25%, gold 5%.', 'Swap: 1 duplicate for 1 duplicate of a friend, each of you must lack the other one.', 'Full album: an exclusive wallpaper you can customize.', 'After the event the album stays viewable, swaps close.'],
      closed: 'The event is over: packs and swaps are closed, the album is yours to keep.',
      inT: 'Offers received', outT: 'My offers', none: 'None for now',
      offerIn: n => `${n} offers`, youGet: 'You get', youGive: 'You give', accept: 'Accept', refuse: 'Decline', cancel: 'Cancel',
      newOffer: 'Offer a swap', pickFriend: 'Pick a friend', noFriends: 'Add friends to swap (profile, My friends).',
      mine: 'My duplicate', theirs: 'Their duplicate', send: 'Send the offer', sent: 'Offer sent',
      noSwap: n => `Nothing to swap with ${n} right now (you each need a duplicate the other lacks).`, loading: 'Loading...',
      swapDone: n => `Swap done with ${n}`, refused: n => `${n} declined`, incoming: n => `${n} offers you a swap`,
      errs: { rule: 'This swap is no longer possible.', toomany: 'Too many pending offers.', closed: 'Swaps are closed.', stale: 'The swap is no longer possible, collections changed.', gone: 'Offer not found.', 'need-name': 'Pick a nickname first.', dupoffer: 'You already offered that.', nopack: 'No pack to open.', bad: 'Invalid choice.', nofriend: 'Friend not found.', locked: 'Finish the album first.' },
      lockT: 'Finish the album', lockS: n => `${n} more sticker${n > 1 ? 's' : ''} to unlock your exclusive wallpaper.`, missing: 'You are missing',
      unlocked: 'Album complete!', rewT: 'Reward unlocked', rewS: 'Exclusive wallpaper', customize: 'Customize',
      edBg: 'Background', edPat: 'Pattern', edSize: 'Size', edRot: 'Rotation', edOut: 'Outline', edMargin: 'Red margin', edShadow: 'Shadows',
      edFront: 'Front', edBack: 'Back', edDel: 'Remove', edShuffle: 'Shuffle', edReset: 'Reset', edSave: 'Save and equip', edOff: 'Remove the site wallpaper',
      edHint: 'Drag a sticker to place it. Pull the red dot to resize. Tap a sticker in the list to add or remove it.',
      pats: { grid: 'Grid', lines: 'Lines', dots: 'Dots', stripes: 'Stripes', plain: 'Plain', zig: 'Zigzag' }, edPs: 'Pattern',
      saved: 'Wallpaper equipped, it stays after a refresh.', offed: 'Wallpaper removed.',
      homeT: 'Sticker album', homeS: (n, p) => p ? `${n} / ${TOTAL} · ${p} pack${p > 1 ? 's' : ''} to open` : `${n} / ${TOTAL} stickers`, homeGo: 'Open',
      toastPack: 'A pack is waiting for you!', toastOpen: 'Open',
    },
  };
  const T = () => TX[LG()];
  const esc = s => (typeof _escHtml === 'function' ? _escHtml(String(s == null ? '' : s)) : String(s));
  const snd = n => { try { window._sound && window._sound.play(n); } catch {} };
  const pid = () => getPlayerId();

  let S = null;            // etat serveur
  let ui = { open: false, view: 0, page: 0, reveal: null, friend: null };
  try { Object.assign(ui, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch {}
  const saveUi = () => { try { sessionStorage.setItem(KEY, JSON.stringify(ui)); } catch {} };
  let busy = false, token = 0, inPack = false;
  const sleep = ms => new Promise((res, rej) => { const t = token; setTimeout(() => (t === token ? res() : rej('cancel')), RM() ? 10 : ms); });
  const raf = (dur, fn) => new Promise((res, rej) => { const t = token, s0 = performance.now(); const f = n => { if (t !== token) return rej('cancel'); const k = RM() ? 1 : Math.min(1, (n - s0) / dur); fn(k); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const ease = k => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const haveN = () => (S ? S.have.filter(n => n > 0).length : 0);

  /* ── Reseau ─────────────────────────────────────────────────────────────── */
  const ask = () => { try { socket.emit('stk-get', { playerId: pid() }); } catch {} };
  socket.on('stk-state', s => {
    S = s; drawHome(); applyWall();
    if (ui.open && !busy && !inPack) render();
  });
  socket.on('stk-pack', () => { packToast(); });
  socket.on('stk-incoming', ({ fromName } = {}) => { toast(T().incoming(fromName), true); });
  socket.on('stk-refused', ({ byName } = {}) => { toast(T().refused(byName), true); });
  socket.on('stk-swapped', ({ withName, full } = {}) => { toast(T().swapDone(withName), true); snd('coin'); if (full) { ui.open = true; ui.view = 2; saveUi(); openOv(); } });
  socket.on('stk-err', ({ err } = {}) => { toast(T().errs[err] || err); busy = false; });
  socket.on('connect', ask);
  let friends = [];
  socket.on('friends-list', p => { friends = (p && p.friends) || []; if (ui.open && ui.view === 1) render(); });
  let fdata = null;
  socket.on('stk-friend-data', d => { fdata = d; if (ui.open && ui.view === 1) render(); });

  /* ── Bandeau d'accueil ──────────────────────────────────────────────────── */
  function ensureHome() {
    let el = $('stk-home'); if (el) return el;
    const ref = $('advent-home'); if (!ref) return null;
    el = document.createElement('button'); el.id = 'stk-home'; el.type = 'button'; el.className = 'advent-home'; el.hidden = true;
    ref.insertAdjacentElement('afterend', el);
    el.addEventListener('click', () => openOv());
    return el;
  }
  function drawHome() {
    const el = ensureHome(); if (!el) return;
    const show = !!S && (S.active || haveN() > 0 || S.packs > 0);
    el.hidden = !show; if (!show) return;
    const tx = T();
    el.innerHTML = `<span class="xh-door" aria-hidden="true">${stk(10, 1).replace('class="stk"', 'class="stk" style="width:34px;height:34px"')}</span><span class="xh-tx"><b>${tx.homeT}</b><em>${tx.homeS(haveN(), S.packs)}</em></span><span class="xh-go">${tx.homeGo}</span>`;
    el.classList.toggle('new', S.packs > 0);
  }

  /* ── Rappel de sachet (apres une partie) ────────────────────────────────── */
  let ptT = null;
  function packToast() {
    drawHome();
    if (ui.open) { render(); return; }
    let el = $('sk-pack-toast');
    if (!el) { el = document.createElement('div'); el.id = 'sk-pack-toast'; el.className = 'sk-pack-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); el.addEventListener('click', e => { if (e.target.closest('button')) { el.classList.remove('on'); ui.view = 0; ui.open = true; saveUi(); openOv(); } }); }
    el.innerHTML = `<span>${T().toastPack}</span><button type="button">${T().toastOpen}</button>`;
    setTimeout(() => el.classList.add('on'), 600); snd('coin');
    clearTimeout(ptT); ptT = setTimeout(() => el.classList.remove('on'), 9000);
  }

  /* ── Fenetre ────────────────────────────────────────────────────────────── */
  function ensureOv() {
    let ov = $('stk-ov'); if (ov) return ov;
    ov = document.createElement('div'); ov.id = 'stk-ov'; ov.className = 'hidden';
    ov.innerHTML = `<div class="sk-sheet" role="dialog" aria-modal="true"><div class="sk-hd"><span id="sk-t"></span><button type="button" class="sk-x" id="sk-x">&times;</button></div><div class="sk-tabs" id="sk-tabs"></div><div class="sk-body" id="sk-body"></div></div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target === ov || e.target.closest('#sk-x')) { closeOv(); return; }
      const tb = e.target.closest('#sk-tabs button'); if (tb && !busy) { inPack = false; ui.view = +tb.dataset.v; ui.friend = null; fdata = null; ui.reveal = null; saveUi(); render(); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.classList.contains('hidden') && !busy) closeOv(); });
    return ov;
  }
  function openOv() { const pt = $('sk-pack-toast'); if (pt) pt.classList.remove('on'); ensureOv().classList.remove('hidden'); ui.open = true; saveUi(); ask(); try { socket.emit('get-friends', { playerId: pid() }); } catch {} render(); }
  function closeOv() { token++; busy = false; inPack = false; const ov = $('stk-ov'); if (ov) ov.classList.add('hidden'); ui.open = false; ui.reveal = null; saveUi(); drawHome(); }

  function toast(msg, soft) {
    const sheet = document.querySelector('#stk-ov .sk-sheet');
    if (!sheet || $('stk-ov').classList.contains('hidden')) { if (!soft) return; let el = $('sk-pack-toast'); if (!el) { el = document.createElement('div'); el.id = 'sk-pack-toast'; el.className = 'sk-pack-toast'; document.body.appendChild(el); } el.innerHTML = `<span>${esc(msg)}</span>`; el.classList.add('on'); clearTimeout(ptT); ptT = setTimeout(() => el.classList.remove('on'), 4000); return; }
    const old = sheet.querySelector('.sk-toast'); if (old) old.remove();
    const d = document.createElement('div'); d.className = 'sk-toast'; d.textContent = msg; sheet.appendChild(d); setTimeout(() => d.remove(), 3200);
  }

  /* ── Rendu ──────────────────────────────────────────────────────────────── */
  function render() {
    const ov = ensureOv(); if (ov.classList.contains('hidden') || !S) return;
    const tx = T();
    $('sk-t').textContent = tx.title; $('sk-x').setAttribute('aria-label', tx.close);
    const inn = S.inn.length;
    $('sk-tabs').innerHTML = tx.tabs.map((n, i) => `<button type="button" data-v="${i}" class="${ui.view === i ? 'on' : ''}">${n}${i === 1 && inn ? `<i>${inn}</i>` : ''}${i === 2 && S.wall && S.wallNew ? '<i>!</i>' : ''}</button>`).join('');
    if (ui.reveal && ui.view === 0) { renderReveal(); return; }
    if (ui.view === 0) renderAlbum(); else if (ui.view === 1) renderSwap(); else renderWall();
  }
  const slot = i => {
    const has = S.have[i] > 0, c = { 1: '#9aa3b5', 2: '#3d64b8', 3: '#d99a00' }[RAR(i)];
    return `<div class="sl ${has ? 'has' : ''}" data-i="${i}" title="${esc(NAMES[LG()][i])}">${has ? stk(i) : `<span>${i + 1}</span><i style="position:absolute;right:3px;bottom:3px;width:8px;height:8px;border-radius:50%;background:${c}"></i>`}${S.have[i] > 1 ? `<span class="x">x${S.have[i]}</span>` : ''}</div>`;
  };
  function pouchMini() { return `<svg viewBox="0 0 60 80"><path d="M6 14Q2 44 6 74H54Q58 44 54 14Z" fill="#2a50ac" stroke="#1d2433" stroke-width="3"/><path d="M6 14l4-6 5 6 5-6 5 6 5-6 5 6 5-6 4 6z" fill="#4a74d4" stroke="#1d2433" stroke-width="2.4" stroke-linejoin="round"/><path d="M33 26 22 44h8l-3 14 13-19h-8z" fill="#fbd84a" stroke="#1d2433" stroke-width="2.4" stroke-linejoin="round"/></svg>`; }

  function renderAlbum() {
    const tx = T(), n = haveN(), lo = ui.page * 12;
    let h = `<div class="sk-row"><span class="chip">${tx.count(n)}</span>${S.active ? `<span class="chip">${tx.today(S.today, S.cap)}</span>` : ''}</div>`;
    if (S.packs > 0) h += `<button type="button" class="sk-packbtn" id="sk-open">${pouchMini()}<div><b>${tx.packs(S.packs)}</b><span>${tx.packGo}</span></div></button>`;
    else if (!S.active) h += `<p class="sk-note">${tx.closed}</p>`;
    h += `<div class="alb" id="alb"><div class="pg" id="pg"><div class="pgt"><b>${tx.pages[ui.page]}</b><span>${lo + 1}-${lo + 12}</span></div><div class="al" id="al">`;
    for (let i = lo; i < lo + 12; i++) h += slot(i);
    h += `</div></div></div><div class="tabs">${tx.pages.map((p, i) => `<button type="button" data-p="${i}" class="${ui.page === i ? 'on' : ''}">${p}</button>`).join('')}</div>`;
    h += `<div class="bar"><i style="width:${n / TOTAL * 100}%"></i></div>`;
    const dups = S.have.map((c, i) => c > 1 ? i : -1).filter(i => i >= 0);
    h += `<div class="hand" style="margin-top:8px">${tx.doubles}</div><div class="trayd" id="tray">${dups.length ? dups.map(i => `<div class="sl has" data-t="${i}">${stk(i)}<span class="x">x${S.have[i]}</span></div>`).join('') : `<span class="hand" style="margin:auto">${tx.noDoubles}</span>`}</div>`;
    h += `<ul class="sk-note" style="text-align:left;padding-left:18px;margin-top:12px">${tx.rules.map(r => `<li>${r}</li>`).join('')}</ul>`;
    const body = $('sk-body'); body.innerHTML = h;
    const open = $('sk-open'); if (open) open.onclick = () => startPack();
    body.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { ui.page = +b.dataset.p; saveUi(); renderAlbum(); });
  }

  /* ── Ouverture du sachet ────────────────────────────────────────────────── */
  function pouchSVG() {
    const I = '#1d2433', W = '#fffdf6', YE = '#fbd84a';
    let top = 'M14 46L14 22'; for (let x = 14; x <= 186; x += 8) top += `L${x + 4} ${x % 16 ? 14 : 22}`; top += 'L186 22L186 46Z';
    let ridges = ''; for (let x = 18; x < 186; x += 5) ridges += `M${x} 26V44`;
    return `<svg class="pouch" viewBox="0 0 200 280"><defs>
 <linearGradient id="pfoil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b3a8c"/><stop offset=".22" stop-color="#4a74d4"/><stop offset=".5" stop-color="#2a50ac"/><stop offset=".8" stop-color="#3d64b8"/><stop offset="1" stop-color="#16327a"/></linearGradient>
 <linearGradient id="psh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <clipPath id="pbody"><path d="M14 46Q5 150 14 262H186Q195 150 186 46Z"/></clipPath>
 <g id="stripP"><path d="${top}" fill="url(#pfoil)" stroke="${I}" stroke-width="3.4" stroke-linejoin="round"/><path d="${ridges}" stroke="#0f2457" stroke-width="1.6" opacity=".55"/><path d="M20 20h160" stroke="#fff" stroke-width="2.4" opacity=".5" stroke-linecap="round"/></g>
 <clipPath id="clL"><polygon id="clLp" points="0,0 0,60 0,60"/></clipPath><clipPath id="clR"><polygon id="clRp" points="0,0 200,0 200,60 0,60"/></clipPath></defs>
 <path d="M14 46Q5 150 14 262H186Q195 150 186 46Z" fill="url(#pfoil)" stroke="${I}" stroke-width="3.6" stroke-linejoin="round"/>
 <g clip-path="url(#pbody)"><rect x="-120" y="20" width="70" height="260" fill="url(#psh)" transform="skewX(-14)" class="sheen"/>
  <path d="M14 248H186V262H14Z" fill="#0f2457" opacity=".35"/><path d="${ridges.replace(/M(\d+) 26V44/g, 'M$1 250V262')}" stroke="#0f2457" stroke-width="1.6" opacity=".6"/>
  <path d="M30 84q10 40 4 90M168 100q-8 50-2 100M58 232q30-10 70 0" fill="none" stroke="#fff" stroke-width="2.4" opacity=".28" stroke-linecap="round"/>
  <path d="M22 70q-4 80 2 160" fill="none" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/></g>
 <rect x="42" y="82" width="116" height="92" rx="12" fill="${W}" stroke="${I}" stroke-width="3.4"/><path d="M108 90 84 134h19l-7 28 29-42h-19z" fill="${YE}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
 <text x="100" y="206" font-family="Archivo Black,sans-serif" font-size="20" text-anchor="middle" fill="#fff" stroke="${I}" stroke-width=".8">LIBERO</text><text x="100" y="230" font-family="Caveat,cursive" font-weight="700" font-size="19" text-anchor="middle" fill="#ffe169">autocollant</text>
 <path id="mouth" d="M14 46H14V54H14Z" fill="#0b1b4a"/>
 <g id="stripG"><g id="tornR" clip-path="url(#clR)"><use href="#stripP"/></g><g id="tornL" clip-path="url(#clL)"><use href="#stripP"/></g></g></svg>`;
  }
  function confetti(x, y, n = 60, power = 1) {
    if (RM()) return;
    const host = $('stk-ov'), C = ['#e0435a', '#fbd84a', '#2f9e6f', '#3d64b8', '#9b5de5', '#fff'];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.className = 'skcf'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.background = C[i % C.length]; host.append(e);
      const a = Math.random() * Math.PI * 2, v = (120 + Math.random() * 260) * power;
      e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 120}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * v * 1.3}px,${Math.sin(a) * v + 260}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => e.remove();
    }
  }
  function sparks(host, n = 6) {
    for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.className = 'spark'; s.style.left = (Math.random() * 110 - 5) + '%'; s.style.top = (Math.random() * 110 - 5) + '%'; s.style.animationDelay = (i * .2) + 's'; s.innerHTML = '<svg viewBox="0 0 20 20" style="animation-delay:' + (i * .2) + 's"><path d="M10 0l2.5 7.5L20 10l-7.5 2.5L10 20l-2.5-7.5L0 10l7.5-2.5z" fill="#ffd24a" stroke="#1d2433" stroke-width="1"/></svg>'; host.append(s); }
  }
  async function fly(from, to, { lift = 90, dur = 750, spin = 14, hide = false } = {}) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const c = from.cloneNode(true); c.removeAttribute('id');
    Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 1350, opacity: 1, pointerEvents: 'none', animation: 'none', transform: 'none' });
    c.querySelectorAll('.stamp,.burst,.glow,.spark').forEach(e => e.remove()); $('stk-ov').append(c); if (hide) from.remove();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.width / a.width;
    if (RM()) { c.remove(); return; }
    try { await c.animate([{ transform: 'translate(0,0) scale(1) rotate(-6deg)' }, { transform: `translate(${dx * .45}px,${dy * .45 - lift}px) scale(${(1 + s) / 2 + .15}) rotate(${spin}deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(0deg)` }], { duration: dur, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' }).finished; } finally { c.remove(); }
  }

  function startPack() {
    if (busy || !S || S.packs < 1) return;
    token++; busy = false; inPack = true;
    const tx = T();
    const body = $('sk-body');
    body.innerHTML = `<div class="sk-scene"><h3 style="font:400 1.45rem var(--font-display);margin:6px 0 0">${tx.win}</h3><div class="packw" id="packw"><div class="pshadow"></div><div class="glowin"></div><div class="burst"></div>${pouchSVG()}</div><div class="hand" id="hint1">${tx.tap}</div><div class="rar" id="rar"></div><button type="button" class="act" id="act1" hidden></button></div>`;
    const pw = $('packw'); let started = false;
    const go = () => { if (started) return; started = true; $('hint1').style.opacity = 0; busy = true; try { socket.emit('stk-open', { playerId: pid() }); } catch {} };
    pw.onclick = go;
    pw._go = go;
  }
  socket.on('stk-opened', async ({ sticker, isNew, full, state }) => {
    S = state; drawHome(); applyWall();
    const pw = $('packw');
    ui.reveal = { i: sticker, isNew, full: !!full }; ui.view = 0; saveUi();
    if (!pw || !ui.open) { busy = false; if (ui.open) render(); return; }
    const t0 = token;
    try {
      const r = RAR(sticker);
      pw.className = 'packw r' + r;
      const rv = document.createElement('div'); rv.className = 'reveal r' + r;
      rv.innerHTML = `<div class="glow"></div>${stk(sticker)}<span class="stamp">${isNew ? T().newl : T().dbl}</span>`;
      pw.insertBefore(rv, pw.querySelector('.pouch'));
      await openPack(pw, rv);
      const rl = $('rar'); if (!rl) return;
      rl.className = 'rar r' + r; rl.textContent = T().rar[r] + ' · ' + NAMES[LG()][sticker];
      await sleep(500); rl.classList.add('show');
      if (r > 1) { sparks(rv, r === 3 ? 10 : 6); const q = rv.getBoundingClientRect(); confetti(q.left + q.width / 2, q.top + q.height / 2, r === 3 ? 90 : 40, r === 3 ? 1.2 : .8); snd(r === 3 ? 'win' : 'coin'); }
      await sleep(600);
      const b = $('act1'); if (!b) return;
      b.textContent = isNew ? T().paste : T().toTray; b.hidden = false; b.onclick = () => finishReveal(rv);
      busy = false;
    } catch (e) { if (e !== 'cancel') { busy = false; render(); } }
  });
  async function openPack(pw, rv) {
    const sv = pw.querySelector('.pouch'), g = id => pw.querySelector(id);
    const tl = g('#tornL'), clL = g('#clLp'), clR = g('#clRp'), mouth = g('#mouth'), strip = g('#stripG'), gl = pw.querySelector('.glowin');
    sv.classList.add('hold');
    await sv.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05,.94)' }, { transform: 'scale(.99,1.02)' }, { transform: 'scale(1)' }], { duration: RM() ? 10 : 360, easing: 'ease-out' }).finished;
    let nextFl = 0;
    await raf(820, k => {
      const e = ease(k), X = 14 + 172 * e, j = [0, 1, 2, 3, 4, 5, 6].map(n => `${X + (n % 2 ? -3 : 3)},${n * 10}`).join(' ');
      clL.setAttribute('points', `0,0 ${j} 0,60`); clR.setAttribute('points', `${X},0 200,0 200,60 ${j.split(' ').reverse().join(' ')}`);
      tl.setAttribute('transform', `rotate(${e * 62} ${X} 46) translate(0 ${-e * 6})`);
      mouth.setAttribute('d', `M14 46H${X}V${46 + 7 * Math.sin(Math.min(1, e * 1.4) * Math.PI / 2)}Q${(14 + X) / 2} ${52 + 4 * e} 14 49Z`);
      sv.style.transform = `translate(${(Math.random() - .5) * 2.4}px,${(Math.random() - .5) * 1.6}px) rotate(${(Math.random() - .5) * .8}deg)`;
      if (k > nextFl && k < 1 && !RM()) {
        nextFl = k + .05; const f = document.createElement('i'); f.className = 'fl'; const px = pw.clientWidth / 200; f.style.left = (X * px) + 'px'; f.style.top = (46 * px) + 'px'; f.style.background = ['#fbd84a', '#9fd0ff', '#fff', '#e0435a'][Math.floor(Math.random() * 4)]; pw.append(f);
        f.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .4) * 60}px,${50 + Math.random() * 90}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: 'ease-in' }).onfinish = () => f.remove();
      }
    });
    sv.style.transform = '';
    strip.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(-70px,-150px) rotate(-55deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
    gl.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    await sleep(120);
    await rv.animate([{ transform: 'translateY(70px) scale(.72) rotate(-8deg)' }, { transform: 'translateY(-178px) scale(.92) rotate(-3deg)' }], { duration: RM() ? 10 : 820, easing: 'cubic-bezier(.15,.85,.3,1)', fill: 'forwards' }).finished;
    pw.classList.add('boom');
    sv.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translateY(210px) rotate(9deg)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,0,.8,.45)', fill: 'forwards' });
    rv.animate([{ transform: 'translateY(-178px) scale(.92) rotate(-3deg)' }, { transform: 'translateY(6px) scale(1.14) rotate(-8deg)', offset: .62 }, { transform: 'translateY(0) scale(1) rotate(-6deg)' }], { duration: RM() ? 10 : 760, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'forwards' });
    await sleep(780); pw.classList.add('stamped');
  }
  // Apres le reveal : l'autocollant vole vers l'album (nouveau) ou les doubles, puis on affiche la page.
  async function finishReveal(rv) {
    if (busy) return; busy = true;
    const r = ui.reveal; if (!r) { busy = false; render(); return; }
    const i = r.i;
    const a = rv.getBoundingClientRect(), ghost = rv.cloneNode(true);
    ghost.querySelectorAll('.stamp,.glow,.spark').forEach(e => e.remove());
    Object.assign(ghost.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 1350, transform: 'none', animation: 'none', pointerEvents: 'none' });
    $('stk-ov').append(ghost);
    const from = ghost;
    ui.reveal = null; ui.page = Math.floor(i / 12); saveUi(); inPack = false;
    try {
      renderAlbum(); await sleep(60);
      const tgt = r.isNew ? document.querySelector(`#al .sl[data-i="${i}"]`) : document.querySelector(`#tray [data-t="${i}"]`);
      if (tgt) {
        const was = tgt.style.opacity; tgt.style.opacity = 0;
        try { await fly(from, tgt, { hide: true }); } catch {}
        tgt.style.opacity = was || ''; tgt.classList.add('glue', 'hot');
        const q = tgt.getBoundingClientRect(); if (RAR(i) > 1) confetti(q.left + q.width / 2, q.top + q.height / 2, RAR(i) === 3 ? 70 : 30, .7);
        await sleep(600);
      }
    } catch (e) { if (e !== 'cancel') throw e; }
    ghost.remove();
    busy = false;
    if (r.full) { ui.view = 2; saveUi(); render(); } else render();
  }
  function renderReveal() {
    // Apres un F5 en plein reveal : l'autocollant deja colle cote serveur, on propose de continuer.
    const r = ui.reveal, tx = T(), rr = RAR(r.i);
    $('sk-body').innerHTML = `<div class="sk-scene"><h3 style="font:400 1.45rem var(--font-display);margin:6px 0 0">${r.isNew ? tx.newl : tx.dbl}</h3><div class="packw r${rr}" style="margin-top:30px;height:200px"><div class="reveal r${rr}" style="transform:none"><div class="glow"></div>${stk(r.i)}</div></div><div class="rar r${rr} show">${tx.rar[rr]} · ${esc(NAMES[LG()][r.i])}</div><button type="button" class="act" id="act1">${r.isNew ? tx.paste : tx.toTray}</button></div>`;
    $('act1').onclick = () => { ui.reveal = null; saveUi(); if (r.full) ui.view = 2; render(); };
  }

  /* ── Echanges ───────────────────────────────────────────────────────────── */
  let pickMine = null, pickTheirs = null;
  function renderSwap() {
    const tx = T(); let h = '';
    if (!S.active) h += `<p class="sk-note">${tx.closed}</p>`;
    const sm = i => `<div class="sl has">${stk(i)}</div><span>${esc(NAMES[LG()][i])}</span>`;
    h += `<div class="sk-card"><h4>${tx.inT}</h4>` + (S.inn.length ? S.inn.map(o => `<div class="sk-offer" style="margin:8px 0"><div>${sm(o.give)}<small>${tx.youGet}</small></div><div style="font:700 1.4rem var(--font-hand)">&harr;</div><div>${sm(o.want)}<small>${tx.youGive}</small></div></div><p class="sk-note" style="margin:0">${tx.offerIn(esc(o.fromName))}</p><div class="sk-row"><button type="button" class="act" data-ans="${o.id}" data-y="1">${tx.accept}</button><button type="button" class="act ghost" data-ans="${o.id}" data-y="0">${tx.refuse}</button></div>`).join('') : `<p class="sk-note">${tx.none}</p>`) + '</div>';
    if (S.out.length) h += `<div class="sk-card"><h4>${tx.outT}</h4>` + S.out.map(o => `<div class="sk-offer" style="margin:8px 0"><div>${sm(o.give)}</div><div style="font:700 1.4rem var(--font-hand)">&harr;</div><div>${sm(o.want)}</div></div><p class="sk-note" style="margin:0">${esc(o.toName)}</p><div class="sk-row"><button type="button" class="act ghost" data-cancel="${o.id}">${tx.cancel}</button></div>`).join('') + '</div>';
    if (S.active) {
      h += `<div class="sk-card"><h4>${tx.newOffer}</h4>`;
      if (!friends.length) h += `<p class="sk-note">${tx.noFriends}</p>`;
      else {
        h += friends.map(f => `<div class="sk-friend ${ui.friend === f.ref ? 'on' : ''}" data-f="${f.ref}"><span>${esc(f.name)}</span><span>${f.online ? '&bull;' : ''}</span></div>`).join('');
        if (ui.friend) {
          const f = friends.find(x => x.ref === ui.friend);
          if (!fdata || fdata.ref !== ui.friend) h += `<p class="sk-note">${tx.loading}</p>`;
          else {
            const mine = S.have.map((c, i) => c > 1 && fdata.have[i] === 0 ? i : -1).filter(i => i >= 0);
            const theirs = fdata.have.map((c, i) => c > 1 && S.have[i] === 0 ? i : -1).filter(i => i >= 0);
            if (!mine.length || !theirs.length) h += `<p class="sk-note">${tx.noSwap(esc(f ? f.name : fdata.name))}</p>`;
            else {
              if (!mine.includes(pickMine)) pickMine = null; if (!theirs.includes(pickTheirs)) pickTheirs = null;
              h += `<div class="hand">${tx.mine}</div><div class="sk-pick">${mine.map(i => `<div class="sl has ${pickMine === i ? 'pk' : ''}" data-m="${i}">${stk(i)}</div>`).join('')}</div>`;
              h += `<div class="hand">${tx.theirs}</div><div class="sk-pick">${theirs.map(i => `<div class="sl has ${pickTheirs === i ? 'pk' : ''}" data-t2="${i}">${stk(i)}</div>`).join('')}</div>`;
              h += `<div class="sk-row"><button type="button" class="act" id="sk-send" ${pickMine != null && pickTheirs != null ? '' : 'disabled'}>${tx.send}</button></div>`;
            }
          }
        }
        h += '';
      }
      h += '</div>';
    }
    const body = $('sk-body'); body.innerHTML = h;
    body.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { try { socket.emit('stk-answer', { playerId: pid(), id: b.dataset.ans, accept: b.dataset.y === '1' }); } catch {} });
    body.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => { try { socket.emit('stk-cancel', { playerId: pid(), id: b.dataset.cancel }); } catch {} });
    body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { ui.friend = b.dataset.f; pickMine = pickTheirs = null; fdata = null; saveUi(); try { socket.emit('stk-friend', { playerId: pid(), ref: ui.friend }); } catch {} render(); });
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { pickMine = +b.dataset.m; renderSwap(); });
    body.querySelectorAll('[data-t2]').forEach(b => b.onclick = () => { pickTheirs = +b.dataset.t2; renderSwap(); });
    const sd = $('sk-send'); if (sd) sd.onclick = () => { try { socket.emit('stk-offer', { playerId: pid(), ref: ui.friend, give: pickMine, want: pickTheirs }); } catch {} toast(T().sent); ui.friend = null; fdata = null; pickMine = pickTheirs = null; saveUi(); };
    if (ui.friend && (!fdata || fdata.ref !== ui.friend)) { try { socket.emit('stk-friend', { playerId: pid(), ref: ui.friend }); } catch {} }
  }

  /* ── Fond d'ecran : composition, rendu, editeur ─────────────────────────── */
  const clampAr = () => Math.min(2.4, Math.max(.45, innerWidth / Math.max(1, innerHeight)));
  function seedWp() {
    let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
    const own = S.have.map((c, i) => c > 0 ? i : -1).filter(i => i >= 0);
    const ar = clampAr(), cols = ar > 1.2 ? 6 : 4, rows = Math.ceil(own.length / cols);
    return { bg: 0, pat: 'grid', ps: 28, mar: true, sh: true, ct: 1, ar, items: own.map((i, n) => ({ i, x: (n % cols + .5) / cols * 100 + (rnd() - .5) * 6, y: (Math.floor(n / cols) + .5) / rows * 100 + (rnd() - .5) * 6, w: ar > 1.2 ? 11 : 20, r: Math.round((rnd() - .5) * 30) })) };
  }
  function patCss(wp) {
    const col = COL[wp.bg] || COL[0], dark = DARK.includes(col), ln = dark ? 'rgba(255,255,255,.14)' : 'rgba(40,80,170,.2)', s = wp.ps || 28;
    const m = { grid: `linear-gradient(${ln} 1px,transparent 1px),linear-gradient(90deg,${ln} 1px,transparent 1px)`, lines: `linear-gradient(${ln} 1px,transparent 1px)`, dots: `radial-gradient(${ln} 2px,transparent 2.5px)`, stripes: `repeating-linear-gradient(45deg,${ln} 0 ${s / 4}px,transparent ${s / 4}px ${s / 2}px)`, zig: `linear-gradient(135deg,${ln} 25%,transparent 25%) 0 0/${s}px ${s}px,linear-gradient(225deg,${ln} 25%,transparent 25%) 0 0/${s}px ${s}px`, plain: 'none' }[wp.pat] || 'none';
    return { color: col, image: m, size: wp.pat === 'stripes' || wp.pat === 'zig' ? 'auto' : `${s}px ${s}px` };
  }
  // Fond equipe : un calque 16:9 (ou le ratio d'edition) qui couvre l'ecran, derriere tout le site.
  function applyWall() {
    let w = $('stk-wall');
    const on = !!(S && S.wall && S.wpOn && S.wp && S.wp.items);
    document.documentElement.classList.toggle('stk-wall-on', on);
    if (!on) { if (w) w.remove(); return; }
    if (!w) { w = document.createElement('div'); w.id = 'stk-wall'; w.setAttribute('aria-hidden', 'true'); document.body.prepend(w); }
    const wp = S.wp, p = patCss(wp), ar = wp.ar || 1.78;
    w.className = wp.sh ? 'sh' : '';
    w.style.background = p.color; w.style.backgroundImage = p.image; w.style.backgroundSize = p.size;
    const sig = JSON.stringify(wp) + innerWidth + 'x' + innerHeight;
    if (w._sig === sig) return; w._sig = sig;
    const vw = innerWidth, vh = innerHeight; let cw = vw, ch = vw / ar; if (ch < vh) { ch = vh; cw = vh * ar; }
    w.innerHTML = `<div class="sk-in" style="width:${cw}px;height:${ch}px">${wp.mar ? '<div style="position:absolute;left:7%;top:0;bottom:0;width:2px;background:rgba(224,67,90,.5)"></div>' : ''}${wp.items.map((o, n) => `<div class="sk-it" style="left:${o.x}%;top:${o.y}%;width:${o.w}%;--r:${o.r}deg"><div style="--d:-${(n * .7).toFixed(1)}s">${stk(o.i, wp.ct)}</div></div>`).join('')}</div>`;
  }
  addEventListener('resize', () => { if (S && S.wpOn) applyWall(); });

  let wp = null, sel = null, drag = null;
  function loadDraft() {
    try { const d = JSON.parse(sessionStorage.getItem(DKEY) || 'null'); if (d && d.items) return d; } catch {}
    return null;
  }
  const saveDraft = () => { try { sessionStorage.setItem(DKEY, JSON.stringify(wp)); } catch {} };
  function renderWall() {
    const tx = T(), body = $('sk-body');
    if (!S.wall) {
      const miss = S.have.map((c, i) => c === 0 ? i : -1).filter(i => i >= 0);
      body.innerHTML = `<div class="sk-lock"><h3 style="font:400 1.45rem var(--font-display);margin:6px 0 0">${tx.lockT}</h3><p class="sk-note">${tx.lockS(miss.length)}</p><div class="bar" style="max-width:320px"><i style="width:${haveN() / TOTAL * 100}%"></i></div><div class="hand">${tx.missing}</div><div class="sk-mini" style="grid-template-columns:repeat(6,1fr)">${miss.map(i => `<div class="lk">${stk(i, 0)}</div>`).join('')}</div></div>`;
      return;
    }
    if (S.wallNew) { rewardScene(); return; }
    if (!wp) wp = loadDraft() || (S.wp && S.wp.items ? JSON.parse(JSON.stringify(S.wp)) : seedWp());
    if (!wp.ar) wp.ar = clampAr();
    const p = patCss(wp);
    let h = `<div class="sk-cv ${wp.sh ? 'sh' : ''}" id="sk-cv" style="aspect-ratio:${wp.ar};width:min(100%,${(56 * wp.ar).toFixed(1)}vh);background:${p.color};background-image:${p.image};background-size:${p.size}">${wp.mar ? '<div class="mar"></div>' : ''}</div>`;
    h += `<p class="sk-note" style="margin:2px 0">${tx.edHint}</p>`;
    h += `<div class="sk-sw" id="sk-sw">${COL.map((c, i) => `<i style="background:${c}" data-c="${i}" class="${wp.bg === i ? 'on' : ''}"></i>`).join('')}</div>`;
    h += `<div class="sk-chips" id="sk-pt">${PATS.map(k => `<button type="button" data-p="${k}" class="${wp.pat === k ? 'on' : ''}">${tx.pats[k]}</button>`).join('')}</div>`;
    h += `<label class="sk-lab">${tx.edPs}<input type="range" id="sk-ps" min="14" max="60" value="${wp.ps}"></label>`;
    h += `<div class="sk-chips"><button type="button" id="sk-mar" class="${wp.mar ? 'on' : ''}">${tx.edMargin}</button><button type="button" id="sk-sh" class="${wp.sh ? 'on' : ''}">${tx.edShadow}</button></div>`;
    h += `<div class="sk-mini" id="sk-mini">${Array.from({ length: TOTAL }, (_, i) => `<div class="${S.have[i] ? (wp.items.some(o => o.i === i) ? 'in' : '') : 'lk'}" data-i="${i}">${stk(i, 0)}</div>`).join('')}</div>`;
    h += `<label class="sk-lab">${tx.edSize}<input type="range" id="sk-sz" min="6" max="30" value="12"></label><label class="sk-lab">${tx.edRot}<input type="range" id="sk-rt" min="-180" max="180" value="0"></label><label class="sk-lab">${tx.edOut}<input type="range" id="sk-ct" min="0" max="3" value="${wp.ct}"></label>`;
    h += `<div class="sk-chips"><button type="button" id="sk-fr">${tx.edFront}</button><button type="button" id="sk-bk">${tx.edBack}</button><button type="button" id="sk-dl">${tx.edDel}</button><button type="button" id="sk-shuf">${tx.edShuffle}</button><button type="button" id="sk-rst">${tx.edReset}</button></div>`;
    h += `<div class="sk-row"><button type="button" class="act" id="sk-save">${tx.edSave}</button>${S.wpOn ? `<button type="button" class="act ghost" id="sk-off">${tx.edOff}</button>` : ''}</div>`;
    body.innerHTML = h;
    paintItems(); bindEditor();
  }
  function paintItems() {
    const cv = $('sk-cv'); if (!cv) return;
    cv.querySelectorAll('.sk-it').forEach(e => e.remove());
    wp.items.forEach((o, n) => { const e = document.createElement('div'); e.className = 'sk-it' + (sel === n ? ' sel' : ''); e.dataset.n = n; e.style.cssText = `left:${o.x}%;top:${o.y}%;width:${o.w}%;--r:${o.r}deg`; e.innerHTML = stk(o.i, wp.ct); cv.append(e); });
    const o = wp.items[sel]; if (o) { const z = $('sk-sz'), r = $('sk-rt'); if (z) z.value = o.w; if (r) r.value = o.r; }
    const mini = $('sk-mini'); if (mini) mini.querySelectorAll('div').forEach(d => { const i = +d.dataset.i; if (S.have[i]) d.className = wp.items.some(o2 => o2.i === i) ? 'in' : ''; });
  }
  function bindEditor() {
    const cv = $('sk-cv'), body = $('sk-body');
    const restyle = () => { const p = patCss(wp); cv.style.background = p.color; cv.style.backgroundImage = p.image; cv.style.backgroundSize = p.size; cv.classList.toggle('sh', wp.sh); const m = cv.querySelector('.mar'); if (wp.mar && !m) { const d = document.createElement('div'); d.className = 'mar'; cv.prepend(d); } else if (!wp.mar && m) m.remove(); saveDraft(); };
    body.querySelectorAll('#sk-sw i').forEach(i => i.onclick = () => { wp.bg = +i.dataset.c; body.querySelectorAll('#sk-sw i').forEach(x => x.classList.toggle('on', x === i)); restyle(); });
    body.querySelectorAll('#sk-pt button').forEach(b => b.onclick = () => { wp.pat = b.dataset.p; body.querySelectorAll('#sk-pt button').forEach(x => x.classList.toggle('on', x === b)); restyle(); });
    $('sk-ps').oninput = e => { wp.ps = +e.target.value; restyle(); };
    $('sk-mar').onclick = e => { wp.mar = !wp.mar; e.currentTarget.classList.toggle('on', wp.mar); restyle(); };
    $('sk-sh').onclick = e => { wp.sh = !wp.sh; e.currentTarget.classList.toggle('on', wp.sh); restyle(); };
    $('sk-ct').oninput = e => { wp.ct = +e.target.value; paintItems(); saveDraft(); };
    $('sk-sz').oninput = e => { const o = wp.items[sel]; if (o) { o.w = +e.target.value; paintItems(); saveDraft(); } };
    $('sk-rt').oninput = e => { const o = wp.items[sel]; if (o) { o.r = +e.target.value; paintItems(); saveDraft(); } };
    $('sk-fr').onclick = () => { if (sel == null) return; const o = wp.items.splice(sel, 1)[0]; wp.items.push(o); sel = wp.items.length - 1; paintItems(); saveDraft(); };
    $('sk-bk').onclick = () => { if (sel == null) return; const o = wp.items.splice(sel, 1)[0]; wp.items.unshift(o); sel = 0; paintItems(); saveDraft(); };
    $('sk-dl').onclick = () => { if (sel == null) return; wp.items.splice(sel, 1); sel = null; paintItems(); saveDraft(); };
    $('sk-shuf').onclick = () => { wp.items.forEach(o => { o.x = 8 + Math.random() * 86; o.y = 8 + Math.random() * 84; o.r = Math.round((Math.random() - .5) * 50); }); paintItems(); saveDraft(); };
    $('sk-rst').onclick = () => { wp = seedWp(); sel = null; saveDraft(); renderWall(); };
    $('sk-mini').onclick = e => {
      const d = e.target.closest('div[data-i]'); if (!d || d.classList.contains('lk')) return; const i = +d.dataset.i;
      const k = wp.items.findIndex(o => o.i === i);
      if (k >= 0) { wp.items.splice(k, 1); sel = null; } else { wp.items.push({ i, x: 50, y: 50, w: wp.ar > 1.2 ? 14 : 22, r: 0 }); sel = wp.items.length - 1; }
      paintItems(); saveDraft();
    };
    $('sk-save').onclick = () => { try { socket.emit('stk-wall-save', { playerId: pid(), wp, on: true }); } catch {} try { sessionStorage.removeItem(DKEY); } catch {} toast(T().saved); snd('coin'); const r = cv.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 60, 1); };
    const off = $('sk-off'); if (off) off.onclick = () => { try { socket.emit('stk-wall-toggle', { playerId: pid(), on: false }); } catch {} toast(T().offed); };
    // Glisser (souris et doigt) : deplacer, ou tirer le point rouge pour grossir.
    cv.onpointerdown = e => {
      const el = e.target.closest('.sk-it'); if (!el) { sel = null; paintItems(); return; }
      const n = +el.dataset.n, br = el.getBoundingClientRect(), rc = cv.getBoundingClientRect();
      const tol = e.pointerType === 'touch' ? 34 : 18, hand = sel === n && e.clientX > br.right - tol && e.clientY > br.bottom - tol;
      sel = n; const o = wp.items[n]; drag = { n, hand, rc, ox: e.clientX, oy: e.clientY, x0: o.x, y0: o.y, w0: o.w };
      try { cv.setPointerCapture(e.pointerId); } catch {} paintItems();
    };
    cv.onpointermove = e => {
      if (!drag) return; const o = wp.items[drag.n];
      if (drag.hand) o.w = Math.max(6, Math.min(30, drag.w0 + (e.clientX - drag.ox) / drag.rc.width * 100 * 1.2));
      else { o.x = Math.max(0, Math.min(100, drag.x0 + (e.clientX - drag.ox) / drag.rc.width * 100)); o.y = Math.max(0, Math.min(100, drag.y0 + (e.clientY - drag.oy) / drag.rc.height * 100)); }
      const el = cv.querySelector(`.sk-it[data-n="${drag.n}"]`); if (el) { el.style.left = o.x + '%'; el.style.top = o.y + '%'; el.style.width = o.w + '%'; } const z = $('sk-sz'); if (z) z.value = o.w;
    };
    const end = () => { if (drag) { drag = null; paintItems(); saveDraft(); } };
    cv.onpointerup = end; cv.onpointercancel = end;
  }
  // Album complet : le cadenas s'ouvre, le fond apparait, puis on personnalise.
  async function rewardScene() {
    const tx = T(), body = $('sk-body'), t0 = ++token;
    body.innerHTML = `<div class="sk-scene"><h3 style="font:400 1.6rem var(--font-display);margin:6px 0 0">${tx.unlocked}</h3><div class="hand">${tx.rewT}</div><div class="lock" id="lock"><div class="sh"></div><div class="bd"></div></div><div class="wall" id="wall"><svg viewBox="0 0 230 150"><rect width="230" height="150" fill="#f6f1e3"/><path d="M0 30H230M0 60H230M0 90H230M0 120H230M30 0V150M60 0V150M90 0V150M120 0V150M150 0V150M180 0V150M210 0V150" stroke="rgba(40,80,170,.2)"/></svg></div><div class="hand" style="margin-top:10px">${tx.rewS}</div><button type="button" class="act big" id="rw-go" hidden>${tx.customize}</button></div>`;
    try {
      const wl = $('wall');
      const mk = [20, 22, 21, 23, 10, 0].map((i, n) => `<g transform="translate(${20 + n * 34} ${n % 2 ? 90 : 36}) scale(.3)">${window.STKART.SH[i]()}</g>`).join('');
      wl.querySelector('svg').insertAdjacentHTML('beforeend', mk);
      await sleep(700); $('lock').classList.add('open'); snd('coin'); await sleep(500); wl.classList.add('on');
      const q = wl.getBoundingClientRect(); await sleep(900); confetti(q.left + q.width / 2, q.top + q.height / 2, 100, 1.2); snd('win');
      await sleep(900); const g = $('rw-go'); if (!g) return; g.hidden = false;
      g.onclick = () => { try { socket.emit('stk-wall-seen', { playerId: pid() }); } catch {} S.wallNew = false; wp = null; sel = null; renderWall(); };
    } catch (e) { if (e !== 'cancel') throw e; }
    void t0;
  }

  /* ── Reprise apres F5 et demarrage ──────────────────────────────────────── */
  window._stk = { open: openOv, retexte() { drawHome(); if (ui.open) render(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ask(); });
  if (ui.open) { ensureOv().classList.remove('hidden'); }
  try { if (socket.connected) ask(); } catch {}
  setTimeout(drawHome, 800);
})();
