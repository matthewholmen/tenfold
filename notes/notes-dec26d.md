# Fourth notes, Dec 26 2026
Matt's brain-dump, answered. *Claude:* everything under "Questions" is a suggestion Matt hasn't agreed to; nothing there is built or simmed.

## Built, on dev
- **Pickaxe**: breaks a tray's obstacle or ice for good, a boss's too. Rare, $14, from chapter 3.
- **Rarity**: there was one step (Sort all was the only rare item). Now Sort all and the Pickaxe share it: each is in about 15% of shops, never both at once.
- **Magnet tray** is a horseshoe, ends towards you. The Magnet trap has the same shape in black.
- **Keys** lie as you see the room and follow every turn: W back, S middle, X front, A left, D right.
- **Closed trays**: a dark plate with a gold padlock, the same in all six rooms.
- **Sticky**: loose = a slab of slime under the pile. Stuck = the pile itself is coated.
- **CLAUDE.md** cut from about 100 KB to under 10; the old text is whole in [history.md](history.md). It now asks for a wrap-up of five lines at most.

## Questions

### Echo, Forge, Spring: why all three?
| Tray | A merge leaves here | and next door | Coins in all |
|---|---|---|---|
| Plain | 2 | | 2 |
| Forge | 3 | | 3 |
| Echo | 2 | 1 | 3 |
| Spring | | 2 | 2 |

Forge and Echo give the same thing in a different place. Spring gives nothing extra, it only empties the tray.
- **Keep two, as opposites.** Forge: three coins, they stay. Snake: three coins, they all jump next door. Same gain, so the choice is only *where* you want them.
- Echo goes, and the Snake takes chapter 4. That leaves chapter 6 free for the trap tray below.
- Check first in the sim: a Snake that also empties its tray may be too good.

### Trap tray
**Trapdoor.** Two wooden doors under the pile. It holds 6 coins; the 7th drops the whole pile into the dark.
- Good because it cuts both ways: deals can spring it on coins you need, or you feed it junk on purpose.
- Look: the doors sag a little with every coin and light shows through the crack. No number needed.
- Risk: dropping junk for free is strong (the Fire has the same problem). If the sim says so, a dropped pile costs a deal.

### More special coins
Sold now: Lucky, Wild, Twin, Seed. Already built but not sold in the campaign: Key, Bomb, Lead, Ghost, Mimic, Copper. In this order:
1. **Bomb** (built): a merge knocks the top coin off nearby trays. It needs only a picture.
2. **Drill** (new): a merge with it counts double against the obstacle that's next. It fits obstacles that break one at a time.
3. **Magnet coin** (new): where it lands, matching top coins next door jump on.
4. **Mimic** (built), if Wild turns out too strong.

Leave Copper and Ghost out: too small to notice.

### A new set of coins: element and rarity
The idea holds up. Ten matching coins become two of a **higher rarity**, same element.
- **Element = colour and symbol** (ember, tide, leaf, spark). **Rarity = cut** (rough stone, cut gem, crowned gem). Both have to be readable on the edge of a buried coin, about as tall as today's number. That's the hard part.
- By itself it's today's game with other pictures: 4 elements × 2 rarities is 8 kinds on the board, a little more than the 6 or 7 numbers act 3 deals now.
- **Crafting is what makes it new.** Five ember on five tide, same rarity, merges into steam. Today a mixed pile is always a mess; here some mixed piles are a plan.
- Goals could then read "make two crowned embers" or "make one steam".
- What it costs: recipes to learn, no obvious order (5 comes after 4, but what comes after leaf?), and Odd, Even, Low, +1 and the goals all need a new meaning.
- **Try it as a sketch before anything else**: 3 elements, 3 rarities, one recipe, nine trays. The question it answers: do you ever build a mixed pile on purpose?

### Progress between runs
**First decide what a run is.** Today you can retry a chapter for ever, so nothing is lost and there's nothing for progress to soften.
- **A run = one act, one life.** The bot clears act 1 without a loss about half the time, close to the 50/50 Matt wants.
- **Trophies on the wall.** A boss's first defeat hangs its trophy in the room and unlocks its answer in the shop, for good. The walls get a job, and the start stays simple.
- **Pack one thing.** Before going down, take one unlocked item along. A choice, not a stat.
- **Start deeper.** Once act 1 is beaten, a run can start at act 2 with a small kit, so the easy part isn't replayed.
- **Challenges** for the strong player: harder rules, better prizes.
- No permanent extra power (more cash, more trays): it makes the game softer the longer you play.

| Beat | Unlocks |
|---|---|
| Miser | Piggy bank |
| Beekeeper | Off switch |
| Frost | Frostbite |
| Mason | Swap |
| Vise | Spare tray |
| any act's last boss | a rare item: Sort all, then the Pickaxe |

First run's shop: Smash, +1, Sort, Lucky coin, Extra deal.

### The flat game as its own project
**Yes, and in two steps.**
1. Copy today's project as it is to a new folder and repo, the flat game with all its modes and the level builder. It's frozen there: playable, not maintained.
2. Take out of this one: Adventure, Bag, Classic, Sandbox, Bosses mode, Puzzle, the Plain look. Later the unseen flat board under the room, which today still runs the animation timing, the keys and screen readers. That last part is the real work.
- **To decide: the level builder and Temple.** Both only draw flat trays. The builder is where new ideas get tried, so either it learns to draw the room, or it moves out too.
- Live still runs the flat campaign, so the descent has to ship before step 2.
