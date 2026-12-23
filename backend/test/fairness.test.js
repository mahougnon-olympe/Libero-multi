// Equite des robots : ils ne doivent jamais favoriser un autre robot. Environ 10 s.
const test = require('node:test'), assert = require('node:assert');
const U = require('../undercover-bots'), W = require('../undercover-words'), uno = require('../game-uno'), ludo = require('../game-ludo');
test('Undercover : un humain innocent ne recoit pas plus de votes que les autres', () => {
  let hit = 0, n = 0;
  for (let g = 0; g < 6000; g++) { const p = W[g % W.length], ps = U.shuffle(U.BOTS).slice(0, 4).map((b, i) => ({ id: 'bot' + i, b, w: i === 0 ? p[1] : p[0] })), cl = { H: ['motlibre' + g] }, said = [];
    ps.forEach(x => { const c = U.clueFor('fr', x.w, said); said.push(c); cl[x.id] = [c]; });
    ps.forEach(x => { n++; if (U.chooseVote('fr', x.b, x.w, ['H', ...ps.filter(y => y !== x).map(y => y.id)], cl, {}) === 'H') hit++; }); }
  assert.ok(hit / n < 0.29, 'part des votes : ' + hit / n);
});
test('Uno : a niveau egal, l\'humain gagne autant que chaque robot', () => {
  let w = 0; const G = 3000;
  for (let g = 0; g < G; g++) { const s = uno.createState(['H', 'b1', 'b2', 'b3']); let k = 0;
    while (!s.winner && k++ < 1500) { const id = uno.current(s), a = uno.botAct(s, id); if (a.act === 'play') uno.play(s, id, a.cardId, a.color, !!a.uno, Math.random, a.target == null ? undefined : a.target); else uno[a.act === 'endchain' ? 'endChain' : a.act](s, id); }
    if (s.winner === 'H') w++; }
  assert.ok(Math.abs(w / G - 0.25) < 0.035, 'victoires : ' + w / G);
});
test('Ludo : chaque siege est pris autant de fois par les robots', () => {
  const taken = { R: 0, G: 0, Y: 0, B: 0 }, won = { R: 0, G: 0, Y: 0, B: 0 }, G = 500;
  for (let g = 0; g < G; g++) { let s = ludo.createState(['R', 'G', 'Y', 'B'], {}), k = 0, r; do { r = ludo.applyMove(s, ludo.botMove(s, 'hard')); s = r.state; (s.lastMove?.victims || []).forEach(v => taken[v.player]++); } while (r.status === 'playing' && k++ < 5000); won[r.winner]++; }
  const t = Object.values(taken), avg = t.reduce((a, b) => a + b, 0) / 4; t.forEach(x => assert.ok(Math.abs(x / avg - 1) < 0.12, JSON.stringify(taken)));
  Object.values(won).forEach(x => assert.ok(x / G > 0.17 && x / G < 0.33, JSON.stringify(won)));
});
