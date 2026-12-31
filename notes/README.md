# Design notes

Matt's brain-dump, Dec 18 2026, sorted into themes. The game loop is sticky and fun, but the difficulty curve still feels soft. Ideas below are aimed at "a little more interesting", not "much harder".

| File | What's in it |
|---|---|
| [todo.md](todo.md) | **Start here.** The one current to-do list, in order, with what Matt decided on Dec 22 |
| [naming.md](naming.md) | Dec 30: what everything in the game is called: blocks, bonuses, traps, runes, perks, and how to keep coins, gold and gems apart |
| [mons.md](mons.md) | Dec 30: Silly Mon and Insane Mon, a god who watches: ten stones, hidden likes and dislikes, gold rain, an oasis and two tricks. Playable sketch; Matt: keep it a sketch, maybe a rare visitor later in the game |
| [meta-progression.md](meta-progression.md) | Dec 28: progress between runs, a proposal: gems, a Workshop on Home, friends with a small power, Challenges, Endless, and what the bots say about it. Research in [meta-research/](meta-research/), screens in `sketches/meta.html` |
| [dark-side.md](dark-side.md) | Dec 29: the board's other side as a bonus round, the pipe that fills it, and hills like Q*bert. Rules, bot numbers and a playable sketch; not in the game |
| [pieces.md](pieces.md) | Dec 28: every tray, item, charm, coin, upgrade and obstacle: in the campaign, built but unused, on paper, and new ideas to double the set. Nothing decided |
| [history.md](history.md) | The old CLAUDE.md, whole: why things are the way they are, the older modes, past tuning |
| [notes-dec26d.md](notes-dec26d.md) | Dec 26, fourth list: what was built, and answers on the overlapping trays, a trap tray, special coins, element coins, progress between runs and splitting off the flat game |
| [notes-dec26e.md](notes-dec26e.md) | Dec 26, fifth list: links to both games, what was built, why goals were off, a turning mechanic, and a look for every boss |
| [notes-dec26.md](notes-dec26.md) | Dec 26 brain-dump: the room as the new campaign board, 15 numbers on 15 trays (dropped), two-faced coins, hidden codes, doors, obstacles that break in stages, theme and boss art |
| [research.md](research.md) | What all the testing says so far, in one place: findings, how sure, open questions. Raw games in [data/](data/README.md), full tables in [sim-results.md](sim-results.md) |
| [audit.md](audit.md) | Dec 22 test plan: layers, rubric, sessions. Scores go in [audit-sheet.md](audit-sheet.md) |
| [archetypes.md](archetypes.md) | Dec 22 sketch of three builds (Domino, Foundry, Banker): tray levels, charms, after-boss pick. Not built; waits for the audit |
| [campaign-plan.md](campaign-plan.md) | Dec 21 plan for the base game: live and dev versions, name, 3 acts of taught obstacles, first levels, wording, screens, build steps |
| [run-map.md](run-map.md) | A track of level types (regular / shop / boss / stranger) instead of a shop after every level |
| [dealers.md](dealers.md) | Dealers with personalities as the variable character; bosses are dealers turned up |
| [items.md](items.md) | Shop rebalance (New groove, +1) and a big list of new items, charms and deck coins |
| [board-rules.md](board-rules.md) | Groove hazards and routing: must-pour-here-first, row walls, tiers, paths, decaying coins |
| [goals.md](goals.md) | More level goals |
| [deck-and-meta.md](deck-and-meta.md) | Seeing your deck during play, heroes vs dealers, meta progression between runs |
| [sim-plan.md](sim-plan.md) | A playtest loop: headless sim + bots to compare ideas before building them in the game |
| [bag-builder.md](bag-builder.md) | Dec 19 sketch: the bag is the dealer; thin, level up and enchant values; tide picks; perks and flaws; hazards break on a merge |
| [playtest-dec19.md](playtest-dec19.md) | Dec 19 Adventure playtest: bugs (Copper exploit, bouncing panel, Frost never freezes), legibility, boss look, Chip's Challenge / Baba Is You direction |
| [bosses-playtest-dec20.md](bosses-playtest-dec20.md) | Dec 20 Bosses mode playtest: a take on each boss, move limits, economy grooves vs an ever-present shop, value variety |
| [playtest-dec22.md](playtest-dec22.md) | Dec 22 Campaign playtest: what was fixed (obstacles that stay, one of each special tray, merges you can tap through, dark mode), what needs a decision (money and shop, tray cues), boss ideas |
| [temple.md](temple.md) | Dec 24: puzzle rooms with a key, linked trays and traps; five rooms built on dev |
| [traps.md](traps.md) | Dec 27: a list of traps, trays that look normal but do harm; nothing built |
| [glass-look.md](glass-look.md) | Dec 27: the glass look, concept only: coins as coloured glass, obstacles black, special trays metal |
| [ouroboros.md](ouroboros.md) | Dec 29: Ouroboros, concept only: a snake tray whose top coins go to the bottom at every deal; built in the level builder on its own branch, with what the bots say |
| [builder-ideas.md](builder-ideas.md) | Dec 22 rule ideas for the level builder: timer, movement rules, vending machine settings (built), wired trays (not built) |
| [mechanics.md](mechanics.md) | Dec 20 ideas: Average, Shake, row shuffle, random merges, plucking, mixing, small stacks; do coins need numbers? Plus a separate thought experiment (six looks, other games), not for merging into the game |
| [tray-legibility.md](tray-legibility.md) | Dec 22 study: every tray and overlap, one sign per tray, one rule per tray, slanted and straight-on views. Mock-ups in sketches/legibility.html |
| [growth.md](growth.md) | Dec 21 sketches: the game as something that grows. One tree, Small town, The clearing, Pocket alchemy (all playable in sketches/growth.html). Matt's favourite: Small town; parked, maybe its own game |
| [circuit-theme.md](circuit-theme.md) | Dec 22 theme idea: a radio built on a circuit board, obstacles as parts, wires showing paths (mock-ups in sketches/radio.html and circuit.html). Matt: worth pursuing later |

Older roguelike notes: [../ROGUELIKE.md](../ROGUELIKE.md).

## Why it feels soft (what we know)
- The sim from earlier today: the game ends by attrition, not decisions. Careful and sloppy bots die around the same level. Tuning values, grooves, deal share and pile size barely moved that.
- So the fix isn't tighter numbers. It's moments where a choice matters: spikes (bosses), constraints you plan around (hazards, routes), and trade-offs (shop prices, stranger deals).
- Test for any idea: does it widen the gap between careful and sloppy play? If an idea only makes everyone die sooner, it's just harder, not more interesting.

## Ideas to chase
- **Pour budget** (Dec 18, from the first sim run; Matt: "interesting"). Each deal gives N pours (6–10?); when they run out you have to deal. The sim showed bad pours cost nothing because pours are free and unlimited, and the only skill is tidying before you deal. A budget makes every pour count and turns "patience" into planning. Open questions: does an unused pour carry over (or pay $)? Do merges refund a pour? Does undo give the pour back? Is the budget shown on the Deal button, like deals-per-level is now? Sim several sizes first; judge by careful ÷ sloppy (today ~1×). See [sim-results.md](sim-results.md).

## Ranking (my take)

**Strongest, try first**
1. **Run map with bosses** ([run-map.md](run-map.md)). Fixes the shop-every-level fatigue and gives the curve a shape: calm, calm, shop, calm, calm, boss. Bosses are where difficulty spikes live, so regular levels can stay relaxing. It's also the container for half the other ideas (dealers, timed play, strangers).
2. **Dealers with personalities** ([dealers.md](dealers.md)). Agree with your instinct: make the dealer the character, not the player. The dealer is the only "opponent" this game has. A boss is just a dealer with its rule turned up for one level. Easy to sim, since a dealer is one function.
3. **Shop rebalance** ([items.md](items.md)). *Built Dec 18: New groove +$8 each purchase, +1 $7.* Quick win: New groove price climbs each purchase (or only shows after a boss), +1 goes up to $7–8. No sim needed to try it.
4. **Deck viewer** ([deck-and-meta.md](deck-and-meta.md)). *Built Dec 18: deck button + sheet.* Small UI job, and it makes the deck coins you bought feel real.

**Promising, test after**
5. **Routing hazards**, especially the "pour here first" Gate groove and the "magnet when you move" idea ([board-rules.md](board-rules.md)). Best as boss rules first, then as permanent groove types if they're fun.
6. **More goals**, especially Route (X → D → W) and Bounty ([goals.md](goals.md)). Cheap to add, but goals are bonus content; they don't fix the curve on their own.
7. **New items** ([items.md](items.md)). Lots of fun splashy stuff, but more items = more rescue = softer. Add the ones that create choices (charms, deck coins) before more panic buttons.

**Later**
8. **Meta progression**. Needs a run to have an ending first (see run-map: "a run is 3 acts"). Once there's a final boss, "you died at act 2" vs "you won" gives meta something to hang on.
9. **Row tiers** (each row caps at a value). Interesting but changes the core loop the most; risky for the keyboard mapping and the look.
10. **Heroes**. Park them; dealers do the same job with less UI.

## Suggested order
1. Shop rebalance + deck viewer (direct edits, playtest by hand).
2. Build the sim harness in the repo ([sim-plan.md](sim-plan.md)) and re-run today's baseline.
3. Sim 5–6 dealer personalities; keep the 3 with the biggest skill gap as bosses.
4. Build the run map with those bosses in the game. Playtest.
5. Hazards as boss rules. Then goals and items in batches.
6. Run ending + meta progression.
