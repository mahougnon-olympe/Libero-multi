// Moteur de Puissance 4 : alpha-beta avec table de transposition et compteurs de lignes tenus a jour.
// Joue 'Y' (le robot). Utilise par les niveaux Moyen, Difficile et Extreme, dans bots-worker.js.
'use strict';
const R = 6, C = 7, ORDER = [3, 2, 4, 1, 5, 0, 6];
const LINES = [], AT = Array.from({ length: 42 }, () => []);
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [-1, 1]]) {
  const er = r + 3 * dr, ec = c + 3 * dc; if (er < 0 || er >= R || ec >= C) continue;
  const id = LINES.length, l = [0, 1, 2, 3].map(k => (r + k * dr) * C + c + k * dc); LINES.push(l); l.forEach(x => AT[x].push(id));
}
const W = [0, 1, 6, 28, 100000], cnt = [new Int8Array(LINES.length), new Int8Array(LINES.length)];
const h = new Int8Array(C); // nombre de pions par colonne
const Z = Array.from({ length: 84 }, () => (Math.random() * 2 ** 32) | 0), Z2 = Array.from({ length: 84 }, () => (Math.random() * 2 ** 32) | 0);
const TB = 18, TM = (1 << TB) - 1, tk = new Int32Array(1 << TB), tk2 = new Int32Array(1 << TB), ts = new Int32Array(1 << TB), td = new Int8Array(1 << TB), tf = new Int8Array(1 << TB), tm = new Int8Array(1 << TB);
let k1 = 0, k2 = 0, sc = 0, n = 0, nodes = 0, end = 0;
const STOP = new Error('stop');
const cell = c => (R - 1 - h[c]) * C + c;
function put(p, c) { const x = cell(c), A = AT[x], me = cnt[p], op = cnt[p ^ 1]; let win = false;
  for (let i = 0; i < A.length; i++) { const l = A[i]; const a = me[l]++, b = op[l]; if (!b) sc += (p ? -1 : 1) * (W[a + 1] - W[a]); else if (!a) sc += (p ? -1 : 1) * W[b]; if (a === 3) win = true; }
  h[c]++; n++; k1 ^= Z[p * 42 + x]; k2 ^= Z2[p * 42 + x]; return win; }
function del(p, c) { h[c]--; n--; const x = cell(c), A = AT[x], me = cnt[p], op = cnt[p ^ 1];
  for (let i = 0; i < A.length; i++) { const l = A[i]; const a = --me[l], b = op[l]; if (!b) sc -= (p ? -1 : 1) * (W[a + 1] - W[a]); else if (!a) sc -= (p ? -1 : 1) * W[b]; }
  k1 ^= Z[p * 42 + x]; k2 ^= Z2[p * 42 + x]; }
const wins = (p, c) => { const A = AT[cell(c)], me = cnt[p]; for (let i = 0; i < A.length; i++) if (me[A[i]] === 3) return true; return false; };
function search(p, d, a, b) {   // note du point de vue de p (0 = robot)
  if ((++nodes & 2047) === 0 && Date.now() > end) throw STOP;
  if (n === 42) return 0;
  for (let i = 0; i < 7; i++) { const c = ORDER[i]; if (h[c] < R && wins(p, c)) return 1000000 - n; }
  if (d <= 0) return (p ? -sc : sc);
  let only = -1; for (let i = 0; i < 7; i++) { const c = ORDER[i]; if (h[c] < R && wins(p ^ 1, c)) { if (only >= 0) return -1000000 + n + 1; only = c; } } // deux menaces : perdu
  const key = k1 ^ (p ? 0x5bd1e995 : 0), ix = key & TM; let tmv = -1;
  if (tk[ix] === key && tk2[ix] === k2) { tmv = tm[ix]; if (td[ix] >= d) { const s = ts[ix], f = tf[ix]; if (f === 0 || (f === 1 && s >= b) || (f === -1 && s <= a)) return s; } }
  let best = -Infinity, bm = -1; const a0 = a;
  for (let i = -1; i < 7; i++) { const c = i < 0 ? tmv : ORDER[i]; if (c < 0 || (i >= 0 && c === tmv) || h[c] >= R || (only >= 0 && c !== only)) continue;
    put(p, c); const s = -search(p ^ 1, d - 1, -b, -a); del(p, c);
    if (s > best) { best = s; bm = c; } if (s > a) a = s; if (a >= b) break; }
  tk[ix] = key; tk2[ix] = k2; ts[ix] = best; td[ix] = d; tf[ix] = best <= a0 ? -1 : best >= b ? 1 : 0; tm[ix] = bm;
  return best;
}
// board[r][c] = 'R' | 'Y' | null (ligne 0 en haut). Renvoie { col, score, depth }.
function best(board, o = {}) {
  cnt[0].fill(0); cnt[1].fill(0); h.fill(0); k1 = k2 = sc = n = 0; nodes = 0; tk.fill(0); td.fill(-1);
  for (let r = R - 1; r >= 0; r--) for (let c = 0; c < C; c++) { const v = board[r][c]; if (v) put(v === 'Y' ? 0 : 1, c); }
  const t0 = Date.now(); end = t0 + (o.ms || 1000);
  const cols = ORDER.filter(c => h[c] < R); if (!cols.length) return { col: -1, score: 0, depth: 0 };
  for (const c of cols) if (wins(0, c)) return { col: c, score: 1e6, depth: 0 };
  let res = cols.map(c => ({ c, s: 0 })), done = 0;
  const snap = () => [cnt[0].slice(), cnt[1].slice(), h.slice(), k1, k2, sc, n], back = s => { cnt[0].set(s[0]); cnt[1].set(s[1]); h.set(s[2]); [k1, k2, sc, n] = s.slice(3); };
  const base = snap();
  for (let d = 1; d <= Math.min(o.depth || 42, 42 - n); d++) {
    try { const next = []; for (const { c } of res) { put(0, c); next.push({ c, s: -search(1, d - 1, -Infinity, Infinity) }); del(0, c); } res = next.sort((a, b) => b.s - a.s); done = d; }
    catch (e) { if (e !== STOP) throw e; back(base); break; }
    if (Math.abs(res[0].s) > 900000 || Date.now() - t0 > (o.ms || 1000) * .55) break;
  }
  const top = res.filter(x => x.s >= res[0].s - (o.margin || 0));
  return { col: top[Math.floor(Math.random() * top.length)].c, score: res[0].s, depth: done, nodes };
}
module.exports = { best };
