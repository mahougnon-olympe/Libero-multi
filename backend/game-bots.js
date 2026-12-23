const { Chess } = require('chess.js');

// ══════════════════════════════════════════════════════════════════
//  TIC TAC TOE : minimax parfait (arbre petit, solution exacte)
// ══════════════════════════════════════════════════════════════════
const TTT_LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

function tttWinner(board) {
  for (const [a,b,c] of TTT_LINES)
    if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a];
  return null;
}

function tttMinimax(board, isMaximizing) {
  const w = tttWinner(board);
  if (w === 'Y') return 10;
  if (w === 'R') return -10;
  const empties = board.reduce((a, v, i) => v === null ? [...a, i] : a, []);
  if (!empties.length) return 0;

  let best = isMaximizing ? -Infinity : Infinity;
  for (const i of empties) {
    board[i] = isMaximizing ? 'Y' : 'R';
    const s = tttMinimax(board, !isMaximizing);
    board[i] = null;
    best = isMaximizing ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}

function tttRandomMove(board) {
  const empties = board.reduce((a, v, i) => v === null ? [...a, i] : a, []);
  return empties.length ? empties[Math.floor(Math.random() * empties.length)] : -1;
}

// ── Robot qui apprend les joueurs ──────────────────────────────────────────
// 1) Il ne joue que des coups « parfaits » (minimax exact) : il ne perd jamais.
// 2) Parmi eux, il choisit celui qui donne le plus de chances de GAGNER contre
//    ce joueur-la, en predisant ses reponses : ce que CE joueur a deja joue dans
//    la meme position, ce que jouent les joueurs en general, et des reflexes
//    humains par defaut (finir une ligne, bloquer, aimer le centre).
// Les positions sont rangees a une symetrie pres (8 rotations / miroirs).
const TTT_SYMS = [
  [0,1,2,3,4,5,6,7,8], [6,3,0,7,4,1,8,5,2], [8,7,6,5,4,3,2,1,0], [2,5,8,1,4,7,0,3,6],
  [2,1,0,5,4,3,8,7,6], [6,7,8,3,4,5,0,1,2], [0,3,6,1,4,7,2,5,8], [8,5,2,7,4,1,6,3,0],
];
// Cle canonique d'une position du point de vue du joueur qui doit jouer.
function tttCanon(board, mover) {
  let best = null, bt = 0;
  for (let t = 0; t < 8; t++) {
    let k = '';
    for (let i = 0; i < 9; i++) { const v = board[TTT_SYMS[t][i]]; k += v === null ? '.' : (v === mover ? 'x' : 'o'); }
    if (best === null || k < best) { best = k; bt = t; }
  }
  return { key: best, t: bt }; // case canonique i <-> case reelle TTT_SYMS[t][i]
}
// Enregistre un coup joue par un humain dans un modele { cle: [9 compteurs] }.
function tttLearn(model, board, mover, cell, maxKeys = 4000) {
  if (!model || cell < 0 || cell > 8) return;
  const { key, t } = tttCanon(board, mover);
  const ci = TTT_SYMS[t].indexOf(cell);
  if (!model[key]) {
    if (Object.keys(model).length >= maxKeys) return;
    model[key] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  }
  model[key][ci]++;
}
function tttEmpties(b) { const e = []; for (let i = 0; i < 9; i++) if (b[i] === null) e.push(i); return e; }
const tttOther = p => (p === 'Y' ? 'R' : 'Y');
function tttWinsNow(b, p, i) { b[i] = p; const w = tttWinner(b) === p; b[i] = null; return w; }

// Prediction : probabilite de chaque case pour l'humain `mover`.
function tttPredict(board, mover, models) {
  const emp = tttEmpties(board);
  const prior = {}; let ptot = 0;
  for (const i of emp) {
    let w = i === 4 ? 2 : ([0, 2, 6, 8].includes(i) ? 1.5 : 1);
    if (tttWinsNow(board, mover, i)) w += 20;            // finir sa ligne
    else if (tttWinsNow(board, tttOther(mover), i)) w += 12; // bloquer
    prior[i] = w; ptot += w;
  }
  const { key, t } = tttCanon(board, mover);
  const seen = {}; let stot = 0;
  for (const [m, weight] of models) {
    const c = m && m[key]; if (!c) continue;
    for (let ci = 0; ci < 9; ci++) if (c[ci]) { const real = TTT_SYMS[t][ci]; if (board[real] === null) { seen[real] = (seen[real] || 0) + c[ci] * weight; stot += c[ci] * weight; } }
  }
  const PRIOR = 4; // poids des reflexes par defaut face aux donnees apprises
  const out = {}; const tot = stot + PRIOR;
  for (const i of emp) out[i] = ((seen[i] || 0) + PRIOR * prior[i] / ptot) / tot;
  return out;
}

// Valeur exacte (minimax) memoisee : +1 le robot gagne, 0 nul, -1 il perd.
const _mmMemo = new Map();
function tttExact(b, toMove) {
  const k = b.map(v => v || '.').join('') + toMove;
  if (_mmMemo.has(k)) return _mmMemo.get(k);
  const w = tttWinner(b);
  let v;
  if (w) v = w === 'Y' ? 1 : -1;
  else {
    const emp = tttEmpties(b);
    if (!emp.length) v = 0;
    else {
      v = toMove === 'Y' ? -2 : 2;
      for (const i of emp) { b[i] = toMove; const s = tttExact(b, tttOther(toMove)); b[i] = null; v = toMove === 'Y' ? Math.max(v, s) : Math.min(v, s); }
    }
  }
  _mmMemo.set(k, v); return v;
}
// Esperance de gain : le robot joue parfaitement, l'humain selon la prediction.
// Gagner tot vaut un peu plus que gagner tard.
function tttExpect(b, toMove, models, depth, memo) {
  const k = b.map(v => v || '.').join('') + toMove;
  if (memo.has(k)) return memo.get(k);
  const w = tttWinner(b);
  let v;
  if (w) v = w === 'Y' ? 1 + (9 - depth) * 0.02 : -1;
  else {
    const emp = tttEmpties(b);
    if (!emp.length) v = 0;
    else if (toMove === 'Y') {
      const best = tttExact(b, 'Y');
      v = -Infinity;
      for (const i of emp) { b[i] = 'Y'; if (tttExact(b, 'R') === best) v = Math.max(v, tttExpect(b, 'R', models, depth + 1, memo)); b[i] = null; }
    } else {
      const pr = tttPredict(b, 'R', models); v = 0;
      for (const i of emp) { b[i] = 'R'; v += pr[i] * tttExpect(b, 'Y', models, depth + 1, memo); b[i] = null; }
    }
  }
  memo.set(k, v); return v;
}

function botMoveTTT(board, difficulty = 'hard', ctx = {}) {
  if (difficulty === 'easy') return tttRandomMove(board);
  if (difficulty === 'medium' && Math.random() < 0.35) return tttRandomMove(board);
  const b = [...board];
  const emp = tttEmpties(b);
  if (!emp.length) return -1;
  // Modeles : ce joueur (poids fort) puis tous les joueurs.
  const models = [[ctx.player, 3], [ctx.global, 1]];
  const best = tttExact(b, 'Y');
  const memo = new Map();
  const scored = [];
  for (const i of emp) {
    b[i] = 'Y';
    if (tttExact(b, 'R') === best) scored.push({ i, s: tttExpect(b, 'R', models, 1, memo) });
    b[i] = null;
  }
  const top = Math.max(...scored.map(x => x.s));
  // Variete : on tire au sort parmi les coups (presque) aussi bons.
  const good = scored.filter(x => x.s >= top - 0.015);
  return good[Math.floor(Math.random() * good.length)].i;
}

// ══════════════════════════════════════════════════════════════════
//  PUISSANCE 4 (moteur dans c4-engine.js)
// ══════════════════════════════════════════════════════════════════
const c4 = require('./c4-engine');
// Facile : au hasard, mais il ne rate pas une victoire evidente une fois sur deux. Moyen : 3 coups d'avance.
// Difficile : 8 coups d'avance. Extreme : tout ce qu'il peut calculer en 2 secondes (15 a 25 coups, puis la partie entiere).
function botMoveConnect4(board, difficulty = 'hard') {
  const cols = [0, 1, 2, 3, 4, 5, 6].filter(c => board[0][c] === null);
  if (!cols.length) return -1;
  if (difficulty === 'easy') return cols[Math.floor(Math.random() * cols.length)];
  const o = difficulty === 'medium' ? { depth: 3, ms: 200, margin: 3 } : difficulty === 'extreme' ? { ms: 2000 } : { depth: 8, ms: 900, margin: 1 };
  return c4.best(board, o).col;
}

// ══════════════════════════════════════════════════════════════════
//  ECHECS (moteur dans chess-engine.js)
// ══════════════════════════════════════════════════════════════════
const engine = require('./chess-engine');
// Cle d'une position (sans les compteurs de coups) pour le livre et les modeles.
function chessKey(fenOrChess) {
  const f = typeof fenOrChess === 'string' ? fenOrChess : fenOrChess.fen();
  return f.split(' ').slice(0, 4).join(' ');
}
const rnd = a => a[Math.floor(Math.random() * a.length)];
// `minNodes` garantit une vraie reflexion meme quand le serveur est lent ; `maxMs` empeche l'attente de s'eterniser.
const CHESS_LVL = {
  medium:  { ms: 150,  maxMs: 600,  depth: 3, margin: 45 },
  hard:    { ms: 900,  maxMs: 2500, minNodes: 80000, margin: 12 },
  extreme: { ms: 2500, maxMs: 6500, minNodes: 500000, margin: 0 },
};
// Joue le coup du robot. ctx = { book, player, history, ms } (facultatif) :
//  - book    : livre d'ouvertures commun { cle: { coup: [parties, points] } }, rempli au fil des parties ;
//  - player  : modele du joueur en face { cle: { coup: nombre } } (ses habitudes) ;
//  - history : positions deja vues dans la partie (repetitions) ; ms : temps maximum (pendule).
function botMoveChess(fen, difficulty = 'hard', ctx = {}) {
  let chess;
  try { chess = new Chess(fen); } catch { return null; }
  const moves = chess.moves({ verbose: true });
  if (!moves.length) return null;
  const pick = m => ({ from: m.from, to: m.to, promotion: m.promotion || 'q' });
  if (difficulty === 'easy') {
    const caps = moves.filter(m => m.captured);
    return pick(caps.length && Math.random() < 0.4 ? rnd(caps) : rnd(moves));
  }
  const L = { ...(CHESS_LVL[difficulty] || CHESS_LVL.hard) };
  const opening = chess.moveNumber() <= 8;
  if (opening && difficulty !== 'medium') L.margin = difficulty === 'extreme' ? 8 : 20;   // un peu de variete au debut
  if (ctx.ms > 0) { L.ms = Math.min(L.ms, ctx.ms); L.maxMs = Math.min(L.maxMs, ctx.ms * 1.6); }
  const list = engine.analyse(fen, { ...L, history: ctx.history }).moves;
  if (!list.length) return pick(rnd(moves));
  const best = list[0].score, mate = Math.abs(best) > engine.MATE - 200;
  if (mate) return pick(list[0]);
  let cands = list.filter(x => x.score >= best - L.margin);
  if (difficulty !== 'hard') return pick(rnd(cands));

  // Livre d'ouvertures appris : un coup sur qui a souvent mene a la victoire passe devant.
  const bk = opening && ctx.book && ctx.book[chessKey(fen)];
  if (bk) {
    const good = cands.map(x => { const st = bk[x.from + x.to + (x.promotion || '')]; return { x, r: st && st[0] >= 2 ? (st[1] + 0.5) / (st[0] + 1) : 0 }; }).filter(y => y.r >= 0.55).sort((a, b) => b.r - a.r);
    if (good.length) cands = good.slice(0, 3).map(y => y.x);
  }
  // Habitudes du joueur : si sa reponse habituelle a un coup est une erreur, on la provoque.
  if (ctx.player && cands.length > 1) {
    const rated = cands.slice(0, 5).map(x => {
      let e = x.score;
      try {
        const c = new Chess(fen); c.move(pick(x)); const hab = ctx.player[chessKey(c)];
        if (hab) { const tot = Object.values(hab).reduce((a, b) => a + b, 0), [uci, n] = Object.entries(hab).sort((a, b) => b[1] - a[1])[0];
          c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
          const r = engine.analyse(c.fen(), { ms: 40, maxMs: 80 }).moves[0], p = Math.min(0.85, n / (tot + 1)); if (r) e = p * r.score + (1 - p) * x.score; }
      } catch {}
      return { x, e };
    });
    const top = Math.max(...rated.map(y => y.e)); cands = rated.filter(y => y.e >= top - 5).map(y => y.x);
  }
  return pick(rnd(cands));
}

// ── Apprentissage aux echecs ──
// Livre commun : apres chaque partie, chaque coup des 12 premiers coups recoit le
// resultat du point de vue de celui qui l'a joue (1 gagne, 0,5 nul, 0 perdu).
function chessBookUpdate(book, log, result, maxKeys = 30000) {
  if (!book || !Array.isArray(log)) return;
  for (const e of log) {
    if (e.n > 12) continue;
    if (!book[e.key]) { if (Object.keys(book).length >= maxKeys) continue; book[e.key] = {}; }
    const st = book[e.key][e.uci] || (book[e.key][e.uci] = [0, 0]);
    st[0]++;
    st[1] += result === 'draw' ? 0.5 : (result === e.color ? 1 : 0);
  }
}
// Modele du joueur : on compte ses coups dans chaque position.
function chessLearnPlayer(model, key, uci, maxKeys = 600) {
  if (!model) return;
  if (!model[key]) { if (Object.keys(model).length >= maxKeys) return; model[key] = {}; }
  model[key][uci] = (model[key][uci] || 0) + 1;
}

module.exports = { botMoveTTT, tttLearn, botMoveConnect4, botMoveChess, chessKey, chessBookUpdate, chessLearnPlayer };
