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
| Flare near the ground | tap CHUTE again | space |
| Pause | the menu button | P |

You can't roll in water. Roll into it and you dive in head first.

## How it works

- **Seven disasters:** wildfire, earthquake, tornado, flash flood, lightning storm, volcano and blizzard. One at a time with long warnings for the first 80 seconds, then more and more at once.
- **Upgrades:** pick up blue XP orbs. When you have enough, the game stops and you choose an upgrade from a menu. Upgrades last for that run. Every one stacks, and each card shows what one more adds. About one card in a hundred is one of a kind, and a Lucky clover improves your odds.
- **Coins:** every ten seconds alive pays 2 coins in the first minute, 4 in the second, 6 in the third and so on. Every upgrade pays 5 or more. Coins are only ever earned by playing.
- **Shop:** pack gear to start your next run with. Gear lasts that one run. A bigger bag is yours for good.
- **Parachutes:** seven designs, unlocked by playing.

Everything is saved in the browser you play in.

## The files

- `pix.js` sprite maker, `art.js` trees, cabins, flames and icons, `people.js` you, `chute.js` the seven parachutes
- `land.js` the endless country, made a piece at a time just ahead of you, `fire.js` how fire spreads
- `run.js` upgrades, coins, prices, records and saves
- `game.js` running, rolling, diving, gliding, XP orbs, choosing upgrades, supplies and the clock
- `sim.js` the disasters and how they build up
- `things.js` how the disasters look, `view.js` the world, `jump.js` the plane, the fall, the parachute and the flare
- `cover.js` the main screen, `screens.js` and `ui.js` the menus and gauges, `sound.js` all sound, `main.js` input and loading

To change how hard it is, start with `STAGES`, `softAt`, `lvlNow` and `gapAt` in `sim.js`. To change what coins buy, see `PRICE` and `SLOTS` in `run.js`. What each stack is worth is in `FX`, and the odds are in `oddsNow`, both in `run.js`.

## Fonts

Jersey 15 and Jacquard 12, used under the SIL Open Font License. See `OFL.txt`.
