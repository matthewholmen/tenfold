# Coin sort sim

Bots play the real game rules (cut straight out of `dev/index.html`) for many seeded games, to compare rule ideas.
Design and reasoning: [notes/sim-plan.md](../../notes/sim-plan.md).

```
node tools/sim/run.js                                  # today's defaults, 100 seeds, careful / sloppy / greedy
node tools/sim/run.js --runs 300 --bots careful,sloppy
node tools/sim/run.js --compare base,core              # one table per variant, same seeds
node tools/sim/run.js --compare base,adventure,classic # the new-game modes
node tools/sim/run.js --variant oldmagnet --bots dealer
node tools/sim/run.js --set win=8,skew=60              # any Tune setting (keys from DEF in dev/index.html)
node tools/sim/run.js --cap 400                        # stop a game after this many deals (default 1500)
```

```
node tools/sim/campaign.js                       # the whole Campaign, 24 runs, careful bot (6 workers, ~100 s budget)
node tools/sim/campaign.js --runs 36 --budget 500 --only 5,6   # just those chapters, each from a fresh start
node tools/sim/campaign.js --endless 2           # two endless chapters after the 14
node tools/sim/campaign.js --door tray           # how it picks a door: any (default), easy, hard, tray, prize, one (no choice)
node tools/sim/campaign.js --ways 9:twins,conductor/4:fire   # one attempt at a chapter with that boss
node tools/sim/casual.js --runs 16 --procs 6     # Casual: its rules, then how far a bot gets and how many hammers it earns (--rules: only the rules)
node tools/sim/level1.js                         # exhaustive check of the fixed first level
```
`node tools/sim/custom.js --runs 400` plays random level-builder levels to catch crashes and illegal boards (`--from 401` starts at another seed, to run parts at once).

`node tools/sim/timed.js --runs 30 --tempo 1.8,2.6` plays the builder's timed levels with a set number of seconds a move.

`node tools/sim/glass.js --runs 24` plays the level in `sketches/glass-level.html` (`--log`: the shortest win, `LV=…`: try a change).

Raw results go to `tools/sim/out/` (not committed).

## Files
- `load.js`: cuts the `// RULES` block out of `dev/index.html` and runs it, seeded. Variants patch its source.
- `play.js`: one game loop, mirroring the page (merges after each action, shop after level-up, Deal greyed out when no room).
- `bots.js`: the board score and the bots.
- `variants.js`: named rule changes (settings and/or source patches).
- `run.js`: runs it all and prints the table.
- `campaign.js`: Campaign runs with retries (up to 6, then the chapter is forced past); one row per chapter: first-try clear, tries, boss within its deal limit, median deals per level, board fill at each deal, cash, which level lost. `level1.js`: exhaustive search of the fixed first level.
- `replay.js`: a browser-side before/after check for refactors of `dev/index.html` (see CLAUDE.md).

## Bots
| Bot | Plays |
|---|---|
| careful | Looks 2 moves ahead; deals only when no plan improves the board |
| sloppy | careful, but 25% of its moves are random. careful ÷ sloppy = the **skill gap** |
| greedy | Best single move. Stalls on plateaus, so it's weaker than a person; for reference |
| random | Random sensible moves, deals a third of the time. The floor |
| dealer | Only deals. Sanity check: should die at once (with the old Magnet it ran to level 93) |

All bots buy from the shop with the same priority list, so shop changes compare fairly.

## Columns
- **level p10 / median / p90**: level reached in a bad, typical and good game.
- **best**: average best coin. **deals/lv**: deals per level. **ot-deals**: overtime deals per game.
- **moves/deal**, **items**: items used per game.
- **choices-wide**: share of decisions where the best and worst option score far apart (a wrong move was possible).
- **ends**: `over` (no room), `stuck` (Deal greyed out and nothing helps), `cap` (hit the deal limit).
- **at death**: values on the board, stranded coins (below the dealt band), share dying in overtime.

## slots.js
Prototype of temporary special trays, slots per type and random one-life runs, as patches on the real rules. See its header; results are in `notes/sim-results.md`.
- `node tools/sim/slots.js --configs "today;i3t2c3" --runs 24 --to 10`: the campaign, with retries.
- `node tools/sim/slots.js --random --configs "i3t2c3;i5t4c5:o2" --runs 60`: random runs, one life (about a second a run).
- `node tools/sim/slots.js --random --configs "i3t2c3;game"`: `game` is the Random run mode as built, on the same draws as the prototype.
- `node tools/sim/slots.js --gifts "none;dyna;forge" --at 8 --runs 72`: what one piece is worth.

## gap.js: do decisions matter?
`node tools/sim/gap.js --set bosses|three|moving|space|pieces|piecesw [--nums 5] [--runs 60] [--budget 55]`, or `--configs "4x3n6:weaver+vacancy;plain"` (columns x rows, numbers 1–n, then rules joined with +). Plays one level with a player that plans 2 moves ahead and one that plans 5; the gap between them is how much thinking pays. `sloppy` is in there too, but it isn't a useful measure (see notes/sim-results.md). New rules are patches at the top of the file.
- `"@Twelve trays"` plays a finished level from the `TRIES` block in `dev/builder.js`; `REAL=1` keeps its deal limit. Without it any Dispenser level looks fairer than it is, since coins can still be pulled after the last deal.
- `trap`, `trapcost`, `traprest`, `trapsafe`: the Trapdoor tray and its variants. In the campaign: pass `trapPatch()` from `gap.js` as `PATCH`.
- `collect.js` files an `--out` run into `notes/data/*.csv`. Do this for every run worth keeping, and add a line to `notes/data/README.md`.

`node tools/sim/temple.js` checks Temple mode's rooms and finds new boards (`--find t3`).

`node tools/sim/traps.js` checks the rule of each of the ten traps.

`node tools/sim/spikes.js` checks the spikes, the Thorn's corners and the way out of a stuck board.

`node tools/sim/oldsave.js` opens old saves as a player would (`DEV` off) and plays new games: no Echo, no Snake, no Bomb coin anywhere, no shop open in the middle of a level.

`node tools/sim/sly.js` checks Sly's swap: the two top coins, what obstacles keep, three a level, and that a board it can get going isn't lost.

`node tools/sim/noise.js` tests moves that raise the price of the next deal, in boss fights: `--make` plays up to the bosses and keeps the boards, `--from` fights them under each rule. See its header.

`node tools/sim/meta.js --set minus|act|endless|limits|…` tests progress between runs (powers, tray upgrades, starting items, Challenge steps) as patches on the real rules; nothing of it is in the game. See its header. `--show FILES` adds up earlier runs. Results: [notes/meta-progression.md](../../notes/meta-progression.md).

`node tools/sim/darkside.js round|heights|pipe` tries the bonus round, the hills and the pipe (notes/dark-side.md). None of it is in the game. A `heights` or `pipe` game takes about 8 seconds: use `--budget 280` for numbers you can trust.

`node tools/sim/clearout.js` solves the Clear out puzzles with the real rules; `--compare` puts the readings of the idea side by side, `--find 6 --sets 2,2,1,1` looks for boards. See its header.
