/* One run: one life, one clock, and no stops. What you can pick up as you go, and what is kept for good. */
/* Every upgrade is one small step, the first one too, and they all stack. geo(a, r, n) is what n of them come to: the first gives a, and each one
   after gives r times the one before, so more always helps and nothing ever makes you safe for good. FX is used by the game itself and by the
   words on the cards, so they always agree. */
const geo = (a, r, n) => a * (1 - r ** n) / (1 - r), pc = x => Math.round(x * 100) + '%', num1 = x => String(Math.round(x * 10) / 10), num2 = x => String(Math.round(x * 100) / 100);
const FX = {
  boots: n => geo(.04, .955, n), bark: n => Math.round(geo(10, .97, n)), shirt: n => 1 - (.2 + .8 * .88 ** n), wool: n => 1 - (.1 + .9 * .87 ** n), pack: n => 7 + 5.2 * .91 ** n, magnet: n => 17 + geo(5.5, .96, n),
  feet: n => 1 - .84 ** n, spring: n => 1 + Math.floor(n / 4), rest: n => .8 + .9 * .9 ** n, steam: n => 28 + geo(7, .94, Math.max(0, n - 1)), glide: n => 2.8 + geo(.32, .9, n), luck: n => 2 + n / 4, clover: n => geo(.14, .965, n),
  dog: n => 60 + geo(22, .94, Math.max(0, n - 1)), wind2: n => geo(.085, .93, n), radio: n => geo(.6, .9, n), cloud: n => 30 + geo(7.5, .93, Math.max(0, n - 1)), anchor: n => 1 - .75 ** n, phoenix: n => Math.min(.9, .3 + .1 * n), hydrant: n => geo(.45, .88, n)
};
const UP = { // rare: 0 common, 1 rare, 2 one of a kind. kind is a word for what it does, fx says what n of them come to
  boots: { kind: 'speed', say: 'You run faster', icon: 'boot', rare: 0, fx: n => pc(FX.boots(n)) + ' faster' },
  bark: { kind: 'health', say: 'You have more health', icon: 'heart', rare: 0, fx: n => 100 + FX.bark(n) + ' health' },
  shirt: { kind: 'heat', say: 'Flames and lava hurt less', icon: 'shirt', rare: 0, fx: n => pc(FX.shirt(n)) + ' less' },
  wool: { kind: 'cold', say: 'You freeze more slowly', icon: 'snow', rare: 0, fx: n => pc(FX.wool(n)) + ' slower' },
  pack: { kind: 'parachute', say: 'The chute is ready sooner', icon: 'chute', rare: 0, fx: n => num1(FX.pack(n)) + ' s' },
  magnet: { kind: 'XP', say: 'XP orbs fly to you from further off', icon: 'chip', rare: 0, fx: n => num1(FX.magnet(n) / 12) + ' m' },
  clover: { kind: 'luck', say: 'Better upgrades turn up more often', icon: 'clover', rare: 0, fx: n => '+' + pc(FX.clover(n)) + ' luck' },
  shelter: { kind: 'shield', say: 'Half a shield. Two halves make one, and it takes a whole hit', icon: 'shelter', rare: 0 },
  lunch: { kind: 'food', say: 'Heal 25 right now', icon: 'heart', rare: 0 },
  feet: { kind: 'footing', say: 'Rough ground slows you less, and you climb faster', icon: 'boot', rare: 1, fx: n => pc(FX.feet(n)) + ' less' },
  spring: { kind: 'roll', say: 'Shorter rest after a roll. Every fourth one adds a roll', icon: 'roll', rare: 1, max: 20, fx: n => `${num2(FX.rest(n))} s${n % 4 ? '' : `, ${FX.spring(n)} rolls`}` },
  steam: { kind: 'steam', say: 'A roll puts out fire and lava round you', icon: 'roll', rare: 1, fx: n => num1(FX.steam(n) / 12) + ' m' },
  glide: { kind: 'glide', say: 'You glide for longer', icon: 'chute', rare: 1, fx: n => num1(FX.glide(n)) + ' s' },
  luck: { kind: 'choices', say: 'A chance of one more upgrade to choose from', icon: 'dice', rare: 1, max: 8, fx: n => n % 4 ? `${pc(n % 4 / 4)} for ${3 + (n >> 2)} cards` : `${2 + n / 4} cards` },
  dog: { kind: 'dog', say: 'A good dog who fetches XP orbs', icon: 'paw', rare: 1, more: 'Cinder runs faster and looks further', fx: n => num1(FX.dog(n) / 12) + ' m' },
  wind2: { kind: 'last legs', say: 'Run faster below a third of your health', icon: 'gust', rare: 1, fx: n => pc(FX.wind2(n)) + ' faster' },
  radio: { kind: 'warning', say: 'Every warning lasts longer', icon: 'radio', rare: 1, fx: n => num1(FX.radio(n)) + ' s longer' },
  cloud: { kind: 'rain', say: 'It follows you and rains on fire and lava', icon: 'rain', rare: 2, more: 'The rain reaches further', fx: n => num1(FX.cloud(n) / 12) + ' m' },
  anchor: { kind: 'weight', say: 'Wind, twisters and waves push and hurt you less', icon: 'whirl', rare: 2, fx: n => pc(FX.anchor(n)) + ' less' },
  phoenix: { kind: 'life', say: 'When you fall, you get up again once', icon: 'bird', rare: 2, more: 'One more life, and you get up with more health', fx: n => { const q = n - (run ? run.phoenix || 0 : 0); return `${q} ${q === 1 ? 'life' : 'lives'} at ${pc(FX.phoenix(n))}`; } },
  hydrant: { kind: 'healing', say: 'You heal a little all the time', icon: 'drop', rare: 2, fx: n => num2(FX.hydrant(n)) + ' a second' }
};
for (const k in UP) { UP[k].name = nameOf(k, -1); UP[k].max = UP[k].max || 99; }
const GEAR = { boots: 5, bark: 5, shirt: 5, wool: 6, pack: 6, magnet: 6, clover: 6, shelter: 2, feet: 7, spring: 5, steam: 5, glide: 6, luck: 4, dog: 5, wind2: 5, radio: 5, cloud: 5, anchor: 8, phoenix: 1, hydrant: 4 }, OLDGEAR = { boots: 3, bark: 3, shirt: 3, wool: 5, pack: 4, magnet: 4, clover: 4, feet: 6, spring: 4, steam: 4, glide: 5, luck: 4, dog: 4, wind2: 4, radio: 4, cloud: 4, anchor: 8, phoenix: 1, hydrant: 3 }; // how many steps one piece of shop gear starts you with, and what one old big step is worth in small ones
/* Gear keeps up with you: every minute, for the first ten, each piece you carried in gets a step better by itself, so it is worth as much late in a
   run as at the start. A shelter gives half a shield a minute, a mountain spring grows every other
   minute, and a phoenix gives one more life every five. */
const GROW = 60, GROWS = 10; function growGear() {
  const n = Math.floor(run.secs / GROW); if (n <= (run.grown || 0)) return; run.grown = n; if (n > GROWS) return; let any = 0; for (const k of run.gear || []) { if (!UP[k]) continue; if (k === 'shelter') { run.half = run.half ? 0 : 1; if (!run.half) run.shield++; any = 1; } else if (k === 'phoenix' && n % 5 || k === 'hydrant' && n % 2) continue; else if (has(k) < UP[k].max) { const was = maxHp(); run.up[k] = (run.up[k] || 0) + 1; if (k === 'bark') heal(maxHp() - was); any = 1; } }
  if (any) { toast('YOUR GEAR GREW STRONGER', 'good', 2.4); sfx('good'); G.me.glow = Math.max(G.me.glow || 0, .8); keepRun(); UI.dirty = true; }
}
const stackOf = k => { const n = has(k), f = UP[k].fx; return !f ? null : n ? [`Now ${f(n)}`, `next ${f(n + 1)}`] : [`Gives ${f(1)}`]; }; // what you have, and what one more makes it
const GEARSAY = { boots: 'You run #', bark: 'You start with #', shirt: 'Flames and lava hurt #', wool: 'You freeze #', pack: 'The chute is ready in #', magnet: 'XP orbs fly to you from # off', clover: '#, so better upgrades turn up', shelter: 'A whole shield. It takes one hit for you', feet: 'Trees, brush and rock slow you #', spring: 'You have #', steam: 'A roll puts out fire and lava within #', glide: 'You glide for #', luck: '# to choose from each time', dog: 'A good dog who fetches XP orbs within #', wind2: 'Run # below a third of your health', radio: 'Every warning lasts #', cloud: 'It follows you and rains on fire and lava within #', anchor: 'Wind, twisters and waves push and hurt you #', phoenix: 'When you fall, you get up again: #', hydrant: 'You heal # all the time' };
const gearWords = k => { const u = UP[k], n = Math.min(u.max, GEAR[k] * (packed(k) + 1)); return GEARSAY[k].replace('#', k === 'spring' ? `${FX.spring(n)} rolls, and rest ${num2(FX.rest(n))} s after one` : u.fx ? u.fx(n) : ''); }; // what the shop says you would start with
/* Luck. Out of a hundred cards, about one is one of a kind and a fifth are rare, or more the further you get. Each clover raises both. */
const luckNow = () => FX.clover(has('clover')), oddsNow = () => { const l = luckNow(), two = .01 * (1 + l); return [two, Math.min(.5, (.18 + Math.min(.1, run.lvl * .012)) * (1 + l * .5))]; };
function PRICE(k) { return k === 'lunch' ? 0 : ({ shelter: 60, bark: 50, boots: 50, clover: 60 })[k] || [40, 120, 600][UP[k].rare]; } // in coins
const RARE = [['Common', '#8a5a34', '#e8c88a'], ['Rare', '#1c5a78', '#7fd8f4'], ['One of a kind', '#8a3ab0', '#ffc23a']];
const KEY = 'smokejumper1'; let save = { v: 4, sound: 1, seen: 0, rec: null, run: null, stars: [], gear: {}, coins: 0, pack: [], owned: {}, slots: 2 }; // the key keeps its first name, so nothing anyone earned is lost
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && typeof q === 'object' && !Array.isArray(q)) save = { ...save, ...q }; } catch {}
{ // records from every earlier version are read in, and a parachute that was ever yours stays yours
  const r = save.rec && typeof save.rec === 'object' && !Array.isArray(save.rec) ? save.rec : {}, num = k => Number.isFinite(+r[k]) ? +r[k] : 0, told = Array.isArray(r.told) ? r.told.filter(k => CHUTES[k]) : []; let own = Array.isArray(r.own) ? r.own.filter(k => CHUTES[k]) : null;
  const marks = Number.isFinite(r.marks) ? r.marks : Math.min(5, Math.floor(num('rings') / 8)), vet = r.vet || (Array.isArray(save.stars) && save.stars.some(s => s > 0)) ? 1 : 0;
  if (!own) { const b = num('best'); own = [...new Set([...told, ...[['firebird', b >= 2 || vet], ['gull', b >= 4 || vet], ['tiger', num('saved') >= 12], ['rays', marks >= 5], ['night', num('night') >= 1], ['gold', num('boss') >= 1]].filter(q => q[1]).map(q => q[0]), ...(CHUTES[r.chute] ? [r.chute] : [])])].filter(k => k !== 'classic'); }
  save.rec = { ...r, runs: num('runs'), time: num('time'), dist: num('dist'), lived: num('lived'), earned: num('earned'), by: r.by && typeof r.by === 'object' && !Array.isArray(r.by) ? r.by : {}, most: num('most'), dark: num('dark'), walls: num('walls'), tops: num('tops'), flares: num('flares'), marks, vet, own, told: [...new Set([...told, ...own])], chute: CHUTES[r.chute] ? r.chute : 'classic' }; delete save.rec.rings; save.v = 4; save.coins = Number.isFinite(save.coins) && save.coins > 0 ? Math.floor(save.coins) : 0; save.slots = [2, 3, 4, 5].includes(save.slots) ? save.slots : 2; // gear from the shop used to last one run. Now it is kept, so whatever was packed, for the next run or for one still going on, is yours from here on
  const isGear = k => typeof k === 'string' && Object.hasOwn(UP, k) && PRICE(k) > 0, o = save.owned && typeof save.owned === 'object' && !Array.isArray(save.owned) ? save.owned : {}; let bag = Array.isArray(save.pack) ? save.pack.filter(isGear) : []; save.owned = {}; for (const k in o) if (isGear(k) && o[k] >= 1) save.owned[k] = Math.min(9, Math.floor(o[k]));
  if (save.kept !== 1) { save.kept = 1; if (save.run && Array.isArray(save.run.gear)) bag = [...save.run.gear.filter(isGear), ...bag]; } for (const k of bag) save.owned[k] = Math.max(save.owned[k] || 0, bag.filter(q => q === k).length); save.pack = bag.slice(0, save.slots); delete save.cheap; delete save.pv;
}
const rec = save.rec; let run = null; const goodRun = q => q && typeof q === 'object' && q.v === 4 && q.up && typeof q.up === 'object' && Object.keys(q.up).every(k => UP[k] && q.up[k] > 0) && ['secs', 'dist', 'hp', 'lvl', 'chips', 'shield', 'lived'].every(k => Number.isFinite(q[k]) && q[k] >= 0) && q.hp > 0;
if (save.run && save.run.up && typeof save.run.up === 'object') delete save.run.up.mate; // you jump alone now
if (!goodRun(save.run)) save.run = null;
save.crew = Array.isArray(save.crew) ? [...new Set(save.crew.filter(k => typeof k === 'string' && Object.hasOwn(CHARS, k)))] : []; if (!ownsWho(save.who) || typeof save.who !== 'string') save.who = 'rookie';
if (save.run && !save.run.inc) { for (const k in save.run.up) save.run.up[k] = Math.min(UP[k].max, save.run.up[k] * (OLDGEAR[k] || 1)); save.run.used = Object.fromEntries(Object.keys(save.run.up).map(k => [k, [-1]])); save.run.inc = 1; } // a run from before upgrades came in small steps keeps all it had
if (save.run && !save.run.pace) { let xp = 7 * save.run.lvl + save.run.lvl ** 2, l = 0; while (xp >= 14 + l * 7) xp -= 14 + l++ * 7; save.run.lvl = l; save.run.pace = 1; save.run.grown = Math.floor(save.run.secs / GROW); } // a run from before levels cost more is counted again the new way, and keeps every upgrade
const has = k => run ? (run.up[k] || 0) + headStart(k) : 0; // what you picked up, and what your character starts with
const chuteOpen = id => id === 'classic' || rec.own.includes(id) || !!({ firebird: rec.time >= 90, gull: rec.time >= 240, tiger: rec.lived >= 30, rays: rec.walls + 5 * Math.max(rec.marks, rec.flares) >= 25, /* precise landings and flares, which older versions counted, are still worth five walls each */ night: rec.dark >= 1, gold: rec.most >= 3 })[id];
const newChute = () => Object.keys(CHUTES).find(id => id !== 'classic' && chuteOpen(id) && !rec.told.includes(id)); // one you have earned but not been shown
const maxHp = () => 100 + FX.bark(has('bark')), chipsFor = l => 14 + l * 7, roll = n => Math.floor(Math.random() * n);
function startRun() { if (save.run) bank(save.run); run = { v: 4, secs: 0, dist: 0, hp: 100, up: {}, lvl: 0, chips: 0, shield: 0, lived: 0, kinds: {}, sim: 100 + roll(900), coins: 0, got: 0, byTime: 0, byUp: 0, inc: 1, pace: 1, grown: 0, sea: 0, used: {}, who: save.who, gear: save.pack.slice() }; for (const k of save.pack) { useName(k); if (k === 'shelter') run.shield++; else run.up[k] = Math.min(UP[k].max, (run.up[k] || 0) + GEAR[k]); } run.hp = maxHp(); rec.runs++; save.run = null; save.seen = 1; keep(); beginJump(); }
function resumeRun() { run = { kinds: {}, sim: 100 + roll(900), coins: 0, got: 0, byTime: 0, byUp: 0, gear: [], ...save.run }; beginJump(); }
function keepRun() { if (run && run.hp > 0 && run.secs > 3) { save.run = { ...run, hp: Math.max(1, Math.round(run.hp)) }; keep(); } } // so a phone that closes the app doesn't end your run
function dealUps(n) { const out = [], [two, one] = oddsNow(), pool = Object.keys(UP).filter(u => has(u) < UP[u].max && !(u === 'lunch' && run.hp > maxHp() * .7) && !(u === 'shelter' && run.shield > 2)); let g = 0; while (out.length < n && g++ < 300) { const x = Math.random(), want = run.lvl < 2 ? 0 : x < two ? 2 : x < two + one ? 1 : 0, c = pool.filter(u => !out.includes(u) && UP[u].rare === want); if (c.length) out.push(c[roll(c.length)]); } return out; }
function takeUp(k, name = useName(k)) { if (k === 'lunch') heal(25); else if (k === 'shelter') { run.half = run.half ? 0 : 1; if (!run.half) run.shield++; } else { const was = maxHp(); run.up[k] = (run.up[k] || 0) + 1; if (k === 'bark') heal(maxHp() - was); } run.got++; let pay = upPay(run.got); pay = earn(pay); run.byUp += pay; sfx('good'); toast(`${name.toUpperCase()}! +${pay} COINS`, 'good', 1.8); keepRun(); }
/* Coins. Every ten seconds alive pays, and each minute pays more than the last; every upgrade pays too, a little more the further you are.
   They are spent on gear and on a bigger bag, and both are yours for good: every run starts with what is in the bag. */
const PAYEVERY = 10, timePay = s => 2 * (1 + Math.floor((s - .01) / 60)), upPay = n => 5 + Math.floor((n - 1) / 3);
function earn(n) { const q = n * buff('coin') + (run.odd || 0); n = Math.floor(q + 1e-9); run.odd = q - n; run.coins += n; G.coinT = G.t; G.coinN = n; return n; }
function payTime() { const n = Math.floor(run.secs / PAYEVERY); if (n > (run.paid || 0)) { run.paid = n; const p = earn(timePay(run.secs)); run.byTime += p; sfx('coin'); } }
function bank(r) { const n = Number.isFinite(r.coins) && r.coins > 0 ? Math.floor(r.coins) : 0; save.coins += n; rec.earned += n; r.coins = 0; return n; }
const SLOTS = { 2: 200, 3: 500, 4: 1200 }, slotPrice = () => SLOTS[save.slots] || 0;
const packed = k => save.pack.filter(q => q === k).length;
const owned = k => save.owned[k] || 0, spare = k => owned(k) - packed(k), mostOf = k => UP[k].rare === 2 ? 1 : Math.min(3, Math.floor(UP[k].max / GEAR[k])); // how many you have, how many of them are at home, and how many you can have
const noBuy = k => owned(k) >= mostOf(k) ? 'You have the most you can own' : save.coins < PRICE(k) ? `You need ${PRICE(k) - save.coins} more coins` : ''; // why you can't, if you can't
function pack(k) { if (spare(k) < 1 || save.pack.length >= save.slots) return 0; save.pack.push(k); keep(); return 1; }
function buyUp(k) { if (noBuy(k)) return 0; save.coins -= PRICE(k); save.owned[k] = owned(k) + 1; if (!pack(k)) keep(); return 1; } // it goes in the bag if there is room
function unpack(i) { if (!save.pack[i]) return; save.pack.splice(i, 1); keep(); } // left at home, and still yours
function buySlot() { const p = slotPrice(); if (!p || save.coins < p) return 0; save.coins -= p; save.slots++; keep(); return 1; }
function heal(n) { const was = run.hp; run.hp = Math.min(maxHp(), run.hp + n); if (G.mode === 'live' && run.hp - was >= 1) pop(`+${Math.round(run.hp - was)}`, G.me.x, G.me.y - 30, '#8fe8a0'); }
