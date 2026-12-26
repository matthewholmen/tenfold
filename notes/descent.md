# The way down (sketch, Dec 26 2026)
Matt, Dec 26: go from archaeology to fantasy to sci-fi, pick between doors, more mystical and darker as you go, ending in arcane, cosmic technology. Keep the basic theme and add to it; sketch it all, then approve piece by piece.

**Status: nothing approved yet, nothing in the game changed.** Sketch: `sketches/descent.html` (Keep / Change / Drop on every idea, "Copy my picks" at the bottom).

## Seven rooms
Same floor, coins, trays, obstacles and rules everywhere. Only the room around them changes.

| Room | Act | Chapters | In short |
|---|---|---|---|
| The Dig | Archaeology | 1–2 | Daylight, dirt walls with bones, string marks the nine spots. Closed spots are heaps with a spade. |
| The Ruins | Archaeology | 3–5 | Dusk, broken stone, plants, one torch. |
| The Temple | Fantasy | 6–7 | Today's temple look, unchanged. |
| The Deep | Fantasy | 8–10 | No sky. Crystals light the room. |
| The Machine | Sci-fi | 11–12 | Metal behind the stone, gears, amber lamps. |
| The Core | Sci-fi | 13–14 | Dark walls with light running through them. |
| The Other Side | Beyond | endless | Only the room's outline is left, in space. |

The chapters follow the campaign's three acts (5, 5, 4).

## What ties them together (Claude's ideas)
- **Four wall pieces in every room**: idol, door, painting, sun. They start half buried and end as the real thing: the idol is a machine, then a constellation; the sun is carved, clockwork, then a star. The last painting is a window onto the Dig.
- **Two doors after each boss.** Each shows its boss, with the tray you'd win standing in front. From any side of the room you see one of each. The bosses and trays in the sketch are examples.
- **The map is the tunnel you've dug**, 14 chapters deep. Each act ends in one room where the paths meet. The idol is a portrait of a giant one that fills the hill from chapter 8 down.

## If it gets built
- `dev/room.js` picks its stone from `hall()` (four colour sets by chapter). The sketch gives each room its own floor, walls, sky, underside and closed-spot drawing; that code sits between `THE DESCENT` and `END STAGES` in the sketch. The rest of the sketch is a copy of `dev/room.js` from that day.
- Light first room: page colours, cards and buttons are dark-only in the temple look today, so the Dig needs a light set.
- Two doors need rules, not only drawing: chapters are fixed in the campaign. The Random run already draws its chapters separately, so it's the easier place to start.
- Not checked: speed and battery on a real phone.
