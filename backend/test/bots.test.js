const test = require('node:test'), assert = require('node:assert');
const bots = require('../game-bots'), ck = require('../game-checkers'), pool = require('../bots-pool');
const E = () => Array.from({ length: 6 }, () => Array(7).fill(null));
const drop = (b, c, p) => { for (let r = 5; r >= 0; r--) if (!b[r][c]) { b[r][c] = p; return r; } return -1; };
test('Puissance 4 : gagne et bloque quand il faut', () => {
  for (const d of ['medium', 'hard', 'extreme']) { let b = E(); [0, 1, 2].forEach(c => drop(b, c, 'Y')); assert.strictEqual(bots.botMoveConnect4(b, d), 3); b = E(); [0, 1, 2].forEach(c => drop(b, c, 'R')); drop(b, 0, 'Y'); assert.strictEqual(bots.botMoveConnect4(b, d), 3); }
});
const play = (variant, hi, lo, side) => { let st = ck.createState(variant), n = 0; while (n++ < 260) { const m = ck.botMove(st, st.currentPlayer === side ? hi : lo); if (!m) return st.currentPlayer === side ? -1 : 1; const r = ck.applyMove(st, m); assert.ok(r, 'coup illegal'); st = r; if (r.status === 'won') return r.winner === side ? 1 : -1; } return 0; };
test('Dames : Difficile bat Moyen (anglaises)', () => { let s = 0; for (const c of ['R', 'Y']) s += play('en', 'hard', 'medium', c); assert.ok(s >= 1, 's=' + s); });
test('le fil des robots repond pour chaque jeu, sans bloquer le serveur', async () => {
  let ticks = 0; const t = setInterval(() => ticks++, 20);
  const m = await pool.ask('chess', { fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', hist: [] }, 'hard'); clearInterval(t);
  assert.ok(m.from && m.to); assert.ok(ticks > 10, 'ticks=' + ticks);
  assert.ok((await pool.ask('checkers', ck.createState('intl'), 'medium')).from >= 0);
  assert.ok((await pool.ask('connect4', { board: E() }, 'hard')) >= 0);
  await assert.rejects(pool.ask('chess', null, 'hard'));
});
