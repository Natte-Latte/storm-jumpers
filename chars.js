/* Who you play as. The first is free and the rest are bought once, with coins earned by playing, and kept for good. Each has its own look and
   its own buffs. give is a head start in upgrades, so the cards count on from it; the rest are things no upgrade does. */
const CHARS = {
  rookie: { name: 'Rookie', price: 0, buffs: [['chip', 'Learns fast: orbs give 15% more XP'], ['heart', 'Starts with 110 health, not 100']], give: { bark: 1 }, xp: 1.15,
    helm: '#e8442a', shirt: '#f2be34', pants: '#43683a', skin: '#e8b088', pack: '#c8562a' },
  sprinter: { name: 'Sprinter', price: 300, buffs: [['boot', 'Runs 8% faster'], ['roll', 'Ready to roll again 20% sooner']], run: 1.08, rest: .8,
    hat: 'band', helm: '#ff5aa0', hair: '#2a1c24', shirt: '#2ab8b0', pants: '#2c3458', skin: '#8a5a3c', pack: '#f4f4f0', boot: '#f4f4f0', glove: '#8a5a3c', stripe: '#ff5aa0' },
  ranger: { name: 'Ranger', price: 500, buffs: [['boot', 'Trees, brush and rock slow you 50% less'], ['star', 'Climbs banks without slowing down']], give: { feet: 4 }, climb: 1,
    hat: 'brim', helm: '#8a6a3a', hair: '#a8482a', shirt: '#5a8a3a', pants: '#6a4a34', skin: '#f0c8a0', pack: '#3a5a3a', band: '#3a2a20' },
  prospector: { name: 'Prospector', price: 700, buffs: [['coin', 'Earns 30% more coins'], ['clover', 'Has 28% more luck']], give: { clover: 2 }, coin: 1.3,
    hat: 'lamp', helm: '#3f86d8', shirt: '#b8402e', pants: '#3a62a0', skin: '#e0a078', pack: '#8a5a30', beard: '#e8e0d0', stripe: '#3a62a0' },
  pilot: { name: 'Pilot', price: 900, buffs: [['chute', 'Chute is ready after 10 s, not 12'], ['gust', 'Glides for a second longer']], give: { pack: 5, glide: 4 },
    hat: 'leather', helm: '#6e3e24', shirt: '#a8683a', pants: '#b89a64', skin: '#f0c8a0', pack: '#5a6a42', scarf: '#f4ead0' },
  firefighter: { name: 'Firefighter', price: 1200, buffs: [['flame', 'Fire and lava hurt half as much'], ['drop', 'Rolling puts out fire nearby']], give: { steam: 1 }, heat: .5,
    hat: 'fire', helm: '#f2c21a', shirt: '#34406a', pants: '#34406a', skin: '#9a6644', pack: '#d8402e', bands: '#e8f05a', coat: 1, glove: '#e8a03a' },
  medic: { name: 'Medic', price: 1600, buffs: [['heart', 'Heals a little all the time'], ['bird', 'Heals 10 more after every disaster']], give: { hydrant: 1 }, after: 10,
    hat: 'cap', helm: '#f4f4f0', shirt: '#f4f4f0', pants: '#3aa89a', skin: '#c88a60', hair: '#3a2420', pack: '#3aa89a', band: '#3aa89a', bands: '#3aa89a', coat: 1, glove: '#8fe0d4' },
  astronaut: { name: 'Astronaut', price: 2500, buffs: [['shelter', 'Grows a new shield every 90 s'], ['chip', 'Pulls in XP orbs from further off']], give: { magnet: 5 }, every: 90,
    hat: 'space', helm: '#eef2f8', shirt: '#e4e8f2', pants: '#e4e8f2', skin: '#e8b088', pack: '#b8c0d0', bands: '#ff8a2a', visor: '#ffb02a', boot: '#8a94a8', glove: '#ff8a2a' }
};
for (const k in CHARS) CHARS[k].key = k;
const INRUN = ['plane', 'fall', 'ride', 'live', 'dying', 'over'], whoNow = () => { const k = run && INRUN.includes(G.mode) ? run.who || 'rookie' : save.who; return CHARS[k] || CHARS.rookie; }, you = whoNow; // in a run, whoever started it
const PLAIN = { run: 1, xp: 1, coin: 1, rest: 1, heat: 1, climb: 0, after: 0, every: 0 }, buff = k => (run && CHARS[run.who] || CHARS.rookie)[k] ?? PLAIN[k], headStart = k => run && CHARS[run.who]?.give?.[k] || 0;
const ownsWho = k => k === 'rookie' || save.crew.includes(k), noHire = k => ownsWho(k) ? '' : save.coins < CHARS[k].price ? `You need ${CHARS[k].price - save.coins} more coins` : '';
function hire(k) { if (ownsWho(k) || noHire(k)) return 0; save.coins -= CHARS[k].price; save.crew.push(k); save.who = k; keep(); return 1; } // bought once, yours for good
function beWho(k) { if (!ownsWho(k)) return 0; save.who = k; keep(); return 1; }
const faces = {}; function faceOf(k) { // a head and shoulders, for buttons and the small pictures
  if (!faces[k]) { const s = person(CHARS[k], 'idle', 2, 0, 20), c = mk(26, 21), g = c.getContext('2d'); g.drawImage(s.cv, 13 - s.ox, 45 - s.oy); faces[k] = c; } ART.icon['who_' + k] = faces[k]; return 'who_' + k; }
