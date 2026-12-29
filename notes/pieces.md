# Every game piece, and what could be next (Dec 28 2026)

Matt wants roughly twice as many pieces: trays, items, charms, special coins and most of all upgrades; obstacles are fine as they are. This is the inventory and the brainstorm. **Matt voted on Dec 28: 44 yes, 30 maybe, 12 no** (Stamp has no vote). With all the yeses the campaign would have 83 pieces. Nothing is built yet. Page to vote on, with pictures: `sketches/pieces-2.html` (private copy: https://claude.ai/artifact/2A7oABBhiAJv2nHB2XBvrW, made from this file).

**Pick** = Claude's first choice: 36 of them, which takes the campaign from 39 pieces to 75. Points = how much more often the bot clears a board with it ([research.md](research.md)); under about 10 can be luck. Not counted: 16 bosses, 11 wall glyphs, the friends ([meta-progression.md](meta-progression.md)). Fences count as one obstacle, the ten traps as one.

| | Campaign | Built, not used | On paper | New | Picks |
|---|---|---|---|---|---|
| Trays | 5 | 6 | 8 | 4 | 5 |
| Items | 10 | 6 | 4 | 6 | 10 |
| Charms | 7 | 5 | 7 | 3 | 7 |
| Special coins | 5 | 5 | 5 | 3 | 5 |
| Upgrades | 1 | 6 | 6 | 4 | 7 |
| Obstacles | 11 | 6 | 2 | 1 | 2 |

**In the campaign on dev since Dec 28:** −1, Forecast, Rewind, Lean deals, Gambler, Lead, Copper, Short number, Low only, Spikes and the traps. The tables below still list them where they were.


## After the vote (Dec 28 2026)
*Matt* = said by him. Everything else is Claude's suggestion, not agreed.

**His test for a piece:** if all it does is save a move, it's nothing outside a boss fight (*Matt*: Snake, Gather, the Echoes). Pieces that only help against a boss are fine, but not too many (Hourglass, Ticket). Coins must explain themselves, with little drawn on them. Weak pieces next to strong ones are good: that's what makes a choice.

### Trays you switch on (Matt's idea, the most promising part)
A tray with a switch on its side, once a level. No tray does that today; the nearest thing is the Battery sign on a wall. A tap on a side already tells what the tray does, so: first tap tells, second tap does it.
- **Trapdoor** (*Matt*): drops the whole pile, gone. Sim first: an endless trapdoor doubled the first-try rate ([sim-results.md](sim-results.md)), and once a level may still be a free Dynamite. The trap with that name needs another one.
- **Lift** (from Riser): its top coins go up by one, once. *Matt*'s worry about winning a boss that way: only merges count for a goal, so it can't, but it can fill up a pile of the number below.
- **Oven** (from Slow oven): bakes 5 or more matching coins into one of the next number. Switching it on solves what happens when it gets dealt to: nothing, you bake when you like.
- **Snake** (*Matt* likes the look): slides over the board and brings back coins of its top number, also **buried ones**, as many as fit. Digging is what makes it more than a saved move.
- **Toolbox** (*Matt*: every second merge is too much): once a level, a merge here makes one coin and a tool, not two coins. That has a price, so it may not need the switch.

### Reworked
| Piece | Now |
|---|---|
| Fill up + Lightning rod | One tray, called **Lightning rod** (*Matt*: better name). It takes the coins meant for the trays next door until it's full. |
| Long tray | **The Well**: one block that holds 20. Past ten, the pile sinks into it (*Matt*: spring-loaded, a false floor), so it never stands higher than the others. Open: do ten matching coins on top merge there? If not, it's only storage. |
| Deep tray | Only the two extra places; no merging on top of strays (*Matt* finds that weird). |
| Wired pair | *Matt*: more like a slot machine, something happens when a deal makes the merge. → **Jackpot**, a charm: a merge made by a deal makes 2 more coins. You leave piles at 8 and 9 and hope. |
| Gather | *Matt*: a mini Magnet as an item. → For one deal, a tray works as a Magnet. The opposite of Umbrella. |
| Rewind | *Matt*: a redeal, a mulligan. It already is one: the deal after it is drawn anew. Only the text and maybe the name. |
| Toss / Pluck | Not the same: Toss ignores what it lands on, Pluck ignores what lies on top. Both stay. |
| Dye | You tap two trays, like Swap: first the one that changes, then the one with the number you want. |
| Stamp | *Matt* doesn't love it, but likes an item that creates coins. Open. |
| Echo (charm) | *Matt*: a Forge as a charm, and maybe one for Mint. → Merges on Mint trays make 3 coins, and nothing jumps next door. |
| Steady hand | *Matt*: every other merge pays 1 gold. |
| Gambler | *Matt*: one free set of new offers a shop, no higher prices. |
| Collector | *Matt*: a gem farmer. Waits for gems. |
| Insurance | *Matt*: could be tweaked. Open. |
| Snowball | *Matt*: a coin that gets better for good. → Pays 1 gold when it merges, and 1 more every time after that. |
| Magnet coin | *Matt*: also at deals. → When it's dealt, matching coins next door jump on, buried ones too. |
| Upgrade a tray | A tray of your choice turns special and **stays**, also after a boss. Otherwise it's the same as buying a special tray. |
| Fewer / More | *Matt*: low numbers are dealt less often. |
| Big Smash | *Matt*: it would destroy coins you want. → Smash takes the top two groups of a tray. The whole tray is Dynamite. |
| Low only | *Matt*: everything except the highest number. → That works in every chapter, which was why it got parked. |
| Whole piles, plates, scales, locks, Series wire | *Matt*: hard to read. Need a sketch before anything else. |

### For another day (Matt)
- **A score to reach instead of a number of goal coins**, at bosses for a start: easier to tune.
- **Extra deals and moves cost more gold late in the game**, because there's so much of it.
- **Charms with a tension**, like Balatro's card that rewards the gold you don't spend. Reserve is the first; one that pays in points could be next.
- **A friend's power should also be an item, and the other way round.** Nearly true already: Fuss = Sort, Hop = +1, Nibble = Smash, Snooze = Off switch, Sly = Swap, Peek = Forecast.
- Evens and Odds don't need a smaller tray: a clean pile merges the moment it has 8.

### Order
1. **What already works**, mostly switching on: −1, Forecast, Rewind, Lean deals, Gambler, Lead, Copper, Short number, Spikes with the Briar, the traps, Low only with its new rule.
2. **Sims of what makes merging cheaper**, together: Hot Forge, Short number, Evens, Solitaire, Lean deals.
3. **One tray with a switch**, to find out if it's fun: the Trapdoor.
4. The rest in small batches.

## Trays
**In the campaign:** Mint, Safe, Forge, Underneath, Magnet.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| **yes** | Fill up | Built | Every deal fills this tray to the top. | Lots of coins, no room. Good when you’re short on coins. |
| no | **Stays covered** (pick) | Built | Deals skip it while it has coins. Empty, it gets dealt to. | A Safe you have to keep feeding. |
| no | Bottom first | Built | Coins go in on top but come out from the bottom. | The oddest one. Digs out buried coins for free. |
| maybe | Snake | Built | Makes 3 coins and throws them next door, match or not. | You took it out on Dec 27. |
| no | Echo | Built | A merge here drops a free coin of the new number next door. | Left because it’s close to Forge. |
| no | Bank | Built | Each merge here pays 1 gold more than the last one here. | Overlaps Mint, and gold already piles up late. |
| maybe | **Quick tray** (pick) | On paper | 7 matching coins on top merge here, not 10. | Best tray the bot tested: +22 to +33 points. It needs a limit, like 3 deals. You dropped a friend that merged early because you’d always use it. |
| **yes** | **Stairs** (pick) | On paper | Also takes coins one lower than its top coin. | Room to tidy, but you have to unstack it later. |
| no | **Skip a step** (pick) | On paper | Ten 3s here make one 5. | Jumps toward the goal, but overshoots it if you feed it the wrong number. |
| maybe | Sorter | On paper | After each deal it groups its coins, biggest group on top. | The bot got nothing out of it. A person might. |
| maybe | Riser | On paper | At each deal its top coins go up by one. | The bot got nothing out of it. Leave coins too long and they pass every number you have. |
| maybe | Lightning rod | On paper | Takes the coins meant for the trays next door. | A Safe turned inside out: one messy tray, clean neighbours. |
| **yes** | Long tray | On paper | Two trays joined into one that holds 20. | Needs new drawing work. |
| maybe | Wired pair | On paper | When one merges, the other does too, even half full. | You liked wires for later. Line both up, then fire once. |
| **yes** | **Toolbox** (pick) | New (Claude | Every second merge here gives you a free Smash. | Liz’s hammers and your “hammers from the sky”, earned instead of given. |
| maybe | Quarry | New (Claude | Merges here count double against obstacles. | Makes one tray the place to fight from. Fits bolts that break one at a time. |
| **yes** | Hourglass | New (Claude | Your first merge here each level gives you a deal back. | Worth most in a boss fight. |
| maybe | Slow oven | New (Claude | Leave a pile alone here for 2 deals and it merges with 5 coins. | Asks for patience, the opposite of Quick tray. |

## Items
**In the campaign:** Smash, +1, Sort, Swap, Rainbow, Fuse, Dynamite, Off switch, Sort all, Pickaxe.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| maybe | **Gather** (pick) | Built | Pick a tray: matching top coins from the others jump onto it. | Works today. It only needs a proper picture. |
| **yes** | **−1** (pick) | Built | A tray’s top coins go down by one. | Often as useful as +1, and cheaper. |
| **yes** | **Forecast** (pick) | Built | Shows the next 3 deals’ numbers. | Planning instead of rescue. Could be called Peek. |
| **yes** | **Rewind** (pick) | Built | Go back to before your last deal. | A big undo. Could be the third rare item. |
| no | Hold | Built | Skip a deal: it counts, but drops nothing. | In a boss fight that mostly wastes a deal. |
| no | Thaw | Built | Clear the ice off a tray. | The Off switch does this now. |
| **yes** | **Melt** (pick) | On paper | Every coin in a pile becomes its lowest number. | +28 points against the Web. A full messy tray merges on the spot. |
| **yes** | **Pluck** (pick) | On paper | Take a buried group of matching coins and move it. | +23 points against the Web. Fixes one mistake. |
| **yes** | Flip | On paper | Turn a pile upside down. | The bot got nothing out of it, but it’s easy to grasp and cheap. |
| no | Shake | On paper | Shake a tray: high numbers rise to the top. | Close to Sort. |
| **yes** | **Change** (pick) | New (Claude | Break your top coin into five of the number below. | A merge in reverse. Just what you need when a pile is short. It shouldn’t work on goal coins. |
| **yes** | **Toss** (pick) | New (Claude | Move top coins onto any tray, match or not. | Gets past fences and gates, but you make the mess. |
| **yes** | **Umbrella** (pick) | New (Claude | The next deal misses this tray. | A small Safe for one deal. Cheap, for every shop. |
| maybe | Dye | New (Claude | A tray’s top coins turn into the number on top of another tray. | Strong, so rare or expensive. |
| **yes** | **Tow** (pick) | New (Claude | Move an obstacle to another tray. | Doesn’t remove the problem, lets you choose it. Softer than the Pickaxe. |
| no vote | Stamp | New (Claude | Copy your top coin twice onto the same tray. | For piles that sit at 8. |

## Charms
**In the campaign:** Piggy bank, Chain, Spare tray, Insurance, Crowbar, Heavy pockets, Scrap.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| **yes** | **Lean deals** (pick) | Built | Piles have 1 fewer coin. | Best charm we have by the bot, +18, and it isn’t for sale. Its other half, bigger numbers sooner, does nothing in chapters. |
| **yes** | Echo | Built | A merge on a Mint tray drops a free coin of the new number next door. | Gives Mint a second job. |
| **yes** | Gambler | Built | New offers are free, but prices are 1 gold higher. | You took it off sale on Dec 22: too small. |
| maybe | Steady hand | Built | Every 5th move pays 1 gold. | Off sale too, and now it fights Moves cost. |
| maybe | Collector | Built | Merging your biggest number gives double XP. | The campaign has no XP. Needs a new rule. |
| **yes** | **Solitaire** (pick) | On paper | Coins can also land on a number one higher. | The strongest piece ever tested: +56 against the Web. The rarest thing in the shop. |
| **yes** | **Evens** (pick) | On paper | Even numbers merge with 8 coins. Odds is its twin. | +22 points. Bends your whole plan. |
| maybe | Vacancy | On paper | Deals skip empty trays. | More room, fewer coins. Good against the Web, bad on an open board. |
| **yes** | **Momentum** (pick) | On paper | The second merge from one move makes 1 more coin, the third 2 more. | Turns combos into a plan. |
| **yes** | **Reserve** (pick) | On paper | Merges make 1 more coin for every 30 gold you hold, 2 at most. | Gives the 300 gold of act 3 a use. Spend it or keep it? |
| maybe | Hot streak | On paper | Merge the same number twice in a row and the second makes 2 more. | Was called Pattern in the old notes, for Forge only. |
| no | Buyout | On paper | Pay 10 gold to break an obstacle. Dearer each time. | Another use for late gold. |
| **yes** | **Silver lining** (pick) | New (Claude | A tray that loses its obstacle turns special until the boss is beaten. | You start hoping for obstacles. My favourite new one. |
| **yes** | **Cornerstone** (pick) | New (Claude | Merges on the four corner trays make 1 more coin. | You play the board differently. The Press ruins it, which is good. |
| **yes** | First light | New (Claude | The first merge of every level makes 2 more coins. | Simple and small, for early shops. |

## Special coins
**In the campaign:** Lucky, Wild, Mimic, Twin, Seed.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| maybe | **Key** (pick) | Built | A merge with it opens a closed tray, your pick. | You earn the room instead of buying it. Pays 5 gold once every tray is open. |
| **yes** | **Lead** (pick) | Built | Counts as 2 toward a merge, but never moves once it lands. | A real decision about where your pile goes. |
| no | Bomb | Built | A merge with it knocks the top coin off each tray next door. | You took it out on Dec 27. |
| **yes** | Copper | Built | Pays 1 gold the first time you move it after a deal. | Too small to notice. |
| maybe | Ghost | Built | Vanishes after 3 deals. | Too small to notice. |
| **yes** | **Spark** (pick) | On paper | When it merges, every tray with 7 matching coins on top merges too. | The big moment. +11 to +15 points. |
| **yes** | **Drill** (pick) | On paper | A merge with it counts double against the next obstacle. | You already have this on the to-do list. |
| **yes** | **Magnet coin** (pick) | On paper | Where it lands, matching top coins next door jump on. | On the to-do list too. Tidies three trays in one move. |
| maybe | Two-faced | On paper | One number from this side, another once you turn the room. | Makes turning a choice. Needs a sketch first. |
| **yes** | Wrench | On paper | When it merges, obstacles next door switch off until the next deal. | +16 against the Web. Works on a boss too. |
| **yes** | Ticket | New (Claude | A merge with it gives you a deal back. | Everyone gets it at once. |
| maybe | Hot potato | New (Claude | Merge it within 2 deals for 6 gold, or it turns into your lowest number. | A little race inside a calm game. |
| maybe | Snowball | New (Claude | Its merge makes 1 more coin for every deal it has waited, 3 at most. | Do you cash in now or hold on? |

## Upgrades
**In the campaign:** Extra deal.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| maybe | New tray | Built | Open a closed tray, your pick. | Other modes sell it. Very strong here, because room is what you lose on. |
| **yes** | Upgrade a tray | Built | A plain tray turns special. | Special trays in the shop do this now. |
| maybe | Fewer / More | Built | One number is dealt half as often, or twice as often. | From the old Bag mode, where every number had its own upgrades. |
| **yes** | **Short number** (pick) | Built | One number merges with 9 coins instead of 10. Again for 8. | From Bag mode. The campaign’s numbers climb, so say “your lowest number”. |
| no | Retire a number | Built | One number stops coming. | From Bag mode. Far too strong here: one number fewer takes the bot from 50% to 80%. |
| maybe | Echo a number | Built | Every merge of one number drops a free coin next door. | From Bag mode, with Double (extra gold for one number). |
| **yes** | **Rich Mint** (pick) | On paper | Mint pays 3 gold a merge, then 4. | Your idea. It’s the first of a set: one upgrade for each special tray, for every tray of that kind. |
| **yes** | **Hot Forge** (pick) | On paper | Forge merges with 9 coins. | +4 for the bot. Making 4 coins was worse: they fill the board. |
| maybe | **Deep Underneath** (pick) | On paper | What slides in matches the bottom coin. | +7 for the bot, the best of the set. |
| maybe | Sealed Safe | On paper | No obstacle can land on a Safe. | Small, but you feel it. |
| **yes** | **Deep tray** (pick) | On paper | One tray of your choice holds 12 coins. | +18 against the Web. Ten can merge on top of two strays. |
| **yes** | Dare | On paper | Take a free charm. The next chapter brings an extra obstacle. | The old version dealt one more number, which was brutal. |
| maybe | **Big Smash** (pick) | New (Claude | Smash also takes the top coin of each tray next door. | The start of a second set: better versions of your items. |
| **yes** | **Long switch** (pick) | New (Claude | The Off switch lasts 5 deals. | Same set. Easy to build. |
| **yes** | Third door | New (Claude | Three doors after each boss, not two. | A calm upgrade that’s about choice, not strength. |
| **yes** | Fourth charm | New (Claude | Room for one more charm. | Expensive on purpose, about 60 gold. Something to save for. |

## Obstacles
**In the campaign:** Sticky, Ice, Fences, Narrow, Face-down, Gate, Mirror, Decay, Odd only, Even only, Dispenser.

| Matt | Piece | Where | Rule | Note |
|---|---|---|---|---|
| **yes** | **Spikes** (pick) | Built | Up for one deal, down for the next. Up means no moves in or out. | Has its own boss, the Briar, waiting too. |
| **yes** | **Ten traps** (pick) | Built | Trays that look normal until they go off. The clue is on the back. | You said yes to these in the campaign. Chapters 11 and 14 have no obstacle of their own yet. |
| no | Magnet trap | Built | Take coins out and the next deal drops matching ones there. | More of a help than a trap. |
| maybe | Shrink | Built | Holds 2 fewer coins each level. | Close to Narrow. |
| **yes** | Low only | Built | Only low numbers can go in. | You parked it on Dec 28. |
| no | **Lift** (Matt's idea, Dec 28) | Out since Dec 29: the Seesaw took its place | A tray is shut until the one it's chained to holds 6 coins. | The simple version of the plate. |
| **yes** | **Seesaw** | Built | Two trays: only the one with more coins is open. | Dec 28, after the Lift. |
| **yes** | **Handcuffs** | Built | Two trays: neither merges until both are full. | Dec 28, after the Lift. |
| maybe | Plates, scales, number lock | Built | Trays that open when another tray is right. | In the level builder and Temple. Better as special rooms. |
| maybe | Series wire | On paper | No tray on the wire merges until all of them are full. | The nasty half of the wired trays. |
| maybe | Whole piles | On paper | Coins leave all together or not at all. | Easy to read, changes how you stack. |
| maybe | Toll box | New (Claude | Every move into it costs 1 gold. | Bites, because gold is your life in a boss fight. |

## Watch out for
- **Change** breaks a coin into five, and ten of those merge back into two. On goal coins that would count twice, so it must not work on them.
- **Skip a step** makes the goal number from ten coins two below it. Usually it takes about 50 of those for two. Sim it first.
- **Quick tray, Hot Forge, Short number and Evens** all make merges cheaper. Together they may be too much; sim them as a set.
- **Bag mode's upgrades** belong to one number, and the campaign's numbers climb every chapter. They have to say "your lowest number" to last.
