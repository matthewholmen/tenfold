# Wall glyphs: ideas for next time

Saved Dec 27 2026. Matt is trying out what's on dev first (Menu → Wall glyphs, Sleeping glyphs). None of this is built, and none of it is decided.

## Matt's ideas
- **It was there all along.** A late-game feature: something in the background you took for decoration, and then it wakes up. Tooltips are only for now.
- **Code names.** A sign with a code or a pattern instead of an explanation.
- **Patterns on the board** as a condition, any kind. (Built so far: middle tray empty, 3 empty, 2 full, 3 with the same number, a goal coin on the board, no tray empty.)
- **Level up to a higher coin** to wake a sign, higher than the goal coin that counts now.
- **A coin slot** you can see in the wall: pay gold or put coins in to prime a glyph. (Now it's two taps on the sign.)
- **Give up a tray**: destroy it, or fill it. A double vise with two skull blocks, so the tray is just a blank. (Now: one skull block, and merges break it.)
- **Push your luck**: get something at a cost that rises each time. It could lose you the game, but you might also lose without it.

## Claude's ideas
- **Press-your-luck sign**: every tap pays gold, and every tap makes the next deal bigger. The first one to try.
- **No words at all**: only the carving, or a small code beside it that shows the pattern it wants.
- **A tray lost for the whole chapter** as a price for something strong.

## Glyphs Matt liked, not built
Free hands, Heavy hands, Vault, Seal, Lucky number, and the Watcher (a boss made of glyphs). Timed glyphs: not for now.

## Look at first
- Chapters 4 and 13 seem too hard with sleeping signs, measured on few games with a bot that never plays towards a condition.

## On the wall, in a script of their own (Dec 29 2026, built on dev)
Matt: the signs look like signs; put them on the wall in place of the decoration, in something like an ancient language. `sketches/glyph-scripts.html` draws four scripts in the game's own rooms (its options are at the top of the file): Rings, Wedges, Faces, Thread. Claude's pick: Thread. Every script has one rule that tells help from limit, in Thread: a line with a loose end helps, a line closed on itself holds you back. Asleep = the groove only, awake = light in it, red = it's holding a full pile back now. With the walls hidden the same lines would hang in the air, as in the last room.
Matt: Thread is the right level of wayfinding, and it looks old. Two riffs, four signs each: Seal (the line fills its whole square, as wide as the stone between) and Curl (the same line, round). **Built on dev**: Thread's shapes with a line nearly as thick as Seal's (`sketches/glyph-final.html`). `glyph-scripts.html?lang=thread,seal,curl&keys=gold,match,odd,heavy`.
