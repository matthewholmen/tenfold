# Silly Mon and Insane Mon: a god who's watching

Dec 30 2026. Matt's idea, after the board game Clank!: what you do makes noise, and it can turn out well or badly. **A sketch, nothing is in the game.** Playable: `sketches/mons.html` (`?set=0–5` the room, `?bare` without walls). *Matt* = said by him; the rest is Claude's proposal.

## What Matt decided (Dec 30)
- **It stays a sketch**, not in the game for now.
- **The oasis plays itself** (Dec 31): boom, boom, boom, you only watch.
- **Insane Mon doesn't announce Sleight of hand** (Dec 31). The first version (your next 3 moves land where he looks, shown beforehand) did nothing, so it's gone. Short change is cool.
- If it comes, he should **pop up once in a while, later in the game**, not every chapter.
- The names are **Silly Mon** ("the silliest mon") for the good one and **Insane Mon** for the trickster (Dec 31). The first name, from Dec 30, was dropped: it's an old slur.

*Claude, for when it's built:* rare fits him better anyway. For example from act 2 on, in about one chapter in three: he's there when the chapter starts, with his crown, and gone after its boss. The numbers below still count him in every chapter.

## The idea
One stone head with **two faces** looks over the back wall. Silly Mon (sand, sunglasses) is calm and generous. Insane Mon (violet, mad eyes) is the same head turned round, a trickster (*Matt*: his evil version). He stands behind the room, so he stays put when it turns.

Above him is a **crown of ten stones**. That's the bag from Clank!, but in the open:
1. All ten start gray.
2. What you do turns a stone **gold** or **violet**.
3. Every deal draws one, while the coins fall: a light runs round the crown and stops. Gray: nothing. Gold or violet: he comes, and his stones turn gray again.

Three violet stones = 3 in 10 at the next deal. So you see the risk, and pressing Deal becomes a small gamble. It costs no time and opens no card.

## What he counts
| | Always | One secret, another each run |
|---|---|---|
| **Gold** | 5 merges between two deals | *Likes:* an empty middle tray when you deal, a merge in every corner, three trays with the same number, a deal without moving anything |
| **Violet** | more than 20 moves between two deals | *Hates:* putting coins straight back, the same tray three times in a row, using an item, dealing with a full board |

The secrets are Matt's hidden goals. You only see the stone light up. Once you've set one off, the Guide could keep it for good: something to collect.

**Not in boss fights.** There, moves already cost gold (Moves cost, the same Clank! idea). He sleeps. This gives the other three levels something moves can cost, which is where they're free today. Not in chapter 1 either.

## What he does
The first visit in a chapter is small, the second one big.

| | First | Second |
|---|---|---|
| **You have pleased Silly Mon** | **Gold rain**: 8, 10 or 12 gold by act, less than a boss prize. You play on. | **The oasis**: a side room of nine Mints that sets itself off, nine merges, each sooner and harder than the last, 18 gold and points. About 7 seconds with the walk there and back; "Go on" skips it. Your board waits. |
| **You have angered Insane Mon** | **Sleight of hand**: no warning. The next pile you put down, he grabs up to 5 coins and throws them one by one over other blocks, always onto another number. | **Short change**: your next merge gives one coin a number lower (a 4 and a 3). |

You know he's angry, never what he'll do with your hands. Short change does say what's coming, so you can pay it with your cheapest merge.

## What the bots say
`tools/sim/mons.js`, 14 runs of chapters 2, 5, 8 and 11, levels 1–3. The bots play as they do now and don't know he's there; only how often he would come is counted. The secrets aren't in it.
- Half of all deals come after 15 moves or fewer, three quarters after about 20. Merges between deals: usually 3, one time in four 4 or more.
- With **20 moves and 5 merges**: Silly Mon about once a chapter, Insane Mon 1.2 to 1.4 times, the oasis in about 1 chapter in 4.
- A violet stone for every few moves without a merge was far too much: 4 to 7 visits a chapter.
- **It's hardly a test of skill yet**: the careful and the sloppy bot get nearly the same stones. The secrets have to make the difference.
- People move less than the bots, so 20 is probably too high for them. The sketch uses 8 moves and 2 merges, so you see it happen.

Not tested: what the visits do to the balance.

## Open
- Gold is worth little in act 3. There the rain should be something else: an item, or points.
- Room: he needs about 90 px above the back wall, where the campaign shows the coins to make. On a small phone he'd have to peek with only his eyes and crown.
- The rain lies on the coins for about half a second and hides numbers.
- Sleight of hand can bury good piles just before a goal, and you can't dodge it. Fair if he's rare? 5 coins may be too many on a full board: sim first.
- "No boss characters" is settled for bosses. He isn't one, but he is the first character in the room.
