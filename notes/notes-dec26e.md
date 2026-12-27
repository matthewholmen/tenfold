# Fifth notes, Dec 26 2026
Matt's answers and new notes, in order. *Claude:* marks a suggestion Matt hasn't agreed to; nothing marked that way is built or simmed.

## Links
| | Play | Code |
|---|---|---|
| **Tenfold** (the descent, on dev) | [play dev](https://matthewholmen.github.io/tenfold/dev/) · [level builder](https://matthewholmen.github.io/tenfold/dev/?build) | [tenfold](https://github.com/matthewholmen/tenfold) |
| **Tenfold Flat** (the original) | [play](https://matthewholmen.github.io/tenfold-flat/) · [level builder](https://matthewholmen.github.io/tenfold-flat/?build) | [tenfold-flat](https://github.com/matthewholmen/tenfold-flat) |

## Built, on dev
- **Level builder draws the room**, 1 × 1 up to 8 × 8, in any of the six rooms or plain.
- **Flat game** is its own project now, a frozen copy with all the old modes.
- **Snake** replaces Echo in chapter 4. A merge makes 3 coins and always throws them: to a match, else an empty tray, else any tray next door. No single tray has room for all three: they spread out. Only what fits nowhere stays.
- **Goals:** see below.
- **Side numbers:** the top block has none any more. The blocks under it keep theirs, or you'd only have their colour.
- **A full tray** has a light round its base. (First version had a light per place and a ring on the top coin: too busy.)
- **Beekeeper:** a hive in the corner and three bees (two while fewer than 8 trays are open). Coins the honey runs over are stuck until the bees move on. The tray under a bee has honey. Every deal each bee flies one tray on and takes its honey along.

## Answers
**Did Echo need a matching neighbour?** A match or an empty tray. With neither, you got no free coin at all, and nothing told you. The Snake no longer has that problem.

**Were goals off?** Yes, for two reasons:
1. The coins you made for earlier levels stayed. Ten old 5s merging into 6s counted as "made a 5", so a boss could end at once. In the bot's runs the chapter 2 boss ended after one merge 63% of the time.
2. A boss met before its usual chapter asked for two coins fewer: one merge.

Now a finished level's coins are **handed in**: they rise out of the room. Only the number asked for counts. An early boss asks for four like the others, with two more deals. After that: no boss over in one merge in a full bot run, and 70% of chapters won on the first try (67% before).
- Still true: the first level of a chapter can be nearly done by its opening deal. It's the warm-up, so I left it.

## Parked
- **Keyboard directions** still don't make sense to Matt. Mobile first; look again later.

## A turning mechanic (*Claude:* pick one to try)
Today turning only changes what you see. The aim: turning is a choice, seen at a glance, and never a way to get stuck.

1. **The tipping room. My pick.** The room leans towards you, so a deal slides down and lands only on the trays nearest you. Turn the room to choose who gets the coins.
   - One rule, no words: coins visibly slide in from the back.
   - Every deal becomes a decision, also in the levels we already have.
   - Worry: always aiming at the same trays could be too strong. Sim first. Start with one chapter or one boss.
2. **Two-faced coins.** The coin has another number on its other side, and a quarter turn flips them all.
   - Strong picture, but you'd have to remember every hidden side. Better as a rare special coin: one or two in the room.
3. **Levers on the outside.** Each wall has a lever that swings a chute. The chute shows where the next pile lands.
   - Clear and physical, but a tap more for every deal. Good for one boss (the Conductor below).
4. **Floor puzzle.** Signs in the floor; a door opens when every line shows different numbers on top, seen from its own side.
   - A lock or a last boss, not an everyday rule. The number lock in the builder is a first step.

## Bosses that show it (*Claude:* ideas, only the Beekeeper is built)
The test for each: turn the sound and the words off. Can you tell what it does after two deals?

| Boss | What you see | What it does |
|---|---|---|
| **Beekeeper** *built* | A hive, bees over honey trays | Honey moves on with every deal |
| **Miser** | A dragon asleep on a heap of gold in the corner | Snatches the top coin of the tallest pile at a deal; a merge next to it makes it drop them all |
| **Frost** | Snow, and frost creeping over the floor | The next tray to freeze is already white at the edges |
| **Mason** | A golem building with bricks | Puts up one fence a deal; a merge beside it knocks it down |
| **Vise** | Two stone jaws on opposite walls | They close a notch each deal and push a line of trays from 10 to 6 places; a merge between them forces them open |
| **Trickster** | A mask and three cups | Covers three piles with cups and swaps two of them in plain sight |
| **Conductor** | A little train on rails round the edge | Coins on the rails ride one tray on with each deal; you switch the points |
| **Tollkeeper** | A troll at a gate | Holds up a number; the first move must pay with that coin |
| **Twins** | Two statues with a mirror between them | What you put on one side, the other copies |
| **Rot** | Mushrooms growing on a pile | Every 3 moves they grow; at the third the pile drops by one. A merge clears them |
| **Turnstile** | A turning gate in the middle | Pushes the four trays around it one place on, coins and all |
| **Checkerboard** | A chess board and a knight | Coins move only as the piece on the board moves |
| **Weaver** | A spider spinning threads between trays | You can't move across a thread; a merge at one end cuts it |
| **Jester** | A wheel of pictures on the wall | Spins at each deal and stops at one trick of a boss you've beaten |

*Claude:* next I'd build the **Frost** (only the look and the warning, the rule stays) and the **Turnstile** (real movement, close to the turning idea).
