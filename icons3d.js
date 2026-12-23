/* ══════════════════════════════════════════════════════════════════════════
   Icones en relief (dessins lucide)

   Le site garde son jeu d'icones a trait (UI_ICONS dans app.js), peint tout de
   suite. Ce module repeint ensuite chaque [data-ic] avec les dessins lucide.
   Avant, il telechargeait React et TOUTE la bibliotheque lucide depuis un site
   tiers : lourd, impossible sans reseau, et les icones changeaient d'un appareil
   a l'autre selon la connexion. Les dessins utilises sont maintenant ici.
   Ajouter une icone : l'ajouter a MAP et coller son dessin dans DESSINS.
   ══════════════════════════════════════════════════════════════════════════ */

/* data-ic  ->  [composant lucide, teinte claire, teinte sombre] */
const MAP = {
  /* ── Site ── */
  home:['House','#c7d2fe','#3730a3'],          bulb:['Lightbulb','#fde68a','#b45309'],
  book:['BookOpen','#bae6fd','#1d4ed8'],       cart:['ShoppingCart','#ddd6fe','#5b21b6'],
  target:['Target','#fbcfe8','#9d174d'],       grid:['LayoutGrid','#c7d2fe','#3730a3'],
  cap:['GraduationCap','#a5f3fc','#0e7490'],   calendar:['PartyPopper','#fbcfe8','#9d174d'],
  zap:['Zap','#fde68a','#b45309'],             letter:['Type','#c7d2fe','#3730a3'],
  robot:['Bot','#a5f3fc','#0e7490'],           bell:['Bell','#fed7aa','#c2410c'],
  star:['Star','#fef08a','#a16207'],           crown:['Crown','#fde68a','#a16207'],
  rocket:['Rocket','#fecaca','#b91c1c'],       circle:['Circle','#cbd5e1','#334155'],
  medal:['Medal','#fde68a','#a16207'],         wheel:['Disc3','#ddd6fe','#5b21b6'],
  pulse:['Brain','#fbcfe8','#9d174d'],         userplus:['UserPlus','#bbf7d0','#15803d'],
  archive:['Backpack','#fed7aa','#c2410c'],    smile:['Smile','#fde68a','#b45309'],
  sparkle:['Sparkles','#e9d5ff','#7e22ce'],    clock:['Clock','#bae6fd','#1d4ed8'],
  users:['Users','#bbf7d0','#15803d'],         key:['KeyRound','#fde68a','#a16207'],
  save:['ShieldCheck','#a5f3fc','#0e7490'],    gear:['Settings','#cbd5e1','#334155'],
  bug:['Bug','#bbf7d0','#15803d'],             trash:['Trash2','#fecaca','#b91c1c'],
  eye:['Eye','#cbd5e1','#334155'],             eyeoff:['EyeOff','#cbd5e1','#334155'],
  check:['CircleCheck','#bbf7d0','#15803d'],
  /* ── Ajouts profil ── */
  message:['MessageSquareHeart','#fbcfe8','#9d174d'],
  help:['CircleQuestionMark','#a5f3fc','#0e7490'],
  /* ── Espace admin ── */
  chart:['ChartColumn','#c7d2fe','#3730a3'],   jar:['Database','#bae6fd','#1d4ed8'],
  trend:['TrendingUp','#bbf7d0','#15803d'],    megaphone:['Megaphone','#fed7aa','#c2410c'],
  tools:['Wrench','#cbd5e1','#334155'],        ban:['Ban','#fecaca','#b91c1c'],
  disk:['HardDrive','#bae6fd','#1d4ed8'],      refresh:['RefreshCw','#a5f3fc','#0e7490'],
  video:['Clapperboard','#e9d5ff','#7e22ce'],  shop:['Store','#ddd6fe','#5b21b6'],
  sleep:['Moon','#c7d2fe','#3730a3'],          siren:['Siren','#fecaca','#b91c1c'],
  list:['ClipboardList','#cbd5e1','#334155'],  chat:['MessageSquare','#bae6fd','#1d4ed8'],
  card:['CreditCard','#bbf7d0','#15803d'],     warn:['TriangleAlert','#fde68a','#b45309'],
  gift:['Gift','#fbcfe8','#9d174d'],           down:['Download','#c7d2fe','#3730a3'],
  edit:['Pencil','#fde68a','#a16207'],         close:['X','#fecaca','#b91c1c'],
  /* ── Chrome du site : retour, fermeture, partage, titres d'ecran ── */
  back:['ArrowLeft','#c7d2fe','#3730a3'],      fwd:['ArrowRight','#c7d2fe','#3730a3'],
  up:['ChevronUp','#c7d2fe','#3730a3'],        down2:['ChevronDown','#c7d2fe','#3730a3'],
  share:['Share2','#a5f3fc','#0e7490'],        quit:['LogOut','#fecaca','#b91c1c'],
  send:['SendHorizontal','#c7d2fe','#3730a3'], trophy:['Trophy','#fde68a','#a16207'],
  run:['Footprints','#bbf7d0','#15803d'], pause:['Pause','#c7d2fe','#3730a3'], skip:['SkipForward','#c7d2fe','#3730a3'], mail:['Mail','#fbcfe8','#9d174d'], x:['X','#fecaca','#b91c1c'],      flame:['Flame','#fed7aa','#c2410c'],
  user:['User','#cbd5e1','#334155'],           sun:['Sun','#fde68a','#b45309'],
  swords:['Swords','#fecaca','#b91c1c'],       clap:['Clapperboard','#e9d5ff','#7e22ce'],
  /* ── Idees, News, Lecture, Boutique ── */
  search:['Search','#cbd5e1','#334155'],       news:['Newspaper','#c7d2fe','#3730a3'],
  palette:['Palette','#fbcfe8','#9d174d'],     pen:['PenLine','#bae6fd','#1d4ed8'],
  image:['Image','#a5f3fc','#0e7490'],         mouse:['MousePointer2','#c7d2fe','#3730a3'],
  worm:['Worm','#bbf7d0','#15803d'], joystick:['Joystick','#ddd6fe','#5b21b6'], calweek:['CalendarDays','#fbcfe8','#9d174d'], coins:['Coins','#fde68a','#b45309'], handshake:['Handshake','#bbf7d0','#15803d'], bingo:['Grid3x3','#ddd6fe','#5b21b6'], dices:['Dices','#fecaca','#b91c1c'], sticker:['Sticker','#fde68a','#a16207'], awale:['CircleEllipsis','#fed7aa','#c2410c'], alert:['TriangleAlert','#fecaca','#b91c1c'], film:['Film','#c7d2fe','#3730a3'],           ticket:['Ticket','#fde68a','#a16207'],
  tag:['Tag','#ddd6fe','#5b21b6'],             cal:['CalendarDays','#bae6fd','#1d4ed8'],
  /* ── Familles de la boutique remises en vente ── */
  bubble:['MessageCircle','#bae6fd','#1d4ed8'], avatar:['CircleUser','#fbcfe8','#9d174d'],
  token:['CircleDot','#fecaca','#b91c1c'],      hash:['Hash','#c7d2fe','#3730a3'],
  castle:['Castle','#fde68a','#a16207'],        click:['MousePointerClick','#a5f3fc','#0e7490'],
  flag:['Flag','#bbf7d0','#15803d'],            music:['Music','#e9d5ff','#7e22ce'], cards:['Spade','#fecaca','#b91c1c'],
};

/* Reglages du relief. */
// Les icones restent DROITES : l'inclinaison isometrique de la premiere
// version penchait tout et se voyait d'autant plus a cote d'un texte aligne.
// Le relief vient uniquement de l'epaisseur decalee et du degre de lumiere.
const TILT = 0;    // inclinaison avant/arriere, en degres
const TURN = 0;    // rotation dans le plan, en degres
const SW   = 2;    // epaisseur du trait

/* L'epaisseur du volume suit la taille : a 22px dans la barre de nav, six
   couches empilees deviennent une bouillie. */
function couches(taille) {
  if (taille <= 20) return 2;
  if (taille <= 26) return 3;
  if (taille <= 34) return 4;
  return 6;
}

/* Le degre partage par toutes les faces, pose une seule fois. */
function poseDegrade() {
  if (document.getElementById('ic3d-defs')) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.id = 'ic3d-defs';
  s.setAttribute('width', '0'); s.setAttribute('height', '0');
  s.setAttribute('aria-hidden', 'true');
  s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  s.innerHTML = `<defs>
    <linearGradient id="ic3d-lux" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0"   stop-color="#ffffff"/>
      <stop offset=".38" stop-color="currentColor"/>
      <stop offset="1"   stop-color="currentColor" stop-opacity=".55"/>
    </linearGradient></defs>`;
  document.body.appendChild(s);
}

/* Dessins tires de lucide-react 0.544.0 (licence ISC, lucide.dev) : seulement ceux de MAP. */
const DESSINS = {
  ArrowLeft: ['lucide lucide-arrow-left', '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'],
  ArrowRight: ['lucide lucide-arrow-right', '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'],
  Backpack: ['lucide lucide-backpack', '<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10h8"/><path d="M8 18h8"/><path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>'],
  Ban: ['lucide lucide-ban', '<path d="M4.929 4.929 19.07 19.071"/><circle cx="12" cy="12" r="10"/>'],
  Bell: ['lucide lucide-bell', '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>'],
  BookOpen: ['lucide lucide-book-open', '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'],
  Bot: ['lucide lucide-bot', '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>'],
  Brain: ['lucide lucide-brain', '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5"/><path d="M17.997 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.464"/><path d="M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.464"/><path d="M6.003 5.125a4 4 0 0 0-2.526 5.77"/>'],
  Bug: ['lucide lucide-bug', '<path d="M12 20v-9"/><path d="M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z"/><path d="M14.12 3.88 16 2"/><path d="M21 21a4 4 0 0 0-3.81-4"/><path d="M21 5a4 4 0 0 1-3.55 3.97"/><path d="M22 13h-4"/><path d="M3 21a4 4 0 0 1 3.81-4"/><path d="M3 5a4 4 0 0 0 3.55 3.97"/><path d="M6 13H2"/><path d="m8 2 1.88 1.88"/><path d="M9 7.13V6a3 3 0 1 1 6 0v1.13"/>'],
  CalendarDays: ['lucide lucide-calendar-days', '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>'],
  Castle: ['lucide lucide-castle', '<path d="M10 5V3"/><path d="M14 5V3"/><path d="M15 21v-3a3 3 0 0 0-6 0v3"/><path d="M18 3v8"/><path d="M18 5H6"/><path d="M22 11H2"/><path d="M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9"/><path d="M6 3v8"/>'],
  ChartColumn: ['lucide lucide-chart-column', '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'],
  ChevronDown: ['lucide lucide-chevron-down', '<path d="m6 9 6 6 6-6"/>'],
  ChevronUp: ['lucide lucide-chevron-up', '<path d="m18 15-6-6-6 6"/>'],
  Circle: ['lucide lucide-circle', '<circle cx="12" cy="12" r="10"/>'],
  CircleCheck: ['lucide lucide-circle-check', '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],
  CircleDot: ['lucide lucide-circle-dot', '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>'],
  CircleEllipsis: ['lucide lucide-circle-ellipsis', '<circle cx="12" cy="12" r="10"/><path d="M17 12h.01"/><path d="M12 12h.01"/><path d="M7 12h.01"/>'],
  CircleQuestionMark: ['lucide lucide-circle-question-mark', '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'],
  CircleUser: ['lucide lucide-circle-user', '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"/>'],
  Clapperboard: ['lucide lucide-clapperboard', '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'],
  ClipboardList: ['lucide lucide-clipboard-list', '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>'],
  Clock: ['lucide lucide-clock', '<path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="10"/>'],
  Coins: ['lucide lucide-coins', '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>'],
  CreditCard: ['lucide lucide-credit-card', '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>'],
  Crown: ['lucide lucide-crown', '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>'],
  Database: ['lucide lucide-database', '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>'],
  Dices: ['lucide lucide-dices', '<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>'],
  Disc3: ['lucide lucide-disc3 lucide-disc-3', '<circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2"/><circle cx="12" cy="12" r="2"/><path d="M18 12c0 1.7-.7 3.2-1.8 4.2"/>'],
  Download: ['lucide lucide-download', '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>'],
  Eye: ['lucide lucide-eye', '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'],
  EyeOff: ['lucide lucide-eye-off', '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>'],
  Film: ['lucide lucide-film', '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>'],
  Flag: ['lucide lucide-flag', '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>'],
  Flame: ['lucide lucide-flame', '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'],
  Footprints: ['lucide lucide-footprints', '<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/><path d="M16 17h4"/><path d="M4 13h4"/>'],
  Gift: ['lucide lucide-gift', '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>'],
  GraduationCap: ['lucide lucide-graduation-cap', '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>'],
  Grid3x3: ['lucide lucide-grid3x3 lucide-grid-3x3', '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>'],
  Handshake: ['lucide lucide-handshake', '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>'],
  HardDrive: ['lucide lucide-hard-drive', '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>'],
  Hash: ['lucide lucide-hash', '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>'],
  House: ['lucide lucide-house', '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'],
  Image: ['lucide lucide-image', '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>'],
  Joystick: ['lucide lucide-joystick', '<path d="M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z"/><path d="M6 15v-2"/><path d="M12 15V9"/><circle cx="12" cy="6" r="3"/>'],
  KeyRound: ['lucide lucide-key-round', '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>'],
  LayoutGrid: ['lucide lucide-layout-grid', '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>'],
  Lightbulb: ['lucide lucide-lightbulb', '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>'],
  LogOut: ['lucide lucide-log-out', '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>'],
  Mail: ['lucide lucide-mail', '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>'],
  Medal: ['lucide lucide-medal', '<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><path d="M8 7h8"/><circle cx="12" cy="17" r="5"/><path d="M12 18v-2h-.5"/>'],
  Megaphone: ['lucide lucide-megaphone', '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>'],
  MessageCircle: ['lucide lucide-message-circle', '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>'],
  MessageSquare: ['lucide lucide-message-square', '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/>'],
  MessageSquareHeart: ['lucide lucide-message-square-heart', '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"/><path d="M7.5 9.5c0 .687.265 1.383.697 1.844l3.009 3.264a1.14 1.14 0 0 0 .407.314 1 1 0 0 0 .783-.004 1.14 1.14 0 0 0 .398-.31l3.008-3.264A2.77 2.77 0 0 0 16.5 9.5 2.5 2.5 0 0 0 12 8a2.5 2.5 0 0 0-4.5 1.5"/>'],
  Moon: ['lucide lucide-moon', '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'],
  MousePointer2: ['lucide lucide-mouse-pointer2 lucide-mouse-pointer-2', '<path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"/>'],
  MousePointerClick: ['lucide lucide-mouse-pointer-click', '<path d="M14 4.1 12 6"/><path d="m5.1 8-2.9-.8"/><path d="m6 12-1.9 2"/><path d="M7.2 2.2 8 5.1"/><path d="M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"/>'],
  Music: ['lucide lucide-music', '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'],
  Newspaper: ['lucide lucide-newspaper', '<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>'],
  Palette: ['lucide lucide-palette', '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>'],
  PartyPopper: ['lucide lucide-party-popper', '<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>'],
  Pause: ['lucide lucide-pause', '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>'],
  PenLine: ['lucide lucide-pen-line', '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>'],
  Pencil: ['lucide lucide-pencil', '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>'],
  RefreshCw: ['lucide lucide-refresh-cw', '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>'],
  Rocket: ['lucide lucide-rocket', '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'],
  Search: ['lucide lucide-search', '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>'],
  SendHorizontal: ['lucide lucide-send-horizontal', '<path d="M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z"/><path d="M6 12h16"/>'],
  Settings: ['lucide lucide-settings', '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>'],
  Share2: ['lucide lucide-share2 lucide-share-2', '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>'],
  ShieldCheck: ['lucide lucide-shield-check', '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>'],
  ShoppingCart: ['lucide lucide-shopping-cart', '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>'],
  Siren: ['lucide lucide-siren', '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="m4.929 4.929.707.707"/><path d="M12 12v6"/>'],
  SkipForward: ['lucide lucide-skip-forward', '<path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/>'],
  Smile: ['lucide lucide-smile', '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>'],
  Spade: ['lucide lucide-spade', '<path d="M12 18v4"/><path d="M2 14.499a5.5 5.5 0 0 0 9.591 3.675.6.6 0 0 1 .818.001A5.5 5.5 0 0 0 22 14.5c0-2.29-1.5-4-3-5.5l-5.492-5.312a2 2 0 0 0-3-.02L5 8.999c-1.5 1.5-3 3.2-3 5.5"/>'],
  Sparkles: ['lucide lucide-sparkles', '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>'],
  Star: ['lucide lucide-star', '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>'],
  Sticker: ['lucide lucide-sticker', '<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M14 3v4a2 2 0 0 0 2 2h4"/><path d="M8 13h.01"/><path d="M16 13h.01"/><path d="M10 16s.8 1 2 1c1.3 0 2-1 2-1"/>'],
  Store: ['lucide lucide-store', '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>'],
  Sun: ['lucide lucide-sun', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>'],
  Swords: ['lucide lucide-swords', '<polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" x2="19" y1="19" y2="13"/><line x1="16" x2="20" y1="16" y2="20"/><line x1="19" x2="21" y1="21" y2="19"/><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"/><line x1="5" x2="9" y1="14" y2="18"/><line x1="7" x2="4" y1="17" y2="20"/><line x1="3" x2="5" y1="19" y2="21"/>'],
  Tag: ['lucide lucide-tag', '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'],
  Target: ['lucide lucide-target', '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'],
  Ticket: ['lucide lucide-ticket', '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>'],
  Trash2: ['lucide lucide-trash2 lucide-trash-2', '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'],
  TrendingUp: ['lucide lucide-trending-up', '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>'],
  TriangleAlert: ['lucide lucide-triangle-alert', '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>'],
  Trophy: ['lucide lucide-trophy', '<path d="M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978"/><path d="M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978"/><path d="M18 9h1.5a1 1 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6 9H4.5a1 1 0 0 1 0-5H6"/>'],
  Type: ['lucide lucide-type', '<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>'],
  User: ['lucide lucide-user', '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'],
  UserPlus: ['lucide lucide-user-plus', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>'],
  Users: ['lucide lucide-users', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'],
  Worm: ['lucide lucide-worm', '<path d="m19 12-1.5 3"/><path d="M19.63 18.81 22 20"/><path d="M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z"/>'],
  Wrench: ['lucide lucide-wrench', '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>'],
  X: ['lucide lucide-x', '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'],
  Zap: ['lucide lucide-zap', '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'],
};

let pret = false;

/* Une icone : la face, posee sur des copies sombres decalees. */
function icone(nom, taille) {
  const def = MAP[nom], [cls, traits] = DESSINS[def && def[0]] || DESSINS.Circle;
  const svg = (extra, style) => `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round" class="${cls} ${extra}" aria-hidden="true"${style ? ` style="${style}"` : ''}>${traits}</svg>`;
  let h = '';
  for (let i = couches(taille); i >= 1; i--) h += svg('ic3d-depth', `transform:translate(${i * .7}px,${i * .7}px);opacity:${.35 + i * .055}`);
  return `<span class="ic3d" style="width:${taille}px;height:${taille}px;--ic-lite:${def ? def[1] : 'currentColor'};--ic-dark:${def ? def[2] : '#334155'};--ic-tilt:${TILT}deg;--ic-turn:${TURN}deg">${h}${svg('ic3d-face')}</span>`;
}

/* La taille reelle du logement, pour ne pas deborder d'une barre de nav. */
function tailleDe(el) {
  const r = el.getBoundingClientRect();
  let t = Math.round(Math.max(r.width, r.height));
  if (t >= 14 && t <= 96) return t;
  /* Un logement masque (display:none, page pas encore ouverte) mesure 0 px.
     Sa taille declaree en CSS reste lisible : on la prefere a une estimation. */
  const cs = getComputedStyle(el);
  t = Math.round(Math.max(parseFloat(cs.width) || 0, parseFloat(cs.height) || 0));
  if (t >= 14 && t <= 96) return t;
  const fs = parseFloat(getComputedStyle(el).fontSize) || 20;
  return Math.max(16, Math.min(72, Math.round(fs * 1.25)));
}

const racines = new WeakMap();

export function peindre3d(root = document) {
  if (!pret) return;
  root.querySelectorAll('[data-ic]').forEach(el => {
    const nom = el.getAttribute('data-ic');
    if (!MAP[nom]) { el.classList.add('ic3d-skip'); return; }   // inconnu : on garde le trait
    if (racines.get(el) === nom && el.firstElementChild?.classList.contains('ic3d')) return;          // deja peint avec la meme icone
    const taille = tailleDe(el);
    el.innerHTML = icone(nom, taille);
    racines.set(el, nom);
    el.classList.add('has-ic3d');
  });
}

/* On peint apres le premier affichage, sans gener la reprise d'une partie. */
function quandCalme(fn) {
  const go = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 60));
  if (document.readyState !== 'loading') go(); else document.addEventListener('DOMContentLoaded', go, { once: true });
}
quandCalme(() => { try {
  poseDegrade();
  pret = true;
  peindre3d();
  window._peindre3d = peindre3d;
  /* app.js repeint des icones a chaque rendu dynamique (casier, boutique,
     classements) : on se branche derriere son peintre a trait. */
  const orig = window.paintUiIcons;
  if (typeof orig === 'function') {
    window.paintUiIcons = (root = document) => { orig(root); peindre3d(root); };
  }
  /* Le site et le tableau de bord fabriquent des icones a la volee (casier,
     boutique, classements, lignes de l'admin). Un observateur repeint tout
     nouveau logement sans que chaque appelant ait a y penser. */
  let enAttente = false;
  new MutationObserver(muts => {
    if (enAttente) return;
    const neuf = muts.some(m => Array.from(m.addedNodes).some(
      n => n.nodeType === 1 && (n.hasAttribute?.('data-ic') || n.querySelector?.('[data-ic]'))));
    if (!neuf) return;
    enAttente = true;
    requestAnimationFrame(() => { enAttente = false; peindre3d(); });
  }).observe(document.body, { childList: true, subtree: true });

  document.dispatchEvent(new CustomEvent('ic3d-pret'));
} catch (err) {
  document.documentElement.classList.remove('ic3d-wait');
  console.warn('[icones 3D] indisponibles, le jeu a trait est conserve :', err && err.message);
} });
