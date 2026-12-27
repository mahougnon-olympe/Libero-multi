// Ecrit dans sw.js l'empreinte de chaque fichier du site. Lance automatiquement par Vercel a chaque deploiement
// (vercel.json, buildCommand) ; en local : `node scripts/gen-sw.js`. `--check` : verifie sans ecrire (CI).
// L'empreinte sert a ne telecharger que ce qui a change, et a ne jamais melanger deux versions du site.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), SW = path.join(ROOT, 'sw.js');
// Indispensable pour ouvrir le site et jouer.
const COQUILLE = ['index.html', 'style.css', 'cahier.css', 'config.js', 'vendor/socket.io.min.js', 'app.js', 'wordle-words.js', 'libe-faq.js', 'portrait.js',
  'onb-quick.js', 'flags-data.js', 'snake-modes.js', 'weekend.css', 'stickers.css', 'quickplay.css', 'weekend.js', 'evenements.js', 'advent.js', 'stickers-art.js', 'stickers.js',
  'quickplay.js', 'regles.js', 'jeux-plus.css', 'qg.js', 'icons3d.js', 'manifest.json', 'assets/icon-192.png', 'assets/logo-full.svg', 'assets/logo-icon.svg'];
// Charge a la demande ; garde en reserve plus tard, quand la connexion est au repos.
const IGNORE = new Set(['sw.js']);
const all = d => fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(js|css)$/.test(f)).map(f => (d ? d + '/' : '') + f);
const MODULES = [...all(''), ...all('vendor')].filter(f => !COQUILLE.includes(f) && !IGNORE.has(f)).sort();
const h = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 16);
const table = l => '{\n' + l.map(f => `  '${f}': '${h(f)}',`).join('\n') + '\n}';
const bloc = `/* <empreintes> genere par scripts/gen-sw.js, ne pas modifier a la main */\nconst COQUILLE = ${table(COQUILLE)};\nconst MODULES = ${table(MODULES)};\n/* </empreintes> */`;
const s = fs.readFileSync(SW, 'utf8'), n = s.replace(/\/\* <empreintes>[\s\S]*?<\/empreintes> \*\//, () => bloc);
if (!/<empreintes>/.test(s)) { console.error('sw.js : zone des empreintes introuvable'); process.exit(1); }
if (process.argv.includes('--check')) { if (n !== s) { console.error('sw.js n\'est pas a jour : lancer node scripts/gen-sw.js'); process.exit(1); } console.log('sw.js a jour'); }
else { fs.writeFileSync(SW, n); console.log(`sw.js : ${COQUILLE.length} fichiers de base, ${MODULES.length} modules`); }
