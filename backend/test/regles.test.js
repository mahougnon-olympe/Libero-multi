// Le site embarque une copie des mots d'Undercover, et explique les coups d'echecs : les deux doivent rester justes.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const { Chess } = require('chess.js');
const R = path.join(__dirname, '..', '..');
const app = fs.readFileSync(path.join(R, 'app.js'), 'utf8');
function charge() {
  const el = () => null, c = { document: { getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ classList: {} }) }, sessionStorage: { getItem: el }, localStorage: { getItem: el }, matchMedia: () => ({ matches: false, addEventListener() {} }), currentLang: 'fr', setTimeout() {}, JSON, Object };
  c.window = c; vm.createContext(c);
  vm.runInContext(app.match(/function parseFenBoard[\s\S]*?\n}\n/)[0], c);
  vm.runInContext(fs.readFileSync(path.join(R, 'regles.js'), 'utf8'), c);
  return c._jp.expliquer;
}
test('Undercover sur un telephone : memes mots que le serveur', () => {
  const s = fs.readFileSync(path.join(R, 'undercover-local.js'), 'utf8');
  const mots = vm.runInNewContext(s.match(/const MOTS = (\[[\s\S]*?\n  \]);/)[1]);
  assert.strictEqual(JSON.stringify(mots), JSON.stringify(require('../undercover-words')));
});
test('Echecs : chaque situation est nommee', () => {
  const ex = charge(), dis = (fen, sq) => ex(fen, sq, new Chess(fen).moves({ square: sq, verbose: true }).map(m => m.to)).t;
  assert.match(dis('4r1k1/5ppp/8/8/4N3/8/5PPP/4K3 w - - 0 1', 'e4'), /cloué/);
  assert.match(dis('r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', 'e1'), /roquer/);
  assert.match(dis('rnbqkbnr/1pp1pppp/p7/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3', 'e5'), /passant/i);
  assert.match(dis('6k1/P4ppp/8/8/8/8/5PPP/6K1 w - - 0 1', 'a7'), /Dernière case/);
  assert.match(dis('4r1k1/5ppp/8/8/8/8/3P1PPP/R2QKB2 w - - 0 1', 'a1'), /échec/);
  assert.match(dis('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'a1'), /bloquée/);
});
test('Echecs : « clouee » seulement quand c\'est vrai (parties au hasard)', () => {
  const ex = charge(); let clous = 0;
  for (let g = 0; g < 12; g++) { const c = new Chess(); for (let n = 0; n < 70 && !c.isGameOver(); n++) {
    const fen = c.fen(), w = c.turn(), all = c.moves({ verbose: true });
    for (const p of c.board().flat().filter(p => p && p.color === w)) {
      const mv = all.filter(m => m.from === p.square).map(m => m.to), e = ex(fen, p.square, mv);
      assert.ok(e && e.t && e.x && !/undefined/.test(e.t + e.x), fen + p.square);
      if (/cloué/.test(e.t)) { clous++; const d = new Chess(fen); d.remove(p.square); assert.ok(d.isCheck(), fen + p.square); }
    }
    c.move(all[Math.random() * all.length | 0]);
  } }
  assert.ok(clous > 0);
});
