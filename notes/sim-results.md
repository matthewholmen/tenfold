# Sim results

Run with `tools/sim/run.js` (see [tools/sim/README.md](../tools/sim/README.md)). Newest first.

## Dec 26 2026 · Shop sells singles, and a harsher Sticky

Careful bot. Whole campaign, items and special coins one at a time at base price instead of two at 1.5× (`campaign.js --runs 24`; 24 runs before, 23 after, not all of which reached the end):

| | First try, all | Act 1 | Act 2 | Act 3 | Tries a chapter |
|---|---|---|---|---|---|
| In twos | 70% | 80% | 68% | 58% | 1.62 |
| Singles | 71% | 76% | 80% | 49% | 1.67 |

About the same; single chapters swing by more than that between runs. Cash still piles up (about $580 by chapter 13).

Sticky, first-try clears (`PATCH=… campaign.js --only 2,8,11 --runs 24`, each chapter from a fresh start with no items or cash, so lower than in a full game):

| | Ch 2 Beekeeper | Ch 8 Tollkeeper | Ch 11 Turnstile |
|---|---|---|---|
| Today | 79% | 17% | 46% |
| Coins made by a merge stay stuck | 58% | 25% | 33% |
| Deals also land on stuck piles | 21% | 13% | 42% |

24 runs each, so differences under about 15 points say little.

**Built (merged coins stay stuck), whole campaign**, first-try clears, 23–24 runs started each, singles in the shop:

| | Ch 2 | Ch 8 | Ch 11 | Act 1 | Act 2 | Act 3 | All |
|---|---|---|---|---|---|---|---|
| Sticky as it was | 87% | 58% | 61% | 76% | 80% | 49% | 71% |
| Harsher Sticky | 83% | 52% | 55% | 79% | 68% | 47% | 67% |

Much milder than the fresh-start test above (79% to 58% in chapter 2), and within the noise. Probably because a real run brings items, and a Smash clears a stuck pile (not tested).

**With the Off switch in the shop** (same 24 seeds, Dec 26): first-try clears 83% / 71% / 49% by act, 69% overall (67% without it), 1.69 tries a chapter (was 1.74). Within the noise. The bot only uses it when it can't deal, so a person should get more out of it.

Bosses mode, fights won out of 24 (acts 1 / 2 / 3), before → after: Beekeeper 22/7/2 → 22/7/0, within its limit 12/5/0 → 10/2/0; Turnstile 24/22/8 → 24/21/6; Tollkeeper 20/13/2 → 19/12/1.

## Dec 26 2026 · Two doors in the campaign

Careful bot, whole campaign with retries (`node tools/sim/campaign.js --door any|easy`). After a loss it takes the other door.

| | Runs | First try, act 1 | Act 2 | Act 3 | Tries a chapter |
|---|---|---|---|---|---|
| Before (fixed order) | 12 | 95% | 56% | 53% | not logged |
| Doors at random | 18 | 76% | 62% | 61% | 1.71 |
| Always the easier boss | 18 | 77% | 69% | 49% | 1.79 |

- "Before" stopped at its time limit, so only 6 to 10 of its runs reached the later chapters. The differences in acts 2 and 3 are within the noise.
- Act 1 got harder. Runs that always took the new tray cleared 86% of chapters 1–5 on the first try, always the other prize 75%, against 89% with no choice (28 to 40 runs, `--to 5`).
- Always taking the easier boss is no better than a random door: the harder one comes later anyway.
- One attempt at a chapter with a chosen boss (`--ways 9:conductor`, all trays, no items or cash), share cleared, before → after the retuning: Conductor in chapter 6 0% → 80%, 8 0% → 40%, 9 0% → 55%; Tollkeeper in 6 7% → 55%, 9 0% → 75%; Weaver in 11 0% → 40%. 12 to 20 attempts each.
- Chapter 9 dealt seven numbers. Level 2 was lost in 43% of the attempts whichever boss waited. With six: 0%.
- The Jester (chapter 14) is still the wall: 28% on the first try, 0% before.
- Cash piles up: about $540 by the end. That's why items and charms are the better prizes. The bot doesn't weigh the prizes.

## Dec 26 2026 · Two doors in the Random run

`node tools/sim/slots.js --random --configs "game:one;game:any;game:easy;game:hard" --runs 100 --seed 3001`, 100 runs each, same seeds. ± is twice the standard error of the difference from the first row.

| How the bot picks a door | Chapters cleared | Against no choice | Cleared all 8 |
|---|---|---|---|
| No choice, no prize (as before) | 3.91 | | 11% |
| At random | 4.18 | +0.27 ±0.46 | 18% |
| The easier boss | 4.37 | +0.46 ±0.44 | 15% |
| The harder boss | 3.90 | −0.01 ±0.46 | 14% |

- Doors make the run a little easier at most. The easier boss is slightly better than a random door, but not clearly: the choice isn't decided by the boss alone.
- With any two bosses side by side (first try, a small run with crashes in it) always taking the easier one was far ahead. That's why the two are now at most one step apart.
- Fights the bot lost: Weaver 69%, Conductor 38%, Vise 31%, Jester and Beekeeper 30%, Checkerboard and Tollkeeper 10%, Mason and Frost 9%, the rest 0 to 3%. The Weaver is in a class of its own.
- The bot doesn't weigh the prizes, so this says nothing about which prize is worth it.

## Dec 26 2026 · Three locks (builder level, `?build#try2`)

100 games per row and player (`gap.js`; raw games not filed). Share that made four 7s within the level's 10 deals:

| Setup | 2 ahead, 1 in 4 moves random | 2 ahead | 5 ahead |
|---|---|---|---|
| Same board, no locks | 99% | 86% | 100% |
| Plate only | 96% | 83% | 97% |
| Number lock only | 85% | 69% | 90% |
| Scales only | 87% | 68% | 91% |
| All three | 25% | 25% | 44% |

- One lock costs little, three together a lot: up to three of nine trays closed. Losses are nearly all full boards, not the deal limit.
- Number lock, all three on: opened by deal 10 in 28 to 42% of games. With it open the bots won 71 to 86%, without it 1 to 16% (part of that is simply that games going well also get it open). When it opens, it's usually by deal 3.
- Closed share of deals: number tray about 80%, either scale 40 to 50%, plate's door 50 to 60%.
- Planning ahead: +19 points with all three (5 ahead against 2 ahead), +14 without locks, but there 100% is the ceiling.
- Random moves didn't hurt here, on any setup. The bot scores tidiness and gives no credit for opening a lock, so shaking up its moves helps it. Read these as "how hard", not "is it fun", and expect a person aiming for a lock to open it more often.

## Dec 18 2026 · Second batch (charms, new items and coins, hazards)

25 seeds, today's defaults. The bots don't buy or use any of the new things, so this only measures the hazards and the new shop (6 offers).

| Bot | Level p10 / median / p90 |
|---|---|
| careful | 22 / **28** / 46 |
| sloppy | 25 / **29** / 46 |

- Hazards at 30% per level-up cost the careful bot about 5 levels (33 → 28). Skill gap still ~1×.
- Gate as first built (every pour must use it while it holds coins) was brutal: median 9, some runs dead at level 2. Switched to "first pour after each deal": median 24 with Gate as the only hazard. The other hazards alone: Sticky 30, One-way 28, Wall 25, Decay 32, Shrink 27, Lodestone 35 (12 seeds each, 30%).

## Dec 18 2026 · Baseline: mistakes don't cost anything, dealing early does

100 seeds per bot (hasty: 40), today's defaults (`base`) and the bare puzzle with no extras (`core`: no shop, items, goals, bundles, ice or enchantments).

| Variant | Bot | Level p10 / median / p90 | Best coin |
|---|---|---|---|
| base | careful | 26 / **33** / 53 | 18 |
| base | sloppy (25% random moves) | 27 / **39** / 60 | 19 |
| base | hasty (5% chance per move of dealing early) | 3 / **14** / 24 | 8 |
| base | greedy (best single move) | 4 / 11 / 14 | 7 |
| base | random | 1 / 1 / 2 | 3 |
| core | careful | 21 / **25** / 31 | 12 |
| core | sloppy | 22 / **26** / 33 | 12.5 |

Sanity checks: the Deal-only bot dies at level 1. With the old Magnet patched back in (`--variant oldmagnet`) it reaches a median of level 93, matching the exploit Matt found.

### What it says
1. **Random moves don't hurt.** The careful bot with 25% random pours does as well as without (a bit better, because it ends up moving more before each deal). Pours are free and unlimited, so any bad pour gets tidied up before the next deal. That's Matt's "you can't really make a lot of wrong moves", measured.
2. **What hurts is dealing onto an untidy board.** Dealing early just 5% of the time, when a useful move was still there, cuts the median from 33 to 14. So the game's only real skill is patience: tidy everything, then deal. Patience is free, which is why it feels soft.
3. **The extras are a net rescue.** Shop, items, goals and the rest lift the careful bot from 25 to 33. They add things to do, but they make the game easier, not harder.
4. **Stranded coins pile up.** The careful bot dies with 12 different values on the board, about 28 coins below the dealt band (12 in `core`), and in overtime 63–74% of the time.
5. **The 1-move bot is a poor stand-in for a person.** It stalls whenever the right move only pays off a move later. A 2-move planner is the reference player.

### What to try next
The puzzle needs moves to cost something, so a bad pour can't just be taken back for free. Candidates to sim, roughly cheapest first:
- **Pour budget**: each deal gives N pours (say 6–10); when they run out you have to deal. Simple, and it makes the keyboard/timing angle matter without real time.
- **Deal on a clock of moves**: every N pours a deal happens by itself (the classic coin-sort pressure, but turn-based).
- **Sticky / Magnet-on-use** grooves (see [board-rules.md](board-rules.md), [dealers.md](dealers.md)): moves leave marks that last until the next deal.
- **Undo costs** something, or is gone (minor: the bots never undo anyway).
Measure each by careful ÷ sloppy (the skill gap). Today it's ~1×; anything that pushes it toward 1.5–2× means wrong moves matter.

Caveat: Matt hasn't told us where he usually dies, so we don't yet know whether careful (median 33) plays like him. If he usually reaches the low 20s, the score or the bot is stronger than a person.

## Dec 19 2026: Bag mode, first prototype (40 seeds, bots don't buy)
| variant | careful median | sloppy median | gap |
|---|---|---|---|
| adventure | 16 | 16 | 1.0× |
| bag | 17 | 17 | 1.0× |
With no shop buys, the ratio dealer (all values 1..top, no window, no items) lasts as long as Adventure. Next: a bot that buys Fewer/Retire on low values, to price them.

## Keepers and Puzzle mode (Dec 20 2026, 40 seeds, careful / sloppy bots)
- Adventure before the keepers (`advold`): median level 16 / 16. After (`adventure`): 17 / 17. The new grooves and blockers add a little room; nothing breaks, skill gap still ~1×.
- Puzzle, first version (one dense board, since replaced): median level 17 / 17, so the lookahead bots nearly always cleared its 5 levels. The chapter puzzles that replaced it are checked by `tools/sim/puzzles.js` instead.
- Stress tests, greedy bot, 20 seeds: `newench` (only the new grooves) median 8; `newhaz` (a new blocker every level) median 5; `bag` 6. All games end normally.
- Bug found by the first run: two Safe grooves let `isOver` see a Safe→Safe pour as a way out, so a full board never ended (the sim looped). Fixed: only a pour from a groove a deal can reach counts.

## Dec 20 2026: 3×3 board, curses break after 3 merges, vows
Careful bot, Adventure, median level (p10–p90), 20–24 seeds. Old rules: 4×3 22 (12–25); 3×3 with 6 / 7 / 8 / 9 open: 4 / 10 / 12 / 12.
New rules, 3×3: 6 open 5, 7 open 10, 8 open 13; starting at top value 3: 6 open 7, **7 open 12 (11–17), the new default**.
Other modes on the new default: Classic 17, Sandbox 18, Bag 14. Vows: Tall grooves 1 = 11; rank 1 of all eight = 2.
Echo/Spring landings in random play: 12,244 of 12,336 on the arrow shown before the move; the rest had a covered or full target, or were a bonus echo that no longer fit.

## Dec 20 2026: bosses (tools/sim/bosses.js, careful bot, no overtime, 17–18 fights each)
Fights won, act 1 / 2 / 3: Miser 18/18/18, Trickster 18/18/17, Rot 17/17/17, Twins 17/17/11, Frost 18/17/3, Beekeeper 17/13/2, Tollkeeper 15/9/0, Vise 15/8/1, Jester 16/8/1, Conductor 17/5/0, Turnstile 17/5/0, Mason 18/2/0, Weaver 12/1/0.
The bot looks one move ahead and hardly uses items, so a 0 means hard, not impossible. No human results yet.

## Column only blocks both ways (Dec 20 2026)
Careful bot, 48 seeds, fights won in act 1 / 2 / 3. Losses are full boards, so the deal limits (5/7/9) didn't matter; the layouts got lighter instead.

| Boss | Before (in only) | Both ways, old layout | Both ways, one curse fewer (shipped) |
|---|---|---|---|
| Conductor | 45 / 12 / 0 | 29 / 0 / 0 | 43 / 7 / 0 |
| Weaver | 33 / 1 / 1 | 21 / 0 / 0 | 45 / 7 / 0 |

Adventure, 40 seeds: median level 12 before and after.

## Decay on every 3rd move (Dec 21 2026)
Was every 3rd deal (The Rot: every deal). Adventure, careful bot, 100 seeds: median level 12, as before.
The Rot, 24 fights, won within the old limits 5/6/8 in act 1 / 2 / 3: 24 / 24 / 21 before, 24 / 13 / 9 after; median deals 3/4/6 → 4/6/9. Every fight is still won, so the limits went up to 5/7/9 (now 24 / 20 / 19 within them).

## Campaign (Dec 21 2026, tools/sim/campaign.js, careful bot, 36 runs, retries up to 6 then forced on)
First-try clear % by chapter (1–14), act averages in the last column. "Before" = first CHAPS guess; "After" = shipped numbers (pass 4). Pass 2 and 3 were in between (act 3 36–54%, Rot 6–31%).

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | act 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Before | 100 | 94 | 89 | 100 | 72 | 100 | 69 | 89 | 97 | 44 | 72 | 44 | 17 | 17 | 91 / 80 / 38 |
| After | 100 | 94 | 92 | 100 | 83 | 100 | 89 | 94 | 92 | 86 | 44 | 39 | 39 | 39 | 94 / 92 / 40 |

Targets were about 90 / 60 / 30. Act 2 came out easier than the target because the Rot was eased (its range 7–11, last level 2 coins) after it sat at 6–44%. The bot never spends cash (it ends at $1000+) and barely uses items, so a human with a shop should find all of this easier; it is a floor, not a forecast.
- Typical deals per level (par 5): 0–3 in chapter 1, 3–8 later; boss levels 4–11 against limits 6–10.
- Biggest remaining hot spots: chapters 11–14 level 4 (45–68 lost of 36 runs' attempts), chapter 5 level 4.
- Tried and dropped: scoring the bot on coins made (`WMK`) or on level (`WLEVEL`): act 3 went 38 → 28–37% and the Rot got worse, so both default to 0.
- Other modes were checked unchanged (see the commit message): 40 seeded bot games over adventure, classic, bag, three boss fights and vows give identical final states with the old and new rules (`RULES_HTML=` in `load.js` points the sim at another copy of the page).

## Campaign, act 2 made harder (Dec 21 2026)
Careful bot, full runs from chapter 1, 24 seeds, first-try clear. Before: act 1 91%, act 2 93%. After: act 1 92%, act 2 60% (Trickster 95, Conductor 50, Tollkeeper 39, Twins 61, Rot 56). Act 3 untouched: 34% on the last full run.
- Wider number ranges make a chapter harder more evenly than bigger goals, which mostly pile losses onto the boss level.
- Items matter a lot: the old act 2 was 64% when each chapter started with no items, 93% with the 4–5 the bot had saved up.
- No human results yet; treat all of this as a starting point.

## Campaign, obstacles that stay and one of each special tray (Dec 22 2026)
Careful bot, full runs, 24 seeds, first-try clear, act 1 / 2 / 3: 91 / 62 / 32% before, 83 / 48 / 21% after both changes (not measured apart). Biggest drops: Rot 63 → 29, Twins 63 → 38, Jester 33 → 13, Vise 71 → 54. Level 3 now loses attempts of its own (Rot 16 → 39, Tollkeeper 3 → 21). Cash in chapter 7: $218 → $150; chapter 14: $562 → $313. About ±10 points of noise per chapter at 24 runs.

## Shop between chapters, extra deals, the Fire (Dec 22 2026)
Careful bot, full runs, 24 seeds, first-try clear, act 1 / 2 / 3: 83 / 48 / 21% before, 87 / 54 / 21% after. Cash at the end of chapter 7: $150 → $141; chapter 10: $260 → $175; chapter 14: $313 → $154. Chapter 14 was forced past more often (25% → 50%), chapter 11 too (8% → 25%): within noise at 24 runs or a real cost of having no shop just before the obstacle level, not settled. The bot buys an extra deal whenever it's out: 0–2 a chapter in acts 1–2, 1.4–4.9 in act 3.
The Fire (Bosses mode, 24 fights an act, limits 4 / 6 / 8): 24 / 24 / 24 beaten, 23 / 20 / 18 within the limit. As first built (1 / 1 / 2 piles, limits 6 / 8 / 10) nearly every fight was won with deals to spare. In an endless chapter (10 fights, no items): 8 beaten but only 1 within the limit; the Rot, Frost, Miser and Beekeeper there: 0 beaten.
Other modes: 28 seeded games (Adventure, Classic, Sandbox, Bag, three bosses) end the same as before.

## Sticky holds until a merge, One-way retired (Dec 22 2026)
Careful bot, each chapter on its own, 36 runs, first-try clear, before → after: chapter 2 (Beekeeper) 94 → 81%, chapter 8 (Tollkeeper) 25 → 22%, chapter 11 (Turnstile, now a Sticky row) 8 → 56%. Without "deals skip a tray while its coins are stuck", chapter 2 was 28%. The other chapters (15–16 runs each) stay within noise; the Weaver was forced past more (29 → 56%), not settled.
Bosses mode, 24 fights an act, won before → after: Turnstile 23/5/0 → 24/22/8, Tollkeeper 21/16/1 → 20/13/2, Beekeeper 23/19/6 → 22/7/2. The Beekeeper is much harder in acts 2 and 3 now, and in act 1 only 12 of its 22 wins came within the deal limit (was 23 of 23). In the campaign it is only chapter 2's boss and an endless one.

## Full re-sim of the shipped build, and what the shop and special trays are worth (Dec 22 2026)
Careful bot, full runs from chapter 1, 48 seeds, up to 6 retries a chapter. First-try clear by chapter:

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | act 1 / 2 / 3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 100 | 85 | 94 | 96 | 73 | 90 | 63 | 27 | 35 | 40 | 67 | 25 | 31 | 21 | 90 / 51 / 36 |

Cleared with no chapter lost: act 1 28 of 48 (58%), act 2 2 of 48 (4%), act 3 and the whole campaign 0 of 48. The first loss usually comes in chapters 5 to 8. The Tollkeeper (8) loses most on level 3, the Checkerboard, Weaver and Jester on the boss.

Act 1 only, 48 seeds each:

| | First-try clear | Whole act with no loss |
|---|---|---|
| Today | 90% | 28 of 48 (58%) |
| Nothing for sale (only the free Smash) | 78% | 11 of 48 (23%) |
| No special trays but Gold | 90% | 27 of 48 (56%) |

- The shop is worth a lot, so locking parts of it gives real room for progress between runs.
- Special trays barely matter to the bot in act 1. It looks only a move or two ahead, so a person who sets up an Echo or Forge may get more from them. Not measured in acts 2 and 3.

## Slots, temporary special trays and random runs (Dec 22–23 2026, tools/sim/slots.js, a prototype)
Prototype: special trays are bought, held and placed; they last 3 deals and switch off an obstacle under them. Items are sold singly. Setups are item / tray / charm slots. The bot shops, uses six items (not Swap, Rainbow or the Spare tray) and places trays by simple rules, so these are floors.

**Today's fixed campaign**, chapters 1–10, 32 runs each, first-try clear in act 1 / act 2: today's rules 85 / 53%; 3/0/3 89 / 32; 3/2/3 88 / 33; 5/2/3 89 / 35; 3/4/3 88 / 33; 3/2/5 89 / 36; 5/2/5 89 / 39; 4/3/4 89 / 41; 5/4/5 88 / 46; 3/2/3 with trays lasting 8 deals 92 / 36. About ±8 points on act 2. Losing the permanent special trays is probably what makes act 2 harder; act 1 doesn't show it.

**Random runs** (`--random`): 8 chapters, random boss and one random obstacle in each, everything on sale from the start, one life. Difficulty from bigger goals (4 numbers dealt throughout) and harder bosses held back to chapter 3 or 5 (`LATER`). 100 runs each, same bosses for each setup:

| Items / trays / charms | Chapters cleared | Against 3/2/3 | Finishes all 8 |
|---|---|---|---|
| 3 / 2 / 3 | 4.51 | | 20% |
| 3 / 0 / 3 | 3.67 | −0.84 ±0.51 | 11% |
| 5 / 2 / 3 | 4.29 | −0.22 ±0.21 | 15% |
| 3 / 4 / 3 | 4.50 | −0.01 ±0.40 | 17% |
| 3 / 2 / 5 | 4.53 | +0.02 ±0.27 | 21% |
| 5 / 4 / 5 | 4.84 | +0.33 ±0.44 | 31% |
| Today's rules | 4.27 | −0.24 ±0.72 | 26% |

- Slots aren't the limit. The bot buys about 0.4 items, 1 tray and 0.4 charms a chapter and still holds about $80.
- Difficulty: with goals up to 3× bigger and 4 numbers dealt, 20% of runs finish; dealing a 5th number from chapter 5 on, with smaller goals, none do (60 runs each). A bigger goal mostly means more deals.
- Lost at the boss (all setups): Weaver 43%, Conductor 34, Checkerboard 25, Beekeeper 23, Vise 21, Jester 20, Tollkeeper 16, Frost 9, Mason 8, Rot 5, Trickster 3, Miser 3, Twins 1, Turnstile 1, Fire 0. The hard ones only came late, so these aren't a level comparison.
- With any boss at any time, 30% of runs died in chapter 1.

**What one piece is worth** (`--gifts`): chapter 8 of a random run, no shop, 72 seeds, two of an item, tray or special coin, one of a charm. 44% clear with nothing. Points gained: Dynamite +29 ±11, Lean deals +18 ±12 (not sold in the campaign). Too close to call: Safe +13, Lucky +13, Twin +11, Fuse +10, Heavy pockets + Twin +10, Chain +8, $20 +8, +1 +7, Gold, Echo and Magnet +6, Smash, Forge, Wild and Extra deal +4, Sort and Spring +3, Insurance and Seed +1; all ±5 to 14. Nothing at all: Thaw (the bot only melts ice when the board is crowded), Scrap, Frostbite.

**Built as the Random run mode** (Dec 24 2026, `--configs "i3t2c3;game"`). With the same bosses and obstacles the built mode matches the prototype: 3.80 against 3.79 chapters, 80 runs each. Across 180 runs of the built mode the bot clears 3.7 chapters and finishes 14% of runs, below the 20% above (different draws, so partly luck). Still the bot's worst bosses: Weaver ends about half its fights, Conductor and Jester over a third in some batches.

## Do decisions matter? (Dec 23 2026, `tools/sim/gap.js`)
One level, "make 4 coins of the next number", 3×3 with numbers 1–5 unless noted, nothing sold, obstacles never break. Two players: plans 2 moves ahead, plans 5 ahead. **Gain** = how much more often the second one clears, at the deal limit where the first clears about 60% (no limit if it never gets there). 95% margins are about ±10. Bots, not people; the new rules are sim-only patches, each checked on a hand-made board.

**Sloppy vs careful is a bad test**: the sloppy bot (a quarter of moves random) did as well or better almost everywhere. Moves are free, and a random one shakes the short-sighted bot out of a rut.

| Boss (120 runs) | 2 ahead | 5 ahead | Gain |
|---|---|---|---|
| Mason | 21 | 63 | +42 |
| Conductor | 20 | 58 | +38 |
| Weaver | 14 | 44 | +30 |
| Vise | 48 | 77 | +29 |
| Checkerboard | 43 | 71 | +28 |
| Jester | 59 | 82 | +23 |
| Beekeeper, Frost | 28, 60 | 50, 82 | +22 |
| Trickster, Twins, Turnstile | 65, 69, 73 | 81, 82, 83 | +16, +13, +10 |
| Tollkeeper, Fire, Rot, Miser | 52, 72, 69, 65 | 58, 77, 73, 66 | +7, +5, +4, +1 |
| none | 76 | 75 | −1 |

**Rules (100 runs).** Even trays: wrong coins can't merge +15, can't enter **+34**. Odd: +10 → +18. Low: about +10 either way. Checkerboard with no entry on 3×3: too harsh (13% / 34%). Whole-board rules: no crossing other piles +33 but harsh (12% / 45%), **3 coins a move +29 and fair (61% / 90%)**, next door only +20 and very harsh, rows and columns only or diagonals only: unwinnable on 3×3.

**Free space vs coins** (numbers 1–7, 5-ahead player, 100 runs, clear by deal 8 / 12 / no limit): plain 20 / 62 / 86. One Safe 18 / 60 / 96. Two Safes 12 / 44 / 100. Vacancy 10 / 39 / 96. Endless Dispenser 61 / 63 / 63. Dispenser with 12 or 24 coins: about 20 / 20–27, as bad as losing the tray (7 / 20 / 31).

**Board size, no obstacles** (25 runs each, rough): the most numbers a board survives is about 6 on 9 trays, 9 on 12, 10 on 15. Gain: 9 trays with 6 numbers +31, 7 numbers +54; 12 trays −8 to +16; 15 trays +8 to +24, margins ±20. Moves a deal: about 20 / 23 / 27.
**Board size with restrictions** (60 runs, no-limit clear for the 2-ahead bot): Weaver 14% on 9 trays, 92% on 12 (6 numbers), 100% on 15 (7 numbers); Conductor 20 / 80 / 92; no-entry Checkerboard 13 / 67 / 68. Gain on 12 trays is still about +20 to +28; on 15 it runs from −7 (Mason) to +25.

**Drafted pieces** (100 runs, 5-ahead player, change in clear rate). Tray pieces sat on the middle tray for the whole level, not 3 deals, so they look stronger than they would be. Items and coins: two of each.
| Piece | Plain, 6 numbers, 8 deals (72%) | Weaver, no limit (41%) |
|---|---|---|
| Solitaire | −3 | **+56** |
| Quick tray | **+22** | **+33** |
| Evens | **+22** | +15 |
| Lean deals (built) | **−37** | **+44** |
| Dynamite (built) | +3 | **+39** |
| Melt | +5 | **+28** |
| Pluck | +3 | **+23** |
| Vacancy | **−38** | +18 |
| Deep tray | +3 | +18 |
| Crowbar coin | – | +16 |
| Spark coin | +11 | +15 |
| Leader coin | +12 | +5 |
| Riser, Sorter, Flip | 0 to +4 | −4 to +1 |

Long life and Dare weren't tested.

## 15 numbers on 15 trays (Dec 26 2026, `tools/sim/gap.js`)
Matt asked how the store games' size plays next to ours. No goal, stopped at 40 deals, 28 games per row (margins about ±18), raw games filed as `fifteen-dec26`. 2 / 5 = moves the bot plans ahead.

| Trays, numbers | Going at 40 deals, 2 / 5 | Median deals | Moves a deal |
|---|---|---|---|
| 7 of 9 open, 3 (our start) | 64% / 96% | 40 / 40 | 10 / 11 |
| 9, 5 | 61% / 96% | 40 / 40 | 15 / 16 |
| 9, 6 | 4% / 75% | 25 / 40 | 15 / 17 |
| 9, 6, one re-sort | 46% / 100% | 38 / 40 | 14 / 17 |
| 15, 8 | 100% / 100% | 40 / 40 | 25 / 27 |
| 15, 10 | 96% / 100% | 40 / 40 | 26 / 27 |
| 15, 12 | 54% / 96% | 40 / 40 | 25 / 27 |
| **15, 15** | **0% / 54%** | 18 / 40 | 23 / 28 |
| 15, 15, one re-sort | 7% / 85% | 26 / 40 | 21 / 27 |
| 15, 15, two re-sorts | 22% / 100% | 34 / 40 | 21 / 27 |
| 15, 15, all equally likely | 0% / 0% | 4 / 7 | 16 / 21 |
| the same, one re-sort | 0% / 0% | 9 / 13 | 13 / 18 |
| 16 (4×4), 15 | 18% / 86% | 21 / 40 | 26 / 30 |

- Planning pays there as much as on 9 trays with 6 numbers. The difference is the work: about 1.6 times the moves of that board, 2.5 times those of our start. Matt dropped it as mostly tidying.
- The re-sort gathers every coin and lays each number on its own tray; the bots use it only when the board is full.

## Obstacles one at a time, and Sort all (Dec 26 2026, `tools/sim/stages.js`)
Level 3 of a chapter on its own, careful bot, first try, chapters 7, 8, 10, 11, 12, 14. About 36 games per chapter and row (±16 points), about 218 per total (±7).

| | 7 | 8 | 10 | 11 | 12 | 14 | All |
|---|---|---|---|---|---|---|---|
| Before: all together, 3 merges | 86% | 36% | 41% | 75% | 81% | 50% | 61% |
| One at a time, 4 merges each, one more obstacle in acts 1 and 2 | 89% | 38% | 32% | 72% | 78% | 53% | 60% |
| The same, holding one Sort all | 100% | 72% | 62% | 78% | 100% | 75% | 81% |

- The level has about 22 merges. The last breakable obstacle used to go at merge 3, now at merge 7 on average.
- So obstacles last longer without the level getting harder. An earlier, smaller run (about 10 games a cell) found no clear difference between 2, 3, 4 and 5 merges each.
- Bots use Sort all only when nothing else merges. A person may use it earlier, or better.

## Obstacles dealt at random (Dec 26 2026, `tools/sim/stages.js`)
Levels 1 to 3 of a chapter in a row, careful bot, no loss on the way. 11 to 14 games per chapter and row, so single chapters are rough (±28 points) and only big gaps mean anything.

| Chance per deal by act, most out at once | 8 | 10 | 11 | 12 | 14 |
|---|---|---|---|---|---|
| Placed on level 3 only (the version before) | 43% | 50% | 57% | 79% | 29% |
| 30 / 40 / 45%, 1 / 2 / 3 | 27% | 36% | 9% | 18% | 27% |
| 50 / 60 / 70%, 1 / 2 / 3 | 18% | 18% | 9% | 0% | 10% |
| **30 / 30 / 20%, 1 / 2 / 2 (built)** | 29% | 43% | 50% | 43% | 31% |

- Act 3 can't take many: at 45% a deal, chapters 11 and 12 fell off a cliff.
- As built it's somewhat harder than before from chapter 8 on (about 39% against 52% over these five). Chapters 3 to 7 hardly notice (91 to 100% even at the 30 / 40 / 45% setting).
- Each run of three levels meets about 4 obstacles (2.6 before), and all twelve kinds come up on every tray.

## Trapdoor tray (Dec 27 2026, `tools/sim/gap.js`, setups `trap…`)
Rule from [notes-dec26d.md](notes-dec26d.md): holds 6, the 7th coin drops the whole pile. On the middle tray for the whole level. Player that plans 5 ahead, 100 games per row (margins up to ±10), cleared by deal 8 / 12 / no limit. The bot counts dropped coins as a loss (`TRAPW=3`, the setting it played best with).

| Middle tray | 6 numbers, no obstacles | Weaver, 5 numbers | Board ever full |
|---|---|---|---|
| Ordinary | 72 / 96 / 96 | 39 / 41 / 41 | 4%, 59% |
| Trapdoor as written | 59 / 92 / 100 | 72 / 95 / 100 | never |
| A drop costs a deal | 32 / 69 / 100 | 27 / 63 / 100 | never |
| Out of use for 2 deals after a drop | 51 / 88 / 96 | 27 / 33 / 34 | 4%, 66% |
| **Only your own moves spring it** | 70 / 94 / 99 | 60 / 80 / 81 | never |

"A drop costs a deal" looks a little worse than it is: the bot didn't know about the price.

Campaign chapters 5, 8, 10, 11 and 14, 10 to 14 games per chapter, so only the totals mean anything (about ±12): first try 34% without, **79%** with the Trapdoor as written, 45% (not a clear gain) if only your own moves spring it.

- As written it can't stay on a board: it always has room, so the board never gets stuck and Deal always works. It more than doubles the first-try rate, over what Sort all did for level 3 (60% to 81%).
- It also punishes at random. Two in three drops came from a deal, not from the player.
- Sprung only by your own moves, it does nothing on an easy board and a lot on a tight one, and every drop is a choice.
- Not tested: a Trapdoor for 3 deals only, as in the Random run.

## Spikes and the Thorn (Dec 27 2026, `tools/sim/gap.js`, setups `thorn…`, `spikes3`; `spikemove` = turn with every move)
Fights won, player that plans 2 ahead / 5 ahead. No deal limit for the first, the boss's own limit for the second. About 60 games a row, margins about ±14.

| | 2 ahead | 5 ahead | Planning pays |
|---|---|---|---|
| **Four corners in pairs, every deal (built)** | 48% | 84% | +35 |
| The same, every move | 77% | 90% | +24 |
| Three spiked trays, every deal | 59% | 78% | +19 |
| The same, every move | 73% | 93% | +31 |

40 games each: spikes on eight trays 0%, on two columns 3%; for comparison the Conductor 20% / 55% (+35) and the Tollkeeper 40% / 48%.

- The Thorn rewards planning about as much as the Conductor does.
- As a campaign boss (`campaign.js --ways`, 24 games each) it's cleared 79% in chapter 4, 96% in 7, 46% in 9, 75% in 13. The target is about half, so it's on the easy side except in 9.
- Trial level "Spikes A and B" (7 deals, two trays of each group on the edges, 60 games): 40% planning 2 ahead, 75% planning 5 ahead. With five spiked trays 10% / 45%, with six 3% / 10%: four is the most a 3 × 3 room takes.

## A move limit (Dec 27 2026, `tools/sim/gap.js`, setups `m12`, `m12r`, `b80`…)
At most so many moves between two deals. Plain 3 × 3 board, 5 numbers, make four 6s, no deal limit; a full board with no moves left is lost. 110 games a row.

| Moves a deal | 2 ahead | 5 ahead | Planning pays |
|---|---|---|---|
| No limit (the bots use about 21) | 100% | 100% | 0 |
| 15 | 82% | 89% | +12 ±11 (within 7 deals: 66% / 78%) |
| 12 | 30% | 51% | +21 ±12 |

- 8 or fewer: nobody wins (60 games). 18 and up: hardly noticed (27 games).
- A merge that gives a move back didn't clearly change anything (27 games).
- A budget for the whole level instead (43 games): 80 moves 35% / 51%, 100 moves 65% / 70%.
- Clumsy play (one random move in four) didn't clearly cost more under any limit; those rows are small.
- The bots don't try to save moves, so a person would probably do better than this.

## Noise: moves raise the price of the next deal (Dec 27 2026, `tools/sim/noise.js`)
Matt's idea, after Clank!: you're fighting the temple. Boss fights only. After some free moves each one adds to the price of the next deal, a merge takes some off, and a deal past the boss's limit adds $5, then $10, $20… You pay when you deal; can't pay = the run is over. It replaces the button that sells deals and the bigger piles. Built on dev the same day, off by default: gentle in acts 1 and 2, harsh in act 3 (config `built` plays the page's own rule).

205 boss fights a cell (chapters 2, 3, 4, 5, 7, 9, 11, 13), the same boards for every rule, arriving with about $48 (the bot kept $20 back in the shop). Free moves / $ a move / $ off a merge / first deal past the limit.

| Rule | Careful | Clumsy (1 move in 4 random) | Care pays | Paid a fight, careful | Moves a deal |
|---|---|---|---|---|---|
| Today | 70% | 77% | −7 ±7 | $10 | 20 |
| Only deals past the limit cost ($5, 10, 20) | 70% | 77% | −7 ±7 | $9 | 20 |
| **Gentle 12 / 1 / 3 / 5** | 69% | 64% | +5 ±8 | $20 | 15 |
| **Harsh 8 / 2 / 3 / 5** | 61% | 49% | +12 ±8 | $34 | 13 |

- Today clumsy moves cost nothing; noise turns that round.
- The careful bot only ever went broke after the boss's limit. Clumsy play also went broke before it.
- A bot that doesn't know about noise wins 54% under the gentle rule, one that does 69% (85 fights).
- No merge discount: $29 a fight instead of $20. No free moves: 56% won (even with $5 off a merge). Free moves between 8 and 15 hardly matter at $1 a move.
- A poor start: arriving with $10, $30 or $60 wins 61 / 68 / 69% (gentle), 48 / 53 / 58% (harsh). So there is a spiral, a small one (85 fights a cell).
- Not tested: a whole run on one life, where paying a boss leaves less for the next shop. Chapter 5's numbers are off: the bot shuffles for ever in small rooms, which a person wouldn't.

## Dec 28 2026: progress between runs
All tables are in [meta-progression.md](meta-progression.md) under *What the bots say*; the script is `tools/sim/meta.js`, about 9,400 games. In one line: single powers, items and tray upgrades are worth 0 to 11 points a chapter, all together they turn 1.9 cleared chapters on one life into 4.6 of 5.
