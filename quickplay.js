/* Jouer tout de suite + happy hour (dec. 2026).
   - Accueil : bouton « Jouer maintenant » (feuille : choix du jeu + niveau, partie contre le robot sans attente)
     et bandeau happy hour (XP x2 de 20 h a 21 h, heure du Benin, compte a rebours). Le serveur decide de l'XP x2
     (isHappyHour dans server.js) ; il donne aussi son heure (hh-get / hh-info) pour que le compte a rebours ne
     depende pas de l'horloge du telephone.
   - Salon d'attente (Puissance 4, Tic Tac Toe, Dames, Echecs, sans mise) : apres 15 s sans adversaire, une carte
     propose de jouer contre le robot. Le debut de l'attente est garde en sessionStorage : un F5 ne relance pas les 15 s.
   - Etat qui survit au F5 : feuille ouverte (sessionStorage libero_qp_open), niveau choisi (localStorage libero_qp_diff). */
(function () {
  'use strict';
  if (typeof socket === 'undefined') return;
  const TX = {
    fr: {
      qpBtn: 'Jouer maintenant', qpSub: 'Contre le robot, sans attendre.',
      qpTitle: 'Une partie tout de suite', qpPick: 'Choisis ton jeu', qpLevel: 'Niveau du robot',
      lv: { easy: 'Facile', medium: 'Moyen', hard: 'Difficile', extreme: 'Extrême' },
      unoNote: 'Extrême : pour Puissance 4, les dames et les échecs. Uno : 3 robots s’assoient, tu lances la partie depuis le salon.', close: 'Fermer',
      hhT: { before: 'Happy hour ce soir', live: 'Happy hour en cours', after: 'Happy hour terminée' },
      hhS: { before: 'XP x2 de 20 h à 21 h (heure du Bénin). Début dans', live: 'XP x2 encore', after: 'Rendez-vous demain à 20 h. Dans' },
      hhPlay: 'Jouer', hhNotify: 'Me prévenir', hhXp: 'Happy hour : XP x2 sur cette partie !',
      waitT: 'Personne n’est là pour le moment.', waitS: 'Joue contre le robot. Tant que tu attends, ton code reste valable.',
    },
    en: {
      qpBtn: 'Play now', qpSub: 'Against the robot, no waiting.',
      qpTitle: 'A game right now', qpPick: 'Pick your game', qpLevel: 'Robot level',
      lv: { easy: 'Easy', medium: 'Medium', hard: 'Hard', extreme: 'Extreme' },
      unoNote: 'Extreme: for Connect 4, checkers and chess. Uno: 3 robots sit down, you start the game from the lobby.', close: 'Close',
      hhT: { before: 'Happy hour tonight', live: 'Happy hour is on', after: 'Happy hour is over' },
      hhS: { before: 'Double XP from 8 to 9 pm (Benin time). Starts in', live: 'Double XP for', after: 'See you tomorrow at 8 pm. In' },
      hhPlay: 'Play', hhNotify: 'Notify me', hhXp: 'Happy hour: double XP on this game!',
      waitT: 'Nobody is here yet.', waitS: 'Play against the robot. While you wait, your code stays valid.',
    },
  };
  const L = () => TX[(typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'fr'];
  const G = k => { try { return (t().games || {})[k] || k; } catch { return k; } };
  const $id = id => document.getElementById(id);
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} }, del(k) { try { sessionStorage.removeItem(k); } catch {} } };
  const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const pad = n => String(n).padStart(2, '0');
  const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };
  const toast = m => { try { showCursorSnakeToast(m); } catch {} };

  /* ── Icones des jeux (traits a l'encre, couleur du texte) ─────────────────── */
  const SV = p => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICON = {
    connect4: SV('<rect x="4" y="6" width="24" height="20" rx="3"/><circle cx="10.5" cy="12.5" r="2.4"/><circle cx="16" cy="12.5" r="2.4"/><circle cx="21.5" cy="12.5" r="2.4"/><circle cx="10.5" cy="19.5" r="2.4" fill="currentColor"/><circle cx="16" cy="19.5" r="2.4"/><circle cx="21.5" cy="19.5" r="2.4" fill="currentColor"/>'),
    tictactoe: SV('<path d="M12 5v22M20 5v22M5 12h22M5 20h22"/><path d="M6.5 6.5l3 3M9.5 6.5l-3 3"/><circle cx="24" cy="24" r="2"/>'),
    checkers: SV('<ellipse cx="16" cy="19" rx="10" ry="4"/><path d="M6 19v-4c0-2.2 4.5-4 10-4s10 1.8 10 4v4"/><ellipse cx="16" cy="15" rx="10" ry="4"/>'),
    chess: SV('<circle cx="16" cy="8" r="3.2"/><path d="M13 12h6l-1 8h-4z"/><path d="M10 26h12l-1.5-4h-9z"/>'),
    uno: SV('<rect x="5" y="8" width="13" height="19" rx="2.5" transform="rotate(-10 11 17)"/><rect x="14" y="5" width="13" height="19" rx="2.5" transform="rotate(8 20 14)"/>'),
  };
  const GAMES = ['connect4', 'tictactoe', 'checkers', 'chess', 'uno'];
  const DIFFS = ['easy', 'medium', 'hard', 'extreme'];
  const diff = () => { const d = ls.get('libero_qp_diff'); return DIFFS.includes(d) ? d : 'medium'; };

  /* ── Lancer une partie contre le robot ─────────────────────────────────────── */
  // Meme verifications que les boutons « Seul » de l'ecran des jeux (pseudo obligatoire, pseudo libre).
  function nameOk() {
    let nm = ''; try { nm = getPlayerName(); } catch {}
    let taken = false; try { taken = !!_nameTaken; } catch {}
    if (nm && !taken) return nm;
    closeSheet();
    try { showScreen('home'); } catch {}
    try { showError(taken ? t().errNameTaken : t().errNoName); } catch {}
    setTimeout(() => { try { $id('input-name')?.focus(); } catch {} }, 120);
    return '';
  }
  function launch(game, level) {
    const nm = nameOk(); if (!nm) return false;
    try { clearError(); } catch {}
    if (game === 'uno') { closeSheet(); window._unoStart?.({ bots: 3 }); return true; }
    let variant = 'intl'; try { variant = _ckVariant(); } catch {}
    socket.emit('create-room', { gameType: game, name: nm, vsBot: true, botDifficulty: DIFFS.includes(level) ? level : 'medium', playerId: getPlayerId(), variant, clock: 0 });
    closeSheet();
    return true;
  }

  /* ── Accueil : bouton + bandeau ───────────────────────────────────────────── */
  function ensureHome() {
    let box = $id('rt-home'); if (box) return box;
    const head = document.querySelector('#screen-landing .landing-head'); if (!head) return null;
    box = document.createElement('div'); box.id = 'rt-home'; box.className = 'rt-home';
    box.innerHTML = `<button type="button" class="rt-qp" id="rt-qp"><span class="rt-qp-ic" aria-hidden="true">${SV('<path d="M11 7l14 9-14 9z" fill="currentColor"/>')}</span><span class="rt-qp-tx"><b id="rt-qp-t"></b><em id="rt-qp-s"></em></span></button>`
      + `<button type="button" class="rt-hh" id="rt-hh"><span class="rt-hh-ic" aria-hidden="true">${SV('<path d="M18 3L7 18h8l-1 11 11-15h-8z"/>')}</span><span class="rt-hh-tx"><b id="rt-hh-t"></b><em><span id="rt-hh-s"></span> <span class="rt-cd" id="rt-hh-cd"></span></em></span><span class="rt-hh-go" id="rt-hh-go"></span></button>`;
    head.appendChild(box);
    return box;
  }

  // Heure du serveur : decalage entre son horloge et celle du telephone.
  let off = 0, HF = 20, HT = 21;
  function hh() {
    const n = Date.now() + off, b = new Date(n + 3_600_000);
    const since = ((b.getUTCHours() * 60 + b.getUTCMinutes()) * 60 + b.getUTCSeconds()) * 1000 + b.getUTCMilliseconds();
    const day = n - since, from = day + HF * 3_600_000, to = day + HT * 3_600_000;
    if (n < from) return { s: 'before', left: from - n };
    if (n < to) return { s: 'live', left: to - n };
    return { s: 'after', left: from + 86_400_000 - n };
  }
  let lastS = '';
  function drawHome() {
    if (!ensureHome()) return;
    const tx = L(), st = hh();
    $id('rt-qp-t').textContent = tx.qpBtn; $id('rt-qp-s').textContent = tx.qpSub;
    const b = $id('rt-hh');
    b.classList.toggle('live', st.s === 'live');
    $id('rt-hh-t').textContent = tx.hhT[st.s];
    $id('rt-hh-s').textContent = tx.hhS[st.s];
    $id('rt-hh-cd').textContent = hms(st.left);
    const notify = st.s !== 'live' && window._pushOn === false;
    $id('rt-hh-go').textContent = notify ? tx.hhNotify : tx.hhPlay;
    b.dataset.act = notify ? 'notify' : 'play';
    b.setAttribute('aria-label', `${tx.hhT[st.s]}. ${tx.hhS[st.s]} ${hms(st.left)}`);
    if (st.s !== lastS) { lastS = st.s; b.classList.remove('flip'); void b.offsetWidth; if (st.s === 'live') b.classList.add('flip'); }
  }

  /* ── Feuille « Jouer maintenant » ──────────────────────────────────────────── */
  let lastFocus = null;
  function sheetHtml() {
    const tx = L(), d = diff();
    return `<div class="qp-dim" data-qp="close"></div>
      <div class="qp-sheet" role="dialog" aria-modal="true" aria-labelledby="qp-title">
        <div class="qp-head"><h2 id="qp-title">${tx.qpTitle}</h2><button type="button" class="qp-x" data-qp="close" aria-label="${tx.close}">${SV('<path d="M9 9l14 14M23 9L9 23"/>')}</button></div>
        <p class="qp-lab" id="qp-lvl-lab">${tx.qpLevel}</p>
        <div class="qp-lvl" role="radiogroup" aria-labelledby="qp-lvl-lab">${DIFFS.map(k => `<button type="button" role="radio" aria-checked="${k === d}" data-lv="${k}">${tx.lv[k]}</button>`).join('')}</div>
        <p class="qp-lab">${tx.qpPick}</p>
        <div class="qp-games">${GAMES.map(g => `<button type="button" class="qp-g" data-g="${g}">${ICON[g]}<span>${G(g)}</span></button>`).join('')}</div>
        <p class="qp-note">${tx.unoNote}</p>
      </div>`;
  }
  function openSheet() {
    let ov = $id('qp-ov');
    if (!ov) { ov = document.createElement('div'); ov.id = 'qp-ov'; ov.className = 'qp-ov'; document.body.appendChild(ov); }
    lastFocus = document.activeElement;
    ov.innerHTML = sheetHtml(); ov.hidden = false;
    ss.set('libero_qp_open', '1');
    requestAnimationFrame(() => { ov.classList.add('on'); ov.querySelector('.qp-g')?.focus(); });
  }
  function closeSheet() {
    ss.del('libero_qp_open');
    const ov = $id('qp-ov'); if (!ov || ov.hidden) return;
    ov.classList.remove('on'); ov.hidden = true; ov.innerHTML = '';
    try { lastFocus?.focus?.(); } catch {}
  }

  /* ── Salon d'attente : le robot prend le relais apres 15 s ─────────────────── */
  const WAIT_MS = 15000, WAIT_GAMES = ['connect4', 'tictactoe', 'checkers', 'chess'];
  function ensureWait() {
    let box = $id('qp-wait'); if (box) return box;
    const hint = $id('waiting-hint'); if (!hint) return null;
    box = document.createElement('div'); box.id = 'qp-wait'; box.className = 'qp-wait'; box.hidden = true;
    box.innerHTML = `<div class="qp-wbar" aria-hidden="true"><i id="qp-wbar"></i></div><div class="qp-wcard" id="qp-wcard" hidden role="status"><b id="qp-wt"></b><span id="qp-ws"></span><div class="qp-wlv">${DIFFS.map(k => `<button type="button" data-wlv="${k}"></button>`).join('')}</div></div>`;
    hint.parentNode.insertBefore(box, hint);
    return box;
  }
  function waitText() {
    if (!$id('qp-wt')) return;
    const tx = L();
    $id('qp-wt').textContent = tx.waitT; $id('qp-ws').textContent = tx.waitS;
    document.querySelectorAll('#qp-wait [data-wlv]').forEach(b => { b.textContent = tx.lv[b.dataset.wlv]; });
  }
  function readWait() { try { return JSON.parse(ss.get('libero_qp_wait') || 'null'); } catch { return null; } }
  let waitBusy = false;
  function waitTick() {
    const box = ensureWait(); if (!box) return;
    const scr = $id('screen-waiting');
    let code = null, game = null, me = null;
    try { code = currentRoomCode; game = currentGame; me = myPlayer; } catch {}
    const staked = /Libs/.test($id('waiting-game-name')?.textContent || '');
    const ok = !!(scr && scr.classList.contains('active') && code && WAIT_GAMES.includes(game) && me === 'R' && !staked);
    if (!ok) { if (!box.hidden) box.hidden = true; waitBusy = false; return; }
    let w = readWait();
    if (!w || w.code !== code) { w = { code, at: Date.now() }; ss.set('libero_qp_wait', JSON.stringify(w)); }
    const p = Math.min(1, Math.max(0, (Date.now() - w.at) / WAIT_MS));
    box.hidden = false;
    $id('qp-wbar').style.width = (p * 100).toFixed(1) + '%';
    const card = $id('qp-wcard');
    if (p >= 1 && card.hidden) { waitText(); card.hidden = false; }
    else if (p < 1 && !card.hidden) card.hidden = true;
  }
  function waitPick(level) {
    if (waitBusy) return;
    let game = null; try { game = currentGame; } catch {}
    if (!WAIT_GAMES.includes(game)) return;
    const nm = nameOk(); if (!nm) return;
    waitBusy = true;
    document.querySelectorAll('#qp-wait [data-wlv]').forEach(b => { b.disabled = true; });
    // On ferme le salon (comme « Annuler »), puis on cree la partie contre le robot : le serveur traite les deux dans l'ordre.
    socket.emit('cancel-room');
    try { currentRoomCode = null; } catch {}
    try { clearSession(); } catch {}
    ss.del('libero_qp_wait');
    let variant = 'intl'; try { variant = _ckVariant(); } catch {}
    socket.emit('create-room', { gameType: game, name: nm, vsBot: true, botDifficulty: level, playerId: getPlayerId(), variant, clock: 0 });
  }
  // La partie commence (robot ou ami arrive) : on remet la carte a zero.
  socket.on('game-start', () => {
    waitBusy = false; ss.del('libero_qp_wait');
    document.querySelectorAll('#qp-wait [data-wlv]').forEach(b => { b.disabled = false; });
    const box = $id('qp-wait'); if (box) box.hidden = true;
  });

  /* ── Evenements ────────────────────────────────────────────────────────────── */
  document.addEventListener('click', e => {
    const tg = e.target.closest ? e.target : null; if (!tg) return;
    if (tg.closest('#rt-qp')) { openSheet(); return; }
    const hb = tg.closest('#rt-hh');
    if (hb) {
      if (hb.dataset.act === 'notify' && typeof window._pushEnable === 'function') { window._pushEnable().then(() => drawHome()).catch(() => {}); return; }
      openSheet(); return;
    }
    if (tg.closest('[data-qp="close"]')) { closeSheet(); return; }
    const lv = tg.closest('#qp-ov [data-lv]');
    if (lv) {
      ls.set('libero_qp_diff', lv.dataset.lv);
      document.querySelectorAll('#qp-ov [data-lv]').forEach(b => b.setAttribute('aria-checked', b === lv ? 'true' : 'false'));
      return;
    }
    const g = tg.closest('#qp-ov [data-g]');
    if (g) { launch(g.dataset.g, diff()); return; }
    const wl = tg.closest('#qp-wait [data-wlv]');
    if (wl) { waitPick(wl.dataset.wlv); return; }
  });
  document.addEventListener('keydown', e => {
    const ov = $id('qp-ov'); if (!ov || ov.hidden) return;
    if (e.key === 'Escape') { closeSheet(); return; }
    // Fleches dans le choix du niveau (groupe radio)
    const cur = e.target.closest && e.target.closest('#qp-ov [data-lv]');
    if (cur && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const i = DIFFS.indexOf(cur.dataset.lv), j = (i + (e.key === 'ArrowRight' ? 1 : DIFFS.length - 1)) % DIFFS.length;
      const nx = ov.querySelector(`[data-lv="${DIFFS[j]}"]`); if (nx) { nx.click(); nx.focus(); }
      e.preventDefault(); return;
    }
    // Garder le focus dans la feuille
    if (e.key === 'Tab') {
      const f = [...ov.querySelectorAll('button')]; if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  });

  socket.on('hh-info', d => {
    if (!d || typeof d.now !== 'number') return;
    off = d.now - Date.now();
    if (Math.abs(off) < 2000) off = 0; // ecart negligeable : on garde l'horloge locale
    if (d.from >= 0 && d.to > d.from && d.to <= 24) { HF = d.from; HT = d.to; }
    drawHome();
  });
  socket.on('connect', () => { try { socket.emit('hh-get'); } catch {} });
  // Un petit mot quand la partie rapporte double pendant la happy hour (une fois toutes les 10 min au plus).
  let hhToastAt = 0;
  socket.on('xp-update', d => {
    if (!d || !d.hh || Date.now() - hhToastAt < 10 * 60_000) return;
    hhToastAt = Date.now();
    setTimeout(() => toast(L().hhXp), 1800);
  });

  window._qp = {
    open: openSheet, launch,
    retexte() {
      drawHome(); waitText();
      const ov = $id('qp-ov'); if (ov && !ov.hidden) { ov.innerHTML = sheetHtml(); ov.querySelector('.qp-g')?.focus(); }
    },
  };

  /* ── Demarrage ─────────────────────────────────────────────────────────────── */
  drawHome(); ensureWait(); waitTick();
  try { if (socket.connected) socket.emit('hh-get'); } catch {}
  setInterval(() => { if (!document.hidden) { drawHome(); waitTick(); } }, 500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { drawHome(); waitTick(); } });
  // F5 avec la feuille ouverte : elle revient (seulement si l'accueil est affiche).
  if (ss.get('libero_qp_open') === '1') {
    const reopen = () => { if ($id('screen-landing')?.classList.contains('active')) openSheet(); else ss.del('libero_qp_open'); };
    setTimeout(reopen, 300);
  }
})();
