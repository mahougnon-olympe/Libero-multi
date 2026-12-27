/* Coupe Ludo du samedi 16 janvier 2027 : inscription, appel, tirage, table en direct, spectateurs, podium.
   Charge avec evt-ecran.js (moteur d'effets et rendu : window._evtK). Le serveur (backend/evt-coupe.js) decide de tout :
   ici on anime ce qu'il envoie (evt-ct), un evenement a la fois, et on redemande la table au moindre trou.
   Table regardee : sessionStorage, donc un F5 ramene au meme endroit. */
(function () {
'use strict';
const M = window._evt, D = window._evtD, T = M.T, CLE = 'libero_evt_table';
let K = null, Tb = null, file = [], tourne = 0, jeton = 0, limAt = 0, finAt = 0, envoi = 0, cle = '', derAct = Date.now(), dernierTir = '';
const COUL = ['R', 'G', 'Y', 'B'], ORDRE = ['R', 'Y', 'G', 'B'];
const S = () => M.S.coupe;
const wait = ms => new Promise(r => setTimeout(r, ms));
const lu = () => { try { return sessionStorage.getItem(CLE) || ''; } catch { return ''; } }, pose = v => { try { sessionStorage.setItem(CLE, v); } catch {} };
const tours = n => { const r = [Math.max(1, Math.ceil(n / 4))]; while (r.at(-1) > 1) r.push(r.at(-1) <= 4 ? 1 : Math.ceil(r.at(-1) / 4)); return r; };
const pct = c => Math.round(Tb.p[c].reduce((a, p) => a + p + 1, 0) / 116 * 100);
const nomC = c => { const s = Tb.sg.find(x => x.c === c); return s ? s.n : ''; };
const encours = () => S().tours.at(-1) || [];
const laMienne = () => { const m = S().ma; return m && encours().some(t => t.id === m.id) ? m : null; };
const estF = id => (S().tours[+id.split('-')[0] - 1] || []).length === 1;
const titreT = id => { const [r, n] = id.split('-').map(Number); return estF(id) ? T('La finale', 'The final') : T(`Table ${n}, tour ${r}`, `Table ${n}, round ${r}`); };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const plateau = (wax, plus = '') => `<svg class="plt" viewBox="${wax ? LU_WAX_VB : '0 0 360 360'}" role="img" aria-label="${wax ? T('Plateau aux motifs de pagne', 'Wax print board') : T('Plateau de Ludo', 'Ludo board')}">${wax ? luBoardStatic(LUDO_ALL, true) : `<rect width="360" height="360" fill="#fffdf4"/>${luBoardStatic(LUDO_ALL)}`}${plus}</svg>`;
// Un point du plateau : deux pions sur la meme case se decalent.
function lieu(c, i) {
  const p = Tb.p[c][i], [x, y] = luPos(c, p, i); if (p < 0 || p > 56) return [x, y];
  const ici = []; for (const d of COUL) Tb.p[d].forEach((q, j) => { if (q >= 0 && q < 57) { const [a, b] = luPos(d, q, j); if (Math.abs(a - x) < 1 && Math.abs(b - y) < 1) ici.push(d + j); } });
  const n = ici.length, k = ici.indexOf(c + i); return n < 2 ? [x, y] : [x + (k - (n - 1) / 2) * 9, y + (k % 2 ? 2 : -2)];
}
const tr = ([x, y]) => `translate(${x}px,${y}px)`;

/* ---------- vue ---------- */
const mode = () => { const c = S(); if (Tb && (c.et === 'jeu' || Tb.garde)) return 'table'; return c.et === 'jeu' || c.et === 'tirage' || c.et === 'pause' ? 'tableau' : c.et === 'fini' ? 'fin' : 'ticket'; };
const cpt = (t, au) => `<p class="cpt" data-cpt="${au}">${t} <b>${mmss(au - M.now())}</b></p>`;
function ticket() {
  const c = S(), ap = c.et === 'appel', n = c.n;
  if (c.et === 'annulee') return `${K.ti(T('Coupe Ludo', 'Ludo Cup'))}<div class="attend">${D.mini.coupe}</div>${K.dit('', T('La Coupe n\'a pas eu lieu', 'The Cup did not take place'), T('Il n\'y avait pas assez de joueurs présents. Ceux qui étaient là ont reçu 100 Libs.', 'Not enough players showed up. Those who did received 100 Libs.'))}`;
  const r = tours(Math.max(2, n)), vide = r[0] * 4 - n;
  return `${K.ti(T('Coupe Ludo', 'Ludo Cup'), ap ? T('L\'appel', 'Roll call') : T('Samedi 16', 'Saturday 16'))}
  <div class="ticket ${c.ins ? 'pris' : ''}"><div class="tk"><span>${T('Départ samedi 16 janvier', 'Starts Saturday 16 January')}</span><b>${T('16 h', '4 pm')}</b><span>${c.ins ? T('Ta place est réservée', 'Your seat is booked') : T('Heure du Bénin, entrée gratuite', 'Benin time, free entry')}</span></div><div class="souche"><span>${n}</span><small>${T(`inscrit${n > 1 ? 's' : ''}`, 'signed up')}</small></div>${c.ins ? `<em class="ins">${T('INSCRIT', 'SIGNED UP')}</em>` : ''}</div>
  ${ap ? `${K.dit(c.ins ? 'ok' : '', c.ins ? T('Reste ici, l\'appel est en cours', 'Stay here, roll call in progress') : T('L\'appel est en cours', 'Roll call in progress'), T(`${c.pres ?? 0} présent${c.pres > 1 ? 's' : ''} sur ${n}. ${c.ins ? 'Garde cette page ouverte.' : 'Il est encore temps de t\'inscrire.'}`, `${c.pres ?? 0} of ${n} here. ${c.ins ? 'Keep this page open.' : 'You can still sign up.'}`))}${cpt(T('Tirage au sort dans', 'Draw in'), c.au)}` : K.rebours(c.depart)}
  ${!M.S.pseudo ? K.pseudoV() : c.ins ? `<button class="btn" data-a="ins" data-v="0">${T('Annuler mon inscription', 'Cancel my entry')}</button>` : n >= c.max ? K.dit('', T('La Coupe est complète', 'The Cup is full'), T('Les tables se regardent en direct dès 16 h.', 'You can watch the tables live from 4 pm.')) : `<button class="btn p" data-a="ins" data-v="1">${T('Je m\'inscris', 'Sign me up')}</button>`}
  ${Z.m ? `<p class="dit non" role="status">${Z.m}</p>` : ''}
  <div class="card" id="tab"><p class="mainv">${n ? T(`Le tableau à ${n} inscrit${n > 1 ? 's' : ''}`, `The bracket with ${n} player${n > 1 ? 's' : ''}`) : T('Sois la première personne inscrite', 'Be the first to sign up')}</p>${r.map((t, k) => `<p class="small tt">${k === r.length - 1 ? T('Finale', 'Final') : T(`Tour ${k + 1} : ${t} tables`, `Round ${k + 1}: ${t} tables`)}</p><div class="tb">${Array.from({ length: t }, (_, j) => D.table(k ? [] : ORDRE.slice(0, Math.max(0, 4 - Math.floor(vide / t) - (t - 1 - j < vide % t ? 1 : 0))))).join('')}</div>`).join('')}<p class="small tt">${r.length > 1 ? T(`${r.length} tours, environ ${r.length * 14} minutes.`, `${r.length} rounds, about ${r.length * 14} minutes.`) : T('Une seule table, environ 14 minutes.', 'A single table, about 14 minutes.')} ${T('Rond vide : un robot.', 'Empty circle: a robot.')}</p></div>
  ${lot()}`;
}
const lot = () => `<div class="card prixc">${plateau(1)}<div><b>${T('Au vainqueur', 'For the winner')}</b><p class="small">${T('2000 Libs et le plateau de pagne, introuvable en boutique.', '2000 Libs and the wax print board, not sold in the shop.')}</p></div></div>`;
function tableau() {
  const c = S(), ma = laMienne(), q = c.et === 'pause', f = encours().length === 1;
  const nh = t => t.j.filter(x => !x.b).map(x => x.c);
  const tete = c.et === 'tirage' ? `${K.ti(T('Le tirage au sort', 'The draw'), T(`${c.n} inscrits`, `${c.n} signed up`))}` : K.ti(q ? (f ? T('Place à la finale', 'On to the final') : T('Tour suivant', 'Next round')) : T('La Coupe en direct', 'The Cup, live'), T(`Tour ${c.tours.length}`, `Round ${c.tours.length}`));
  const msg = c.et === 'jeu' ? '' : ma ? K.dit('ok', q ? T('Tu es qualifié pour la suite', 'You are through') : T(`Tu joues à la table ${ma.id.split('-')[1]}`, `You play at table ${ma.id.split('-')[1]}`), T('Ta table est entourée en jaune et s\'ouvre toute seule.', 'Your table has a yellow outline and opens by itself.')) : q && c.ins ? K.dit('', T('Ton parcours s\'arrête ici', 'Your run ends here'), T('Bien joué. Tu peux suivre la suite en direct.', 'Well played. You can follow the rest live.')) : c.ins && c.et === 'tirage' ? K.dit('non', T('Tu n\'étais pas là à l\'appel', 'You missed the roll call'), T('Tu peux suivre les tables en direct.', 'You can still watch the tables live.')) : '';
  const cours = encours().map(t => { const g = t.clos && t.j.find(x => x.c === t.g), mm = ma && ma.id === t.id; return `<button class="tbl ${mm ? 'mienne' : ''}" data-a="regarde" data-v="${t.id}" ${c.et === 'jeu' ? '' : 'disabled'}>${D.table(nh(t), mm ? 'data-moi="1"' : '')}<span><b>${f ? T('Finale', 'Final') : `Table ${t.id.split('-')[1]}`}</b><small>${t.clos ? (g ? K.EH(g.n) : T('terminée', 'finished')) : t.j.filter(x => !x.b).map(x => K.EH(x.n)).join(', ') || T('robots', 'robots')}</small></span></button>`; }).join('');
  const avant = c.tours.slice(0, -1).map((t, k) => `<p class="small tt">${T(`Tour ${k + 1}`, `Round ${k + 1}`)}</p><ul class="cl">${t.map(x => { const g = x.j.find(y => y.c === x.g); return `<li><span>Table ${x.id.split('-')[1]}</span><b>${g ? K.EH(g.n) : '-'}</b></li>`; }).join('')}</ul>`).join('');
  return `${tete}${msg}${c.et === 'jeu' ? '' : cpt(T('Les tables ouvrent dans', 'Tables open in'), c.au)}${ma && c.et === 'jeu' ? `<button class="btn p" data-a="regarde" data-v="${ma.id}">${T('Retourner à ma table', 'Back to my table')}</button>` : ''}<div class="card" id="tab"><p class="mainv">${c.et === 'jeu' ? T('Touche une table pour la regarder', 'Tap a table to watch it') : T('Les tables', 'The tables')}</p><div class="tbs">${cours}</div></div>${avant ? `<div class="card"><p class="mainv">${T('Déjà joué', 'Already played')}</p>${avant}</div>` : ''}${lot()}`;
}
function laTable() {
  return `<div class="ti"><h2>${titreT(Tb.id)}</h2><span class="chr" id="chr" role="timer">${mmss(finAt - Date.now())}</span></div>
  <div class="plw">${plateau(0, `<g id="pions">${COUL.map(c => Tb.p[c].map((_, i) => `<g class="pion" data-p="${c}-${i}" style="transform:${tr(lieu(c, i))}"><circle r="17" fill="transparent" stroke="none"/>${D.pionS(c)}</g>`).join('')).join('')}</g>`)}</div>
  <div class="tps" aria-hidden="true"><u></u></div>
  <div class="lance"><div id="de" style="--c:${D.LC[Tb.cp] || D.LC.R}">${D.de3(Z.de || 6)}</div><div id="act"></div></div>
  <p class="dit" id="lmsg" aria-live="polite">${Z.msg || '&nbsp;'}</p>
  <div class="card js">${Tb.sg.map(s => `<div class="jr" data-c="${s.c}"><i style="background:${D.LC[s.c]}"></i><span class="nj">${K.EH(s.n)}${s.c === Tb.moi ? ` <small>${T('toi', 'you')}</small>` : ''}</span><span class="pc">${pct(s.c)} %</span><em><u style="transform:scaleX(${pct(s.c) / 100});background:${D.LC[s.c]}"></u></em></div>`).join('')}</div>
  ${Tb.moi ? `<label class="auto"><input type="checkbox" id="auto" ${ludoAutoOn() ? 'checked' : ''}>${T('Lancer le dé tout seul', 'Roll the die by itself')}</label>` : ''}<button class="btn" data-a="tableau">${T('Voir toutes les tables', 'See all tables')}</button>`;
}
function fin() {
  const c = S(), p = c.podium || [], g = p.find(x => x.r === c.moi), h = [104, 74, 60], cl = ['p1', 'p2', 'p3'];
  if (!p.length) return `${K.ti(T('La Coupe est finie', 'The Cup is over'))}<div class="attend">${D.mini.coupe}</div>${K.dit('', T('Pas de vainqueur cette fois', 'No winner this time'), T('Personne n\'est resté jusqu\'au bout de la finale.', 'Nobody stayed until the end of the final.'))}`;
  const m = i => (p[i] ? `<div class="${cl[i]}" style="min-height:${h[i]}px"><b>${i + 1}</b><em>${K.EH(p[i].n)}</em><span>${p[i].l} Libs</span></div>` : '<div class="px"></div>');
  return `${K.ti(T('La Coupe est finie', 'The Cup is over'))}<div class="scene"><div class="rayons"></div><div class="trophee">${D.mini.coupe}</div><div class="podium">${m(1)}${m(0)}${m(2)}</div></div>${p[3] ? `<p class="small ctr">${T('4e', '4th')} : ${K.EH(p[3].n)}, ${p[3].l} Libs</p>` : ''}
  ${g ? K.dit('ok', p[0] === g ? T('Tu gagnes la Coupe Ludo !', 'You win the Ludo Cup!') : T('Tu es sur le podium', 'You made the top four'), T(`${g.l} Libs${p[0] === g ? ' et le plateau de pagne, déjà dans ton casier' : ''}.`, `${g.l} Libs${p[0] === g ? ' and the wax print board, already in your locker' : ''}.`)) : ''}
  <p class="mainv">${p[0] === g ? T('Ton plateau exclusif', 'Your exclusive board') : T('Le plateau du vainqueur', 'The winner\'s board')}</p><div class="plw rev">${plateau(0)}<div class="wax">${plateau(1)}</div></div><p class="small">${T('Motifs de pagne, réservés à qui gagne la Coupe. Ils remplacent le plateau normal dans toutes ses parties de Ludo.', 'Wax print patterns, only for the Cup winner. They replace the normal board in all their Ludo games.')}</p>${p[0] === g ? `<button class="btn p" data-a="casier">${T('Mon casier', 'My locker')}</button>` : ''}`;
}
const Z = { m: '', msg: '', de: 0 };

/* ---------- table en direct ---------- */
const $p = (c, i) => K.$(`[data-p="${c}-${i}"]`);
const dire = (b, t = '') => { Z.tour = 0; Z.msg = `<b>${b}</b>${t}`; const m = K.$('#lmsg'); if (m) m.innerHTML = Z.msg; };
const barres = () => COUL.forEach(c => { const j = K.$(`.jr[data-c="${c}"]`); if (!j) return; j.querySelector('u').style.transform = `scaleX(${pct(c) / 100})`; j.querySelector('.pc').textContent = pct(c) + ' %'; });
const actif = c => K.$$('.jr').forEach(j => { j.classList.toggle('act', j.dataset.c === c); j.classList.toggle('auto2', Tb.a.includes(j.dataset.c)); });
const cale = () => { for (const c of COUL) Tb.p[c].forEach((_, i) => { const e = $p(c, i); if (e) e.style.transform = tr(lieu(c, i)); }); barres(); };
function horloge(s, t0) { limAt = t0 + (s.lim || 0); finAt = t0 + (s.reste || 0); }
// Boutons et message selon a qui de jouer. Rien n'est jouable tant qu'une animation est en attente.
function etat() {
  const z = K.$('#act'); if (!z || !Tb) return; actif(Tb.clos ? Tb.g : Tb.cp); K.$$('.pion').forEach(p => { p.classList.remove('dispo'); delete p.dataset.a; });
  if (Tb.clos) { z.innerHTML = `<button class="btn" disabled>${T('Table terminée', 'Table finished')}</button>`; return; }
  if (!Tb.moi) { z.innerHTML = `<p class="small">${T(`Tu regardes. C'est à ${K.EH(nomC(Tb.cp))} de jouer.`, `You are watching. It is ${K.EH(nomC(Tb.cp))}'s turn.`)}</p>`; return; }
  const ici = Tb.cp === Tb.moi && !file.length && !tourne && !envoi, po = Tb.p[Tb.moi], pl = Tb.pl || [];
  if (ici && Tb.de && pl.length) {
    if (pl.length === 1 || po[pl[0]] === po[pl[1]]) { z.innerHTML = `<button class="btn p" disabled>${T('Ton pion avance', 'Your pawn moves')}</button>`; return joue(pl[0]); }
    const dv = po[pl[0]] > po[pl[1]] ? pl[0] : pl[1];
    z.innerHTML = `<div class="duo">${pl.slice().sort((a, b) => po[b] - po[a]).map(i => `<button class="btn p" data-a="pion" data-v="${i}">${po[i] < 0 ? T('Sortir un pion', 'Bring one out') : i === dv ? T(`Devant : +${Tb.de}`, `Front: +${Tb.de}`) : T(`Derrière : +${Tb.de}`, `Back: +${Tb.de}`)}</button>`).join('')}</div>`;
    pl.forEach(i => { const e = $p(Tb.moi, i); if (e) { e.classList.add('dispo'); e.dataset.a = 'pion'; e.dataset.v = i; e.parentNode.append(e); } });
    dire(T('Quel pion ?', 'Which pawn?'), T('Touche-le sur le plateau, ou choisis ici.', 'Tap it on the board, or choose here.')); Z.tour = 1; return;
  }
  const lancer = ici && !Tb.de;
  z.innerHTML = `<button class="btn p" data-a="de" ${lancer ? '' : 'disabled'}>${lancer ? T('Lancer le dé', 'Roll the die') : Tb.cp === Tb.moi ? T('Un instant', 'One moment') : T(`Au tour de ${K.EH(nomC(Tb.cp))}`, `${K.EH(nomC(Tb.cp))}'s turn`)}</button>`;
  // Le tour est passe : « A toi de jouer » ne reste pas affiche.
  if (Z.tour && Tb.cp !== Tb.moi) dire(T('Aux autres de jouer', 'The others are playing'), T('Ton tour revient vite.', 'Your turn is coming soon.'));
  if (!lancer) return;
  K.an(z.firstChild, [{ transform: 'scale(1)' }, { transform: 'scale(1.05)', offset: .4 }, { transform: 'none' }], 380);
  if (!Z.garde) dire(T('À toi de jouer', 'Your turn'), Z.six ? T('Un 6 fait rejouer.', 'A 6 lets you play again.') : T('Lance le dé.', 'Roll the die.')); Z.garde = 0; Z.tour = 1;
  // Lancer automatique : seulement si le joueur est bien la (une action dans les 45 dernieres secondes).
  if (ludoAutoOn() && Date.now() - derAct < 45_000) { const j = jeton; setTimeout(() => { if (j === jeton && Tb && Tb.cp === Tb.moi && !Tb.de && !file.length && !envoi) joue('de'); }, 260); }
}
async function joue(coup, essai = 0) {
  if (envoi || !Tb || Tb.clos) return; envoi = 1; const j = jeton, id = Tb.id;
  K.$$('#act button').forEach(b => { b.disabled = true; });
  const r = await M.demande('evt-ludo', { id, coup }); envoi = 0; if (j !== jeton || !Tb) return;
  if (r.ok) return;
  if (r.table && !file.length && !tourne) { recoit(r.table); if (r.err === 'attends' && essai < 4 && Tb.cp === Tb.moi && (coup === 'de') === !Tb.de) { await wait(300); if (j === jeton) return joue(coup, essai + 1); } return etat(); }
  if (r.err === 'reseau' || r.err === 'vite') { dire(T('Coup non envoyé', 'Move not sent'), K.err(r.err)); Z.garde = 1; await wait(900); if (j === jeton) charge(id); }
}
function recoit(t) { const g = Tb && Tb.id === t.id; Tb = t; Tb.garde = 0; horloge(t, Date.now()); if (g && K.$('#pions')) { cale(); actif(Tb.cp); } }
// Demande la table au serveur (ouverture, reconnexion, retour sur l'onglet, evenement manque).
async function charge(id) {
  const j = ++jeton; file = []; tourne = 0; envoi = 0; const r = await M.demande('evt-table', { id }); if (j !== jeton) return;
  if (r.err) { if (r.err === 'reseau' && Tb) { dire(T('Connexion coupée', 'Connection lost'), T('On te ramène à ta table dès que possible.', 'We will bring you back to your table as soon as possible.')); return; } Tb = null; pose(''); return K.rendre(); }
  const neuve = !Tb || Tb.id !== id; recoit(r.table); pose(id); if (Tb.clos) Tb.garde = 0;
  if (neuve) { Z.msg = ''; Z.de = 6; K.stop(); dire(Tb.moi ? T('C\'est parti', 'Here we go') : T('En direct', 'Live'), Tb.moi ? T('Tu as deux pions, l\'un est déjà sorti. Un 6 fait rejouer.', 'You have two pawns, one is already out. A 6 lets you play again.') : T('Tu regardes cette table.', 'You are watching this table.')); Z.garde = 1; K.rendre(); scrollTo(0, 0); }
  if (Tb.clos) annonce(); etat();
}
socket.on('evt-ct', x => {
  if (!Tb || !x || x.id !== Tb.id) return; if (!M.mod.dansCoupe()) { socket.emit('evt-table-quitte'); return; }
  x.t0 = Date.now(); file.push(x); if (file.length > 5) return charge(Tb.id); vide();
});
async function vide() {
  if (tourne) return; tourne = 1; const j = jeton;
  while (file.length && j === jeton && Tb) {
    const { e, s, t0 } = file.shift();
    if (e.t !== 'retour' && s.no !== Tb.no + 1) { if (s.no <= Tb.no) continue; tourne = 0; return charge(Tb.id); }
    horloge(s, t0); const lent = file.length > 2 || document.hidden;
    if (e.t === 'de') await de(e, lent); else if (e.t === 'pion') await pion(e, s, lent);
    if (j !== jeton || !Tb) return;
    Object.assign(Tb, s); if (e.t === 'de') Z.six = e.d === 6;
    if (e.t === 'fin') { Object.assign(Tb, { clos: 1, cause: e.cause, ord: e.ord, g: e.g, res: e.res }); cale(); await termine(j); if (j !== jeton) return; } else cale();
  }
  if (j !== jeton) return; tourne = 0; etat();
}
async function de(e, lent) {
  actif(e.c); Z.de = e.d; const d = K.$('#de'); if (!d) return; d.style.setProperty('--c', D.LC[e.c]); d.innerHTML = D.de3(e.d); const q = d.querySelector('.cube'), [a, b] = D.DEF[e.d - 1], moi = e.c === Tb.moi, j = jeton;
  if (moi) M.son('dice-roll');
  if (!lent && !K.calme()) { K.an(q, [{ transform: `translateY(0) rotateX(${a - 540}deg) rotateY(${b - 720}deg)` }, { transform: `translateY(-30px) rotateX(${a - 250}deg) rotateY(${b - 300}deg)`, offset: .45 }, { transform: `translateY(0) rotateX(${a}deg) rotateY(${b}deg)` }], 580, { easing: 'cubic-bezier(.25,.6,.4,1)' }); await wait(650); if (j !== jeton || !Tb) return; }
  const n = K.EH(nomC(e.c));
  if (e.ev === 'three6') { dire(T('Trois 6 de suite', 'Three 6s in a row'), moi ? T('Tu passes ton tour.', 'You lose your turn.') : T(`${n} passe son tour.`, `${n} loses the turn.`)); Z.garde = 1; }
  else if (e.ev === 'retry') { if (moi) dire(T('Pas de 6', 'Not a 6'), T('Relance le dé.', 'Roll again.')); Z.garde = moi ? 1 : 0; }
  else if (e.ev === 'nomove' && moi) { dire(T(`Un ${e.d}`, `A ${e.d}`), T('Aucun de tes pions ne peut bouger.', 'None of your pawns can move.')); Z.garde = 1; }
}
async function pion(e, s, lent) {
  const el = $p(e.c, e.i); if (!el || lent) { Tb.p = s.p; cale(); return; }
  const j = jeton; el.parentNode.append(el); const pas = e.de < 0 ? [0] : Array.from({ length: e.a - e.de }, (_, k) => e.de + k + 1);
  for (const p of pas) {
    const a = lieu(e.c, e.i); Tb.p[e.c][e.i] = p; const b = p === e.a ? lieu(e.c, e.i) : luPos(e.c, p, e.i); el.style.transform = tr(b);
    K.an(el, [{ transform: tr(a) }, { transform: tr([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 16]) + ' scale(1.18)', offset: .5, easing: 'ease-in' }, { transform: tr(b) }], 108, { easing: 'ease-out' }); await wait(112); if (j !== jeton) return;
  }
  M.son('piece-place'); barres();
  if (e.v.length) {
    const p = K.pos(el); K.gicle('eclat', p.x, p.y, 22, { c: [D.LC[e.v[0].c], '#fff'], v0: 90, v1: 300, s0: 3, s1: 8 }); K.tremble(K.$('.plw'), 5, 320); M.son('capture'); const moi = e.c === Tb.moi, v = e.v[0].c;
    dire(moi ? T('Capturé !', 'Captured!') : T(`${K.EH(nomC(e.c))} capture !`, `${K.EH(nomC(e.c))} captures!`), v === Tb.moi ? T('Ton pion rentre à la maison.', 'Your pawn goes back home.') : T(`Le pion de ${K.EH(nomC(v))} rentre à la maison.`, `${K.EH(nomC(v))}'s pawn goes back home.`)); Z.garde = 1;
    for (const x of e.v) { const q = $p(x.c, x.i), a = lieu(x.c, x.i); Tb.p[x.c][x.i] = -1; const b = lieu(x.c, x.i); if (!q) continue; q.parentNode.append(q); q.style.transform = tr(b); K.an(q, [{ transform: tr(a) + ' rotate(0deg)' }, { transform: tr([(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 80]) + ' rotate(400deg) scale(1.7)', offset: .5 }, { transform: tr(b) + ' rotate(720deg)' }], 740, { easing: 'ease-in-out' }); }
    barres(); await wait(780); if (j !== jeton || !Tb) return;
  }
  if (e.h) { const p = K.pos(el); K.gicle('conf', p.x, p.y, 26, { v0: 80, v1: 260 }); M.son('ludo-home'); if (e.c === Tb.moi) { dire(T('Un pion rentré !', 'One pawn home!'), T('Tu rejoues.', 'You play again.')); Z.garde = 1; } await wait(280); }
}
function annonce() {
  const g = Tb.g, f = estF(Tb.id), n = K.EH(nomC(g)), moi = g && g === Tb.moi, tete = Tb.cause === 'temps' ? T('Temps écoulé. ', 'Time is up. ') : '';
  K.$$('.jr').forEach(x => x.classList.toggle('perd', !!g && x.dataset.c !== g));
  dire(!g ? T('Table terminée', 'Table finished') : f ? (moi ? T('Tu gagnes la Coupe !', 'You win the Cup!') : T(`${n} gagne la Coupe`, `${n} wins the Cup`)) : moi ? T('Tu passes au tour suivant !', 'You are through to the next round!') : T(`${n} passe au tour suivant`, `${n} goes through`), tete + (!g ? T('Personne ne se qualifie ici.', 'Nobody qualifies here.') : f ? T('Le podium arrive.', 'The podium is coming.') : moi ? T('On attend la fin des autres tables.', 'Waiting for the other tables to finish.') : Tb.moi ? T('Les meilleurs suivants peuvent encore être repêchés.', 'The best runners-up can still go through.') : T('On attend la fin des autres tables.', 'Waiting for the other tables to finish.')));
}
async function termine(j) {
  Tb.garde = 1; limAt = 0; dire(Tb.cause === 'temps' ? T('Temps écoulé !', 'Time is up!') : T(`${K.EH(nomC(Tb.ord[0]))} a rentré ses deux pions`, `${K.EH(nomC(Tb.ord[0]))} brought both pawns home`), T('On compare les barres.', 'Comparing the bars.'));
  K.an(K.$('#chr'), [{ transform: 'scale(1)' }, { transform: 'scale(1.6)', offset: .3 }, { transform: 'scale(1)' }], 600); K.$$('.jr em u').forEach((u, k) => K.an(u, [{ transform: 'scaleX(0)' }, { transform: u.style.transform }], 1100, { delay: k * 70 })); await wait(K.calme() ? 300 : 1300); if (j !== jeton) return;
  annonce(); const e = K.$(`.jr[data-c="${Tb.g}"]`); if (e) { const p = K.pos(e); K.gicle('conf', p.x, p.y, 40, { v0: 120, v1: 360, a: -1.57, e: 1.2 }); } M.son(Tb.g && Tb.g === Tb.moi ? 'win' : 'success'); await wait(2200); if (j !== jeton || !Tb) return; Tb.garde = 0; setTimeout(() => API.maj(), 0);
}

/* ---------- scenes ---------- */
async function tirer(d) {
  dernierTir = String(S().depart); const z = K.$('#tab'); if (!z) return; K.voir(z);
  const cc = K.$$('#tab .pl').filter(c => c.getAttribute('fill') !== 'none'), c0 = K.pos(z), ox = c0.x, oy = c0.t + Math.min(c0.h / 2, 190);
  if (!K.calme() && cc.length) {
    const sac = document.createElement('div'); sac.className = 'vol sac'; sac.style.cssText = `left:${ox - 42}px;top:${oy - 52}px`; sac.innerHTML = D.sac; K.W().append(sac); cc.forEach(c => { c.style.opacity = 0; });
    try {
      K.an(sac, [{ transform: 'translateY(-60px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320); await d(330); M.son('dice-roll');
      K.an(sac, K.LET(9).map(i => ({ transform: `rotate(${i === 8 ? 0 : i % 2 ? 13 : -13}deg) translateY(${i % 2 ? -7 : 0}px)` })), 800, { easing: 'linear' }); await d(800);
      const el = Math.min(70, 1500 / cc.length); cc.slice().sort(() => Math.random() - .5).forEach((c, i) => { const p = K.pos(c); c.style.opacity = ''; K.an(c, [{ transform: `translate(${ox - p.x}px,${oy - 24 - p.y}px) scale(1.7)`, opacity: 1 }, { transform: `translate(${(ox - p.x) * .45}px,${(oy - p.y) * .45 - 46}px) scale(1.7)`, offset: .5 }, { transform: 'none', opacity: 1 }], 560, { delay: i * el, easing: 'cubic-bezier(.3,0,.5,1)' }); });
      await d(560 + cc.length * el); K.an(sac, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], 220, { fill: 'both' }); await d(200);
    } finally { sac.remove(); cc.forEach(c => { c.style.opacity = ''; }); }
  }
  const m = K.$('.tbl.mienne'); if (m) { K.an(m, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: .4 }, { transform: 'scale(1)' }], 600); const p = K.pos(m); K.gicle('conf', p.x, p.y, 26, { v0: 80, v1: 260 }); M.son('success'); } await d(600);
}
async function sacre(d) {
  const c = S(), g = (c.podium || []).find(x => x.r === c.moi); if (!c.podium?.length) return; const neuf = !M.vu().coupe; M.marque({ coupe: 1 }); const l = g && neuf ? g.l : 0; if (l) K.avant(l); K.voir(K.$('.scene'));
  const cc = ['.p3', '.p2', '.p1'].map(K.$).filter(Boolean), t = K.$('.trophee'), w = K.$('.wax'); [...cc, t, w].forEach(e => { e.style.opacity = 0; }); await d(160); await K.libre(d);
  for (const e of cc) { e.style.opacity = ''; K.an(e, [{ transform: 'translateY(105%)' }, { transform: 'translateY(-5%)', offset: .75 }, { transform: 'none' }], 420); await d(300); const p = K.pos(e); K.gicle('fum', p.x, p.y + p.h / 2, 6, { c: ['#b9ac8c'], v0: 30, v1: 90, g: -10 }); }
  await K.libre(d); t.style.opacity = ''; K.an(t, [{ transform: 'translateY(-260px) rotate(-14deg)' }, { transform: 'translateY(0) scale(1.18,.8)', offset: .62, easing: 'ease-out' }, { transform: 'translateY(-16px) scale(.95,1.06)', offset: .8, easing: 'ease-in' }, { transform: 'none' }], 820, { easing: K.CHUTE }); await d(510); K.tremble(K.$('.scene'), 5, 300); K.pluie(110); M.son('win'); if (l) K.gagne(l, t); await d(1500);
  await K.libre(d); w.style.opacity = ''; K.an(w, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(76% at 50% 50%)' }], 1500, { easing: 'cubic-bezier(.6,0,.2,1)' }); K.an(K.$('.rev'), [{ transform: 'none' }, { transform: 'scale(1.03) rotate(1.2deg)', offset: .5 }, { transform: 'none' }], 1500); await d(1500);
}

/* ---------- branchements ---------- */
const etape = () => { const c = S(); return c.et + c.tours.length; };
// Va au bon endroit quand l'etape change : tirage, ma table, tableau, podium.
function dirige() {
  const c = S(); cle = etape(); Z.m = ''; K.stop();
  if (c.et !== 'jeu') { if (Tb) { jeton++; Tb = null; file = []; tourne = 0; socket.emit('evt-table-quitte'); } pose(''); K.rendre(); if (c.et === 'tirage' && c.au - M.now() > 4500 && dernierTir !== String(c.depart)) K.seq(tirer); else if (c.et === 'fini' && !M.vu().coupe) K.seq(sacre); return; }
  const v = lu(), ma = laMienne(), mienne = ma && !encours().find(t => t.id === ma.id).clos;
  if (v && v !== '-' && encours().some(t => t.id === v)) return charge(v);
  if (mienne && v !== '-') return charge(ma.id);
  Tb = null; K.rendre();
}
const API = {
  maj() {
    if (Tb && Tb.garde) return; // la fin de table se lit d'abord
    if (cle !== etape()) { pose(''); return dirige(); }
    if (mode() === 'table' || cs === sigC()) return;
    if (K.occupe()) { clearTimeout(plusT); plusT = setTimeout(() => { if (M.mod.dansCoupe()) API.maj(); }, 1200); return; } K.rendre();
  },
  evenement(ev) { M.pose(ev.state); API.maj(); return true; },
  reprise() { if (Tb && M.mod.dansCoupe()) charge(Tb.id); },
};
let cs = '', plusT = 0;
const sigC = () => { const { now, ...r } = S(); return JSON.stringify([r, M.S.pseudo]); };
{
  K = window._evtK; const { V, A, ENTREE, PREP } = K;
  V.coupe = {
    s: () => { cs = sigC(); return { table: laTable, tableau, fin, ticket }[mode()](); },
    x: () => K.liste(T('Comment ça marche', 'How it works'), T(['Inscris-toi avant 16 h, puis sois là pour l\'appel : le tirage au sort place les présents à des tables de quatre.', 'Format court : 2 pions par joueur, dont un déjà sorti, et 12 minutes au plus par table. À la fin du temps, le plus avancé gagne.', 'Tu as 20 secondes par action. Ensuite, le jeu joue pour toi.', 'Le premier de chaque table passe au tour suivant. Les meilleurs deuxièmes complètent les tables.', 'Des robots remplissent les places vides, mais ils ne peuvent pas se qualifier : c\'est alors le meilleur humain qui passe.', 'Après une minute d\'absence, un robot prend le relais. Ta place reste à toi : reviens quand tu veux.', 'Si tu es éliminé, tu peux regarder les autres tables et la finale en direct.'], ['Sign up before 4 pm, then be here for the roll call: the draw seats those present at tables of four.', 'Short format: 2 pawns each, one already out, and 12 minutes at most per table. When time is up, the furthest ahead wins.', 'You have 20 seconds per action. After that, the game plays for you.', 'The first of each table goes through. The best runners-up complete the next tables.', 'Robots fill the empty seats, but they cannot qualify: the best human goes through instead.', 'After a minute away, a robot takes over. The seat stays yours: come back whenever you like.', 'If you are knocked out, you can watch the other tables and the final live.'])) + K.prix(T([['1er', '2000 Libs et le plateau de pagne'], ['2e', '500 Libs'], ['3e', '250 Libs'], ['4e', '100 Libs']], [['1st', '2000 Libs and the wax print board'], ['2nd', '500 Libs'], ['3rd', '250 Libs'], ['4th', '100 Libs']])),
    sig: sigC, apres: () => { auto(K.W().getRootNode()); if (mode() === 'table') { etat(); temps(); } }, maj: API.maj, evenement: API.evenement, reprise: API.reprise,
  };
  PREP.coupe = () => { Z.m = ''; }; ENTREE.coupe = () => { M.get(); if (Tb && S().et === 'jeu' && cle === etape()) charge(Tb.id); else dirige(); };
  Object.assign(A, {
    ins(v) { Z.m = ''; M.demande('evt-inscris', { oui: v === '1' }).then(r => { if (r.err) { Z.m = `<b>${T('Inscription non enregistrée', 'Entry not saved')}</b>${r.err === 'complet' ? T('La Coupe est complète.', 'The Cup is full.') : r.err === 'ferme' ? T('Les inscriptions sont fermées.', 'Sign-ups are closed.') : K.err(r.err)}`; if (K.vue() === 'coupe') K.rendre(); return; } M.pose(r.state); if (K.vue() !== 'coupe') return; K.rendre(); if (v === '1' && S().ins) { K.frappe(K.$('.ins'), -9); K.an(K.$('.souche'), [{ transform: 'none' }, { transform: 'translate(4px,5px) rotate(5deg)' }], 420); } }); return 1; },
    regarde(v) { K.stop(); charge(v); return 1; },
    tableau() { jeton++; Tb = null; file = []; tourne = 0; pose('-'); socket.emit('evt-table-quitte'); K.stop(); cle = etape(); return undefined; },
    de() { joue('de'); return 1; }, pion(v) { joue(+v); return 1; },
  });
  const retour = A.retour;
  A.retour = () => {
    if (K.vue() !== 'coupe' || !Tb || !Tb.moi || Tb.clos || S().et !== 'jeu') return retour();
    _slateConfirm({ title: T('Quitter ta table ?', 'Leave your table?'), text: T('Un robot jouera à ta place. Tu peux revenir tant que la table n\'est pas finie.', 'A robot will play for you. You can come back as long as the table is not finished.'), ok: T('Quitter', 'Leave'), cancel: T('Rester', 'Stay') }).then(ok => { if (ok) { jeton++; Tb = null; file = []; tourne = 0; socket.emit('evt-table-quitte'); showScreen('events'); } }); return 1;
  };
  const ici = document.getElementById('screen-evt');
  ici.addEventListener('pointerdown', () => { derAct = Date.now(); }, { passive: true }); addEventListener('keydown', () => { derAct = Date.now(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Tb && !Tb.clos && M.mod.dansCoupe()) charge(Tb.id); });
  setInterval(temps, 500);
}
function auto(r) { if (r._auto) return; r._auto = 1; r.addEventListener('change', e => { if (e.target.id !== 'auto') return; try { localStorage.setItem('libero_ludo_auto', e.target.checked ? '1' : '0'); } catch {} etat(); }); }
let demandeAt = 0;
function temps() {
  if (document.hidden || !M.mod?.dansCoupe() || !M.S) return;
  const c = K.$('#chr'), b = K.$('.tps u'), k = K.$('[data-cpt]');
  if (c && Tb) { const ms = Tb.clos ? 0 : finAt - Date.now(); c.textContent = mmss(ms); c.classList.toggle('urg', !Tb.clos && ms < 15_000); }
  if (b && Tb) { const l = Math.max(0, limAt - Date.now()), moi = !Tb.clos && Tb.cp === Tb.moi; b.parentNode.classList.toggle('on', moi); b.style.transform = `scaleX(${moi ? Math.min(1, l / 20_000) : 0})`; b.classList.toggle('court', l < 6000); }
  if (k) { const ms = +k.dataset.cpt - M.now(); k.querySelector('b').textContent = mmss(ms); if (ms < -2500 && Date.now() - demandeAt > 4000) { demandeAt = Date.now(); M.get(); } }
}
})();
