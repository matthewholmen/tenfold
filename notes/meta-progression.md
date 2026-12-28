# Progress between runs (Dec 28 2026)

**Matt agrees with the plan** (Dec 28: "perfect, this feels like a real game"), with the changes marked *Matt* below. Steps 1 to 6 and 8 are on dev (see Building it). **His idea**: something like gems that you keep when a run ends, a shop on Home to spend them in, characters with a small power, and a game that is really two games. The rest is *Claude's*, after a round of research, about 9,400 games played by the bot and a critique by a second Claude who hadn't seen the plan.

- Screens to click through: [../sketches/meta.html](../sketches/meta.html) (`?small` = a small phone, `?light` = light mode)
- What other games do, with sources: [meta-research/](meta-research/)
- The test: `tools/sim/meta.js`

## The system in short
1. **Gems** are what you keep, win or lose. Gold stays inside a run.
2. You spend them in the **Workshop** on Home, which has four shelves: **Friends** (a character with a small power), **Bag** (what you start with), **Trays** (upgrades that turn up in a run's shop) and **Walls** (signs that help).
3. **Owning more never means carrying more**: one friend, five bag slots at most, a sign a wall. A new thing is a new choice, not another bonus on top.
4. **The first game** is the campaign as it is now, with as many tries as you like. **The second game** is one life: five **Challenge** steps in each act, and an **Endless** mode that gets a rule harder every chapter.

## Gems
| For | Gems |
|---|---|
| A level | 1, always, also when you're trying a chapter again |
| A boss | 5 in act 1, 8 in act 2, 12 in act 3, once a run |
| A whole act | 10, 20, 30 more |
| The first time you ever clear a boss | 10 |
| The first time you clear a Challenge step | 20 |
| The daily puzzle and the boss of the day | 3 |

- They're yours the moment the level is done, so a loss never costs any.
- Chapter 1 pays 18, enough for the first friend. A whole campaign pays about 350 with the first times in it.
- Finishing always pays better than starting over: that's what the act bonus is for. In Solitairica playing the first fight again and again was the best way to earn, and people did.
- Gems are pink, since the coins use every other colour. *Gold is this run, gems are for good* has to be clear at a glance.
- Someone with a campaign in progress gets paid for the levels already done.

## The Workshop
A card on Home. A shelf appears when you're ready for it: Friends and Bag after the first boss, Trays after act 1, Walls after act 2.

### Friends (Matt's Hearthstone idea, with the eyes he loves)
Black blocks with a face. One comes along and sits beside the Deal button. Tap it, then a tray. Dots under it show how often it can still go this level; eyes shut means done until the next one.

| Friend | Does | Gems |
|---|---|---|
| Sly | Swaps the top coins of two trays | yours from the start |
| Nibble | Eats one top coin | 15 |
| Hop | One top coin goes up by one | 25 |
| Fuss | Sorts one tray | 35 |
| Peek | Shows what the next deal brings | 45 |
| Snooze | Puts one obstacle to sleep until the next deal | 45 |

- **A pale stroke round the whole figure** (*Matt*): they're black, so on a dark page they vanished. Also on the ones you don't have yet.
- **Once a level at first, twice for 60 gems, three times for 120.** One upgrade for all of them, so you keep switching instead of feeding one.
- **Why not once a turn**, as Matt first thought: with Nibble every deal the board never fills up, and Snooze every deal is a free Off switch. A few times a level keeps it a choice: now, or save it for the boss?
- Dropped: a friend that merges 9 coins. You'd never not use it, so it isn't a decision.

### Bag
What a run starts with. One slot at first; the others cost 50, 100, 150 and 200, so **five at most** (*Matt*). What may go in: Smash 10, +1 15, Sort 25, Off switch 25, Sort all 40, **Second chance 60**.
- **More than one of the same is fine** (*Matt*): you get an item once with gems, then fill as many slots with it as you like. Only one Sort all and one Second chance fit in a bag.
- Five items is also the most you can hold in a run. With a full bag you can't buy an item until you've used one, so a full bag has its own price.
- Second chance: you're stuck, or can't pay for a deal in a boss fight. It empties three trays, wipes what you owe and works by itself, once. It takes a slot, so an extra life costs you something else.
- In the campaign the bag is full again at every chapter (otherwise losing on purpose would be the way to fill it). In a Challenge it's full once.
- **Next phase: charms in the bag** (*Matt*). A charm lasts the whole run, so at most one, for a slot. The bot did no better with Chain or Piggy bank in the place of a +1, so it's not too good.

### Trays (Matt's Mint +2, +3, +4)
Gems put an upgrade **in the shops of your runs**. Gold buys it there, for every tray of that kind until the run ends. So a run still starts small, and the 300 gold that's left over in act 3 has somewhere to go.

| Tray | Upgrade | Gems |
|---|---|---|
| Mint | 3 gold a merge, then 4 | 40, 80 |
| Forge | Merges with 9 coins | 40 |
| Underneath | What slides in matches the bottom coin | 40 |
| Safe | No obstacle can land on it | 40 |
| Magnet | A deal never skips it | 40, the weakest: only if a better idea doesn't come |

An upgraded tray has to look it: more coins on Mint's side, a bigger fire in Forge. The picture grows, there's no badge.

### Walls
Gems wake the good signs, 40 each. **Nothing to swap** (*Matt*): a sign you wake stays awake. Every chapter hangs up to four of yours, one on each wall, and other ones the next chapter. You see two walls at a time, so turning the room is still the choice. The carvings are there from the first game, so this shelf explains something the player has been looking at for hours. It waits until Matt has judged the signs. Bad signs, if they come, take the place of one or two in a Challenge.

### What it all costs
Friends 165, their uses 180, bag 675, trays 280, signs 240: **about 1,500 gems**. By the bots' pace you buy your first thing after chapter 1, about 90 gems' worth by the end of act 1 and almost a quarter by the end of the campaign. Then it's about 9 one-act runs to half and 21 to everything, and you rarely play more than two runs without buying something.

## Two games in one
**The first game: the campaign.** As it is now: lose a chapter and try it again from its doors. On the losing card you can go by the Workshop and take another friend. Most people never leave this game, so it has to be whole without the second. Once you've cleared an act you can start there (*the stairs*); it replaces today's free choice of chapter.

**The second game: Challenges.** One act, one life: 4 or 5 chapters, a run you can finish on a bus. Five steps in each act, each with the rules before it, so 15 to clear.

| Step | New rule |
|---|---|
| 1 | One life |
| 2 | One deal less at a boss, and everything in the shop costs 2 more |
| 3 | Obstacles take 2 more merges |
| 4 | Obstacles come more often, and no Keep going |
| 5 | One more low number at every boss |

Keep going (paying gold when you're stuck) still works up to step 3. A Challenge has its own save, next to the campaign's.

**Endless.** One life, from chapter 15. Today that jumps from five numbers to seven, and that's a wall (see below). Instead: five numbers, a rule harder every chapter (the Challenge rules, one by one), a sixth number at the seventh chapter, a seventh at the thirteenth. **Every third chapter your bag is full again**, so what you unlocked is what carries you down. Your best depth is on the card on Home.

## Light mode: parked
**Matt, Dec 28: looks good, but not a priority, he won't use it himself.** So not now, since it's real work (below). There is a dark mode setting in the code, but only for the old plain look; the six rooms are always dark. A light mode for the rooms is new.
- **Only the page changes**: background, cards, words. The rooms, the coins and the trays keep their colours, so nothing has to be learned again. In the mock-up that works at once, and the friends stand out by themselves.
- Like the phone at first, with a switch in the menu (Auto, Light, Dark).
- **The work**: a light set of page colours for each of the six rooms, for every boss (in a fight the page takes the boss's colour) and for the grain behind the page. Really dark rooms, like the Deep, need a look of their own by day.
- It stands apart from everything else here, so it can wait as long as you like.

## What the bots say
The bot plays the real rules with these things added on top. It plans two moves ahead, uses items only when it's stuck and can't see the next deal. It's worse with a power than a person, so read the powers as "at least this much". Everything here is one life unless it says otherwise.

**1. No single part breaks the game, everything together changes it completely.** Act 1 on one life (40 runs a row):

| What you own | Clears act 1 | Chapters |
|---|---|---|
| Nothing | 8% | 1.9 |
| Only a friend, 3 times a level | 15% | 2.5 |
| Only the bag, with a second chance | 18% | 3.0 |
| Only the tray upgrades | 18% | 2.4 |
| Only two signs | 30% | 2.9 |
| **Everything** | **78%** | 4.6 |
| Everything but the signs | 55% | 4.0 |
| Everything but the second chance | 60% | 4.1 |
| Everything but the friend | 70% | 4.4 |

They add up through gold: you arrive at the boss richer, and gold is what you lose on (36 of 38 lost boss fights ended with less than 10). So the thing to watch isn't one strong power, it's how many things you may carry at the same time. That's why the limits matter more than any price. The tray upgrades were handed out for free here; in the game you'd still have to buy them.

**2. Deep levels that can't be won become winnable.** Matt's question. One try at a chapter past the end, *as the game is today*:

| | Ch. 14 | Ch. 16 | Ch. 20 | Ch. 24 | Ch. 28 |
|---|---|---|---|---|---|
| Nothing | 57% | 0% | 0% | 0% | 3% |
| About half | 97% | 10% | 7% | 10% | 3% |
| Everything (first version, a bit stronger) | 100% | 37% | 27% | 30% | 13% |

So today's endless is a wall at chapter 15 for anyone without upgrades. **The new Endless** (five numbers, a rule harder every chapter):

| | Chapters down, on average | 5 or more |
|---|---|---|
| Nothing | 1.5 | 5% |
| A little | 1.8 | 8% |
| About half | 3.2 | 40% |
| Everything | 6.2 | 78% |

**3. The Challenge steps** (cleared the whole act; step 2 wasn't played apart):

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Step 1, nothing | 8% | 17% | 4% |
| Step 1, half → everything | 25 → 78% | 61 → 94% | 38 → 92% |
| Step 3 | 23 → 75% | 47 → 100% | 38 → 92% |
| Step 4 | 16 → 63% | 19 → 76% | 27 → 86% |
| Step 5 | 3 → 41% | 0 → 57% | 8 → 23% |

Nothing owned at steps 4 and 5: 0 to 3%. Act 1 is 32 to 40 runs a cell, acts 2 and 3 only 17 to 32, so read those within 15 points or so. **Steps 1 to 3 hardly differ**: if that feels flat when you play, make them two steps. The first idea, ten steps over a whole campaign on one life, couldn't be won: 0% at every step without upgrades, and even with everything 0% at the last.

**A bigger bag, duplicates and four signs** (act 1 at step 5, the hardest, with everything else unlocked; 40 runs a row, luck is about ±20):

| In the bag | Clears act 1 |
|---|---|
| Three: +1, Sort all, Second chance (as in the tables above) | 40% |
| Five: the same and two Sorts | 40% |
| Four Smashes and a Second chance | 20% |
| Five +1s | 20% |
| Five Smashes, or five Sorts | 10% |
| Three Sort alls and two Second chances | 40% |
| Chain or Piggy bank instead of the +1 | 38%, 23% |
| Three, and four signs instead of two | 23% |
| Five, and four signs | 25% |

So more slots, duplicates and four signs don't make it easier for the bot, and five of the same is worse than a mix. It only uses items when it's stuck, a person will get more out of them.
In Endless, with everything unlocked (15 runs a row, luck is about ±1.5 chapters): 6.3 chapters down with three slots and two signs, 6.1 with five slots, 8.0 with four signs, 7.5 with both, 4.8 with four Smashes and a Second chance. Four signs help a little there, which is where they should.

**4. A power every turn** (once every deal, one try at chapters 4, 7, 11 and 13; 65% without anything; about 125 tries a row, and differences under 10 points can be luck): merging 8 the same +23 is **too strong**; one obstacle off +11; merging 9 the same +9; swapping two top coins +6, two whole trays also +6; sorting a tray and a one-shot rainbow +1. Eating a coin or adding one scored below zero because the bot wastes them, and eating one every deal means the board never fills up.
**At once to three times a level, as proposed, hardly any friend moves the needle for the bot**: Snooze +9 and +5, all the others between −8 and +2 (65 tries a row, luck is about ±12). So they're safe, and if they feel too small when Matt plays, there's room to be more generous.

**5. Each rule of a Challenge apart**: dearer shop −1, one deal less −2, two less −4, at most 3 special trays −2, bad signs about 0 (the bot doesn't mind turning the room), tougher obstacles −7, no Keep going −9, more obstacles −10, **one more number −45**. That last one is so hard that it's only in the boss fights of step 5.

**6. Tray upgrades apart hardly matter in one chapter**: Mint at 3, 4 or 6 gold +1, 0, +2 (it pays off over a run, one chapter can't show that). Forge that makes 4 or 5 coins −4, so Matt's worry was right, but for another reason: the extra coins fill the board. Forge that merges at 9: +4. Drawer that matches its bottom coin: +7. Magnet never skipped: −4.

**7. Dead ends.** A Safe that sorts itself never does anything: coins only go onto their own number, so a Safe is never mixed. A Magnet that pulls coins from next door does nothing you couldn't already do for free.

**Keep going is stronger than it looks**: the bot clears 64% of chapters 7, 11 and 13 with it, 45% without (120 tries each).

**What the bots can't tell**: whether a friend is fun or a chore, Peek, Dynamite and the Spare tray charm (the bot can't use them well, and holding them stops it from paying to keep going), and how people feel about turning the room for a sign.

## What other games taught us
Three searches: big roguelites, puzzle games, and character powers with difficulty ladders. Most facts come from search summaries, so check the source files before quoting a number.

| Game | What you keep | What to take from it |
|---|---|---|
| Hades | Darkness buys ranks, two versions per slot, swap for next to nothing | First ranks cost 10–50, the last ones over 1,000. On the hardest settings you can switch your own upgrades off |
| Hades II | Cards you own, but only so many fit at once | Owning more isn't carrying more |
| Dead Cells | New weapons in the pool, healing flasks | The hard ladder mostly takes comforts away (healing), and pays more |
| Slay the Spire | New cards, characters, 20 rungs. No bought strength at all | The ladder is the long game. Its sequel went from 20 rungs to 10 |
| Balatro | 15 decks × 8 stakes. The better version of a voucher is opened for good by a deed, then you still have to buy it in each run | The model for tray upgrades |
| Into the Breach | Squads that play differently, one pilot | Closest to a puzzle game: new rules, not more strength |
| Blue Prince | A few permanent changes, pick 1 of 3 | Few, chosen, and you can see them in the house |
| Card Crawl | Ability cards, you bring five | A small kit is a decision by itself |
| Solitairica | Money for classes and perks | Warning: playing the first fight over and over was the best way to earn |
| Hearthstone | A power every turn | It's weak on purpose. When two cards made it strong from turn one, games began to look alike and they left early |
| Dicey Dungeons, Puzzle Quest | Powers you charge by playing | Earning a power feels better than waiting for it |

**Two games in one, in numbers** (Steam achievements): 56% of Slay the Spire players won with the first character, 15% reached rung 10, 7% rung 20. In Balatro 44% won on the second stake, 12% on the last. So most people live in the first game, and it has to be whole without the second.

**What puzzle games warn about:** strength that makes the decision for you. The test for anything we sell: *does the player still have to solve the same board?* More room, another option or a rare rescue pass it. A power that sorts the board every turn doesn't.

## Every idea, sorted
**M** = Matt's, **C** = Claude's, with the game it leans on. "In" is in the plan above.

| Idea | From | Verdict |
|---|---|---|
| Friends with a small power | M, Hearthstone | In |
| Their powers level up between runs | M | In: you can use them more often, the power itself never grows |
| Start with items you choose | M, Card Crawl | In: the bag, five slots, more than one of the same |
| Special trays you upgrade during a run | M, Balatro | In: gems put the upgrade in the shops, gold buys it in the run. Gives late gold something to buy |
| Gems wake the wall signs | M | In: the last shelf to open, so the carvings are there all along |
| Start deeper | M, Spelunky | In: the stairs, free for beating an act's boss |
| Extra revives | M | In: one, as a thing in the bag, so it costs you another item |
| More special trays to win between runs | M | Later: open the parked ones this way (Snake, Echo, Stays covered, Fill up). The five now are all taught early, so locking them would make the first runs poorer |
| Good signs from gems, bad signs from Challenges | C, Hades | Good signs in, bad ones later: first Matt has to judge the signs |
| Gems behind a door | C, Hades | Later: one of the two doors after a boss pays gems instead of an item. Help this run, or the next ones? |
| The daily puzzle and the boss of the day pay a few gems | C | In: once a day, so everything on Home feeds one thing |
| Leave one obstacle at home | C, Ballionaire | Later: a bag slot could hold "no Sticky this run" |
| Keep one item from the run you lost | C, Into the Breach | Later: softens a loss, almost free to build |
| Each friend changes a rule too (one bag slot less, trays last longer) | C, Balatro, Dungeon Raid | Later, if the powers alone feel alike |
| Pick 1 of 3 forms for a tray (Forge: 4 coins, or needs 9) | C, Blue Prince, Monster Train | Later: better than plain levels, but three times the work |
| A win streak that gives a small head start | C, Royal Match | Later: strong pull, but losing one stings |
| Three small tasks a run that pay gems | C, 10000000 | Later: useful to teach things (clear a boss without an item) |
| Peek at the next deal | C | Later: strong for people, and the bots can't test it |
| More item slots, cheaper shops, more gold a level | C, Vampire Survivors | No: plain strength. You feel it once |
| Smaller goals, fewer numbers | C | No: numbers are the difficulty |
| Paying to skip the rest of a chapter | C | No |
| Friends for sale with gold in a run | C | No: two moneys for one thing |
| A friend that merges 9 coins | M (the fuse at 8 or 9) | Out: you'd always use it, so it's no choice. At 8 it was the only power that's too strong |
| Hero power every turn | M, Hearthstone | Changed to 1 to 3 times a level, see Friends |
| Ten Challenge steps over the whole campaign | C, Slay the Spire | Out: can't be won. Five steps an act instead |
| Endless with a rule more every chapter, and your bag full again every third | C | In |
| A second friend deep in Endless | C (the second Claude) | Later: a big moment, if one friend turns out to be fun |
| Flip: turns a pile over | C | Later, as a friend: the bot got nothing out of it, a person might |

## Names
- **Underneath → Drawer.** It's already drawn as a drawer, and it says where the coins go in. (The mock-up uses it.)
- **Safe → Vault** fits its picture best, but a boss got that name this morning. If the tray takes it, the boss could be **the Treasury**. Otherwise it stays Safe. Matt picks.
- Friends: Sly, Nibble, Hop, Fuss, Peek, Snooze. Working names. Workshop, Friends, Bag, Endless too.

## Building it, in steps that can each be played
1. **One friend: Sly**, in the campaign on dev, beside the Deal button, three times a level. The biggest question of all: is a small power fun, or a chore you forget? Everything else hangs on it, and nothing needs saving yet.
   *Built on dev, Dec 28: waiting for Matt's verdict.* Claude's choice: a swap isn't a move, so the Gate, fences and Moves cost don't notice it.
2. **Gems and the end of a run.** Count them, show them on the losing and winning card and on Home.
   *Built on dev, Dec 28.* Claude's choices: a campaign already under way gets 1 a level behind it, no bosses (it can't tell which were beaten in time); a boss that beats you pays nothing, but the act's bonus still comes if you get through it; the daily puzzle and boss of the day came later (below).
3. **The Workshop with Friends and Bag**, and the screen before a run. This is the smallest version that's worth playing for a week.
   *Built on dev, Dec 28: waiting for Matt's play.* Claude's choices: friends work once a level as planned (Sly had three); the bag tops you up to what's packed, so bought items stay; Second chance fires by itself when stuck, and on a second tap of Deal when out of gold; an act opens when you get past the boss before it, even over the deal limit; starting at act 2 or 3 gives that chapter's gold and items plus the bag; a campaign already past chapter 1 has the Workshop open. The kit goes to the rules through `setKit()`, not `C`.
4. **Challenges**: one act, one life, five steps.
   *Built on dev, Dec 28.* Claude's choices: an act's Challenges open when its stairs do, and step n+1 once step n is cleared; getting past the act's last boss clears a step, even over the deal limit; act 2 and 3 start with what the stairs give; the bag is full once; Keep going stays up to step 3; 20 gems the first time you clear each step, and levels pay as in the campaign, counted apart. Steps: one life; a deal less at a boss and dearer shop; obstacles and ice 2 merges tougher; more obstacles and no Keep going; one more low number at bosses.
5. **Endless** with its new rules.
   *Built on dev, Dec 28.* Claude's choices: opens once the campaign is cleared (Dev tools → Unlock all to try it now); starts at chapter 15 with what chapter 14's stairs give; the first chapter is only one life, then a Challenge rule more each chapter; five numbers, six from its 7th chapter, seven from its 13th; bag full again every third chapter.
6. **Tray upgrades** in the run's shop.
   *Built on dev, Dec 28.* Claude's choices: an upgrade takes the second special tray's place in the shop, at 14 gold (18 for Mint's second); Magnet is in, though the bots did a touch worse with it; a Magnet or Underneath still never brings a number that isn't dealt any more. The look: gold on the tray's own details, Mint with more coins on its side.
7. **Walls**, once Matt has judged the signs.
8. **Charms in the bag.**
   *Built on dev, Dec 28.* Claude's choices: Piggy bank, Chain, Insurance, Crowbar and Spare tray, 40 gems each; one a bag; the bag's charm can't be sold.

The daily puzzle and boss of the day pay their 3 gems (Dec 28): only today's puzzle, and the boss only when beaten within its deal limit.

Light mode is parked.

For whoever builds it: gems and what you own are saved apart from every game (their own key, like `ST`), and the rules block gets them as plain settings in `C`, so the sims can play with them. `meta.js` patches the rules for most of this already, so its patches are the recipe. Pay a boss once a run by `S.gid`. The Chapters button lets anyone start anywhere for free today; with the stairs it becomes a Dev tool.

## Settled, and still open
- **Settled** (Matt, Dec 28): the plan as a whole, so the campaign keeps its free tries and one life is for Challenges and Endless. That replaces the older "a run is one life". Five bag slots with duplicates. No swapping of signs.
- Is a few times a level right for a friend, or do you want to feel it every turn? Play Sly to find out.
- After about 20 runs there's nothing left to buy. The 15 steps and your Endless record are what's left then; charms in the bag could add to it.
