// Moteur d'echecs maison (aucune dependance), utilise par les robots Moyen, Difficile et Extreme.
// Plateau 0x88, coups faits et defaits sur place, evaluation « PeSTO » (tables milieu et fin de partie),
// recherche : approfondissement progressif, alpha-beta PVS, table de transposition, coup nul, reductions, prises jusqu'au calme.
// Tourne dans un worker (bots-worker.js) pour ne jamais bloquer les autres joueurs. Tests : backend/test/chess-engine.test.js.
'use strict';

const WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6; // noirs = + 8
const CH = { P: 1, N: 2, B: 3, R: 4, Q: 5, K: 6, p: 9, n: 10, b: 11, r: 12, q: 13, k: 14 };
const TYPE_CH = ['', 'p', 'n', 'b', 'r', 'q', 'k'];

const MG_V = [0, 82, 337, 365, 477, 1025, 0], EG_V = [0, 94, 281, 297, 512, 936, 0];
const PHASE = [0, 0, 1, 1, 2, 4, 0];
const SEE_V = [0, 100, 320, 330, 500, 950, 20000];
// Tables vues des Blancs, case 0 = a8.
const T_MG = [null,
  [0,0,0,0,0,0,0,0, 98,134,61,95,68,126,34,-11, -6,7,26,31,65,56,25,-20, -14,13,6,21,23,12,17,-23, -27,-2,-5,12,17,6,10,-25, -26,-4,-4,-10,3,3,33,-12, -35,-1,-20,-23,-15,24,38,-22, 0,0,0,0,0,0,0,0],
  [-167,-89,-34,-49,61,-97,-15,-107, -73,-41,72,36,23,62,7,-17, -47,60,37,65,84,129,73,44, -9,17,19,53,37,69,18,22, -13,4,16,13,28,19,21,-8, -23,-9,12,10,19,17,25,-16, -29,-53,-12,-3,-1,18,-14,-19, -105,-21,-58,-33,-17,-28,-19,-23],
  [-29,4,-82,-37,-25,-42,7,-8, -26,16,-18,-13,30,59,18,-47, -16,37,43,40,35,50,37,-2, -4,5,19,50,37,37,7,-2, -6,13,13,26,34,12,10,4, 0,15,15,15,14,27,18,10, 4,15,16,0,7,21,33,1, -33,-3,-14,-21,-13,-12,-39,-21],
  [32,42,32,51,63,9,31,43, 27,32,58,62,80,67,26,44, -5,19,26,36,17,45,61,16, -24,-11,7,26,24,35,-8,-20, -36,-26,-12,-1,9,-7,6,-23, -45,-25,-16,-17,3,0,-5,-33, -44,-16,-20,-9,-1,11,-6,-71, -19,-13,1,17,16,7,-37,-26],
  [-28,0,29,12,59,44,43,45, -24,-39,-5,1,-16,57,28,54, -13,-17,7,8,29,56,47,57, -27,-27,-16,-16,-1,17,-2,1, -9,-26,-9,-10,-2,-4,3,-3, -14,2,-11,-2,-5,2,14,5, -35,-8,11,2,8,15,-3,1, -1,-18,-9,10,-15,-25,-31,-50],
  [-65,23,16,-15,-56,-34,2,13, 29,-1,-20,-7,-8,-4,-38,-29, -9,24,2,-16,-20,6,22,-22, -17,-20,-12,-27,-30,-25,-14,-36, -49,-1,-27,-39,-46,-44,-33,-51, -14,-14,-22,-46,-44,-30,-15,-27, 1,7,-8,-64,-43,-16,9,8, -15,36,12,-54,8,-28,24,14]];
const T_EG = [null,
  [0,0,0,0,0,0,0,0, 178,173,158,134,147,132,165,187, 94,100,85,67,56,53,82,84, 32,24,13,5,-2,4,17,17, 13,9,-3,-7,-7,-8,3,-1, 4,7,-6,1,0,-5,-1,-8, 13,8,8,10,13,0,2,-7, 0,0,0,0,0,0,0,0],
  [-58,-38,-13,-28,-31,-27,-63,-99, -25,-8,-25,-2,-9,-25,-24,-52, -24,-20,10,9,-1,-9,-19,-41, -17,3,22,22,22,11,8,-18, -18,-6,16,25,16,17,4,-18, -23,-3,-1,15,10,-3,-20,-22, -42,-20,-10,-5,-2,-20,-23,-44, -29,-51,-23,-15,-22,-18,-50,-64],
  [-14,-21,-11,-8,-7,-9,-17,-24, -8,-4,7,-12,-3,-13,-4,-14, 2,-8,0,-1,-2,6,0,4, -3,9,12,9,14,10,3,2, -6,3,13,19,7,10,-3,-9, -12,-3,8,10,13,3,-7,-15, -14,-18,-7,-1,4,-9,-15,-27, -23,-9,-23,-5,-9,-16,-5,-17],
  [13,10,18,15,12,12,8,5, 11,13,13,11,-3,3,8,3, 7,7,7,5,4,-3,-5,-3, 4,3,13,1,2,1,-1,2, 3,5,8,4,-5,-6,-8,-11, -4,0,-5,-1,-7,-12,-8,-16, -6,-6,0,2,-9,-9,-11,-3, -9,2,3,-1,-5,-13,4,-20],
  [-9,22,22,27,27,19,10,20, -17,20,32,41,58,25,30,0, -20,6,9,49,47,35,19,9, 3,22,24,45,57,40,57,36, -18,28,19,47,31,34,39,23, -16,-27,15,6,9,17,10,5, -22,-23,-30,-16,-16,-23,-36,-32, -33,-28,-22,-43,-5,-32,-20,-41],
  [-74,-35,-18,-18,-11,15,4,-17, -12,17,14,17,17,38,23,11, 10,17,23,15,20,45,44,13, -8,22,24,27,26,33,26,3, -18,-4,21,24,27,23,9,-11, -19,-3,11,21,23,16,7,-9, -27,-11,4,13,14,4,-5,-17, -53,-34,-21,-11,-28,-14,-24,-43]];

// Tables a plat : [piece * 128 + case 0x88], score signe du point de vue des Blancs.
const PM = new Int16Array(16 * 128), PE = new Int16Array(16 * 128);
for (let t = 1; t <= 6; t++) for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
  const sq = r * 16 + f, w = r * 8 + f, b = (7 - r) * 8 + f;
  PM[t * 128 + sq] = MG_V[t] + T_MG[t][w]; PE[t * 128 + sq] = EG_V[t] + T_EG[t][w];
  PM[(t + 8) * 128 + sq] = -(MG_V[t] + T_MG[t][b]); PE[(t + 8) * 128 + sq] = -(EG_V[t] + T_EG[t][b]);
}
// Zobrist (deux mots de 32 bits), graine fixe.
let _s = 0x9E3779B9;
const rnd32 = () => { _s ^= _s << 13; _s ^= _s >>> 17; _s ^= _s << 5; return _s | 0; };
const Z1 = new Int32Array(16 * 128), Z2 = new Int32Array(16 * 128), ZC1 = new Int32Array(16), ZC2 = new Int32Array(16), ZE1 = new Int32Array(128), ZE2 = new Int32Array(128);
[Z1, Z2, ZC1, ZC2, ZE1, ZE2].forEach(a => { for (let i = 0; i < a.length; i++) a[i] = rnd32(); });
const ZS1 = rnd32(), ZS2 = rnd32();

const N_D = [-33, -31, -18, -14, 14, 18, 31, 33], K_D = [-17, -16, -15, -1, 1, 15, 16, 17], B_D = [-17, -15, 15, 17], R_D = [-16, -1, 1, 16];
const A8 = 0, E8 = 4, H8 = 7, A1 = 112, E1 = 116, H1 = 119;
const CASTLE_MASK = new Uint8Array(128).fill(15);
CASTLE_MASK[E1] = 12; CASTLE_MASK[H1] = 14; CASTLE_MASK[A1] = 13; CASTLE_MASK[E8] = 3; CASTLE_MASK[H8] = 11; CASTLE_MASK[A8] = 7;
const F_EP = 1, F_CASTLE = 2, F_DOUBLE = 4;
const mv = (from, to, cap, promo, flag) => from | (to << 7) | (cap << 14) | (promo << 18) | (flag << 21);
const FROM = m => m & 127, TO = m => (m >> 7) & 127, CAP = m => (m >> 14) & 15, PROMO = m => (m >> 18) & 7, FLAG = m => (m >> 21) & 7;
const sqName = s => 'abcdefgh'[s & 7] + (8 - (s >> 4));
const sqOf = n => (8 - +n[1]) * 16 + 'abcdefgh'.indexOf(n[0]);

const MATE = 30000, INF = 32000;
const TT_BITS = 19, TT_SIZE = 1 << TT_BITS, TT_MASK = TT_SIZE - 1;   // ~8 Mo au total : tient sur un petit serveur
const ttK1 = new Int32Array(TT_SIZE), ttK2 = new Int32Array(TT_SIZE), ttM = new Int32Array(TT_SIZE), ttS = new Int16Array(TT_SIZE), ttD = new Int8Array(TT_SIZE), ttF = new Uint8Array(TT_SIZE);

const B = new Uint8Array(128);
let side = 0, castle = 0, ep = -1, half = 0, h1 = 0, h2 = 0, mg = 0, eg = 0, phase = 0, moveNo = 1;
const kingSq = [0, 0];
const HN = 1024, uCap = new Int32Array(HN), uCastle = new Uint8Array(HN), uEp = new Int16Array(HN), uHalf = new Uint16Array(HN), uH1 = new Int32Array(HN), uH2 = new Int32Array(HN), uMg = new Int32Array(HN), uEg = new Int32Array(HN), uPh = new Int16Array(HN);
let hp = 0;

function put(sq, p) { B[sq] = p; const i = p * 128 + sq; h1 ^= Z1[i]; h2 ^= Z2[i]; mg += PM[i]; eg += PE[i]; phase += PHASE[p & 7]; if ((p & 7) === 6) kingSq[p >> 3] = sq; }
function rem(sq) { const p = B[sq], i = p * 128 + sq; B[sq] = 0; h1 ^= Z1[i]; h2 ^= Z2[i]; mg -= PM[i]; eg -= PE[i]; phase -= PHASE[p & 7]; }

function setFen(fen) {
  const [bd, sd, cs, e, hf, fm] = String(fen).split(' ');
  B.fill(0); h1 = h2 = mg = eg = phase = 0; hp = 0;
  let r = 0, f = 0;
  for (const c of bd) { if (c === '/') { r++; f = 0; } else if (c >= '1' && c <= '8') f += +c; else { put(r * 16 + f, CH[c]); f++; } }
  side = sd === 'b' ? 1 : 0; if (side) { h1 ^= ZS1; h2 ^= ZS2; }
  castle = 0; for (const c of cs || '') castle |= { K: 1, Q: 2, k: 4, q: 8 }[c] || 0;
  h1 ^= ZC1[castle]; h2 ^= ZC2[castle];
  ep = e && e !== '-' ? sqOf(e) : -1; if (ep >= 0 && !epUseful(ep)) ep = -1;
  if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; }
  half = +hf || 0; moveNo = +fm || 1;
}
// La case de prise en passant ne compte que si un pion peut vraiment s'y rendre (sinon les repetitions seraient mal comptees).
function epUseful(sq) { const p = side ? 9 : 1, d = side ? -16 : 16; return (!((sq + d - 1) & 0x88) && B[sq + d - 1] === p) || (!((sq + d + 1) & 0x88) && B[sq + d + 1] === p); }

function attacked(sq, by) {   // `by` : 0 = Blancs, 1 = Noirs
  const o = by << 3, pd = by ? -16 : 16;
  let t = sq + pd - 1; if (!(t & 0x88) && B[t] === o + WP) return true;
  t = sq + pd + 1; if (!(t & 0x88) && B[t] === o + WP) return true;
  for (let i = 0; i < 8; i++) { t = sq + N_D[i]; if (!(t & 0x88) && B[t] === o + WN) return true; t = sq + K_D[i]; if (!(t & 0x88) && B[t] === o + WK) return true; }
  for (let i = 0; i < 4; i++) { const d = B_D[i]; t = sq + d; while (!(t & 0x88)) { const p = B[t]; if (p) { if (p === o + WB || p === o + WQ) return true; break; } t += d; } }
  for (let i = 0; i < 4; i++) { const d = R_D[i]; t = sq + d; while (!(t & 0x88)) { const p = B[t]; if (p) { if (p === o + WR || p === o + WQ) return true; break; } t += d; } }
  return false;
}
const inCheck = () => attacked(kingSq[side], side ^ 1);

function gen(out, capsOnly) {
  let n = 0; const me = side << 3, opp = me ^ 8;
  const pawnTo = (from, to, cap, flag) => { const r = to >> 4; if (r === 0 || r === 7) { out[n++] = mv(from, to, cap, 5, 0); if (!capsOnly) { out[n++] = mv(from, to, cap, 2, 0); out[n++] = mv(from, to, cap, 4, 0); out[n++] = mv(from, to, cap, 3, 0); } } else out[n++] = mv(from, to, cap, 0, flag); };
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = B[sq]; if (!p || (p & 8) !== me) continue;
    const t = p & 7;
    if (t === 1) {
      const d = side ? 16 : -16, to = sq + d;
      if (!B[to] && !(to & 0x88)) {
        const r = to >> 4;
        if (!capsOnly || r === 0 || r === 7) pawnTo(sq, to, 0, 0);
        if (!capsOnly && (sq >> 4) === (side ? 1 : 6) && !B[to + d]) out[n++] = mv(sq, to + d, 0, 0, F_DOUBLE);
      }
      for (let k = -1; k <= 1; k += 2) { const c = to + k; if (c & 0x88) continue; const q = B[c]; if (q && (q & 8) === opp) pawnTo(sq, c, q, 0); else if (c === ep) out[n++] = mv(sq, c, opp + 1, 0, F_EP); }
    } else if (t === 2 || t === 6) {
      const D = t === 2 ? N_D : K_D;
      for (let i = 0; i < 8; i++) { const to = sq + D[i]; if (to & 0x88) continue; const q = B[to]; if (!q) { if (!capsOnly) out[n++] = mv(sq, to, 0, 0, 0); } else if ((q & 8) === opp) out[n++] = mv(sq, to, q, 0, 0); }
      if (t === 6 && !capsOnly) {
        const ks = side ? 4 : 1, qs = side ? 8 : 2, home = side ? E8 : E1;
        if (sq === home && (castle & (ks | qs)) && !attacked(home, side ^ 1)) {
          if ((castle & ks) && !B[home + 1] && !B[home + 2] && !attacked(home + 1, side ^ 1)) out[n++] = mv(home, home + 2, 0, 0, F_CASTLE);
          if ((castle & qs) && !B[home - 1] && !B[home - 2] && !B[home - 3] && !attacked(home - 1, side ^ 1)) out[n++] = mv(home, home - 2, 0, 0, F_CASTLE);
        }
      }
    } else {
      const a = t !== 4 ? B_D : null, b = t !== 3 ? R_D : null;
      for (let s = 0; s < 2; s++) { const D = s ? b : a; if (!D) continue; for (let i = 0; i < 4; i++) { const d = D[i]; let to = sq + d; while (!(to & 0x88)) { const q = B[to]; if (!q) { if (!capsOnly) out[n++] = mv(sq, to, 0, 0, 0); } else { if ((q & 8) === opp) out[n++] = mv(sq, to, q, 0, 0); break; } to += d; } } }
    }
  }
  return n;
}
// Joue un coup ; renvoie false (et l'annule) s'il laisse son roi en prise.
function make(m) {
  uCastle[hp] = castle; uEp[hp] = ep; uHalf[hp] = half; uH1[hp] = h1; uH2[hp] = h2; uMg[hp] = mg; uEg[hp] = eg; uPh[hp] = phase; hp++;
  const from = FROM(m), to = TO(m), fl = FLAG(m), pr = PROMO(m), p = B[from];
  if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; ep = -1; }
  half++; if ((p & 7) === 1 || CAP(m)) half = 0;
  if (fl === F_EP) rem(to + (side ? -16 : 16)); else if (B[to]) rem(to);
  rem(from); put(to, pr ? (side << 3) + pr : p);
  if (fl === F_CASTLE) { if (to > from) { const rk = B[from + 3]; rem(from + 3); put(from + 1, rk); } else { const rk = B[from - 4]; rem(from - 4); put(from - 1, rk); } }
  const nc = castle & CASTLE_MASK[from] & CASTLE_MASK[to];
  if (nc !== castle) { h1 ^= ZC1[castle] ^ ZC1[nc]; h2 ^= ZC2[castle] ^ ZC2[nc]; castle = nc; }
  side ^= 1; h1 ^= ZS1; h2 ^= ZS2;
  if (fl === F_DOUBLE) { const e = (from + to) >> 1; if (epUseful(e)) { ep = e; h1 ^= ZE1[e]; h2 ^= ZE2[e]; } }
  if (attacked(kingSq[side ^ 1], side)) { unmake(m); return false; }
  return true;
}
function unmake(m) {
  side ^= 1; const from = FROM(m), to = TO(m), fl = FLAG(m), p = PROMO(m) ? (side << 3) + 1 : B[to];
  B[to] = 0; B[from] = p; if ((p & 7) === 6) kingSq[side] = from;
  if (fl === F_EP) B[to + (side ? -16 : 16)] = (side ^ 1) * 8 + 1; else if (CAP(m)) B[to] = CAP(m);
  if (fl === F_CASTLE) { if (to > from) { B[from + 3] = B[from + 1]; B[from + 1] = 0; } else { B[from - 4] = B[from - 1]; B[from - 1] = 0; } }
  hp--; castle = uCastle[hp]; ep = uEp[hp]; half = uHalf[hp]; h1 = uH1[hp]; h2 = uH2[hp]; mg = uMg[hp]; eg = uEg[hp]; phase = uPh[hp];
}
function makeNull() { uCastle[hp] = castle; uEp[hp] = ep; uHalf[hp] = half; uH1[hp] = h1; uH2[hp] = h2; uMg[hp] = mg; uEg[hp] = eg; uPh[hp] = phase; hp++; if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; ep = -1; } half = 0; side ^= 1; h1 ^= ZS1; h2 ^= ZS2; }
function unmakeNull() { side ^= 1; hp--; castle = uCastle[hp]; ep = uEp[hp]; half = uHalf[hp]; h1 = uH1[hp]; h2 = uH2[hp]; }

// ── Evaluation (point de vue du camp au trait) ──
const PASS_MG = [0, 5, 5, 12, 25, 45, 80, 0], PASS_EG = [0, 10, 18, 35, 65, 110, 170, 0];
const wF = new Int8Array(10), bF = new Int8Array(10), wBack = new Int8Array(10), bBack = new Int8Array(10); // colonnes decalees de 1
function evaluate() {
  let m = mg, e = eg, wb = 0, bb = 0;
  wF.fill(0); bF.fill(0); wBack.fill(0); bBack.fill(9);  // rang (0 = 8e rangee) du pion le plus recule de chaque camp
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = B[sq]; if (!p) continue; const f = (sq & 7) + 1, r = sq >> 4;
    if (p === 1) { wF[f]++; if (r > wBack[f]) wBack[f] = r; } else if (p === 9) { bF[f]++; if (r < bBack[f]) bBack[f] = r; }
  }
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = B[sq]; if (!p) continue; const f = (sq & 7) + 1, r = sq >> 4;
    switch (p) {
      case 1: {
        if (!wF[f - 1] && !wF[f + 1]) { m -= 12; e -= 14; }
        if (bBack[f - 1] >= r && bBack[f] >= r && bBack[f + 1] >= r) { const k = 7 - r; m += PASS_MG[k]; e += PASS_EG[k]; } break; }
      case 9: {
        if (!bF[f - 1] && !bF[f + 1]) { m += 12; e += 14; }
        if (wBack[f - 1] <= r && wBack[f] <= r && wBack[f + 1] <= r) { m -= PASS_MG[r]; e -= PASS_EG[r]; } break; }
      case 3: wb++; { const n = slide(sq, B_D); m += 4 * n - 24; e += 4 * n - 24; } break;
      case 11: bb++; { const n = slide(sq, B_D); m -= 4 * n - 24; e -= 4 * n - 24; } break;
      case 4: if (!wF[f]) { m += bF[f] ? 12 : 26; e += 8; } { const n = slide(sq, R_D); m += 2 * n - 12; e += 3 * n - 18; } break;
      case 12: if (!bF[f]) { m -= wF[f] ? 12 : 26; e -= 8; } { const n = slide(sq, R_D); m -= 2 * n - 12; e -= 3 * n - 18; } break;
      case 6: m += shield(sq, -16, 1); break;
      case 14: m -= shield(sq, 16, 9); break;
    }
  }
  for (let f = 1; f <= 8; f++) { if (wF[f] > 1) { m -= 8 * (wF[f] - 1); e -= 18 * (wF[f] - 1); } if (bF[f] > 1) { m += 8 * (bF[f] - 1); e += 18 * (bF[f] - 1); } }
  if (wb >= 2) { m += 28; e += 45; } if (bb >= 2) { m -= 28; e -= 45; }
  const ph = phase > 24 ? 24 : phase;
  let s = ((m * ph + e * (24 - ph)) / 24) | 0;
  // Finale gagnee sans pions a promouvoir : pousser le roi adverse au bord et rapprocher le sien, pour savoir mater.
  if (ph <= 8 && Math.abs(s) > 350) { const w = s > 0 ? 0 : 1, a = kingSq[w], b = kingSq[w ^ 1]; const br = b >> 4, bf = b & 7; const edge = Math.max(3 - br, br - 4) + Math.max(3 - bf, bf - 4); const dist = Math.abs((a >> 4) - br) + Math.abs((a & 7) - bf); const v = edge * 10 + (14 - dist) * 5; s += w ? -v : v; }
  if (half > 60) s = (s * (110 - Math.min(half, 100)) / 50) | 0;
  return (side ? -s : s) + 10;
}
function slide(sq, D) { let n = 0; for (let i = 0; i < 4; i++) { const d = D[i]; let t = sq + d; while (!(t & 0x88)) { n++; if (B[t]) break; t += d; } } return n; }
function shield(k, d, pawn) { const f = k & 7; if (f > 2 && f < 5) return 0; let s = 0; for (let i = -1; i <= 1; i++) { const a = k + d + i; if (a & 0x88) continue; if (B[a] === pawn) s += 11; else if (!((a + d) & 0x88) && B[a + d] === pawn) s += 5; else s -= 12; } return s; }

// ── Recherche ──
const MAXPLY = 64, lists = Array.from({ length: MAXPLY + 40 }, () => new Int32Array(256)), scoresL = Array.from({ length: MAXPLY + 40 }, () => new Int32Array(256));
const killers = new Int32Array((MAXPLY + 40) * 2), hist = new Int32Array(16 * 128);
let nodes = 0, softEnd = 0, hardEnd = 0, minNodes = 0, stopped = false;
class Stop extends Error {}
function tick() { if ((++nodes & 1023) === 0) { const n = Date.now(); if (n > hardEnd || (n > softEnd && nodes >= minNodes)) { stopped = true; throw STOP; } } }
const STOP = new Stop('stop');

function scoreMoves(L, S, n, ttMove, ply) {
  const k1 = killers[ply * 2], k2 = killers[ply * 2 + 1];
  for (let i = 0; i < n; i++) { const m = L[i], c = CAP(m);
    S[i] = m === ttMove ? 1e9 : c ? 1e7 + (SEE_V[c & 7] * 16 - SEE_V[B[FROM(m)] & 7]) + PROMO(m) * 1000 : PROMO(m) === 5 ? 9e6 : m === k1 ? 8e6 : m === k2 ? 7e6 : hist[B[FROM(m)] * 128 + TO(m)]; }
}
function pickNext(L, S, n, i) { let b = i; for (let j = i + 1; j < n; j++) if (S[j] > S[b]) b = j; if (b !== i) { const a = L[i]; L[i] = L[b]; L[b] = a; const s = S[i]; S[i] = S[b]; S[b] = s; } return L[i]; }
function repeated() { const lim = Math.max(0, hp - half); for (let i = hp - 2; i >= lim; i -= 2) if (uH1[i] === h1 && uH2[i] === h2) return true; return false; }
function lowMaterial() { if (phase > 1) return false; for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } if ((B[s] & 7) === 1) return false; } return true; }

function quiesce(alpha, beta, ply) {
  tick();
  const stand = evaluate(); if (ply >= MAXPLY + 30) return stand;
  const chk = inCheck();
  if (!chk) { if (stand >= beta) return stand; if (stand > alpha) alpha = stand; }
  const L = lists[ply], S = scoresL[ply], n = gen(L, !chk); scoreMoves(L, S, n, 0, ply);
  let best = chk ? -MATE + ply : stand, legal = 0;
  for (let i = 0; i < n; i++) {
    const m = pickNext(L, S, n, i);
    if (!chk && !PROMO(m)) {
      const gain = SEE_V[CAP(m) & 7]; if (stand + gain + 180 < alpha) continue;
      const a = B[FROM(m)] & 7; if (SEE_V[a] > gain + 60 && attackedByPawn(TO(m), side ^ 1)) continue; // prise perdante evidente
    }
    if (!make(m)) continue; legal++;
    const sc = -quiesce(-beta, -alpha, ply + 1); unmake(m);
    if (sc > best) { best = sc; if (sc > alpha) alpha = sc; if (alpha >= beta) break; }
  }
  return best; void legal;
}
function attackedByPawn(sq, by) { const o = (by << 3) + 1, pd = by ? -16 : 16; const a = sq + pd - 1, b = sq + pd + 1; return (!(a & 0x88) && B[a] === o) || (!(b & 0x88) && B[b] === o); }

function search(depth, alpha, beta, ply, canNull) {
  tick();
  if (ply && (half >= 100 || repeated() || lowMaterial())) return 0;
  const chk = inCheck(); if (chk) depth++;
  if (depth <= 0) { nodes--; return quiesce(alpha, beta, ply); }
  if (ply >= MAXPLY) return evaluate();
  if (alpha < -MATE + ply) alpha = -MATE + ply; if (beta > MATE - ply - 1) beta = MATE - ply - 1; if (alpha >= beta) return alpha;
  const pv = beta - alpha > 1, ix = h1 & TT_MASK; let ttMove = 0;
  if (ttK1[ix] === h1 && ttK2[ix] === h2) {
    ttMove = ttM[ix];
    if (!pv && ttD[ix] >= depth) { let s = ttS[ix]; if (s > MATE - 200) s -= ply; else if (s < -MATE + 200) s += ply; const f = ttF[ix]; if (f === 1 || (f === 2 && s >= beta) || (f === 3 && s <= alpha)) return s; }
  }
  const ev = chk ? -INF : evaluate();
  if (!pv && !chk && Math.abs(beta) < MATE - 200) {
    if (depth <= 4 && ev - 85 * depth >= beta) return ev;                                          // tres au-dessus : on coupe
    if (canNull && depth >= 3 && ev >= beta && phase > 2) { makeNull(); const s = -search(depth - 3 - (depth > 6 ? 1 : 0), -beta, -beta + 1, ply + 1, false); unmakeNull(); if (s >= beta) return s > MATE - 200 ? beta : s; }
  }
  if (!ttMove && depth >= 5) depth--;
  const L = lists[ply], S = scoresL[ply], n = gen(L, false); scoreMoves(L, S, n, ttMove, ply);
  let best = -INF, bestM = 0, legal = 0; const a0 = alpha;
  for (let i = 0; i < n; i++) {
    const m = pickNext(L, S, n, i), quiet = !CAP(m) && !PROMO(m), moved = B[FROM(m)];
    if (quiet && !pv && !chk && best > -MATE + 200 && depth <= 3 && legal > 3 + depth * depth * 2) continue;
    if (!make(m)) continue; legal++;
    let sc;
    if (legal === 1) sc = -search(depth - 1, -beta, -alpha, ply + 1, true);
    else {
      let red = 0;
      if (depth >= 3 && legal > 3 && quiet && !chk) { red = 1 + (Math.log(depth) * Math.log(legal) / 2.1 | 0); if (pv && red > 1) red--; if (red > depth - 2) red = depth - 2; if (red < 0) red = 0; }
      sc = -search(depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
      if (red && sc > alpha) sc = -search(depth - 1, -alpha - 1, -alpha, ply + 1, true);
      if (sc > alpha && sc < beta) sc = -search(depth - 1, -beta, -alpha, ply + 1, true);
    }
    unmake(m);
    if (sc > best) { best = sc; bestM = m; if (sc > alpha) alpha = sc;
      if (alpha >= beta) { if (quiet) { if (killers[ply * 2] !== m) { killers[ply * 2 + 1] = killers[ply * 2]; killers[ply * 2] = m; } const k = moved * 128 + TO(m); hist[k] += depth * depth; if (hist[k] > 6e6) for (let j = 0; j < hist.length; j++) hist[j] >>= 1; } break; } }
  }
  if (!legal) return chk ? -MATE + ply : 0;
  let s = best; if (s > MATE - 200) s += ply; else if (s < -MATE + 200) s -= ply;
  ttK1[ix] = h1; ttK2[ix] = h2; ttM[ix] = bestM; ttS[ix] = s; ttD[ix] = depth; ttF[ix] = best >= beta ? 2 : best > a0 ? 1 : 3;
  return best;
}

// Analyse une position. o = { ms, maxMs, minNodes, depth, margin, history } ; history = positions deja vues (fen sans compteurs).
// Renvoie { moves: [{ from, to, promotion, score }] (du meilleur au moins bon, tous ceux a `margin` du meilleur sont exacts), depth, nodes }.
function analyse(fen, o = {}) {
  // Les positions deja vues dans la partie sont placees sous la pile : le moteur sait eviter (ou chercher) la repetition.
  const keys = []; for (const k of (o.history || []).slice(-80)) { try { setFen(k + ' 0 1'); keys.push([h1, h2]); } catch {} }
  setFen(fen);
  if (keys.length && keys[keys.length - 1][0] === h1 && keys[keys.length - 1][1] === h2) keys.pop();
  const usable = keys.slice(-Math.min(half, keys.length)); if (!usable.length) half = Math.min(half, 0) || half;
  usable.forEach(([a, b]) => { uH1[hp] = a; uH2[hp] = b; hp++; });
  const base = hp, margin = o.margin || 0;
  const t0 = Date.now(); nodes = 0; stopped = false; minNodes = o.minNodes || 0; softEnd = t0 + (o.ms || 1000); hardEnd = t0 + (o.maxMs || (o.ms || 1000) * 2);
  killers.fill(0); for (let j = 0; j < hist.length; j++) hist[j] >>= 3;
  const L = new Int32Array(256), n = gen(L, false); let root = [];
  for (let i = 0; i < n; i++) if (make(L[i])) { root.push({ m: L[i], s: -quickEval() }); unmake(L[i]); }
  root.sort((a, b) => b.s - a.s);
  const maxD = Math.min(o.depth || 40, 40); let done = 0;
  const snap = [side, castle, ep, half, h1, h2, mg, eg, phase, kingSq[0], kingSq[1]], bd = B.slice();
  for (let d = 1; d <= maxD && root.length; d++) {
    const next = []; let top = -INF, cut = false;
    try {
      for (const x of root) {
        if (!make(x.m)) continue;
        // Fenetre : seuls les coups a `margin` du meilleur ont besoin d'une note exacte.
        const lo = top === -INF ? -INF : top - margin - 1; let s;
        if (top === -INF) s = -search(d - 1, -INF, INF, 1, true);
        else { s = -search(d - 1, -lo - 1, -lo, 1, true); if (s > lo) s = -search(d - 1, -INF, -lo, 1, true); }
        unmake(x.m); if (s > top) top = s; next.push({ m: x.m, s });
      }
    } catch (err) {
      if (err !== STOP) throw err;
      B.set(bd); [side, castle, ep, half, h1, h2, mg, eg, phase, kingSq[0], kingSq[1]] = snap; hp = base; cut = true;
      // Profondeur interrompue : on garde les coups deja verifies s'ils changent le choix.
      if (next.length > 1 || (next.length === 1 && next[0].m === root[0].m)) { const seen = new Set(next.map(x => x.m)); next.sort((a, b) => b.s - a.s); root = next.concat(root.filter(x => !seen.has(x.m)).map(x => ({ m: x.m, s: Math.min(x.s, next[next.length - 1].s - margin - 1) }))); }
    }
    if (cut) break;
    root = next.sort((a, b) => b.s - a.s); done = d;
    if (Math.abs(root[0].s) >= MATE - 100 && MATE - Math.abs(root[0].s) <= d) break;
    if (Date.now() - t0 > (o.ms || 1000) * 0.6 && nodes >= minNodes) break;   // pas le temps de finir la profondeur suivante
    if (root.length === 1 && d >= 2) break;
  }
  return { depth: done, nodes, ms: Date.now() - t0, moves: root.map(x => ({ from: sqName(FROM(x.m)), to: sqName(TO(x.m)), promotion: PROMO(x.m) ? TYPE_CH[PROMO(x.m)] : undefined, score: x.s })) };
}
function quickEval() { return evaluate(); }

function perft(fen, d) { setFen(fen); const go = (d, ply) => { const L = lists[ply], n = gen(L, false); let c = 0; for (let i = 0; i < n; i++) if (make(L[i])) { c += d === 1 ? 1 : go(d - 1, ply + 1); unmake(L[i]); } return c; }; return go(d, 0); }

// ── Problemes d'echecs (evt-echecs.js) : recherche exacte de mats courts, en coups « e2e4 ». ──
const nomCoup = m => sqName(FROM(m)) + sqName(TO(m));
function mateNow(ply) { if (!inCheck()) return false; const L = lists[ply], n = gen(L, false); for (let i = 0; i < n; i++) if (make(L[i])) { unmake(L[i]); return false; } return true; }
function matesIn1(ply) { const L = lists[ply], n = gen(L, false), out = []; for (let i = 0; i < n; i++) if (make(L[i])) { if (mateNow(ply + 1)) out.push(L[i]); unmake(L[i]); } return out; }
// Reponses apres lesquelles il n'y a plus de mat en 1 ; null si le camp au trait n'a aucun coup. `first` : s'arreter a la premiere.
function escapes(ply, first) { const L = lists[ply], n = gen(L, false), out = []; let legal = 0; for (let i = 0; i < n; i++) if (make(L[i])) { legal++; const ok = matesIn1(ply + 1).length; unmake(L[i]); if (!ok) { out.push(L[i]); if (first) return out; } } return legal ? out : null; }
const mats1 = fen => { setFen(fen); return matesIn1(1).map(nomCoup); };
const sansMat = fen => { setFen(fen); const r = escapes(1, false); return r && r.map(nomCoup); };
const clesMat2 = fen => { setFen(fen); const L = lists[1], n = gen(L, false), out = []; for (let i = 0; i < n; i++) if (make(L[i])) { const r = escapes(2, true); unmake(L[i]); if (r && !r.length) out.push(nomCoup(L[i])); } return out; };

module.exports = { mats1, sansMat, clesMat2, analyse, perft, MATE, _eval: fen => { setFen(fen); return evaluate(); } };
