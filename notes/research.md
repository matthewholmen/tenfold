# What the testing says so far

*Dec 23 2026. The one-page version. Full tables: [sim-results.md](sim-results.md). Every game: [data/](data/README.md).*

**How to read it.** Bots play the real rules hundreds of times. The main question is "do decisions matter?": how much more often does a bot that plans **5 moves ahead** clear a level than one that plans **2**? That gap is called the *gain*. Most gains are good to about ±10 points. Bots show where thinking pays, not what's fun, and no human results are in here yet.

## The big ones
1. **Running out of room is what makes planning pay.** Across 62 setups, the more often the 2-ahead bot dies on a full board, the bigger the gain: about +8 when that never happens, +36 when it's 60 to 90% of games. When it always happens the gain drops again, because nobody can win.
2. **Movement restrictions are one good way to run short of room; more numbers is the other.** Mason, Conductor and Weaver gain +30 to +42. A plain 3×3 board with 7 numbers gains +46 with no obstacle at all. Where the board rarely fills, restrictions still gain about twice as much as everything else (roughly +15 against +8, a small sample).
3. **A tight deal limit alone doesn't add decisions.** Miser, Rot and Fire are lost on deals rather than room, and gain +1 to +5.
4. **Room and coins pull against each other.** Safe, Vacancy and Lean deals give room and cost coins. The Dispenser does the reverse.
5. **Random moves cost nothing**, first seen Dec 18 and again on Dec 23, because moves are free and unlimited. Dealing too early is what hurts. That's why sloppy against careful always looked flat.

## Obstacles and bosses
| Gain | Which |
|---|---|
| **High, +28 to +42** | Mason, Conductor, Weaver, Vise, Checkerboard |
| **Middle, +13 to +23** | Jester, Beekeeper, Frost, Trickster, Twins |
| **Low, +1 to +10** | Turnstile, Tollkeeper, Fire, Rot, Miser |

- **The Tollkeeper breaks the pattern:** the board fills half the time but planning gains only 7. Its Gate moves at random, so there's nothing to plan for.
- **Odd and Even trays are better when wrong coins can't go in:** Even goes from +15 to +34, Odd from +10 to +18.
- **"3 coins a move" for the whole board:** +29, and still fair. "No crossing piles" gains +33 to +48 but is brutal. "Rows and columns only" can't be won on 3×3.

## Room against coins
Crowded 3×3 board, 5-ahead bot:

| | By deal 8 | No limit |
|---|---|---|
| Plain | 20% | 86% |
| Vacancy | 10% | 96% |
| Two Safes | 12% | 100% |
| Endless Dispenser | 61% | 63% |

- **An endless Dispenser cancels a deal limit:** the bot lives off it once the deals are gone. On 12 trays, 30 coins and 6 deals works (28% against 73%).
- So levels can be about different things: short on room, or short on coins. The same piece is good in one and bad in the other.

## Board size
- More trays hold more numbers: about 6 on 9 trays, 9 on 12, 10 on 15.
- Bigger boards make restrictions fair (Weaver, 2-ahead bot: 14% on 9 trays, 92% on 12) and still leave a gain of about +20.
- Size alone mostly adds tidying: 20 moves a deal on 9 trays, 27 on 15.

- **15 numbers on 15 trays** (Dec 26, 28 games a row): 0% of the 2-ahead bot's games and 54% of the 5-ahead bot's last 40 deals, at about 2.5 times the moves a deal of our start. Dropped by Matt as mostly tidying. One re-sort lifts 54% to 85%, and 75% to 100% on 9 trays with 6 numbers.

## Pieces, sorted into rarities
Change in clear rate for two items or coins, or one tray or charm. *The rarities are Claude's first guess, for Matt to change.*

| Rarity | Piece | Open board, 8 deals | Against the Weaver |
|---|---|---|---|
| Mythic | Solitaire | −3 | +56 |
| Rare | Quick tray (tested as permanent) | +22 | +33 |
| Rare | Evens / Odds | +22 | +15 |
| Rare | Dynamite | +3 | +39 |
| Rare | Lean deals | −37 | +44 |
| Uncommon | Melt | +5 | +28 |
| Uncommon | Pluck | +3 | +23 |
| Uncommon | Vacancy | −38 | +18 |
| Uncommon | Spark coin | +11 | +15 |
| Uncommon | Crowbar coin | – | +16 |
| Uncommon | Deep tray | +3 | +18 |
| Common | Leader coin | +12 | +5 |
| Common | Riser, Sorter, Flip | 0 to +4 | −4 to +1 |

Changes under about 10 points could be luck. A piece that scores low but is fun belongs in Common, and gives the better ones something to be better than. Today's pieces were measured another way (chapter 8 of a random run): only Dynamite (+29) and Lean deals (+18) stood out.

## The run and the shop
- **Difficulty comes from more numbers, not bigger goals.** Four numbers with goals up to 3× bigger: 20% of random runs finish. A fifth number from chapter 5: none.
- **The campaign today** (bot): first-try clear by act is 90 / 51 / 36%. Act 1 with no loss: 58%, or 23% with nothing for sale. The shop matters.
- **Slots barely matter yet.** 3 items, 2 trays, 3 charms is enough; the bot ends with $80 it doesn't want to spend.
- **Two temporary trays** are worth almost a chapter in a random run, but don't replace the permanent ones in act 2 (53% → 33% first try).

## What we don't know
- Whether any of it matches a person. The first thing to compare is Matt on Twelve trays: the bots clear it 28% (2 ahead) and 73% (5 ahead) of the time.
- Swap, Rainbow, the Spare tray, Long life and Dare: never tested. Thaw is undersold, since the bot only uses it when crowded.
- Quick tray, Riser, Sorter and Deep tray for 3 deals instead of a whole level.
- Whether crowding from more numbers *feels* as good as crowding from restrictions. The bots can't tell them apart.
- Bigger boards were only tested with 25 to 60 games each.
- Moves are still free. A move limit was suggested on Dec 18 and never tested.
