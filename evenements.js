/* Evenements de janvier 2027 (un par week-end) et saison « Le tour du Benin » : la partie toujours chargee (legere).
   - Etat recu du serveur (evt-state, evt-event, evt-coupe) et garde dans window._evt.S ; rien n'est calcule ici.
   - Bandeau d'accueil (#evt-home), avis en haut de l'ecran, appel de la Coupe Ludo visible partout sur le site.
   - Parties de la tour du robot : reperees dans l'ecran de jeu (pas de « Rejouer », retour a la tour).
   Les ecrans et les animations (evt-dessins.js, evt-ecran.js, evt-tournoi.js, evenements.css) ne se chargent qu'a l'ouverture.
   Survit au F5 : la vue est dans sessionStorage, ce que le joueur a deja vu dans localStorage, le reste sur le serveur. */
(function () {
  'use strict';
  if (typeof socket === 'undefined') return;
  const VU = 'libero_evt_vu', VUE = 'libero_evt_vue';
  const OUV = Date.parse('2027-01-02T00:00:00+01:00'), JOUR = 86_400_000;
  // Samedi de chaque week-end montre par le programme (memes cles que EV_CAL dans app.js).
  const PROG = ['2027-01-02', '2027-01-09', '2027-01-16', '2027-01-23', '2027-01-30'];
  // Espaces insecables du francais : jamais de « : » ou de « ! » seul au debut d'une ligne.
  const typo = v => (typeof v === 'string' ? v.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : Array.isArray(v) ? v.map(typo) : v);
  const T = (fr, en) => ((typeof currentLang !== 'undefined' && currentLang === 'en') ? en : typo(fr));
  const LIEUX = ['Ganvié', 'Ouidah', 'Abomey', 'Pendjari'], DE = ['de Ganvié', 'de Ouidah', 'd\'Abomey', 'de la Pendjari'];
  const lire = (st, k) => { try { return JSON.parse(st.getItem(k)); } catch { return null; } };
  const ecrire = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch {} };

  const M = window._evt = {
    S: null, dec: 0, tour: 0, mod: null, T,
    now: () => Date.now() + M.dec,
    vu: () => lire(localStorage, VU) || {},
    marque: o => ecrire(localStorage, VU, Object.assign(M.vu(), o)),
    vue: () => lire(sessionStorage, VUE) || 'prog',
    poseVue: v => ecrire(sessionStorage, VUE, v),
    son: n => { try { window._sound?.play(n); } catch {} },
  };
  const actif = n => !!document.getElementById('screen-' + n)?.classList.contains('active');
  M.actif = actif;

  // ── Messages ──
  M.get = () => { try { socket.emit('evt-get', { playerId: getPlayerId(), lang: T('fr', 'en'), coupe: M.mod?.dansCoupe() || undefined }); } catch {} };
  // Une action avec reponse ; jamais bloquee si la connexion tombe.
  M.demande = (ev, d) => new Promise(res => {
    let fini = 0; const fin = r => { if (!fini) { fini = 1; res(r || { err: 'erreur' }); } };
    setTimeout(() => fin({ err: 'reseau' }), 9000);
    if (!socket.connected) return fin({ err: 'reseau' });
    socket.emit(ev, { playerId: getPlayerId(), lang: T('fr', 'en'), ...d }, fin);
  });
  M.pose = v => { if (!v) return; if (v.now) M.dec = v.now - Date.now(); M.S = Object.assign(M.S || {}, v); accueil(); };

  // ── Chargement des ecrans, a la demande ──
  let p = null;
  const script = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  M.charge = () => p || (p = script('evt-dessins.js?v=3').then(() => Promise.all([script('evt-ecran.js?v=3'), script('evt-tournoi.js?v=3')])).then(() => M.mod, () => { p = null; return null; }));
  function attente(h, relance) {
    if (h.shadowRoot) return;
    h.innerHTML = `<p style="padding:28px 16px;text-align:center;color:var(--muted)">${T('Ouverture du carnet...', 'Opening the notebook...')}</p>`;
    setTimeout(() => { if (!h.shadowRoot && h.firstChild) { h.innerHTML = `<p style="padding:28px 16px;text-align:center">${T('La connexion est lente.', 'The connection is slow.')} <button type="button" class="btn btn-primary" style="margin-top:12px">${T('Réessayer', 'Try again')}</button></p>`; h.querySelector('button').onclick = relance; } }, 9000);
  }
  // Appele par showScreen('evt').
  M.enter = () => { const h = document.getElementById('screen-evt'); if (!h) return; attente(h, M.enter); if (!M.S) M.get(); M.charge().then(m => { if (m && actif('evt')) m.ecran(h); }); };
  M.ouvre = v => { M.poseVue(v); showScreen('evt'); };
  // Le programme, en haut de l'ecran Evenements.
  function programme() {
    const h = document.getElementById('evt-box'); if (!h) return;
    h.hidden = !M.S || M.now() >= M.S.fin; if (h.hidden || !actif('events')) return;
    M.charge().then(m => { if (m && actif('events')) m.programme(h); });
  }
  M.programme = programme;
  // Les week-ends deja montres par le programme ne sont pas repetes dans le calendrier.
  M.cache = iso => PROG.includes(iso) && !!M.S;

  // ── Bandeau d'accueil ──
  function accueil() {
    const el = document.getElementById('evt-home'); if (!el) return;
    const S = M.S, t = M.now(); let x = null;
    if (S && t < S.fin) {
      const c = S.coupe, s = S.saison;
      if (t < OUV) x = [T('Samedi, « Le tour du Bénin » commence. Puis un nouvel événement chaque week-end de janvier.', '"The tour of Benin" starts on Saturday. Then a new event every weekend in January.'), T('Le programme', 'The programme'), ''];
      else if (c && ['appel', 'tirage', 'jeu', 'pause'].includes(c.et)) x = [c.ma ? T('La Coupe Ludo est en direct, ta table t\'attend.', 'The Ludo Cup is live, your table is waiting.') : T('La Coupe Ludo est en direct.', 'The Ludo Cup is live.'), T('J\'y vais', 'Go'), 'coupe'];
      else if (S.tour && S.tour.phase === 'live' && (S.tour.peut || !S.tour.m?.fin)) x = [T('La tour du robot est ouverte jusqu\'à dimanche minuit. Jusqu\'à quel étage iras-tu ?', 'The robot tower is open until midnight on Sunday. How high will you climb?'), T('J\'y vais', 'Go'), 'tour'];
      else if (c && c.et === 'ins' && !c.ins && t >= c.depart - 2 * JOUR && t < c.depart - 16 * 3_600_000) x = [T(`Coupe Ludo samedi à 16 h, heure du Bénin. ${c.n} inscrit${c.n > 1 ? 's' : ''}, l'entrée est gratuite.`, `Ludo Cup on Saturday at 4 pm, Benin time. ${c.n} signed up, free entry.`), T('Je m\'inscris', 'Sign up'), 'coupe'];
      else if (c && c.et === 'ins' && t >= c.depart - 16 * 3_600_000 && t < c.depart) x = [c.ins ? T('Coupe Ludo aujourd\'hui à 16 h (heure du Bénin). Ta place est réservée.', 'Ludo Cup today at 4 pm (Benin time). Your seat is booked.') : T(`Coupe Ludo aujourd'hui à 16 h, heure du Bénin. ${c.n} inscrit${c.n > 1 ? 's' : ''}, l'entrée est gratuite.`, `Ludo Cup today at 4 pm, Benin time. ${c.n} signed up, free entry.`), c.ins ? T('Voir', 'View') : T('Je m\'inscris', 'Sign up'), 'coupe'];
      else if (S.echecs && S.echecs.phase === 'live' && !S.echecs.deux.res) x = [T('Le problème d\'échecs du dimanche : un mat en 2, une seule tentative, avant minuit.', 'The Sunday chess problem: a mate in 2, one attempt only, before midnight.'), T('J\'y vais', 'Go'), 'echecs'];
      else if (S.chasse && S.chasse.phase === 'live' && !S.chasse.fini) x = [T('Chasse au trésor : cinq mots à trouver avant minuit.', 'Treasure hunt: five words to find before midnight.'), T('J\'y vais', 'Go'), 'chasse'];
      else if (s && s.cible != null) { const n = s.p[s.cible]; x = [T(`Carte postale ${DE[s.cible]} : ${n} partie${n > 1 ? 's' : ''} sur ${s.but}. Tous les jeux comptent.`, `${LIEUX[s.cible]} postcard: ${n} of ${s.but} games. Every game counts.`), T('Ma carte', 'My card'), 'saison']; }
    }
    el.hidden = !x; if (!x) return;
    el.innerHTML = `<span class="hk-home-t">${_escHtml(x[0])}</span><button type="button" class="hk-home-go">${_escHtml(x[1])}</button>`;
    el.querySelector('button').addEventListener('click', () => (x[2] ? M.ouvre(x[2]) : showScreen('events')));
  }

  // ── Avis courts (en haut) et appel de la Coupe (en bas, reste affiche) ──
  function avis(titre, sous, vue) {
    let e = document.getElementById('evt-toast');
    if (!e) { e = document.createElement('div'); e.id = 'evt-toast'; e.className = 'bingo-toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.onclick = () => { e.classList.remove('on'); if (vue) aller(vue); };
    e.innerHTML = `<b>${_escHtml(titre)}</b><span>${_escHtml(sous || '')}</span>`;
    e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
    clearTimeout(e._h); e._h = setTimeout(() => e.classList.remove('on'), 4600);
  }
  M.avis = avis;
  // Aller a un evenement depuis n'importe ou : une partie ouverte est d'abord quittee, avec l'accord du joueur.
  async function aller(vue) {
    const jeu = actif('game') || actif('waiting'), quiz = actif('trivia-game') || actif('trivia-waiting');
    if ((jeu && gameActive) || quiz) {
      const ok = await _slateConfirm({ title: T('Quitter la partie ?', 'Leave the game?'), text: T('Ta partie en cours sera abandonnée.', 'Your current game will be abandoned.'), ok: T('Quitter', 'Leave'), cancel: T('Rester', 'Stay') });
      if (!ok) return;
    }
    if (jeu) goToHome(); else if (quiz) goToTriviaHome();
    alerte(null); M.ouvre(vue);
  }
  M.aller = aller;
  let appelT = 0;
  function alerte(titre, sous, vue) {
    let e = document.getElementById('evt-alerte'); clearTimeout(appelT);
    if (!titre) { e?.remove(); return; }
    if (!e) { e = document.createElement('div'); e.id = 'evt-alerte'; e.setAttribute('role', 'alert'); document.body.appendChild(e); }
    e.innerHTML = `<span><b>${_escHtml(titre)}</b>${_escHtml(sous || '')}</span><button type="button" class="go">${_escHtml(T('J\'y vais', 'Go'))}</button><button type="button" class="x" aria-label="${_escHtml(T('Fermer', 'Close'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    e.querySelector('.go').onclick = () => aller(vue); e.querySelector('.x').onclick = () => alerte(null);
    appelT = setTimeout(() => alerte(null), 90_000);
  }
  M.alerte = alerte;

  function evenement(ev) {
    if (!ev) return;
    // L'ecran ouvert joue lui-meme la scene ; sinon un avis suffit, la scene attendra.
    const pris = M.mod?.evenement(ev); if (!pris) M.pose(ev.state);
    const ici = M.mod?.dansCoupe();
    if (ev.type === 'pas') {
      if (pris) return;
      const but = M.S?.saison?.but || 10, lieu = LIEUX[ev.carte], suite = [3, 6, 10].find(k => k > ev.n);
      if (ev.tout) { avis(T('Tour du Bénin terminé !', 'Tour of Benin complete!'), T('Titre, fond d\'écran et 200 Libs. Viens voir ton carnet.', 'Title, wallpaper and 200 Libs. Come and see your notebook.'), 'saison'); M.son('level-up'); }
      else if (ev.gagnee) { avis(T(`Carte postale ${DE[ev.carte]} gagnée`, `${lieu} postcard won`), T('60 Libs, et une carte à retourner.', '60 Libs, and a card to flip.'), 'saison'); M.son('stamp'); }
      else { avis(`${lieu} : ${T(`${ev.n} sur ${but}`, `${ev.n} of ${but}`)}`, ev.libs ? T(`Palier atteint : +${ev.libs} Libs`, `Step reached: +${ev.libs} Libs`) : suite === 10 ? T(`Encore ${suite - ev.n} pour la carte postale`, `${suite - ev.n} more for the postcard`) : T(`Encore ${suite - ev.n} pour ${suite === 3 ? 20 : 40} Libs`, `${suite - ev.n} more for ${suite === 3 ? 20 : 40} Libs`), 'saison'); if (ev.libs) M.son('coin'); }
    } else if (ev.type === 'annulee') avis(T('Coupe Ludo annulée', 'Ludo Cup cancelled'), T(`Pas assez de joueurs présents. ${ev.libs} Libs pour toi.`, `Not enough players showed up. ${ev.libs} Libs for you.`), 'coupe');
    else if (ici) return;
    else if (ev.type === 'appel') { alerte(T('La Coupe Ludo commence', 'The Ludo Cup is starting'), T('C\'est l\'appel, viens garder ta place.', 'Roll call: come and keep your seat.'), 'coupe'); M.son('notify'); }
    else if (ev.type === 'tirage') alerte(T('Le tirage au sort est fait', 'The draw is done'), T('Ta table ouvre dans quelques secondes.', 'Your table opens in a few seconds.'), 'coupe');
    else if (ev.type === 'table') { alerte(T('Ta table de Ludo t\'attend', 'Your Ludo table is waiting'), T('Sans toi, un robot joue à ta place.', 'Without you, a robot plays in your seat.'), 'coupe'); M.son('notify'); }
    else if (ev.type === 'qualifie') { alerte(T('Tu passes au tour suivant !', 'You are through to the next round!'), T('La prochaine table ouvre dans un instant.', 'The next table opens in a moment.'), 'coupe'); M.son('success'); }
    else if (ev.type === 'podium') avis(T('La Coupe Ludo est finie', 'The Ludo Cup is over'), ev.place && ev.place < 5 ? T(`Tu finis à la place ${ev.place}. Viens voir le podium.`, `You finished in place ${ev.place}. Come and see the podium.`) : T('Viens voir le podium.', 'Come and see the podium.'), 'coupe');
  }

  // ── Parties de la tour du robot, dans l'ecran de jeu ──
  function jeu(etage) {
    M.tour = etage || 0; const g = document.getElementById('screen-game'); if (!g) return;
    g.classList.toggle('evt-tour', !!M.tour); if (M.tour) libelles();
  }
  function libelles() {
    const b = document.getElementById('btn-menu'), l = document.getElementById('label-y');
    if (b) b.textContent = T('Retour à la tour', 'Back to the tower');
    if (l) { const n = /\(.+\)/.exec(l.textContent); l.textContent = T(`Étage ${M.tour}`, `Floor ${M.tour}`) + (n ? ' ' + n[0] : ''); }
  }
  // goToHome() : une partie de la tour ramene a la tour.
  M.finJeu = () => {
    if (!M.tour) return null;
    jeu(0); M.poseVue('tour');
    const b = document.getElementById('btn-menu'); if (b) b.textContent = t().btnMenu;
    return 'evt';
  };
  M.txtQuitte = () => (M.tour && gameActive ? T('Si tu as déjà joué un coup, partir compte comme une défaite : tu perds une vie.', 'If you have already made a move, leaving counts as a loss: you lose a life.') : null);
  socket.on('game-start', d => jeu(d && d.tour));
  socket.on('reconnect-success', d => jeu(d && d.tour));

  // ── Etat du serveur ──
  const maj = () => { if (M.mod) M.mod.maj(); if (actif('events')) { programme(); } };
  socket.on('evt-state', v => { const neuf = !M.S; M.pose(v); maj(); if (neuf && actif('events')) window._evCal?.render(); });
  socket.on('evt-coupe', v => { if (!v || !M.S) return; if (v.now) M.dec = v.now - Date.now(); M.S.coupe = Object.assign(M.S.coupe || {}, v); accueil(); maj(); });
  socket.on('evt-event', evenement);
  socket.on('evt-tour-refus', d => { M.pose(d && d.state); if (M.mod) M.mod.refus((d && d.err) || 'erreur'); });
  socket.on('evt-changed', () => setTimeout(M.get, 200 + Math.random() * 2500)); // pas tout le monde a la meme seconde
  socket.on('connect', () => { M.get(); M.mod?.reprise(); });
  if (socket.connected) M.get();
  setInterval(() => { if (!document.hidden) accueil(); }, 60_000);
  window._evtApply = () => { accueil(); if (M.tour) libelles(); if (M.S) M.get(); if (M.mod) M.mod.langue(); if (actif('events')) programme(); };

  // Liens directs (rappels de la Coupe) : /#coupe, /#saison, /#tour, /#echecs, /#tresor
  const LIENS = { '#coupe': 'coupe', '#saison': 'saison', '#tour': 'tour', '#echecs': 'echecs', '#tresor': 'chasse' };
  function lien() { const v = LIENS[location.hash]; if (!v) return; try { history.replaceState(null, '', location.pathname + location.search); } catch {} M.ouvre(v); }
  addEventListener('hashchange', lien);
  if (LIENS[location.hash]) lien();
  else if (actif('evt')) M.enter();
  M.JOUR = JOUR; M.OUV = OUV; M.LIEUX = LIEUX; M.DE = DE;
})();
