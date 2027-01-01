/* One run: one life, one clock, and no stops. What you can pick up as you go, and what is kept for good. */
/* Every upgrade stacks. geo(a, r, n) is what n of them come to: the first gives a, and each one after gives r times the one before, so more
   always helps and nothing ever makes you safe for good. FX is used by the game itself and by the words on the cards, so they always agree. */
const geo = (a, r, n) => a * (1 - r ** n) / (1 - r), pc = x => Math.round(x * 100) + '%', num1 = x => String(Math.round(x * 10) / 10);
const FX = {
  boots: n => geo(.09, .9, n), bark: n => Math.round(geo(25, .92, n)), shirt: n => 1 - (.2 + .8 * .6875 ** n), wool: n => 1 - (.1 + .9 * .5 ** n), pack: n => 7 + 5.2 * .7 ** n, magnet: n => 17 + geo(20, .85, n),
  feet: n => geo(.08, .85, Math.max(0, n - 1)), spring: n => 1 + n, steam: n => 46 + geo(14, .8, Math.max(0, n - 1)), glide: n => 2.8 + geo(1.3, .55, n), luck: n => 2 + n, clover: n => geo(.5, .88, n),
  dog: n => 120 + geo(40, .8, Math.max(0, n - 1)), wind2: n => geo(.3, .75, n), radio: n => geo(2, .65, n), cloud: n => 50 + geo(16, .8, Math.max(0, n - 1)), anchor: n => .7 * (1 - .6 ** Math.max(0, n - 1)), hydrant: n => geo(1.2, .6, n)
};
const UP = { // rare: 0 common, 1 rare, 2 one of a kind. fx says what n of them come to
  boots: { name: 'Trail boots', say: 'Run 9% faster', icon: 'boot', rare: 0, max: 99, more: 'Run faster still', fx: n => pc(FX.boots(n)) + ' faster' },
  bark: { name: 'Tough as bark', say: '25 more health', icon: 'heart', rare: 0, max: 99, more: 'Even more health', fx: n => 100 + FX.bark(n) + ' health' },
  shirt: { name: 'Fire shirt', say: 'Flames and lava hurt 25% less', icon: 'shirt', rare: 0, max: 99, more: 'Flames and lava hurt even less', fx: n => pc(FX.shirt(n)) + ' less' },
  wool: { name: 'Wool socks', say: 'You freeze more slowly', icon: 'snow', rare: 0, max: 99, fx: n => pc(FX.wool(n)) + ' slower' },
  pack: { name: 'Quick pack', say: 'The chute is ready sooner', icon: 'chute', rare: 0, max: 99, fx: n => num1(FX.pack(n)) + ' s' },
  magnet: { name: 'Magnet', say: 'XP orbs fly to you from further off', icon: 'chip', rare: 0, max: 99, fx: n => num1(FX.magnet(n) / 12) + ' m' },
  clover: { name: 'Lucky clover', say: 'Better upgrades turn up more often', icon: 'clover', rare: 0, max: 99, fx: n => '+' + pc(FX.clover(n)) + ' luck' },
  shelter: { name: 'Fire shelter', say: 'A shield that takes one hit', icon: 'shelter', rare: 0, max: 99 },
  lunch: { name: 'Hot lunch', say: 'Heal 50 right now', icon: 'heart', rare: 0, max: 99 },
  feet: { name: 'Light feet', say: 'Trees, rock and water never slow you', icon: 'boot', rare: 1, max: 99, more: 'Run faster through trees, rock and water', fx: n => pc(FX.feet(n)) + ' faster' },
  spring: { name: 'Extra roll', say: 'One more roll before you need a rest', icon: 'roll', rare: 1, max: 5, fx: n => FX.spring(n) + ' rolls' },
  steam: { name: 'Steam roll', say: 'A roll puts out fire and lava round you', icon: 'roll', rare: 1, max: 99, more: 'The steam reaches further', fx: n => num1(FX.steam(n) / 12) + ' m' },
  glide: { name: 'Big wing', say: 'You glide for longer', icon: 'chute', rare: 1, max: 99, fx: n => num1(FX.glide(n)) + ' s' },
  luck: { name: 'More choices', say: 'One more upgrade to choose from', icon: 'dice', rare: 1, max: 2, fx: n => FX.luck(n) + ' choices' },
  dog: { name: 'Cinder the dog', say: 'A good dog who fetches XP orbs', icon: 'paw', rare: 1, max: 99, more: 'Cinder runs faster and looks further', fx: n => num1(FX.dog(n) / 12) + ' m' },
  wind2: { name: 'Second wind', say: 'Run faster below a third of your health', icon: 'gust', rare: 1, max: 99, fx: n => pc(FX.wind2(n)) + ' faster' },
  radio: { name: 'Early warning', say: 'Every warning lasts longer', icon: 'radio', rare: 1, max: 99, fx: n => num1(FX.radio(n)) + ' s longer' },
  cloud: { name: 'Pet rain cloud', say: 'It follows you and rains on fire and lava', icon: 'rain', rare: 2, max: 99, more: 'The rain reaches further', fx: n => num1(FX.cloud(n) / 12) + ' m' },
  anchor: { name: 'Lead boots', say: 'No wind or twister can move you', icon: 'whirl', rare: 2, max: 99, more: 'Twisters and floods hurt you less', fx: n => pc(FX.anchor(n)) + ' less' },
  phoenix: { name: 'Phoenix', say: 'Once, when you fall, you get up again', icon: 'bird', rare: 2, max: 99, more: 'Get up again one more time', fx: n => { const q = n - (run ? run.phoenix || 0 : 0); return q + (q === 1 ? ' life left' : ' lives left'); } },
  hydrant: { name: 'Mountain spring', say: 'You heal a little all the time', icon: 'drop', rare: 2, max: 99, fx: n => num1(FX.hydrant(n)) + ' a second' }
};
const stackOf = k => { const n = has(k), f = UP[k].fx; return !n || !f ? null : f(n).startsWith('0%') ? [`Next ${f(n + 1)}`] : [`Now ${f(n)}`, `next ${f(n + 1)}`]; }; // what you have, and what one more makes it
/* Luck. Out of a hundred cards, about one is one of a kind and a fifth are rare, or more the further you get. Each clover raises both. */
const luckNow = () => FX.clover(has('clover')), oddsNow = () => { const l = luckNow(), two = .01 * (1 + l); return [two, Math.min(.5, (.18 + Math.min(.1, run.lvl * .006)) * (1 + l * .5))]; };
function PRICE(k) { return k === 'lunch' ? 0 : ({ shelter: 60, bark: 50, boots: 50, clover: 60 })[k] || [40, 120, 600][UP[k].rare]; } // in coins
const RARE = [['Common', '#8a5a34', '#e8c88a'], ['Rare', '#1c5a78', '#7fd8f4'], ['One of a kind', '#8a3ab0', '#ffc23a']];
const KEY = 'smokejumper1'; let save = { v: 4, sound: 1, seen: 0, rec: null, run: null, stars: [], gear: {}, coins: 0, pack: [], slots: 2 }; // the key keeps its first name, so nothing anyone earned is lost
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && typeof q === 'object' && !Array.isArray(q)) save = { ...save, ...q }; } catch {}
{ // records from every earlier version are read in, and a parachute that was ever yours stays yours
  const r = save.rec && typeof save.rec === 'object' && !Array.isArray(save.rec) ? save.rec : {}, num = k => Number.isFinite(+r[k]) ? +r[k] : 0, told = Array.isArray(r.told) ? r.told.filter(k => CHUTES[k]) : []; let own = Array.isArray(r.own) ? r.own.filter(k => CHUTES[k]) : null;
  const marks = Number.isFinite(r.marks) ? r.marks : Math.min(5, Math.floor(num('rings') / 8)), vet = r.vet || (Array.isArray(save.stars) && save.stars.some(s => s > 0)) ? 1 : 0;
  if (!own) { const b = num('best'); own = [...new Set([...told, ...[['firebird', b >= 2 || vet], ['gull', b >= 4 || vet], ['tiger', num('saved') >= 12], ['rays', marks >= 5], ['night', num('night') >= 1], ['gold', num('boss') >= 1]].filter(q => q[1]).map(q => q[0]), ...(CHUTES[r.chute] ? [r.chute] : [])])].filter(k => k !== 'classic'); }
  save.rec = { ...r, runs: num('runs'), time: num('time'), dist: num('dist'), lived: num('lived'), earned: num('earned'), by: r.by && typeof r.by === 'object' && !Array.isArray(r.by) ? r.by : {}, most: num('most'), dark: num('dark'), flares: num('flares'), marks, vet, own, told: [...new Set([...told, ...own])], chute: CHUTES[r.chute] ? r.chute : 'classic' }; delete save.rec.rings; save.v = 4; save.coins = Number.isFinite(save.coins) && save.coins > 0 ? Math.floor(save.coins) : 0; save.slots = [2, 3, 4, 5].includes(save.slots) ? save.slots : 2; save.pack = Array.isArray(save.pack) ? save.pack.filter(k => UP[k] && PRICE(k)).slice(0, save.slots) : [];
  if (save.pv !== 1) { save.pv = 1; save.cheap = save.pack.filter(k => UP[k].rare === 2).length; } // packed when one of a kinds cost 300
}
const rec = save.rec; let run = null; const goodRun = q => q && typeof q === 'object' && q.v === 4 && q.up && typeof q.up === 'object' && Object.keys(q.up).every(k => UP[k] && q.up[k] > 0) && ['secs', 'dist', 'hp', 'lvl', 'chips', 'shield', 'lived'].every(k => Number.isFinite(q[k]) && q[k] >= 0) && q.hp > 0;
if (save.run && save.run.up && typeof save.run.up === 'object') delete save.run.up.mate; // you jump alone now
if (!goodRun(save.run)) save.run = null;
const has = k => run && run.up[k] || 0;
const chuteOpen = id => id === 'classic' || rec.own.includes(id) || !!({ firebird: rec.time >= 90, gull: rec.time >= 240, tiger: rec.lived >= 30, rays: rec.marks >= 5 || rec.flares >= 5, night: rec.dark >= 1, gold: rec.most >= 3 })[id];
const newChute = () => Object.keys(CHUTES).find(id => id !== 'classic' && chuteOpen(id) && !rec.told.includes(id)); // one you have earned but not been shown
const maxHp = () => 100 + FX.bark(has('bark')), chipsFor = l => 10 + l * 3, roll = n => Math.floor(Math.random() * n);
function startRun() { if (save.run) bank(save.run); run = { v: 4, secs: 0, dist: 0, hp: 100, up: {}, lvl: 0, chips: 0, shield: 0, lived: 0, kinds: {}, sim: 100 + roll(900), coins: 0, got: 0, byTime: 0, byUp: 0, gear: save.pack.slice() }; for (const k of save.pack) if (k === 'shelter') run.shield++; else run.up[k] = has(k) + 1; save.pack = []; save.cheap = 0; run.hp = maxHp(); rec.runs++; save.run = null; save.seen = 1; keep(); beginJump(); }
function resumeRun() { run = { kinds: {}, sim: 100 + roll(900), coins: 0, got: 0, byTime: 0, byUp: 0, gear: [], ...save.run }; beginJump(); }
function keepRun() { if (run && run.hp > 0 && run.secs > 3) { save.run = { ...run, hp: Math.max(1, Math.round(run.hp)) }; keep(); } } // so a phone that closes the app doesn't end your run
function dealUps(n) { const out = [], [two, one] = oddsNow(), pool = Object.keys(UP).filter(u => has(u) < UP[u].max && !(u === 'lunch' && run.hp > maxHp() * .7) && !(u === 'shelter' && run.shield > 2)); let g = 0; while (out.length < n && g++ < 300) { const x = Math.random(), want = run.lvl < 2 ? 0 : x < two ? 2 : x < two + one ? 1 : 0, c = pool.filter(u => !out.includes(u) && UP[u].rare === want); if (c.length) out.push(c[roll(c.length)]); } return out; }
function takeUp(k) { if (k === 'lunch') heal(50); else if (k === 'shelter') run.shield++; else { const was = maxHp(); run.up[k] = has(k) + 1; if (k === 'bark') heal(maxHp() - was); } run.got++; const pay = upPay(run.got); run.byUp += pay; earn(pay); sfx('good'); toast(`${UP[k].name.toUpperCase()}! +${pay} COINS`, 'good', 1.8); keepRun(); }
/* Coins. Every ten seconds alive pays, and each minute pays more than the last; every upgrade pays too, a little more the further you are.
   They are spent on gear for the next run, which lasts that one run, and on bag slots, which are yours for good. */
const PAYEVERY = 10, timePay = s => 2 * (1 + Math.floor((s - .01) / 60)), upPay = n => 5 + Math.floor((n - 1) / 3);
function earn(n) { run.coins += n; G.coinT = G.t; G.coinN = n; }
function payTime() { const n = Math.floor(run.secs / PAYEVERY); if (n > (run.paid || 0)) { run.paid = n; const p = timePay(run.secs); run.byTime += p; earn(p); sfx('coin'); } }
function bank(r) { const n = Number.isFinite(r.coins) && r.coins > 0 ? Math.floor(r.coins) : 0; save.coins += n; rec.earned += n; r.coins = 0; return n; }
const SLOTS = { 2: 200, 3: 500, 4: 1200 }, slotPrice = () => SLOTS[save.slots] || 0;
const packed = k => save.pack.filter(q => q === k).length;
const noBuy = k => packed(k) >= (UP[k].rare === 2 ? 1 : Math.min(3, UP[k].max)) ? 'You have the most you can pack' : save.pack.length >= save.slots ? 'Your bag is full' : save.coins < PRICE(k) ? `You need ${PRICE(k) - save.coins} more coins` : ''; // why you can't, if you can't
function buyUp(k) { if (noBuy(k)) return 0; save.coins -= PRICE(k); save.pack.push(k); keep(); return 1; }
function unpack(i) { const k = save.pack[i]; if (!k) return; save.pack.splice(i, 1); const old = UP[k].rare === 2 && save.cheap > 0; if (old) save.cheap--; save.coins += old ? 300 : PRICE(k); keep(); } // taken out again before the jump: all of it back
function buySlot() { const p = slotPrice(); if (!p || save.coins < p) return 0; save.coins -= p; save.slots++; keep(); return 1; }
function heal(n) { const was = run.hp; run.hp = Math.min(maxHp(), run.hp + n); if (G.mode === 'live' && run.hp - was >= 1) pop(`+${Math.round(run.hp - was)}`, G.me.x, G.me.y - 30, '#8fe8a0'); }
