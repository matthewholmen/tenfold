# Traps (Dec 27 2026)

**Built Dec 27, dev only, in the level builder** (Obstacles → Traps, trial levels `/dev/?build#try6` to `#try9`): ten traps. In the campaign since Dec 28, dev only: three on chapter 14's third level, hidden, on plain trays if there are enough; the boss clears them. Dropped by Matt: Fake coin (legibility) and Swap (the same piles in other places, so not even bad).

How they work now:
- **A trap goes off once and leaves a used trap** (Matt): its sign in grey on burnt-out plates. The tray works as normal, but no obstacle, ice or special tray can come there for the rest of the level. In code: `useUp(i)` → `S.hz[i] = {t:'used', was}` and `S.clr[i]`.
- **Leak and Magpie go on** (`STAYS`) until 4 merges break them: one coin once is nothing. Then they're used traps too.
- Hidden until `h.s` is set (`hid(h)`): merges don't wear it, no text names it. New code that names or breaks an obstacle must ask `dull()` first (hidden or used).
- **Disarming:** the Pickaxe and the Off switch also work on a tray you only suspect (`suspect()`). The Pickaxe leaves a used trap, the Off switch stops it for 3 deals. A wrong guess costs the item, so you can't tap around for free. No scanner: turning the room is the scanner.
- **The clue is on the back:** its sign is on the two sides that faced away when the board came up. On a board with traps every plain tray stands on the same block. Yellow = can still go off, grey = used.
- Undo takes the move back, not what you've learned.
- The Trapdoor only goes off on your own moves; deals stop at 6 coins there until then. The next merge anywhere lets the Glue go.
- `mix` in a level hides its traps somewhere new every game.
- Test: `node tools/sim/traps.js`.
- Bots, about 57 games a level, within the 6 deals (careful / deep): no traps 83 / 90%, First 86 / 78%, Merge 75 / 86%, Moving 86 / 86%, Deal 84 / 91%. Differences under about 15 points are luck. The bots don't know what a trap is, so this says little about how it feels.
- For the campaign later: used traps must be cleared at the start of a level, nothing does that yet.

## The brainstorm

Matt: a trap is a tray that looks normal but does you harm, like one that downgrades coins when you merge on it. Not a tray that destroys everything: that turned out to help more than hurt ([sim-results.md](sim-results.md), "Trapdoor tray"). The Trapdoor may still come in, for fun. Everything below is Claude's suggestion.

**An obstacle says no. A trap says yes, and then something goes wrong.**

## When you merge on it
- **Downgrade** (Matt): ten 5s become two 4s.
- **Short change:** the merge makes one coin, not two.
- **Scatter:** the new coins land on two random trays.
- **Bad penny:** one of the two new coins is a random other number.
- **Alarm:** the merge works, but an obstacle lands on a tray next door.

## When you move coins in
- **Flip:** the whole pile turns upside down.
- **Swap:** this pile trades places with the one on the tray opposite.
- **Glue:** looks free, but the first coins in stay until the next merge.
- **Trapdoor:** the 7th coin drops the whole pile.

## When you wait
- **Leak:** loses its bottom coin at every deal.
- **Magpie:** at every deal the top coin hops to another tray.

## In the coins
- **Fake coin:** shows a 5, is a 4. It shows its real number when its pile reaches ten.

## Is it fair?
- A trap you can't see is only bad luck, and it breaks "trays are their own sign". Undo would also cancel it.
- **The tell is on the back.** From the front the tray looks normal; turn the room and you see a crack or a wire. That gives turning a purpose, which is still an open to-do.
- Once sprung, it shows itself for the rest of the level.
- Open: how would someone who never turns the room get a fair chance?
