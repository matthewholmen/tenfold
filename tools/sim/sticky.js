#!/usr/bin/env node
// The rules of Sticky (stuck coins come loose after as many merges as ice, adding one sticks the pile again) and of coins past the goal (they leave the
// board and pay gold).   node tools/sim/sticky.js
// The milder rules for Sticky that were compared first are in this file's first version (Dec 29 2026); the numbers are in notes/history.md.
const { loadRules } = require('./load.js'), A = require('assert');
const camp = (ch = 8, lv = 1, seed = 1) => { const G = loadRules({ seed }); G.setLife(4); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, lv - 1, 60, {});
  while (G.S.pick.length) G.openGroove(G.locked()[0]); G.S.shop = null; G.S.slots = G.S.slots.map(() => []); G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); G.S.ench = G.S.ench.map(() => ''); return G; };
const lo = G => G.range(G.S.level)[0]; let merge = (G, at = 8, v = lo(G)) => { G.S.slots[at] = Array(10).fill(v); G.doMerge(); G.S.slots[at] = []; };
let G, a;
// lands on a pile: stuck, three merges anywhere loosen it, the tray stays Sticky
G = camp(); a = lo(G); G.S.slots = G.S.slots.map(() => [a, a + 1]); G.dropObs('sticky'); const I = G.S.hz.findIndex(Boolean), [J, K, M] = [0, 1, 2, 3, 5, 6, 7].filter(i => i !== I), h = () => G.S.hz[I], at8 = I === 8 ? 4 : 8;
G.S.slots = G.S.slots.map((s, i) => i === I ? s : []); { const m = merge; merge = (g, at = at8, v) => m(g, at, v); }
A(h().n, 'stuck at once'); A.equal(G.pourCount(I, J), 0); A(!G.dealable(I));
merge(G); merge(G); A(h().n && h().w === 1); G.doDeal(); A(h().n, 'a deal changes nothing'); G.S.slots = G.S.slots.map((s, i) => i === I ? s : []); merge(G); A(h() && !h().n, 'loose, and still Sticky'); A.equal(G.pourCount(I, J), 1); A(G.dealable(I));
// taking coins out is fine; adding one sticks the whole pile for three merges more
G.doMove(I, J); A(!h().n); G.doMove(J, I); A(h().n && h().w === 3, 'stuck again'); A.equal(G.pourCount(I, K), 0);
merge(G); G.S.slots[M] = [G.S.slots[I].at(-1)]; G.doMove(M, I); A.equal(h().w, 3, 'adding starts it over');
// a merge on the tray itself counts too, and what it makes is stuck
G.S.slots[I] = Array(10).fill(a); G.doMerge(); A(h().n && h().w === 2 && G.S.slots[I].length === 2);
// a save from before has no w
delete h().w; merge(G); A.equal(h().w, 2);
// past the goal: two extra coins leave and are saved, this goal doesn't count them, the goal's own coins stay
G = camp(8, 2); const V = G.goalV(); let c = G.S.cash, mk = G.S.mk; G.S.slots[4] = Array(10).fill(V); G.doMerge(); A.equal(G.S.slots[4].length, 0); A.equal(G.S.cash, c); A.equal(G.S.sx, 2); A.equal(G.S.mk, mk);
c = G.S.cash; G.S.slots[4] = Array(10).fill(V - 1); G.doMerge(); A.equal(G.S.slots[4].length, 2); A.equal(G.S.mk, mk + 2); A.equal(G.S.cash, c);
G = camp(8, 2); G.S.hz[4] = { t: 'sticky', b: 1, lv: 0, n: 1, w: 3, d: 0 }; G.S.slots[4] = Array(10).fill(G.goalV()); G.doMerge(); A(!G.S.hz[4].n, 'an emptied tray lets go');
G = camp(8, 2); for (const t of ['tscat', 'tpenny']) { G.S.hz[4] = { t, b: 1, lv: 0, n: 0, d: 0 }; G.S.slots = G.S.slots.map(() => []); G.S.slots[4] = Array(10).fill(G.goalV()); G.doMerge(); A.equal(G.S.slots.flat().length, 0, t); }
// saved coins count for the next level, but never do it alone
G = camp(8, 2); G.S.sx = 9; G.S.mk = 99; G.levelUps([]); A.equal(G.S.mk, G.goalN() - 2); A.equal(G.S.sx, 9 - G.S.mk);
G = camp(8, 3); G.S.level = 31; G.S.sx = 2; G.S.mk = 99; G.levelUps([]); A.equal(G.S.level, 32); A.equal(G.S.mk, 0); A.equal(G.S.sx, 2); // not for a boss
console.log('Sticky and coins past the goal: all good');
