// Les robots reflechissent ici, dans un fil a part : une partie d'echecs contre le robot ne ralentit plus les autres joueurs.
'use strict';
const { parentPort } = require('worker_threads');
const bots = require('./game-bots'), checkers = require('./game-checkers');
parentPort.on('message', ({ id, game, state, diff, ctx }) => {
  let move = null, error = null;
  try {
    if (game === 'chess') move = bots.botMoveChess(state.fen, diff, { ...(ctx || {}), history: state.hist });
    else if (game === 'connect4') move = bots.botMoveConnect4(state.board, diff);
    else if (game === 'checkers') move = checkers.botMove(state, diff);
  } catch (e) { error = String((e && e.message) || e); }
  parentPort.postMessage({ id, move, error });
});
