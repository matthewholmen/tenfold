# Turning room
## In the game (Dec 26 2026, branch `room-campaign`)
Matt: "we want the room rotating version as the new base". The campaign and the Random run are now played in the room; every other mode keeps the flat trays.
- The game draws the room from `dev/room.js`, first copied from `sketches/room.html`. **The two are separate now**: a change in the sketch doesn't reach the game, and the other way round. The sketch and its phone copy (`room/`) stay as they were.
- New compared with the sketch: face-down coins, special coins, fire, Rainbow, choosing where a won tray goes, a small 2×2 room for the first level, a slowly turning title picture, a stone colour per chapter.
- Menu: Room (Temple or Plain), Walls (Shown or Hidden). Dev also has Board (Flat trays or Turning room) to compare.
- How the code fits together: CLAUDE.md, "Turning room in the campaign".

# The sketch (Dec 25 2026)
Matt's idea, from an isometric line-art poster of cube-shaped things: flat colour, thin ink lines, coins in vertical piles, and a room you turn to see behind them. Nothing in the game changed.

## Third version: obstacles and special trays (`sketches/room.html`, Dec 25 2026)
Matt: 3x3 is definitely better than 4x4 (dropped), and he wanted to see how the obstacles and special trays read here.
- **Real rules now**: the sketch holds an unchanged copy of the game's RULES block (`G`), refreshed with `node tools/sim/room-rules.js`. Set up as Classic + special trays + a new obstacle at every level. A new game starts with Gold, one more special tray and two obstacles.
- **Language**: coloured base = special tray, dark base = obstacle (its dots = merges left). A tray with both stacks them. The object on the base acts out the rule: gold bar, bar magnet, coil, stove, safe, speaker; arch, fences, honey tub, black block under the coins (Narrow, Shrink), glass sheet, number sign, coins popping up from a box, cracked stone, ice cube.
- Row only and Column only are both called **Fences**: once the room turns, "row" and "column" mean nothing, but the line between two fences does.
- Closed trays dip, as in the game. Not in here: Bank (needs cash), the builder's four basic trays, fire, face-down coins, bosses, items.
- **Trays button**: three ready-made boards (all special trays, obstacles in two halves) and every kind with its rule, to put on any spot.
- **Lower piles**: squashes every pile so you can see what it stands on; you can keep playing like that. Needed because bases are the part the front row hides: seen from one side 72% of the time, 100% after turning (measured before the camera change below; coins 84% and 100%; averaged over the four sides, so don't compare with the numbers below).
- **Safe, Spring, Forge and Echo stand up** (Matt, same day; they only showed in the base and got lost in the back rows): a vault wheel on a post, a tall coil, a chimney with a flame, a speaker tower (`STAND`). The part stays at the back left of its pile as you see it, whichever way the room turns, where it misses the numbers of its own pile and the ones behind. Tapping it picks its pile.
- No furniture: spots that aren't open yet are bare floor with a small padlock (the gift box and crate are gone, Matt didn't want them).
- First impression, before that change: what reads best is what stands beside or above the pile (gate, number signs, ice, fences at the front). What reads worst is what's only in the base (safe, spring, stove, speaker) in the back rows. The Mirror's glass partly covers the pile behind it.

## On a phone, apart from Tenfold (Dec 25 2026)
`node tools/room-app.js` turns the sketch into `room/`: its own home-screen app "Turning Room" with its own icon (serpent and gems) and saves. Pages would serve it at `/tenfold/room/`; nothing in the game links to it, and the game's offline worker leaves it alone. Needs a connection (no offline copy). Rerun after changing the sketch.
Numbers were cut by about a third the same day (Matt: "feel huge").

**Hide walls** (Matt, Dec 25 2026): button in the Trays sheet, both looks, remembered (`coinsort.roomwalls`). Takes the torches and wall art with it.

## More room, easier to scan (Dec 25 2026, both looks)
Matt liked the temple and asked for more space or better legibility.
- **Camera at 50°** instead of true isometric 35° (`KY`, `KZ`) and **spots 1.14 apart** (`GAP`). At that gap a column of piles never covers the column beside it, and a full pile covers only the lower part of the one straight behind. The gap does most of the work: a higher camera alone gave 48% → 54%.
- Coins you can see clearly (80% of the part facing you) from one side: 48% → 92% (`node tools/sim/room-see.js --min .8`; before: add `--up 35.3 --t .13 --gap 1`). Bases 27% → 70%.
- A run of matching coins is one block with faint lines; dark lines only between different numbers. Numbers on the edges are bigger.
- Temple: darker walls and wall art, two torches instead of four, fewer embers, floor rings only on empty spots. Walls are lower in both looks.
- Still in the way: a gate or mirror in the front row covers part of what's behind it, and a number sign covers a bit of the pile straight behind. Turning fixes it.

## A/B: the temple look (Dec 25 2026)
Matt asked for a temple-themed redraw to compare: adventurous and magical instead of minimal, not 1:1 with `temple.html`.
- One page, one game: the **Temple / Plain** button in the header switches the look on the same board (`setLook()`, storage `coinsort.roomlook`, temple first). Same rules, heights and tap areas; only the drawing differs. `TEMPLE` holds a replacement for each plain drawing function (`PLAIN`); `A` = the one in use.
- A ruined chamber on a floating rock at night: moon, torches, vines, four wall pieces (idol, magic door, painting, sun). Coins are eight-sided gems in stronger colours with outlined white numbers (font Skranji, as in the temple sketch). Stone colour changes with each new number (4 sets). A merge bursts into light.
- Same tray, new object: Spring = serpent, Safe = guardian idol, Forge = fire altar, Echo = floating crystal, Sticky = slime, Fences = spiked walls, Gate = skull gate (its eyes and pillars are red until used), Narrow = tomb, Mirror = magic mirror, Dispenser = bottomless chest, Magnet trap = cursed magnet. Names follow the look (`TNAME`). Spots that aren't open yet are pits with eyes.
- It moves all the time (flames, eyes, crystal, embers, about 30 frames a second), so it uses more battery than the plain look; reduced motion stops it.

## Second version: the game in the room (replaced by the third)
Matt: bring back the core rules (deal, coins levelling up); **turning is mainly there so you can see every coin in a small space**, not a rule. So no sight rule, no inner walls, and held coins stay in hand while the room turns.
- Rules = Classic's numbers, copied into the sketch's own RULES block (not shared with `dev/`): 3x3 with 7 spots open, piles of 10, ten become two of the next number, 2-5 coins on 90% of spots, a new number every 3 levels, spots open at levels 6 and 9. No items, shop, obstacles or bosses. 4x4 (12 open of 16) is a button.
- A spot that isn't open yet has a thing standing on it (gift, crate, washing machine, flats), which leaves when it opens.
- Each block of matching coins has its number on the edge, always on the side facing you.
- **What you can see** (12 bot games, a coin counts at 30% visible): 3x3 shows 72% of coins from one side, 97% after turning; top coins 95% and 100%. 4x4: 80% and 97%. Thinner coins (.12 instead of .15) added about 4 points from one side; the third version uses .13.
- The bot there is a rough tidy-up bot, so its levels say nothing about difficulty.
- Private artifact: https://claude.ai/artifact/PP3gDG19jCMFAxoCwhyDMP (slug `b53d1009-1c4c-4d70-9f46-f1993f47e60e`), made from `sketches/room.html`.

## First version: a puzzle (`sketches/room-puzzle.html`, not in the artifact any more)
- **Rule tried**: you can only move coins between piles whose tops you can see at the same time. Turning puts held coins down (a checkbox lets you keep holding them, which takes most of the puzzle away).
- Six matching coins on their own become a cube-shaped thing. Six coins are taller than the thing, so finishing a pile also opens the view behind it. A pile holds 8.
- **Found** with `node tools/sim/room.js`: in an open 3x3 room turning hardly matters: 14 of 16 random boards could be solved just as fast from any one side, never turning (the search is quick, not exact). Walls make it matter. The rule almost never adds moves, it adds turns, so if turning is free the difficulty is in noticing, not in planning. Making turns count is the next thing to try.
- Five coins or more show over a wall, so piling high is a way across.
- `--find 0|1|2` looks for new boards.
