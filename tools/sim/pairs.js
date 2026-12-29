#!/usr/bin/env node
// The Seesaw and the Handcuffs, two trays that work together like the Lift. Seesaw: the end with fewer coins is out of reach, as many on both = both open.
// Handcuffs: a full pile only merges once the other tray is full too.   node tools/sim/pairs.js
const { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), A = require('assert');
const camp = (ch, seed = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, 0, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]); delete G.S.drs; if (G.S.shop) G.campGo(); return G; };
const clean = G => { G.S.slots = G.S.slots.map(() => []); for (const k of ['hz', 'off']) G.S[k] = G.S[k].map(() => null); G.S.ench = G.S.ench.map(() => ''); G.S.ice = G.S.ice.map(() => 0); G.S.sh = 0; };
const board = (t, slots, x = {}) => { const G = camp(8); clean(G); for (const [i, s] of Object.entries(slots)) G.S.slots[i] = s.slice(); G.S.hz[8] = { t, p: 7, b: 0, a: 1, lv: 6, n: 0, d: 0, v: 0, ...x }; return G; };
const n = (v, k) => Array(k).fill(v);
let G;
// ---- Seesaw: both ways round, whichever of the two has it in S.hz
G = board('seesaw', { 0: [1], 7: n(1, 2), 8: n(1, 3) }); A.equal(G.upBy(7), 1); A.equal(G.upBy(8), 0); A.equal(G.blocked(0, 7), 'seesaw'); A(!G.pourCount(7, 0) && !G.pourCount(0, 7) && !G.pourCount(8, 7)); A(G.pourCount(8, 0) === 3 && G.pourCount(0, 8) === 1);
G.doMove(8, 0, 3); A.equal(G.upBy(8), 2); A.equal(G.upBy(7), 0); A(!G.pourCount(0, 8) && G.pourCount(7, 0)); G.doMove(7, 0, 2); A(!G.linkShut(7) && !G.linkShut(8), 'both empty = both open'); A(G.pourCount(0, 7) && G.pourCount(0, 8));
// a full pile on the light end still merges, and then the other one is heavy
G = board('seesaw', { 7: n(1, 10), 8: n(1, 10) }); G.doMerge([8]); A(G.linkShut(8) === 'seesaw' && !G.linkShut(7)); A.deepEqual(G.mergeable(), [7]);
// ---- Handcuffs
G = board('cuffs', { 0: [2], 7: n(2, 9), 8: n(1, 10) }); A(G.cuffed(8)); A.deepEqual(G.mergeable(), []); A(!G.heldBack(8)); A(G.pourCount(8, 1) === 10, 'moving is free'); G.doMove(0, 7, 1); A.deepEqual(G.mergeable().sort(), [7, 8]); G.doMerge(); A.deepEqual([G.S.slots[7], G.S.slots[8]], [[3, 3], [2, 2]]); A.equal(G.S.hz[8].lv, 4);
// full of anything will do for the other one, and once that one has merged it isn't full
G = board('cuffs', { 7: [...n(1, 5), ...n(2, 5)], 8: n(1, 10) }); A.deepEqual(G.mergeable(), [8]); G.doMerge(); A.equal(G.S.slots[8].length, 2); A(G.cuffed(7));
// the Fuse can't get round it, and even wrong numbers may go in (it's not Even or Odd)
G = board('cuffs', { 0: [1], 8: n(1, 8) }); G.S.items.fuse = 1; A.equal(G.doItem('fuse', 8), null); A(G.pourCount(0, 7) && G.pourCount(0, 8));
// broken: what waited merges
G = board('cuffs', { 8: n(1, 10), 0: n(1, 10) }, { lv: 1 }); A.deepEqual(G.mergeable(), [0]); G.doMerge(); A(!G.S.hz[8]); A.deepEqual(G.mergeable(), [8]);
// ---- both: deals land on both trays, the Off switch and the Pickaxe work on either
for (const t of ['seesaw', 'cuffs']) {
  const hit = [0, 0]; for (let s = 1; s < 40; s++) { G = camp(8, s); clean(G); G.S.hz[8] = { t, p: 7, b: 1, lv: 0, n: 0, d: 0, v: 0 }; const a = G.doDeal(); if (a[7]) hit[0]++; if (a[8]) hit[1]++; } A(hit[0] > 5 && hit[1] > 5, 'no deal landed');
  for (const at of [7, 8]) { G = board(t, { 0: [1], 7: [1], 8: n(1, 10) }); G.S.items.off = 1; A(G.doItem('off', at)); A(G.S.off[8] && !G.S.off[7] && !G.linkShut(7) && !G.cuffed(8) && G.warded(7)); for (let d = 0; d < 3; d++) { G.S.slots = G.S.slots.map(() => []); G.doDeal(); } A.equal(G.S.hz[8]?.t, t);
    G = board(t, { 7: [1], 8: n(1, 10) }); G.S.items.axe = 1; A(G.doItem('axe', at)); A(!G.S.hz[8] && !G.linkShut(7) && G.mergeable().includes(8)); }
  const from = t === 'seesaw' ? 6 : 8; A(G.taught(from - 1).includes(t) && !G.taught(from - 2).includes(t));
  let seen = 0; for (let s = 1; s <= 120; s++) { G = camp(8 + s % 6, s); G.S.hz = G.S.hz.map(() => null); G.dropObs(t); const i = G.S.hz.findIndex(h => h?.t === t); if (i < 0) continue; seen++; const p = G.S.hz[i].p;
    A(G.liftMates(i).includes(p) && G.isOpen(p) && !G.S.hz[p] && !G.frozen(p)); for (const o of ['ice', 'sticky', 'narrow', 'lift', 'seesaw', 'cuffs']) if (o !== t) G.dropObs(o); A(!G.S.hz[p] && !G.frozen(p), 'something landed on the other tray');
    for (let d = 0; d < 6; d++) { for (const [f, q] of legalMoves(G)) A(!(f >= 0 && G.linkShut(f)) && !(q >= 0 && G.linkShut(q)), 'a move through a shut end'); for (const m of G.mergeable()) A(!G.cuffed(m)); if (G.mergeable().length) G.doMerge(); if (!G.canDealNow()) break; G.doDeal(); } }
  for (let s = 1; s <= 60; s++) { G = camp(8, s); G.S.hz = G.S.hz.map(() => null); G.S.ench = G.S.ench.map((e, i) => i % 2 ? '' : 'safe'); G.dropObs(t); const h = G.S.hz.find(h => h?.t === t); A(!h || h.p >= 0 && G.S.ench[h.p] !== 'safe', 'no partner beside a Safe'); }
  A(seen > 80, 'hardly ever placed: ' + seen);
  G = loadRules({ seed: 3 }); G.C = G.lvlCfg(G.fixLevel({ cols: 3, rows: 3, deal: { lo: 1, hi: 5, first: 0 }, trays: Array.from({ length: 9 }, (_, i) => i === 8 ? { h: { t, v: 1, k: 0 }, c: [1] } : {}) })); G.shapeCfg(); G.newState(); A.equal(G.S.hz[8].p, 7);
}
console.log('the Seesaw and the Handcuffs do what they say');
