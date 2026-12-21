/* QG d'entrainement : ecran d'entrainement sur le Fichier du Directeur (15 dossiers, 6 activites, etoiles, mission du jour).
   - Ecran #screen-qg (hote dans index.html), rendu dans un shadow DOM (comme Undercover) : style dans qg.css, theme Cahier/Ardoise.
   - Banque de questions : qg-data.js, chargee a la premiere ouverture (window.QG_DATA). Les questions « live » expirent seules.
   - Progression (etoiles, questions ratees, serie de jours, mission du jour) : localStorage `libero_qg`.
   - Etat de l'ecran et de la partie en cours (question, ordre des choix, chrono) : sessionStorage `libero_qg_state`, donc un F5
     revient exactement au meme endroit.
   - XP et Libs : calcules par le SERVEUR (socket 'qg-result' -> 'qg-reward'), jamais par le navigateur. */
(function () {
  'use strict';
  if (typeof socket === 'undefined') return;
  const PK = 'libero_qg', SK = 'libero_qg_state';
  const IDS = ['pays', 'nobel', 'oscars', 'peintures', 'litt', 'ballon', 'mondial', 'jo', 'sportifs', 'nba', 'inventions', 'geo', 'orgs', 'guerres', 'unesco'];
  const TIME_LIMIT = 20000, EXAM_STARS = 8, STALE_DAYS = 90, GRADE_STARS = [0, 3, 8, 15, 25, 38];
  const L = () => (typeof currentLang !== 'undefined' && currentLang === 'en') ? 'en' : 'fr';

  const TX = {
    fr: {
      title: 'QG d’entraînement', back: 'Retour', eyebrow: 'Fichier du Directeur, édition 2026', h1: 'Le QG d’entraînement',
      lead: 'Quiz, associations, chronologies et fiches pour apprendre le Fichier du Directeur, sans pression. Tu rates, tu corriges, tu reviens plus fort.',
      mission: 'Mission du jour', missionDone: 'Mission accomplie', exam: 'Examen du directeur', examLock: 'Examen verrouillé',
      verified: 'Données vérifiées le {d}', siteLvl: 'Niveau {n}', toNext: '{n} étoiles pour devenir {g}', maxLvl: 'Grade maximum atteint',
      streak: 'jours de suite', stars: 'étoiles', toReview: 'à revoir', resume: 'Reprendre ta partie', resumeBtn: 'Reprendre',
      all: 'Tous', monde: 'Monde', culture: 'Culture et sciences', sport: 'Sport',
      secDos: 'Les 15 dossiers', secDosH: 'un tiroir par thème', cards: 'fiches', actu: 'Actu', upd: 'Mis à jour',
      g0: 'Élève', g1: 'Délégué de classe', g2: 'Surveillant général', g3: 'Professeur', g4: 'Censeur', g5: 'Directeur',
      dFacts: '{n} fiches', dCheck: 'Vérifié le {d}', dUpd: '{n} mises à jour 2026', dSrc: 'Fichier du Directeur, édition corrigée',
      secActs: 'Activités', secActsH: 'choisis ton exercice', secWeak: 'À retravailler', secWeakH: 'tes dernières erreurs', weakNone: 'Aucune erreur récente sur ce dossier.', weakBtn: 'Retravailler',
      timerOpt: 'Chrono de 20 secondes sur le quiz éclair', best: 'Meilleur : {n} %',
      aqcm: 'Quiz éclair', aqcmD: 'Jusqu’à 8 questions, 4 choix.', avf: 'Vrai ou faux', avfD: 'Jusqu’à 10 affirmations, tu tranches vite.',
      aassoc: 'Associer', aassocD: 'Relie 5 paires.', aordre: 'Remettre dans l’ordre', aordreD: 'Classe 5 repères du plus ancien au plus récent.',
      apm: 'Plus ou moins', apmD: '8 duels : lequel est le plus grand ?', afiches: 'Fiches de révision', afichesD: 'Retourne les cartes et note ce que tu savais.',
      quizK: 'Question', exitT: 'Quitter la partie ?', exitP: 'Tu perdras la progression de cette partie.', stay: 'Rester', leave: 'Quitter',
      next: 'Suivant', seeRes: 'Voir mon bulletin', okT: 'Bonne réponse', koT: 'Correction', timeT: 'Temps écoulé', rightAns: 'Bonne réponse : {a}',
      proposed: 'Réponse proposée', tTrue: 'Vrai', tFalse: 'Faux', assocHint: 'Touche un élément à gauche, puis son pair à droite.', validate: 'Valider', undo: 'Tout défaire',
      ordHint: 'Touche les cartes dans l’ordre, du plus ancien au plus récent.', ordUndo: 'Annuler le dernier', ordCorrect: 'Ordre correct',
      flipHint: 'Touche la carte pour la retourner.', knew: 'Je savais', again: 'À revoir', recto: 'Question', verso: 'Réponse',
      bull: 'Bulletin', onTwenty: '/ 20', gainXp: '+{n} XP', gainLibs: '+{n} Libs', gainStreak: 'Série : {n} jours', newStar: 'Nouvelle étoile sur ce dossier', newGrade: 'Nouveau grade : {g}',
      missedT: 'À revoir', replay: 'Rejouer', backDos: 'Retour au dossier', backHub: 'Retour au QG', share: 'Partager mon bulletin',
      s3: 'Excellent', s2: 'Très bien', s1: 'Bien', s0: 'À refaire',
      ap3: 'Excellent travail, le directeur est fier de toi.', ap2: 'Très bien, encore un effort pour la perfection.', ap1: 'Bien, tu progresses. Relis tes erreurs.', ap0: 'Courage, tout le monde commence ici.', ap01: 'Peut mieux faire : passe par les fiches puis reviens.',
      kMission: 'Mission du jour', kExam: 'Examen du directeur', kReview: 'Révision',
      srvNoname: 'Choisis un pseudo dans ton profil pour gagner de l’XP et des Libs.', srvCap: 'Plafond d’XP du jour atteint : tu continues à progresser, sans XP en plus.', srvMission: 'Mission du jour validée.',
      loading: 'Chargement des fiches...', loadErr: 'Impossible de charger les fiches. Vérifie ta connexion.', retry: 'Réessayer',
      shareTxt: 'J’ai eu {n}/20 au QG d’entraînement de Libero’s Multi ({t}).', shared: 'Texte copié, colle-le où tu veux.',
      homeT: 'QG d’entraînement', homeS: 'Quiz, fiches et mission du jour', homeStars: '{n} étoiles', homeNew: 'Nouveau'
    },
    en: {
      title: 'Training HQ', back: 'Back', eyebrow: 'The Director’s File, 2026 edition', h1: 'The Training HQ',
      lead: 'Quizzes, matching, timelines and flashcards to learn the Director’s File, no pressure. You miss, you fix it, you come back stronger.',
      mission: 'Daily mission', missionDone: 'Mission complete', exam: 'Director’s exam', examLock: 'Exam locked',
      verified: 'Data checked on {d}', siteLvl: 'Level {n}', toNext: '{n} stars to become {g}', maxLvl: 'Top rank reached',
      streak: 'days in a row', stars: 'stars', toReview: 'to review', resume: 'Resume your game', resumeBtn: 'Resume',
      all: 'All', monde: 'World', culture: 'Culture and science', sport: 'Sport',
      secDos: 'The 15 dossiers', secDosH: 'one drawer per topic', cards: 'cards', actu: 'News', upd: 'Updated',
      g0: 'Pupil', g1: 'Class rep', g2: 'Head monitor', g3: 'Teacher', g4: 'Deputy head', g5: 'Principal',
      dFacts: '{n} cards', dCheck: 'Checked on {d}', dUpd: '{n} updates in 2026', dSrc: 'Director’s File, corrected edition',
      secActs: 'Activities', secActsH: 'pick your exercise', secWeak: 'To work on', secWeakH: 'your latest mistakes', weakNone: 'No recent mistakes in this dossier.', weakBtn: 'Work on it',
      timerOpt: '20-second timer on the lightning quiz', best: 'Best: {n}%',
      aqcm: 'Lightning quiz', aqcmD: 'Up to 8 questions, 4 choices.', avf: 'True or false', avfD: 'Up to 10 statements, decide fast.',
      aassoc: 'Match up', aassocD: 'Link 5 pairs.', aordre: 'Put in order', aordreD: 'Sort 5 landmarks from oldest to newest.',
      apm: 'Higher or lower', apmD: '8 duels: which one is bigger?', afiches: 'Flashcards', afichesD: 'Flip the cards and note what you knew.',
      quizK: 'Question', exitT: 'Leave the game?', exitP: 'You will lose this game’s progress.', stay: 'Stay', leave: 'Leave',
      next: 'Next', seeRes: 'See my report', okT: 'Correct', koT: 'Correction', timeT: 'Time is up', rightAns: 'Right answer: {a}',
      proposed: 'Proposed answer', tTrue: 'True', tFalse: 'False', assocHint: 'Tap an item on the left, then its match on the right.', validate: 'Check', undo: 'Undo all',
      ordHint: 'Tap the cards in order, oldest first.', ordUndo: 'Undo last', ordCorrect: 'Correct order',
      flipHint: 'Tap the card to flip it.', knew: 'I knew it', again: 'Review again', recto: 'Question', verso: 'Answer',
      bull: 'Report card', onTwenty: '/ 20', gainXp: '+{n} XP', gainLibs: '+{n} Libs', gainStreak: 'Streak: {n} days', newStar: 'New star on this dossier', newGrade: 'New rank: {g}',
      missedT: 'To review', replay: 'Play again', backDos: 'Back to the dossier', backHub: 'Back to HQ', share: 'Share my report',
      s3: 'Excellent', s2: 'Very good', s1: 'Good', s0: 'Redo',
      ap3: 'Excellent work, the principal is proud of you.', ap2: 'Very good, one more push for perfection.', ap1: 'Good, you are improving. Reread your mistakes.', ap0: 'Keep going, everyone starts here.', ap01: 'Could do better: go through the cards and come back.',
      kMission: 'Daily mission', kExam: 'Director’s exam', kReview: 'Review',
      srvNoname: 'Pick a username in your profile to earn XP and Libs.', srvCap: 'Daily XP cap reached: you keep progressing, without extra XP.', srvMission: 'Daily mission complete.',
      loading: 'Loading the cards...', loadErr: 'Could not load the cards. Check your connection.', retry: 'Try again',
      shareTxt: 'I scored {n}/20 at the Training HQ of Libero’s Multi ({t}).', shared: 'Text copied, paste it anywhere.',
      homeT: 'Training HQ', homeS: 'Quizzes, flashcards and a daily mission', homeStars: '{n} stars', homeNew: 'New'
    }
  };
  const t = (k, v) => { let s = TX[L()][k]; if (s == null) s = TX.fr[k]; if (s == null) s = k; if (v) Object.keys(v).forEach(x => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
  const tr = x => Array.isArray(x) ? x[L() === 'fr' ? 0 : 1] : x;
  const esc = s => (typeof _escHtml === 'function' ? _escHtml(String(s)) : String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const numfmt = n => n.toLocaleString(L() === 'fr' ? 'fr-FR' : 'en-US');
  const toast = m => { try { showCursorSnakeToast(m); } catch {} };
  const snd = n => { try { window._sound?.play(n); } catch {} };

  // ── Icones dessinees (aucun emoji) ──
  const IC = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a4 4 0 0 0 4-4c0-5-4.5-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4zM4 16a4 4 0 0 1 4-4h10"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 4.7h-5L8 10zM12 3v4M20.5 9.5L16 10M18 19l-3.5-4.3M6 19l3.5-4.3M3.5 9.5L8 10"/>',
    cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
    rings: '<circle cx="7" cy="9" r="3.2"/><circle cx="12" cy="9" r="3.2"/><circle cx="17" cy="9" r="3.2"/><circle cx="9.5" cy="14" r="3.2"/><circle cx="14.5" cy="14" r="3.2"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8.5 3l3.5 7M15.5 3L12 10M12 12.5v5"/>',
    hoop: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.5 5.5c3 3 3 10 0 13M18.5 5.5c-3 3-3 10 0 13"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    peak: '<path d="M3 20l6-11 4 6 2-3 6 8zM14.5 8.5l1.5-2.5"/>',
    hall: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M3 10l9-6 9 6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    arch: '<path d="M4 21v-9a8 8 0 0 1 16 0v9M2 21h20M9 21v-6a3 3 0 0 1 6 0v6"/>',
    bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    vf: '<path d="M3 8l3 3 5-6M14 14l6 6M20 14l-6 6"/>',
    link: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6.5l8 11M8 17.5l8-11"/>',
    steps: '<circle cx="5" cy="6" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="18" r="1.6"/><path d="M10 6h10M10 12h10M10 18h10"/>',
    updown: '<path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/>',
    cards: '<rect x="3" y="7" width="14" height="12" rx="1.5"/><path d="M7 4h14v12"/>',
    share: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12l5 5 9-10"/>', cross: '<path d="M6 6l12 12M18 6L6 18"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>', pencil: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>'
  };
  const ico = (n, c) => '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>';
  const ACT_IC = { qcm: 'bolt', vf: 'vf', assoc: 'link', ordre: 'steps', pm: 'updown', fiches: 'cards' };

  // ── Etat ──
  let host = null, root = null, wrap = null, DB = null, DOS = null, BANK = null, ITEM = null, loadP = null, lastSig = '', ready = false;
  let P = { q: {}, best: {}, streak: 0, lastDay: '', mission: '', timer: true };
  let S = { view: 'hub', dos: null, filter: 'all', run: null, res: null, modal: null };
  try { Object.assign(P, JSON.parse(localStorage.getItem(PK) || '{}')); } catch {}
  try { Object.assign(S, JSON.parse(sessionStorage.getItem(SK) || '{}')); } catch {}
  const saveP = () => { try { localStorage.setItem(PK, JSON.stringify(P)); } catch {} };
  const saveS = () => { try { sessionStorage.setItem(SK, JSON.stringify(S)); } catch {} };
  const ymd = d => { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  const today = () => ymd(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return ymd(d); };
  const vdate = () => (L() === 'fr' ? DB.VERIFIED_FR : DB.VERIFIED_EN);

  // Une question d'actualite non re-verifiee depuis 90 jours disparait toute seule.
  const fresh = it => it.tag !== 'live' || (Date.now() - Date.parse(DB.VERIFIED_ISO + 'T12:00:00')) / 86400000 <= STALE_DAYS;
  const usable = id => !!ITEM[id] && fresh(ITEM[id]);
  const itemsOf = dos => BANK[dos].items.filter(fresh);
  const allIds = () => Object.keys(ITEM).filter(usable);
  const D = id => DOS.find(d => d.id === id);

  const pctToStars = p => p >= 90 ? 3 : p >= 80 ? 2 : p >= 60 ? 1 : 0;
  function dStars(id) { let m = 0; Object.keys(P.best).forEach(k => { if (k.indexOf(id + ':') === 0) m = Math.max(m, P.best[k]); }); return pctToStars(m); }
  const totalStars = () => IDS.reduce((a, id) => a + dStars(id), 0);
  const dProgress = id => { const its = itemsOf(id); return its.length ? Math.round(its.filter(it => (P.q[it.id] || {}).ok > 0).length / its.length * 100) : 0; };
  const reviewIds = dos => allIds().filter(id => { const q = P.q[id]; return q && q.last === 0 && (!dos || ITEM[id].dos === dos); });
  const gradeIdx = stars => { let g = 0; GRADE_STARS.forEach((v, i) => { if (stars >= v) g = i; }); return g; };
  const starsHtml = n => { let h = ''; for (let i = 0; i < 3; i++) h += '<svg class="' + (i < n ? 'on' : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + IC.star + '</svg>'; return '<span class="stars" role="img" aria-label="' + n + '/3 ' + t('stars') + '">' + h + '</span>'; };

  // ── Hasard ──
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, rnd) { const r = rnd || Math.random; const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ── Creation des parties ──
  function prioritized(ids, n) { const sc = id => { const q = P.q[id]; return (q ? (q.last === 0 ? 0 : 2) : 1) + Math.random(); }; return ids.slice().sort((a, b) => sc(a) - sc(b)).slice(0, n); }
  const mkQcm = (ids, extra) => Object.assign({ act: 'qcm', ids: ids, ord: ids.map(() => shuffle([0, 1, 2, 3])), i: 0, score: 0, log: [], ph: 'q', sel: null, t0: Date.now() }, extra || {});
  function startRun(act, dos, kind) {
    let run;
    if (kind === 'mission') run = mkQcm(shuffle(allIds(), mulberry(hashStr('mission' + today()))).slice(0, 5), { kind: 'mission', dos: null });
    else if (kind === 'exam') run = mkQcm(shuffle(allIds()).slice(0, 15), { kind: 'exam', dos: null });
    else if (kind === 'review') { const pool = reviewIds(dos || null); if (!pool.length) return; run = mkQcm(shuffle(pool).slice(0, 8), { kind: 'review', dos: dos || null }); }
    else if (act === 'qcm') { const ids = itemsOf(dos).map(i => i.id); run = mkQcm(prioritized(ids, Math.min(8, ids.length)), { dos: dos }); }
    else if (act === 'vf') {
      const ids = prioritized(itemsOf(dos).map(i => i.id), Math.min(10, itemsOf(dos).length));
      run = { act: 'vf', dos: dos, ids: ids, truth: ids.map(() => Math.random() < 0.5), wi: ids.map(() => Math.floor(Math.random() * 3)), i: 0, score: 0, log: [], ph: 'q', sel: null };
    } else if (act === 'assoc') {
      const n = Math.min(5, BANK[dos].pairs.length);
      run = { act: 'assoc', dos: dos, idx: shuffle(BANK[dos].pairs.map((p, i) => i)).slice(0, n), right: shuffle(Array.from({ length: n }, (_, i) => i)), links: {}, selL: null, ph: 'q', score: 0 };
    } else if (act === 'ordre') {
      const ch = BANK[dos].chrono, n = Math.min(5, ch.length), idx = shuffle(ch.map((p, i) => i)).slice(0, n);
      const sorted = idx.slice().sort((a, b) => ch[a].y - ch[b].y); let disp = shuffle(idx), g = 0;
      while (disp.join() === sorted.join() && g++ < 20) disp = shuffle(idx);
      run = { act: 'ordre', dos: dos, idx: disp, pick: [], ph: 'q', score: 0 };
    } else if (act === 'pm') {
      const sets = BANK[dos].nums, si = Math.floor(Math.random() * sets.length), its = sets[si].items, pairs = []; let g = 0;
      while (pairs.length < 8 && g++ < 200) {
        const a = Math.floor(Math.random() * its.length), b = Math.floor(Math.random() * its.length);
        if (a === b || its[a].v === its[b].v) continue;
        if (pairs.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))) continue;
        pairs.push([a, b]);
      }
      run = { act: 'pm', dos: dos, set: si, pairs: pairs, i: 0, score: 0, ph: 'q', sel: null };
    } else if (act === 'fiches') {
      const ids = prioritized(itemsOf(dos).map(i => i.id), Math.min(10, itemsOf(dos).length));
      run = { act: 'fiches', dos: dos, ids: ids, i: 0, score: 0, flip: false, log: [] };
    }
    if (!run) return;
    S.run = run; S.res = null; S.view = 'run'; S.modal = null; if (dos) S.dos = dos; render();
  }

  // ── Reponses ──
  function markQ(id, ok) { const q = P.q[id] || (P.q[id] = { ok: 0, ko: 0, last: 1 }); if (ok) q.ok++; else q.ko++; q.last = ok ? 1 : 0; saveP(); }
  function answerQcm(k) { const r = S.run; if (!r || r.ph !== 'q') return; const ok = k === 0; markQ(r.ids[r.i], ok); r.log.push({ id: r.ids[r.i], ok: ok }); if (ok) r.score++; r.ph = 'fb'; r.sel = k; snd(ok ? 'pop' : 'error'); render(); }
  function answerVf(says) { const r = S.run; if (!r || r.ph !== 'q') return; const ok = says === r.truth[r.i]; markQ(r.ids[r.i], ok); r.log.push({ id: r.ids[r.i], ok: ok }); if (ok) r.score++; r.ph = 'fb'; r.sel = says; snd(ok ? 'pop' : 'error'); render(); }
  function nextStep() {
    const r = S.run; if (!r) return;
    if (r.act === 'qcm' || r.act === 'vf' || r.act === 'pm' || r.act === 'fiches') {
      const total = r.act === 'pm' ? r.pairs.length : r.ids.length;
      if (r.i + 1 >= total) return finish();
      r.i++; r.ph = 'q'; r.sel = null; r.flip = false; r.t0 = Date.now(); render();
    } else finish();
  }
  function assocValidate() { const r = S.run; if (r.ph !== 'q' || Object.keys(r.links).length < r.idx.length) return; let s = 0; r.idx.forEach((pi, li) => { if (r.right[r.links[li]] === li) s++; }); r.score = s; r.ph = 'fb'; snd(s === r.idx.length ? 'pop' : 'error'); render(); }
  function ordValidate() {
    const r = S.run, ch = BANK[r.dos].chrono; if (r.ph !== 'q' || r.pick.length < r.idx.length) return;
    const sorted = r.idx.slice().sort((a, b) => ch[a].y - ch[b].y); let s = 0; r.pick.forEach((pos, rank) => { if (r.idx[pos] === sorted[rank]) s++; });
    r.score = s; r.ph = 'fb'; snd(s === r.idx.length ? 'pop' : 'error'); render();
  }
  function pmPick(side) { const r = S.run; if (r.ph !== 'q') return; const set = BANK[r.dos].nums[r.set].items, pr = r.pairs[r.i]; const hi = set[pr[0]].v > set[pr[1]].v ? 0 : 1; if (side === hi) r.score++; r.sel = side; r.ph = 'fb'; snd(side === hi ? 'pop' : 'error'); render(); }
  function fichesRate(know) { const r = S.run, id = r.ids[r.i]; markQ(id, know); r.log.push({ id: id, ok: know }); if (know) r.score++; nextStep(); }

  function finish() {
    const r = S.run; let total; const score = r.score;
    if (r.act === 'assoc' || r.act === 'ordre') total = r.idx.length; else if (r.act === 'pm') total = r.pairs.length; else total = r.ids.length;
    const pct = total ? Math.round(score / total * 100) : 0, note = Math.round(pct / 100 * 20);
    const key = r.kind ? r.kind : r.dos + ':' + r.act;
    const gBefore = gradeIdx(totalStars()), sBefore = r.dos ? dStars(r.dos) : 0;
    P.best[key] = Math.max(P.best[key] || 0, pct);
    if (P.lastDay !== today()) { P.streak = (P.lastDay === yesterday()) ? P.streak + 1 : 1; P.lastDay = today(); }
    if (r.kind === 'mission') P.mission = today();
    saveP();
    const gAfter = gradeIdx(totalStars());
    S.res = { act: r.act, dos: r.dos, kind: r.kind || null, score: score, total: total, pct: pct, note: note, streak: P.streak, missed: (r.log || []).filter(x => !x.ok).map(x => x.id),
              newStar: r.dos ? dStars(r.dos) > sBefore : false, newGrade: gAfter > gBefore ? gAfter : -1, srv: null };
    S.run = null; S.view = 'result';
    try { if (socket.connected) socket.emit('qg-result', { playerId: getPlayerId(), dos: r.dos, act: r.act, kind: r.kind || null, score: score, total: total }); } catch {}
    if (pct >= 90) { try { window._celebrate && window._celebrate({ sound: 'success' }); } catch {} } else if (pct >= 60) snd('success');
    render(); drawHome();
  }
  socket.on('qg-reward', d => { if (S.res) { S.res.srv = d || {}; if (S.view === 'result' && ready) render(); } if (d && d.libs) snd('coin'); });

  // ── Rendu : accueil du QG ──
  function topBar(back, title) { return '<div class="top"><button class="iconbtn" data-a="' + back + '" aria-label="' + t('back') + '">' + ico('back') + '</button><h2>' + esc(title || t('title')) + '</h2></div>'; }
  function actName(a) { return t('a' + a); }
  function runTitle(r) { return r.kind === 'mission' ? t('kMission') : r.kind === 'exam' ? t('kExam') : r.kind === 'review' ? t('kReview') : tr(D(r.dos).t) + ' / ' + actName(r.act); }
  function heroHtml() {
    const stars = totalStars(), g = gradeIdx(stars), next = GRADE_STARS[g + 1], done = P.mission === today(), lockedExam = stars < EXAM_STARS;
    const pctG = next ? Math.round((stars - GRADE_STARS[g]) / (next - GRADE_STARS[g]) * 100) : 100;
    const lvl = window._myLevel ? '<span>' + t('siteLvl', { n: window._myLevel }) + '</span>' : '<span></span>';
    return '<section class="hero" aria-label="' + t('h1') + '"><div class="hero-grid"><div>' +
      '<div class="eyebrow">' + t('eyebrow') + '</div><h1>' + t('h1') + '</h1>' +
      '<svg class="chalkline" viewBox="0 0 260 10" aria-hidden="true"><path d="M2 6c40-6 80 3 120-1s90 4 136-2" fill="none" stroke="#ffe169" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>' +
      '<p>' + t('lead') + '</p><div class="row">' +
      '<button class="btn chalk" data-a="mission"' + (done ? ' disabled' : '') + '>' + ico('target') + (done ? t('missionDone') : t('mission')) + '</button>' +
      '<button class="btn ghost" data-a="exam"' + (lockedExam ? ' disabled' : '') + '>' + ico(lockedExam ? 'lock' : 'cap') + (lockedExam ? t('examLock') : t('exam')) + '</button></div>' +
      '<div class="stampline">' + ico('check') + t('verified', { d: vdate() }) + '</div></div>' +
      '<div class="agent"><div class="lv">' + lvl + '</div><div class="lvn">' + t('g' + g) + '</div>' +
      '<div class="xpbar" role="progressbar" aria-valuenow="' + pctG + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pctG + '%"></i></div>' +
      '<small>' + (next ? t('toNext', { n: next - stars, g: t('g' + (g + 1)) }) : t('maxLvl')) + '</small>' +
      '<div class="astats"><div><b>' + P.streak + '</b><span>' + t('streak') + '</span></div><div><b>' + stars + '</b><span>' + t('stars') + '</span></div><div><b>' + reviewIds().length + '</b><span>' + t('toReview') + '</span></div></div></div>' +
      '</div></section>';
  }
  function resumeHtml() { if (!S.run) return ''; return '<div class="resume">' + ico('pencil') + '<div class="sp"><b>' + t('resume') + '</b><div class="muted">' + esc(runTitle(S.run)) + '</div></div><button class="btn sm" data-a="resume">' + t('resumeBtn') + '</button></div>'; }
  const hasLive = d => BANK[d.id].items.some(i => i.tag === 'live' && fresh(i));
  function drawerHtml(d) {
    return '<button class="drawer" data-a="open" data-d="' + d.id + '" data-n="' + d.n + '" style="--dc:' + d.col + '">' + ico(d.ic, 'ic') + '<b>' + esc(tr(d.t)) + '</b><small>' + esc(tr(d.s)) + '</small>' +
      '<span class="meta">' + starsHtml(dStars(d.id)) + '<small>' + itemsOf(d.id).length + ' ' + t('cards') + '</small></span><span class="bar"><i style="width:' + dProgress(d.id) + '%"></i></span>' +
      (hasLive(d) ? '<span class="tagc live">' + t('actu') + '</span>' : '') + '</button>';
  }
  function renderHub() {
    const f = S.filter, list = DOS.filter(d => f === 'all' || d.grp === f);
    return topBar('back') + heroHtml() + resumeHtml() +
      '<h3 class="sec-t">' + t('secDos') + ' <small>' + t('secDosH') + '</small></h3><div class="chips">' +
      [['all', t('all')], ['monde', t('monde')], ['culture', t('culture')], ['sport', t('sport')]].map(x => '<button class="chip" data-a="filter" data-v="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + '</button>').join('') +
      '</div><div class="drawers">' + list.map(drawerHtml).join('') + '</div>';
  }

  // ── Rendu : dossier ──
  function renderDos() {
    const d = D(S.dos);
    const acts = d.acts.map(a => {
      const b = P.best[d.id + ':' + a];
      return '<button class="act" data-a="start" data-act="' + a + '" data-d="' + d.id + '"><span class="ai">' + ico(ACT_IC[a]) + '</span><b>' + actName(a) + '</b><small>' + t('a' + a + 'D') + '</small><span class="best">' + (b != null ? t('best', { n: b }) : '') + '</span></button>';
    }).join('');
    const weak = reviewIds(d.id);
    const weakHtml = weak.length ? '<div class="weak">' + weak.slice(0, 4).map(id => '<div class="w"><span>' + esc(tr(ITEM[id].q)) + '</span></div>').join('') + '<button class="btn sm" data-a="review" data-d="' + d.id + '" style="justify-self:start">' + ico('pencil') + t('weakBtn') + ' (' + weak.length + ')</button></div>' : '<p class="muted">' + t('weakNone') + '</p>';
    const upd = itemsOf(d.id).filter(i => i.tag).length;
    return topBar('back') +
      '<div class="dhead" style="--dc:' + d.col + '"><div class="dbig"><em>' + d.n + '</em>' + ico(d.ic) + '</div><div><h1>' + esc(tr(d.t)) + '</h1><p>' + esc(tr(d.s)) + '</p>' +
      '<div class="chiprow"><span class="fact">' + ico('check') + t('dCheck', { d: vdate() }) + '</span>' + (upd ? '<span class="tagc maj">' + t('dUpd', { n: upd }) + '</span>' : '') + '<span class="fact">' + starsHtml(dStars(d.id)) + '</span></div></div></div>' +
      '<div class="muted" style="font-size:.82rem">' + t('dFacts', { n: itemsOf(d.id).length }) + ' / ' + t('dSrc') + '</div>' +
      '<h3 class="sec-t">' + t('secActs') + ' <small>' + t('secActsH') + '</small></h3><div class="acts">' + acts + '</div>' +
      '<label class="toggle"><input type="checkbox" data-a="timer"' + (P.timer ? ' checked' : '') + '> ' + t('timerOpt') + '</label>' +
      '<h3 class="sec-t">' + t('secWeak') + ' <small>' + t('secWeakH') + '</small></h3>' + weakHtml;
  }

  // ── Rendu : parties ──
  const tagHtml = it => it.tag === 'live' ? '<span class="tagc live">' + t('actu') + ' / ' + vdate() + '</span>' : it.tag === 'maj' ? '<span class="tagc maj">' + t('upd') + '</span>' : '';
  function runHead(r, total, cur) {
    const segs = []; for (let i = 0; i < total; i++) { const lg = r.log && r.log[i]; segs.push('<i class="' + (lg ? (lg.ok ? 'ok' : 'ko') : (i === cur ? 'cur' : '')) + '"></i>'); }
    return '<div class="rtop"><button class="iconbtn" data-a="quit" aria-label="' + t('back') + '">' + ico('x') + '</button><div class="segs" aria-hidden="true">' + segs.join('') + '</div><span class="rcount">' + (cur + 1) + '/' + total + '</span></div>';
  }
  const nextBtn = (r, total) => '<div class="runbtns"><button class="btn" id="nextbtn" data-a="next">' + (r.i + 1 >= total ? t('seeRes') : t('next')) + '</button></div>';
  function qcmView(r) {
    const id = r.ids[r.i], it = ITEM[id], total = r.ids.length, showTimer = P.timer && r.ph === 'q';
    const opts = r.ord[r.i].map((k, pos) => ({ k: k, pos: pos, txt: k === 0 ? it.a : it.w[k - 1] }));
    let h = '<div class="run">' + runHead(r, total, r.i) + (showTimer ? '<div class="timer" id="tbar"><i style="width:100%"></i></div>' : '') +
      '<div class="card qcard"><div class="qlabel">' + t('quizK') + ' ' + (r.i + 1) + (r.kind ? ' <span class="muted" style="font:600 .8rem var(--font-body)">' + esc(tr(D(it.dos).t)) + '</span>' : '') + '</div>' +
      '<div class="qtext">' + esc(tr(it.q)) + '</div><div class="opts">' + opts.map(o => {
        let cls = '', mark = '';
        if (r.ph === 'fb') { if (o.k === 0) { cls = 'ok'; mark = ico('check'); } else if (o.k === r.sel) { cls = 'ko'; mark = ico('cross'); } else cls = 'dim'; }
        return '<button class="opt ' + cls + '" data-a="ans" data-k="' + o.k + '"' + (r.ph === 'fb' ? ' disabled' : '') + '><span class="k">' + 'ABCD'[o.pos] + '</span><span>' + esc(tr(o.txt)) + '</span><span class="m">' + mark + '</span></button>';
      }).join('') + '</div></div>';
    if (r.ph === 'fb') {
      const ok = r.sel === 0, to = r.sel === -1;
      h += '<div class="fb ' + (ok ? 'ok' : '') + '" role="status" aria-live="polite"><div class="hd">' + (ok ? '<span class="tampon ok">' + t('okT') + '</span>' : '<span class="tampon ko">' + (to ? t('timeT') : t('koT')) + '</span>') + tagHtml(it) + '</div>' +
        (ok ? '' : '<div class="corr">' + t('rightAns', { a: esc(tr(it.a)) }) + '</div>') + '<p>' + esc(tr(it.n)) + '</p></div>' + nextBtn(r, total);
    }
    return h + '</div>';
  }
  function vfView(r) {
    const id = r.ids[r.i], it = ITEM[id], total = r.ids.length, truth = r.truth[r.i], prop = truth ? it.a : it.w[r.wi[r.i]];
    let h = '<div class="run">' + runHead(r, total, r.i) + '<div class="card qcard"><div class="qlabel">' + t('quizK') + ' ' + (r.i + 1) + '</div><div class="qtext">' + esc(tr(it.q)) + '</div>' +
      '<div class="prop"><small>' + t('proposed') + '</small><b>' + esc(tr(prop)) + '</b></div><div class="tf">';
    [[true, t('tTrue')], [false, t('tFalse')]].forEach(x => {
      let cls = '', mark = '';
      if (r.ph === 'fb') { if (x[0] === truth) { cls = 'ok'; mark = ico('check'); } else if (x[0] === r.sel) { cls = 'ko'; mark = ico('cross'); } else cls = 'dim'; }
      h += '<button class="opt ' + cls + '" data-a="vf" data-v="' + x[0] + '"' + (r.ph === 'fb' ? ' disabled' : '') + '><span>' + x[1] + ' ' + mark + '</span></button>';
    });
    h += '</div></div>';
    if (r.ph === 'fb') {
      const ok = r.sel === truth;
      h += '<div class="fb ' + (ok ? 'ok' : '') + '" role="status" aria-live="polite"><div class="hd"><span class="tampon ' + (ok ? 'ok' : 'ko') + '">' + (ok ? t('okT') : t('koT')) + '</span>' + tagHtml(it) + '</div>' +
        (truth ? '' : '<div class="corr">' + t('rightAns', { a: esc(tr(it.a)) }) + '</div>') + '<p>' + esc(tr(it.n)) + '</p></div>' + nextBtn(r, total);
    }
    return h + '</div>';
  }
  function assocView(r) {
    const PR = BANK[r.dos].pairs, n = r.idx.length, fb = r.ph === 'fb', linkedRight = {};
    Object.keys(r.links).forEach(l => { linkedRight[r.links[l]] = +l; });
    let L1 = '', R1 = '';
    r.idx.forEach((pi, li) => {
      let cls = '', hint = '';
      if (r.selL === li) cls += ' sel';
      if (fb) { const okk = r.right[r.links[li]] === li; cls += okk ? ' ok' : ' ko'; if (!okk) hint = '<small>' + esc(tr(PR[pi].r)) + '</small>'; }
      L1 += '<button class="pbtn' + cls + '" data-a="aL" data-p="' + li + '"' + (fb ? ' disabled' : '') + '><span>' + esc(tr(PR[pi].l)) + '</span><span class="n">' + (li + 1) + '</span>' + hint + '</button>';
    });
    for (let rp = 0; rp < n; rp++) {
      const pi = r.idx[r.right[rp]], lk = linkedRight[rp]; let cls = '';
      if (fb && lk != null) cls = (r.right[rp] === lk) ? ' ok' : ' ko';
      R1 += '<button class="pbtn' + cls + '" data-a="aR" data-p="' + rp + '"' + (fb ? ' disabled' : '') + '><span>' + esc(tr(PR[pi].r)) + '</span>' + (lk != null ? '<span class="n">' + (lk + 1) + '</span>' : '<span></span>') + '</button>';
    }
    const all = Object.keys(r.links).length === n;
    return '<div class="run"><div class="rtop"><button class="iconbtn" data-a="quit" aria-label="' + t('back') + '">' + ico('x') + '</button><div class="qlabel" style="flex:1">' + actName('assoc') + '</div></div>' +
      '<div class="card qcard"><div class="qtext" style="font-size:1.05rem">' + t('assocHint') + '</div><div class="pairs"><div class="pcol">' + L1 + '</div><div class="pcol">' + R1 + '</div></div></div>' +
      (fb ? '<div class="fb ' + (r.score === n ? 'ok' : '') + '" role="status"><div class="hd"><span class="tampon ' + (r.score === n ? 'ok' : 'ko') + '">' + r.score + '/' + n + '</span></div></div><div class="runbtns"><button class="btn" id="nextbtn" data-a="next">' + t('seeRes') + '</button></div>'
        : '<div class="runbtns"><button class="btn ghost" data-a="aUndo">' + t('undo') + '</button><button class="btn" data-a="aVal"' + (all ? '' : ' disabled') + '>' + t('validate') + '</button></div>') + '</div>';
  }
  function ordreView(r) {
    const ch = BANK[r.dos].chrono, n = r.idx.length, fb = r.ph === 'fb', sorted = r.idx.slice().sort((a, b) => ch[a].y - ch[b].y);
    const yl = e => e.yl ? tr(e.yl) : (e.y < 0 ? Math.abs(e.y) + (L() === 'fr' ? ' av. J.-C.' : ' BC') : String(e.y));
    const cards = r.idx.map((ci, pos) => {
      const rank = r.pick.indexOf(pos); let cls = rank >= 0 ? ' picked' : '', yr = '';
      if (fb) { const okk = sorted[rank] === ci; cls += okk ? ' ok' : ' ko'; yr = '<span class="yr">' + esc(yl(ch[ci])) + '</span>'; }
      return '<button class="ocard' + cls + '" data-a="oPick" data-p="' + pos + '"' + (fb ? ' disabled' : '') + '><span class="n">' + (rank >= 0 ? rank + 1 : '') + '</span><span>' + esc(tr(ch[ci].t)) + '</span>' + (yr || '<span></span>') + '</button>';
    }).join('');
    const sol = fb ? '<div class="card qcard" style="margin-top:12px"><div class="qlabel">' + t('ordCorrect') + '</div>' + sorted.map((ci, k) => '<div style="padding:4px 0">' + (k + 1) + '. ' + esc(tr(ch[ci].t)) + ' <b class="hand" style="color:var(--margin)">' + esc(yl(ch[ci])) + '</b></div>').join('') + '</div>' : '';
    return '<div class="run"><div class="rtop"><button class="iconbtn" data-a="quit" aria-label="' + t('back') + '">' + ico('x') + '</button><div class="qlabel" style="flex:1">' + actName('ordre') + '</div></div>' +
      '<div class="card qcard"><div class="qtext" style="font-size:1.05rem">' + t('ordHint') + '</div><div class="ord">' + cards + '</div></div>' + sol +
      (fb ? '<div class="fb ' + (r.score === n ? 'ok' : '') + '"><div class="hd"><span class="tampon ' + (r.score === n ? 'ok' : 'ko') + '">' + r.score + '/' + n + '</span></div></div><div class="runbtns"><button class="btn" id="nextbtn" data-a="next">' + t('seeRes') + '</button></div>'
        : '<div class="runbtns"><button class="btn ghost" data-a="oUndo"' + (r.pick.length ? '' : ' disabled') + '>' + t('ordUndo') + '</button><button class="btn" data-a="oVal"' + (r.pick.length === n ? '' : ' disabled') + '>' + t('validate') + '</button></div>') + '</div>';
  }
  function pmView(r) {
    const set = BANK[r.dos].nums[r.set], pr = r.pairs[r.i], total = r.pairs.length, unit = tr(set.unit), hi = set.items[pr[0]].v > set.items[pr[1]].v ? 0 : 1;
    const segs = []; for (let i = 0; i < total; i++) segs.push('<i class="' + (i < r.i ? 'ok' : i === r.i ? 'cur' : '') + '"></i>');
    const cards = [0, 1].map(s => {
      const it = set.items[pr[s]]; let cls = '', val = '?';
      if (r.ph === 'fb') { val = numfmt(it.v) + ' ' + unit; cls = s === hi ? 'ok' : (s === r.sel ? 'ko' : ''); }
      return '<button class="vcard ' + cls + '" data-a="pm" data-v="' + s + '"' + (r.ph === 'fb' ? ' disabled' : '') + '><b>' + esc(tr(it.n)) + '</b><span class="val">' + val + '</span></button>';
    });
    return '<div class="run"><div class="rtop"><button class="iconbtn" data-a="quit" aria-label="' + t('back') + '">' + ico('x') + '</button><div class="segs" aria-hidden="true">' + segs.join('') + '</div><span class="rcount">' + (r.i + 1) + '/' + total + '</span></div>' +
      '<div class="card qcard"><div class="qlabel">' + esc(tr(set.title)) + '</div><div class="qtext">' + esc(tr(set.prompt)) + '</div><div class="vs">' + cards[0] + '<div class="vsb">VS</div>' + cards[1] + '</div></div>' +
      (r.ph === 'fb' ? '<div class="fb ' + (r.sel === hi ? 'ok' : '') + '" role="status"><div class="hd"><span class="tampon ' + (r.sel === hi ? 'ok' : 'ko') + '">' + (r.sel === hi ? t('okT') : t('koT')) + '</span></div></div>' + nextBtn(r, total) : '') + '</div>';
  }
  function fichesView(r) {
    const id = r.ids[r.i], it = ITEM[id], total = r.ids.length, segs = [];
    for (let i = 0; i < total; i++) { const lg = r.log[i]; segs.push('<i class="' + (lg ? (lg.ok ? 'ok' : 'ko') : (i === r.i ? 'cur' : '')) + '"></i>'); }
    const front = '<button class="fcard" data-a="flip" aria-label="' + t('flipHint') + '"><div class="side">' + t('recto') + '</div><div class="big">' + esc(tr(it.q)) + '</div><div class="muted">' + t('flipHint') + '</div></button>';
    const back = '<div class="fcard back"><div class="side">' + t('verso') + '</div><div class="ans">' + esc(tr(it.a)) + '</div><div>' + esc(tr(it.n)) + '</div><div>' + tagHtml(it) + '</div></div>' +
      '<div class="runbtns"><button class="btn ghost" data-a="fr" data-v="0">' + ico('cross') + t('again') + '</button><button class="btn" data-a="fr" data-v="1">' + ico('check') + t('knew') + '</button></div>';
    return '<div class="run"><div class="rtop"><button class="iconbtn" data-a="quit" aria-label="' + t('back') + '">' + ico('x') + '</button><div class="segs" aria-hidden="true">' + segs.join('') + '</div><span class="rcount">' + (r.i + 1) + '/' + total + '</span></div>' + (r.flip ? back : front) + '</div>';
  }
  const renderRun = () => { const r = S.run; return r.act === 'qcm' ? qcmView(r) : r.act === 'vf' ? vfView(r) : r.act === 'assoc' ? assocView(r) : r.act === 'ordre' ? ordreView(r) : r.act === 'pm' ? pmView(r) : fichesView(r); };

  // ── Rendu : bulletin ──
  function renderRes() {
    const R = S.res, st = pctToStars(R.pct);
    const ap = R.pct >= 90 ? t('ap3') : R.pct >= 80 ? t('ap2') : R.pct >= 60 ? t('ap1') : R.pct >= 40 ? t('ap01') : t('ap0');
    const title = R.kind ? (R.kind === 'mission' ? t('kMission') : R.kind === 'exam' ? t('kExam') : t('kReview')) : tr(D(R.dos).t) + ' / ' + actName(R.act);
    const miss = R.missed.filter(usable).length ? '<h3 class="sec-t">' + t('missedT') + '</h3><div class="miss">' + R.missed.filter(usable).map(id => '<div class="m"><b>' + esc(tr(ITEM[id].q)) + '</b><span>' + t('rightAns', { a: esc(tr(ITEM[id].a)) }) + '</span></div>').join('') + '</div>' : '';
    const sv = R.srv; let gains = '<span class="cnt">' + ico('flame') + t('gainStreak', { n: R.streak }) + '</span>', note = '';
    if (sv && sv.ok) {
      if (sv.xp) gains = '<span class="cnt">' + t('gainXp', { n: sv.xp }) + '</span>' + gains;
      if (sv.libs) gains = '<span class="cnt">' + ico('bolt') + t('gainLibs', { n: sv.libs }) + '</span>' + gains;
      if (sv.mission) note += '<div class="tagc maj" style="margin:0 6px 6px 0">' + t('srvMission') + '</div>';
      if (sv.capped) note += '<p class="muted" style="margin:0 0 8px">' + t('srvCap') + '</p>';
    } else if (sv && sv.error === 'noname') note += '<p class="muted" style="margin:0 0 8px">' + t('srvNoname') + '</p>';
    return topBar('back', t('bull')) +
      '<div class="card bulletin"><h2>' + esc(title) + '</h2>' + (R.pct >= 60 ? '<div class="bstamp">' + t('s' + st) + '</div>' : '<div class="bstamp" style="color:var(--muted);border-color:var(--muted)">' + t('s0') + '</div>') +
      '<div class="note20">' + R.note + '<small>' + t('onTwenty') + '</small></div><div class="muted">' + R.score + '/' + R.total + ' (' + R.pct + ' %)</div><div class="appr">' + ap + '</div>' +
      '<div class="gains">' + gains + '</div>' + note +
      (R.newStar ? '<div class="tagc maj" style="margin-bottom:6px">' + t('newStar') + '</div>' : '') + (R.newGrade >= 0 ? '<div class="tagc live" style="margin:0 0 6px 6px">' + t('newGrade', { g: t('g' + R.newGrade) }) + '</div>' : '') +
      '<div class="runbtns"><button class="btn" data-a="replay">' + t('replay') + '</button>' + (R.dos && !R.kind ? '<button class="btn ghost" data-a="toDos">' + t('backDos') + '</button>' : '') + '<button class="btn ghost" data-a="hub">' + t('backHub') + '</button></div>' +
      '<div class="runbtns"><button class="btn ghost sm" data-a="share">' + ico('share') + t('share') + '</button></div></div>' + miss;
  }

  // ── Rendu global ──
  function syncTheme() { if (wrap) wrap.classList.toggle('lt', document.documentElement.classList.contains('light')); }
  function layer() {
    if (S.modal === 'quit') return '<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="qgqt"><div class="obox"><h3 id="qgqt">' + t('exitT') + '</h3><p>' + t('exitP') + '</p><div class="row"><button class="btn ghost" data-a="stay">' + t('stay') + '</button><button class="btn chalk" data-a="leave">' + t('leave') + '</button></div></div></div>';
    return '';
  }
  function render() {
    if (!wrap || !DB) return;
    let h;
    if (S.view === 'run' && S.run) h = renderRun();
    else if (S.view === 'result' && S.res) h = renderRes();
    else if (S.view === 'dossier' && S.dos) h = renderDos();
    else { S.view = 'hub'; h = renderHub(); }
    wrap.innerHTML = h + layer();
    syncTheme();
    const sig = S.view + '|' + S.dos + '|' + (S.run ? S.run.act + ':' + (S.run.i || 0) : '');
    if (sig !== lastSig) { if (lastSig) { try { window.scrollTo(0, 0); } catch {} } lastSig = sig; }
    else if (S.run && S.run.ph === 'fb') { const f = root.querySelector('.fb'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    const nb = root.querySelector('#nextbtn'); if (nb) { try { nb.focus({ preventScroll: true }); } catch {} }
    const st = root.querySelector('[data-a=stay]'); if (st) st.focus();
    saveS();
  }

  // ── Chargement de la banque, creation de l'ecran ──
  function loadData() {
    if (window.QG_DATA) return Promise.resolve(true);
    if (loadP) return loadP;
    loadP = new Promise(res => {
      const sc = document.createElement('script'); sc.src = 'qg-data.js?v=1';
      sc.onload = () => res(!!window.QG_DATA); sc.onerror = () => { loadP = null; res(false); };
      document.head.appendChild(sc);
    });
    return loadP;
  }
  function ensure() {
    if (wrap) return;
    host = document.getElementById('screen-qg'); if (!host) return;
    root = host.attachShadow({ mode: 'open' });
    const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'qg.css?v=1'; root.appendChild(link);
    wrap = document.createElement('div'); wrap.className = 'root'; root.appendChild(wrap);
    syncTheme();
    try { new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch {}
    root.addEventListener('click', onClick);
    root.addEventListener('change', e => { if (e.target && e.target.dataset && e.target.dataset.a === 'timer') { P.timer = !!e.target.checked; saveP(); } });
  }
  function bind() {
    DB = window.QG_DATA; DOS = DB.DOS; BANK = DB.BANK; ITEM = {};
    DOS.forEach(d => BANK[d.id].items.forEach(it => { ITEM[it.id] = it; }));
    // Un F5 avec une partie dont les questions ont change ou expire : retour au QG plutot qu'un ecran casse.
    if (S.run && S.run.ids && !S.run.ids.every(usable)) { S.run = null; if (S.view === 'run') S.view = 'hub'; }
    if (S.view === 'run' && !S.run) S.view = 'hub';
    if (S.view === 'result' && !S.res) S.view = 'hub';
    if (S.view === 'dossier' && !(S.dos && D(S.dos))) S.view = 'hub';
  }
  function enter() {
    ensure(); if (!wrap) return;
    if (!DB) {
      wrap.innerHTML = '<div class="top"><button class="iconbtn" data-a="back" aria-label="' + t('back') + '">' + ico('back') + '</button><h2>' + t('title') + '</h2></div><p class="muted" style="padding:20px 0">' + t('loading') + '</p>';
      loadData().then(ok => {
        if (!ok) { wrap.innerHTML = '<div class="top"><button class="iconbtn" data-a="back" aria-label="' + t('back') + '">' + ico('back') + '</button><h2>' + t('title') + '</h2></div><p class="muted" style="padding:20px 0">' + t('loadErr') + '</p><button class="btn" data-a="retry">' + t('retry') + '</button>'; return; }
        bind(); ready = true; render(); drawHome();
      });
      return;
    }
    ready = true; render();
  }

  // ── Evenements ──
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a, v = el.dataset.v, r = S.run;
    switch (a) {
      case 'retry': enter(); break;
      case 'back':
        if (!DB || S.view === 'hub') { showScreen('landing'); break; }
        if (S.view === 'result') { S.view = S.res && S.res.dos && !S.res.kind ? 'dossier' : 'hub'; S.res = null; } else S.view = 'hub';
        render(); break;
      case 'filter': S.filter = v; render(); break;
      case 'open': S.dos = el.dataset.d; S.view = 'dossier'; render(); break;
      case 'hub': S.view = 'hub'; S.run = null; S.res = null; render(); break;
      case 'toDos': S.view = 'dossier'; S.run = null; S.res = null; render(); break;
      case 'start': snd('click'); startRun(el.dataset.act, el.dataset.d); break;
      case 'mission': snd('click'); startRun('qcm', null, 'mission'); break;
      case 'exam': snd('click'); startRun('qcm', null, 'exam'); break;
      case 'review': startRun('qcm', el.dataset.d || null, 'review'); break;
      case 'resume': S.view = 'run'; render(); break;
      case 'quit': S.modal = 'quit'; render(); break;
      case 'stay': S.modal = null; render(); break;
      case 'leave': S.modal = null; S.run = null; S.view = S.dos ? 'dossier' : 'hub'; render(); break;
      case 'ans': answerQcm(+el.dataset.k); break;
      case 'vf': answerVf(v === 'true'); break;
      case 'next': nextStep(); break;
      case 'aL': if (r && r.ph === 'q') { const p = +el.dataset.p; if (r.links[p] != null) { delete r.links[p]; r.selL = null; } else r.selL = r.selL === p ? null : p; render(); } break;
      case 'aR': if (r && r.ph === 'q' && r.selL != null) { const p = +el.dataset.p; Object.keys(r.links).forEach(k => { if (r.links[k] === p) delete r.links[k]; }); r.links[r.selL] = p; r.selL = null; snd('click'); render(); } break;
      case 'aUndo': r.links = {}; r.selL = null; render(); break;
      case 'aVal': assocValidate(); break;
      case 'oPick': if (r && r.ph === 'q') { const p = +el.dataset.p, k = r.pick.indexOf(p); if (k >= 0) r.pick = r.pick.slice(0, k); else r.pick.push(p); render(); } break;
      case 'oUndo': r.pick.pop(); render(); break;
      case 'oVal': ordValidate(); break;
      case 'pm': pmPick(+v); break;
      case 'flip': r.flip = true; snd('click'); render(); break;
      case 'fr': fichesRate(v === '1'); break;
      case 'replay': { const R = S.res; startRun(R.act, R.dos, R.kind); break; }
      case 'share': share(); break;
    }
  }
  function share() {
    const R = S.res; if (!R) return;
    const name = R.kind ? (R.kind === 'mission' ? t('kMission') : R.kind === 'exam' ? t('kExam') : t('kReview')) : tr(D(R.dos).t);
    const text = t('shareTxt', { n: R.note, t: name });
    const url = location.origin + location.pathname;
    try { if (navigator.share) { navigator.share({ text: text, url: url }).catch(() => {}); return; } } catch {}
    try { navigator.clipboard.writeText(text + ' ' + url).then(() => toast(t('shared')), () => toast(text)); } catch { toast(text); }
  }
  document.addEventListener('keydown', e => {
    if (!ready || !host || !host.classList.contains('active') || S.view !== 'run' || !S.run || S.modal) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const r = S.run;
    if (r.act === 'qcm' && r.ph === 'q' && /^[1-4]$/.test(e.key)) answerQcm(r.ord[r.i][+e.key - 1]);
  });
  // Chrono du quiz eclair : l'heure de depart est stockee dans la partie, donc fiable apres un F5.
  setInterval(() => {
    const r = S.run; if (!ready || !host || !host.classList.contains('active') || S.view !== 'run' || !r || r.act !== 'qcm' || r.ph !== 'q' || !P.timer || S.modal) return;
    const left = TIME_LIMIT - (Date.now() - r.t0); const bar = root.querySelector('#tbar');
    if (left <= 0) { answerQcm(-1); return; }
    if (bar && bar.firstChild) { bar.firstChild.style.width = Math.max(0, left / TIME_LIMIT * 100) + '%'; bar.classList.toggle('low', left < 5000); }
  }, 200);

  // ── Carte d'entree sur l'accueil ──
  function drawHome() {
    const b = document.getElementById('btn-go-qg'); if (!b) return;
    const set = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    set('qg-home-title', t('homeT')); set('qg-home-sub', t('homeS'));
    const n = totalStars(), c = document.getElementById('qg-home-chip');
    if (c) c.textContent = n ? t('homeStars', { n: n }) : t('homeNew');
  }
  document.getElementById('btn-go-qg')?.addEventListener('click', () => showScreen('qg'));
  window._qg = { enter: enter, retexte() { drawHome(); if (ready) render(); } };
  drawHome();
  if (document.getElementById('screen-qg')?.classList.contains('active')) enter();
})();
