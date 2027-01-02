# Storm Jumpers

A pixel-art survival roguelike. You jump out of a plane into a simulation and run from natural disasters, alone, in one unbroken run. It starts gently and ends with five disasters at once.

![The main screen](pictures/main-screen-sideways.png)

It uses the art style of Black Gull. Plain JavaScript on two canvases, with no build step and nothing to install.

## Play it

Play at https://natte-latte.github.io/storm-jumpers/ or open `index.html` in a browser. It works upright and sideways on a phone, and with a keyboard.

| | Touch | Keyboard |
|---|---|---|
| Run, steer | drag anywhere | arrows or WASD |
| Roll through danger | ROLL | shift |
| Glide over danger | CHUTE | space |
| Dive head first while skydiving | hold still | hold space |
| Pause | the menu button | P |

You can't roll in water. Roll into it and you dive in head first.

## How it works

- **Seven disasters:** wildfire, earthquake, tornado, tsunami, lightning storm, volcano and blizzard. One at a time with long warnings for the first 80 seconds, then more and more at once.
- **High and low ground:** broad flats and long slopes, with walls about twice your height between them. Grassy slopes you run up, a little slower. Brown ledges you jump, up or down. Gray rock walls you climb: hold toward the wall to go up, let go to hang on, pull away to come down. A hit knocks you back to the foot of the wall, unless a shield takes it. The chute lifts you off a wall, and a roll lets go of it. A tsunami leaves the water one step higher, right behind the wave, so the low ground goes under. About a minute later it drains back to where it was. Another tsunami before that puts it up a step more, three at most, and the minute starts again. A tsunami can't reach the hilltops. Water always slows you down, whatever you have picked up.
- **Mountains and volcanoes:** you can see them from the plane, and a marker at the edge of the screen points to the nearest of each. Go straight up the rock, or follow the trail as it winds up the front. The first time you reach a flag in a run it pays coins, XP and health, and fills your chute. A volcano has a crater with a lake of lava in it. When a volcano disaster comes and there is one near you, that is the one that goes off: rocks fly out of it and lava runs down its sides, with extra warning if you are on it. Earthquakes shake rocks loose up there and blizzards bite harder, so a summit is not a place to hide.
- **Upgrades:** pick up blue XP orbs. When you have enough, the game stops and you choose an upgrade from a menu. Upgrades last for that run. Every one is a small step, they all stack, and each card shows what one more adds. The first of each has a plain name, like Hiking boots. After that the names are drawn at random from that upgrade's own list, and none comes up twice in a run. About one card in a hundred is one of a kind, and a Lucky clover improves your odds.
- **Coins:** every ten seconds alive pays 2 coins in the first minute, 4 in the second, 6 in the third and so on. Every upgrade pays 5 or more. Coins are only ever earned by playing.
- **Characters:** eight of them, each with its own look and two buffs. The Rookie is free. The rest cost 300 to 2,500 coins, once, and are yours for good.
- **Shop:** buy gear once and it is yours for good: every run starts with what is in your bag. It gets a step stronger every minute for the first ten. A bigger bag is yours for good.
- **Parachutes:** seven designs, unlocked by playing.

Everything is saved in the browser you play in.

## The files

- `pix.js` sprite maker, `art.js` trees, cabins, flames and icons, `people.js` how a person is drawn and moves, `chars.js` the characters you can play as and what each is good at, `chute.js` the seven parachutes
- `land.js` the endless country, made a piece at a time just ahead of you, `fire.js` how fire spreads
- `names.js` what every upgrade is called
- `run.js` upgrades, coins, prices, records and saves
- `game.js` running, rolling, diving, gliding, XP orbs, choosing upgrades, supplies and the clock
- `sim.js` the disasters and how they build up
- `things.js` how the disasters look, `view.js` the world, `dive.js` the skydive: the camera behind you, the landscape below, the sky and the clouds, `jump.js` the plane, the parachute and the landing
- `cover.js` the main screen, `screens.js` and `ui.js` the menus and gauges, `sound.js` all sound, `main.js` input and loading

To change how hard it is, start with `STAGES`, `softAt`, `lvlNow` and `gapAt` in `sim.js`. To change what coins buy, see `PRICE` and `SLOTS` in `run.js`. What each stack is worth is in `FX`, and the odds are in `oddsNow`, both in `run.js`. Where there are walls, ledges or slopes is decided by `cliff` in `land.js`, where the peaks are by `peak`, how big they are by `PSIZE` and `PAT`, and how fast you climb is `CLIMBS` in `game.js`. Where each step of the land begins comes from `STEPS`, how tall it is from `LIFTS`, and how far the water can rise is `TOPSEA`, both in `land.js`. How long the water stays up after a tsunami is `EBBIN`, in seconds.

## Fonts

Jersey 15 and Jacquard 12, used under the SIL Open Font License. See `OFL.txt`.
