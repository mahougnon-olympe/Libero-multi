/* Evenements de janvier 2027 : les ecrans. Charge a la demande par evenements.js (dessins : evt-dessins.js, Coupe Ludo : evt-tournoi.js).
   - Deux hotes, chacun dans son shadow DOM : #evt-box (le programme, dans l'ecran Evenements) et #screen-evt (un evenement ouvert).
   - Une vue = V[nom] : s() dessine la scene, x() la colonne d'aide. ENTREE[nom] joue l'arrivee. A = les actions des boutons (data-a).
   - Une seule scene animee a la fois (seq) ; changer d'ecran l'arrete net. Les animations se taisent si l'appareil demande moins de mouvement,
     et les secousses et flashs suivent le reglage « Effets lumineux » du site.
   - Les gains sont deja credites par le serveur : ici, les eclairs ne font que voler jusqu'au compteur. */
(function () {
'use strict';
const M = window._evt, D = window._evtD, T = M.T, EH = _escHtml;
const { I, RC, robot, grimpeur, TROUPE, mini, post, dechire, routeSvg, zpos, LG, cadenas, eclair } = D;
const EO = 'cubic-bezier(.16,1,.3,1)', CHUTE = 'cubic-bezier(.5,0,.85,.45)';
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let calme = mq.matches, W = null, hote = null, vue = 'prog';
const $ = s => W && W.querySelector(s), $$ = s => (W ? [...W.querySelectorAll(s)] : []);
const lum = () => !!window._fxOn?.();
const langue = () => T('fr', 'en');

/* ---------- moteur d'effets ---------- */
const an = (el, kf, d = 400, o = {}) => { if (el && !calme) return el.animate(kf, { duration: vite ? 1 : d, easing: EO, fill: 'backwards', ...o, delay: vite ? 0 : o.delay || 0 }); };
let jt = 0, occupe = 0, vite = 0, sale = 0; const STOP = {};
const stop = () => { jt++; occupe = 0; vite = 0; $('#duel')?.remove(); $$('.vol').forEach(e => e.remove()); P.length = 0; solde(); };
// Une scene : f recoit d(ms), qui attend, ou qui s'interrompt si une autre scene a commence.
async function seq(f) {
  stop(); const j = jt; occupe = 1;
  const d = ms => new Promise((r, x) => setTimeout(() => (j === jt ? r() : x(STOP)), vite ? 0 : calme ? Math.min(ms, 90) : ms));
  try { await f(d); } catch (e) { if (e !== STOP) throw e; } finally { if (j === jt) { occupe = 0; vite = 0; solde(); if (sale) { sale = 0; rendre(); } } }
}
// Un panneau du site (nouveau niveau, cadeau du jour...) cache l'ecran : la scene attend qu'il soit ferme.
const cache = () => { if (document.hidden) return true; const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!e && e !== document.body && e !== document.documentElement && !hote.contains(e) && !e.closest('.screen'); };
const libre = async d => { while (cache()) await d(250); };
/* Particules : une toile posee sur la page, retiree quand il n'y a plus rien a dessiner. */
const P = [], ECLAIR = new Path2D('M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'); let raf = 0;
const pos = el => { const p = W.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2, l: r.left - p.left, t: r.top - p.top, w: r.width, h: r.height }; };
const COUL = ['#d23a4f', '#f7c948', '#2b5fb8', '#2f8a4e', '#fffdf4', '#e5823a'], al = (a, b) => a + Math.random() * (b - a);
function gicle(type, x, y, n, o = {}) {
  if (calme || vite) return;
  for (let i = 0; i < n; i++) { const a = o.a != null ? o.a + al(-o.e || -.5, o.e || .5) : al(0, 6.283), v = al(o.v0 || 60, o.v1 || 260); P.push({ k: type, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 520, r: al(0, 6), vr: al(-9, 9), s: al(o.s0 || 4, o.s1 || 9), c: o.c ? o.c[i % o.c.length] : COUL[i % COUL.length], t: -(o.et || 0) * i / n, d: al(o.d0 || .7, o.d1 || 1.3) }); }
  go();
}
const pluie = (n = 70) => { if (calme || vite) return; const w = W.clientWidth, h0 = Math.max(0, -W.getBoundingClientRect().top) - 12; for (let i = 0; i < n; i++) P.push({ k: 'conf', x: al(0, w), y: h0, vx: al(-30, 30), vy: al(110, 260), g: 70, r: al(0, 6), vr: al(-7, 7), s: al(6, 11), c: COUL[i % COUL.length], t: -al(0, .9), d: al(2, 3.2) }); go(); };
function go() {
  if (raf) return;
  const cv = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 1.5); cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3800'; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
  const cx = cv.getContext('2d'); let av = performance.now();
  const f = t => {
    const dt = Math.min(.04, (t - av) / 1000), o = W.getBoundingClientRect(); av = t;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.translate(o.left, o.top);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; if (p.t < 0) continue; const k = p.t / p.d; if (k >= 1) { P.splice(i, 1); if (p.k === 'lib') arrive(); continue; }
      if (p.k === 'lib') { const e = k * k * (3 - 2 * k), x = (1 - e) * (1 - e) * p.x0 + 2 * (1 - e) * e * p.mx + e * e * p.tx, y = (1 - e) * (1 - e) * p.y0 + 2 * (1 - e) * e * p.my + e * e * p.ty; cx.save(); cx.translate(x, y); cx.rotate(Math.sin(p.t * 11) * .45); cx.translate(-12, -12); cx.fillStyle = '#ffd84a'; cx.strokeStyle = '#1d2433'; cx.lineWidth = 1.8; cx.lineJoin = 'round'; cx.fill(ECLAIR); cx.stroke(ECLAIR); cx.restore(); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; cx.fillStyle = p.c;
      if (p.k === 'conf') { cx.rotate(p.r); cx.scale(1, Math.cos(p.r * 1.7)); cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
      else if (p.k === 'fum') { cx.globalAlpha *= .5; cx.beginPath(); cx.arc(0, 0, p.s * (1 + k * 2), 0, 7); cx.fill(); }
      else if (p.k === 'eclat') { cx.rotate(p.r); cx.beginPath(); cx.moveTo(-p.s / 2, p.s / 2); cx.lineTo(p.s / 2, p.s / 3); cx.lineTo(0, -p.s / 2); cx.fill(); }
      else { cx.beginPath(); cx.arc(0, 0, p.s * (1 - k * .5) / 2, 0, 7); cx.fill(); }
      cx.restore();
    }
    if (P.length) raf = requestAnimationFrame(f); else { raf = 0; cv.remove(); }
  };
  raf = requestAnimationFrame(f);
}
/* Le compteur de Libs de l'ecran : aff = ce qui est affiche, vise = ce vers quoi il monte. */
let aff = libsBalance, vise = libsBalance, cr = 0;
const nb = n => n.toLocaleString(T('fr-FR', 'en-GB'));
const compte = () => { const e = $('#libs'); cr = 0; if (!e) { aff = vise; return; } if (calme || aff > vise) aff = vise; else aff += Math.max(1, Math.ceil((vise - aff) / 7)); if (aff >= vise) aff = vise; e.textContent = nb(aff); if (aff < vise) cr = requestAnimationFrame(compte); };
const lance = () => { if (!cr && aff !== vise) cr = requestAnimationFrame(compte); };
function solde() { vise = libsBalance; lance(); }
const arrive = () => { an($('.libs'), [{ transform: 'scale(1.13)' }, { transform: 'none' }], 220); lance(); };
// A appeler avant une scene dont les gains (n) sont deja dans le solde : le compteur repart d'avant.
const avant = n => { aff = vise = Math.max(0, libsBalance - n); const e = $('#libs'); if (e) e.textContent = nb(aff); };
function gagne(n, el) {
  if (!n) return; vise += n; M.son('coin'); if (!el || calme || vite) return compte();
  const a = pos(el), b = pos($('.libs')), m = Math.min(14, 4 + Math.round(n / 45)), w = W.clientWidth;
  for (let i = 0; i < m; i++) P.push({ k: 'lib', x0: a.x, y0: a.y, mx: al(20, w - 20), my: Math.min(a.y, b.y) + al(-30, 90), tx: b.l + 16, ty: b.y, t: -i * .055, d: al(.65, .85) }); go();
  const s = document.createElement('b'); s.className = 'vol plus'; s.textContent = `+${n} Libs`; s.style.cssText = `left:${Math.min(Math.max(a.x - 45, 8), w - 110)}px;top:${a.y - 14}px`; W.append(s);
  an(s, [{ transform: 'translateY(8px) scale(.6)', opacity: 0 }, { transform: 'translateY(-14px) scale(1.1)', opacity: 1, offset: .25 }, { transform: 'translateY(-26px)', opacity: 1, offset: .75 }, { transform: 'translateY(-44px)', opacity: 0 }], 1300, { fill: 'both' }); setTimeout(() => s.remove(), 1300);
}
/* Un double qui vole d'un endroit a un autre. */
function vole(html, a, b, ms, o = {}) {
  if (calme || vite) return; const e = document.createElement('div'); e.className = 'vol ' + (o.c || ''); e.innerHTML = html; e.style.cssText = `left:${a.l}px;top:${a.t}px;width:${a.w}px;height:${a.h}px;transform-origin:0 0;`; W.append(e);
  const dx = b.l - a.l, dy = b.t - a.t, s = b.w / a.w, h = o.arc ?? 40;
  an(e, [{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - h}px) scale(${(1 + s) / 2 * 1.15}) rotate(${o.rot || 0}deg)`, offset: .5, easing: 'cubic-bezier(.4,0,.6,1)' }, { transform: `translate(${dx}px,${dy}px) scale(${s})` }], ms, { easing: 'cubic-bezier(.3,0,.7,1)', fill: 'both' }); setTimeout(() => e.remove(), ms + 20);
}
const glisse = (el, a, ms = 260) => { if (!el || !a) return; const b = pos(el); an(el, [{ transform: `translate(${a.l - b.l}px,${a.t - b.t}px)` }, { transform: 'none' }], ms); };
const secoue = (el, f = 6, ms = 420) => an(el, [0, -1, 1, -.8, .7, -.4, .2, 0].map(k => ({ transform: `translateX(${k * f}px)` })), ms, { easing: 'linear' });
// Tremblement d'une grande zone : seulement si le joueur a active les effets lumineux.
const tremble = (el, f, ms) => { if (lum()) secoue(el, f, ms); };
const frappe = (el, rot = -6) => {
  if (!el) return; an(el, [{ transform: `scale(2.6) rotate(${rot - 14}deg)`, opacity: 0 }, { transform: `scale(.93) rotate(${rot}deg)`, opacity: 1, offset: .6, easing: 'ease-out' }, { transform: `scale(1) rotate(${rot}deg)` }], 420, { easing: CHUTE });
  setTimeout(() => M.son('stamp'), calme ? 0 : 240);
  if (!calme && !vite) { const p = pos(el); setTimeout(() => { if (el.isConnected) { gicle('encre', p.x, p.y, 26, { c: ['#d23a4f', '#a82638'], v0: 90, v1: 300, s0: 3, s1: 9, d0: .35, d1: .8 }); tremble($('.in'), 4, 260); } }, 250); }
};
const tape = (el, ms = 17) => { if (!el || calme) return; const t = el.textContent, j = jt; el.setAttribute('aria-label', t); el.textContent = ''; let i = 0; const f = () => { if (!el.isConnected) return; if (j !== jt) { el.textContent = t; return; } el.textContent = t.slice(0, ++i); if (i < t.length) setTimeout(f, ms); }; f(); };
const voir = el => { if (!el) return; const r = el.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .55) scrollTo({ top: scrollY + r.top - 78, behavior: calme ? 'auto' : 'smooth' }); };

/* ---------- petits morceaux communs ---------- */
const ti = (t, x = '') => `<div class="ti"><h2>${t}</h2>${x ? `<span>${x}</span>` : ''}</div>`;
const dit = (c, b, t = '') => `<p class="dit ${c}"><b>${b}</b>${t}</p>`;
const liste = (t, l) => `<h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const prix = l => `<h3>${T('Ce qu\'on gagne', 'What you can win')}</h3><table class="gains"><tbody>${l.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
const err = e => ({
  reseau: T('La connexion est coupée. Réessaie dans un instant.', 'The connection dropped. Try again in a moment.'),
  vite: T('Doucement, réessaie dans quelques secondes.', 'Slow down, try again in a few seconds.'),
  pseudo: T('Choisis d\'abord un pseudo.', 'Pick a username first.'),
  ferme: T('Cet événement n\'est pas ouvert en ce moment.', 'This event is not open right now.'),
}[e] || T('Ça n\'a pas marché. Réessaie dans un instant.', 'That did not work. Try again in a moment.'));
const Z = { psm: '', dos: 0, sem: null, album: 0, pas: null, tv: null, tm: null, dit: '', jeu: '', txt: {}, faux: -1, mot: [], mm: '', ou: {}, lu: 0, eln: null };
const pseudoV = () => `<form class="card ps" data-f="pseudo"><p class="mainv">${T('Choisis un pseudo pour participer', 'Pick a username to take part')}</p><div class="psl"><input id="ps" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${T('Ton pseudo', 'Your username')}" value="${EH((localStorage.getItem('playerName') || '').slice(0, 20))}" placeholder="${T('Ton pseudo', 'Your username')}"><button class="btn p">OK</button></div><p class="small" role="status">${Z.psm}</p></form>`;
/* Compte a rebours vers une heure donnee. */
const reste = au => { const s = Math.max(0, Math.floor((au - M.now()) / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
const rebours = au => `<div class="reb" role="timer" data-au="${au}">${reste(au).map((n, i) => `<div><b data-r="${i}">${String(n).padStart(2, '0')}</b><small>${T(['jours', 'heures', 'min', 'sec'], ['days', 'hours', 'min', 'sec'])[i]}</small></div>`).join('')}</div>`;
let demandeAt = 0;
setInterval(() => {
  const r = $('.reb'); if (!r || document.hidden || !hote.offsetParent) return; const l = reste(+r.dataset.au);
  l.forEach((n, i) => { const b = r.querySelector(`[data-r="${i}"]`), t = String(n).padStart(2, '0'); if (b && b.textContent !== t) { b.textContent = t; an(b, [{ transform: 'translateY(-70%) rotateX(80deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260); } });
  if (l.every(n => !n) && Date.now() - demandeAt > 5000) { demandeAt = Date.now(); setTimeout(M.get, 400 + Math.random() * 1600); }
}, 1000);

const LX = () => [
  { n: 'Ganvié', d: T('2 et 3 janvier', '2 and 3 January'), c: '2 - 3', j: 2, s: T('la cité sur pilotis', 'the city on stilts'), v: T('À Ganvié, les maisons ont les pieds dans l\'eau et le marché se fait en pirogue.', 'In Ganvié, the houses stand in the water and people go to market by canoe.') },
  { n: 'Ouidah', d: T('9 et 10 janvier', '9 and 10 January'), c: '9 - 10', j: 9, s: T('la plage et les tambours', 'the beach and the drums'), v: T('À Ouidah, les tambours répondent aux vagues. Le 10 janvier, toute la ville est en fête.', 'In Ouidah, the drums answer the waves. On 10 January, the whole town celebrates.') },
  { n: 'Abomey', d: T('16 et 17 janvier', '16 and 17 January'), c: '16 - 17', j: 16, s: T('les palais royaux', 'the royal palaces'), v: T('À Abomey, les murs des palais racontent l\'histoire des rois.', 'In Abomey, the palace walls tell the story of the kings.') },
  { n: 'Pendjari', d: T('23 et 24 janvier', '23 and 24 January'), c: '23 - 24', j: 23, s: T('la savane au couchant', 'the savannah at sunset'), v: T('À la Pendjari, on croise des éléphants, des buffles et des lions.', 'In Pendjari, you can meet elephants, buffaloes and lions.') }];
const JEUX = () => ({ connect4: [T('Puissance 4', 'Connect 4'), I.p4], checkers: [T('Dames', 'Checkers'), I.da], chess: [T('Échecs', 'Chess'), I.ec] });
const nivK = n => (n < 3 ? 'easy' : n < 6 ? 'medium' : n < 9 ? 'hard' : 'extreme');
const niv = n => T({ easy: 'Facile', medium: 'Moyen', hard: 'Difficile', extreme: 'Extrême' }, { easy: 'Easy', medium: 'Medium', hard: 'Hard', extreme: 'Extreme' })[nivK(n)];

/* ---------- les vues ---------- */
const V = {};
const ligne = (v, t, s, et, c = '') => `<button class="ev ${c}" data-a="va" data-v="${v}">${mini[v]}<span class="tx"><b>${t}</b><small>${s}</small></span>${et ? `<span class="et2 ${et[1] || ''}">${et[0]}</span>` : ''}</button>`;
V.prog = {
  s() {
    const S = M.S, t = M.now(), av = t < M.OUV, s = S.saison, lx = LX();
    const n = s.cible != null ? s.p[s.cible] : 0, tot = s.p.filter(x => x >= s.but).length, live = [T('En direct', 'Live'), 'vif'];
    const sai = ligne('saison', T('Le tour du Bénin', 'The tour of Benin'), av || s.cible == null ? T('Quatre cartes postales, une par week-end. Chaque partie finie fait avancer ton voyage.', 'Four postcards, one per weekend. Every finished game moves your trip forward.') : T(`Carte ${M.DE[s.cible]}. Chaque partie finie fait avancer ton voyage.`, `${lx[s.cible].n} card. Every finished game moves your trip forward.`), av ? null : s.fini ? [T('Terminé', 'Complete'), 'ok'] : s.cible == null ? [`${tot} / 4`, 'ok'] : [`${n} / ${s.but}`], 'sai');
    if (!S.coupe) return `${sai}`;
    const to = S.tour, c = S.coupe, e = S.echecs, h = S.chasse;
    const dem = x => (x.phase === 'live' ? live : null);
    const eC = c.et === 'ins' ? (c.ins ? [T('Inscrit', 'Signed up'), 'ok'] : c.n ? [T(`${c.n} inscrit${c.n > 1 ? 's' : ''}`, `${c.n} signed up`)] : null) : c.et === 'fini' ? [T('Podium', 'Podium'), 'ok'] : c.et === 'annulee' ? [T('Annulée', 'Cancelled')] : live;
    // Un evenement par week-end, dans l'ordre ; ceux qui sont finis descendent en bas de la page.
    const l = [
      [T('Du 2 au 24 janvier', '2 to 24 January'), sai, s.phase === 'fini'],
      [T('9 et 10 janvier', '9 and 10 January'), ligne('tour', T('La tour du robot', 'The robot tower'), T('Bats-le étage par étage. Dix étages pour devenir « Briseur de robot ».', 'Beat it floor by floor. Ten floors to become a "Bot breaker".'), to.best ? [T(`Étage ${to.best}`, `Floor ${to.best}`), 'ok'] : dem(to)), to.phase === 'fini'],
      [T('Samedi 16 janvier', 'Saturday 16 January'), ligne('coupe', T('Coupe Ludo', 'Ludo Cup'), T('16 h, heure du Bénin. Tables de 4, le vainqueur continue.', '4 pm, Benin time. Tables of 4, the winner goes on.'), eC), t > c.depart + M.JOUR],
      [T('Dimanche 24 janvier', 'Sunday 24 January'), ligne('echecs', T('Problème d\'échecs', 'Chess problem'), T('Mat en 2 coups, une seule tentative. De 8 h à minuit.', 'Mate in 2, one attempt only. From 8 am to midnight.'), e.phase === 'fini' ? [T('Solution', 'Solution'), 'ok'] : e.phase === 'live' && e.deux.res ? [e.deux.res === 'ok' ? T('Réussi', 'Solved') : T('Joué', 'Played'), 'ok'] : dem(e)), t > e.fin + M.JOUR],
      [T('Dimanche 31 janvier', 'Sunday 31 January'), ligne('chasse', T('Chasse au trésor', 'Treasure hunt'), T('Cinq mots cachés dans un chapitre gratuit. De 8 h à minuit.', 'Five words hidden in a free chapter. From 8 am to midnight.'), h.phase === 'fini' ? [T('Réponses', 'Answers'), 'ok'] : h.phase === 'live' && h.fini ? [T('Trouvé', 'Found'), 'ok'] : dem(h)), t > h.fin + M.JOUR]];
    const passe = l.filter(x => x[2]).map(x => x[1]).join('');
    return `<div class="defile">${Object.entries(TROUPE).map(([k, g]) => `<button class="tr-${k}" data-a="va" data-v="${k}" tabindex="-1" aria-hidden="true"><span>${g}</span></button>`).join('')}</div>
    ${av ? rebours(M.OUV) + `<p class="small ctr">${T('Ouverture vendredi soir à minuit, heure du Bénin.', 'Opens at midnight on Friday night, Benin time.')}</p>` : ''}
    ${l.filter(x => !x[2]).map(x => `<p class="jour">${x[0]}</p>${x[1]}`).join('')}${passe ? `<p class="jour">${T('Déjà passé', 'Already over')}</p>${passe}` : ''}`;
  },
  sig: () => JSON.stringify([M.now() < M.OUV, M.S.saison, M.S.tour?.best, M.S.tour?.phase, M.S.coupe && [M.S.coupe.et, M.S.coupe.n, M.S.coupe.ins], M.S.echecs && [M.S.echecs.phase, M.S.echecs.deux?.res], M.S.chasse && [M.S.chasse.phase, !!M.S.chasse.fini]]),
};

/* saison */
const cadeauO = k => (Z.sem === 3 ? T('la ', '') : '') + LX()[k].n;
const carteV = (i, n, f) => { const l = LX()[i]; return `<div class="carte c3 ${Z.dos && n >= 10 ? 'dos' : ''}" data-i="${i}"><div class="recto">${post(i)}<div class="voile" style="clip-path:${dechire(f ? 0 : n)}"></div>${n >= 10 ? `<span class="nom">${T(`Bons baisers de ${i === 3 ? 'la ' : ''}${l.n}`, `Greetings from ${l.n}`)}</span><svg class="cachet" viewBox="0 0 90 70" aria-hidden="true"><g fill="none" stroke="#22252b" stroke-width="2.6"><circle cx="32" cy="35" r="24"/><circle cx="32" cy="35" r="17"/><path d="M56 22q8-5 16 0t16 0M58 32q8-5 15 0t15 0M58 42q8-5 15 0t15 0"/></g><text x="32" y="33" text-anchor="middle" font-size="11" font-weight="800" fill="#22252b">${l.j}</text><text x="32" y="44" text-anchor="middle" font-size="9" font-weight="800" fill="#22252b">${T('JANV.', 'JAN')}</text></svg>` : ''}</div>${n >= 10 ? `<div class="verso"><p>${l.v}</p><div class="adr"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M1 1H39V47H1Z" fill="#fff" stroke="#8a7a5c" stroke-width="2" stroke-dasharray="3 2.4"/><path d="M6 6H16V42H6Z" fill="#2f8a4e"/><path d="M16 6H34V24H16Z" fill="#f7c948"/><path d="M16 24H34V42H16Z" fill="#d23a4f"/></svg><span>${T('Pour toi', 'For you')}</span><span>Libero's Multi</span></div></div>` : ''}</div>`; };
V.saison = {
  s() {
    const S = M.S.saison, lx = LX(), i = Z.sem, n = Z.pas[i], l = lx[i], f = !S.cartes[i].ouverte, tot = Z.pas.filter(x => x >= S.but).length, fini = S.phase === 'fini';
    if (Z.album) return `${ti(T('Ton carnet', 'Your notebook'), T('4 / 4 cartes', '4 / 4 cards'))}<div class="eventail">${[0, 1, 2, 3].map(k => `<div class="carte" style="--k:${k}">${post(k)}</div>`).join('')}</div><div class="ruban"><span>${T('Grand voyageur', 'Great traveller')}</span></div>${dit('ok', T('Tour du Bénin terminé', 'Tour of Benin complete'), T('Tu as gagné le titre « Grand voyageur », le fond « Carnet de voyage » et 200 Libs. Ils t\'attendent dans ton casier.', 'You won the "Great traveller" title, the "Travel notebook" wallpaper and 200 Libs. They are waiting in your locker.'))}<div class="duo"><button class="btn" data-a="album" data-v="0">${T('Revoir mes cartes', 'See my cards')}</button><button class="btn p" data-a="casier">${T('Mon casier', 'My locker')}</button></div>`;
    const pa = (k, t) => `<div class="${n >= k ? 'o' : ''}">${n >= k ? I.ok : I.rond}<span>${k} ${T('parties', 'games')}</span><b>${t}</b></div>`;
    const ici = S.cible === i;
    return `${ti(T('Le tour du Bénin', 'The tour of Benin'), T(`${tot} / 4 cartes`, `${tot} / 4 cards`))}<div class="sem" role="group" aria-label="${T('Les quatre week-ends', 'The four weekends')}">${lx.map((x, k) => `<button data-a="sem" data-v="${k}" aria-pressed="${k === i}">${x.n}<small>${x.c} ${T('janv.', 'Jan')}</small></button>`).join('')}</div>${carteV(i, n, f)}
    ${f ? `<p class="dit"><b>${l.n}, ${l.s}</b>${T(`Cette carte s'ouvre le ${l.j} janvier.`, `This card opens on ${l.j} January.`)}</p>` : `${routeSvg(n)}<p class="mainv" id="ou">${n >= S.but ? T('Carte gagnée !', 'Card won!') : n ? T(`${n} partie${n > 1 ? 's' : ''} sur ${S.but}, continue`, `${n} of ${S.but} games, keep going`) : T(`Direction ${i === 3 ? 'la ' : ''}${l.n}`, `Next stop: ${l.n}`)}</p>
    ${!M.S.pseudo && !fini ? pseudoV() : ''}<div class="card pal">${pa(3, '20 Libs')}${pa(6, '40 Libs')}${pa(10, T('Carte et 60 Libs', 'Card and 60 Libs'))}</div>
    ${n >= S.but ? `<button class="btn" data-a="dos">${Z.dos ? T('Revoir l\'image', 'See the picture') : T('Retourner la carte', 'Flip the card')}</button>` : fini ? dit('', T('La saison est terminée', 'The season is over')) : ici ? `<button class="btn p" data-a="jouer">${T('Jouer une partie', 'Play a game')}</button><p class="small ctr">${T('Tous les jeux et les quiz comptent, même perdus, même contre un robot.', 'Every game and quiz counts, even when you lose, even against a robot.')}</p>` : `<button class="btn p" data-a="ici">${T(`Compter mes parties pour ${l.n}`, `Count my games for ${l.n}`)}</button>`}`}
    ${S.fini ? `<button class="btn" data-a="album" data-v="1">${T('Ouvrir mon carnet', 'Open my notebook')}</button>` : ''}`;
  },
  x: () => liste(T('Comment ça marche', 'How it works'), T(['Chaque partie terminée fait rouler ton zémidjan et déchire un morceau du papier qui cache la carte. Perdre compte aussi : c\'est jouer qui fait avancer.', 'Dix parties suffisent pour gagner la carte du week-end.', 'Un week-end manqué se rattrape : une carte ouverte le reste jusqu\'au dimanche 24 janvier à minuit.', 'La carte gagnée se retourne pour lire le message au dos.', 'Une partie abandonnée au bout de quelques secondes ne compte pas.'], ['Every finished game moves your motorbike taxi and tears off a piece of the paper hiding the card. Losing counts too: playing is what moves you forward.', 'Ten games are enough to win the weekend\'s card.', 'You can catch up on a missed weekend: once open, a card stays open until midnight on Sunday 24 January.', 'Flip a card you have won to read the message on the back.', 'A game abandoned after a few seconds does not count.'])) + prix(T([['3 parties', '20 Libs'], ['6 parties', '40 Libs'], ['10 parties', 'la carte postale et 60 Libs'], ['Les 4 cartes', 'le fond « Carnet de voyage », le titre « Grand voyageur » et 200 Libs']], [['3 games', '20 Libs'], ['6 games', '40 Libs'], ['10 games', 'the postcard and 60 Libs'], ['All 4 cards', 'the "Travel notebook" wallpaper, the "Great traveller" title and 200 Libs']])),
};

/* tour du robot */
const BULLES = () => T({ easy: 'Un humain ? Facile.', medium: 'Tu commences à m\'agacer.', hard: 'Je calcule ta défaite.', extreme: 'Personne ne passe ici.' }, { easy: 'A human? Easy.', medium: 'You are starting to annoy me.', hard: 'Calculating your defeat.', extreme: 'Nobody gets past me.' });
V.tour = {
  s() {
    const S = M.S.tour, m = Z.tv || S.m, live = S.phase === 'live';
    if (!m) { // pas encore ouverte, ou terminee
      const e = S.phase === 'fini' ? Math.max(1, S.best) : 1;
      return `${ti(T('La tour du robot', 'The robot tower'))}${corpsTour(e, 0, S.phase === 'avant' ? T('Je t\'attends le 9 janvier.', 'See you on 9 January.') : T('La tour est fermée.', 'The tower is closed.'))}${S.phase === 'avant' ? rebours(S.debut) + `<p class="small ctr">${T('La tour ouvre samedi 9 janvier à 0 h, heure du Bénin, et ferme dimanche 10 à minuit.', 'The tower opens on Saturday 9 January at midnight, Benin time, and closes at the end of Sunday 10.')}</p>` : dit('', T('La tour est fermée', 'The tower is closed'), S.best ? T(`Ton meilleur étage : ${S.best}.`, `Your best floor: ${S.best}.`) : T('Rendez-vous au prochain événement.', 'See you at the next event.'))}${classement(S)}`;
    }
    const J = JEUX(), e = m.et, fin = m.fin; if (!J[Z.jeu] || Z.jeu === m.der) Z.jeu = Object.keys(J).find(k => k !== m.der);
    const peut = live && !fin, mm = Z.tm || (fin ? ['non', `<b>${T('Montée terminée', 'Climb over')}</b>${S.peut ? '' : T('Nouvelle montée demain, si la tour est encore ouverte.', 'A new climb tomorrow, if the tower is still open.')}`] : null);
    return `<div class="ti"><h2>${T('La tour du robot', 'The robot tower')}</h2><div class="vies" role="img" aria-label="${T(`${m.v} vies sur 3`, `${m.v} lives out of 3`)}">${[0, 1, 2].map(k => I.coeur(k < m.v)).join('')}</div></div>${corpsTour(e, fin, Z.dit || BULLES()[nivK(e)])}${mm ? `<p class="dit ${mm[0]}" role="status">${mm[1]}</p>` : ''}
    ${!M.S.pseudo ? pseudoV() : peut ? `<p class="mainv">${T(`Étage ${e}, ${niv(e).toLowerCase()}. Quel jeu ?`, `Floor ${e}, ${niv(e).toLowerCase()}. Which game?`)}</p><div class="trio">${Object.entries(J).map(([k, [n, i]]) => `<button class="jeu" data-a="jeu" data-v="${k}" aria-pressed="${Z.jeu === k}" ${m.der === k ? 'disabled' : ''}>${i}${n}</button>`).join('')}</div><button class="btn p" data-a="duel">${T('Défier le robot', 'Challenge the robot')}</button>${m.der ? `<p class="small ctr">${T(`${J[m.der][0]} : pas deux fois de suite.`, `${J[m.der][0]}: not twice in a row.`)}</p>` : ''}${S.m && S.m.ec ? `<p class="small ctr">${T('Une partie de la tour est ouverte sur un autre écran. En lancer une nouvelle l\'interrompt.', 'A tower game is open on another screen. Starting a new one interrupts it.')}</p>` : ''}` : S.peut ? `<button class="btn p" data-a="remonte">${T('Nouvelle montée', 'New climb')}</button>` : ''}${classement(S)}`;
  },
  x: () => liste(T('Comment ça marche', 'How it works'), T(['Une victoire fait monter d\'un étage, une défaite coûte une vie. Trois vies, une montée par jour, samedi 9 et dimanche 10 janvier.', 'Étages 1 et 2 : Facile. 3 à 5 : Moyen. 6 à 8 : Difficile. À partir du 9 : Extrême.', 'Tu choisis ton jeu à chaque étage, mais jamais deux fois le même de suite.', 'Match nul : tu rejoues l\'étage sans perdre de vie.', 'Tu peux fermer le site et reprendre ta montée plus tard. Quitter une partie commencée compte comme une défaite.', 'Le classement garde ton étage le plus haut du week-end.'], ['A win takes you up one floor, a loss costs a life. Three lives, one climb a day, on Saturday 9 and Sunday 10 January.', 'Floors 1 and 2: Easy. 3 to 5: Medium. 6 to 8: Hard. From floor 9: Extreme.', 'You pick your game on every floor, but never the same one twice in a row.', 'A draw: you replay the floor without losing a life.', 'You can close the site and resume your climb later. Leaving a game you have started counts as a loss.', 'The leaderboard keeps your highest floor of the weekend.'])) + prix(T([['Chaque nouvel étage', '10 Libs'], ['Étage 6 battu', '50 Libs en plus'], ['Étage 10 battu', '200 Libs et le titre « Briseur de robot »']], [['Each new floor', '10 Libs'], ['Floor 6 beaten', '50 extra Libs'], ['Floor 10 beaten', '200 Libs and the "Bot breaker" title']])),
};
function corpsTour(e, fin, bulle) {
  const b = Math.max(1, e - 9); let h = ''; for (let n = b + 9; n >= b; n--) h += `<div class="et ${n < e ? 'fait' : ''} ${n === e && !fin ? 'ici' : ''}" data-n="${n}"><span>${n}</span><span class="f"><i></i><i></i><i></i><i></i></span><span>${n === e && !fin ? T('Tu es ici', 'You are here') : niv(n)}</span></div>`;
  return `<div class="tourw ${fin ? 'chute' : ''}"><p class="bulle">${bulle}</p>${robot(nivK(e))}<div class="corps"><div class="echelle"></div><div class="tour" role="img" aria-label="${T(`Étage ${e}`, `Floor ${e}`)}">${h}</div><div class="gr" style="bottom:${(fin ? 0 : e - b) * 35 + 4}px">${grimpeur}</div></div></div>`;
}
const classement = S => (S.cl && S.cl.length ? `<div class="card"><p class="mainv">${T('Classement du week-end', 'Weekend leaderboard')}</p><ol class="cl">${S.cl.map((x, k) => `<li class="${x.moi ? 'moi' : ''}"><b>${k + 1}</b><span>${EH(x.n)}</span><b>${T(`étage ${x.et}`, `floor ${x.et}`)}</b></li>`).join('')}${S.rang > S.cl.length ? `<li class="moi"><b>${S.rang}</b><span>${T('Toi', 'You')}</span><b>${T(`étage ${S.best}`, `floor ${S.best}`)}</b></li>` : ''}</ol></div>` : '');

/* probleme d'echecs */
let C = null;
const nomP = p => T({ k: 'Roi', q: 'Dame', r: 'Tour', b: 'Fou', n: 'Cavalier', p: 'Pion' }, { k: 'King', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight', p: 'Pawn' })[p.toLowerCase()];
const sanL = s => (langue() === 'en' ? s : s.replace(/[KQRBN]/g, c => ({ K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' }[c])));
const piece = (f, c) => { const y = 8 - c[1], x = 'abcdefgh'.indexOf(c[0]); let i = 0; for (const ch of f.split(' ')[0].split('/')[y]) { if (+ch) i += +ch; else { if (i === x) return ch; i++; } } return ''; };
const echiquier = () => { let sq = ''; const rg = C.f.split(' ')[0].split('/'); for (let y = 0; y < 8; y++) { let x = 0; for (const ch of rg[y]) { if (+ch) { for (let k = 0; k < +ch; k++) sq += cs(x++, y, ''); } else sq += cs(x++, y, ch); } } return sq; };
function cs(x, y, p) {
  const c = 'abcdefgh'[x] + (8 - y), d = (x + y) % 2, lg = C.sel ? C.m.includes(C.sel + c) : false, at = C.att, blanc = p === p.toUpperCase();
  const k = ['sq', d ? 'd' : '', C.lm.includes(c) ? 'lm' : '', C.sel === c || (at && at[0] === c) ? 'se' : '', C.mat && p === 'k' ? 'mat' : '', lg || (at && at[1] === c) ? (p ? 'cp' : 'mv') : ''].join(' ');
  let r = 0; if (lg) { const a = 'abcdefgh'.indexOf(C.sel[0]), b = 8 - C.sel[1]; r = Math.max(Math.abs(a - x), Math.abs(b - y)); }
  return `<button class="${k}" data-a="case" data-v="${c}" ${r ? `style="--r:${r}"` : ''} aria-label="${c}${p ? `, ${T(`${nomP(p).toLowerCase()} ${blanc ? 'blanc' : 'noir'}`, `${blanc ? 'white' : 'black'} ${nomP(p).toLowerCase()}`)}` : ''}">${p ? `<img src="assets/pieces/celtic/${blanc ? 'w' : 'b'}${p.toUpperCase()}.svg" alt="">` : ''}${y === 7 ? `<span class="r">${c[0]}</span>` : ''}${x === 0 ? `<span>${c[1]}</span>` : ''}</button>`;
}
// Etat local de l'echiquier : 'un' (echauffement), 'deux' (le probleme), 'sol' (la solution du lundi).
function neuf(mode) {
  const e = M.S.echecs; C = { mode, sel: null, att: null, lm: [], msg: null, mat: 0, fini: 1, f: '8/8/8/8/8/8/8/8', m: [] };
  if (e.phase === 'avant') return; const x = e[mode === 'un' ? 'un' : 'deux'];
  if (mode === 'sol') { C.f = e.sol ? e.sol.deux.f0 : x.f; return; }
  C.f = x.f; C.m = x.m; C.fini = !x.m.length; if (mode === 'deux' && x.lm) C.lm = x.lm;
  if (e.phase !== 'live') return;
  if (mode === 'un') C.msg = x.ok ? ['ok', T('<b>Échauffement réussi</b>50 Libs pour toi. Le vrai problème t\'attend.', '<b>Warm-up solved</b>50 Libs for you. The real problem is waiting.')] : !x.e ? ['non', T('<b>Plus d\'essai</b>La réponse s\'affiche lundi. Tu peux quand même tenter le problème.', '<b>No tries left</b>The answer shows on Monday. You can still try the problem.')] : null;
  else C.msg = x.res === 'ok' ? ['ok', T('<b>Problème résolu !</b>300 Libs et le tampon du stratège.', '<b>Problem solved!</b>300 Libs and the strategist\'s stamp.')] : x.res ? ['non', T('<b>Raté cette fois</b>La solution se rejoue ici lundi, avec des flèches.', '<b>Not this time</b>The solution will be replayed here on Monday, with arrows.')] : x.et ? ['ok', T('<b>Les Noirs ont répondu</b>Maintenant, termine en un coup.', '<b>Black has replied</b>Now finish in one move.')] : null;
}
V.echecs = {
  s() {
    const e = M.S.echecs;
    if (e.phase === 'avant') return `${ti(T('Le problème du dimanche', 'The Sunday problem'))}<div class="attend">${mini.echecs}</div>${dit('', T('Ouverture dimanche 24 janvier à 8 h', 'Opens Sunday 24 January at 8 am'), T('Un échauffement, puis un mat en 2 coups avec une seule tentative. Heure du Bénin.', 'A warm-up, then a mate in 2 with a single attempt. Benin time.'))}${rebours(e.debut)}`;
    if (!C) neuf(e.phase === 'fini' ? 'sol' : e.un.ok || !e.un.e ? 'deux' : 'un');
    const sol = C.mode === 'sol', w = C.mode === 'un', res = e.deux.res, x = w ? e.un : e.deux, live = e.phase === 'live';
    return `${ti(sol ? T('La solution', 'The solution') : w ? T('Échauffement', 'Warm-up') : T('Le problème', 'The problem'), w ? T('Mat en 1', 'Mate in 1') : T('Mat en 2', 'Mate in 2'))}
    ${live ? `<div class="duo onglets"><button class="btn" data-a="mode" data-v="un" aria-pressed="${w}">${T('Échauffement', 'Warm-up')}</button><button class="btn" data-a="mode" data-v="deux" aria-pressed="${!w}">${T('Le problème', 'The problem')}</button></div>` : ''}
    <p class="small lis">${w ? T('Les Blancs jouent et font mat en un seul coup.', 'White plays and mates in one move.') : T('Les Blancs jouent. Le roi noir doit être mat à ton deuxième coup, quoi que répondent les Noirs.', 'White plays. The black king must be mated on your second move, whatever Black replies.')}</p>
    <div class="bdw"><div class="bd">${echiquier()}</div><svg class="fl" viewBox="0 0 8 8" aria-hidden="true"></svg></div>
    <div id="cmsg" aria-live="polite">${C.att ? `<p class="dit"><b>${C.att[2]}</b>${w ? T(`Essais restants : ${x.e}.`, `Tries left: ${x.e}.`) : x.et ? T('Dernier coup : il doit faire mat.', 'Last move: it has to be mate.') : T('Une seule tentative, on y va ?', 'Only one attempt. Ready?')}</p><div class="duo" style="margin-top:12px"><button class="btn" data-a="non">${T('Changer', 'Change')}</button><button class="btn p" data-a="oui">${T('Jouer ce coup', 'Play this move')}</button></div>` : C.msg ? `<p class="dit ${C.msg[0]}">${C.msg[1]}</p>` : sol ? '' : `<p class="dit"><b>${T('À toi de jouer', 'Your move')}</b>${T('Touche une pièce blanche, puis une case marquée.', 'Tap a white piece, then a marked square.')}</p>`}</div>
    ${!M.S.pseudo && live ? pseudoV() : ''}
    ${w && C.fini && live && !res ? `<button class="btn p" data-a="mode" data-v="deux">${T('Passer au problème', 'Go to the problem')}</button>` : ''}
    ${!w && res === 'ok' ? `<div class="tampon">${T('STRATÈGE', 'STRATEGIST')}<small>${T('24 janvier 2027', '24 January 2027')}</small></div>` : ''}
    ${sol && e.sol ? `<button class="btn p" data-a="soluce">${T('Rejouer la solution', 'Replay the solution')}</button><button class="btn" data-a="soluce1">${T('La réponse de l\'échauffement', 'The warm-up answer')}</button>${e.bilan && e.bilan.essai ? `<p class="small ctr">${T(`${e.bilan.trouve} joueur${e.bilan.trouve > 1 ? 's' : ''} sur ${e.bilan.essai} ${e.bilan.trouve > 1 ? 'ont' : 'a'} trouvé.`, `${e.bilan.trouve} of ${e.bilan.essai} players solved it.`)}</p>` : ''}` : ''}`;
  },
  x: () => liste(T('Comment ça marche', 'How it works'), T(['L\'échauffement est un mat en 1, avec trois essais.', 'Le problème est un mat en 2, avec une seule tentative. Le site te demande confirmation avant de jouer le coup.', 'Le site joue la défense des Noirs et montre pourquoi un mauvais coup ne marche pas, sans donner la solution.', 'Lundi, la solution se rejoue sur l\'échiquier, avec des flèches.'], ['The warm-up is a mate in 1, with three tries.', 'The problem is a mate in 2, with a single attempt. The site asks you to confirm before playing the move.', 'The site plays Black\'s defence and shows why a wrong move fails, without giving the solution away.', 'On Monday, the solution is replayed on the board, with arrows.'])) + prix(T([['Échauffement', '50 Libs'], ['Problème résolu', '300 Libs et le tampon « Stratège »']], [['Warm-up', '50 Libs'], ['Problem solved', '300 Libs and the "Strategist" stamp']])),
};

/* chasse au tresor */
const COUV = () => `${window.BACKEND_URL}/api/book/affaire-endormie/couverture`;
const normC = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^[^a-z0-9]*[a-z]{1,2}['’]/, '').replace(/[^a-z0-9]/g, '');
// Le chapitre, mot par mot. Charge une fois par langue ; un message et un bouton si le reseau coupe.
async function chapitre() {
  const l = langue(); if (Z.txt[l]?.html || Z.txt[l]?.att) return; Z.txt[l] = { att: 1 };
  try {
    const r = await fetch(`${window.BACKEND_URL}/api/book/affaire-endormie/chapitre/1?playerId=${encodeURIComponent(getPlayerId() || '')}&lang=${l}`); if (!r.ok) throw 0;
    const j = await r.json(), mots = []; let html = '';
    for (const b of j.content.split(/\n{2,}/)) { const x = b.trim(); if (!x) continue; if (/^---+$/.test(x)) { html += '<hr>'; continue; } const h = /^#+\s/.test(x); html += `<${h ? 'h3' : 'p'}>${x.replace(/^#+\s+/, '').split(/\s+/).map(w => { const it = /^\W*\*(?!\*)/.test(w), m = w.replace(/\*/g, ''); mots.push(m); return `<span class="w" data-a="mot" data-w="${mots.length - 1}">${EH(m)}</span>`; }).join(' ')}</${h ? 'h3' : 'p'}>`; }
    Z.txt[l] = { html, mots, n: mots.map(normC) };
  } catch { Z.txt[l] = { ko: 1 }; }
  if (vue === 'chasse' && !occupe) rendre();
}
const LET = n => Array.from({ length: n }, (_, i) => i);
V.chasse = {
  s() {
    const S = M.S.chasse, X = Z.txt[langue()] || {};
    if (S.phase === 'avant') return `${ti(T('Le mot secret', 'The secret word'))}<div class="attend"><img src="${COUV()}" alt="${T('Couverture de L\'Affaire endormie', 'Cover of the novel')}"></div>${dit('', T('Ouverture dimanche 31 janvier à 8 h', 'Opens Sunday 31 January at 8 am'), T('Cinq mots à retrouver dans le premier chapitre de L\'Affaire endormie. Heure du Bénin.', 'Five words to find in the first chapter of the novel L\'Affaire endormie. Benin time.'))}${rebours(S.debut)}`;
    const lis2 = `<button class="btn p" data-a="lire2">${T('Lire le chapitre 2', 'Read chapter 2')}</button>`;
    if (S.fini) return `${ti(T('Mot trouvé', 'Word found'), '5 / 5')}<div class="let or">${[...S.fini.mot].map(x => `<button disabled>${x}</button>`).join('')}</div>${tome()}${lis2}${dit('ok', S.fini.deja ? T(`${S.fini.libs} Libs gagnés`, `${S.fini.libs} Libs won`) : T(`Chapitre 2 et ${S.fini.libs} Libs`, `Chapter 2 and ${S.fini.libs} Libs`), S.fini.deja ? T('Tu avais déjà le chapitre 2 : tes Libs sont doublés.', 'You already owned chapter 2, so your Libs are doubled.') : T('Le chapitre est à toi pour toujours, dans la section Lire.', 'The chapter is yours for good, in the Read section.'))}${reponses(S)}`;
    if (S.phase === 'fini') return `${ti(T('La chasse est finie', 'The hunt is over'))}<div class="attend"><img src="${COUV()}" alt=""></div>${reponses(S) || dit('', T('Rendez-vous au prochain événement', 'See you at the next event'))}`;
    const k = S.k, lt = S.lettres;
    const tete = `<div class="livre"><img src="${COUV()}" alt="${T('Couverture de L\'Affaire endormie', 'Cover of the novel')}"><div><p class="mainv">${k < 5 ? T(`Indice ${k + 1} sur 5`, `Clue ${k + 1} of 5`) : T('Dernière énigme', 'Last riddle')}</p><b id="indice">${EH(k < 5 ? S.indice : S.enigme)}</b></div></div>`;
    if (k < 5) return `${tete}<div class="let" id="cases">${LET(5).map(i => `<button disabled class="${lt[i] ? '' : 'vide'}" aria-label="${lt[i] ? T('Lettre ', 'Letter ') + lt[i] : T('Lettre à trouver', 'Letter to find')}">${lt[i] || ''}</button>`).join('')}</div>${!M.S.pseudo ? pseudoV() : ''}<div class="lampe" id="lampe"><div class="lire" id="lire" tabindex="0" aria-label="${T('Chapitre 1', 'Chapter 1')}">${X.html || (X.ko ? `<p class="ctr">${T('Le chapitre n\'a pas pu s\'ouvrir.', 'The chapter could not be opened.')}</p><p class="ctr"><button class="btn" data-a="relis">${T('Réessayer', 'Try again')}</button></p>` : `<p class="ctr">${T('Ouverture du chapitre...', 'Opening the chapter...')}</p>`)}</div><i></i></div><div id="cdit" aria-live="polite">${Z.cd || (S.aide && S.x >= 3 ? dit('non', T('Coup de pouce', 'A little help'), T(`Le mot commence par ${S.aide}.`, `The word starts with ${S.aide}.`)) : k ? dit('', T('Bien vu', 'Well spotted'), T(`Tu gagnes la lettre ${lt[k - 1]}. Cherche le mot suivant.`, `You win the letter ${lt[k - 1]}. Look for the next word.`)) : dit('', T('Touche le bon mot dans le texte', 'Tap the right word in the text'), T('Fais défiler pour tout lire. Se tromper ne coûte rien.', 'Scroll to read it all. Mistakes cost nothing.')))}</div>`;
    return `${tete}<p class="small ctr">${T('Remets les lettres dans l\'ordre.', 'Put the letters in order.')}</p><div class="let" id="rang">${LET(5).map(i => (Z.mot[i] != null ? `<button data-a="ote" data-v="${i}" aria-label="${T('Retirer', 'Remove')} ${lt[Z.mot[i]]}">${lt[Z.mot[i]]}</button>` : `<button disabled class="vide" aria-label="${T('Case vide', 'Empty slot')}"></button>`)).join('')}</div><div class="let" id="tas" style="margin-top:14px">${lt.map((x, i) => (Z.mot.includes(i) ? '<button disabled class="vide" aria-hidden="true"></button>' : `<button data-a="pose" data-v="${i}" aria-label="${T('Placer', 'Place')} ${x}">${x}</button>`)).join('')}</div><button class="btn p" data-a="verif" ${Z.mot.length < 5 ? 'disabled' : ''}>${T('Vérifier le mot', 'Check the word')}</button><div aria-live="polite">${Z.mm ? dit('non', Z.mm, T('Relis l\'énigme et change l\'ordre.', 'Read the riddle again and change the order.')) : ''}</div>`;
  },
  x: () => liste(T('Comment ça marche', 'How it works'), T(['Tout se joue dans le premier chapitre de L\'Affaire endormie, gratuit pour tous.', 'Chaque indice désigne un mot du texte. Touche-le : il te donne sa première lettre.', 'Se tromper ne coûte rien. Après trois erreurs, l\'indice devient plus précis.', 'Les cinq lettres forment un mot secret. Une dernière énigme t\'aide à le trouver.'], ['It all happens in the first chapter of the novel L\'Affaire endormie, free for everyone.', 'Each clue points to one word of the text. Tap it: it gives you its first letter.', 'Mistakes cost nothing. After three of them, the clue gets more precise.', 'The five letters make a secret word. A last riddle helps you find it.'])) + prix(T([['Mot secret trouvé', 'le chapitre 2, « Dix noms sur un mur », et 100 Libs']], [['Secret word found', 'chapter 2 and 100 Libs']])),
};
const tome = () => `<div class="tome"><div class="pg fond"><small>${T('Chapitre 2', 'Chapter 2')}</small><b>${T('Dix noms sur un mur', 'Ten names on a wall')}</b></div>${[4, 3, 2, 1].map(i => `<div class="pg tourne" style="transform:rotateY(${-172 + i * 3}deg)"></div>`).join('')}<div class="pg tourne couverture" style="transform:rotateY(-172deg)"><img src="${COUV()}" alt=""></div>${cadenas}</div>`;
const reponses = S => (S.rep ? `<div class="card"><p class="mainv">${T('Les cinq réponses', 'The five answers')}</p><ol class="cl rp">${S.rep.map(([q, m]) => `<li><span>${EH(q)}</span><b>${EH(m || '')}</b></li>`).join('')}</ol>${S.gagnants ? `<p class="small">${T(`${S.gagnants} joueur${S.gagnants > 1 ? 's ont' : ' a'} trouvé le mot secret.`, `${S.gagnants} player${S.gagnants > 1 ? 's' : ''} found the secret word.`)}</p>` : ''}</div>` : '');

/* ---------- rendu ---------- */
let derSig = '';
const sig = () => (V[vue].sig ? V[vue].sig() : JSON.stringify([M.S.pseudo, M.S[vue]]));
function rendre() {
  if (!W || !M.S) return; const v = V[vue], zone = $('.in'); if (!zone) return;
  if (vue !== 'prog' && !M.S[vue]) { showScreen('events'); return; } // l'evenement n'existe plus
  const f = W.getRootNode().activeElement?.closest?.('[data-a]'), cle = f && [f.dataset.a, f.dataset.v ?? f.dataset.w], sc = $('#lire')?.scrollTop, ps = $('#ps')?.value;
  derSig = sig(); zone.innerHTML = v.s(); zone.classList.toggle('large', !!v.large?.());
  if (sc && $('#lire')) $('#lire').scrollTop = sc; if (ps && $('#ps')) $('#ps').value = ps;
  if (vue === 'chasse') peint(); v.apres?.();
  if (cle) { const q = $$(`[data-a="${cle[0]}"]`).find(x => (x.dataset.v ?? x.dataset.w) === cle[1] && !x.disabled); q?.focus({ preventScroll: true }); }
}
// Les mots deja trouves restent surlignes : celui qui a ete touche, sinon sa premiere apparition.
function peint() {
  const S = M.S.chasse, X = Z.txt[langue()]; if (!X?.n || !S.mots) return;
  S.mots.forEach(m => { const i = Z.ou[m] ?? X.n.indexOf(m); $(`[data-w="${i}"]`)?.classList.add('bon'); });
  if (Z.faux >= 0) $(`[data-w="${Z.faux}"]`)?.classList.add('faux');
}
const ENTREE = {
  prog() { $$('.ev').forEach((e, i) => an(e, [{ transform: 'translateX(-18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, { delay: 160 + i * 55 })); defile(); },
  saison() {
    const S = M.S.saison; an($('.c3'), [{ transform: 'translateY(-40px) rotate(-7deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 560, { delay: 120 });
    if (S.p[Z.sem] > Z.pas[Z.sem]) seq(async d => { await d(620); await rattrape(d); });
    else if (S.fini && !M.vu().album) A.album(1);
  },
  tour() {
    $$('.et').reverse().forEach((e, i) => an(e, [{ transform: 'translateY(-26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 240, { delay: 90 + i * 45, easing: CHUTE }));
    an($('.rb'), [{ transform: 'translateY(-190px)' }, { transform: 'none' }], 460, { delay: 620, easing: CHUTE });
    const j = jt; if (!calme) setTimeout(() => { if (j === jt && vue === 'tour' && $('.toit')) { const p = pos($('.toit')); gicle('fum', p.x, p.y + 22, 12, { c: ['#b9ac8c'], v0: 40, v1: 130, g: -10 }); tremble($('.tourw'), 3, 240); } }, 1090);
    if (Z.tr) seq(async d => { const r = Z.tr; await d(1250); await resultat(r, d); });
  },
  echecs() { if (M.S.echecs.phase === 'avant') return; pose(); if (C?.mode === 'sol' && M.S.echecs.sol && !Z.solv) { Z.solv = 1; seq(async d => { await d(900); await lundi(d); }); } },
  chasse() { const S = M.S.chasse; if (S.phase !== 'live' || S.fini) return; chapitre(); if (!Z.lu) { Z.lu = 1; ouvreLivre(); } },
};
const defile = () => {
  const d = { saison: 0, tour: 180, coupe: 360, echecs: 540, chasse: 720 };
  Object.keys(d).forEach(k => {
    const b = $('.tr-' + k + ' span'); if (!b) return; const L = b.parentNode.offsetLeft - $('.defile').offsetLeft + b.offsetWidth + 12;
    const K = {
      saison: [{ transform: `translateX(-${L}px)` }, { transform: 'translateX(8px) rotate(-7deg)', offset: .8 }, { transform: 'none' }],
      tour: LET(9).map(j => ({ transform: `translateX(${-L * (1 - j / 8)}px) rotate(${j === 8 ? 0 : j % 2 ? 7 : -7}deg)` })),
      coupe: LET(9).map(j => ({ transform: `translate(${-L * (1 - j / 8)}px,${j % 2 ? -34 : 0}px) scale(${j % 2 ? '.94,1.08' : j === 8 ? '1,1' : '1.1,.86'})` })),
      echecs: [{ transform: `translateX(-${L}px) rotate(5deg)` }, { transform: 'translateX(0) rotate(5deg)', offset: .8 }, { transform: 'rotate(-4deg)', offset: .92 }, { transform: 'none' }],
      chasse: LET(7).map(j => ({ transform: `translate(${-L * (1 - j / 6)}px,${j === 6 ? 0 : (j % 2 ? -46 : -26)}px) rotate(${j === 6 ? 0 : j % 2 ? -9 : 6}deg)` })),
    };
    an(b, K[k], 1250, { delay: 120 + d[k], easing: k === 'saison' || k === 'echecs' ? EO : 'linear' });
  });
};
/* Prepare l'etat local d'une vue avant de l'ouvrir : ce que le joueur a deja vu, ce qui reste a animer. */
const PREP = {
  saison() {
    const S = M.S.saison, vu = M.vu().p || [0, 0, 0, 0]; Z.pas = S.p.map((n, k) => Math.min(n, vu[k] || 0)); Z.dos = 0; Z.album = 0;
    const k = S.p.findIndex((n, i) => n > Z.pas[i]);
    Z.sem = k >= 0 ? k : Z.sem ?? S.cible ?? Math.max(0, S.cartes.map(c => c.ouverte).lastIndexOf(true));
  },
  tour() {
    const S = M.S.tour, r = S.res; Z.tv = null; Z.tm = null; Z.dit = ''; Z.tr = null;
    if (!r || r.k <= (M.vu().tour || 0) || S.phase === 'avant') return;
    M.marque({ tour: r.k }); Z.tr = r;
    // On repart d'avant le resultat pour le rejouer.
    Z.tv = { et: r.et, v: r.r === 'p' ? r.v + 1 : r.v, der: '', fin: false }; if (r.libs) avant(r.libs);
  },
  echecs() { C = null; },
  chasse() { Z.faux = -1; Z.mot = []; Z.mm = ''; Z.cd = ''; },
};
function ouvre(haut) {
  stop(); if (vue !== 'prog' && !M.S[vue]) vue = M.S.saison && vue === 'saison' ? 'saison' : 'prog';
  PREP[vue]?.();
  if (vue === 'prog') W.innerHTML = '<div class="in"></div>';
  else W.innerHTML = `<div class="hd"><button class="ret" data-a="retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>${T('Événements', 'Events')}</button><span class="libs">${eclair}<b id="libs">${nb(aff)}</b> Libs</span></div><div class="deux"><section class="in"></section><aside class="aide">${V[vue].x()}</aside></div>`;
  rendre(); if (!haut) return;
  if (vue !== 'prog') { scrollTo(0, 0); an($('.in'), [{ transform: 'perspective(1100px) rotateY(52deg)', opacity: .15 }, { transform: 'none', opacity: 1 }], 480, { easing: EO }); }
  ENTREE[vue]?.();
}

/* ---------- saison ---------- */
const roule = (a, b, ms) => {
  const z = $('#zem'), rf = $('.rfait'); if (!z || calme) return; z.classList.add('va'); const t0 = performance.now(), j = jt;
  const f = t => { if (j !== jt || !z.isConnected) return; const k = Math.min(1, (t - t0) / (vite ? 1 : ms)), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), n = a + (b - a) * e; z.setAttribute('transform', zpos(n)); rf.setAttribute('stroke-dashoffset', LG * (1 - n / 10)); if (Math.random() < .5 && k < .9) { const p = pos(z); gicle('fum', p.x - 14, p.y + 11, 1, { c: ['#b9ac8c'], v0: 10, v1: 50, g: -20, s0: 3, s1: 6, d0: .4, d1: .7 }); } if (k < 1) requestAnimationFrame(f); else z.classList.remove('va'); };
  z.setAttribute('transform', zpos(a)); requestAnimationFrame(f);
};
// Rejoue tous les pas que le joueur n'a pas encore vus, carte par carte, puis le carnet s'il est complet.
let rat = -1; // la scene en cours est un rattrapage : les pas qui arrivent s'y ajoutent
async function rattrape(d) {
  rat = jt; await libre(d);
  const S = M.S.saison; let g = 0; const L = [[3, 20], [6, 40], [10, 60]];
  S.p.forEach((n, k) => L.forEach(([b, l]) => { if (Z.pas[k] < b && n >= b) g += l; })); const album = S.fini && !M.vu().album; if (album) g += 200; avant(g);
  for (let k = 0; k < 4; k++) if (S.p[k] > Z.pas[k]) { if (Z.sem !== k) { Z.sem = k; Z.dos = 0; rendre(); an($('.c3'), [{ transform: 'translateX(105%) rotate(12deg)' }, { transform: 'none' }], 480); await d(560); } await avance(S.p[k], d); }
  M.marque({ p: S.p.slice() }); if (album) { await d(900); await carnet(d); } else if (M.S.saison.p.some((n, k) => n > Z.pas[k])) await rattrape(d);
}
async function avance(m, d) {
  const i = Z.sem, n = Z.pas[i]; if (n >= 10) return; voir($('.c3')); Z.pas[i] = m; Z.dos = 0; rendre(); const der = m >= 10, v = $('.voile'), ms = 700 + (m - n) * 170;
  roule(n, m, ms); if (der) { $('.nom').style.opacity = 0; $('.cachet').style.opacity = 0; }
  an(v, [{ clipPath: dechire(n) }, { clipPath: dechire(der ? 9.6 : m) }], ms, { fill: 'both' }); if (!calme) { const c = pos($('.carte')); gicle('eclat', c.l + c.w * m / 10, c.y, 16, { c: ['#e9e2cd', '#fffdf4', '#cbbf9d'], v0: 50, v1: 170, et: .5 }); }
  $$('.pal div').forEach((e, k) => { if ([3, 6, 10][k] > n && m >= [3, 6, 10][k]) an(e, [{ background: 'transparent' }, { background: 'var(--mk)', offset: .3 }, { background: 'transparent' }], 1300, { delay: ms }); });
  await d(ms);
  for (const [k, l] of [[3, 20], [6, 40]]) if (n < k && m >= k) { const g = $(`[data-cad="${k}"]`); ouvreCad(g); gagne(l, g); await d(420); }
  if (!der) return;
  const g = $('[data-cad="10"]'); ouvreCad(g); await d(180);
  const c = pos($('.carte')); vole('<div class="papier"></div>', { l: c.l + c.w * .7, t: c.t, w: c.w * .3, h: c.h }, { l: c.l + c.w * .5, t: c.t + c.h + 260, w: c.w * .24, h: c.h }, 900, { rot: -38, arc: 70 }); v.style.opacity = 0;
  an($('.c3'), [{ transform: 'none' }, { transform: 'scale(1.07) rotate(-1.6deg)', offset: .5 }, { transform: 'none' }], 900); await d(420);
  $('.nom').style.opacity = ''; an($('.nom'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 600); await d(420);
  const k = $('.cachet'); k.style.opacity = ''; an(k, [{ transform: 'scale(3) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1) rotate(-14deg)', opacity: .85 }], 240, { easing: CHUTE }); await d(230); M.son('stamp'); tremble($('.c3'), 5, 300); pluie(80); gagne(60, $('.carte')); await d(500);
}
const ouvreCad = g => { if (!g) return; const c = g.querySelector('.cad'); c.classList.add('o'); an(c, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)', offset: .3 }, { transform: 'scale(1)' }], 520); const p = pos(g); gicle('conf', p.x, p.y, 16, { a: -1.57, e: .9, v0: 120, v1: 280, s0: 4, s1: 7, d0: .6, d1: 1 }); };
async function carnet(d) {
  const neuf = !M.vu().album; M.marque({ album: 1 }); Z.album = 1; rendre(); voir($('.ti'));
  $$('.eventail .carte').forEach((e, i) => an(e, [{ transform: 'translateY(320px) rotate(40deg)', opacity: 0 }, { transform: getComputedStyle(e).transform, opacity: 1 }], 620, { delay: 150 + i * 190 }));
  const r = $('.ruban'); r.style.opacity = 0; await d(1300); r.style.opacity = ''; an(r, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.06)', offset: .7 }, { transform: 'none' }], 520); pluie(120); M.son('win'); if (neuf) gagne(200, r); await d(700);
}

/* ---------- tour : l'entree en duel, puis le resultat au retour ---------- */
async function duel(d) {
  const e = (Z.tv || M.S.tour.m).et, N = nivK(e), B = document.createElement('div'); B.id = 'duel'; B.dataset.a = 'passe'; B.innerHTML = `<div class="moi">${grimpeur}<b>${T('TOI', 'YOU')}</b></div><div class="lui" style="--rc:${RC[N]}">${robot(N)}<b>ROBOT</b></div><strong class="vs">VS</strong><small>${T('Touche pour passer', 'Tap to skip')}</small>`; W.append(B);
  an(B.querySelector('.moi'), [{ transform: 'translateX(-105%)' }, { transform: 'none' }], 420); an(B.querySelector('.lui'), [{ transform: 'translateX(105%)' }, { transform: 'none' }], 420, { delay: 80 }); an($('.vs'), [{ transform: 'scale(4) rotate(-20deg)', opacity: 0 }, { transform: 'rotate(-8deg)', opacity: 1 }], 300, { delay: 360, easing: CHUTE });
  M.son('open-panel'); await d(640); tremble(B, 7, 300); { const p = pos($('.vs')); gicle('eclat', p.x, p.y, 24, { c: ['#ffe169', '#fff'], v0: 120, v1: 380 }); } await d(620);
  if (!socket.connected) { refus('reseau'); return; }
  socket.emit('create-room', { gameType: Z.jeu, name: getPlayerName(), vsBot: true, tour: true, playerId: getPlayerId(), variant: _ckVariant() });
  // La partie s'ouvre des que le serveur repond (game-start). Sans reponse, on rend la main.
  await d(9000); refus('reseau');
}
function refus(e) {
  stop(); if (vue !== 'tour' || !W) return;
  Z.tm = ['non', `<b>${e === 'demain' ? T('Plus de montée aujourd\'hui', 'No more climbs today') : T('Le duel n\'a pas commencé', 'The duel did not start')}</b>${e === 'demain' ? T('Tu as droit à une montée par jour.', 'You get one climb a day.') : e === 'meme' ? T('Choisis un autre jeu que la dernière fois.', 'Pick a different game from last time.') : err(e)}`]; Z.tv = null; rendre(); secoue($('.dit'), 4, 320);
}
const parle = t => { Z.dit = t; const b = $('.bulle'); if (b) { b.textContent = t; an(b, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], 300); } };
async function resultat(r, d) {
  await libre(d); const e = r.et, N = nivK(e); Z.tr = null; voir($('.tourw'));
  if (r.r === 'c') { Z.tm = ['', `<b>${T('Partie interrompue', 'Game interrupted')}</b>${r.reste ? T(`Tu rejoues cet étage sans perdre de vie. Encore ${r.reste} interruption sans conséquence.`, `You replay this floor without losing a life. ${r.reste} more free interruption.`) : T('Tu rejoues cet étage sans perdre de vie. À la prochaine coupure, ça comptera comme une défaite.', 'You replay this floor without losing a life. Next time, it will count as a loss.')}`]; Z.tv = null; rendre(); await d(200); return; }
  if (r.r === 'n') { Z.tm = ['', `<b>${T('Match nul', 'Draw')}</b>${T('Tu rejoues cet étage, sans perdre de vie.', 'You replay this floor without losing a life.')}`]; Z.dit = T('Pas mal. On recommence.', 'Not bad. Again.'); Z.tv = null; rendre(); an($('.rb'), [{ transform: 'none' }, { transform: 'rotate(-9deg)', offset: .3 }, { transform: 'rotate(9deg)', offset: .7 }, { transform: 'none' }], 700); await d(500); return; }
  if (r.r === 'p') {
    const h = $$('.vies svg')[r.v], p = pos(h), H = h.outerHTML; Z.dit = r.v ? T('Ha ! Encore un essai ?', 'Ha! One more try?') : T('Rentre chez toi !', 'Go home!'); M.son('capture');
    Z.tm = r.fin ? ['non', `<b>${T('Montée terminée', 'Climb over')}</b>${e > 1 ? T(`Tu as battu ${e - 1} étage${e > 2 ? 's' : ''}. `, `You beat ${e - 1} floor${e > 2 ? 's' : ''}. `) : T('Le robot tient encore. ', 'The robot is still standing. ')}${T('Une nouvelle montée t\'attend demain si la tour est encore ouverte.', 'A new climb awaits tomorrow if the tower is still open.')}`] : ['non', `<b>${T('Perdu', 'Lost')}</b>${T(`Il te reste ${r.v} vie${r.v > 1 ? 's' : ''}. Tu restes à l'étage ${e}.`, `You have ${r.v} ${r.v > 1 ? 'lives' : 'life'} left. You stay on floor ${e}.`)}`];
    Z.tv = { et: e, v: r.v, der: '', fin: !!r.fin }; rendre(); Z.tv = null;
    if (!calme) [['g', -1], ['d', 1]].forEach(([c, s]) => { const x = document.createElement('div'); x.className = 'vol moit ' + c; x.innerHTML = H; x.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px`; W.append(x); an(x, [{ transform: 'scale(1.5)' }, { transform: `scale(1.5) translateX(${s * 3}px) rotate(${s * 9}deg)`, offset: .25 }, { transform: `translate(${s * 34}px,170px) rotate(${s * 140}deg)`, opacity: 0 }], 1000, { easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'both' }); setTimeout(() => x.remove(), 1000); });
    tremble($('.tourw'), 7, 480); an($('.rb'), LET(9).map(i => ({ transform: `translateY(${i % 2 ? -9 : 0}px) rotate(${i % 4 === 1 ? -5 : i % 4 === 3 ? 5 : 0}deg)` })), 900, { easing: 'linear' }); an($('.rb-bouche'), LET(9).map(i => ({ transform: `scaleY(${i % 2 ? 1.7 : 1})` })), 900, { easing: 'linear' });
    if (r.fin) { const b = Math.max(1, e - 9), H2 = (e - b) * 35; an($('.gr'), LET(7).map(i => ({ transform: `translate(${i % 2 ? 9 : -7}px,${-H2 * (1 - i / 6)}px) rotate(${i === 6 ? 0 : i % 2 ? 11 : -11}deg)` })), 500 + H2 * 5, { easing: 'ease-in-out' }); await d(500 + H2 * 5); const q = pos($('.gr')); gicle('fum', q.x, q.y + 14, 9, { c: ['#b9ac8c'], v0: 30, v1: 90, g: -10 }); } else await d(700);
    sale = 1; return;
  }
  /* gagne */
  const N2 = nivK(e + 1), dix = !!r.titre;
  if (dix && !calme && !vite) {
    parle(T('Imposs... bzzt... ible...', 'Imposs... bzzt... ible...')); const p = pos($('.rb'));
    for (let i = 0; i < 4; i++) { secoue($('.rb'), 5 + i * 3, 200); gicle('fum', p.x + al(-20, 20), p.y - 10, 5, { c: ['#5b6b78', '#8fa3ad'], g: -120, v0: 20, v1: 70 }); await d(190); }
    $$('.rb .rp').forEach((q, i) => { q.style.transformBox = 'fill-box'; q.style.transformOrigin = '50% 50%'; an(q, [{ transform: 'none', opacity: 1 }, { transform: `translate(${[0, -90, 90, -26, 34, 6][i % 6]}px,${[-150, -90, -96, -120, -70, -40][i % 6]}px) rotate(${(i % 2 ? -1 : 1) * (220 + i * 60)}deg)`, offset: .45, opacity: 1, easing: 'ease-in' }, { transform: `translate(${[10, -170, 170, -60, 80, 20][i % 6]}px,230px) rotate(${(i % 2 ? -1 : 1) * (520 + i * 80)}deg)`, opacity: 0 }], 1250, { easing: 'ease-out', fill: 'both' }); }); gicle('eclat', p.x, p.y, 44, { c: ['#ffd84a', '#e5823a', '#fff'], v0: 160, v1: 520 }); tremble($('.in'), 9, 420); pluie(90); M.son('win');
    const s = document.createElement('div'); s.className = 'vol sacre'; s.innerHTML = `<div class="ruban"><span>${T('Briseur de robot', 'Bot breaker')}</span></div>`; W.append(s); gagne(r.libs, $('.tourw')); await d(2300); s.remove();
  }
  Z.tm = ['ok', dix ? `<b>${T('Briseur de robot !', 'Bot breaker!')}</b>${T('Étage 10 battu : le titre est dans ton casier. La tour continue, au niveau Extrême.', 'Floor 10 beaten: the title is in your locker. The tower goes on, at Extreme level.')}` : `<b>${T(`Étage ${e} battu`, `Floor ${e} beaten`)}</b>${!r.libs ? T('Tu montes. Cet étage t\'avait déjà rapporté ses Libs.', 'Up you go. This floor had already paid its Libs.') : e === 6 ? T('10 Libs, et 50 de plus pour la mi-hauteur.', '10 Libs, plus 50 for reaching halfway.') : T(`Tu gagnes ${r.libs} Libs et tu montes.`, `You win ${r.libs} Libs and go up.`)}`]; Z.dit = ''; Z.tv = null; rendre(); M.son('success');
  $$(`.et[data-n="${e}"] .f i`).forEach((f, i) => an(f, [{ background: '#5b6b78' }, { background: '#fff', offset: .3 }, { background: '#ffd84a' }], 420, { delay: 120 + i * 110 }));
  if (e + 1 > 10) an($('.tour'), [{ transform: 'translateY(-35px)' }, { transform: 'none' }], 560);
  an($('.gr'), [{ transform: 'translate(0,35px)' }, { transform: 'translate(-2px,26px) rotate(-9deg)' }, { transform: 'translate(2px,17px) rotate(9deg)' }, { transform: 'translate(-2px,8px) rotate(-9deg)' }, { transform: 'none' }], 760, { easing: 'linear' }); $('.grimp')?.classList.add('monte');
  if (dix) an($('.rb'), [{ transform: 'translateY(-230px)' }, { transform: 'none' }], 480, { easing: CHUTE });
  else if (N2 !== N) { an($('.rb'), [{ transform: 'none' }, { transform: 'translateY(-22px) rotate(180deg) scale(.7)', offset: .45 }, { transform: 'rotate(360deg)' }], 800); const p = pos($('.rb')); gicle('eclat', p.x, p.y, 20, { c: [RC[N2], '#fff'], v0: 90, v1: 260 }); }
  else an($('.rb'), [{ transform: 'none' }, { transform: 'translateY(5px) rotate(-7deg)', offset: .3 }, { transform: 'none' }], 600);
  if (!dix || calme) gagne(r.libs, $(`.et[data-n="${e}"] .f`)); await d(780); $('.grimp')?.classList.remove('monte'); await d(260);
}

/* ---------- echecs ---------- */
const img = c => $(`.sq[data-v="${c}"] img`);
const pose = () => $$('.bd .sq img').forEach((e, i) => an(e, [{ transform: 'translateY(-150px) scale(1.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, { delay: 140 + i * 55, easing: CHUTE }));
const saute = (el, a) => { if (!el) return; const b = pos(el), x = a.l - b.l, y = a.t - b.t; an(el, [{ transform: `translate(${x}px,${y}px)`, zIndex: 9 }, { transform: `translate(${x * .5}px,${y * .5}px) scale(1.24)`, offset: .5, zIndex: 9 }, { transform: 'none', zIndex: 9 }], 340, { easing: 'cubic-bezier(.45,0,.25,1)' }); };
async function coup(a, b, f, d, o = {}) {
  const src = pos(img(a)), pr = img(b); let mort; if (pr) mort = [pr.outerHTML, pos(pr)]; C.f = f; C.lm = [a, b]; C.sel = C.att = null; C.msg = o.m || C.msg; Object.assign(C, o.fin || {}); rendre(); saute(img(b), src); o.cache?.();
  await d(mort ? 300 : 340); M.son(mort ? 'capture' : 'piece-place');
  if (mort && !calme) { const e = document.createElement('div'), p = mort[1]; e.className = 'vol'; e.innerHTML = mort[0]; e.style.cssText = `left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px`; W.append(e); an(e, [{ transform: 'none', opacity: 1 }, { transform: 'translate(46px,-52px) rotate(170deg)', offset: .4, opacity: 1 }, { transform: 'translate(96px,190px) rotate(470deg)', opacity: 0 }], 900, { easing: 'ease-in', fill: 'both' }); setTimeout(() => e.remove(), 900); gicle('eclat', p.x, p.y, 16, { c: ['#8a5a30', '#ecd3b0'], v0: 70, v1: 220, s0: 3, s1: 7 }); tremble($('.bdw'), 4, 240); }
  await d(180);
}
const C2 = c => ['abcdefgh'.indexOf(c[0]) + .5, 8.5 - c[1]];
const fleche = (a, b, col = '#d23a4f') => { const s = $('.fl'); if (!s) return; const [x1, y1] = C2(a), [x2, y2] = C2(b), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, ex = x2 - ux * .3, ey = y2 - uy * .3; s.insertAdjacentHTML('beforeend', `<g opacity=".88"><path class="trait" pathLength="1" d="M${x1 + ux * .3} ${y1 + uy * .3}L${ex - ux * .25} ${ey - uy * .25}" stroke="${col}" stroke-width=".17" stroke-linecap="round" fill="none"/><path class="pointe" d="M${ex} ${ey}L${ex - ux * .42 - uy * .24} ${ey - uy * .42 + ux * .24}L${ex - ux * .42 + uy * .24} ${ey - uy * .42 - ux * .24}Z" fill="${col}"/></g>`); };
async function mat(roi, att, d) {
  att.forEach(a => fleche(a, roi)); await d(420); const r = img(roi), [kx, ky] = C2(roi);
  $$('.bd .sq').forEach(q => { const [x, y] = C2(q.dataset.v); an(q, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .4 }, { transform: 'none' }], 380, { delay: Math.hypot(x - kx, y - ky) * 60, easing: 'ease-out' }); });
  if (r) { r.style.transformOrigin = '72% 92%'; an(r, [{ transform: 'none' }, { transform: 'rotate(-10deg)', offset: .2 }, { transform: 'rotate(13deg)', offset: .4 }, { transform: 'rotate(-6deg)', offset: .55 }, { transform: 'rotate(82deg)' }], 900, { easing: 'ease-in-out' }); await d(880); r.style.transform = 'rotate(82deg)'; const p = pos(r); gicle('fum', p.x, p.y + 8, 12, { c: ['#8a7a5c'], v0: 40, v1: 130, g: 0 }); tremble($('.bdw'), 6, 320); }
  await d(260);
}
const attente = t => { const m = $('#cmsg'); if (m) m.innerHTML = `<p class="dit"><b>${t}</b><span class="pts"><i></i><i></i><i></i></span></p>`; };
async function jouer([de, a], d) {
  const w = C.mode === 'un', f0 = C.f; C.att = C.sel = null; C.msg = null; $$('.sq.mv,.sq.cp').forEach(q => q.classList.remove('mv', 'cp'));
  attente(T('On vérifie', 'Checking')); const r = await M.demande('evt-echecs', { mode: C.mode, de, a }); await d(0);
  if (r.err) { C.msg = ['non', `<b>${T('Coup non envoyé', 'Move not sent')}</b>${err(r.err)}`]; rendre(); if (r.err === 'fini' || r.err === 'ferme') M.get(); return; }
  avant(r.libs || 0);
  if (r.r === 'mat') {
    await coup(r.de, r.a, r.f, d, { fin: { mat: 1, fini: 1, m: [] } }); await mat(r.roi, r.att, d); M.pose(r.state); const mod = C.mode; neuf(mod); C.mat = 1; C.lm = [r.de, r.a]; rendre(); const k = img(r.roi); if (k) { k.style.transformOrigin = '72% 92%'; k.style.transform = 'rotate(82deg)'; }
    const t = $('.tampon'); if (t) { frappe(t); await d(420); } M.son('win'); pluie(w ? 40 : 90); gagne(r.libs, t || $('.bdw')); await d(500); return;
  }
  if (w) {
    await coup(r.de, r.a, r.f, d); attente(T('Pas mat', 'Not mate')); an(img(r.roi), LET(7).map(i => ({ transform: `translateX(${i === 6 ? 0 : i % 2 ? 6 : -6}px) translateY(${i % 2 ? -5 : 0}px)` })), 700, { easing: 'linear' }); await d(760);
    const s = pos(img(r.a)); M.pose(r.state); neuf('un'); C.f = f0; const n = r.state.echecs.un.e; if (n) C.msg = ['non', `<b>${T('Le roi noir s\'échappe', 'The black king escapes')}</b>${T(`Encore ${n} essai${n > 1 ? 's' : ''}.`, `${n} ${n > 1 ? 'tries' : 'try'} left.`)}`]; rendre(); saute(img(r.de), s); await d(340); return;
  }
  await coup(r.de, r.a, r.f, d);
  if (r.rep) { attente(T('Les Noirs réfléchissent', 'Black is thinking')); await d(900); await coup(r.rep.de, r.rep.a, r.rep.f, d); }
  M.pose(r.state); neuf('deux');
  if (r.r === 'bon') C.msg = ['ok', `<b>${T('Bon premier coup', 'Good first move')}</b>${T(`Les Noirs répondent ${sanL(r.rep.san)}. Maintenant, termine en un coup.`, `Black replies ${r.rep.san}. Now finish in one move.`)}`];
  else C.msg = ['non', r.r === 'pasmat' ? `<b>${T('Pas mat', 'Not mate')}</b>${T('Ton premier coup était le bon, mais pas celui-ci. La solution se rejoue ici lundi.', 'Your first move was right, but not this one. The solution will be replayed here on Monday.')}` : `<b>${T('Raté de peu', 'So close')}</b>${r.rep ? T(`Les Noirs répondent ${sanL(r.rep.san)} et il n'y a plus de mat au coup suivant. La solution se rejoue ici lundi.`, `Black replies ${r.rep.san} and there is no mate on the next move. The solution will be replayed here on Monday.`) : T('Il n\'y a plus de mat au coup suivant. La solution se rejoue ici lundi.', 'There is no mate on the next move. The solution will be replayed here on Monday.')}`];
  rendre(); if (r.r !== 'bon') { if (r.rep) fleche(r.rep.de, r.rep.a, '#2b5fb8'); M.son('lose'); tremble($('.bdw'), 5, 320); } else M.son('success'); await d(300);
}
/* Le lundi : la solution se joue toute seule, variante par variante. */
async function lundi(d) {
  const s = M.S.echecs.sol.deux, vert = '#1f7a4d', bleu = '#2b5fb8';
  const pas = async (l, m, col) => { fleche(l.de, l.a, col); await d(620); await coup(l.de, l.a, l.f, d, { m }); await d(1100); };
  for (const [i, l] of s.lignes.entries()) {
    neuf('sol'); C.msg = ['', i ? T('<b>Et si les Noirs jouent autre chose ?</b>On rejoue depuis le début.', '<b>What if Black plays something else?</b>Back to the start.') : T('<b>La solution, coup par coup</b>Regarde bien le premier coup.', '<b>The solution, move by move</b>Watch the first move closely.')]; rendre(); if (!i) voir($('.bdw')); await d(1100);
    await pas(s.cle, ['', `<b>1. ${sanL(s.cle.san)}</b>${i ? T('Le même premier coup.', 'The same first move.') : T('Aucun autre premier coup ne fait mat en 2.', 'No other first move mates in 2.')}`], vert);
    await pas(l.rep, ['', `<b>1... ${sanL(l.rep.san)}</b>${T('La réponse des Noirs.', 'Black\'s reply.')}`], bleu);
    await coup(l.mat.de, l.mat.a, l.mat.f, d, { fin: { mat: 1 }, m: ['ok', `<b>2. ${sanL(l.mat.san)}</b>${T('Mat : le roi n\'a plus une seule case.', 'Mate: the king has no squares left.')}`] }); await mat(l.mat.roi, l.mat.att, d); await d(1300);
  }
}
async function lundi1(d) { const s = M.S.echecs.sol.un; neuf('sol'); C.f = s.f0; C.msg = ['', T('<b>L\'échauffement</b>Mat en un seul coup.', '<b>The warm-up</b>Mate in a single move.')]; rendre(); voir($('.bdw')); await d(900); fleche(s.de, s.a, '#1f7a4d'); await d(620); await coup(s.de, s.a, s.f, d, { fin: { mat: 1 }, m: ['ok', `<b>1. ${sanL(s.san)}</b>${T('Mat.', 'Mate.')}`] }); await mat(s.roi, s.att, d); }

/* ---------- chasse ---------- */
function ouvreLivre() {
  if (calme) return; const o = document.createElement('div'); o.className = 'vol grandlivre'; o.innerHTML = `<div class="gl"><div class="gp"></div><div class="gc"><img src="${COUV()}" alt=""></div></div>`; W.append(o);
  an(o.querySelector('.gl'), [{ transform: 'translateY(60px) rotate(-8deg) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420); an(o.querySelector('.gc'), [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-172deg)' }], 900, { delay: 620, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' }); an(o.querySelector('.gl'), [{ transform: 'none', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }], 420, { delay: 1360, easing: 'ease-in', fill: 'forwards' }); an(o, [{ opacity: 1 }, { opacity: 0 }], 300, { delay: 1480, fill: 'forwards' });
  setTimeout(() => o.remove(), 1800); setTimeout(() => { if (vue === 'chasse' && !occupe) tape($('#indice')); }, 1500);
}
async function trouve(v, l, st, d) {
  const w = $(`[data-w="${v}"]`), z = $('#lire'), k = M.S.chasse.k; const wr = w.getBoundingClientRect(), zr = z.getBoundingClientRect(); if (wr.top < zr.top + 10 || wr.bottom > zr.bottom - 10) { z.scrollTo({ top: z.scrollTop + wr.top - zr.top - 110, behavior: calme ? 'auto' : 'smooth' }); await d(420); }
  w.classList.add('bon', 'trace'); Z.faux = -1; Z.cd = ''; $$('.faux').forEach(e => e.classList.remove('faux')); M.son('word-letter-ok'); await d(420); const a = pos(w), b = pos($$('#cases button')[k]); vole(`<b>${l}</b>`, { l: a.x - 16, t: a.t - 4, w: 34, h: 36 }, b, 720, { c: 'lettre', arc: 70, rot: -24 }); gicle('conf', a.x, a.y, 10, { v0: 50, v1: 150, s0: 3, s1: 6, c: ['#f7c948', '#fff27a'] }); await d(700);
  M.pose(st); Z.ou[st.chasse.mots[k]] = v; rendre(); const n = st.chasse.k, s = $$(n < 5 ? '#cases button' : '#tas button')[k]; an(s, [{ transform: 'scale(1.5) rotate(10deg)' }, { transform: 'none' }], 320); if (s && !calme) { const p = pos(s); gicle('eclat', p.x, p.y, 10, { c: ['#f7c948', '#fff'], v0: 60, v1: 160, s0: 3, s1: 6 }); }
  if (n === 5) { voir($('.livre')); $$('#tas button').forEach((e, i) => an(e, LET(5).map(j => ({ transform: `translate(${j === 4 ? 0 : al(-90, 90)}px,${j === 4 ? 0 : al(-40, 30)}px) rotate(${j === 4 ? 0 : al(-60, 60)}deg)` })), 900, { easing: 'ease-in-out', delay: i * 30 })); } tape($('#indice')); await d(200);
}
async function ouvreCh(r, d) {
  avant(r.libs); M.son('word-found'); $$('#rang button').forEach((e, i) => an(e, [{ transform: 'rotateX(0)', background: 'var(--card)' }, { transform: 'rotateX(180deg) translateY(12px)', background: '#f7c948', offset: .5 }, { transform: 'rotateX(360deg)', background: '#f7c948' }], 620, { delay: i * 110, fill: 'both', easing: 'ease-in-out' })); await d(1200);
  M.pose(r.state); rendre(); voir($('.ti')); const B = $('.tome'), pg = $$('.tome .tourne').reverse(), c = $('.cadenas'); pg.forEach(p => { p.style.transform = 'rotateY(0)'; }); c.style.opacity = 1; B.style.transform = 'translateX(-70px)'; an(B, [{ transform: 'translate(-70px,50px) scale(.7)', opacity: 0 }, { transform: 'translateX(-70px)', opacity: 1 }], 480); await d(520);
  secoue(c, 7, 460); await d(480); an(c.querySelector('.anse'), [{ transform: 'none' }, { transform: 'translateY(-9px)', offset: .4 }, { transform: 'translateY(-9px) rotateY(150deg)' }], 420, { fill: 'both' }); await d(430); const p = pos(c); gicle('eclat', p.x, p.y, 16, { c: ['#f7c948', '#fff'], v0: 80, v1: 240 }); an(c, [{ transform: 'none', opacity: 1 }, { transform: 'translate(30px,-26px) rotate(20deg)', offset: .3 }, { transform: 'translate(70px,240px) rotate(150deg)', opacity: 0 }], 820, { easing: 'ease-in' }); c.style.opacity = 0; await d(360); B.style.transform = ''; an(B, [{ transform: 'translateX(-70px)' }, { transform: 'none' }], 720);
  pg.forEach((e, i) => { const f = `rotateY(${-172 + i * 3}deg)`; e.style.transform = f; an(e, [{ transform: 'rotateY(0)' }, { transform: f }], 720 - i * 60, { delay: i ? 260 + i * 170 : 0, easing: 'cubic-bezier(.5,0,.3,1)' }); }); await d(1500); an($('.pg.fond b'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 700); pluie(80); M.son('win'); gagne(r.libs, B); await d(700);
}

/* ---------- actions : une valeur rendue = l'action a deja redessine ---------- */
const A = {
  va(v) { M.ouvre(v); return 1; },
  retour() { showScreen('events'); return 1; },
  passe() { vite = 1; return 1; },
  jouer() { showScreen('landing'); return 1; },
  casier() { showScreen('locker'); return 1; },
  sem(v) { const a = Z.sem; Z.sem = +v; Z.dos = 0; Z.album = 0; if (a === Z.sem) return 1; rendre(); const s = Z.sem > a ? 1 : -1; an($('.c3'), [{ transform: `translateX(${s * 105}%) rotate(${s * 12}deg)` }, { transform: 'none' }], 480); return 1; },
  ici() { M.demande('evt-carte', { k: Z.sem }).then(r => { if (r.state) M.pose(r.state); if (vue === 'saison' && !occupe) rendre(); }); return 1; },
  dos() { Z.dos ^= 1; const c = $('.c3'), b = $('[data-a=dos]'); c.classList.toggle('dos', !!Z.dos); b.textContent = Z.dos ? T('Revoir l\'image', 'See the picture') : T('Retourner la carte', 'Flip the card'); return 1; },
  album(v) { if (!+v) { Z.album = 0; return; } return seq(carnet); },
  jeu(v) { Z.jeu = v; rendre(); an($(`.jeu[data-v=${v}] svg`), [{ transform: 'scale(.6) rotate(-20deg)' }, { transform: 'none' }], 300); return 1; },
  duel() { Z.tm = null; return seq(duel); },
  remonte() { Z.tv = null; Z.tm = null; Z.dit = ''; M.get(); return 1; },
  mode(v) { neuf(v); rendre(); pose(); return 1; },
  case(v) {
    if (C.fini || !M.S.pseudo) { if (!M.S.pseudo) voir($('.ps')); return 1; } C.att = null; const p = piece(C.f, v);
    if (C.sel && C.m.includes(C.sel + v)) { C.att = [C.sel, v, `${T(`${nomP(piece(C.f, C.sel))} en ${v}`, `${nomP(piece(C.f, C.sel))} to ${v}`)}${p ? T(' (prise)', ' (capture)') : ''}`]; C.sel = null; return; }
    C.sel = p && p === p.toUpperCase() ? v : null; if (C.sel) C.msg = null; rendre(); if (C.sel) an(img(v), [{ transform: 'none' }, { transform: 'translateY(-7px) scale(1.12)', offset: .5 }, { transform: 'none' }], 300); return 1;
  },
  non() { C.att = null; }, oui() { const m = C.att; return seq(d => jouer(m, d)); }, soluce() { return seq(lundi); }, soluce1() { return seq(lundi1); },
  mot(v) {
    v = +v; const S = M.S.chasse, X = Z.txt[langue()]; if (S.k > 4 || !X?.n || !X.n[v]) return 1; if (!M.S.pseudo) { voir($('.ps')); return 1; } if (S.mots.includes(X.n[v])) return 1;
    return seq(async d => {
      const el = $(`[data-w="${v}"]`); el.classList.add('vois'); const r = await M.demande('evt-mot', { mot: X.mots[v] }); await d(0); el.classList.remove('vois');
      if (r.err) { Z.cd = dit('non', T('Mot non envoyé', 'Word not sent'), err(r.err)); rendre(); return; }
      if (r.bon) return trouve(v, r.lettre, r.state, d);
      M.pose(r.state); Z.faux = v; const a = r.state.chasse.aide; Z.cd = a ? dit('non', T('Coup de pouce', 'A little help'), T(`Le mot commence par ${a}.`, `The word starts with ${a}.`)) : dit('non', T('Ce n\'est pas ce mot', 'Not that word'), T('Relis l\'indice et cherche encore.', 'Read the clue again and keep looking.')); rendre(); M.son('error'); secoue($(`[data-w="${v}"]`), 4, 300); secoue($('#cdit .dit'), 4, 320);
    });
  },
  relis() { Z.txt = {}; chapitre(); },
  pose(v, b) { if (Z.mot.length > 4) return 1; const a = pos(b); Z.mot.push(+v); Z.mm = ''; rendre(); M.son('piece-place'); glisse($$('#rang button')[Z.mot.length - 1], a); return 1; },
  ote(v, b) { const a = pos(b), i = Z.mot[+v]; Z.mot.splice(+v, 1); Z.mm = ''; rendre(); glisse($$('#tas button')[i], a); return 1; },
  verif() {
    return seq(async d => {
      const m = Z.mot.map(i => M.S.chasse.lettres[i]).join(''), r = await M.demande('evt-mot-final', { mot: m }); await d(0);
      if (r.err) { Z.mm = err(r.err); rendre(); return; } if (r.bon) return ouvreCh(r, d);
      M.son('error'); $$('#rang button').forEach((e, i) => an(e, [0, -1, 1, -1, 1, 0].map(k => ({ transform: `translateX(${k * 6}px) rotate(${k * 5}deg)` })), 420, { easing: 'linear', delay: i * 20 })); await d(480); const R0 = $$('#rang button').map(pos), q = Z.mot; Z.mm = T(`${m} n'est pas le mot secret`, `${m} is not the secret word`); Z.mot = []; rendre(); q.forEach((i, j) => glisse($$('#tas button')[i], R0[j], 360));
    });
  },
  lire2() { window._readFeed?.chapitre('affaire-endormie', 2); return 1; },
};
function clic(e) {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
  if (a === 'passe') return A.passe(); if (occupe && a !== 'va' && a !== 'retour' && a !== 'sort') return;
  if (A[a] && A[a](b.dataset.v ?? b.dataset.w, b) === undefined) rendre();
}
function pseudo(e) {
  e.preventDefault(); const v = $('#ps').value.trim().replace(/\s+/g, ' ');
  if (v.length < 2) { Z.psm = T('Au moins 2 caractères.', 'At least 2 characters.'); return rendre(); }
  localStorage.setItem('playerName', v); ['input-name', 'input-trivia-name'].forEach(i => { const x = document.getElementById(i); if (x) x.value = v; });
  Z.psm = T('Un instant...', 'One moment...'); rendre(); socket.emit('rename-player', { name: v, playerId: getPlayerId() });
}
socket.on('rename-result', r => { if (!Z.psm) return; if (r && r.ok) { Z.psm = ''; M.get(); window._renderProfilePseudo?.(); } else { Z.psm = r && r.error === 'taken' ? T('Ce pseudo est déjà pris.', 'That username is taken.') : T('Ce pseudo ne passe pas, essaies-en un autre.', 'That username does not work, try another one.'); if (!occupe) rendre(); } });

/* ---------- hotes et branchements ---------- */
const hotes = new Map();
const clair = () => { for (const w of hotes.values()) { w.classList.toggle('clair', document.documentElement.classList.contains('light')); w.classList.toggle('calme', calme); } };
new MutationObserver(clair).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
mq.addEventListener?.('change', () => { calme = mq.matches; clair(); });
function monte(h) {
  if (!hotes.has(h)) {
    h.innerHTML = ''; const r = h.attachShadow({ mode: 'open' }), l = document.createElement('link'), w = document.createElement('div');
    l.rel = 'stylesheet'; l.href = 'evenements.css?v=2'; w.className = 'ph' + (h.id === 'evt-box' ? ' box' : ''); w.style.visibility = 'hidden'; l.onload = l.onerror = () => { w.style.visibility = ''; }; r.append(l, w);
    r.addEventListener('click', clic); r.addEventListener('submit', e => { if (e.target.dataset.f === 'pseudo') pseudo(e); });
    r.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-a]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    r.addEventListener('pointermove', e => { const l2 = e.target.closest?.('#lampe'); if (!l2 || calme || e.pointerType !== 'mouse') return; const q = l2.getBoundingClientRect(), i = l2.querySelector('i'); i.classList.add('suit'); i.style.translate = `${e.clientX - q.left - q.width / 2}px ${e.clientY - q.top - q.height / 2}px`; }, { passive: true });
    new IntersectionObserver(([e]) => w.classList.toggle('dort', !e.isIntersecting)).observe(w);
    hotes.set(h, w);
  }
  if (W && W !== hotes.get(h)) stop(); // les scenes de l'autre ecran s'arretent
  W = hotes.get(h); hote = h; clair();
}
socket.on('game-start', () => { if (W) stop(); });
socket.on('libs-update', () => { if (W && !occupe) solde(); });
socket.on('evt-state', () => {});

const API = M.mod = {
  ecran(h) { monte(h); if (!M.S) { W.innerHTML = `<p class="small ctr" style="padding:40px 0">${T('Ouverture du carnet...', 'Opening the notebook...')}</p>`; API.att = 1; return; } API.att = 0; vue = V[M.vue()] ? M.vue() : 'saison'; if (vue === 'prog') vue = 'saison'; if (!M.S[vue]) { showScreen('events'); return; } ouvre(1); },
  programme(h) { const neuf = hote !== h || vue !== 'prog'; if (neuf) { monte(h); vue = 'prog'; ouvre(1); } else if (derSig !== sig()) rendre(); },
  // L'etat a change sur le serveur : on ne redessine que si la vue ouverte est concernee.
  maj() {
    if (!W || !M.S) return; if (hote.id === 'screen-evt' && !M.actif('evt')) return; if (API.att) return API.ecran(hote); if (hote.id === 'evt-box') return;
    if (V[vue].maj) return V[vue].maj(); if (sig() === derSig) return;
    if (occupe) { sale = 1; return; } if (vue === 'echecs') { if (C && (C.sel || C.att)) return; C = null; } if (vue === 'saison' && M.S.saison.p[Z.sem] < Z.pas[Z.sem]) PREP.saison(); if (vue === 'tour') Z.tv = null; rendre(); if (vue === 'chasse' && M.S.chasse.phase === 'live') chapitre();
  },
  evenement(ev) {
    if (!W || !M.actif('evt') || hote.id !== 'screen-evt') return false;
    if (ev.type === 'pas' && vue === 'saison' && !Z.album && (!occupe || rat === jt)) { M.pose(ev.state); if (!occupe) seq(rattrape); return true; }
    // Resultat d'une partie finie sur un autre ecran, ou arrive juste apres le retour a la tour.
    if (ev.type === 'tour' && vue === 'tour') { M.pose(ev.state); if (occupe) { M.marque({ tour: ev.k }); sale = 1; } else { PREP.tour(); rendre(); if (Z.tr) seq(async d => { const r = Z.tr; await d(300); await resultat(r, d); }); } return true; }
    if (vue === 'coupe' && V.coupe?.evenement) return V.coupe.evenement(ev);
    return false;
  },
  refus,
  langue() { if (!W || !M.S || (hote.id === 'screen-evt' && !M.actif('evt')) || (hote.id === 'evt-box' && !M.actif('events'))) return; Z.cd = Z.mm = Z.psm = ''; Z.tm = null; Z.dit = ''; Z.mot = []; Z.faux = -1; Z.ou = {}; if (vue !== 'coupe') C = null; ouvre(0); if (vue === 'chasse') chapitre(); },
  reprise() { V.coupe?.reprise?.(); },
  dansCoupe: () => vue === 'coupe' && !!hote && hote.id === 'screen-evt' && M.actif('evt'),
};
// Ce dont la Coupe Ludo (evt-tournoi.js) a besoin.
window._evtK = { libre, V, A, ENTREE, PREP, $, $$, an, seq, stop, gicle, pluie, gagne, avant, vole, secoue, tremble, frappe, voir, pos, al, ti, dit, liste, prix, err, pseudoV, rebours, rendre, EO, CHUTE, LET, EH, occupe: () => occupe, calme: () => calme, W: () => W, vue: () => vue, sig: () => { derSig = sig(); } };
})();
