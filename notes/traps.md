# Traps (Dec 27 2026)

**Built Dec 27, dev only, in the level builder** (Obstacles → Traps, trial levels `/dev/?build#try6` to `#try9`): all of them but the Fake coin, which Matt dropped (legibility). Not in the campaign.

How they work now:
- A trap lives in `S.hz` like an obstacle. Hidden until `h.s` is set (`hid(h)`): merges don't wear it, items can't find it, no text names it. New code that names or breaks an obstacle must ask `hid()` first.
- **The clue is on the back:** its sign is on the two sides that faced away when the board came up. One turn shows it. On a board with traps every plain tray stands on the same block, so the block itself gives nothing away.
- **Once it has gone off** it's dark with its sign showing, says what it does once, and 4 merges break it. Undo takes the move back, not what you've learned.
- The Trapdoor only goes off on your own moves; deals stop at 6 coins there.
- Swap does nothing on the middle tray. Any merge lets the Glue go. The Alarm only brings obstacles that merges break.
- `mix` in a level hides its traps somewhere new every game.
- Test: `node tools/sim/traps.js`.
- Bots, 60 games a level, three traps (two for Leak and Magpie): within 5 deals the careful bot wins 73% with no traps, 70% First traps, 65% Merge traps, 57% Moving traps, 72% Deal traps. Differences under about 15 points are luck. The bots don't know what a trap is, so this says little about how it feels.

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
