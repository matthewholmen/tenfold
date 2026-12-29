#!/usr/bin/env node
// The Lift, out of the campaign since Dec 29 2026 (the Seesaw took its place), but saves and levels from before still have it. Shut until the tray it's chained to holds 6 coins, deals land on it all the same, both free once it breaks, and in the campaign it lies
// on two neighbouring trays on one side of the board, with nothing else on its plate.   node tools/sim/lift.js
const { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), A = require('assert');
const camp = (ch, seed = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, 0, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]); delete G.S.drs; if (G.S.shop) G.campGo(); return G; };
const clean = G => { G.S.slots = G.S.slots.map(() => []); for (const k of ['hz', 'off']) G.S[k] = G.S[k].map(() => null); G.S.ench = G.S.ench.map(() => ''); G.S.ice = G.S.ice.map(() => 0); };
const board = (slots, x = {}) => { const G = camp(8); clean(G); slots.forEach((s, i) => { G.S.slots[i] = s.slice(); }); G.S.hz[8] = { t: 'lift', p: 7, b: 0, a: 1, lv: 6, n: 0, d: 0, v: 0, ...x }; return G; };
// the places it can be: every edge tray has two, the middle none, and never the middle as a plate
let G = camp(8); A.deepEqual(G.S.slots.map((_, i) => G.liftMates(i).length), [2, 2, 2, 2, 0, 2, 2, 2, 2]); for (let i = 0; i < 9; i++) A(!G.liftMates(i).includes(4));
// shut below six, open from six on, shut again when the coins go
G = board([[1], [], [], [], [], [], [1], [1, 1, 1, 1, 1], [1, 1]]); A.equal(G.LIFTN, 6); A.equal(G.liftNeeds(8), 1); A(!G.pourCount(8, 1) && !G.pourCount(0, 8)); A.equal(G.blocked(0, 8), 'lift'); A(G.pourCount(7, 1) && G.pourCount(0, 7), 'the plate is an ordinary tray');
G.doMove(0, 7, 1); A.equal(G.liftNeeds(8), 0); A(G.pourCount(8, 1) === 2 && G.pourCount(6, 8) === 1); G.doMove(7, 1, 6); A(G.liftNeeds(8) === 6 && !G.pourCount(8, 1));
// a merge on the plate leaves two coins, so it shuts
G = board([[], [], [], [], [], [], [], Array(10).fill(1), []]); A.equal(G.liftNeeds(8), 0); G.doMerge(); A.equal(G.S.slots[7].length, 2); A.equal(G.liftNeeds(8), 4);
// a full pile on a shut lift still merges, and six merges break it
G = board([[], [], [], [], [], [], [], [], Array(10).fill(1)]); A.deepEqual(G.mergeable(), [8]); G.doMerge(); A.equal(G.S.hz[8].lv, 5); G.S.hz[8].lv = 1; G.S.slots[0] = Array(10).fill(1); G.doMerge(); A(!G.S.hz[8]); A.equal(G.liftOver(7), -1); A(!G.warded(7));
// deals land on it while it's shut
let hit = 0; for (let s = 1; s < 40; s++) { G = camp(8, s); clean(G); G.S.hz[8] = { t: 'lift', p: 7, b: 1, lv: 0, n: 0, d: 0, v: 0 }; if (G.doDeal()[8]) hit++; } A(hit > 5, 'no deal landed on it');
// the Off switch and the Pickaxe, on the lift or on its plate
for (const at of [7, 8]) { G = board([[], [], [], [], [], [], [], [2], [1]]); G.S.items.off = 1; A(G.doItem('off', at)); A(!G.liftNeeds(8) && G.S.off[8] && !G.S.off[7]); A(G.warded(7), 'its plate stays free while it is off'); for (let d = 0; d < 3; d++) { G.S.slots = G.S.slots.map(() => []); G.doDeal(); } A.equal(G.S.hz[8]?.t, 'lift');
  G = board([[], [], [], [], [], [], [], [2], [1]]); G.S.items.axe = 1; A(G.doItem('axe', at)); A(!G.S.hz[8] && G.pourCount(8, 0)); }
// it never turns up by itself any more
for (let k = 0; k < 14; k++) A(!G.taught(k).includes('lift')); A(!G.OBFROM.lift);
let seen = 0; for (let s = 1; s <= 150; s++) { G = camp(5 + s % 8, s); G.S.hz = G.S.hz.map(() => null); G.dropObs('lift'); const i = G.S.hz.findIndex(h => h?.t === 'lift'); if (i < 0) continue; seen++; const p = G.S.hz[i].p;
  A(G.liftMates(i).includes(p) && G.isOpen(p) && !G.S.hz[p] && !G.frozen(p) && !['safe', 'keep'].includes(G.S.ench[p]));
  for (let q = 0; q < 6; q++) G.dropObs(['ice', 'sticky', 'narrow', 'gate', 'even', 'mirror'][q]); A(!G.S.hz[p] && !G.frozen(p), 'something landed on the plate');
  for (let d = 0; d < 5; d++) { for (const [f, t] of legalMoves(G)) A(!(f >= 0 && G.liftNeeds(f)) && !(t >= 0 && G.liftNeeds(t)), 'a move through a shut lift'); if (!G.canDealNow()) break; G.doDeal(); } }
A(seen > 100, 'hardly ever placed: ' + seen);
// a builder level
G = loadRules({ seed: 3 }); G.C = G.lvlCfg(G.fixLevel({ cols: 3, rows: 3, deal: { lo: 1, hi: 5, first: 0 }, trays: Array.from({ length: 9 }, (_, i) => i === 8 ? { h: { t: 'lift', v: 1, k: 0 }, c: [1] } : {}) })); G.shapeCfg(); G.newState(); A.equal(G.S.hz[8].p, 7); A.equal(G.liftNeeds(8), 6);
console.log(`the Lift does what it says (${seen} campaign boards)`);
