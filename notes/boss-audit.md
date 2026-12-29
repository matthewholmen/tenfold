# How the boss rooms look: audit (Dec 28 2026)
Matt: the Ice Cave convinces, many others are dull; use the board better, then give each background one accent or atmospheric effect.
Picture of all 16, best to worst, walls hidden (how Matt plays): [../sketches/boss-audit.jpg](../sketches/boss-audit.jpg). Taken from the real game at 390 × 763, act 2, not yet looked at on a phone. The scores are Claude's judgement. **Built on dev, Dec 28: board, walls and own obstacles in all 16** (pictures: [walls hidden](../sketches/boss-rooms-new.jpg), [with walls](../sketches/boss-rooms-new-walls.jpg), [the first three](../sketches/boss-rooms-first-three.jpg)). **Background accents too, Dec 28**: [picture](../sketches/boss-backgrounds.jpg). Different from the list below: the Press closes in from above and below, the Vault is light thrown back by gold, the Mirror Hall's glints are the same on both sides. The scores are from before that.

## Why the Ice Cave works
1. The board is ice: the lightest floor of all (81% light, the others 49–73%), against a dark background.
2. The rule is the material: a frozen tray is a block of ice.
3. The material lies on things: snow on the edges and round every pile.
4. The air moves: 22 flakes, the others 7–18 dots.

The Hive is the only other room that does all of this.

## What makes the others dull
- **The sides of the board are empty in every room.** They're nearly a third of the board, and a plain block gets the same flat color and one thin line everywhere (`plain()` in `room.js`: bosses all fall in the last `else`). Even the Ice Cave.
- **The best work is on the walls.** Gold bars, pipes, moons, diamonds, bricks: with the walls hidden it's all gone.
- **Nine floors are nearly gray** (color 5–13 of 100; Ice 21, Hive 51): Brickyard, Press, Moon, Pipeworks, Checkpoint, Slime Works, Chess, Web, Funhouse.
- **The boss's rule often isn't made of its room.** White garden fences in the Brickyard, Pipeworks and Web; purple tar in the green Slime Works.
- **The edges are too thin** to read on a phone: drips, webs, beads.
- **The air is the same everywhere:** a few 1–2 px dots in another color. The background too: the same grain, nearly black, in another color.
- **The walls** (scored second, picture: [../sketches/boss-audit-walls.jpg](../sketches/boss-audit-walls.jpg)): the coins hide the middle, so only the top third counts, and there most rooms have the same broken stone. Seven are the ordinary bricks in another color (Ice, Moon, Checkpoint, Mushroom, Web, Briar, and the Furnace with the chapter's own). What works is big, high up and one shape: icicles, honeycomb, gold bars, pipes, mirrors, webs.
- With walls: the same torch and the chapter's wall art hang in ten bosses' rooms, the Ice Cave too.

## Room by room
Accent = light or weather in the grain itself, slow, quieter round the board. No shapes or scenery: bold backgrounds were much too loud before.

| Room | Score | Now | Board | Background accent |
|---|---|---|---|---|
| Ice Cave | 5 | The benchmark; only the sides are bare | Layers of ice, cracks | Northern lights |
| Hive | 5 | Honey, bees and hive carry it | Honeycomb in the sides | Warm glow that breathes |
| Briar | 4 | Spikes and red agree; sides bare | Thorny stems round the sides | Red mist from below |
| Mirror Hall | 4 | The mirrors do all the work | Silvered glass, gold edges | A glint that sweeps past |
| Mushroom Cellar | 3 | Good corners, muddy middle | Soil, roots, mushrooms on the edge | Spores rising |
| Chess Room | 3 | Lamps lead; floor hardly a chessboard | Stronger light and dark squares, down the sides too | One lamp's cone of light |
| Pipeworks | 3 | Copper is only thin lines | Pipes in the sides, copper fences | Steam now and then |
| Web | 3 | Webs too faint, fences don't belong | Thick webs over edges, spun fences | Moonlight through threads |
| Vault | 2 | Brown, not gold; its rule can't be seen | Stacked gold bars | Gold shimmer |
| Press | 2 | Gray; belts are good | Riveted steel, warning stripes | Sparks |
| Checkpoint | 2 | Gray; only the Gate shows | Red and white curbs | Searchlight passing |
| Brickyard | 2 | Not one brick with the walls hidden | Red brick, brick walls for fences | Brick dust in a beam |
| Slime Works | 2 | Its slime is purple tar | Green slime over sides and Sticky trays | Bubbles, green glow from below |
| Furnace | 1 | No room of its own at all | Black iron, glowing cracks | Embers and heat |
| Moon Room | 1 | Gray stone, nothing says moon | Pale moon rock with craters | A moon's light waxing and waning |
| Funhouse | 1 | Diamonds only on the walls | Big colored diamonds, floor and sides | Colored light changing slowly |

## The walls
| Room | Score | What to do |
|---|---|---|
| Ice Cave, Hive | 5 | Only take the chapter's art off |
| Vault, Pipeworks, Mirror Hall, Web | 4 | Fine; art off the Vault and the Web |
| Funhouse | 3 | Same diamonds, much brighter |
| Checkpoint | 3 | Big red and white barriers high up instead of a low strip |
| Press | 3 | Heavier jaws along the top, stripes higher |
| Mushroom Cellar | 3 | A few big mushrooms high up instead of green patches |
| Brickyard | 3 | *Done:* bigger, brighter bricks, stepped top, no scaffolding |
| Slime Works | 3 | *Done:* pipes that pour slime down the walls |
| Briar | 2 | Stems lighter and thicker, now dark on dark |
| Chess Room | 2 | Big squares, more contrast |
| Moon Room | 1 | *Done:* night sky, eight big moons that slowly wax and wane |
| Furnace | 1 | Iron plates with glowing cracks |

All done Dec 28, the Furnace now has a room of its own (22).

## Order
1. Sides and floors in the room's material, for all 16: one shared change, the biggest gain. Material only, never a picture (a picture on a plain block looks like a power).
2. The boss's own obstacle in its material, as the Hive already does with honey. The shape stays, so it's still recognized. Matt (Dec 28): yes, obstacles could be more colorful anyway.
3. Thicker edges.
4. One accent each in `backdrop.js`, and air that fits.
Check each step: numbers readable, special trays and "full" lights still stand out, 320 × 568, speed on a real phone.
