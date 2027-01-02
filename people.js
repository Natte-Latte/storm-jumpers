/* People. Every figure is a small skeleton that is posed, dressed and then drawn with the sprite maker, so a run looks right
   from all eight directions. A run is eight pictures: each leg reaches, lands, drives back and folds under, with the arms against it. */
const PP = 15, PITCH = .56, DIRS = 8; // pixels to a metre for people, and how far above them you stand
const sinT = Math.sin, cosT = Math.cos;
// where every joint is. f runs from 0 to 1 through the movement. x is to the figure's side, y up, z behind it
/* A jump, as ten pictures: sink, coil, drive off the ground, rise, tuck at the top, open up, reach for the ground, take it, give with it, stand up.
   Each is [lean, [hip, knee] for both legs, [shoulder, elbow] for both arms, how far out the arms are]. */
const LEAPN = 10, LEAPS = [[.38, [[.72, 1.15], [.3, .95]], [[-.5, .5], [-.2, .6]], .1], [.62, [[1.12, 1.75], [.72, 1.6]], [[-1, .35], [-.85, .4]], .16], [.3, [[.5, .3], [-.5, .12]], [[1.7, .6], [-.4, .7]], .1], [.24, [[1.3, 1.25], [-.62, .35]], [[2.1, .5], [-.5, .8]], .14], [.3, [[1.45, 1.6], [.35, 1.5]], [[1.5, .7], [.5, .9]], .4], [.18, [[1.15, .85], [-.1, .95]], [[1.1, .6], [-.3, .6]], .6], [.08, [[.8, .3], [.3, .4]], [[1, .5], [-.1, .5]], .6], [.3, [[.8, .8], [.45, .85]], [[.5, .5], [-.1, .6]], .45], [.66, [[1.25, 1.95], [.9, 1.85]], [[-.25, .6], [-.6, .6]], .42], [.4, [[.8, 1.2], [.35, 1]], [[.3, .7], [-.3, .7]], .2]];
/* Climbing. The picture is chosen by how many pixels the climber's feet still are below the lip, and every hand and foot holds one place on the rock
   until the body has gone past it, then reaches for the next one. So a grip never slides. Near the top the next hold is the lip itself: both hands
   take it, push down on it, and the feet follow over. Places are in metres: across, up from the feet, and out from the rock. */
const CLIMBN = 64, CYCLE = 12, UPM = 12.7, EASE = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q); const REACHUP = 24, climbPic = left => left < 52 ? Math.max(0, left) : 52 + (left - 52) % CYCLE;
function gripPose(left) {
  const hold = (off, lo, hi) => { const q = ((left - off - lo) % CYCLE + CYCLE) % CYCLE + lo, s = clamp((lo + CYCLE - q) / (lo + CYCLE - hi), 0, 1), top = lo > 5 ? left - 1.6 : left, a = Math.min(q - CYCLE, top), b = Math.min(q, top); return [lerp(a, b, EASE(s)) / UPM, b > a ? Math.sin(s * 3.1416) * .13 : 0, b >= top - .1 && s > .5]; };
  const over = EASE((11 - left) / 10), up = EASE((15 - left) / 7) * (1 - EASE((6 - left) / 5)), free = EASE((5 - left) / 4), sway = .05 * sinT((left / CYCLE) * 6.2832), P = { lean: .1 + .75 * up + .1 * over, hop: 0, legs: [], arms: [], turn: sway * 1.2, ik: 1, hip: [sway, .84 - .1 * up + .04 * free, lerp(.3, -.24, over)] };
  P.hands = [0, 6].map((o, i) => { const s = i ? -1 : 1, [u, n, lip] = hold(o, 15.6, 24); return { to: [s * .27 + sway * .3, u, .03 + n - (lip ? .07 : 0)], free }; });
  P.feet = [6, 0].map((o, i) => { const s = i ? -1 : 1, [u, n, lip] = hold(o, -.5, 5.5); return [s * .19, Math.max(-.02, u), .06 + n - (lip || left < 2 ? .2 : 0) * EASE((9 - left) / 6)]; }); return P;
}
// two bones from a to b that bend toward w: where the joint between them is, and where the far end really gets to
function bend(a, b, l1, l2, w) { let d = b.map((v, i) => v - a[i]), L = Math.hypot(...d) || 1e-6; const m = Math.min(L, (l1 + l2) * .995); d = d.map(v => v / L); const e = a.map((v, i) => v + d[i] * m), x = clamp((l1 * l1 - l2 * l2 + m * m) / (2 * m), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), k = w[0] * d[0] + w[1] * d[1] + w[2] * d[2]; let o = w.map((v, i) => v - d[i] * k); const ol = Math.hypot(...o) || 1; o = o.map(v => v / ol); return [a.map((v, i) => v + d[i] * x + o[i] * h), e]; }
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
  else if (kind === 'hang') { P.lean = 0; P.legs = [[.35 + .12 * sinT(a), .5], [.1 - .12 * sinT(a), .4]]; P.arms = [[2.7, .25], [2.7, .25]]; P.out = .22; P.hop = .1; }
  else if (kind === 'climb') return gripPose(Math.round(f * CLIMBN));
  else if (kind === 'leap') { const u = f * LEAPN, i = Math.min(LEAPN - 1, Math.round(u)), q = LEAPS[i]; Object.assign(P, { lean: q[0], legs: q[1], arms: q[2], hop: 0, out: q[3], sink: i >= 3 && i <= 7 }); }
  else if (kind === 'uphill') { P.lean = .56; P.legs = [leg(a), leg(a + 3.14159)].map(([h, k]) => [h * .9 + .2, k * 1.05]); P.arms = [arm(a), arm(a + 3.14159)]; P.hop = .05 * Math.max(0, cosT(2 * a + .5)); P.turn = .16 * sinT(a); }
  else if (kind === 'touch') { P.lean = -.1; P.legs = [[1, .5], [.75, .5]]; P.arms = [[.4, .3], [.4, .3]]; P.out = .2; P.hop = .1; }
  return P;
}
// what a character wears on their head, which is most of what you can tell them apart by from up here
function headgear(L, O, B, hd, kind, f) {
  const c = L.helm, dark = '#2c2a36', sw = kind === 'run' ? .07 * sinT(f * 12.57) : 0;
  if (L.hat === 'band') { O(L.hair, ...hd(0, .07, .04), .2, .18); O(c, ...hd(0, .06, 0), .21, .055); B(L.hair, hd(0, .12, .2), hd(sw, .02, .36), .09, .08); B(L.hair, hd(sw, .02, .36), hd(sw * 2.2, -.2, .42), .08, .04); O(c, ...hd(0, .12, .22), .07); }
  else if (L.hat === 'brim') { O(L.hair, ...hd(0, .02, .05), .2, .17); B(L.hair, hd(.06, -.04, .14), hd(.1 + sw, -.34, .2), .08, .045); O(c, ...hd(0, .1, 0), .36, .05); O(L.band, ...hd(0, .15, .01), .2, .07); O(c, ...hd(0, .22, .01), .185, .12); }
  else if (L.hat === 'lamp') { O(c, ...hd(0, .1, .01), .26, .05); O(c, ...hd(0, .14, .03), .2, .16); B(dark, hd(0, .17, -.17), hd(0, .17, -.2), .08); O('#fff6c0', ...hd(0, .17, -.26), .065); B(L.beard, hd(-.09, -.1, -.1), hd(.09, -.1, -.1), .085); B(L.beard, hd(0, -.12, -.13), hd(0, -.26, -.14), .11, .06); }
  else if (L.hat === 'leather') { O(c, ...hd(0, .07, .03), .205, .185); for (const s of [-1, 1]) B(c, hd(s * .17, .04, .01), hd(s * .17, -.12, -.01), .065, .05); O(dark, ...hd(0, .12, 0), .212, .04); for (const s of [-1, 1]) { O('#e8d8a8', ...hd(s * .085, .12, -.17), .08, .07); O('#6ad0e8', ...hd(s * .085, .12, -.21), .055, .045); } }
  else if (L.hat === 'fire') { O(c, ...hd(0, .09, .07), .28, .06); O(c, ...hd(0, .15, .03), .2, .16); B('#b88a10', hd(0, .3, -.12), hd(0, .29, .16), .04); O('#d8402e', ...hd(0, .18, -.17), .085, .09); O('#fff4d0', ...hd(0, .18, -.23), .035); }
  else if (L.hat === 'cap') { O(L.hair, ...hd(0, .02, .05), .205, .17); O(c, ...hd(0, .13, .02), .205, .14); O(L.band, ...hd(0, .09, .01), .212, .045); B(L.band, hd(0, .14, -.19), hd(0, .22, -.17), .035); B(L.band, hd(-.05, .18, -.18), hd(.05, .18, -.18), .035); O(L.hair, ...hd(0, .04, .22), .1); }
  else if (L.hat === 'space') { O(c, ...hd(0, .04, .03), .28, .28); O('#8a94a8', ...hd(0, .03, -.06), .25, .2); O(L.visor, ...hd(0, .03, -.1), .225, .175); O('#fff6d0', ...hd(-.09, .1, -.28), .045, .035); B('#8a94a8', hd(.2, .16, .08), hd(.22, .4, .1), .025); O('#ff5a2a', ...hd(.22, .42, .1), .045); }
}
function figure(p, L, kind, f) {
  const P = poseOf(kind, f); if (kind === 'run' || kind === 'hose') P.lean -= .22 * Math.max(0, cosT(p.yaw)); const th = .44, sh = .46, hw = .125, S = [];
  // the legs first, to find how high the hips sit above the lower foot
  let low = 0; for (const [h, k] of P.legs) low = Math.min(low, -th * cosT(h) - sh * cosT(h - k)); const hip = P.ik ? P.hip[1] : P.sink ? .82 : -low + P.hop + .07; p.part(); let CY = hip + .28; if (P.spin != null) { CY = .55 + P.hop; }
  const turn = P.spin || 0, hx = P.ik ? P.hip[0] : 0, hz = P.ik ? P.hip[2] : 0, at = (x, y, z) => { if (!turn) return [x, y, z]; const c = cosT(turn), s = sinT(turn), u = y - hip - .1, v = z; return [x, CY + u * c + v * s, v * c - u * s]; };
  const B = (col, a, b, r, r2) => p.bone(col, at(...a), at(...b), r, r2), O = (col, x, y, z, r, ry) => p.ball(col, ...at(x, y, z), r, ry);
  const sl = sinT(P.lean), cl = cosT(P.lean), up = (x, y, z = 0) => { const q = cosT(P.turn), w = sinT(P.turn), X = x * q + z * w, Z = z * q - x * w; return [X + hx, hip + y * cl + Z * sl, hz - y * sl + Z * cl]; }; // a point on the leaning trunk, y above the hips, z behind
  const boot = L.boot || '#3a2a24', glove = L.glove || '#c8a05a';
  (P.ik ? [[0, 0], [0, 0]] : P.legs).forEach(([h, k], i) => { let x = (i ? -hw : hw) + hx, K = [x, hip - th * cosT(h), -th * sinT(h)], A = [x, K[1] - sh * cosT(h - k), K[2] - sh * sinT(h - k)], ft = h - k; if (P.ik) { [K, A] = bend([x, hip, hz], [P.feet[i][0], P.feet[i][1] + .07, P.feet[i][2] + .1], th, sh, [i ? -.5 : .5, .25, .8]); ft = 0; } B(L.pants, [hx + (x - hx) * .8, hip, hz], K, .125, .105); B(L.pants, K, [lerp(K[0], A[0], .62), lerp(K[1], A[1], .62), lerp(K[2], A[2], .62)], .1, .09); B(boot, [lerp(K[0], A[0], .6), lerp(K[1], A[1], .6), lerp(K[2], A[2], .6)], A, .1, .095); if (L.bands) B(L.bands, [lerp(K[0], A[0], .42), lerp(K[1], A[1], .42), lerp(K[2], A[2], .42)], [lerp(K[0], A[0], .5), lerp(K[1], A[1], .5), lerp(K[2], A[2], .5)], .115); if (L.stripe && !P.ik) B(L.stripe, [x * 1.5, lerp(hip, K[1], .2), K[2] * .2], [x * 1.45, lerp(hip, K[1], .85), K[2] * .85], .05); B(boot, [A[0], A[1] + .02, A[2] + .03], [A[0], A[1] + .02 + Math.max(0, sinT(-ft)) * -.02, A[2] - .17], .09, .07); });
  B(L.pants, up(-.07, .02), up(.07, .02), .15); B('#3a2620', up(-.1, .12), up(.1, .12), .15); B(L.shirt, up(0, .16), up(0, .5 + (P.breathe || 0)), .165, .2); B(L.shirt, up(-.14, .5), up(.14, .5), .13);
  if (L.coat) { B(L.shirt, up(-.08, .1), up(.08, .1), .17); for (const s of [-1, 1]) B(L.shirt, up(s * .1, .08), up(s * .13, -.1, .02), .13, .12); } if (L.bands) B(L.bands, up(-.09, .3), up(.09, .3), .175); if (L.hat === 'lamp') for (const s of [-1, 1]) B(L.pants, up(s * .1, .52, -.14), up(s * .09, .1, -.15), .05); if (L.scarf) { const fl = kind === 'run' ? .16 * sinT(f * 12.57) : .05 * sinT(f * 6.28); B(L.scarf, up(-.07, .58), up(.07, .58), .12); B(L.scarf, up(.03, .52, -.17), up(.06, .36, -.2), .065); B(L.scarf, up(.08, .56, .12), up(.14, .5 + fl * .5, .36), .065, .055); B(L.scarf, up(.14, .5 + fl * .5, .36), up(.18 + fl, .44 + fl, .6), .055, .045); }
  if (!L.folk) { B(L.pack, up(0, .2, .2), up(0, .48, .22), .16, .15); B('#8a9a62', up(-.1, .1, .2), up(.1, .1, .2), .1); if (kind !== 'tuck') for (const s of [-1, 1]) B('#5a3a2a', up(s * .1, .54, -.16), up(s * .1, .24, -.17), .035); }
  // the arms
  const hand = []; (P.ik ? [[0, 0], [0, 0]] : P.arms).forEach(([q, e], i) => { const s = i ? -1 : 1, o = P.out || 0, a = up(s * .22, .48), g = q + P.lean * .5, E = [a[0] + s * (.05 + o * .22), a[1] - .29 * cosT(g), a[2] - .29 * sinT(g)], H = [E[0] - s * (P.tool ? .1 : .04) + s * o * .2, E[1] - .27 * cosT(g + e), E[2] - .27 * sinT(g + e)]; if (P.ik) { const w = P.hands[i], rest = [a[0] + s * .1, a[1] - .46, a[2] - .14], to = w.to.map((v, n) => lerp(v, rest[n], w.free)), [e_, h_] = bend(a, to, .31, .3, [s * .9, -.5, .5]); for (let n = 0; n < 3; n++) { E[n] = e_[n]; H[n] = h_[n]; } } B(L.shirt, a, E, .095, .085); B(L.folk || L.hat === 'band' ? L.skin : L.shirt, E, H, .08, .07); if (L.bands) B(L.bands, [lerp(a[0], E[0], .7), lerp(a[1], E[1], .7), lerp(a[2], E[2], .7)], [lerp(a[0], E[0], .85), lerp(a[1], E[1], .85), lerp(a[2], E[2], .85)], .1); O(L.folk ? L.skin : glove, ...H, .085); hand.push(H); });
  if (P.tool === 'hose') { const h = hand[0], q = up(0, .3, .2); B('#2c2a36', [h[0] - .08, h[1], h[2] + .12], [h[0] - .1, h[1] + .02, h[2] - .22], .05); O('#ffc23a', h[0] - .1, h[1] + .02, h[2] - .26, .07); B('#5a4a3a', [h[0] - .06, h[1] - .05, h[2] + .12], [q[0] + .12, q[1] - .12, q[2]], .035); }
  if (P.tool === 'axe') { const h = hand[0], g = P.axe, D = [0, -cosT(g), -sinT(g)], T = [h[0] - .1, h[1] + D[1] * .62, h[2] + D[2] * .62]; B('#b8803c', [h[0] - .06, h[1] - D[1] * .3, h[2] - D[2] * .3], T, .04); const q = [0, -D[2], D[1]]; B('#e4e8f0', [T[0], T[1] + q[1] * .02, T[2] + q[2] * .02], [T[0], T[1] - q[1] * .22, T[2] - q[2] * .22], .05, .035); B('#9aa4b8', T, [T[0], T[1] + q[1] * .2, T[2] + q[2] * .2], .05, .07); }
  // the head, a little large, the way the Gull's crew are
  const H = up(0, .78 + (P.breathe || 0), -.05), hd = (x, y, z) => [H[0] + x, H[1] + y, H[2] + z]; B(L.skin, up(0, .56), H, .08); O(L.skin, ...H, .18, .185); if (L.beard) O(L.beard, ...hd(0, -.1, -.07), .13, .1);
  p.fix = 0; for (const s of [-1, 1]) O('#1a1422', ...hd(s * .078, -.02, -.19), .034, .05);
  if (L.hat) headgear(L, O, B, hd, kind, f); else if (L.folk) { O(L.hair, ...hd(0, .07, .04), .195, .18); if (L.long) B(L.hair, hd(0, .02, .12), hd(0, -.22, .14), .13, .08); }
  else { O(L.helm, ...hd(0, .12, .05), .195, .15); B(L.helm, hd(-.13, .1, -.09), hd(.13, .1, -.09), .055); B(L.helm, hd(0, .1, -.08), hd(0, .115, -.2), .08, .06); O('#fff4d0', ...hd(0, .2, -.13), .045, .04); B('#2c2a36', hd(0, -.02, .14), hd(0, -.12, .16), .1, .08); }
}
const FRAMES = { run: 8, hose: 8, spray: 2, idle: 2, dig: 6, wave: 4, swim: 4, tuck: 6, dive: 4, leap: LEAPN, hang: 4, touch: 1, climb: CLIMBN, uphill: 8 }, KINDS = Object.fromEntries(Object.keys(FRAMES).map((k, i) => [k, i])), folkPix = new Map();
// a picture of one person: who, doing what, facing which of eight ways (0 right, 2 toward you, 4 left, 6 away), and how far through it
function person(L, kind, dir, f, ppm = PP) {
  const n = FRAMES[kind], i = ((Math.floor(f) % n) + n) % n, key = (((L.id ?? (L.id = ++person.n)) * 200 + Math.round(ppm)) * 32 + KINDS[kind]) * 512 + (dir & 7) * 64 + i; let s = folkPix.get(key); if (s) return s;
  const q = ppm / PP, tall = kind === 'climb' || kind === 'leap', p = new Pix(Math.round((tall ? 48 : 42) * q), Math.round((tall ? 58 : 48) * q), ppm, Math.round((tall ? 24 : 21) * q), Math.round((tall ? 45 : 39) * q), PITCH), a = dir / 8 * 6.28319; p.yaw = Math.atan2(-cosT(a), sinT(a)); p.grit = .4; figure(p, L, kind, i / n); s = p.done(); folkPix.set(key, s); return s;
}
person.n = 0;
const dir8 = a => ((Math.round(a / .785398) % 8) + 8) % 8;
