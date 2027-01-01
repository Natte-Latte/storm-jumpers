/* How the fire lives. Every burning cell warms the cells round it, most of all the ones downwind; a cell that gets hot enough catches,
   burns through what it has, and leaves ash. Bare ground, rock and water never catch. The country slides along with you, so a cell
   is wiped clean when new land is laid over it, and a fire that is far behind you goes out by itself. */
const FUEL = { [GRASS]: [.62, 3.6, .95], [BRUSH]: [.95, 5, 1.15], [FOREST]: [1.5, 8, 1.4], [YARD]: [1.2, 3.2, .6] }, MOSTFIRE = 260; // how much heat it takes to catch, how many seconds it burns, how much heat it gives
class Fire {
  constructor(L) { const n = N * N; Object.assign(this, { L, K: L.K, st: new Uint8Array(n), heat: new Float32Array(n), left: new Float32Array(n), wet: new Float32Array(n), need: new Float32Array(n).fill(1), age: new Float32Array(n), again: new Float32Array(n).fill(1e9), live: [], T: 0, tickT: 0, dir: 0, pow: .25, toDir: 0, toPow: .25, pace: .55, ash: [], log: [] }); for (let k = 0; k < n; k++) this.wipe(k); }
  wipe(k) { const f = FUEL[this.L.K[k]]; this.st[k] = 0; this.heat[k] = 0; this.wet[k] = 0; this.age[k] = 0; this.need[k] = f ? f[0] * (.72 + Math.random() * .6) : 9; }
  burns(k) { return FUEL[this.K[k]] && this.st[k] === 0; }
  light(k) { if (!this.burns(k) || this.wet[k] > 0 || this.live.length >= MOSTFIRE) return false; this.st[k] = 1; this.left[k] = FUEL[this.K[k]][1] * (.8 + Math.random() * .45); this.age[k] = 0; this.live.push(k); this.log.push(k); return true; }
  douse(k, secs) { this.wet[k] = Math.max(this.wet[k], secs); this.heat[k] = 0; if (this.st[k] === 1) { this.st[k] = 3; this.live = this.live.filter(q => q !== k); return true; } return false; } // 3: put out, half burned
  step(dt) { this.T += dt; const d = Math.atan2(Math.sin(this.toDir - this.dir), Math.cos(this.toDir - this.dir)); this.dir += clamp(d, -dt * 1.1, dt * 1.1); this.pow += clamp(this.toPow - this.pow, -dt * .4, dt * .4); this.tickT += dt; while (this.tickT >= .2) { this.tickT -= .2; this.tick(.2); } }
  tick(dt) {
    const { st, heat, wet, need, K } = this, c = Math.cos(this.dir), s = Math.sin(this.dir), p = this.pow, catching = [], W = Fire.W || (Fire.W = []), me = G.me, ci = me ? Math.floor(me.x / CS) : N / 2, cj = me ? Math.floor(me.y / CS) : N / 2; let q = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const d = Math.hypot(a, b); if (!d || d > 2.3) continue; const al = (a * c + b * s) / d; W[q++] = [a, b, (d < 1.5 ? 1 / d : p > .5 && al > .8 ? .34 : 0) * Math.exp(al * p * 2.3 - p * .7) * .165 * this.pace]; }
    let gone = 0; for (const k of this.live) { if (st[k] !== 1) { gone = 1; continue; } const i = k % N, j = k / N | 0, g = FUEL[K[k]] ? FUEL[K[k]][2] * Math.min(1, .35 + this.age[k] * .45) : 0, far_ = Math.abs(mod(i - ci + N / 2, N) - N / 2) > 41 || Math.abs(mod(j - cj + N / 2, N) - N / 2) > 41; this.age[k] += dt; this.left[k] -= dt; if (this.left[k] <= 0 || far_) { st[k] = 2; gone = 1; this.ash.push(k); continue; }
      for (let e = 0; e < q; e++) { const [a, b, w] = W[e]; if (!w) continue; const t = mod(j + b, N) * N + mod(i + a, N); if (st[t] || !FUEL[K[t]]) continue; if (wet[t] > 0) { wet[t] -= dt * .25 * g; continue; } heat[t] += g * w * dt; if (heat[t] >= need[t]) catching.push(t); } }
    if (gone) this.live = this.live.filter(k => st[k] === 1); for (const t of catching) this.light(t);
    for (let k = (this.sweep = ((this.sweep || 0) + 1) % 5); k < N * N; k += 5) { if (wet[k] > 0) wet[k] = Math.max(0, wet[k] - dt * 5); else if (heat[k] > 0 && !st[k]) heat[k] = Math.max(0, heat[k] - dt * .25); }
  }
}
