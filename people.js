/* People. Every figure is a small skeleton that is posed, dressed and then drawn with the sprite maker, so a run looks right
   from all eight directions. A run is eight pictures: each leg reaches, lands, drives back and folds under, with the arms against it. */
const PP = 15, PITCH = .56, DIRS = 8; // pixels to a metre for people, and how far above them you stand
const CREW = [
  { name: 'you', helm: '#e8442a', shirt: '#f2be34', pants: '#43683a', skin: '#e8b088', pack: '#c8562a' }
];
const sinT = Math.sin, cosT = Math.cos;
// where every joint is. f runs from 0 to 1 through the movement. x is to the figure's side, y up, z behind it
function poseOf(kind, f) {
  const P = { lean: .06, hop: 0, legs: [[.06, .1], [-.06, .1]], arms: [[.15, .35], [-.15, .35]], spread: .16, turn: 0 }, a = f * 6.28319;
  const leg = q => [.74 * sinT(q) + .27, .22 + 1.6 * Math.max(0, cosT(q)) ** 1.15], arm = q => [-1.15 * sinT(q) - .18, 1.35 - .3 * sinT(q)];
  if (kind === 'run') { P.lean = .34; P.legs = [leg(a), leg(a + 3.14159)]; P.arms = [arm(a), arm(a + 3.14159)]; P.hop = .13 * Math.max(0, cosT(2 * a + .5)); P.turn = .2 * sinT(a); }
  else if (kind === 'hose') { P.lean = .2; P.legs = [leg(a), leg(a + 3.14159)]; P.hop = .09 * Math.max(0, cosT(2 * a + .5)); P.arms = [[1.25, .35], [1.1, .7]]; P.tool = 'hose'; }
  else if (kind === 'spray') { P.lean = .16; P.legs = [[.42, .5], [-.38, .22]]; P.arms = [[1.25 + .05 * sinT(a), .35], [1.1, .7]]; P.tool = 'hose'; }
  else if (kind === 'idle') { P.lean = .05 + .02 * sinT(a); P.hop = 0; P.arms = [[.12, .4 + .1 * sinT(a)], [.12, .4 + .1 * sinT(a)]]; P.legs = [[.1, .12], [-.06, .1]]; P.breathe = .02 * sinT(a); }
  else if (kind === 'dig') { const s = f < .45 ? f / .45 : f < .62 ? 1 - (f - .45) / .17 : 0, up = s * s * (3 - 2 * s); P.lean = .62 - up * .5; P.legs = [[.5, .62], [-.42, .3]]; P.arms = [[.72 + up * 1.75, .35 + up * .5], [.5 + up * 1.7, .5 + up * .6]]; P.tool = 'axe'; P.axe = .25 + up * 1.9; }
  else if (kind === 'wave') { P.arms = [[2.75 + .35 * sinT(a), .4 + .35 * sinT(a)], [2.75 - .35 * sinT(a), .4 - .35 * sinT(a)]]; P.out = .5; P.hop = .1 * Math.max(0, sinT(a)); P.legs = [[.1, .2], [-.06, .2]]; }
  else if (kind === 'swim') { P.lean = .9; P.legs = [[.1 + .4 * sinT(a), .3], [.1 - .4 * sinT(a), .3]]; P.arms = [[1.6 + 1.2 * sinT(a), .3], [1.6 - 1.2 * sinT(a), .3]]; P.sunk = 1; }
  else if (kind === 'tuck') { P.lean = .9; P.legs = [[1.9, 2.3], [1.7, 2.3]]; P.arms = [[1.3, 1.4], [1.2, 1.4]]; P.spin = a; P.hop = .12 + .22 * sinT(f * 3.14159); }
  else if (kind === 'dive') { const u = Math.round(f * 4), L = [.75, 1.3, 1.62, 2.05][u]; P.lean = L; P.legs = [[[-.5, -1.2, -1.66, -2.2][u], [.5, .2, .06, .1][u]], [[-.15, -1.05, -1.6, -2.1][u], [.8, .3, .1, .12][u]]]; const q = [2.3, 1.75, 1.45, 1.02][u] - L * .5; P.arms = [[q, .06], [q, .06]]; P.hop = .25; }
  else if (kind === 'leap') { P.lean = .3; P.legs = [[1.1, .7], [-.9, .6]]; P.arms = [[2.3, .3], [-.9, .4]]; P.hop = .3; }
  else if (kind === 'hang') { P.lean = 0; P.legs = [[.35 + .12 * sinT(a), .5], [.1 - .12 * sinT(a), .4]]; P.arms = [[2.7, .25], [2.7, .25]]; P.out = .22; P.hop = .1; }
  else if (kind === 'flare') { P.lean = -.1; P.legs = [[1, .5], [.75, .5]]; P.arms = [[.4, .3], [.4, .3]]; P.out = .2; P.hop = .1; }
  return P;
}
function figure(p, L, kind, f) {
  const P = poseOf(kind, f); if (kind === 'run' || kind === 'hose') P.lean -= .22 * Math.max(0, cosT(p.yaw)); const th = .44, sh = .46, hw = .125, S = [];
  // the legs first, to find how high the hips sit above the lower foot
  let low = 0; for (const [h, k] of P.legs) low = Math.min(low, -th * cosT(h) - sh * cosT(h - k)); const hip = -low + P.hop + .07; p.part(); let CY = hip + .28; if (P.spin != null) { CY = .55 + P.hop; }
  const turn = P.spin || 0, at = (x, y, z) => { if (!turn) return [x, y, z]; const c = cosT(turn), s = sinT(turn), u = y - hip - .1, v = z; return [x, CY + u * c + v * s, v * c - u * s]; };
  const B = (col, a, b, r, r2) => p.bone(col, at(...a), at(...b), r, r2), O = (col, x, y, z, r, ry) => p.ball(col, ...at(x, y, z), r, ry);
  const sl = sinT(P.lean), cl = cosT(P.lean), up = (x, y, z = 0) => { const q = cosT(P.turn), w = sinT(P.turn), X = x * q + z * w, Z = z * q - x * w; return [X, hip + y * cl + Z * sl, -y * sl + Z * cl]; }; // a point on the leaning trunk, y above the hips, z behind
  const boot = '#3a2a24';
  P.legs.forEach(([h, k], i) => { const x = i ? -hw : hw, K = [x, hip - th * cosT(h), -th * sinT(h)], A = [x, K[1] - sh * cosT(h - k), K[2] - sh * sinT(h - k)], ft = h - k; B(L.pants, [x * .8, hip, 0], K, .125, .105); B(L.pants, K, [lerp(K[0], A[0], .62), lerp(K[1], A[1], .62), lerp(K[2], A[2], .62)], .1, .09); B(boot, [lerp(K[0], A[0], .6), lerp(K[1], A[1], .6), lerp(K[2], A[2], .6)], A, .1, .095); B(boot, [A[0], A[1] + .02, A[2] + .03], [A[0], A[1] + .02 + Math.max(0, sinT(-ft)) * -.02, A[2] - .17], .09, .07); });
  B(L.pants, up(-.07, .02), up(.07, .02), .15); B('#3a2620', up(-.1, .12), up(.1, .12), .15); B(L.shirt, up(0, .16), up(0, .5 + (P.breathe || 0)), .165, .2); B(L.shirt, up(-.14, .5), up(.14, .5), .13);
  if (!L.folk) { B(L.pack, up(0, .2, .2), up(0, .48, .22), .16, .15); B('#8a9a62', up(-.1, .1, .2), up(.1, .1, .2), .1); if (kind !== 'tuck') for (const s of [-1, 1]) B('#5a3a2a', up(s * .1, .54, -.16), up(s * .1, .24, -.17), .035); }
  // the arms
  const hand = []; P.arms.forEach(([q, e], i) => { const s = i ? -1 : 1, o = P.out || 0, a = up(s * .22, .48), g = q + P.lean * .5, E = [a[0] + s * (.05 + o * .22), a[1] - .29 * cosT(g), a[2] - .29 * sinT(g)], H = [E[0] - s * (P.tool ? .1 : .04) + s * o * .2, E[1] - .27 * cosT(g + e), E[2] - .27 * sinT(g + e)]; B(L.shirt, a, E, .095, .085); B(L.folk ? L.skin : L.shirt, E, H, .08, .07); O(L.folk ? L.skin : '#c8a05a', ...H, .085); hand.push(H); });
  if (P.tool === 'hose') { const h = hand[0], q = up(0, .3, .2); B('#2c2a36', [h[0] - .08, h[1], h[2] + .12], [h[0] - .1, h[1] + .02, h[2] - .22], .05); O('#ffc23a', h[0] - .1, h[1] + .02, h[2] - .26, .07); B('#5a4a3a', [h[0] - .06, h[1] - .05, h[2] + .12], [q[0] + .12, q[1] - .12, q[2]], .035); }
  if (P.tool === 'axe') { const h = hand[0], g = P.axe, D = [0, -cosT(g), -sinT(g)], T = [h[0] - .1, h[1] + D[1] * .62, h[2] + D[2] * .62]; B('#b8803c', [h[0] - .06, h[1] - D[1] * .3, h[2] - D[2] * .3], T, .04); const q = [0, -D[2], D[1]]; B('#e4e8f0', [T[0], T[1] + q[1] * .02, T[2] + q[2] * .02], [T[0], T[1] - q[1] * .22, T[2] - q[2] * .22], .05, .035); B('#9aa4b8', T, [T[0], T[1] + q[1] * .2, T[2] + q[2] * .2], .05, .07); }
  // the head, a little large, the way the Gull's crew are
  const H = up(0, .78 + (P.breathe || 0), -.05), hd = (x, y, z) => [H[0] + x, H[1] + y, H[2] + z]; B(L.skin, up(0, .56), H, .08); O(L.skin, ...H, .18, .185); if (L.beard) O(L.beard, ...hd(0, -.1, -.07), .13, .1);
  p.fix = 0; for (const s of [-1, 1]) O('#1a1422', ...hd(s * .078, -.02, -.19), .034, .05);
  if (L.folk) { O(L.hair, ...hd(0, .07, .04), .195, .18); if (L.long) B(L.hair, hd(0, .02, .12), hd(0, -.22, .14), .13, .08); }
  else { O(L.helm, ...hd(0, .12, .05), .195, .15); B(L.helm, hd(-.13, .1, -.09), hd(.13, .1, -.09), .055); B(L.helm, hd(0, .1, -.08), hd(0, .115, -.2), .08, .06); O('#fff4d0', ...hd(0, .2, -.13), .045, .04); B('#2c2a36', hd(0, -.02, .14), hd(0, -.12, .16), .1, .08); }
}
const FRAMES = { run: 8, hose: 8, spray: 2, idle: 2, dig: 6, wave: 4, swim: 4, tuck: 6, dive: 4, leap: 1, hang: 4, flare: 1 }, folkPix = new Map();
// a picture of one person: who, doing what, facing which of eight ways (0 right, 2 toward you, 4 left, 6 away), and how far through it
function person(L, kind, dir, f, ppm = PP) {
  const n = FRAMES[kind], i = ((Math.floor(f) % n) + n) % n, key = (L.id ?? (L.id = ++person.n)) * 100000 + kind.charCodeAt(0) * 800 + kind.length * 97 * 8 + (dir & 7) * 10 + i + ppm * 1e8; let s = folkPix.get(key); if (s) return s;
  const q = ppm / PP, p = new Pix(Math.round(42 * q), Math.round(48 * q), ppm, Math.round(21 * q), Math.round(39 * q), PITCH), a = dir / 8 * 6.28319; p.yaw = Math.atan2(-cosT(a), sinT(a)); p.grit = .4; figure(p, L, kind, i / n); s = p.done(); folkPix.set(key, s); return s;
}
person.n = 0;
const dir8 = a => ((Math.round(a / .785398) % 8) + 8) % 8;
