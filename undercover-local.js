/* Undercover sur un seul telephone (dec. 2026) : on se passe l'appareil, tout se joue ici, sans serveur ni connexion.
   Charge a la demande par _uc1Load() (app.js). Etat complet dans localStorage libero_uc1 : un F5 ou un retour reprend au meme point,
   le mot toujours cache. Aucun Libs dans ce mode : rien ne prouve qui a joue. Styles : jeux-plus.css (.uc1).
   MOTS : copie de backend/undercover-words.js (un test verifie que les deux listes sont identiques). */
(function () {
  'use strict';
  const MOTS = [
    ["Café", "Thé", "Coffee", "Tea"],
    ["Pain", "Brioche", "Bread", "Brioche"],
    ["Pizza", "Quiche", "Pizza", "Quiche"],
    ["Riz", "Pâtes", "Rice", "Pasta"],
    ["Beurre", "Margarine", "Butter", "Margarine"],
    ["Miel", "Confiture", "Honey", "Jam"],
    ["Chocolat", "Caramel", "Chocolate", "Caramel"],
    ["Glace", "Sorbet", "Ice cream", "Sorbet"],
    ["Lait", "Yaourt", "Milk", "Yogurt"],
    ["Orange", "Mandarine", "Orange", "Tangerine"],
    ["Pomme", "Poire", "Apple", "Pear"],
    ["Banane", "Plantain", "Banana", "Plantain"],
    ["Mangue", "Papaye", "Mango", "Papaya"],
    ["Citron", "Lime", "Lemon", "Lime"],
    ["Fraise", "Framboise", "Strawberry", "Raspberry"],
    ["Tomate", "Poivron", "Tomato", "Bell pepper"],
    ["Oignon", "Ail", "Onion", "Garlic"],
    ["Poulet", "Dinde", "Chicken", "Turkey"],
    ["Poisson", "Crevette", "Fish", "Shrimp"],
    ["Hamburger", "Sandwich", "Hamburger", "Sandwich"],
    ["Frites", "Chips", "Fries", "Crisps"],
    ["Soda", "Jus", "Soda", "Juice"],
    ["Eau", "Limonade", "Water", "Lemonade"],
    ["Vin", "Bière", "Wine", "Beer"],
    ["Gâteau", "Beignet", "Cake", "Doughnut"],
    ["Igname", "Manioc", "Yam", "Cassava"],
    ["Couscous", "Semoule", "Couscous", "Semolina"],
    ["Soupe", "Sauce", "Soup", "Sauce"],
    ["Cacahuète", "Noix de cajou", "Peanut", "Cashew"],
    ["Chat", "Tigre", "Cat", "Tiger"],
    ["Chien", "Loup", "Dog", "Wolf"],
    ["Cheval", "Âne", "Horse", "Donkey"],
    ["Lion", "Léopard", "Lion", "Leopard"],
    ["Éléphant", "Rhinocéros", "Elephant", "Rhinoceros"],
    ["Girafe", "Zèbre", "Giraffe", "Zebra"],
    ["Crocodile", "Lézard", "Crocodile", "Lizard"],
    ["Serpent", "Anguille", "Snake", "Eel"],
    ["Aigle", "Faucon", "Eagle", "Falcon"],
    ["Perroquet", "Corbeau", "Parrot", "Crow"],
    ["Canard", "Oie", "Duck", "Goose"],
    ["Poule", "Pigeon", "Hen", "Pigeon"],
    ["Abeille", "Guêpe", "Bee", "Wasp"],
    ["Papillon", "Libellule", "Butterfly", "Dragonfly"],
    ["Dauphin", "Requin", "Dolphin", "Shark"],
    ["Baleine", "Phoque", "Whale", "Seal"],
    ["Singe", "Gorille", "Monkey", "Gorilla"],
    ["Mouton", "Chèvre", "Sheep", "Goat"],
    ["Vache", "Taureau", "Cow", "Bull"],
    ["Lapin", "Lièvre", "Rabbit", "Hare"],
    ["Fourmi", "Termite", "Ant", "Termite"],
    ["Stylo", "Crayon", "Pen", "Pencil"],
    ["Livre", "Cahier", "Book", "Notebook"],
    ["Chaise", "Tabouret", "Chair", "Stool"],
    ["Canapé", "Fauteuil", "Sofa", "Armchair"],
    ["Lit", "Hamac", "Bed", "Hammock"],
    ["Fourchette", "Cuillère", "Fork", "Spoon"],
    ["Assiette", "Bol", "Plate", "Bowl"],
    ["Verre", "Tasse", "Glass", "Cup"],
    ["Couteau", "Ciseaux", "Knife", "Scissors"],
    ["Brosse", "Peigne", "Brush", "Comb"],
    ["Savon", "Shampooing", "Soap", "Shampoo"],
    ["Lunettes", "Jumelles", "Glasses", "Binoculars"],
    ["Montre", "Horloge", "Watch", "Clock"],
    ["Téléphone", "Tablette", "Phone", "Tablet"],
    ["Ordinateur", "Télévision", "Computer", "Television"],
    ["Radio", "Casque", "Radio", "Headphones"],
    ["Parapluie", "Imperméable", "Umbrella", "Raincoat"],
    ["Sac", "Valise", "Bag", "Suitcase"],
    ["Chapeau", "Casquette", "Hat", "Cap"],
    ["Chaussure", "Sandale", "Shoe", "Sandal"],
    ["Pantalon", "Short", "Trousers", "Shorts"],
    ["Pull", "Veste", "Sweater", "Jacket"],
    ["Bague", "Bracelet", "Ring", "Bracelet"],
    ["Miroir", "Fenêtre", "Mirror", "Window"],
    ["Clé", "Cadenas", "Key", "Padlock"],
    ["Bougie", "Lampe", "Candle", "Lamp"],
    ["Balai", "Aspirateur", "Broom", "Vacuum cleaner"],
    ["Oreiller", "Coussin", "Pillow", "Cushion"],
    ["Seau", "Bassine", "Bucket", "Basin"],
    ["Voiture", "Camion", "Car", "Truck"],
    ["Vélo", "Moto", "Bicycle", "Motorbike"],
    ["Avion", "Hélicoptère", "Plane", "Helicopter"],
    ["Bateau", "Pirogue", "Boat", "Canoe"],
    ["Train", "Métro", "Train", "Subway"],
    ["Taxi", "Bus", "Taxi", "Bus"],
    ["École", "Université", "School", "University"],
    ["Hôpital", "Pharmacie", "Hospital", "Pharmacy"],
    ["Plage", "Piscine", "Beach", "Swimming pool"],
    ["Forêt", "Jungle", "Forest", "Jungle"],
    ["Montagne", "Colline", "Mountain", "Hill"],
    ["Rivière", "Lac", "River", "Lake"],
    ["Désert", "Savane", "Desert", "Savanna"],
    ["Marché", "Supermarché", "Market", "Supermarket"],
    ["Cinéma", "Théâtre", "Cinema", "Theatre"],
    ["Stade", "Gymnase", "Stadium", "Gym"],
    ["Île", "Presqu'île", "Island", "Peninsula"],
    ["Château", "Palais", "Castle", "Palace"],
    ["Médecin", "Infirmier", "Doctor", "Nurse"],
    ["Professeur", "Directeur", "Teacher", "Principal"],
    ["Policier", "Soldat", "Police officer", "Soldier"],
    ["Pilote", "Chauffeur", "Pilot", "Driver"],
    ["Cuisinier", "Boulanger", "Cook", "Baker"],
    ["Chanteur", "Danseur", "Singer", "Dancer"],
    ["Roi", "Président", "King", "President"],
    ["Voleur", "Pirate", "Thief", "Pirate"],
    ["Sorcier", "Magicien", "Wizard", "Magician"],
    ["Pompier", "Ambulancier", "Firefighter", "Paramedic"],
    ["Avocat", "Juge", "Lawyer", "Judge"],
    ["Photographe", "Peintre", "Photographer", "Painter"],
    ["Football", "Rugby", "Football", "Rugby"],
    ["Basket", "Volley", "Basketball", "Volleyball"],
    ["Tennis", "Ping-pong", "Tennis", "Table tennis"],
    ["Natation", "Plongée", "Swimming", "Diving"],
    ["Boxe", "Judo", "Boxing", "Judo"],
    ["Guitare", "Violon", "Guitar", "Violin"],
    ["Piano", "Orgue", "Piano", "Organ"],
    ["Tambour", "Bongo", "Drum", "Bongo"],
    ["Film", "Série", "Movie", "TV series"],
    ["Roman", "Bande dessinée", "Novel", "Comic book"],
    ["Échecs", "Dames", "Chess", "Checkers"],
    ["Karaoké", "Concert", "Karaoke", "Concert"],
    ["Marathon", "Sprint", "Marathon", "Sprint"],
    ["Camping", "Randonnée", "Camping", "Hiking"],
    ["Soleil", "Lune", "Sun", "Moon"],
    ["Pluie", "Orage", "Rain", "Storm"],
    ["Neige", "Glace", "Snow", "Ice"],
    ["Vent", "Tempête", "Wind", "Hurricane"],
    ["Feu", "Fumée", "Fire", "Smoke"],
    ["Fleur", "Arbre", "Flower", "Tree"],
    ["Rose", "Tulipe", "Rose", "Tulip"],
    ["Diamant", "Cristal", "Diamond", "Crystal"],
    ["Or", "Argent", "Gold", "Silver"],
    ["Sable", "Terre", "Sand", "Soil"],
    ["Étoile", "Planète", "Star", "Planet"],
    ["Nuage", "Brouillard", "Cloud", "Fog"],
    ["Mariage", "Anniversaire", "Wedding", "Birthday"],
    ["Cadeau", "Surprise", "Gift", "Surprise"],
    ["Rêve", "Cauchemar", "Dream", "Nightmare"],
  ];
  const EN = () => typeof currentLang !== 'undefined' && currentLang === 'en';
  const T = (f, e) => EN() ? e : f;
  const E = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const CLE = 'libero_uc1', MAX = 12, MIN = 3;
  const neuf = () => ({ p: 'setup', n: ['', '', '', ''], sc: {}, deja: [] });
  let U = neuf(), root = null, see = false;
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s && s.p && Array.isArray(s.n)) U = { ...neuf(), ...s }; } catch {}
  const save = () => { try { localStorage.setItem(CLE, JSON.stringify(U)); } catch {} };
  const alea = n => { try { return crypto.getRandomValues(new Uint32Array(1))[0] % n; } catch { return Math.random() * n | 0; } };
  const melange = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = alea(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const roles = n => [n >= 8 ? 2 : 1, n >= 5 ? 1 : 0];
  const rn = r => ({ c: T('Civil', 'Civilian'), u: 'Undercover', w: 'Mr. White' })[r];
  const nz = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const noms = () => U.n.map(x => x.trim()).filter(Boolean);
  const doublon = () => { const l = noms().map(nz); return new Set(l).size !== l.length; };

  function commencer() {
    const n = noms(), [u, w] = roles(n.length);
    let libres = MOTS.map((_, i) => i).filter(i => !U.deja.includes(i)); if (!libres.length) { U.deja = []; libres = MOTS.map((_, i) => i); }
    const k = libres[alea(libres.length)], f = alea(2), d = EN() ? 2 : 0;
    U = { ...U, n, p: 'pass', i: 0, round: 1, alive: n.map((_, i) => i), rl: melange([...Array(u).fill('u'), ...Array(w).fill('w'), ...Array(n.length - u - w).fill('c')]), civ: MOTS[k][d + f], und: MOTS[k][d + 1 - f], vu: 0, retour: 0, v: null, win: null, deja: U.deja.concat(k) };
    ordre();
  }
  function ordre() { const o = melange(U.alive), k = o.findIndex(i => U.rl[i] !== 'w'); if (k > 0) o.unshift(o.splice(k, 1)[0]); U.o = o; } // Mr. White ne commence jamais
  function suite() {
    const inf = U.alive.filter(i => U.rl[i] !== 'c').length;
    if (!inf) fin('c'); else if (U.alive.length - inf <= inf) fin('i'); else { U.round++; U.v = null; ordre(); U.p = 'clues'; }
  }
  function fin(w) { U.p = 'end'; U.win = w; U.rl.forEach((r, i) => { if (w === 'c' ? r === 'c' : w === 'w' ? r === 'w' : r !== 'c') U.sc[U.n[i]] = (U.sc[U.n[i]] || 0) + (r === 'c' ? 2 : r === 'w' ? 6 : 10); }); try { window._sound?.play('success'); } catch {} }
  const info = k => { const [u, w] = roles(k); return doublon() ? T('Deux joueurs ont le même nom.', 'Two players have the same name.') : k < MIN ? T('Il faut au moins 3 joueurs.', 'At least 3 players are needed.') : `${k} ${T('joueurs', 'players')} : ${k - u - w} ${T('civils', 'civilians')}, ${u} undercover${w ? ', 1 Mr. White' : ''}`; };
  const pret = () => noms().length >= MIN && !doublon();
  const mot = () => { const r = U.rl[U.i]; return see ? (r === 'w' ? `<span><b>Mr. White</b><small>${T('Tu n\'as pas de mot. Écoute et fais semblant.', 'You have no word. Listen and bluff.')}</small></span>` : `<span><b>${E(r === 'u' ? U.und : U.civ)}</b><small>${T('Retiens ton mot', 'Remember your word')}</small></span>`) : `<span class="u1-hand">${T('Garde le doigt appuyé pour voir ton mot', 'Hold your finger here to see your word')}</span>`; };

  function html() {
    const N = U.n, b = (a, t, c, off) => `<button type="button" class="u1-b ${c || ''}" data-u="${a}"${off ? ' disabled' : ''}>${t}</button>`;
    if (U.p === 'setup') return `<h2>Undercover</h2><p class="u1-s">${T('Un seul téléphone, on se le passe. De 3 à 12 joueurs.', 'One phone, passed around. 3 to 12 players.')}</p>
      <div class="u1-l">${N.map((x, i) => `<div class="u1-n"><input id="u1-n${i}" data-n="${i}" value="${E(x)}" maxlength="14" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${T('Joueur', 'Player')} ${i + 1}" placeholder="${T('Joueur', 'Player')} ${i + 1}"><button type="button" class="u1-x" data-del="${i}" aria-label="${T('Retirer le joueur', 'Remove player')} ${i + 1}">&#215;</button></div>`).join('')}</div>
      ${N.length < MAX ? b('add', '+ ' + T('Ajouter un joueur', 'Add a player')) : ''}<p class="u1-s" id="u1-info">${info(noms().length)}</p>${b('go', T('Distribuer les mots', 'Deal the words'), 'p', !pret())}`;
    if (U.p === 'pass') return `<div class="u1-m"><p class="u1-hand">${T('Passe le téléphone à', 'Pass the phone to')}</p><h2 class="u1-big">${E(N[U.i])}</h2><p class="u1-s">${T('Les autres ne regardent pas.', 'Everyone else, look away.')}</p>${b('me', T('C\'est moi', 'That\'s me'), 'p')}</div>${U.retour ? '' : `<p class="u1-s u1-c">${U.i + 1} / ${N.length}</p>`}`;
    if (U.p === 'word') return `<div class="u1-m"><h2>${E(N[U.i])}</h2><button type="button" class="u1-secret" id="u1-hold">${mot()}</button><p class="u1-s">${T('Le mot disparaît dès que tu lèves le doigt.', 'The word hides as soon as you lift your finger.')}</p>${b('next', T('J\'ai vu, je cache', 'Got it, hide it'), 'p', !U.vu)}</div>`;
    if (U.p === 'clues') return `<h2>${T('Tour', 'Round')} ${U.round}</h2><p>${T('Posez le téléphone au milieu. Dans cet ordre, chacun dit <b>un seul mot</b> comme indice.', 'Put the phone in the middle. In this order, everyone says <b>one single word</b> as a clue.')}</p><div class="u1-l">${U.o.map((i, k) => `<div class="u1-p"><i>${k + 1}</i>${E(N[i])}${k ? '' : `<small>${T('commence', 'starts')}</small>`}</div>`).join('')}</div><p class="u1-s">${T('Puis discutez : qui a l\'air de ne pas avoir le même mot ?', 'Then talk: who seems to have a different word?')}</p>${b('vote', T('On vote', 'Let\'s vote'), 'p')}${b('forgot', T('J\'ai oublié mon mot', 'I forgot my word'))}`;
    if (U.p === 'forgot' || U.p === 'vote') { const v = U.p === 'vote'; return `<h2>${v ? T('Qui est éliminé ?', 'Who is out?') : T('Qui a oublié ?', 'Who forgot?')}</h2><p>${v ? T('À trois, chacun montre quelqu\'un du doigt. Touchez le joueur le plus désigné.', 'On three, everyone points at someone. Tap the player with the most fingers.') : T('Le téléphone lui sera passé.', 'The phone will be passed to them.')}</p><div class="u1-l">${N.map((x, i) => U.alive.includes(i) ? `<button type="button" class="u1-p${v && U.v === i ? ' sel' : ''}" data-${v ? 'v' : 'f'}="${i}"${v ? ` aria-pressed="${U.v === i}"` : ''}>${E(x)}</button>` : `<div class="u1-p out">${E(x)}<small>${rn(U.rl[i])}</small></div>`).join('')}</div>${v ? b('kill', U.v == null ? T('Choisis un joueur', 'Pick a player') : `${T('Éliminer', 'Eliminate')} ${E(N[U.v])}`, 'p', U.v == null) : ''}${b('back', T('Retour', 'Back'))}`; }
    if (U.p === 'out') { const r = U.rl[U.v]; return `<div class="u1-m"><p class="u1-hand">${E(N[U.v])} ${T('était', 'was')}</p><h2 class="u1-big ${r === 'c' ? 'non' : 'oui'}">${rn(r)}</h2><p>${r === 'c' ? T('Dommage, c\'était un innocent.', 'Too bad, an innocent.') : r === 'u' ? T('Bien vu !', 'Well spotted!') : T('Dernière chance : deviner le mot des civils.', 'One last chance: guess the civilians\' word.')}</p>${b(r === 'w' ? 'guess' : 'cont', r === 'w' ? T('Tenter un mot', 'Take a guess') : T('Continuer', 'Continue'), 'p')}</div>`; }
    if (U.p === 'guess') return `<form class="u1-m" id="u1-f"><h2>${E(N[U.v])}, ${T('quel est leur mot ?', 'what is their word?')}</h2><div class="u1-n seul"><input id="u1-g" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${T('Ton idée', 'Your guess')}"></div><button class="u1-b p">${T('Valider', 'Submit')}</button></form>`;
    return `<div class="u1-c"><p class="u1-hand">${T('Victoire', 'Victory')}</p><h2>${U.win === 'c' ? T('des civils', 'for the civilians') : U.win === 'w' ? T('de Mr. White', 'for Mr. White') : T('des intrus', 'for the intruders')}</h2></div><div class="u1-w"><div>${T('Civils', 'Civilians')}<b>${E(U.civ)}</b></div><div class="r">Undercover<b>${E(U.und)}</b></div></div>
      <div class="u1-l">${N.map((x, i) => [i, U.sc[x] || 0]).sort((a, c) => c[1] - a[1]).map(([i, s]) => `<div class="u1-p">${E(N[i])}<small>${rn(U.rl[i])} · ${s} pts</small></div>`).join('')}</div>${b('go', T('Rejouer, mêmes joueurs', 'Play again, same players'), 'p')}${b('setup', T('Changer les joueurs', 'Change players'))}`;
  }
  function draw() {
    if (!root) return; save();
    root.querySelector('.u1-top').innerHTML = `<button type="button" class="btn-back" data-u="quit">${T('Retour', 'Back')}</button>${U.p !== 'setup' && U.p !== 'end' ? `<button type="button" class="u1-stop" data-u="stop">${T('Arrêter la partie', 'End the game')}</button>` : ''}<button type="button" class="gp-ic" data-rules="undercover" aria-label="${T('Comment jouer', 'How to play')}">?</button>`;
    root.querySelector('.u1-in').innerHTML = html(); scrollTo(0, 0);
  }
  function montrer(v) { if (U.p !== 'word' || see === v) return; see = v; const h = document.getElementById('u1-hold'); if (!h) return; if (v && !U.vu) { U.vu = 1; save(); } h.innerHTML = mot(); const s = root.querySelector('[data-u="next"]'); if (s) s.disabled = !U.vu; }

  async function action(a) {
    if (a === 'quit') return showScreen('home');
    if (a === 'stop') { const ok = await _slateConfirm({ title: T('Arrêter la partie ?', 'End the game?'), text: T('Les mots distribués seront perdus. Les joueurs et les points restent.', 'The dealt words will be lost. Players and points stay.'), ok: T('Arrêter', 'End it'), cancel: T('Continuer', 'Keep playing') }); if (!ok) return; U.p = 'setup'; }
    if (a === 'add') U.n.push('');
    if (a === 'go') { if (!pret()) return; commencer(); }
    if (a === 'me') { U.p = 'word'; U.vu = 0; see = false; }
    if (a === 'next') { see = false; if (U.retour) { U.retour = 0; U.p = 'clues'; } else if (++U.i < U.n.length) U.p = 'pass'; else U.p = 'clues'; }
    if (a === 'vote') { U.p = 'vote'; U.v = null; }
    if (a === 'forgot') U.p = 'forgot';
    if (a === 'back') U.p = 'clues';
    if (a === 'kill' && U.v != null) { U.alive = U.alive.filter(i => i !== U.v); U.p = 'out'; }
    if (a === 'cont') suite();
    if (a === 'guess') U.p = 'guess';
    if (a === 'setup') { U.p = 'setup'; }
    draw();
    if (a === 'add') { const x = root.querySelectorAll('[data-n]'); x[x.length - 1]?.focus(); }
    if (a === 'guess') document.getElementById('u1-g')?.focus();
  }
  function ensure() {
    if (root) return;
    root = document.createElement('div'); root.id = 'screen-uc1'; root.className = 'screen uc1'; root.innerHTML = '<div class="u1-top"></div><div class="u1-in"></div>';
    (document.getElementById('screen-home')?.parentNode || document.body).appendChild(root);
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (d.u) action(d.u); else if (d.del != null) { if (U.n.length > 1) U.n.splice(+d.del, 1); draw(); } else if (d.v != null) { U.v = +d.v; draw(); } else if (d.f != null) { U.i = +d.f; U.retour = 1; U.p = 'pass'; draw(); }
    });
    root.addEventListener('input', e => { const n = e.target.dataset.n; if (n == null) return; U.n[n] = e.target.value; document.getElementById('u1-info').textContent = info(noms().length); root.querySelector('[data-u="go"]').disabled = !pret(); save(); });
    root.addEventListener('submit', e => { e.preventDefault(); const g = nz(document.getElementById('u1-g').value); if (!g) return; if (g === nz(U.civ)) fin('w'); else suite(); draw(); });
    root.addEventListener('pointerdown', e => { if (e.target.closest('#u1-hold')) montrer(true); });
    ['pointerup', 'pointercancel', 'blur'].forEach(v => addEventListener(v, () => montrer(false)));
    document.addEventListener('visibilitychange', () => montrer(false));
    root.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.id === 'u1-hold') { e.preventDefault(); montrer(true); } });
    addEventListener('keyup', () => montrer(false));
    root.addEventListener('contextmenu', e => { if (e.target.closest('#u1-hold')) e.preventDefault(); });
  }
  window.LiberoUC1 = { MOTS, open() { ensure(); see = false; draw(); showScreen('uc1'); }, retexte() { if (root) draw(); } };
})();
