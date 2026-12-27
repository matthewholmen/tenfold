# Raw test data

Every game behind [research.md](../research.md), one row each. The CSVs open in Numbers, Excel or Google Sheets. Added with `node tools/sim/collect.js`.
Kept from Dec 22 2026 on. Earlier tests (Dec 18 to 21) only survive as the tables in [sim-results.md](../sim-results.md).

## levels.csv: one level, played once
| Column | Meaning |
|---|---|
| test, setup | Which test, and the rules in it. Names are listed at the top of `tools/sim/gap.js` |
| board, numbers | Columns x rows, and the highest number dealt (blank for the Twelve trays tests: see below) |
| plans_ahead | 2 or 5 moves. "2 (1 in 4 random)" is the old sloppy bot |
| seed | Same seed = same luck, so setups can be compared game by game |
| result, deals, moves | Cleared, full board, or gave up at 40 deals; when it ended |

A deal limit isn't in the data: count a game as cleared within N if `result` is cleared and `deals` ≤ N. The exceptions are `twelve-endless` and `twelve-finite`, which had real limits.

**Twelve trays tests:** `@A6` is the layout that shipped, with numbers 1 to 6, an endless Dispenser and no limit; `@noSafe` and `@noDisp` leave one tray out; `@B7` is another layout with numbers 1 to 7. In `twelve-endless` the last digit is the deal limit (`@A5`; `@B7l` = 7). In `twelve-finite`, `@d30l6` = 30 coins in the Dispenser and 6 deals.

**Trapdoor tests** (`trapdoor-dec27`, `trapdoor-tight-dec27`): `trap` = the rule as written, the others are its variants; see [sim-results.md](../sim-results.md).

## chapters.csv: one campaign or random-run chapter
| Column | Meaning |
|---|---|
| test, setup | `i3t2c3` = 3 item, 2 tray, 3 charm slots; in `one-piece` the setup is the piece |
| tries, forced | Tries it took, and whether the bot was pushed past it after too many losses. In `random-runs` and `one-piece`, 2 tries = lost, and the run ended |
| lost_on_level | Which of the 4 levels it lost on (4 = the boss) |
| boss, obstacle, cash_after | Blank where the test didn't record it |
