# The way down: build plan (Dec 26 2026)
Matt approved the ideas in [descent.md](descent.md), then dropped the Dig. This is the order to build them in. **Steps 1 to 5 are built on dev (Dec 26 2026); the rest isn't.** Every step is made on dev and can be played on its own before the next one starts.

## Decided
- **The Dig is out** (Matt: it's the only light room). The game starts in the Ruins, so there are six rooms, all dark.
- **A boss doesn't have to give a new tray** (Matt: the game should be replayable anyway). Doors can offer cash or an item instead.
- The four wall pieces, two doors after each boss, and the map with the giant idol.
- Coins, trays and obstacles keep today's look in every room. The Temple is today's room, unchanged.

## What the sketch hides (found in the code)
1. **Trays run out as a reward.** The campaign opens 6 of its 9 trays in chapter 1, so only three bosses can hand one over. After that a boss pays $8. Fine with Matt: not every door needs a tray.
2. **A boss brings its obstacle along.** Each chapter is one row in `CHAPS`: boss, new obstacle, deal limit, numbers dealt. If you choose the boss, its obstacle and limit have to move with it, while the numbers stay with the depth.
3. **The last choice in an act has nothing left to choose from.** Act 1 has three bosses for chapters 2–4, so by chapter 4 there's one left. The same goes for chapters 9 and 13.

## Steps
### 1. The six rooms (drawing only) — built on dev, Dec 26 2026
- Done as described below, in `dev/room.js` and one table in `dev/index.html` (`ROOMAT`). The rules didn't change.
- Checked in the real game with made-up saves: every room from all four sides, face-down coins, fire, ice, a mirror, a tray waiting to be placed, the number on the next obstacle, level 1, hidden walls, the Plain room, the Random run. Rainbow was set on a tray but not looked at up close.
- Speed on the Mac, in a slow test setup, only good for comparing: about 25 ms a picture in the Temple, 9 in the Ruins and 11 to 13 in the other four, which keep their background as a picture. While you turn the room that saving is gone: 35 to 49 ms, so turning is the thing to try on a phone.

The plan was:
- Move the code between `THE DESCENT` and `END STAGES` from the sketch into `dev/room.js`. There the room is fixed when the page loads; it has to follow the chapter instead.
- One table says which chapter is in which room: Ruins 1–3, Temple 4–7, Deep 8–10, Machine 11–12, Core 13–14, then the Other Side. (*Claude:* the Temple starts at 4, otherwise the Ruins would last five chapters.) The Random run's 8 chapters: Ruins 1–2, Temple 3–4, Deep 5–6, Machine 7, Core 8.
- This replaces the four stone colours that rotate by chapter today (`HALLS`).
- Check in every room, on all four sides: face-down coins, fire, ice, Rainbow, a tray waiting to be placed, the number on the next obstacle, and the small 2×2 room of level 1. The sketch never had these.
- The Plain room and hidden walls keep working. With walls hidden, the sky and floor still change.

### 2. Page colours for each room — built on dev, Dec 26 2026
- Checked in all six rooms, with made-up saves: a boss level, the shop with an offer picked, the card at the start of a chapter. Guide, menu, title and game over were looked at in some of the rooms; they use the same colours. Also at 320 px, a live jump between rooms, and that Plain and Sandbox go back to their own colours.
- Yellow stays yellow in every room, because it means "this one": Deal, what's picked, what's made.

The plan was:
- Each room sets the page background, text, cards, buttons and the strip at the top of the phone. All six are dark, so this is today's temple set with other tints.
- Check every sheet: shop, menu, Guide, news card, game over. Also the first paint, so a saved game in chapter 9 doesn't flash the Ruins' colours first.
- Check them on the clean screen too ("Clean screen" in CLAUDE.md): the goal sockets, the red boss dot, the dots on Deal, the shop and the Guide. They use the CSS role variables; the gems take their colours from `ROOM.tint`.
- The title screen shows the Ruins, or the room you're in when there's a game to continue.

**Play it here.** Steps 1 and 2 are the whole theme with no rule changed. They could go live alone.

### 3. Walking through the door — built on dev, Dec 26 2026
- As below, in the campaign and the Random run. The door comes before the shop, which opens on the other side. The special trays aren't drawn at the door, because they stood in front of it.
- Losing a chapter takes you back to its shop, not to the door. That can change with step 4.
- Checked with made-up saves: a boss beaten by hand; the door in all six rooms, in Plain and with hidden walls; tapping it, the button and Space; the door on a wall you can't see; reloading at the door, halfway through and in the shop; restarting; choosing a new tray first (Random run); after the last boss; the flat board (no door, straight to the shop); reduced motion; 320×568. Not on a phone.

The plan was:
- After a boss: the empty room with its open door, tap, and you're in the next chapter. One door, no choice yet.
- Reduced motion: a plain change of room. Reloading on the way puts you back at the door.

### 4. Two doors, Random run first — built on dev, Dec 26 2026
- Each door has its boss on a sign and its prize on the floor. Tap one (or its card) to read what it means, tap again or press the button to go in. Before the last boss there's no prize: beating it clears the run.
- Prizes (*Claude's* choice, not tested on people): an easy boss gives $6, an item, or a Gold, Safe or Magnet tray; a harder one $10, or an Echo or Forge tray; a hard one $16 or a charm. The prize comes on top of the new tray while any are locked, and replaces the $8 after that.
- The two bosses are about as hard as each other, otherwise the easy one always wins. Results: [sim-results.md](sim-results.md).
- Checked: picking by tap, card and arrow keys, going in without picking (nothing happens), a quick double tap, reloading, each kind of prize and full slots, a new tray and a prize together, the last boss, a new run from the doors, a save from step 3, Plain, hidden walls, the flat board, 320×568. Not on a phone.

The plan was:
- Its bosses are already drawn separately (`S.rn`), so a choice costs little there, and there is no checkpoint to worry about.
- Each door shows a boss and its reward. In this mode special trays are held in slots, so a tray is a reward that never runs out. With both slots full: cash.
- Sim: runs cleared when the bot picks at random against picking the easier boss. A big gap means the doors matter. If one boss is always avoided, its reward is too small.

### 5. Two doors in the campaign — built on dev, Dec 26 2026
- Two doors before every chapter except 1, 5, 10, 14 and the endless ones. The boss you leave comes later in the act. The act's last choice brings back an old boss, one you passed by, or the Fire.
- While trays are closed, one door has a new tray, always the harder boss's. The other has an item, a charm or cash instead. If you're two trays short before an act's last boss, both doors have a tray.
- After losing a chapter you can take the other door (the suggestion below; Matt hasn't judged it).
- Retuned with the sim: chapter 9 deals six numbers instead of seven (it was a wall for every boss but the Twins); a hard boss brings only five numbers; a boss met before its usual chapter asks for two coins fewer. Results: [sim-results.md](sim-results.md).
- Checked: every door rule over 6,400 chapters without playing them (`S.pt`, prizes, retries, jumps, late wins); in the browser choosing, the shop after it, a prize, a new tray, losing, restarting, the Guide, 390×844 and 320×568. Not on a phone.

The plan was:
- `chap()` reads a path saved with the game (which boss at which depth) and `CHAPS` splits in two: what belongs to the depth (numbers, coins to make) and what belongs to the boss (obstacle, deal limit). `taught()` and the Guide follow the path. Old saves without one keep today's order.
- Chapter 1 and the end of each act (5, 10, 14) stay fixed. In between, the doors draw from that act's bosses. Where only one is left, the second door brings back a boss from an earlier chapter, or the Fire, which isn't in the 14 today.
- Rewards: a new tray on one door while any are closed; otherwise cash, an item or a charm. Special kinds keep arriving at their set chapters (`CENCH`), so this step doesn't depend on whether they stay permanent.
- Sim: the full campaign, before and after. Deal limits were tuned for one fixed order, so expect to retune some.

### 6. The map
- Opens from the menu and shows between chapters, just before the doors. It draws the path from step 5, with the giant idol behind it. The top layer is the Ruins; the tent and the desert stay above ground.
- The Random run gets a shorter one, 8 deep.
- **Built Dec 26 2026, on dev.** Your tunnel is gold, the doors you left are dark, the ones in front of you light, everything deeper a question mark. Tap a door for its boss. The giant idol is faint until you reach the Deep. Endless chapters add one door each below the Core.
- *Changed later on Dec 26: it opens from the menu only, and the cards around the doors are gone.* It opened once between chapters, after the card and the new tray, before the doors; also when there's only one door. A retry goes straight to the doors.
- Games saved before this don't know which doors you left: those stay blank.
- Checked: both modes, endless, chapter 1, an old save, both looks, the flat board, reloads with the map open and after it, Restart chapter, 390×844 and 320×568. Not checked: a real phone.

### 7. Before it goes live
- A real phone: speed, heat and battery in the Machine, the Core and the Other Side, which move the most.
- Reduced motion, 320 px wide, offline, old saves, the word check, `tools/ship.sh`.
- The new live icons: `node tools/icon.js --live`, and delete the root's `icon.svg`.
- `room.js` grew from about 62 KB to about 94 KB with step 1.

## Open questions (suggestions are Claude's)
None of these hold up steps 1 to 4.
- **Doors before or after the shop?** Suggestion: before, and step 3 is built that way. You see which boss you're going to meet, then buy for it. The shop already names the next boss.
- **After losing a chapter, can you take the other door?** Suggestion: yes, in the campaign, and step 5 is built that way. It makes a retry a new choice instead of the same wall again.
- **Do special trays stay permanent in the campaign?** Undecided (Matt, Dec 26). No step waits for it. If they become temporary, a held tray can be added as a door reward, as in the Random run.

## Not in this plan
Boss art, jobs for the other wall pieces (idol, painting), trays and obstacles that change by room.
