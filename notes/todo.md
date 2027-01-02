# To-do, in order (Dec 22 2026, last changed Dec 30)

The one current list. Design detail stays in the linked notes. *Claude:* marks a suggestion Matt hasn't agreed to.

## Next, in Matt's order (Dec 27 2026, [notes-dec27.md](notes-dec27.md))
- [ ] **The feedback list of Jan 1**, dev: coins stay after a boss, extra coins count for the next goal, other runes in every room, signs for Even, Odd and Low, boiling tar, static spikes, Sly reaches locked coins, the Gate's block has to merge first (chapter 6 on). Then note: is your phone still warm? Is the Gate a challenge now, or still annoying? Is the Checkpoint fair? Is a rune's block of 6 dear enough now?
  - *Claude:* the bot finds act 3 easier now that the coins stay. After playing: fewer deals at those bosses, or one more low number.
- [ ] **The iPhone version** (Matt, Dec 30: next, release aimed at the next week or so). Plan, what only Matt can do, and what to leave alone in the code until after the release: [iphone.md](iphone.md). First thing: the Apple Developer account.
- [x] **Shipped to live** (Jan 1 2027, in the middle of the friends' test; Matt): everything on dev but the Clock Tower, the runes, two-way blocks, Clear out and the cheats. Where a point below says "dev", it's live too. Then: does it run well on a real phone?
- [ ] **Test with friends** (Dec 29): live, writes to Matt's sheet. Send the link, keep live as it is meanwhile, then read the sheet together. [user-test.md](user-test.md)
- [ ] **New names**, live since Jan 1 2027: blocks, bonus blocks, traps, runes, perks, and gold as a bar ([naming.md](naming.md)). The friends who tested before that know "tray" and "obstacle". Then note: is bonus or trap clear at once? Does anyone still take gold for a coin?
- [x] **Shipped to live** (Dec 29): everything on dev, Pools, Three prizes and Casual too; not the cheats, the glyphs, or Clear out. The "dev" in the points below is out of date. First shipped Dec 28. Then: speed and battery on a real phone, playing offline.
- [ ] **The Clock Tower**, dev (Matt, Dec 31): `/dev/?boss=clock`. Then note: fast enough, or too fast near the end? Is the Maw a rescue or too easy? Do you look at the dials or the button? Not tried on a real phone.
- [ ] **Casual**, dev (Matt, Dec 29, after Liz's feedback): on Home, right under the campaign. What it is: [casual.md](casual.md). Then note, best with Liz playing:
  - Do the bosses belong, or are they in the way? Do you miss the special trays?
  - Hammers: about three a chapter. Too many, too few? Is the bar clear?
  - Is losing a chapter still annoying? Is the best score reason enough to go on?
- [ ] **Sticky that comes loose, extra coins for gold, bigger gold prizes, the Map in the menu**, dev (Matt, Dec 29). Then note: is Sticky still a threat, or too soft at three merges? Is 5 gold for extra coins a treat, or something you play for? Is a gold prize ever your pick now?
  - *Claude:* the bot clears 72% on the first try now, the target is about half. After playing: tighten acts 2 and 3 (fewer deals at the boss, or more coins to make).
- [ ] **Walls that wear**, dev (Matt, Dec 29): vines, cracks, holes and rubble, another mix for each obstacle. Then note: do you notice that a level looks new? Too much or too little, also with the walls hidden? Which kind of wear do you like best?
  - *Claude, not built:* something like it for the Other Side (Endless), which has no walls.
- [ ] **Three prizes after a boss**, dev (Matt, Dec 29): take one of three. Then note: is it a real choice, or always the new tray? Is the extra stop worth it? Is act 1 too gentle now? Then: live, or trophies you can't buy on the harder bosses (*Claude's* idea).
- [ ] **Pools**, dev (Matt, Dec 28): every game draws other bosses and obstacles, easy ones first, and a loss brings two new doors. New run to see it. Then note: does it feel like another run? Is act 1 too gentle now (bot about 80%)? Is a new boss after a loss a relief, or do you want your revenge? Then: live, and Random run off Home.
- [ ] *Claude:* (solved by the pools on dev, still so on live) **chapters 4 and 13 are too hard**: the bot clears 30% and 20% on the first try (40 runs each), nearly all lost at the boss (the Mason, the Weaver); 7 and 8 are at 40%. In 4 it runs out of gold (17 of 40).
- [ ] **Play the new difficulty**, dev. Then note:
  - Which boss is still too hard or too easy? Is the first level after a boss a level again?
  - Two special trays a chapter, new ones each time: too few? Do you miss a favourite?
  - Menu → Dev tools → Extra number: On is one more low number on every board. Better, or too much?
  - Sticky now lands stuck, also on a mixed pile: fair?
- [ ] **Every level its own layout of obstacles**, dev (Dec 28). Then note: one in act 1 and two after that, too few? Do two of a kind facing each other feel designed? Do you miss breaking them? The older rules are under Dev tools → Traps last.
  - *Claude:* make the Mirror a special tray: as an obstacle it does nothing (numbers at the end of [history.md](history.md)).
- [ ] **Seesaw and Shackles**, dev: `/dev/?build#try11` and `#try12`, and in the campaign from chapter 6 and 7 on. The Lift is out; the Seesaw is a real plank now (Dec 29). Then note: does the plank make it clear why the light end is out of reach? Does the raised pile hide too much behind it? Is the Seesaw too hard for chapter 6? Are the Shackles too slow?
- [x] **Traps in their own colors**: live since Jan 1 2027 (Matt: looks great). Still open: Even, Odd, Low, Sticky, Decay and the Dispenser cover the top of their block. Not seen on a real phone yet. All of them: `sketches/trap-colors.html`.
  - *Claude, not built:* two special trays that work as a pair: Twins (a merge in one adds a coin to the other), Tunnel (coins go straight between the two, past fences or a Gate).
- [ ] **The Magnet slurps** (Matt, Dec 28), not built: when a deal matches its top coin, show the coins being pulled in, before, during or after they fall. When it can't match, nothing: coins just drop, so you see the difference.
- [ ] **Moving special trays and the new Underneath**, dev. Then note: do you notice them without being distracted? Is it clear that coins go in under the pile?
- [ ] **One picture per side**, dev (Dec 27): obstacles and special trays as one system. Then note: do you still know which special tray it is when only its colour is left? Is one arrow on the rail enough for Fences?
- [ ] **Use the eyes for something** (Matt loves them, Dec 28): one-eyed, two-eyed and sleepy faces on a black block, row 1 in `sketches/objects-numbers.png`, code in `sketches/objects.py` (`peek`). Not for Even and Odd.
- [ ] **Low is parked** (Matt, Dec 28): it depends on the chapter's numbers and works on few levels. Old saves and the builder still have it, with its old post.
- [ ] **Special trays in the shop**, dev (Dec 28): two in every shop, 8 or 12 gold, yours until the boss is beaten. Then note:
  - Do you buy them, or do items and saving for the boss always win?
  - Is choosing where it goes fun, or one more thing to do?
- [ ] **Revive**, dev (Dec 28): stuck with gold left, pay 10 to empty the 3 most mixed trays; 20, then 40, in the same chapter. Then note:
  - Is 10 gold the right price? Do you save gold for it, or still spend it in the shop?
  - Are three empty trays enough to get going again, or too much?
- [ ] **Hammers that drop from the sky** (Matt, Dec 28), next in line, not built: a deal now and then also drops a free Smash on the board. How you pick it up is open. [casual.md](casual.md)
- [ ] **Home as a feed**, dev (Dec 28): cards to scroll, a floating bar with Play, Records, Guide. Then note:
  - **Records**: the right numbers? Is the Map easy to find on the campaign's card?
  - Right cards, right order? Adventure, Bag and Sandbox are only under Dev tools.
  - **Daily puzzle**: hard enough? The Forge days take 2 to 3 moves. Since Jan 1 2027 there are only four puzzles in it (the Echo and Snake ones are out), Forge every other day: it could use new ones.
  - May the other modes go live, or only the campaign?
- [ ] **A room for the Furnace**: it's the only boss without one, it's played in the ordinary room.
- [ ] **Twice as many pieces** (Matt, Dec 28): trays, items, charms, coins and most of all upgrades (the campaign sells only Extra deal). The whole list with new ideas: [pieces.md](pieces.md). Voted: 44 yes, 30 maybe, 12 no, with his notes and the reworked pieces at the top of that file. **The eleven that already worked are in on dev** (Dec 28; Dev tools → New pieces). Next: the new designs.
  - After playing: is Short number worth buying? Is Low only a real obstacle now that it keeps out one number? Are three traps on 14-3 fun or mean? Two sets of spikes on 11-3?
- [ ] **Progress between runs**: Matt agrees with the plan (Dec 28), steps 1–6 and 8 are on dev (Walls wait for the wall signs): [meta-progression.md](meta-progression.md), screens in `sketches/meta.html`. The build order is at the end of it. **First: one friend, Sly**, to find out whether a small power is fun every level or a chore. It answers *A shop on Home* and gives the eyes a use.
  - Still to pick: Underneath → Drawer? Safe → Vault, and then another name for that boss?
- [ ] **Light mode** for the rooms, parked (Matt, Dec 28: looks good, not a priority). A first look: `sketches/meta.html?light`; what it takes is in [meta-progression.md](meta-progression.md).
- [ ] **Sticky as gold honey everywhere**, not only at the Beekeeper's (Matt, Dec 28, not now).
- [ ] **One bar for playing** (hammer, Deal, items), parked: third idea in `sketches/toolbar.html`, would suit the casual game.
- [ ] **Wall glyphs** on dev only (Dec 27), all on since Dec 28; Menu → Dev tools → Runes switches them. Then note:
  - Does turning feel like a choice, or like a chore before every merge?
  - Bonuses only, or limits too?
  - Is it clear why a full pile waits?
  - Eleven kinds now: which ones do you turn for, which do you ignore?
  - Low tide is a limit now (small coins only make the goal harder to reach): does it feel that way?
  - **Sleeping glyphs** (Dec 27): do you notice the carvings, and is waking one a nice surprise? Which condition do you really play for, which price do you pay?
  - All ideas for next time: [glyph-ideas.md](glyph-ideas.md). Matt tries it out first; build none of them until he says so.
- [ ] *Claude:* the bot ends act 3 with over 300 gold. Late in the game there's nothing worth buying.

## Built, waiting for Matt to play (Dec 26 2026)
- [ ] **The board as blocks**, dev (Dec 27). Any chapter; turn the room. Then note:
  - Can you tell what the middle tray is? Its side never shows.
  - Are the plain blocks plain enough now?
  - Is black tar clear in the dark rooms (chapter 13)?
  - Tap a side: do you find it, and does it ever open when you meant the tray?
- [ ] **Moves cost**, dev (Dec 27). Menu → Dev tools → Moves cost → On, then any boss. Then note:
  - Is a climbing price tense, or just nagging?
  - Do you plan more, or stop tidying?
  - Do you save cash in the shop for the boss?
  - The gold bar and the words on the Deal button (Dec 29): is it clear now that moves and late deals hurt you?
  - Next, once Matt has played that: the room shakes and the red part breaks off when you pay, and a short message at each first (fight starts, paid move, merge that wins gold back, late deal). `sketches/gold-damage.html`
- [ ] **Decay, louder** is on dev (Dec 30 2026): rot from the tray's top down the block and up the coins, then a burst with a −1. To judge while playing: is the drop clear enough, and does the burst ever hold you up? Not live yet, not seen on a real phone.
- [ ] **Silly Mon and Insane Mon**, parked as a sketch (Matt, Dec 30 2026: interesting, but not in the game now; it should pop up once in a while, later in the game): `sketches/mons.html`, [mons.md](mons.md).
- [ ] **Livelier moments**, a mock-up (Dec 30 2026): `sketches/juice.html`, now against livelier for moving, dealing, merging (slam or flip), three merges at once, a new highest number and level done. No particles: only coins, piles and light move. Matt picked (Dec 30), built on dev: the deal, the move at the old length, level done, and the slam only for a run's new highest coin. Then note: is the slam rare enough, or too rare? Is the wave worth the third of a second it adds? Is it smooth on the phone? Not picked: the flip, three merges at once, lights down (still in the mock-up).
- [ ] **Smoother animations**, dev (Dec 27). Then note: is the shade on blocked trays right, or too dark while a Gate waits? Does it stay smooth on the phone?
- [ ] **Spikes and the Thorn**, dev (Dec 27). Home → Bosses → The Thorn, and `/dev/?build#try10`. Then note:
  - Can you tell which corners are up, also at the back behind a full pile?
  - Do you plan for the next deal, or just wait for the spikes to go down?
  - Too easy? The bot clears it 79% of the time in chapter 4, 96% in 7, 46% in 9, 75% in 13.
- [ ] **Special trays as floor tiles, and new balance**, dev (Dec 27). Then note: can you still find the Forge and the Safe when they're at the back? Are chapters 3 and 4 a fight now? The Gate pulses red now instead of standing tall: do you notice it in time?
- [ ] **The campaign in the turning room**, branch `room-campaign`, on dev. Then note:
  - Do you turn the room, or play from one side?
  - Is anything hard to tell apart in the back row?
  - Battery and heat on a phone: the temple look moves all the time.

- [ ] **Staged obstacles and Sort all**, campaign on dev. Menu → Dev tools → Jump to a chapter → 11, level 3 has both. Then note:
  - Obstacles now come with the deals, at random (about 1 deal in 3, 1 in 5 in act 3). Too many, too few, unfair moments?
  - Does it feel grittier, or just longer? Four merges each.
  - Is the number on the tray enough to see which obstacle is next?
  - Sort all: a rescue, or does it play the level for you? The bot goes from 60% to 81% with one.

- [ ] **Random run**, dev only: Home → Random run. 8 chapters, one life, random bosses and obstacles, special trays bought and placed for 3 deals, Echo and Spring as one. Then note:
  - Does one life feel fair? The bot finishes about 1 run in 7.
  - Are 3 deals long enough for a special tray?
  - The Weaver ends about half the bot's fights. Fun, or a wall?

- [ ] **Four new trays**, in the level builder: `/dev/?build#try1`. Then note which ones change what you do, and whether you can tell what they do from the picture alone.

- [ ] **Three locks**, in the level builder: `/dev/?build#try2`. One lock each on the same board: `#try3` plate, `#try4` scales, `#try5` number lock. Scales, plate and number lock, meant to land on any board like obstacles do. Bots win 25% planning 2 ahead, 44% planning 5 ahead; any single lock 68 to 97% ([sim-results.md](sim-results.md)). Then note: Drawn for the turning room (Temple and Machine) in `sketches/locks.html`, playable; not in the game (Dec 26 2026).
  - Can you tell what opens what without tapping?
  - Does each lock change what you do, or does it open by itself or feel like a chore?
  - *Next, not built:* a tray that flips on every merge, a small 2×2 underside, a boss where every line needs three different numbers on top.

- [ ] **Temple**, dev only: Home → Puzzles → Temple. Five rooms. Then note: do you want a sixth, and could you tell what opens what without reading?

## New obstacle ideas
- [x] **Spikes** (Matt, Dec 27): built on dev, with the boss the Thorn; see the top of this list. Chapter 11 since Dec 28.

## From the second Dec 26 notes ([notes-dec26b.md](notes-dec26b.md))
- **Decided:** the descent is the default version from now on.
- [x] Shop sells one at a time, not two. *Built Dec 26 on dev.*
- [x] Fewer pop-ups between chapters: tray, doors, shop, nothing else. *Built Dec 26 on dev.* Then note: do you miss knowing which chapter you're in, or the map?
- [x] Sticky more punishing: the coins a merge makes stay stuck until the obstacle breaks. *Built Dec 26, dev.* Then note: is it harsh enough? In a full run the bot barely notices ([sim-results.md](sim-results.md)).
- [x] One item that shuts off any obstacle. *Built Dec 26, dev: the Off switch, one tray for 3 deals, $9.* Thaw is gone from the shop: it did the same job, for ice only.
- [x] Name: stays Tenfold (Matt, Dec 27).
- [x] Shop: only the item you tap is selected. *Dec 26, dev.*
- [x] New thumbnail: icon and link preview in the descent's look. *Dec 26, dev; live since Dec 27.*

## From the fourth Dec 26 notes ([notes-dec26d.md](notes-dec26d.md))
- [x] Pickaxe, horseshoe magnet, padlocks, clearer Sticky, keys that follow the room. *Built Dec 26, dev.* Then note: is the Pickaxe too strong on a boss?
- [x] Split off the flat game: its own project since Dec 26. The builder is in both.
- [ ] Element and rarity coins, as a small sketch with one recipe.
- [x] Forge and a Snake as opposites, Echo out. *Built Dec 26, dev.*
- [x] **Traps and the Thorn go into campaign chapters** (Matt, Dec 27: yes): on dev since Dec 28, chapter 14 and chapter 11.
- [x] Bomb coin back in the shop, from chapter 3. *Built Dec 27, dev.*
- [ ] Drill and Magnet coins.
- [x] Progress between runs: planned and agreed Dec 28, see the top of this list.

## From the fifth Dec 26 notes ([notes-dec26e.md](notes-dec26e.md))
- [x] Builder in the room, flat game split off, Snake, goals, side numbers, full trays, Beekeeper. *Built Dec 26, dev.* Then note: do handed-in coins feel like a reward or a loss? Can you still see a full tray in the back, now only its base lights up?
- [ ] A turning mechanic. *Claude:* try the tipping room, sim first.
- [ ] **The room is the boss** ([boss-rooms.md](boss-rooms.md)). All 14 are built, *Dec 26, dev*. Play them and note: which one is too busy, too dull or hard to read? On a real phone: is it smooth?
- [x] The flat look is gone: every mode is drawn in the room (dev, Dec 26). **Decided:** all the old modes stay in the menu, with the same rules (Matt). Then note: can you read the plates, scales and steps on a phone?
- [ ] Keyboard directions: turned by one key on Dec 26 (Q = left corner). See if they make sense now.

## Decided (Matt, Dec 27 2026)
- **The campaign keeps its free tries; one life is for Challenges (one act long) and Endless** (Matt, Dec 28, with the plan in [meta-progression.md](meta-progression.md)).
- **Moves and deals are one system** (Matt's idea, after Clank!): in boss fights moves raise the price of the next deal, merges lower it, deals past the limit cost a lot, and if you can't pay the run ends. Gold is your life. Replaces the button that sells deals and the bigger piles. Simmed ([sim-results.md](sim-results.md)) and built on dev Dec 27, off by default. 12 free moves, $1 a move, $3 off a merge; act 3: 8 free, $2 a move. One life isn't built: a loss still restarts the chapter.
- **Extra obstacles for cash are what Challenges are** (Matt): one system, not two. Challenges aren't in the campaign yet.
- **Move limit:** worth testing. Simmed Dec 27 ([sim-results.md](sim-results.md)): 12 to 15 moves a deal is where it starts to matter. *Claude:* try 15 as one boss, not everywhere.
- **Wired trays:** good, for later. **Glass look:** paused.

## Decided (Matt, Dec 22 2026)
- **Harder.** Odds of about 50/50 or worse, with progress between runs improving them.
- **Harder means more numbers to juggle, never bigger goals** (Dec 23). The fun is the puzzle, not more merges.
- **Progress starts as shop unlocks.** Beating a boss unlocks what answers it: Thaw is sold only after you've beaten the Frost.
- **Cash and items carry over between chapters.**
- **Special trays become temporary boosts**, like Mario Kart items, instead of permanent.
- **Redundant bonus trays matter more than a cap** on how many are marked.
- **Challenges (Vows) are a good difficulty dial.** The campaign doesn't use them today.
- **Builds are never named or offered as such.** Like high card or flush decks in Balatro: you play what fits and pick up pieces that match. This replaces the after-boss pick of archetypes in [archetypes.md](archetypes.md); its charms and tray levels are still raw material.
- **Losing a run and starting over is fine** if the start is fun. Worry: it may get boring once you've unlocked a lot.
- **Polish** (sound, haptics, speed) is important but far off.

## From the Dec 26 notes ([notes-dec26.md](notes-dec26.md))
- **Dropped:** 15 numbers on 15 trays. The store games' **re-sort** is built as a rare item, Sort all (Dec 26, dev).
- [x] Obstacles that break in stages: one at a time, 4 merges each. *Built Dec 26 on dev, see below.*
- [ ] **The way down**, all approved, in seven steps: [descent-plan.md](descent-plan.md). Six rooms from ruins to space, two doors after each boss, a map. Steps 1 to 6, the six rooms, their page colours, walking through the door, two doors in both modes and the map, are on dev (Dec 26). Next: play it, then step 7, before it goes live.
- [ ] Take on extra obstacles in a run for gold or something else.
- [ ] Use the room as a rule: coins with two faces, a hidden code with lights on the board's edge, a second side to flip to.
- [ ] What the walls are for: the door is settled (the way down), the idol and the painting have no job yet.
- [ ] More boss art.

## Direction to try (Matt, Dec 23)
- **Movement restrictions as the core of the game.** Bosses that only look busy (Rot, Miser, Fire, Tollkeeper) don't change how you play. The sim agrees: planning ahead pays there least, and most on the Mason, Conductor and Weaver ([sim-results.md](sim-results.md), "Do decisions matter?"). A second look says shortage of room is the deeper cause ([research.md](research.md)).
- **No-entry trays:** odd / even decides what can go in, not just what merges. Simmed: much better than today's rule. *Built Dec 24, in every mode, on dev; the Checkerboard's middle column went free to keep it winnable.*
- **Room against coins:** Safe and Vacancy give room and cost coins; the Dispenser is the reverse. A tight deal limit is what makes it a choice.
- **Levels about different things:** some short on room, some short on coins, so different pieces are good in each. Lean deals and Vacancy are the clearest case.
- [ ] **Matt: play "Twelve trays"** (3 × 4, all of this on one board): https://matthewholmen.github.io/tenfold/dev/?build#try0. Then note:
  - Won or not, and in how many tries (bots: 28% planning 2 ahead, 73% planning 5 ahead).
  - When you lost: out of room, or out of deals?
  - Trays that keep coins out: a puzzle, or a nuisance?
  - *Known gap:* out of deals with nothing left to merge, the level may not end by itself. Tap Restart.
- **Bigger boards,** up to 15 trays. Simmed: they make restrictions fair instead of deadly; 12 looks best.

- **Temple** (Matt, Dec 24): designed puzzle rooms with a key, linked trays and traps, some randomness on top. A new mode first. [temple.md](temple.md)

## 1. Set what a run is
Everything else is tuned against this.
- Is a loss "try this chapter again" (today) or a new run?
- 50/50 of what: a chapter, an act or a whole run? Fourteen chapters at 50% each is a full clear about once in 16,000 runs.
- What the sim says ([sim-results.md](sim-results.md)): the bot clears act 1 without losing a chapter 58% of the time, or 23% with nothing for sale. Acts 2 and 3 as one unbroken run are close to impossible today (4% and 0%).
- *Claude:* make one act the length of a run. A new player at about 25% and a well-unlocked one at 50% or more is already within reach in act 1.
- Matt (Dec 22): maybe bosses and obstacles are random, like Balatro, and rounds get harder mainly by the value needed. Simmed ([sim-results.md](sim-results.md)): works if the hard bosses come late. Bigger goals alone barely make it harder; one more number on the board does.
- The dull start. *Claude:* once act 1 is beaten, let a run start at act 2 with a small kit, so the easy part isn't replayed.

## 2. Richer shop pieces
The most design work, and what makes builds happen by themselves.
- Items, charms, upgrades and special coins that work with each other. Start from [items.md](items.md), [archetypes.md](archetypes.md) and [mechanics.md](mechanics.md).
- Each of the four types needs its own look in the shop. Today they differ only by a small word on the card.
- Slots (simmed): 3 items, 2 trays, 3 charms is enough for now. More slots did little because there isn't much worth buying: the bot ends with about $80. Dynamite is the only item with a big effect.
- Paper draft, Dec 23: 15 pieces, three each of items, special trays, charms, upgrades and coins, with pictures, in [../sketches/pieces.html](../sketches/pieces.html). Simmed (all but Long life and Dare): Quick tray, Evens, Solitaire, Melt and Pluck do the most; Flip, Sorter and Riser do nothing for the bots. Not built.
- **Rarity, like Magic** (Matt, Dec 23): common, uncommon, rare, mythic. The best pieces turn up less often, and plain ones stay in the shop on purpose: passing one up, or taking it over something better, is what makes the choice real. None should be outright bad, and a weak piece that's fun earns its place. First sorting in [research.md](research.md).

## 3. Special trays as temporary boosts
- Open: how you get one, whether you choose the tray, and how long it lasts (one merge, three merges, one level).
- Merge or drop the ones that overlap. *Claude:* Echo and Spring (both send coins next door) and Gold and Bank (both pay cash).
- Agreed: bought in the shop, held in their own slots, placed on a tray, gone after 3 deals, an obstacle under them switched off.
- Losing the permanent ones costs the bot nothing in act 1 but makes act 2 harder (53% → 33% first try). In random runs, two temporary trays are worth almost a chapter.

## 4. Unlocks
- Saved apart from the run. Each boss unlocks something in the shop for good.
- The first run needs a small shop that's still fun.

## 5. Bosses
- Matt wants a closer look. Go through all 14 with the sheet in [audit-sheet.md](audit-sheet.md); Dec 20 takes are in [bosses-playtest-dec20.md](bosses-playtest-dec20.md).
- The Fire: burning coins free up room, so it can help you.

## 6. Difficulty
- Tune to the target from part 1, after 2 to 4 are in.
- Bring Challenges into the campaign.

## Worth a try on the side
- **Diagonal trays, concept only** (Matt, Dec 25): the middle column half a row lower, trays that trade only along a diagonal, and a faint floor grid. Playable sketch in both looks: [../sketches/temple.html](../sketches/temple.html), notes in [temple.md](temple.md).
- **Glass look, concept only** (Matt, Dec 27): coins as soft coloured glass, obstacles black, special trays metal. Playable sketch: [../sketches/glass.html](../sketches/glass.html), notes in [glass-look.md](glass-look.md).
- **Disc look, sketch only** (Dec 27): nine trays as wedges of a circle, coins as blocks you can count (laid out like dice), obstacles bend the lines, special trays colour them. On a circle each tray has two neighbours, so Row only and Column only become one rule, and there are no corners or middle for bosses. Playable: [../sketches/disc.html](../sketches/disc.html).
- **Two-way trays** (Matt, Dec 30): built on dev, any two kinds (21 pairs), from chapter 8 on. Matt plays it first; difficulty stays as it is for now (with them the bot clears more on the first try: chapters 5 to 11, 16 to 20 runs each, about 85% against 67%). Open: try them on a real phone, whether they go live, a place in the level builder, how often they come, and whether they and the wall glyphs together ask for too much turning. The sketch: [../sketches/two-way.html](../sketches/two-way.html).
- **Maw, Pedestal, Deadfall are on dev** (Matt, Dec 30), not live yet. Open: the Leak trap has the Maw's rule already (*Claude:* drop Leak); should Scrap pay for what the Maw eats? The mock-up: [../sketches/three-trays.html](../sketches/three-trays.html).
- **Ouroboros, concept only** (Matt, Dec 29): at every deal the matching coins on top of a tray go to the bottom. Playable in the level builder (`/dev/?build#try13`). As a tray it hardly matters; on every tray at once it helps, so maybe a charm. Notes in [ouroboros.md](ouroboros.md).
- **Hand-made puzzle maps:** make a batch in the level builder and see which are the most fun and the hardest. Good ones can become bosses or chapters.

## Later (Matt, Dec 29)
- [x] **Puzzle: merge out every tray:** on dev as Clear out, Dec 29 (Home → Puzzles). One merge a tray, then it shuts (Matt: keep the lockout). Then: more boards, and does it go live?
- [x] **Walk to the next level:** built on dev as Next door, Dec 29 (`sketches/level-walk.html`).
- **Scenery that changes with the obstacles:** a small kit of unique visual signs to mix and match.

## Parked
- **The dark side** (Matt, Dec 29, after seeing the sketch: "something to it", but not now; Liz likes it): a bonus round on the other side of the board, a pipe that fills it, hills like Q*bert. Worked out, not in the game: [dark-side.md](dark-side.md), playable in `sketches/dark-side.html`. *Claude:* start with the round in Casual, after a boss.
- Polish: sound, haptics, phone speed.
- Wired trays and the smaller builder rules, more puzzle chapters, bag builder additions, daily challenge.
- Circuit board theme, Small town.
