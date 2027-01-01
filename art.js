/* Everything that stands, burns or flies, painted once into small pictures with the sprite maker in pix.js. */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ART = {};

/* ---------- trees ---------- */
const PINE = [['#1f5a34', '#2a6a38', '#347a3e', '#24603a'], ['#2f7034', '#3a8038', '#4a9440', '#357a3a'], ['#3a6a30', '#4a7a34', '#5a8a3c', '#426f30']];
// a pine: a straight trunk and skirts of boughs, each a ring of drooping limbs
function pinePix(v, size) {
  const R = rng(v * 131 + 7), p = new Pix(46, 72, PPM, 23, 60, DP), C = PINE[v % 3], H = 4.9 * size, n = 6, w = 1.42 * size;
  p.bone('#6a4a30', [0, 0, 0], [0, H * .8, 0], .24 * size, .1); for (const s of [-1, 1]) p.bone('#5a3e28', [0, .12, 0], [s * .42, 0, -.16], .12, .06);
  for (let t = 0; t < n; t++) {
    const u = t / (n - 1), y = .95 * size + u * (H - 1.1 * size), r = w * (1 - u * .84), k = Math.round(11 - u * 5), turn = R() * 6;
    for (let i = 0; i < k; i++) { const a = turn + i / k * 6.283, q = r * (.86 + R() * .26); p.bone(C[(i + t) % 4], [Math.cos(a) * r * .18, y + .46 * size, Math.sin(a) * r * .18], [Math.cos(a) * q, y - .2 * size, Math.sin(a) * q * .9], .3 * size * (1 - u * .4), .13 * size); }
  }
  p.bone(C[2], [0, H - .6, 0], [0, H + .25, 0], .2, .05); return p;
}
// a broad crown, as on Tallwood, a little smaller
function crownPix(v, golden) {
  const R = rng(v * 97 + 21), p = new Pix(54, 66, PPM, 27, 54, DP), g = golden ? ['#c8882a', '#d89a34', '#e8b04a', '#b87a28'] : ['#2f7034', '#3a8038', '#4a9440', '#357a3a'], hi = golden ? ['#f0c050', '#e0a43c', '#f4cc68'] : ['#5aa84a', '#4a9440', '#6ab854'];
  p.bone(golden ? '#d8ccb4' : '#6a4a30', [0, 0, 0], [0, 2.4, 0], golden ? .2 : .3, golden ? .16 : .22); for (const s of [-1, 1]) p.bone('#5a3e28', [0, .12, 0], [s * .5, 0, -.2], .13, .07);
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + v, r = .2 + R() * .8; p.ball(g[i % 4], Math.cos(a) * r, 2.6 + R() * 1.4, Math.sin(a) * r * .8, .74 + R() * .26); }
  for (let i = 0; i < 36; i++) { const a = R() * 6.283, t = R(), y = 2.2 + t * 2.7, r = 1.45 * Math.sin(.5 + t * 2.3) * (.75 + R() * .35); p.ball(t > .6 ? hi[i % 3] : g[i % 4], Math.cos(a) * r, y, -Math.abs(Math.sin(a) * r * .9), .24 + R() * .17); } return p;
}
// what the fire leaves: a black spar with a few broken limbs
function snagPix(v) {
  const R = rng(v * 53 + 3), p = new Pix(30, 52, PPM, 15, 44, DP), h = 2.4 + R() * 1.9, C = ['#3a3036', '#2c242c', '#463a3e'];
  p.bone(C[v % 3], [0, 0, 0], [(R() - .5) * .5, h, 0], .25, .09); for (let i = 0; i < 5; i++) { const y = h * (.35 + i * .13), s = i & 1 ? 1 : -1; p.bone(C[i % 3], [0, y, 0], [s * (.35 + R() * .45), y + .22 + R() * .3, (R() - .5) * .3], .08, .04); }
  for (const s of [-1, 1]) p.bone('#2c242c', [0, .1, 0], [s * .4, 0, -.14], .11, .05); return p;
}
function stumpPix(v) { const p = new Pix(20, 18, PPM, 10, 12, DP); p.bone('#6a4a30', [0, 0, 0], [0, .42, 0], .3, .28); p.ball('#d8b078', 0, .44, 0, .28, .28 * DS, .85); p.ball('#b88c58', 0, .46, -.02, .12, .12 * DS, .7); return p; }
// the same picture, scorched: heat k from 0 to 1 browns it and then blackens it
function scorch(s, k) {
  const c = mk(s.w, s.h), g = c.getContext('2d'); g.drawImage(s.cv, 0, 0); const im = g.getImageData(0, 0, s.w, s.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255, a = k < .5 ? [l * 300 + 20, l * 170 + 8, l * 70 + 10] : [l * 120 + 18, l * 80 + 12, l * 70 + 18], t = k < .5 ? k * 1.6 : .86; d[i] += (a[0] - d[i]) * t; d[i + 1] += (a[1] - d[i + 1]) * t; d[i + 2] += (a[2] - d[i + 2]) * t; }
  g.putImageData(im, 0, 0); return { ...s, cv: c };
}

/* ---------- small things on the forest floor ---------- */
const FLOOR = {
  bush: [(p, R) => { const c = ['#4a8a3a', '#5a9a40', '#3a7a34']; for (let i = 0; i < 9; i++) p.ball(c[i % 3], (R() - .5) * 1.1, .25 + R() * .45, (R() - .5) * .7, .26 + R() * .14); for (let i = 0; i < 5; i++) p.ball('#8ab84e', (R() - .5) * 1, .5 + R() * .3, -.4, .1, .08, .9); }, 30, 26],
  sage: [(p, R) => { for (let i = 0; i < 12; i++) { const a = R() * 6.283; p.bone(['#9aa86a', '#b0b878', '#808e58'][i % 3], [0, .1, 0], [Math.cos(a) * .55, .55 + R() * .35, Math.sin(a) * .35], .13, .06); } }, 28, 26],
  rock: [(p, R) => { const c = ['#8a8078', '#7a726c', '#9a9086']; for (let i = 0; i < 6; i++) p.ball(c[i % 3], (R() - .5) * .9, .2 + R() * .4, (R() - .5) * .6, .32 + R() * .24); }, 30, 26],
  fern: [(p, R) => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + R(); p.bone(['#3a8a44', '#5aa84a', '#2f7438'][i % 3], [0, .15, 0], [Math.cos(a) * .7, .45 + R() * .2, Math.sin(a) * .5], .1, .05); } }, 26, 24],
  log: [(p) => { p.bone('#6a4a30', [-1, .28, 0], [1, .28, .2], .28, .25); p.ball('#d8b078', 1.06, .28, .2, .13, .24, .9); for (let i = 0; i < 4; i++) p.ball('#5a9444', -.7 + i * .35, .5, .05, .18, .1); }, 34, 22],
  toad: [(p, R) => { for (let i = 0; i < 3; i++) { const x = (i - 1) * .34, h = .22 + R() * .3; p.bone('#f0e4cc', [x, 0, i * .1], [x, h, i * .1], .07); p.ball(i & 1 ? '#e8a04a' : '#d83a2a', x, h + .08, i * .1, .2, .15); } }, 22, 20]
};

/* ---------- buildings ---------- */
function cabinPix(v) {
  const o = [{ w: 5, d: 4, h: 2.3, rise: 1.5, wall: '#a8703c', roof: '#8a3a2a' }, { w: 4.4, d: 4.2, h: 2.4, rise: 1.9, wall: '#8a6a48', roof: '#4a6a52', gable: 1 }, { w: 5.6, d: 3.8, h: 2.2, rise: 1.4, wall: '#b08050', roof: '#5a5668' }][v % 3], p = new Pix(84, 84, PPM, 42, 62, DP), q = { ...o, tw: 23, shingle: 1, v };
  p.tv = 23; box(p, o.wall, 0, 0, 0, o.w, o.h, o.d, 1); p.tv = 24; box(p, '#968c80', 0, 0, 0, o.w + .16, .4, o.d + .16, 1); p.tv = 0; for (const s of [-1, 1]) box(p, TIMBER, s * (o.w / 2 - .1), 0, -o.d / 2 - .05, .28, o.h, .1, 1);
  const dx = v % 2 ? -.9 : 1; pane(p, -dx * 1.1, .95, -o.d / 2, { w: .8, h: .8, lit: 1 }); door(p, dx, -o.d / 2, { w: .9, h: 1.7 }); roofOn(p, q); chimney(p, o.gable ? o.w * .28 : o.w * .3, o.h + o.rise * .6, .3, .8); surface(p); return p;
}
function towerPix() { // the fire lookout, up on its four legs
  const p = new Pix(64, 110, PPM, 32, 92, DP); for (const a of [-1, 1]) for (const b of [1, -1]) p.bone('#7a5638', [a * 1.5, 0, b * 1.2], [a * 1.05, 4.6, b * .9], .15); for (const y of [1.3, 2.9]) for (const s of [-1, 1]) p.bone('#6a4a30', [-s * 1.4, y - .6, -1.15], [s * 1.25, y + .7, -1.05], .08);
  p.tv = 23; box(p, '#a07850', 0, 4.5, 0, 3.4, .3, 2.9, 1); box(p, '#a8703c', 0, 4.8, 0, 2.5, .9, 2.1, 1); p.tv = 0; box(p, '#ffd27a', 0, 5.7, 0, 2.4, .8, 2, 1); for (const x of [-1.2, -.4, .4, 1.2]) p.bone('#5a3a26', [x, 5.7, -1.05], [x, 6.5, -1.05], .08); for (const s of [-1, 1]) p.bone('#5a3a26', [s * 1.7, 4.8, -1.45], [s * 1.7, 5.5, -1.45], .06); p.bone('#5a3a26', [-1.7, 5.5, -1.45], [1.7, 5.5, -1.45], .06);
  const y = 6.5, w = 1.75, z = 1.5; p.tv = 21; for (const [a, b, l] of [[[-w, y, -z], [w, y, -z], .72], [[w, y, -z], [w, y, z], .35], [[-w, y, z], [-w, y, -z], .85]]) { p.part(); p.tri('#8a3a2a', a, b, [0, y + 1.3, 0], l); } p.tv = 0; p.bone('#5a3a26', [0, y + 1.3, 0], [0, y + 2.3, 0], .05); p.quad('#d92a1c', [0, y + 2.3, 0], [.9, y + 2.2, 0], [.9, y + 1.75, 0], [0, y + 1.8, 0], .7); surface(p); return p;
}
function ruinPix(v) { const R = rng(v + 90), p = new Pix(84, 60, PPM, 42, 42, DP), C = ['#2c242c', '#3a3036', '#463a3e']; for (let i = 0; i < 12; i++) p.bone(C[i % 3], [(R() - .5) * 4.4, .1, (R() - .5) * 3], [(R() - .5) * 4.6, .2 + R() * .9, (R() - .5) * 3], .14, .1); p.tv = 24; box(p, '#8a6a5e', 1.2, 0, .4, .8, 3, .7, 1); p.tv = 0; for (const s of [-1, 1]) p.bone(C[1], [s * 2, 0, -1.4], [s * 2, 1.2 + R(), -1.4], .14, .08); surface(p); return p; }

/* ---------- shelter and aeroplanes ---------- */
function shelterPix() { const p = new Pix(40, 34, PPM, 20, 24, DP); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, r = .62 * Math.sqrt(1 - u * u * .62); p.ball(i & 1 ? '#b8c2d4' : '#dfe4ee', u * 1.1, r * .55, 0, .36, r); } for (let i = 0; i < 6; i++) p.bone('#ffffff', [-.95 + i * .38, .62 - Math.abs(i - 2.5) * .07, -.55], [-.85 + i * .38, .2, -.72], .05, .03); for (const q of [-1, 1]) p.ball('#8a94a8', q * 1.25, .1, -.1, .2, .14); return p; }
// a high-winged twin for the jumpers, or a fat-bellied scooper that drops the water. yaw: clockwise from straight up
function planePix(kind, yaw, ppm = 7, up = VIEWUP) {
  const S = Math.ceil(ppm * 21), p = new Pix(S, S, ppm, S / 2, S / 2 + ppm * 1.2, up); p.yaw = yaw; const sc = kind === 'scoop', body = sc ? '#f0c03a' : '#f4ecd8', belly = sc ? '#d83a2a' : '#e8442a', trim = sc ? '#d83a2a' : '#2a4a6a';
  const rad = z => { const t = (z + 7) / 14; return 1.02 * (t > .78 ? Math.sqrt(Math.max(.04, 1 - ((t - .78) / .24) ** 2)) : t < .45 ? lerp(.3, 1, t / .45) : 1); };
  p.fix = 20; for (let i = 0; i < 26; i++) { const z = -7 + i * .54, r = rad(z); p.ball(belly, 0, 1, z, r * 1.02, r); } p.fix = 21; for (let i = 0; i < 26; i++) { const z = -7 + i * .54, r = rad(z); p.ball(body, 0, 1.32, z, r * .94, r * .92); } p.fix = 0;
  const wy = 2.45; p.fix = 22; for (const s of [-1, 1]) { p.quad(body, [0, wy, 2.3], [s * 8.6, wy + .1, 1.8], [s * 8.6, wy + .1, .1], [0, wy, -.5], .8); p.quad(trim, [s * 7, wy + .12, 1.9], [s * 8.6, wy + .14, 1.8], [s * 8.6, wy + .14, .1], [s * 7, wy + .12, 0], .72); p.quad(body, [0, wy, -.5], [s * 7.4, wy + .05, .05], [s * 7.4, wy - .1, -.35], [0, wy - .15, -.95], .5); } p.fix = 0;
  for (const s of [-1, 1]) { p.bone(body, [s * 2.7, wy + .05, -.6], [s * 2.7, wy + .05, 3], .42, .5); p.ball('#2a2234', s * 2.7, wy + .05, 3.3, .3); p.bone('#4a4450', [s * 2.7, wy + .5, .2], [s * 2.7, wy + .5, 1.5], .1); }
  p.fix = 23; for (const s of [-1, 1]) p.quad(body, [0, 2, -5.4], [s * 3.1, 2.1, -5.8], [s * 3.1, 2.1, -6.9], [0, 2, -7], .74); p.fix = 0; p.quad(trim, [0, 1.6, -5], [0, 4, -6.6], [0, 4, -7.4], [0, 1.6, -7.2], .6);
  for (const s of [-1, 1]) p.ball('#3a5072', s * .42, 1.95, 5.1, .42, .36, .5); p.ball('#8fb4cc', -.5, 2.1, 5.2, .16, .12, .95); if (!sc) for (const d of up < 1 ? [-1, 1] : [-1]) { p.quad('#2a2234', ...(up < 1 ? [[d * .86, 1.98, -1.5], [d * 1.04, .55, -1.5], [d * 1.0, .55, -3.1], [d * .8, 1.9, -3.1]] : [[-.55, 1.9, -2.2], [-1.02, 1.1, -2.2], [-1.02, 1.1, -3.6], [-.55, 1.9, -3.6]]), .1); } if (up < 1) { p.fix = 0; for (let i = 0; i < 5; i++) { const z = 3.4 - i * 1.15; if (Math.abs(z - 1.3) > 9) continue; p.ball('#3a5072', 1.02, 1.72, z, .2, .2, .5); } p.fix = 24; for (const z of [-5.4, -4.6, -3.8]) p.ball(belly, rad(z) * .9, 1.15, z, .2, .1); } return p;
}
const VIEWUP = 1.16;

/* ---------- fire ---------- */
const FLAME = ['#8a1f1a', '#d8401e', '#f4801e', '#ffc23a', '#fff0a8'].map(c => rgb(hex(c)));
// one loop of eight pictures: tongues of flame that climb, lick and tear off at the top
function flameLoop(w, h, seed, N = 10) {
  const out = []; for (let f = 0; f < N; f++) { const o = new Uint32Array(w * h), T = f / N, P = 64, n = (x, y) => { const Y = ((y % P) + P) % P, i = Math.floor(x), j = Math.floor(Y), u = x - i, v = Y - j, q = (a, b) => hash((a + seed * 77) * 7919 + (b % P) * 104729) , s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(q(i, j), q(i + 1, j), s), lerp(q(i, j + 1), q(i + 1, j + 1), s), t); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const up = 1 - (y + .5) / h, sway = (n(up * 2 + 9, T * P / 4 * 4 / 4) - .5) * up * w * .5, cx = (x + .5 - w / 2 - sway) / (w / 2), wide = Math.pow(1 - up, .62) * (.9 + .25 * Math.sin(up * 5 + seed)), q = n(x / w * 3.2 + 3, up * -5 * (h / 30) * 0 + y / h * 6 + T * P) * .62 + n(x / w * 7 + 40, y / h * 12 + T * P * 2) * .38; let v = (wide - Math.abs(cx)) * 1.55 + (q - .5) * (1.1 + up * 1.2) - up * .34; if (y > h - 3) v -= (y - h + 3) * .18 * Math.abs(cx); v += BAYER[(y & 3) * 4 + (x & 3)] * .1; const t = v < .1 ? -1 : v < .3 ? 0 : v < .55 ? 1 : v < .85 ? 2 : v < 1.18 ? 3 : 4; if (t >= 0) o[y * w + x] = FLAME[t]; }
    const c = mk(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(o.buffer), w, h), 0, 0); out.push({ cv: c, w, h, ox: w >> 1, oy: h - 3 }); } return out;
}
function glowPix(r, col, peak) { const d = r * 2, c = mk(d, d), g = c.getContext('2d'), im = g.createImageData(d, d), [R, G, B] = hex(col); for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const q = Math.hypot(x + .5 - r, (y + .5 - r) * 1.25) / r, v = clamp(1 - q, 0, 1) ** 2 * peak, a = Math.floor(v * 10 + BAYER[(y & 3) * 4 + (x & 3)] * .9 + .5) / 10, k = (y * d + x) * 4; im.data[k] = R; im.data[k + 1] = G; im.data[k + 2] = B; im.data[k + 3] = clamp(a, 0, 1) * 255; } g.putImageData(im, 0, 0); return c; }
// a billow of smoke: soft lumps lit from the front left, warm underneath where the fire shows through
function smokePix(r, seed, dark, warm) {
  const d = Math.ceil(r * 2.5), c = mk(d, d), g = c.getContext('2d'), im = g.createImageData(d, d), R = rng(seed * 31 + 5), B = []; for (let i = 0; i < 9; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * r * .62; B.push([d / 2 + Math.cos(a) * q, d / 2 + Math.sin(a) * q * .8, r * (.38 + R() * .3)]); } const A = dark ? [66, 56, 66] : [150, 142, 144], L = dark ? [150, 134, 132] : [236, 228, 218];
  for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { let hgt = 0, nx = 0, ny = 0; for (const [bx, by, br] of B) { const u = (x + .5 - bx) / br, v = (y + .5 - by) / br, q = 1 - u * u - v * v; if (q > hgt) { hgt = q; nx = u; ny = v; } } if (hgt <= 0) continue; const n = hnz(x * .5 + seed * 20, y * .5) - .5, b = BAYER[(y & 3) * 4 + (x & 3)], e = clamp(hgt * 2.2 + n * 1.5 + b * .5, 0, 1), k = (y * d + x) * 4, t = clamp(Math.floor((.52 - nx * .34 - ny * .42 + n * .5) * 5 + b * .8 + .5) / 5, 0, 1); if (e < .12) continue; const low = warm ? clamp((y / d - .5) * 1.7, 0, 1) * warm : 0; for (let q = 0; q < 3; q++) im.data[k + q] = lerp(lerp(A[q], L[q], t), [255, 140, 60][q], low); im.data[k + 3] = Math.round(clamp(e, 0, 1) * 5) / 5 * 255; } g.putImageData(im, 0, 0); return { cv: c, w: d, h: d, ox: d / 2, oy: d / 2 };
}

/* ---------- marks left on the ground ---------- */
function blotPix(r, seed, paint, ragged = .5) { const d = r * 2 + 6, c = mk(d, d), g = c.getContext('2d'), im = g.createImageData(d, d), px = new Uint32Array(im.data.buffer); for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) { const q = Math.hypot(x + .5 - d / 2, (y + .5 - d / 2) * 1.08) / r + (hnz(x * .7 + seed * 31, y * .7 + seed * 17) - .5) * ragged + BAYER[(y & 3) * 4 + (x & 3)] * .16; if (q > 1) continue; const v = paint(x, y, q); if (v) px[y * d + x] = v; } g.putImageData(im, 0, 0); return { cv: c, w: d, h: d, ox: d / 2, oy: d / 2 }; }

/* ---------- pixel icons for the buttons ---------- */
const ICONS = {
  dig: ['.......22....', '......2332...', '.....233332..', '....22332.2..', '...2112......', '...11.2......', '..11.........', '.11..........', '11...........'],
  drop: ['....6....', '....6....', '...666...', '...676...', '..66766..', '.6676666.', '.6766666.', '.6766666.', '..66666..', '...666...'],
  home: ['....8......', '...888.9...', '..8888899..', '.888888899.', '88888888888', '.444444444.', '.44554.344.', '.44554.344.', '.44444.344.'],
  tree: ['....e....', '...eee...', '..eefee..', '...eee...', '..eeefe..', '.eefeeee.', '..eeeee..', '.eefeefe.', 'eeeeeeeee', '....1....', '....1....'],
  shelter: ['...2222...', '..232232..', '.23322332.', '2332222332', '2222222222'],
  flame: ['....a....', '...aa..a.', '..aab.aa.', '.aabbaab.', '.abbcbba.', 'aabccbbaa', 'abbcccbba', '.abbcbba.', '..aaaaa..'],
  rain: ['...333....', '.3333333..', '3333333333', '.33333333.', '..6..6..6.', '.6..6..6..'],
  x: ['gg.....gg', 'ggg...ggg', '.ggg.ggg.', '..ggggg..', '...ggg...', '..ggggg..', '.ggg.ggg.', 'ggg...ggg', 'gg.....gg'],
  menu: ['hhhhhhhhh', 'hhhhhhhhh', '.........', 'hhhhhhhhh', 'hhhhhhhhh', '.........', 'hhhhhhhhh', 'hhhhhhhhh'],
  star: ['....d....', '....d....', '...ddd...', 'ddddddddd', '.ddddddd.', '..ddddd..', '..ddddd..', '.ddd.ddd.', '.d.....d.']
};
Object.assign(ICONS, {
  heart: ['.aa...aa.', 'aDDa.aDDa', 'aDiDaDDDa', 'aDDDDDDDa', '.aDDDDDa.', '..aDDDa..', '...aDa...', '....a....'],
  boot: ['.1111....', '.1441....', '.1441....', '.14411...', '.1444111.', '114444441', '111111111', '5.55.55.5'],
  shirt: ['.dd...dd.', 'dddd.dddd', 'ddddddddd', 'd.ddddd.d', '..ddddd..', '..55555..', '..ddddd..', '..ddddd..'],
  hose: ['22......6', '222...6.7', '.2222..66', '..2332.77', '..22226.6', '.12....6.', '11......7'],
  plane: ['....3....', '....3....', '...343...', 'bbbbbbbbb', '.33bbb33.', '....3....', '....3....', '...bbb...'],
  radio: ['.2.......', '.2.......', '.22222...', '.23332...', '.2d2d2...', '.22222...', '.24242...', '.24242...', '.22222...'],
  roll: ['..hhhh...', '.h....h..', 'h......h.', 'h.....hhh', 'h......h.', '.h.......', '..hhhh...'],
  person: ['..bbb..', '..b5b..', '..555..', '.ddddd.', 'd.ddd.d', '..ddd..', '..e.e..', '..e.e..', '.11.11.'],
  paw: ['.1..1.1..', '.1..1.1.1', '1.......1', '..1111...', '.111111..', '11111111.', '.11..11..'],
  crate: ['444444444', '4g4g4g4g4', '444aaa444', '1444a4441', '444aaa444', '4g4g4g4g4', '444444444'],
around: ['a..aa..a.', 'ab.bb.ba.', '.........', 'ab.....ba', 'ab..5..ba', 'ab.....ba', '.........', 'ab.bb.ba.', 'a..aa..a.'],
  gem: ['..77777..', '.7766677.', '776666677', '.7666667.', '..76667..', '...767...', '....7....'],
  chute: ['..aaaaa..', '.agagaga.', 'agagagaga', 'a.a...a.a', '.h.....h.', '..h...h..', '...hdh...', '....d....'],
  gust: ['...33....', '.....3...', '3333333..', '.........', '33333333.', '.......33', '.33333..3', '......33.'],
  bird: ['b.......b', 'bb..c..bb', 'abb.b.bba', '.abbbbba.', '..abcba..', '...aba...', '..ab.ba..', '.a..a..a.'],
  moon: ['..ccc....', '.cc......', 'cc.......', 'cc.....c.', 'cc.......', '.cc...cc.', '..ccccc..'],
  whirl: ['aabbbbbaa', '.aabbbaa.', '..abcba..', '..aabba..', '...aba...', '...ab....', '....b....', '....a....'],
  ember: ['......a..', '.....ab..', '....abb..', '..abbca..', '.abccba..', '.bcccb...', '.abcba...', '..aba....'],
  dice: ['ggggggggg', 'gKgggggKg', 'ggggggggg', 'ggggKgggg', 'ggggggggg', 'gKgggggKg', 'ggggggggg'],
  clover: ['.ff...ff.', 'ffff.ffff', 'ffffeffff', '.ffeeeff.', '...eee...', '.ffeeeff.', 'ffffeffff', 'ffff.eff.', '.ff...ee.'],
  coin: ['..ddddd..', '.dcccccd.', 'dccdddccd', 'dcddd1dcd', 'dcdd1ddcd', 'dcd1111cd', 'dcdd1ddcd', 'dcd1dddcd', '.dbbbbbd.', '..ddddd..'],
  bag: ['...111...', '..1...1..', '.4444444.', '444444444', '445555544', '44d555d44', '444444444', '411111114', '.4444444.'],
  sound: ['....g....', '...gg..g.', 'gggg.g..g', 'gggg..g.g', 'gggg..g.g', 'gggg.g..g', '...gg..g.', '....g....'],
  mute: ['....g....', '...gg....', 'gggg.a.a.', 'gggg..a..', 'gggg..a..', 'gggg.a.a.', '...gg....', '....g....'],
  cup: ['.ddddddd.', 'dcddddddd', 'd.cdddd.d', 'd.cdddd.d', '.ddcddd.', '...ddd...', '....d....', '...ddd...', '..ddddd..'],
  lock: ['..222..', '.2...2.', '.2...2.', 'ddddddd', 'dddKddd', 'dddKddd', 'ddddddd'],
  chip: ['..kkkkk..', '.k777kkk.', 'k7g77kkkk', 'k777kkkkk', 'kk7kkkkjk', 'kkkkkkkjk', 'kkkkkkjjk', '.kkkjjjk.', '..kkkkk..'],
  quake: ['444444444', '4f4f4K4f4', '444KK4444', '11KK11111', '111KKK111', '1111KK111', '111KK1111', '11KK11111'],
  wave: ['....777..', '..77667..', '.7666.77.', '.766...7.', '7666.....', '76666....', '666666677', '666666666'],
  bolt: ['....ddd..', '...ddd...', '..ddd....', '.dddddd..', '...ddd...', '..ddd....', '..dd.....', '.dd......', '.d.......'],
  volcano: ['....b....', '..b.a.b..', '...aba...', '...9a9...', '..99a99..', '..999a9..', '.999aa99.', '999999999'],
  snow: ['....7....', '.7..7..7.', '..7.7.7..', '...777...', '777777777', '...777...', '..7.7.7..', '.7..7..7.', '....7....'],
  chopper: ['333333333', '....2....', '..bbbb...', '.bb77bbbb', 'bbb77b..b', '.bbbbb...', '..2..2...', '.222222..']
});
const ICOL = { D: '#e8442a', i: '#ffc0b0', K: '#1a1422', 1: '#8a5a34', 2: '#9aa4b8', 3: '#e4e8f0', 4: '#a8703c', 5: '#ffd27a', 6: '#3f9fe0', 7: '#c8f0ff', 8: '#b8402a', 9: '#8a8078', a: '#d8401e', b: '#ff9a2a', c: '#fff0a8', d: '#ffc23a', e: '#3a8038', f: '#6ab854', g: '#f4e4bc', h: '#ffc23a', j: '#12788c', k: '#5af0e0' };
function iconPix(rows, ink = '#1a1422') { const w = Math.max(...rows.map(r => r.length)) + 2, h = rows.length + 2, c = mk(w, h), g = c.getContext('2d'), on = (x, y) => { const q = rows[y - 1]?.[x - 1]; return q && q !== '.' ? q : 0; }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = on(x, y); if (q) g.fillStyle = ICOL[q]; else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) g.fillStyle = ink; else continue; g.fillRect(x, y, 1, 1); } return c; }

/* ---------- paint it all, a little at a time, so the loading bar keeps moving ---------- */
function* paintAll() {
  const fin = p => p.done();
  ART.tree = []; for (let v = 0; v < 6; v++) { ART.tree.push(fin(pinePix(v, [1, .84, 1.08, .92, .76, 1][v]))); yield; } for (let v = 0; v < 2; v++) { ART.tree.push(fin(crownPix(v))); yield; } ART.tree.push(fin(crownPix(5, 1))); yield;
  ART.hot = ART.tree.map(s => scorch(s, .36)); yield; ART.dead = ART.tree.map(s => scorch(s, .8)); yield; ART.snag = [0, 1, 2, 3].map(v => fin(snagPix(v))); ART.stump = fin(stumpPix(0)); yield;
  ART.floor = {}; for (const k in FLOOR) { const [f, w, h] = FLOOR[k]; ART.floor[k] = [0, 1].map(v => { const p = new Pix(w, h, PPM, w / 2, h * .68, DP); f(p, rng(v * 71 + k.length * 9 + 3)); return fin(p); }); } yield;
  ART.cabin = []; for (let v = 0; v < 3; v++) { ART.cabin.push(fin(cabinPix(v))); yield; } ART.tower = fin(towerPix()); ART.ruin = fin(ruinPix(1)); ART.shelter = fin(shelterPix()); yield;
  ART.plane = {}; yield;
  ART.flame = { s: [], m: [], l: [] }; for (let v = 0; v < 3; v++) { ART.flame.s.push(flameLoop(13, 15, v + 1)); ART.flame.m.push(flameLoop(20, 30, v + 11)); yield; ART.flame.l.push(flameLoop(26, 46, v + 21)); yield; }
  ART.glow = glowPix(30, '#ff7a1a', .42); ART.glowBig = glowPix(54, '#ff8a2a', .3); ART.lamp = glowPix(40, '#ffc87a', .5); yield;
  ART.smoke = [10, 15, 21].map(r => [0, 1, 2].map(v => smokePix(r, v + r, 0, 0))); yield; ART.smoke2 = [10, 15, 21].map(r => [0, 1, 2].map(v => smokePix(r, v + r + 40, 1, .8))); yield;
  const ash = [0, 1, 2, 3, 4, 5].map(v => rgb(hex(['#2e262c', '#3a3034', '#241e26', '#463c3e', '#544a4a', '#6e6664'][v])));
  ART.char = [0, 1, 2, 3, 4, 5].map(s => blotPix(10, s + 1, (x, y) => { const r = hash(x * 7919 + y * 104729 + s * 331), n = hnz(x * .5 + s * 9, y * .5); return ash[r > .988 ? 5 : r > .94 ? 4 : n > .62 ? 3 : n > .48 ? 1 : n > .34 ? 0 : 2]; }, .6));
  const soil = ['#6e4a30', '#8a6240', '#a07850', '#5a3c2a', '#c09a6a'].map(c => rgb(hex(c))); ART.line = [0, 1, 2, 3, 4, 5].map(s => blotPix(8, s + 20, (x, y, q) => { const r = hash(x * 7919 + y * 104729 + s * 77), n = hnz(x * .8 + s * 5, y * .8); return q > .84 ? soil[3] : soil[r > .95 ? 4 : r < .07 ? 3 : n > .58 ? 2 : n > .36 ? 1 : 0]; }, .4));
  ART.wet = [0, 1, 2, 3].map(s => blotPix(9, s + 40, (x, y, q) => { const r = hash(x * 7919 + (y >> 1) * 104729 + s * 77); return r > .95 && q < .8 ? 0xa0f0d8b0 : (x + y & 1) || q < .6 ? 0x70502c0e : 0; }, .6)); yield;
  ART.icon = {}; for (const k in ICONS) ART.icon[k] = iconPix(ICONS[k]);
}
// aeroplanes are painted the first time a heading is needed, to the nearest sixteenth of a turn
function planeAt(kind, yaw, ppm) { const n = 32, k = ((Math.round(yaw / 6.28319 * n) % n) + n) % n, key = kind + k + '/' + ppm; return ART.plane[key] || (ART.plane[key] = planePix(kind, k / n * 6.28319, ppm).done()); }
