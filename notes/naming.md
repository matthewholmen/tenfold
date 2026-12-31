# Names: what everything in the game is called

Dec 30 2026. Matt said yes to all of it, and it's on dev: every text in the page and the level builder, and the picture of gold. The short version is under Words in CLAUDE.md; `node tools/words.js` finds old words that slip back in. Code keys, comments and older notes keep the old words. Live follows with the next ship; friends who test there know the old words until then.

## The idea
**You're in a room of blocks, stacking coins. Traps are on the blocks, runes are in the walls. You spend gold on the way down and keep the gems.**

Each thing gets one word, and each word means one thing.

## The words

| Word | What it is | Was | How to say it |
|---|---|---|---|
| **Block** | What coins stand on | tray | Coins go **on** a block, never in. A plain block, a full block, an empty block |
| **Bonus block** | A block made of something that helps: Mint, Forge, Safe, Magnet, Drawer, Pedestal, Maw. Two in one that change as you turn: a **two-way block** | special tray | The block **is** a Mint. In the Guide: Bonuses |
| **Trap** | Something black on a block that gets in your way: Gate, Fences, Spikes, Ice, Deadfall | obstacle | The trap is **on** a block. In the Guide: Traps |
| **Hidden trap** | A trap you can't see until it goes off | trap | After it goes off: a **sprung trap** (now "used trap") |
| **Rune** | A sign cut into the wall. Asleep or awake | glyph, sign | A rune **wakes**, and works while you see its wall |
| **Item** | You tap it and it's used up | item | You **use** an item |
| **Charm** | Works by itself while you hold it. Takes a slot, can be sold | charm | You **hold** a charm |
| **Perk** | Yours until the run ends. No slot, can't be sold: Extra deal, Short number, Mint + | upgrade | You **have** a perk |
| **Friend** | The one who comes along | friend | A friend **helps** |
| **Coin** | What you sort. Always has a number | coin | "Three 4s", "a 5", "top coin" |
| **Special coin** | A coin with a power of its own | special coin | Always its full name: Lucky coin, not Lucky |
| **Gold** | Money in a run | gold | See below |
| **Gem** | What you keep between runs | gem | See below |

### Why these
- **Block, not tray.** It's what you see. It also settles a mix-up: texts now say both "in" and "on" a tray; on a block it's always "on". The loss: a tray says by itself that it holds things. The first hint ("Tap a pile to pick it up") doesn't need the word, so that's small.
- **Bonus and trap.** Matt's own pair. You know which one is good without a lesson, and "trap" fits a temple better than "obstacle" and is half as long. "Special tray" never said it was good. Bonus is what a block is made of and a trap is what's put on it, which is just how they're drawn.
- **Hidden trap.** Today "trap" only means the ones you can't see. "Hidden" makes that clear, and it costs nothing: they only come in chapter 14.
- **Rune, not glyph.** Better known, shorter, and people expect a rune to do something. The names we have (Greed, Harvest, Ruin) already sound like runes. It also ends "sign", which now means a glyph in one text and the clue of a trap in another.
- **Perk, not upgrade.** "Upgrade" now means four things: Extra deal, a new tray, a plain tray that turns special, and a better Mint. Perk covers what lasts the whole run. The others get their own words: **New block**, and **Makeover** for a plain block that becomes a bonus block (old modes only).
- **Items and charms stay.** They're clear, and tapping against holding is a real difference.
- Looked at and dropped: *tile* and *pedestal* (flat, long), *curse* (dropped before), *boon* and *blessing* (you'd have to learn them), *relic* for charm (says nothing new), *hazard* (no better than obstacle).

## Coins, gold and gems
The words are mostly right already. **The picture is what confuses: the sign for gold is a small round gold coin**, in a game where coins are the thing you sort. So:

1. **Draw gold as a nugget or a small bar, never round.** In the corner, on price tags, when it flies to the purse. This does more than any text.
2. **Each has its own verbs, never swapped.**

| | Coins | Gold | Gems |
|---|---|---|---|
| Comes | are **dealt**, **made** | you **earn** it, things **pay** it | you **find** them |
| Goes | are **moved**, **merged**, **cleared** | things **cost** it, you **pay** it | you **spend** them |
| How many | "4 coins", "three 5s" | "3 gold", never "3 golds" or "gold coins" | "3 gems" |
| Where | on the board | in a run: shop, boss fights | Home and the Workshop, and the card at the end |
| Lasts | the chapter | the run | for good |

3. **Never "pay" or "cost" about coins, never "collect" or "make" about gold.** "Cashed in" and "Extra coins cleared" become "Extra coins: +5 gold".
4. **A number alone is always a coin.** Gold and gems always show their word or picture.
5. **Gold and gems never in one sentence**, except once in the Guide: "Gold is for this run. Gems are yours to keep."
6. **Points** are what you score, **score** is the total. Not money: "Points earn you hammers" stays, "XP" goes.

## One word for the rest

| Say | Not | Why |
|---|---|---|
| **clear** a boss room | beat, "beat you", "Bosses beaten" | Bosses are places (settled Dec 28), but about 20 texts still say beat |
| **prize** | reward | Both are used for the same thing |
| **run** | game | For the campaign, Challenges, Endless and Random run. "Game" is for Casual and the old modes |
| **locked** | | A block you haven't opened yet, and only that |
| **shut** | closed, sunken, locked | A block you can't use right now |
| **next to it** | next door, neighbouring | Three ways to say it now, and "door" is a real thing in the game |
| **thaws** | melts, cracks | Ice does all three now |
| **Hammer** | Smash | It's a hammer in the picture and "hammer" in Casual, but "Smash" in the campaign. *Smash* stays the verb |
| **2nd chance** | Second chance | Both are used; this one fits on the button |
| **the deal** | the bag (of coins) | The bag is what you pack for a run |
| **Harder rules** | Challenges (old modes) | Challenges is the mode with one life |

Row and column are still in some boss rules outside the room; the room can turn, so: **a line of blocks**, **facing sides**.

Leave for now: Echo is a block, a charm and a number, but only in old modes. Scales is a rune and a puzzle piece; if both ever come in one mode, the puzzle piece becomes **Balance**. Magnet trap (old modes) becomes **Backfire**, so it isn't mistaken for the Magnet.

## Names of things
- **A bonus block** is a thing or a place that makes something: Mint, Forge, Safe. Not a rule.
- **A trap** is a thing you could trip over: Gate, Spikes, Handcuffs. Its rule comes after the name. *Even only* and *Odd only* are the exceptions: the name is the rule, and that's shorter.
- **A rune** is one grand word: Greed, Veil, Quake. Never a tool or a block's name.
- **An item** is something in your hand (Hammer, Pickaxe) or what it does (Sort, Swap). 8 letters at most.
- **A charm** is something you'd carry: Piggy bank, Thunder bell.
- **A boss** is a place: the Vault, the Ice Cave.
- **A friend** has a name of one beat or two: Sly, Nibble.
- Capital letter for a thing's own name (Mint, Gate, Greed), small letter for its kind (block, trap, rune).

## Changed on Dec 31 2026 (Matt)
The name is what you see in the picture: Forecast is **Crystal ball**, Rainbow is **Prism**, Underneath is **Drawer**. The Good luck charm (the clover) is **Lucky deal**: "Low on room? Once a level, the deal matches." The horseshoe stays **Golden horseshoe**; its text now says "Once a level, a late deal costs nothing extra", with *late* as on the Deal button. Crystal ball is over 8 letters, but fits on two lines in the shop at 320 px.

## Before and after

| Was | Now |
|---|---|
| Sort coins into trays. Ten matching coins become two of the next number. | Sort coins onto blocks. Ten matching coins become two of the next number. |
| Obstacles make trays harder to use. Each level has its own. They stay until it's done. | Traps make blocks harder to use. Each level has its own. They stay until it's done. |
| Special trays help you. Each has its own colour and rule. They change after every boss. | Bonus blocks help you. Each has its own color and rule. They change after every boss. |
| 3 trays have one. Turn the room: the signs are on the back. | 3 blocks hide a trap. Turn the room: the clues are on the back. |
| Glyphs only work while you see their wall. | Runes only work while you see their wall. |
| Nothing fits any more. Feed a pile to a sign | Nothing fits any more. Feed a pile to a rune |
| Tap a tray to turn its obstacle off | Tap a block to turn its trap off |
| Break a tray's obstacle or ice for good, a boss's too. | Break a trap or ice for good, a boss's too. |
| A merge next to an obstacle breaks it. | A merge next to a trap breaks it. |
| Every Mint tray, for the whole run: 3 gold a merge. | Every Mint, for the whole run: 3 gold a merge. |
| Two trays chained together. Neither one merges until both are full. | Two blocks chained together. Neither one merges until both are full. |
| You beat all 16 bosses. | You cleared all 16 boss rooms. |
| Your reward is a new tray. | Your prize is a new block. |
| No free tray | No free block |
| Spare tray | Spare block |
