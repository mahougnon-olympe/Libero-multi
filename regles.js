/* Regles des jeux, echecs expliques, menu de partie, barre d'aide (dec. 2026).
   - Fiches « Comment jouer » des 12 jeux : `window._jp.regles(cle)` ou tout bouton portant data-rules="cle" (vide = la liste).
     Liste affichee aussi dans l'onglet « Comment jouer » de l'aide. La fiche ouverte revient apres un F5 (sessionStorage libero_regles).
   - Echecs : la note sous le plateau (#chess-say) dit ce que la piece peut faire, et surtout pourquoi elle ne peut pas.
     Les coups permis viennent du serveur ; ici on ne fait que les expliquer.
   - Menu « ... » de la partie (#game-menu) : proposer le nul, abandonner.
   - Sous 1024 px, les boutons Aide et Libe quittent leur place flottante pour une barre en fin d'ecran (#jp-dock). */
(function () {
  'use strict';
  const EN = () => typeof currentLang !== 'undefined' && currentLang === 'en';
  const T = (f, e) => EN() ? e : f;
  const $i = id => document.getElementById(id);
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} }, del(k) { try { sessionStorage.removeItem(k); } catch {} } };

  /* ── Fiches ─────────────────────────────────────────────────────────────── */
  const g=(w,h,cells)=>{const u=76/h,x0=100-w*u/2;let s='';for(let y=0;y<h;y++)for(let x=0;x<w;x++)s+=`<rect x="${x0+x*u}" y="${y*u}" width="${u}" height="${u}" fill="none" stroke="currentColor" stroke-opacity=".35"/>`;return s+cells.map(([x,y,c,t])=>t?`<text x="${x0+(x+.5)*u}" y="${(y+.76)*u}" font-family="Archivo Black" font-size="${u*.75}" text-anchor="middle" fill="${c}">${t}</text>`:`<circle cx="${x0+(x+.5)*u}" cy="${(y+.5)*u}" r="${u*.38}" fill="${c}"/>`).join('');};
  const cd=(x,c,t,r=0)=>`<g transform="rotate(${r} ${x+22} 38)"><rect x="${x}" y="6" width="44" height="64" rx="6" fill="${c}" stroke="#fff" stroke-width="3"/><text x="${x+22}" y="47" font-family="Archivo Black" font-size="24" text-anchor="middle" fill="#fff">${t}</text></g>`;
  const R='#d23a4f',Y='#e0a800',G='#1f9d61',B='#2f6bd8';
  const GM=[
  ['Uno','Uno',cd(40,R,'7',-8)+cd(80,B,'+2')+cd(120,G,'5',8),['Vide ta main avant les autres.','Empty your hand before the others.'],[['Pose une carte','de la même couleur, du même chiffre ou du même symbole que celle du dessus.','Play a card','with the same colour, number or symbol as the top one.'],['Rien à poser ?','Pioche une carte. Si elle convient, tu peux la jouer tout de suite.','Nothing to play?','Draw a card. If it fits, you can play it right away.'],['Les cartes spéciales','+2 et +4 font piocher, le sens interdit fait passer un tour, les flèches changent le sens.','Special cards','+2 and +4 make others draw, the stop sign skips a turn, the arrows reverse the order.'],['Dis UNO','quand il va te rester une seule carte, sinon tu pioches.','Say UNO','when you are about to have one card left, or you draw.']],['Garde tes jokers pour la fin.','Keep your wild cards for the end.']],
  ['Undercover','Undercover',`<text x="58" y="34" font-family="Caveat" font-size="25" text-anchor="middle" fill="currentColor">café</text><text x="100" y="60" font-family="Caveat" font-size="25" text-anchor="middle" fill="${R}">thé ?</text><text x="145" y="34" font-family="Caveat" font-size="25" text-anchor="middle" fill="currentColor">café</text>`,['Trouve qui n’a pas le même mot que toi.','Find who does not have the same word as you.'],[['Regarde ton mot','en secret. Presque tout le monde a le même. L’undercover a un mot proche, Mr. White n’en a pas.','See your word','in secret. Almost everyone has the same one. The undercover has a close word, Mr. White has none.'],['Donne un indice','un seul mot, sans dire le tien. Ni trop clair, ni trop vague.','Give a clue','a single word, without saying yours. Not too clear, not too vague.'],['Discutez et votez','Le joueur le plus accusé est éliminé et son rôle est révélé.','Talk and vote','The most accused player is out and their role is revealed.'],['Qui gagne ?','Les civils s’ils éliminent tous les intrus. Les intrus s’ils restent aussi nombreux que les civils. Mr. White s’il devine le mot.','Who wins?','Civilians if every intruder is out. Intruders if they match the civilians in number. Mr. White if he guesses the word.']],['Tu peux être l’undercover sans le savoir : écoute bien les premiers indices.','You may be the undercover without knowing: listen to the first clues.']],
  ['Puissance 4','Connect 4',g(7,6,[[1,5,R],[2,5,Y],[2,4,R],[3,5,Y],[3,4,Y],[3,3,R],[4,5,R],[4,4,Y],[4,3,Y],[4,2,R]]),['Aligne 4 pions de ta couleur.','Line up 4 of your discs.'],[['Choisis une colonne','Ton pion tombe tout en bas de cette colonne.','Pick a column','Your disc falls to the bottom of it.'],['Chacun son tour','Rouge puis jaune, un pion à la fois.','Take turns','Red then yellow, one disc at a time.'],['Aligne 4 pions','en ligne, en colonne ou en diagonale.','Line up 4','in a row, a column or a diagonal.'],['Grille pleine ?','Personne n’a gagné : match nul.','Full grid?','Nobody won: it is a draw.']],['La colonne du milieu est la plus utile.','The middle column is the most useful.']],
  ['Morpion','Tic-tac-toe',g(3,3,[[0,0,R,'X'],[1,1,R,'X'],[2,2,R,'X'],[1,0,B,'O'],[2,1,B,'O']]),['Aligne 3 symboles.','Line up 3 symbols.'],[['Touche une case vide','pour y mettre ton symbole.','Tap an empty square','to put your symbol there.'],['Chacun son tour','X commence, O répond.','Take turns','X starts, O answers.'],['Trois à la suite','en ligne, en colonne ou en diagonale : c’est gagné.','Three in a row','across, down or diagonally: you win.']],['Prends le centre si tu commences.','Take the centre if you start.']],
  ['Échecs','Chess',g(8,8,[[3,4,B],[4,3,R],[2,2,B],[5,5,R]]).replace(/<rect/g,(m=>{let i=-1;return()=>{i++;return `<rect data-i="${i}"`}})()),['Attaque le roi adverse sans qu’il puisse s’échapper.','Attack the enemy king so it cannot escape.'],[['Touche une pièce','Les points verts montrent où elle peut aller, les cercles rouges ce qu’elle peut prendre.','Tap a piece','Green dots show where it can go, red rings what it can take.'],['Chaque pièce a sa façon de bouger','Tour : tout droit. Fou : en diagonale. Dame : les deux. Cavalier : en L, il saute. Roi : une case. Pion : tout droit, il prend en diagonale.','Each piece moves its own way','Rook: straight. Bishop: diagonal. Queen: both. Knight: an L, it jumps. King: one square. Pawn: forward, takes diagonally.'],['Échec et mat','Si le roi est attaqué, c’est échec : il faut le sauver tout de suite. S’il n’y a aucune solution, c’est mat, la partie est finie.','Check and checkmate','If the king is attacked it is check: save it at once. With no way out it is checkmate, game over.'],['Trois coups spéciaux','Roque, prise en passant et promotion : le jeu t’explique quand tu peux les jouer.','Three special moves','Castling, en passant and promotion: the game tells you when you can play them.'],['Match nul','si un joueur ne peut plus bouger sans être en échec (pat), ou si la même position revient trois fois.','Draw','if a player cannot move but is not in check (stalemate), or the same position comes back three times.']],['Avant de jouer, demande-toi toujours ce que l’adversaire menace.','Before you move, always ask what your opponent is threatening.']],
  ['Dames','Checkers',g(8,8,[[1,2,Y],[3,2,Y],[2,3,Y],[4,5,R],[1,4,R],[6,5,R]]),['Prends tous les pions adverses, ou bloque-les.','Take all the enemy pieces, or block them.'],[['Avance en diagonale','d’une case, sur les cases foncées.','Move diagonally','one square, on the dark squares.'],['Prends en sautant','par-dessus un pion adverse si la case derrière est vide.','Capture by jumping','over an enemy piece if the square behind is empty.'],['La prise est obligatoire','et tu continues tant que tu peux prendre avec le même pion.','You must capture','and keep going while the same piece can.'],['Deviens dame','au bout du plateau. En 10×10, elle traverse toute la diagonale, et tu dois toujours prendre le plus de pièces possible.','Become a king','at the far end. On 10×10 it crosses the whole diagonal, and you must always capture as many pieces as you can.']],['Offre un pion pour en prendre deux.','Give one piece to take two.']],
  ['Ludo','Ludo',[R,Y,G,B].map((c,i)=>`<rect x="${64+(i%2)*42}" y="${2+(i>>1)*40}" width="30" height="30" rx="5" fill="${c}" fill-opacity=".25" stroke="${c}" stroke-width="2.5"/><circle cx="${79+(i%2)*42}" cy="${17+(i>>1)*40}" r="7" fill="${c}"/>`).join(''),['Ramène tes 4 pions à la maison en premier.','Bring your 4 pawns home first.'],[['Lance le dé','Il faut un 6 pour sortir un pion de ta base.','Roll the die','You need a 6 to bring a pawn out.'],['Fais le tour du plateau','Un 6 ou une capture te fait rejouer.','Go around the board','A 6 or a capture gives you another roll.'],['Capture','Tombe sur un pion adverse : il retourne à sa base. Les cases étoile protègent.','Capture','Land on an enemy pawn: it goes back to base. Star squares are safe.'],['Rentre à la maison','par ta colonne de couleur, avec le nombre exact.','Go home','up your coloured column, with the exact number.']],['Sors plusieurs pions au lieu d’en pousser un seul.','Bring out several pawns instead of pushing just one.']],
  ['Quiz','Quiz',['A','B','C','D'].map((x,i)=>`<rect x="${34+(i%2)*68}" y="${8+(i>>1)*32}" width="62" height="26" rx="5" fill="${i===2?G:'none'}" stroke="currentColor" stroke-width="2"/><text x="${65+(i%2)*68}" y="${27+(i>>1)*32}" text-anchor="middle" font-family="Archivo Black" font-size="15" fill="${i===2?'#fff':'currentColor'}">${x}</text>`).join(''),['Donne le plus de bonnes réponses.','Get the most right answers.'],[['Choisis tes thèmes','un ou plusieurs.','Pick your topics','one or more.'],['Réponds','Une seule réponse est juste sur les quatre.','Answer','Only one of the four is right.'],['Sois rapide','30 secondes par question. Répondre vite double le point.','Be quick','30 seconds per question. A fast answer counts double.']],['En groupe, un salon accueille jusqu’à 100 joueurs.','In a group, a room holds up to 100 players.']],
  ['Drapeaux','Flags',`<rect x="60" y="10" width="27" height="54" fill="#008751"/><rect x="87" y="10" width="53" height="27" fill="#fcd116"/><rect x="87" y="37" width="53" height="27" fill="#e8112d"/>`,['Reconnais le pays.','Name the country.'],[['Regarde le drapeau','et trouve son pays.','Look at the flag','and find its country.'],['En série','Tu as 3 vies. Va le plus loin possible.','Streak','You have 3 lives. Go as far as you can.'],['Contre la montre','60 secondes. Une erreur coûte 3 secondes.','Against the clock','60 seconds. A mistake costs 3 seconds.']],['Certains se ressemblent beaucoup : regarde l’ordre des couleurs.','Some look very alike: check the order of the colours.']],
  ['Le Mot','The Word',['M','O','T','U','S'].map((x,i)=>`<rect x="${26+i*31}" y="24" width="27" height="30" rx="4" fill="${[G,'none',Y,'none',G][i]}" stroke="currentColor" stroke-width="2"/><text x="${39.5+i*31}" y="46" text-anchor="middle" font-family="Archivo Black" font-size="17" fill="${i%2?'currentColor':'#fff'}">${x}</text>`).join(''),['Devine le mot de 5 lettres en 6 essais.','Guess the 5-letter word in 6 tries.'],[['Écris un mot','de 5 lettres et valide.','Type a word','of 5 letters and submit.'],['Lis les couleurs','Vert : bonne lettre, bonne place. Jaune : bonne lettre, mauvaise place. Gris : pas dans le mot.','Read the colours','Green: right letter, right place. Yellow: right letter, wrong place. Grey: not in the word.'],['Recommence','avec ce que tu as appris. Un nouveau mot arrive chaque jour.','Try again','with what you learned. A new word comes every day.']],['Commence par un mot plein de voyelles.','Start with a word full of vowels.']],
  ['Snake','Snake',`<path d="M40 58H100V30H140" fill="none" stroke="${G}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="168" cy="30" r="8" fill="${R}"/>`,['Mange et grandis sans te mordre.','Eat and grow without biting yourself.'],[['Glisse ton doigt','ou utilise les flèches pour tourner.','Swipe','or use the arrow keys to turn.'],['Mange les pommes','Chaque pomme t’allonge et donne un point.','Eat apples','Each one makes you longer and gives a point.'],['Ne te mords pas la queue','sinon la partie s’arrête. Les bords se traversent : tu ressors de l’autre côté.','Don’t bite your tail','or the game ends. You can cross the edges and come out on the other side.']],['Traverse un bord pour échapper à ta queue.','Cross an edge to get away from your tail.']],
  ['Libero Run','Libero Run',`<path d="M10 64H190" stroke="currentColor" stroke-width="3"/><circle cx="66" cy="24" r="10" fill="${B}"/><path d="M66 34v14l-9 10M66 48l10 6" stroke="${B}" stroke-width="5" fill="none"/><rect x="118" y="42" width="24" height="22" fill="${R}"/>`,['Cours le plus loin possible.','Run as far as you can.'],[['Saute','par-dessus les obstacles : touche l’écran ou la barre d’espace.','Jump','over obstacles: tap the screen or press space.'],['Baisse-toi','sous les mouettes et les boulets de canon, avec la flèche du bas.','Duck','under seagulls and cannonballs, with the down arrow.'],['Attrape l’étoile','Elle te rend invincible quelques secondes.','Grab the star','It makes you invincible for a few seconds.'],['Bats ton record','et monte dans le classement.','Beat your record','and climb the leaderboard.']],['Saute tôt plutôt que tard.','Jump early rather than late.']]];
  const CLES = ['uno', 'undercover', 'connect4', 'tictactoe', 'chess', 'checkers', 'ludo', 'quiz', 'flags', 'wordle', 'snake', 'run'];
  const pic = (i, c) => `<svg class="${c || ''}" viewBox="0 0 200 76" aria-hidden="true">${T(GM[i][2], GM[i][2].replace(/café/g, 'coffee').replace(/thé/g, 'tea'))}</svg>`;
  const grille = () => `<div class="jp-games">${GM.map((x, i) => `<button type="button" data-rules="${CLES[i]}">${pic(i)}<b>${T(x[0], x[1])}</b><small>${T(...x[3])}</small></button>`).join('')}</div>`;
  const enPartie = () => /^screen-(game|waiting|uno|undercover|uc1|trivia-game|trivia-waiting|flag-game)$/.test(document.querySelector('.screen.active')?.id || '');
  function fiche(i) {
    const x = GM[i];
    return `<div class="jp-head"><button type="button" class="gp-ic" data-rules="" aria-label="${T('Tous les jeux', 'All games')}">&#8592;</button><h2 id="jp-t">${T(x[0], x[1])}</h2><button type="button" class="gp-ic" data-jp="close" aria-label="${T('Fermer', 'Close')}">&#215;</button></div>
      ${pic(i, 'jp-hero')}<p class="jp-goal"><b>${T('Le but :', 'The goal:')}</b> ${T(...x[3])}</p>
      <ol class="jp-steps">${x[4].map(s => `<li><b>${T(s[0], s[2])}</b>${T(s[1], s[3])}</li>`).join('')}</ol>
      <p class="jp-tip"><b>${T('Astuce', 'Tip')}</b> ${T(...x[5])}</p>
      ${enPartie() ? `<button type="button" class="btn btn-primary" data-jp="close">${T('Reprendre la partie', 'Back to the game')}</button>`
        : `<button type="button" class="btn btn-primary" data-jp="play" data-k="${CLES[i]}">${i === 1 ? T('Jouer avec des robots', 'Play with robots') : i < 7 && i ? T('Essayer contre un robot facile', 'Try against an easy robot') : T('Jouer', 'Play')}</button>`}`;
  }
  const liste = () => `<div class="jp-head"><h2 id="jp-t">${T('Comment jouer ?', 'How to play?')}</h2><button type="button" class="gp-ic" data-jp="close" aria-label="${T('Fermer', 'Close')}">&#215;</button></div>${grille()}`;
  let avant = null;
  function regles(cle) {
    let ov = $i('jp-ov');
    if (!ov) { ov = document.createElement('div'); ov.id = 'jp-ov'; ov.className = 'overlay jp-ov hidden'; document.body.appendChild(ov); ov.addEventListener('click', e => { if (e.target === ov) fermer(); }); }
    if (ov.classList.contains('hidden')) avant = document.activeElement;
    $i('overlay-help')?.classList.add('hidden');
    const i = CLES.indexOf(cle);
    ov.innerHTML = `<div class="jp-sheet" role="dialog" aria-modal="true" aria-labelledby="jp-t">${i < 0 ? liste() : fiche(i)}</div>`;
    ov.classList.remove('hidden'); ss.set('libero_regles', cle || '-');
    if (i >= 0) vu(CLES[i]);
    ov.querySelector('[data-jp="close"]')?.focus({ preventScroll: true });
  }
  function fermer() { ss.del('libero_regles'); const ov = $i('jp-ov'); if (!ov || ov.classList.contains('hidden')) return; ov.classList.add('hidden'); ov.innerHTML = ''; try { avant?.focus?.({ preventScroll: true }); } catch {} }
  function jouer(k) {
    fermer();
    if (k === 'quiz' || k === 'flags') { showScreen('landing'); $i('btn-go-trivia')?.click(); return; }
    if (k === 'wordle') return showScreen('wordle');
    if (k === 'snake') return showScreen('snake');
    if (k === 'run') return showScreen('luffy');
    if (k === 'undercover') { showScreen('home'); document.querySelector('.game-btn[data-game="undercover"]')?.click(); $i('who-bot')?.click(); return; }
    selectedGameType = k; window._qp?.launch(k, 'easy');
  }
  document.addEventListener('click', e => {
    const r = e.target.closest?.('[data-rules]'); if (r) { e.preventDefault(); regles(r.dataset.rules); return; }
    const b = e.target.closest?.('[data-jp]'); if (!b) return;
    if (b.dataset.jp === 'close') fermer(); else if (b.dataset.jp === 'play') jouer(b.dataset.k);
    else if (b.dataset.jp === 'first') { $i('jp-first').hidden = true; vu(b.dataset.k); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$i('game-menu')?.classList.contains('hidden')) menu(false); else fermer(); } });

  /* ── Bouton « Comment jouer ? » du jeu choisi ───────────────────────────── */
  function boutonJeu() {
    const b = $i('btn-how'); if (!b) return;
    const k = typeof selectedGameType !== 'undefined' && selectedGameType, i = CLES.indexOf(k);
    b.classList.toggle('hidden', i < 0); if (i < 0) return;
    b.dataset.rules = k; b.textContent = `${T('Comment jouer ?', 'How to play?')} ${T(GM[i][0], GM[i][1])}`;
  }

  /* ── Premiere partie d'un jeu : une ligne sous le plateau, jamais une fenetre ─ */
  const vus = () => { try { return JSON.parse(localStorage.getItem('libero_regles_vues')) || []; } catch { return []; } };
  function vu(k) { const l = vus(); if (!l.includes(k)) { l.push(k); try { localStorage.setItem('libero_regles_vues', JSON.stringify(l)); } catch {} } const f = $i('jp-first'); if (f && f.dataset.k === k) f.hidden = true; }
  function premiere(k) {
    const f = $i('jp-first'), i = CLES.indexOf(k); if (!f) return;
    f.dataset.k = k; f.hidden = i < 0 || vus().includes(k); if (f.hidden) return;
    f.innerHTML = `<span>${T('Première partie ?', 'First game?')}</span><button type="button" data-rules="${k}">${T('Lire les règles', 'Read the rules')}</button><button type="button" data-jp="first" data-k="${k}" aria-label="${T('Fermer', 'Close')}">&#215;</button>`;
  }

  /* ── Menu de la partie ──────────────────────────────────────────────────── */
  function menu(on) {
    const m = $i('game-menu'); if (!m) return;
    m.classList.toggle('hidden', !on); $i('btn-game-menu')?.setAttribute('aria-expanded', String(!!on));
    if (on) m.querySelector('button:not(.hidden)')?.focus({ preventScroll: true });
  }
  $i('btn-game-menu')?.addEventListener('click', () => menu(true));
  $i('game-menu')?.addEventListener('click', () => menu(false)); // le bouton touche fait son action, le menu se ferme

  /* ── Echecs ─────────────────────────────────────────────────────────────── */
  const F = 'abcdefgh', blanc = p => p === p.toUpperCase();
  const DROIT = [[1, 0], [-1, 0], [0, 1], [0, -1]], DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], CAV = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
  const pas = (s, dx, dy) => { const x = F.indexOf(s[0]) + dx, y = +s[1] + dy; return x >= 0 && x < 8 && y > 0 && y < 9 ? F[x] + y : null; };
  // Les pieces du camp `w` (blancs ou non) qui attaquent la case s.
  function attaquants(b, s, w) {
    const out = [], est = (q, t) => q && b[q] && blanc(b[q]) === w && t.includes(b[q].toLowerCase());
    CAV.forEach(([x, y]) => { const q = pas(s, x, y); if (est(q, 'n')) out.push(q); });
    [...DROIT, ...DIAG].forEach(([x, y]) => { const q = pas(s, x, y); if (est(q, 'k')) out.push(q); });
    [-1, 1].forEach(x => { const q = pas(s, x, w ? -1 : 1); if (est(q, 'p')) out.push(q); });
    const long = (dirs, t) => dirs.forEach(([x, y]) => { let q = pas(s, x, y); while (q && !b[q]) q = pas(q, x, y); if (est(q, t)) out.push(q); });
    long(DROIT, 'rq'); long(DIAG, 'bq');
    return out;
  }
  const NOM = { p: ['le pion', 'the pawn', 'Ce pion', 'This pawn'], r: ['la tour', 'the rook', 'Cette tour', 'This rook'], n: ['le cavalier', 'the knight', 'Ce cavalier', 'This knight'], b: ['le fou', 'the bishop', 'Ce fou', 'This bishop'], q: ['la dame', 'the queen', 'Cette dame', 'This queen'], k: ['le roi', 'the king', 'Ton roi', 'Your king'] };
  const nom = p => T(NOM[p.toLowerCase()][0], NOM[p.toLowerCase()][1]);
  const ce = p => T(NOM[p][2], NOM[p][3]);
  const SENS = { p: ['Le pion avance tout droit et prend en diagonale.', 'The pawn moves straight and takes diagonally.'], r: ['La tour va tout droit, en ligne ou en colonne.', 'The rook moves straight, along rows and columns.'], n: ['Le cavalier saute en L, même par-dessus les autres pièces.', 'The knight jumps in an L, even over other pieces.'], b: ['Le fou se déplace en diagonale.', 'The bishop moves diagonally.'], q: ['La dame va tout droit et en diagonale.', 'The queen moves straight and diagonally.'], k: ['Le roi avance d\'une seule case, jamais sur une case attaquée.', 'The king moves one square, never onto an attacked square.'] };
  /* Rend { t: titre, x: explication, l: cases reliees a surligner } pour la piece de la case `sq` et ses coups permis. */
  function expliquer(fen, sq, moves) {
    const b = parseFenBoard(fen), p = b[sq]; if (!p) return null;
    const w = blanc(p), k = p.toLowerCase(), ch = fen.split(' '), droits = ch[2] || '-', ep = ch[3];
    const roi = Object.keys(b).find(s => b[s] === (w ? 'K' : 'k')), echec = attaquants(b, roi, !w);
    const sans = { ...b }; delete sans[sq];
    const clou = k === 'k' ? null : attaquants(sans, roi, !w).find(q => !echec.includes(q));
    const rang = w ? '1' : '8';
    if (!moves.length) {
      if (clou) return { t: T(`${ce(k)} est cloué${/[rq]/.test(k) ? 'e' : ''}`, `${ce(k)} is pinned`), x: T(`Si ${/[rq]/.test(k) ? 'elle' : 'il'} bougeait, ${nom(b[clou])} en ${clou} prendrait ton roi. Joue une autre pièce.`, `If it moved, ${nom(b[clou])} on ${clou} would take your king. Play another piece.`), l: [clou, sq, roi] };
      if (echec.length && k !== 'k') return { t: T('Ton roi est en échec', 'Your king is in check'), x: T(`${ce(k)} ne peut pas l'aider. Il faut déplacer le roi, bloquer la route ou prendre l'attaquant.`, `${ce(k)} cannot help. Move the king, block the way or take the attacker.`), l: echec };
      if (k === 'k') return { t: T('Ton roi est coincé', 'Your king is stuck'), x: T('Toutes les cases autour de lui sont occupées ou attaquées. Joue une autre pièce.', 'Every square around it is taken or attacked. Play another piece.'), l: echec };
      return { t: T(`${ce(k)} est bloqué${/[rq]/.test(k) ? 'e' : ''}`, `${ce(k)} is blocked`), x: `${T(...SENS[k])} ${T('Pour l\'instant, d\'autres pièces lui barrent la route.', 'Right now other pieces are in its way.')}`, l: [] };
    }
    if (k === 'k' && sq === 'e' + rang) {
      const peut = [droits.includes(w ? 'K' : 'k') && 'g', droits.includes(w ? 'Q' : 'q') && 'c'].filter(Boolean), oui = peut.filter(f => moves.includes(f + rang));
      if (oui.length) return { t: T('Tu peux roquer', 'You can castle'), x: T(`Touche ${oui.map(f => f + rang).join(' ou ')} : le roi avance de deux cases et la tour saute à côté de lui, en un seul coup.`, `Tap ${oui.map(f => f + rang).join(' or ')}: the king moves two squares and the rook jumps next to it, all in one move.`), l: [] };
      if (peut.length) {
        const vide = f => (f === 'g' ? ['f', 'g'] : ['d', 'c', 'b']).every(c => !b[c + rang]);
        const pq = echec.length ? T('Pas de roque quand le roi est en échec.', 'No castling while the king is in check.') : peut.some(vide) ? T('Pas de roque pour l\'instant : une case sur son chemin est attaquée.', 'No castling right now: a square on its way is attacked.') : T('Pour roquer, libère d\'abord les cases entre le roi et une tour.', 'To castle, first clear the squares between the king and a rook.');
        return { t: T('Ton roi', 'Your king'), x: `${T(...SENS.k)} ${pq}`, l: echec };
      }
    }
    if (k === 'p' && ep && ep !== '-' && moves.includes(ep) && ep[0] !== sq[0]) return { t: T('Prise en passant', 'En passant'), x: T(`Le pion adverse vient d'avancer de deux cases à côté du tien. Tu peux le prendre en allant en ${ep}, mais seulement maintenant.`, `The enemy pawn just moved two squares next to yours. You can take it by going to ${ep}, but only right now.`), l: [] };
    if (k === 'p' && moves.some(m => m[1] === (w ? '8' : '1'))) return { t: T('Dernière case !', 'Last square!'), x: T('Ton pion arrive au bout : il va se transformer. Tu choisiras sa nouvelle pièce.', 'Your pawn reaches the end: it will transform. You will pick its new piece.'), l: [] };
    if (echec.length) return { t: T('Ton roi est en échec', 'Your king is in check'), x: k === 'k' ? T('Les points montrent où il est en sécurité.', 'The dots show where it is safe.') : T('Les points montrent les coups qui le sauvent.', 'The dots show the moves that save it.'), l: echec };
    if (clou) return { t: T(`${ce(k)} est cloué${/[rq]/.test(k) ? 'e' : ''}`, `${ce(k)} is pinned`), x: T(`${/[rq]/.test(k) ? 'Elle' : 'Il'} ne peut bouger que sur cette ligne, sinon ton roi serait pris.`, 'It can only move along this line, or your king would be taken.'), l: [clou, roi] };
    const prend = moves.some(m => b[m]);
    return { t: ce(k), x: `${T(...SENS[k])} ${prend ? T('Cercle rouge : la pièce que tu peux prendre.', 'Red ring: the piece you can take.') : ''}`, l: [] };
  }
  function dire(t, x, l) {
    const n = $i('chess-say'); if (!n) return;
    n.hidden = false; n.innerHTML = `<b>${t}</b><span>${x}</span>`;
    document.querySelectorAll('.chess-sq.pin-line').forEach(e => e.classList.remove('pin-line'));
    (l || []).forEach(s => document.querySelector(`.chess-sq[data-sq="${s}"]`)?.classList.add('pin-line'));
  }
  const VAL = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  function prises(fen) {
    const lu = Object.values(parseFenBoard(fen));
    for (const [id, w] of [['r', false], ['y', true]]) { // les Blancs (r) ont pris des pieces noires, et inversement
      const el = $i('tk-' + id); if (!el) continue; let h = '';
      for (const k of 'qrbnp') { const n = Math.max(0, VAL[k] - lu.filter(p => p.toLowerCase() === k && blanc(p) === w).length); if (n) h += `<span><img src="assets/pieces/celtic/${w ? 'w' : 'b'}${k.toUpperCase()}.svg" alt="">${n > 1 ? n : ''}</span>`; }
      el.innerHTML = h; el.setAttribute('aria-label', h ? T('Pièces prises', 'Taken pieces') : '');
    }
  }
  // Appele a chaque position : ce qui vient de se passer, et ce qu'il faut faire.
  let dernier = null;
  function position(st) {
    if (!st || !st.fen) return; dernier = st; prises(st.fen);
    const n = $i('chess-say'), fini = st.status && st.status !== 'playing';
    if (fini) { if (st.status === 'won' && st.isCheck && !st.endReason) dire(T('Échec et mat', 'Checkmate'), T('Le roi est attaqué et ne peut plus s\'échapper.', 'The king is attacked and cannot escape.')); else if (n) n.hidden = true; return; }
    const b = parseFenBoard(st.fen), moi = st.currentPlayer === myPlayer, w = st.currentPlayer === 'R', lm = st.lastMove;
    const coup = lm && b[lm.to] ? T(`Dernier coup : ${nom(b[lm.to])} de ${lm.from} à ${lm.to}.`, `Last move: ${nom(b[lm.to])} from ${lm.from} to ${lm.to}.`) : '';
    if (st.isCheck) {
      const roi = Object.keys(b).find(s => b[s] === (w ? 'K' : 'k')), at = attaquants(b, roi, !w), par = at[0] ? T(`${nom(b[at[0]])} en ${at[0]}`, `${nom(b[at[0]])} on ${at[0]}`) : '';
      if (moi) return dire(T('Échec !', 'Check!'), T(`Ton roi est attaqué par ${par}. Trois solutions : le déplacer, bloquer la route ou prendre l'attaquant.`, `Your king is attacked by ${par}. Three ways out: move it, block the way or take the attacker.`), at);
      return dire(T('Échec !', 'Check!'), T('Tu attaques le roi adverse. Il doit se sauver tout de suite.', 'You are attacking the enemy king. It must be saved right now.'));
    }
    if (moi) dire(T('À toi de jouer', 'Your turn'), coup || T('Touche une de tes pièces pour voir où elle peut aller.', 'Tap one of your pieces to see where it can go.'));
    else dire(T('Au tour de l\'adversaire', 'Your opponent\'s turn'), coup || T('Attends son coup.', 'Wait for the move.'));
  }

  /* ── Aide et Libe : une barre en fin d'ecran, qui ne recouvre rien ──────── */
  const etroit = matchMedia('(max-width: 1023px)');
  function ranger() {
    const bt = [$i('btn-help'), $i('btn-chatbot')].filter(Boolean); if (!bt.length) return;
    let d = $i('jp-dock'); if (!d) { d = document.createElement('div'); d.id = 'jp-dock'; }
    const s = document.querySelector('.screen.active');
    if (etroit.matches && s && !/^screen-(game|feed|live)$/.test(s.id)) { bt.forEach(b => { if (b.parentNode !== d) d.appendChild(b); }); if (d.parentNode !== s || d.nextElementSibling) s.appendChild(d); }
    else { const p = $i('chatbot-panel'); bt.forEach(b => { if (p && b.parentNode !== p.parentNode) p.parentNode.insertBefore(b, p); }); d.remove(); }
  }
  etroit.addEventListener('change', ranger);

  /* ── Changement d'ecran / de partie / de langue ─────────────────────────── */
  function ecran(name) {
    ranger(); menu(false);
    if (name === 'game') scrollTo(0, 0); // la salle d'attente etait plus haute : le plateau se montre en entier
    if (name === 'home') boutonJeu();
    if (name === 'game' && typeof currentGame !== 'undefined' && currentGame) premiere(currentGame);
    // Une fenetre spontanee ouverte sur l'accueil ne reste pas par-dessus une partie : elle reviendra a l'accueil.
    if (name !== 'landing' && name !== 'home') ['announcement', 'pfp'].forEach(k => {
      const f = $i('overlay-' + k); if (!f || f.classList.contains('hidden')) return;
      f.classList.add('hidden'); _quandCalmeAccueil('retour-' + k, () => f.classList.remove('hidden'));
    });
  }
  function partie(jeu) {
    menu(false); const c = $i('chess-say'); if (c && jeu !== 'chess') c.hidden = true;
    ['r', 'y'].forEach(r => { const e = $i('tk-' + r); if (e && jeu !== 'chess') e.innerHTML = ''; });
    const h = $i('btn-help-game'); if (h) { h.dataset.rules = jeu; h.setAttribute('aria-label', T('Comment jouer', 'How to play')); }
    const g = $i('btn-game-menu'); if (g) g.setAttribute('aria-label', T('Menu de la partie', 'Game menu'));
  }
  function retexte() {
    boutonJeu(); const p = $i('help-tab-games'); if (p) p.innerHTML = grille();
    const c = $i('gm-continue'); if (c) c.textContent = T('Continuer la partie', 'Keep playing');
    const x = $i('bot-extreme-note'); if (x) x.textContent = T('Facile pour apprendre. Extrême est presque imbattable : il réfléchit jusqu\'à 6 secondes.', 'Easy to learn. Extreme is nearly unbeatable: it thinks for up to 6 seconds.');
    const u = $i('btn-uc1'); if (u) u.innerHTML = `<b>${T('Sur un seul téléphone', 'On a single phone')}</b><small>${T('De 3 à 12 joueurs, on se le passe. Sans connexion.', '3 to 12 players, pass it around. No connection needed.')}</small>`;
    document.querySelectorAll('.jp-how').forEach(b => { b.textContent = T('Comment jouer ?', 'How to play?'); });
    const ov = $i('jp-ov'), cur = ss.get('libero_regles'); if (ov && !ov.classList.contains('hidden') && cur) regles(cur === '-' ? '' : cur);
    if (typeof currentGame !== 'undefined' && currentGame) { partie(currentGame); if (currentGame === 'chess' && dernier) position(dernier); if (!$i('jp-first')?.hidden) premiere(currentGame); }
  }
  window._jp = { fini(status) { if (dernier && currentGame === 'chess') position({ ...dernier, status }); }, regles, fermer, menu, ecran, partie, retexte, boutonJeu, position, expliquer,
    piece(sq, moves) { const e = expliquer(currentFen, sq, moves); if (e) dire(e.t, e.x, e.l); }, rien() { if (dernier) position(dernier); } };
  retexte(); ecran((document.querySelector('.screen.active')?.id || 'screen-landing').slice(7));
  if (typeof currentGame !== 'undefined' && currentGame === 'chess' && window._lastGameState) position(window._lastGameState);
  const rv = ss.get('libero_regles'); if (rv) setTimeout(() => { if (ss.get('libero_regles') === rv) regles(rv === '-' ? '' : rv); }, 300);
})();
