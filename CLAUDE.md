# Coin sort (the game is called Tenfold)

An ad-free coin-sorting puzzle for phones: ten matching coins in a tray merge into two of the next number. Plain HTML, CSS and JS, no build step.

This file holds only what's true now. The reasons, the older modes and all past tuning are in [notes/history.md](notes/history.md) (long: `grep` it, don't read it whole). What's next: [notes/todo.md](notes/todo.md).

## When you finish a change
**Wrap up short.** Matt reads this on the go. At most five lines, plain words:
1. What's different when he plays, one line per change.
2. Where to see it (link, chapter and level).
3. Only if there is one: what isn't working or wasn't checked.
4. Only if there is one: the single decision you need.

No file names, function names, sim tables or list of steps, unless he asks. Detail goes in the note it belongs to.

**Then keep this file short:** change the line that's now wrong instead of adding a section that overrules it. A date and a "why" go in `notes/history.md`, one or two lines at the end. If this file passes about 150 lines, trim it.

## Where things are
- **Edit only in `dev/`.** The root is the live page. `tools/ship.sh` checks `dev/` and copies it to the root; it never commits or pushes.
- `dev/index.html`: rules and interface. The game logic sits between `// RULES ─` and `// END RULES`.
- `dev/room.js`: draws the turning room. `dev/bossrooms.js`: the bosses' rooms. `dev/backdrop.js`: the background behind the whole page. `dev/items.js`: items as solid objects and what they do in the room. `dev/builder.js`: the level builder (dev only); it draws the same room, 1 × 1 to 8 × 8.
- `tools/sim/`: bots that play the real rules ([README](tools/sim/README.md)). `sketches/`: mock-ups, not part of the game. `room/`: made by `tools/room-app.js`, don't edit.
- Live: https://matthewholmen.github.io/tenfold/ · dev: https://matthewholmen.github.io/tenfold/dev/ (GitHub Pages from `main`, repo `matthewholmen/tenfold`, public). Pushing to dev is always fine, Matt works alone. This folder is its own git repo; the home folder is one too, don't commit there.
- The flat game lives on its own: `/Users/coolmatt/Claude Apps/Tenfold Flat`, https://github.com/matthewholmen/tenfold-flat. Don't build anything new for flat trays here.
- After a change to how the room or the name looks: `node tools/icon.js --live` redraws both icon sets and the preview.
- Artifact: slug `4519fb85-8db1-4ca5-800f-f673b80de4b2`, private, published from `dev/` with `publish_files`; send `room.js`, `bossrooms.js`, `backdrop.js`, `items.js` and `dm-sans.woff2` along.
- Preview: `.claude/launch.json` → `coinsort`. Test on another address than Matt's own games (`127.0.0.1` keeps separate saves from `localhost`).
- A new file the page needs also goes in `FILES` in `dev/sw.js` (offline copy) and in `tools/ship.sh`.

## The game now
**The default is the descent**: the campaign, played in a 3 × 3 room you turn, going down through six rooms. Judge and build everything against it. **Live since Dec 27 2026, campaign only**: no modes, undo, room or wall settings (`DEV` guards them in the page). Its menu is Guide, Map, Restart chapter and Chapters.
- **Chapters** (title screen, live menu): start a new game at any of the 14; `chapKit()` = the cash and items you get there.
- 14 chapters of 4 levels, then endless. A level: make a number of coins of one value. Level 3 brings the chapter's obstacle, level 4 is the boss with a deal limit. `CHAPS` is the table; **read a chapter through `chap()`, never `CHAPS[k]`**, because doors change the bosses.
- **Level 1** (the small four-tray board) comes once: after that a new game, a retry and Restart chapter begin at level 2 (`did1`, `campStart(1)`). Dev's Jump to chapter 1, level 1 still shows it.
- **Face-down coins can't be peeked at** (Matt, Dec 27): a tap picks up the pile. The sims' bots do see the numbers, so chapter 6 is harder than they say.
- **Goals**: only the number asked for counts, and only when a merge makes it (+1 doesn't). **Coins stay on the board from level to level**, before a boss too (Matt); after a boss the board is swept.
- After a boss: place the new tray if you won one, pick a door, shop, play. Nothing else may stop the player there. **Inside a chapter no card ever opens**, not before a boss either: its rule is the hint line until the first deal, other news is a toast.
- **Balance target**: bot clears about half the chapters on the first try, act 1 more, act 3 less. Numbers against open trays is the strong dial: 4 numbers is easy (about 80%), 5 even (about 50%), 6 nearly hopeless (about 10%), so almost every chapter has 5. Fine-tune with coins to make, the deal limit and the boss's own rule: `campaign.js --once --try`. Dev menu → Extra number adds one low number everywhere.
- **Moves cost** (dev, on by default; Menu → Moves cost; live is without it; `MOVESCOST`, `dealCost()`): in a boss fight the Deal button has a price. Moves past the free ones raise it, merges lower it, deals past the limit cost $5, 10, 20… Can't pay = lost. The Deal button is the meter: its yellow is the free moves left (`freeLeft()`), a move drains it, a merge pours some back; empty = dark, with the price on it. It replaces buying deals and the bigger piles. Tuned with `tools/sim/noise.js`; `NOISE` = the numbers per act.
- A lost chapter can be tried again from its doors (`S.ck`).
- **Revive** (dev; `doRevive()`, `canRevive()`, `REVIVE`): stuck with enough gold, the losing card also sells "Keep going": the 3 most mixed trays are emptied. 10 gold, twice as much each time in a chapter (`S.rv`). Only offered when the next deal can then land and be paid, so never when you're out of gold in a boss fight. Not in Random run (one life).
- **Obstacles** break one at a time, 6 merges each (`STAGE`), and random ones stay off the middle tray, whose side you can't tap. With 8 trays or more a chapter opens with one; a chapter's own stays for its whole level; a boss's never break. Most deals can also bring one the player already knows (`rollObs()`).
- **Spikes** (key `spikes`, dev): up for one deal, down for the next. Up = no moves in or out; deals still land and a full pile still merges. If only spikes hold up a stuck board they go down (`unspike()`). The builder has two groups, A (up first) and B (down first). Up = black tile, red edge, short red spikes, also down the board's side; down = the plain floor (or the special tray) with holes, so free looks free (`spikeTile()`). Always flat, no slab. No chapter brings them yet: only the level builder, the old modes and the Thorn.
- **Wall glyphs** (dev, off by default; Menu → Wall glyphs: Off, Bonuses, All; `GLYPHS`, `glyphs()`, `sees()`): a sign on each wall that only works while you see that wall. Two bonuses face each other and two limits face each other, so every view has one of each. Bonuses: Gold, Extra, Breaker, Spotlight (the three trays along its wall, `spotOn()`), Battery (3 merges fill it, `S.gb`; a tap then smashes a pile, item `zap`), Matchmaker. Limits (`GLIMIT`): No evens, No odds, Heavy deal, Fog, Low tide. The ones about deals only touch real deals, not a chapter's opening board (`dealing`). `VIEW` = the way you look; the room tells the page (`turned()`), and it isn't in the save. A full pile a limit holds back (`heldBack()`) merges once you turn, so it never counts as stuck. With the walls hidden the signs stand on posts. Fixed per chapter (`GLYCH`), not on level 1.
- **Sleeping glyphs** (dev; Menu → Sleeping glyphs, on by default once Wall glyphs is on; `GLYSLEEP`): a sign is a dull carving in the room's stone until something wakes it. Drawn at random per chapter in `S.gk` (`rollKeys()`, `keys()`, `awake(k)`). `HOLDS` = works while something is true (middle tray empty, 3 trays empty, 2 full, 3 with the same number, a goal coin on the board, no tray empty); `PRICES` = pay once and it's awake for the chapter (gold, matching coins, a tray in a vise, 6 extra coins in the next deal: `S.gx`). Limits never have a price. Nothing points a sleeping sign out (Matt: it should pass for decoration); a tap tells, a second tap pays (`askPrice()`).
- **The Thorn** (boss, dev): spikes on the four corners, opposite pairs by turns (`thornAt()`). Like the Fire it has no chapter: sometimes behind a door, in endless, Random run and Bosses. Not in the live game until Matt says so (`DEVBOSS`).
- **Items**: five at most. `SHOP` = texts and prices, `SHOPCH` = first chapter a thing is sold in, `RARE` = the rare ones and their chance per shop (Sort all, Pickaxe; at most one a shop).
  - Off switch: one tray's obstacle or ice off for 3 deals. It waits in `S.off[i]`, out of `S.hz` and `S.ice`, so code that places, moves or counts obstacles must look there too.
  - Pickaxe: gone for good, a boss's too. `S.clr[i]` = the boss and the Frost leave that tray alone until the fight is over.
- **Traps** (dev, level builder only): ten trays that look normal until they go off, with a clue on the back. Most go off once and leave a used trap: a plain tray where no obstacle or special tray can come. No text may give a hidden one away (`dull(h)`). [notes/traps.md](notes/traps.md).
- **Special trays change after every boss** (Matt): 2 to 6 of them, at random, on random trays, at least two trays stay plain, a kind can come twice (`newTrays()`, `CTRAYS`), `CENCH` = first chapter a kind comes. A tray you win is plain. The tray with key `gold` is called Mint.
- **Special trays in the shop** (dev, a try; `CAMPTRAY` = prices): two kinds you've met in every shop, hold two at most (`S.tb`, buttons beside the items). Tap one, then a plain tray (`doPlace()`): it stays until the boss is beaten, then goes with the rest. One you haven't placed stays in hand. An obstacle under it stays on. In Random run they still last 3 deals (`S.tt`, `S.th`).
- Snake (key `spring`), Echo and the Bomb coin are out of the campaign; old saves, other modes and the builder still know them.
- **Money is gold**: `au(n)` for an amount, "3 gold" in sentences, `ico('cash')` as a picture, never "$". It sits top right (`drawPurse()`), Undo (dev) under it. The deals left are a number joined to the Deal button (`#dleft`). When no tray can take a deal the button says "No free tray", and nothing sells one (`canDealNow()`).
- **News about an obstacle** goes through `teach(kind, text)`: 3 times a kind, ever, above the Deal button; a tap closes it.
- **End of a level**: the rules are a step ahead; `ending` keeps the old level on the page (`inLook()`) until merges, chains and the short "Level done" are over (`finish()`, `bossWin()`, `endDone()`). Anything new a level-up changes in `S` must go in `FIELDS`, or it shows too early.
- **Score** (dev): `S.sc` = merges, combos, deals saved, bosses, for this chapter and before; it's in the checkpoint, so a retry counts nothing twice. Combos pay score, never gold.
- **Sticky**: in the campaign it lands stuck, on mixed piles too. Coins moved in stay, and so do the coins a merge makes. Deals pass over the tray while it holds stuck coins.
- **Saves**: `coinsort.*` on dev, `tenfold.*` live. `norm()` patches old saves; a new field in `S` needs a line there and in `clone` in `tools/sim/play.js`.
- Dev has more under Menu → Modes: Random run, Temple, Puzzle, Bosses, Adventure, Bag, Classic, Sandbox, and the level builder (`/dev/?build`). All of them are drawn in the room; there is no flat look any more. Outside the campaign, `placeOf()` picks the room, and Walls and Plain/Temple are under Settings → Advanced. Details in the history.
- **On a computer** the game shows as a phone: the page puts itself in a 390 × 763 frame (`DESK`, `PHONE`), so nothing in the phone layout is special-cased. The corner button switches to the full window (saved as `desk`). In a browser test the game is inside `#phone`; set `desk` to `wide` to reach it directly. Not in the builder or the artifact.

## The room
- `room.js` never changes `S`. `render()` hands it a snapshot (`showRoom()`), and moves, merges and items have one-line hooks (`ROOM.moved`, `.thrown`, `.act`…).
- The flat board is still in the page, unseen, for screen readers and all animation timing. An animation made only for the flat board doesn't show in the room.
- **Only the temple look counts** (`TEMPLE`). The plain look (`PLAIN`, round pale coins) is deprecated (Matt, Dec 27): don't draw for it, check it or show it; its code is still there. Six rooms in the temple look (`ROOMAT` says which chapter is where, `PAPERS` holds each background colour); coins, trays, obstacles and padlocks are the same in all six.
- Walls and floor are kept pictures: anything new that changes the floor must go in the key in `scene()`. Sunk trays aren't in them: `pit()` draws those, `pile()` puts the shade on, `sag(i)` = how far tray i is from its usual height.
- **Never cover a coin's number.** **The board is made of blocks** (Matt, Dec 27; `THE BLOCKS` in `room.js`, `BL`): every tray has a deep side you see at the edge of the board. A special tray is what its block is made of (`MAT`: `side` with its picture, `plate` without); an obstacle is something black fitted over it (`OB`), so each is drawn once and fits any block, no gold versions. **One picture per side** (Matt, Dec 27): where an obstacle has its sign, the tray keeps only its colour (`bare()`, and `hush` for the marks on top); a side the obstacle leaves alone keeps the tray's whole picture. Every obstacle is the same black (`IRON`) with signs in one pale colour (`PALE`), top and side alike; yellow = only the bolts, red = now. Nothing is said twice. `sketches/inventory.html` draws every tray with every obstacle: look there after any change. Plain blocks (`plain()`) are only the room's own material: a picture on one looks like a power. `BD` = how deep: `FULL` is about a cube, less on a short screen. Matt sees cubes, so judge and sketch at `FULL` (`snap` with `full` or `only`). The middle tray never shows its side, so each top still needs its own colour and one clear thing. **Everything is a solid thing, fixed to its place** (Matt, Dec 28): nothing is drawn towards the camera, only numbers (and flames, sparks and bees) face you. Marks on a top are low solids (`bump()`, `stud()`, `pyramid()`), under 0.08 high or the front one covers a number; Narrow is a belt pulled tight round the block, and the four places it takes are black coins under the pile (`blanks()`) with a skull on each side (`skulls()`). Check a new drawing halfway through a turn too: `sketches/inventory.html?ang=0.3`. Gate, Sticky, Narrow, Fences, Even and Odd lie flat too (`FLAT`), the other obstacles stand on a black slab. Sides are a kept picture (`dressedSides()`): anything new that changes one must go in its key. A new special tray needs a top (`BASE`) and a side (`MAT`), a new obstacle a side (`OB`), else it gets a plain iron frame. Sticky is black tar, only the Beekeeper's is honey. **An obstacle should be a real little thing that is its rule** (Matt, Dec 28: "the Gate is perfect"), playful and graphic, not a sign, and it must make sense alone: there's mostly one a row. Even and Odd are lamps (`lamps()`, `traffic()`) in the coins' colours, always 1 3 5 or 2 4 6 (Matt, Dec 28). Low is parked: no chapter brings it. Fences: pale planks, no arrows: three big ones on each closed side, and on top four that stand inside the tray (`fence()`, `FENCE`), so the middle tray shows whose they are; the end ones stay low or they cover a number. Nothing on the open sides. **A tap on a block's side says what the tray does** (`sideAt()`, `traySays()`, `says()`): under the board, so no coins are covered, with a yellow line round the block; coins in hand stay there. **What lies on the floor stays put when the room turns** (Matt, Dec 27): Snake's head, corner pictures, padlocks, trap signs, the pictures on special coins (`pinned()`, `lying()`). Merges left are yellow bolts on the obstacle (`bolts()`). Tar belongs to the pile (`slime()`), and numbers are drawn after it.
- **Keys** lie as you see the room, also after a turn (`spotOf()`): Q left corner, E back, C right, Z front, S middle; QWE, ASD and ZXC are straight rows.
- **Special trays move when they do something** (`works`, `WORKMS`, `ac` in `room.js`): Mint and Forge at a merge, Safe when a deal passes it by (`ROOM.work`), Magnet when a deal matches its top coin, Underneath when coins come in below (they lift the pile, nothing drops on top). A movement ends exactly as it began; a new tray that acts needs a row in `WORKMS`. Underneath is a green block with a drawer.
- **A full tray** has a light round its base and a pale line behind the whole pile (`full()`, `behind()`); a tray with room shows nothing. The top block has no side number.
- **The room is the boss** (Matt): no boss characters. During the fight its room takes over floor, walls, padlocks and page colours; coins keep theirs, legibility first. All 15 are in `dev/bossrooms.js`, one block each (7–21; 6 = the plain room); `MOOD` in the page says which boss has which, with its page colour. `creeping()` is the change. **One material and one shape each**, no places or props (a stage, a station and a circus tent were goofy). **The background is grain, everywhere** (Matt, Dec 28; dev): soft light rolling past in coarse dots, one see-through layer behind the whole page, quieter around the board. No shapes, patterns or scenery: the coins must lead, and bold ones were much too loud. A new room or boss needs two colours in `TONES`. The room's canvas is see-through (`clear()` in `room.js`), so nothing there may paint a background, and the title and the builder have none either. It must also work with the walls hidden: Matt plays that way. Boss names may change. What each room is: [notes/boss-rooms.md](notes/boss-rooms.md).
- `NX`, `NY` = the room's size. Never assume 3 × 3 in a drawing.
- **Puzzle and Temple** (`puzView()` → `VW.exit`, `step`, `base2`, `pairs`, `marks`, `aims`, `nos`): a door in the wall behind the exit tray, steps, plates, scales, and arrows for where coins would go. `rise(i)` = how high tray i stands; `zOf()` already counts it. In a room that isn't 3 × 3 each tray keeps its own key.
- Coins on the board go through `coinOf()`; a new special coin needs a row in `DRESS` and one in `COINPIC`. `ROOM.quake(0–1)` shakes the room; big merges call it themselves.
- Item pictures and acts: `OBJ`, `POSE` and `ACTS` in `items.js`; tools look the same in every room (`MATS`). It checks depth for every pixel; don't go back to sorting faces.

## Words
Plain words for someone who has never played a game like this: short sentences, sentence case, say what happens.
- tray (not groove), special tray, obstacle (not curse or hazard), move (not pour), number (not value), special coins, charm, Guide, Challenges, "out of deals". Code keys keep the old words.
- In the room never say row, column, left or right: it turns. Row only and Column only are both "Fences" there.
- Hint: 2 lines at most at 320 px. Boss rules: 66 characters. Item names: 8.
- `node tools/words.js` lists old words that slipped in.

## What Matt has settled
- **Clean**: few words, focus on the board, sheets that fit the screen (320 × 568) without scrolling. New sheets follow the shop: pictures in a grid, one panel of words.
- **Trays are their own sign**: shape shows the rule. No badges, no printed names, no extra marks. Black = obstacle, colour = help, red = needs you now, yellow = this one.
- A tray you can't use sinks into a pit and goes into the shade, coins and all, with no other mark on it. **Spikes that are up are the exception** (Matt, Dec 28, a first try): the tray stays level, only its coins sink into a hole (`press()`, `well()`) and the spikes shoot up tall round them (`grows()`, `taller()`), in front too, except the middle one: the numbers show through that gap. If he likes it, every obstacle gets its own.
- Selecting lifts only the picked coins. No outlines.
- **Nothing jumps**: what appears, goes or changes height does so over a few frames. An item's act leaves the ordinary piles in place as its coins land (`v.slots` in `ACTS`), so the end of the act can't be seen.
- Animations act out the rule and never block play (`hold()`, `hurry()`). Honour reduced motion.
- Harder means more numbers to juggle, never bigger goals. Don't name or offer builds.
- Offers in the shop stay random; no guaranteed answer before a boss.

## Rules block
- No DOM, `render`, `toast`, `localStorage` or interface state in it, and every random number comes from `rng()`. The sims load only this block.
- A new name there can clash with one in the drawing code and stop the page: open the page after a change.
- `isOver()` must know any item that could get a stuck board going (`offHelps()`, Sort all).

## Checks
- `node tools/sim/custom.js --runs 200`: random levels, catches crashes.
- `node tools/sim/campaign.js --runs 24 --only 5,6`: balance of a few chapters. Add `--head` to see levels that start nearly done. All 14 take about two minutes; run chapters in parts, at the same time. Differences of a few points are luck at 24 runs.
- `node tools/sim/revive.js`: the rule of the revive. `campaign.js` plays without it unless you add `--revive`.
- `node tools/sim/shoptrays.js`: the rule of the shop's special trays. `campaign.js --trays-bought any` lets the bot buy them.
- `node tools/sim/spikes.js`: the rule of the spikes and the Thorn.
- `node tools/sim/glyphs.js`: the rules of the wall glyphs. `GLYPHS=2` before `campaign.js` plays with them.
- `node tools/sim/save.js 5:4 8:3 --deals 2`: campaign saves to look at; put one in `coinsort.v3`.
- Look at a change in the browser at 320 × 568 and on desktop, in at least the Ruins and one dark room.
- Not checked yet on a real phone: speed, battery, the blurred top edge (`#topedge`).
