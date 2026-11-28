# Turkey Run: Great Escape

[![competition](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Aldrinxjarot/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Aldrinxjarot/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A make.fun entry for **turkey-run-game-01** ("Make the best turkey escape game") — bounty: https://make.fun/bounty/turkey-run-game-01

You are the turkey. Dinner is at six, the farmer has a carving knife, an oven
and a head start — and the Freedom Woods are 1,500 m away. Run.

## The game

A side-scrolling escape runner in plain HTML/CSS/JS under `game/` — no build
step, no network, everything drawn and synthesized in code:

- **Run, jump, flap, duck.** Space / ↑ / tap jumps; a second press in the air
  flaps for extra height; ↓ ducks under the carving knives the farmer throws
  (high ones) while low ones must be jumped.
- **The farmer chases.** A proximity meter tracks him: stumble and he gains,
  run clean and you pull away, hide in a corn row and he loses your scent.
  If he reaches you — or you lose all three feathers — you are caught.
- **Four stages** that grow hotter as you run: the Farmyard, the Pumpkin
  Patch, the Kitchen Yard and the Home Stretch, ending at the Freedom Woods
  gate at 1,500 m for the escaped ending.
- **Obstacles and snacks:** fences, hay bales and glowing ovens (land on top
  of them if you dare), corn that buys you breathing room, pumpkin pie worth
  a hundred points, and near-miss bonuses for knives that whistle past.
- **Sound** is procedural WebAudio — gobbles, squawks, knife whistles and a
  small plucked melody. M mutes, P pauses.

`game/index.html` opens in any desktop browser, from a static server or
straight off the disk.

## The hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the kit's
`buildDossier` from `vendor/makefun-game.ts`, so the gate can rebuild and
compare it byte for byte. The screenshots are real renders of the game in
headless Chromium: the title screen, a farmyard run with a knife mid-flight,
a kitchen-yard leap over an oven, and the escaped ending.
