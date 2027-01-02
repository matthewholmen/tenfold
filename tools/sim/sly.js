#!/usr/bin/env node
// Sly: checks the rule on real boards. Only the two top coins swap, a refused swap costs nothing, three a level (bought twice) and full again at the next, a retry
// resets it, obstacles keep what they hold, and a board Sly can get going again isn't lost.   node tools/sim/sly.js
const { loadRules } = require('./load.js'), { legalMoves, clone } = require('./play.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
const SLYKIT = G => G.setKit({ fr: 'sly', uses: 3, bag: [] });
const fresh = (seed, ch = 5) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); SLYKIT(G); G.campJump(ch - 1, 1, 0, {}); if (G.S.shop) G.campGo(); G.S.tp = 1; return G; };
// a board by hand: a plain 3 × 3, nothing on it but what's given
const board = (slots, hz = {}) => { const G = fresh(3); const S = G.S; S.open = 9; S.pick = []; S.ench = S.ench.map(() => ''); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.off = S.off.map(() => null); S.fr = S.fr.map(() => 0); S.fu = 0;
  S.slots = S.slots.map((_, i) => (slots[i] || []).slice()); for (const i in hz) S.hz[i] = { b: 0, lv: 6, n: 0, d: 0, v: 0, a: 1, ...hz[i] }; return G; };
const is = (G, i, l, t) => ok(JSON.stringify(G.S.slots[i]) === JSON.stringify(l), `${t}: tray ${i} is ${JSON.stringify(G.S.slots[i])}`);

let G = board([[1, 2], [3, 4], [], [5, 2]]);
ok(G.useFriend(0, 1), 'a plain swap'); is(G, 0, [1, 4], 'swap'); is(G, 1, [3, 2], 'swap'); ok(G.friendLeft() === 2, 'one use spent');
for (const [i, j, t] of [[0, 0, 'a tray with itself'], [0, 2, 'an empty tray'], [1, 3, 'two equal coins']]) ok(!G.useFriend(i, j) && G.friendLeft() === 2, t + ' costs nothing');
ok(G.useFriend(0, 1) && G.useFriend(0, 1) && !G.friendLeft() && !G.useFriend(0, 1), 'three a level (bought twice)');
G.S.mk = 999; G.levelUps([]); ok(G.friendLeft() === 3, 'full again at the next level');
G.setKit(null); ok(!G.useFriend(0, 1) && !G.friendLeft(), 'switched off'); SLYKIT(G);

// Sly reaches coins you can't: between raised spikes, stuck, frozen, on the high end of a Seesaw (Jan 1 2027). Nibble doesn't
for (const [hz, t] of [[{ t: 'spikes', n: 1 }, 'raised spikes'], [{ t: 'sticky', n: 1 }, 'stuck coins'], [{ t: 'seesaw', p: 2 }, 'the high end of a Seesaw']])
  { G = board([[1, 2], [3, 4], [1, 1, 1]], { 0: hz }); ok(G.useFriend(0, 1), t); is(G, 0, [1, 4], t); is(G, 1, [3, 2], t); G = board([[1, 2], [3, 4], [1, 1, 1]], { 0: hz }); G.setKit({ fr: 'nibble', uses: 3, bag: [] }); ok(!G.useFriend(0), t + ': not for Nibble'); }
for (const [hz, t] of [[{ t: 'disp' }, 'a Dispenser']])
  { G = board([[1, 2], [3, 4]], { 0: hz }); ok(!G.useFriend(0, 1) && !G.useFriend(1, 0), t); }
G = board([[1, 2], [3, 4]]); G.S.ice[0] = 3; ok(G.useFriend(0, 1) && G.S.ice[0] === 3, 'ice'); is(G, 0, [1, 4], 'ice');
G = board([[1, 2], [3, 4]]); G.S.open = 1; ok(!G.useFriend(G.ORDER[0], G.ORDER[8]), 'a locked tray');
G = board([[1, 2], [3, 4]], { 0: { t: 'spikes', n: 0 } }); ok(G.useFriend(0, 1), 'lowered spikes are a plain tray');
G = board([[1, 2], [3, 4]], { 0: { t: 'odd' } }); ok(!G.useFriend(0, 1), 'Odd refuses an even coin'); G = board([[1, 2], [3, 5]], { 0: { t: 'odd' } }); ok(G.useFriend(0, 1), 'Odd takes an odd coin');
G = board([[1, 2], [3, 4]], { 1: { t: 'gate', n: 1 }, 2: { t: 'wall' } }); ok(G.useFriend(0, 1) && G.S.hz[1].n === 1, 'not a move: the Gate still waits');
G = board([[1, 2], [3, 4]], { 1: { t: 'sticky', n: 0 } }); ok(G.useFriend(0, 1) && G.S.hz[1].n === 1, 'a coin that lands on Sticky stays');
G = board([[1, 2 + 0], [3, 4]]); G.S.fr[0] = 2; ok(G.useFriend(0, 1) && G.S.fr[1] === 2 && !G.S.fr[0], 'a burning coin takes its fire');

// it can finish a pile, and it can save a stuck board
G = board([[2, 2, 2, 2, 2, 2, 2, 2, 2, 3], [1, 2]]); ok(G.useFriend(0, 1) && G.mergeable().includes(0), 'a swap fills a pile');
const full = i => [1, 3, 4, 5, 1, 3, 4, 5, 1, 1].map((v, k) => k === 9 ? 1 + (i + 2) % 5 : v);
const stuck = () => { const l = Array.from({ length: 9 }, (_, i) => full(i)); l[0] = [2, 2, 2, 2, 2, 2, 2, 2, 2, 3]; l[1] = [4, 5, 4, 5, 4, 5, 4, 5, 4, 2]; return board(l); };
G = stuck(); ok(!G.isOver(), 'Sly can still finish a pile'); G.S.fu = 3; ok(G.isOver(), 'no uses left: lost'); G.S.fu = 0; G.setKit(null); ok(G.isOver(), 'without Sly: lost');
G = stuck(); const was = JSON.stringify(G.S); G.isOver(); ok(JSON.stringify(G.S) === was, 'looking changed the board');

// real boards: every swap the rule allows moves two coins and nothing else, every other pair changes nothing
let swaps = 0, refused = 0, saved = 0, boards = 0;
for (let seed = 1; seed <= 12; seed++) for (let ch = 1; ch <= 14; ch++) {
  G = fresh(seed * 100 + ch, ch);
  for (let d = 0; d < 40 && !G.S.shop && !G.S.pick.length; d++) {
    boards++; const open = G.open(), w = `chapter ${ch}, seed ${seed}, deal ${d}`;
    for (const i of open) for (const j of open) {
      const S0 = G.S, a = JSON.stringify(S0.slots), why = G.slyNo(i, j); G.S = clone(S0); G.S.fu = 0; const did = G.useFriend(i, j);
      ok(did === !why && JSON.stringify(S0.slots) === a, w + ': allowed and refused disagree ' + why);
      if (did) { swaps++; ok(G.S.fu === 1 && G.S.slots.every((s, k) => s.length === S0.slots[k].length), w + ': piles changed size'); } else { refused++; ok(G.S.fu === 0 && JSON.stringify(G.S.slots) === a, w + ': refused, and changed'); }
      G.S = S0; }
    G.S.fu = 0; if (!G.isOver()) { G.S.fu = 3; if (G.isOver()) saved++; G.S.fu = 0; } else break;
    if (G.canDealNow() && G.canPay()) G.doDeal(); else { const m = legalMoves(G)[0]; if (!m) break; G.doMove(...m); }
    for (let q = 0; G.mergeable().length && q < 20; q++) G.doMerge();
  }
  if (G.S.ck) { G.S.fu = 2; G.campRetry(); ok(G.S.fu === 0, `chapter ${ch}: a retry starts full`); }
}
console.log(`${boards} boards: ${swaps} swaps, ${refused} refused, ${saved} times only Sly kept the game going`);
ok(saved > 0, 'no real board was ever saved'); console.log('Sly does what it says');
