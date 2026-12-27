# The glass look (concept only, Matt, Dec 27 2026)

A third way to draw the turning room: soft coloured glass. Not in the game, nothing decided about building it.

- **Play it:** [../sketches/glass.html](../sketches/glass.html), two rooms. Private page: https://claude.ai/artifact/Pabp6SG8ZJdmdWc3nZdoRi
- **Where it came from:** [../sketches/three-looks.html](../sketches/three-looks.html), one room in three looks: Blocks (flat, Mondrian), Neon (technical drawing), Glass. Matt: "glass for sure". Private page: https://claude.ai/artifact/9ztAQaSvFBrEqA4xW2zyCH

- **A whole level** (Dec 27): [../sketches/glass-level.html](../sketches/glass-level.html), to see how the look holds up on a busy board. Make four 7s: ice, fences, gate, sticky, a forge and a magnet, six numbers dealt, 50 to 55 coins after a deal. It reads the game's own rules out of `dev/index.html`; the level is `LEVEL` in the page. `#seed=7` gives the same coins every time. `node tools/sim/glass.js` plays it with the bots (careful wins 21 of 24, about 11 deals).

## What Matt said
- First round: very cool, but the fences blended in, and the sticky and forge trays looked like coins.
- Second round had denser coins, new colours and dark outlines on the numbers. He liked the original coins better, so they are back.
- Numbers stay **soft**: white with a soft shadow, dark brown on yellow. No outlines.

## The rules of the look
- **One material per kind of thing.** Coloured glass = a coin, and only a coin. Matte black = an obstacle (Matt, Dec 27: no gloss, so only coins and metal shine; so far only in glass-level.html). Polished metal = a special tray. Walls, floor and empty trays are pale. This is the game's own "black = obstacle, colour = help", with metal in place of colour.
- Matching coins melt into one drop; each number also has its own outline (circle, square, clover…).
- Red is only for "needs you now" (the Gate's light).
- Ice is clear with frosted edges on a black base. Its numbers are drawn over the glass, or they blur.
- The coins' glow comes from what's around them. Grey trays and cold light made them dull; keep the light warm.
- Side numbers are drawn after the whole pile, or the coin below cuts them off.

## Drawn so far
Ice, sticky, fences, gate, narrow · forge, gold, magnet. Its rules are a small copy, not the game's.

## Before it could go in the game
- Matt likes it on a busy board (Dec 27) and asked about a jelly version of the game.
- **Chapters 1 to 5** have all their obstacles drawn (sticky, ice, fences, narrow). Missing there: Safe and Snake trays, padlocks, doors, items, special coins, the bees.
- **Later chapters** also need: face-down coins, mirror, decay, odd, even, low, dispenser; and coins from 9 up, which repeat colours and shapes now.
- The six rooms going down and the 14 boss rooms have no glass version yet.
- It draws with three.js (WebGL) from the web. The game's room is a plain 2D canvas with no libraries, so this would be a new drawing file and an offline copy of three.js.
- On Matt's iPhone in Low Power Mode (30 frames a second at most) the page took the cap for slowness and turned blurry; fixed Dec 27 (`pace()`: softer is kept only if it helps). Real speed on a phone is still not measured. On the Mac it takes about 5 to 7 ms a frame.
- Weakest spot for reading: white numbers on the light blue 1s.
