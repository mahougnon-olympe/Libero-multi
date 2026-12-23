// Tests du moteur d'echecs : node --test backend/test
const test = require('node:test'), assert = require('node:assert');
const E = require('../chess-engine');
const { Chess } = require('chess.js');
test('perft : nombre de coups legaux exact (positions de reference)', () => {
  const P = [
    ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 4, 197281],
    ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
    ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 5, 674624],
    ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 4, 422333],
    ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379],
  ];
  for (const [f, d, n] of P) assert.strictEqual(E.perft(f, d), n, f);
});
test('trouve les mats', () => {
  const best = (f, ms = 400) => { const m = E.analyse(f, { ms }).moves[0]; return m.from + m.to; };
  assert.strictEqual(best('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'), 'a1a8');
  const c = new Chess('r2qkb1r/pp2nppp/3p4/2pNN1B1/2BnP3/3P4/PPP2PPP/R2bK2R w KQkq - 1 1'); // mat en 2 (Legal)
  assert.ok(E.analyse(c.fen(), { ms: 800 }).moves[0].score > E.MATE - 10);
});
test('joue toujours des coups legaux, meme interrompu', () => {
  for (let g = 0; g < 6; g++) { const c = new Chess(); const h = [];
    for (let i = 0; i < 60 && !c.isGameOver(); i++) { h.push(c.fen().split(' ').slice(0, 4).join(' ')); const m = E.analyse(c.fen(), { ms: 4, history: h }).moves[0]; assert.ok(c.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' })); } }
});
test('sait finir : roi et tour contre roi', () => {
  const c = new Chess('8/8/8/4k3/8/8/8/R3K3 w - - 0 1'), h = [];
  for (let i = 0; i < 90 && !c.isGameOver(); i++) { h.push(c.fen().split(' ').slice(0, 4).join(' ')); const m = E.analyse(c.fen(), { ms: 60, history: h }).moves[0]; c.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' }); }
  assert.ok(c.isCheckmate(), c.fen());
});
