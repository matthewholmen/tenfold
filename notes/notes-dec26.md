# Notes, Dec 26 2026
Matt's brain-dump, sorted. Lines marked *Claude:* are suggestions Matt hasn't agreed to. What to do next is in [todo.md](todo.md).

## Decided
- **The turning room is the new campaign's board**, on its own branch (`room-campaign`). The flat trays stay for every other mode. How it's built: [room.md](room.md).
- **No 15 numbers on 15 trays.** Matt: "just more tidying than anything".

## The store games (Matt's reference)
- A power-up re-sorts every coin, a very strong reset. An extra slot can be unlocked for 60 seconds.
- Balance feels close to ours, with more numbers and more slots.

## How does 15 numbers on 15 trays play next to ours?
Simmed (28 games each, stopped at 40 deals, bots planning 2 or 5 moves ahead; [sim-results.md](sim-results.md), "15 numbers on 15 trays"):

| Setup | Still going at 40 deals, 2 ahead / 5 ahead | Moves per deal |
|---|---|---|
| Our start: 3 numbers, 7 trays | 64% / 96% | about 11 |
| 6 numbers, 9 trays | 4% / 75% | about 16 |
| 10 numbers, 15 trays | 96% / 100% | about 27 |
| 15 numbers, 15 trays | 0% / 54% | about 25 |
| the same, with one re-sort | 7% / 85% | about 24 |
| 15 numbers, all equally likely | 0% / 0% (over in 4 to 7 deals) | 16 to 21 |

- It is tight, tighter than our start, and planning ahead does pay. The price is two to three times as many moves for every deal, which fits Matt's "tidying".
- Fewer numbers do make a deal less random. What keeps 15 numbers playable at all is that low numbers are dealt more often. With all of them equally likely nobody lasts.
- **"Mostly solvable, but sometimes needs a power-up"** is what one re-sort does there: 54% → 85% for the good player. On 9 trays with 6 numbers it does the same, 75% → 100%, with fewer moves.
- *Claude:* so take the re-sort, not the board size. A rare item, one per run, on the 3×3 board. *(Built Dec 26 as Sort all: rare in the shop, one at a time.)*
- *Claude:* a tray that's open only for a while fits the temporary trays (3 deals) better than a clock.

## Using the room as part of the puzzle (Matt)
- **Two-faced coins**: one value from one side, another once the room is turned.
  - *Claude:* the most promising one, because turning becomes a decision. Start small: a few marked coins with two numbers, and the number facing you is the one that counts. Open question: does turning flip all of them at once? If so, every turn is a trade.
- **Hidden code**: a sudoku-like code you set up on the board; the board's edge shows which trays are right (a green light).
  - *Claude:* one light per row and column on the edge, like a picross clue. It fits the temple as a locked door. Better as a special room than in every level.
- **Flip the board** to a second side, with other coins on it and a way to carry coins across.
  - *Claude:* the most work, and twice the coins to remember. Try it after two-faced coins, as a boss: a shaft in one tray drops coins to the other side.
- Earlier finding to keep in mind: turning alone added no difficulty in the first room puzzle, because turns are free ([room.md](room.md)).

## Obstacles (Matt)
- More like puzzles, a grittier feel.
- More that never break, or that **break in stages**, so they don't all vanish at once.
  - *Claude:* today every obstacle placed together breaks on the same merge (3 anywhere). *(Built Dec 26: one at a time, 4 merges each.)* Two cheap fixes: each merge wears down only one obstacle, or each obstacle loses a part per merge (first one fence, then the other). Sim the first one before building.

## Theme (Matt)
Adventure and digging: excavating ancient treasure. It starts as ruins and treasure, then slowly shows ancient technology and arcane power.
- *Claude:* it maps onto the three acts: ruins, machinery, arcane. The room already changes its stone every chapter; walls and objects could follow by act.

## Run structure and progress (Matt)
- **What's on the walls?**
  - Today: decoration (idol, magic door, painting, sun).
  - *Claude:* give them jobs. The **door** shows the next boss, the **painting** shows what the boss does before you meet it, the **idol** is where charms sit. Then you turn the room to look things up, not only to see coins.
- **Can you choose your path?** Different doors, different rewards or enemies.
  - Not today: the chapters are fixed, and the Random run draws them for you.
  - *Claude:* yes, and the room is made for it. After a boss, two doors on two walls, each showing its boss and its reward; you turn and tap one. Build it in the Random run first, since its chapters are already drawn separately.
- **Progress between runs**: Matt would love it. Already on the list ([todo.md](todo.md), Unlocks).
- **Take on extra obstacles during a run** for gold, XP or something else.
  - *Claude:* an offer at the start of a level: "add a Gate, get $6". It is the Challenges idea in small, and it lets a strong player set their own difficulty.

## Bosses and art (Matt)
- Bosses are far more thematic in the drawn room. Draw more of them. The background can change too.
- *Claude:* one boss at a time, as a thing standing in the room: the Frost ices the walls over, the Rot cracks the floor. The background (moon, sky) can change by act at little cost.

## Order I'd try them in
*Claude:* 1. play the room campaign, 2. obstacles that don't all break at once, 3. two doors in the Random run, 4. two-faced coins as a sketch, 5. boss art.
