# The dark side: bonus round, pipe, hills (Dec 29 2026)

**Parked** (Matt, Dec 29, after seeing the sketch): something to it, but not now.

Matt's ideas; Liz likes the flip. Playable sketch: `sketches/dark-side.html` (through the preview server), one tab each. Nothing is in the game. Everything below is *Claude's* proposal unless it says Matt.

## The idea in one line
They aren't three levels but one place: the **bonus round** is the room, the **pipe** is how you fill it, the **hills** are what it looks like later on.

## 1. The bonus round
- **When:** after a boss, the board flips over. One round, then on to the next chapter. In Casual first: it pays points, which is what Liz plays for.
- **Board:** ten coins each of five numbers, two trays empty. No deals.
- **Rule:** ten of a number leave the board. You get 4 moves a number, so 20.
- **You can't lose.** Out of moves = the round ends and you keep the points.
- **Points:** 100 for the first ten, 200 for the second, and so on; 500 for a clear board, 50 for each move left. A record of its own: best dark side.
- **Why moves and not a clock:** nothing else in the game rushes you, and moves reward looking first.
- **Bots** (60 boards): one that plans clears 4.8 of the 5 in 20 moves, one that taps at random 2.5. So everybody gets something, and thinking pays double.

## 2. The pipe
- A steel mouth in the middle tray for one chapter. It's never dealt to. Any coins on top of a pile can go down it, 20 at most. You see the night in it.
- **Every number you send waits below as ten coins** (one 4 or nine 4s: ten 4s). So nothing is ever left over that can't be cleared.
- **The choice:** more numbers = more tens and more points, but a fuller board. The round has four numbers at least. Six is fine, seven is tight: the planning bot clears 100% with six, 58% with seven.
- **It's not a free bin.** The bot does no better with it: it reaches the boss 68% of the time with a pipe, 82% with that tray simply missing (28 games each, so roughly the same or a bit worse). What you send is gone from the goal.
- **Left out:** coins you don't clear coming back up. That's a punishment in a bonus round. Keep it for a boss, if ever.

## 3. The hills
- As Matt had it: back three trays high, middle three one step up, front three low, as you look at them. Turn, and the hills move so the back is high again.
- **Coins never go uphill**, level or down only.
- **A turn costs a move.** Without that the rule does nothing: any move is downhill from some side, so you would just turn before each one. An early room puzzle showed the same ([room.md](room.md)).
- 5 moves a number instead of 4. In 25 moves the planning bot clears all 5, the random one 1.9 (flat, in 20: 4.8 and 2.5). It's the version where thinking pays most.
- **Not in an ordinary level.** With deals on top the bot hardly ever reached the boss (1 of 24 games at best, over four ways of doing it). If only the climb from front to back is forbidden it does nothing (86%, against 89% without hills).
- **As a boss, maybe:** one step up is allowed, two isn't, and the hills turn a quarter by themselves after every deal. 69% against 89% (36 games each), about right for a hard obstacle. Nobody has played it.

## Order
1. The bonus round in Casual, after every boss.
2. The hills as every second or third round, so it doesn't get stale.
3. The pipe, in some chapters, once the round itself is fun.

## To find out by playing
- Is the round a treat, or does it hold up the next chapter?
- Does the flip feel like the same board's other side?
- Hills: do you ever turn just to look, and is it annoying that it costs a move? (A drag of less than a quarter springs back and is free.)
- Pipe: do you choose what to send, or only dump what's in the way?

"Clear every tray" (its own session, Dec 29) is nearly the same puzzle without a move budget. If both get built, one set of rules should do for both.

Numbers: `node tools/sim/darkside.js round|heights|pipe`.
