// Client du fil des robots : ask(game, state, diff, ctx) -> Promise(coup). Un seul worker, relance s'il tombe.
// S'il ne repond pas a temps, l'appelant joue un coup de secours (voir scheduleBotMove).
'use strict';
const path = require('path'), { Worker } = require('worker_threads');
let w = null, seq = 0; const wait = new Map();
function start() {
  const me = new Worker(path.join(__dirname, 'bots-worker.js'), { resourceLimits: { maxOldGenerationSizeMb: 96 } });
  w = me;
  me.on('message', ({ id, move, error }) => { const p = wait.get(id); if (!p) return; wait.delete(id); clearTimeout(p.t); error ? p.no(new Error(error)) : p.ok(move); });
  const dead = e => { if (w === me) w = null; for (const [id, p] of wait) if (p.w === me) { wait.delete(id); clearTimeout(p.t); p.no(e instanceof Error ? e : new Error('worker')); } };
  me.on('error', dead); me.on('exit', dead);
  me.unref(); // apres les ecouteurs : le fil n'empeche pas le serveur de s'arreter
}
function ask(game, state, diff, ctx, ms = 20000) {
  return new Promise((ok, no) => {
    try { if (!w) start(); } catch (e) { return no(e); }
    const id = ++seq, me = w, t = setTimeout(() => { wait.delete(id); no(new Error('timeout')); if (w === me) { w = null; me.terminate(); } }, ms);
    wait.set(id, { ok, no, t, w: me }); me.postMessage({ id, game, state, diff, ctx });
  });
}
module.exports = { ask };
