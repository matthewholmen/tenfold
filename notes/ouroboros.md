# Ouroboros (concept only, Matt, Dec 29 2026)

**Status: parked.** Built and playable in the level builder, not in the campaign or on live. Matt's note: "every round a tray's top coin moves to the bottom; could replace the current snake or be its own tray type."

- **Where:** branch `claude/ouroboros-a714d7`, tray key `ring`. Play: `/dev/?build#try13` on that branch. Rule check and bots: `node tools/sim/ring.js`.
- **Rule:** a round is a deal. Before the new coins land, the matching coins on top go to the bottom, in the same order. One coin or one number: nothing changes. A full mixed pile turns too. Ice, stuck coins, raised spikes, a lock, a Dispenser, the high end of a Seesaw or a Lead coin on top: the pile keeps still. It never makes a merge by itself. All matching coins and not just one, because one at a time splits a group up.
- **Look:** a green block, a light-green snake biting its tail round the pile and on each side; its spots travel while the pile turns.

## What the bots say
**Normal levels** (two trays, 144 games each): 86% reach the boss with or without it; the old Snake 92%, Forge 95%, Safe 96%. A careful player sorts mixed piles before dealing, so it hardly ever has something to turn.

**Boss fights**, where moves cost and mixed piles stay (288 each, only the fight):

| | won | chapter 3 / 8 / 13 | turns a deal |
|---|---|---|---|
| plain trays | 74% | 91 / 85 / 45 | 0 |
| two Ouroboros | 76%, could be luck | 92 / 86 / 50 | 0.5 |
| all nine trays | 81% | 94 / 84 / 66 | 2.1 |
| two Forges | 79% | 91 / 89 / 58 | 0 |

So it's a help, never a boss's rule, and as a tray it's more pretty than useful.

## If it comes back
- **Claude's pick:** a charm for the last act: "At every deal, the matching coins on top of each pile go to the bottom." Not built.
- As a tray it can take the old Snake's place (key `spring`, out of the campaign); one snake is enough.
- Not checked: a real phone, and the levels before a boss with all nine trays turning (only 16 games).
