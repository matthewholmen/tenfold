#!/usr/bin/env node
// The Gate (Jan 1 2027): its block has to merge first, full piles elsewhere wait and then go off; on a stuck board it goes up by itself.
//   node tools/sim/gate.js
const { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), A = require('assert');
const camp = (ch, seed = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setPools(1); G.setLife(4); G.campJump(ch - 1, 1, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]); delete G.S.drs; if (G.S.shop) G.campGo(); return G; };
const n = (v, k) => Array(k).fill(v), key = () => ({ t: 'gate', b: 1, x: 1, a: 1, lv: 0, n: 1, d: 0, v: 0 });
const board = (at, slots) => { const G = camp(8); G.S.slots = G.S.slots.map((_, i) => (slots[i] || []).slice()); for (const k of ['hz', 'off']) G.S[k] = G.S[k].map(() => null); G.S.ench = G.S.ench.map(() => ''); G.S.ice = G.S.ice.map(() => 0); G.S.sh = 0; G.S.hz[at] = key(); return G; };
let G = board(8, { 0: n(3, 10), 8: n(4, 9), 1: [4] });
A.deepEqual(G.mergeable(), []); A(!G.isOver()); A(!G.heldBack(0), 'turning doesn’t help'); G.doMove(1, 8, 1); A.deepEqual(G.mergeable(), [8]);
G.doMerge(); A.equal(G.S.hz[8].n, 0, 'it has merged: up'); G.dealTick(); A.equal(G.S.hz[8].n, 0, 'a deal doesn’t shut it'); A.deepEqual(G.mergeable(), [0]); G.doMerge(); A.deepEqual(G.S.slots[0], [4, 4]);
// merged while it was off: it comes back open
for (const r of [0, 1]) { G = board(8, { 8: n(4, 10), 1: [4] }); G.S.off[8] = { n: r ? 0 : 2, ...(r ? { r: 1 } : {}), h: G.S.hz[8], ice: 0 }; G.S.hz[8] = null; G.doMerge([8]); A(!(G.S.off[8]?.h || G.S.hz[8]).n, 'shut after its merge'); }
// stuck: every block full, nothing to move
G = board(8, Object.fromEntries([...Array(9).keys()].map(i => [i, [3, 4, 5, 6, 3, 4, 5, 6, 3, 4 + i % 2]]))); G.S.slots[0] = n(3, 10); G.S.items = Object.fromEntries(Object.keys(G.S.items).map(k => [k, 0]));
G.S.hz[8] = key(); G.unspike(); A(!G.S.hz[8].n && G.mergeable().length === 1, 'a stuck board lets the full pile go');
// in the pool it turns up from chapter 6, one at a time
let seen = 0; for (let s = 1; s <= 200; s++) for (const ch of [3, 6, 9]) { const G = camp(ch, s); G.S.hz.forEach(h => { if (h?.t === 'gate') { seen++; A(ch >= 6); A(h.n); } }); A(G.S.hz.filter(h => h?.t === 'gate').length < 2, 'one at a time'); A(!G.isOver()); }
A(seen > 10); 
// a day's try, the Keystone, in a dev save: a Gate
G = camp(8); G.S.hz[2] = { t: 'first', b: 0, lv: 0, n: 0, d: 0, v: 0 }; const st = G.norm(JSON.parse(JSON.stringify(G.S))) || G.S; A(!st.hz.some(h => h?.t === 'first') && st.hz[2].n === 1, 'an old save');
// the Checkpoint: one Gate, down, never in the middle, another block with every deal
for (let s = 1; s <= 40; s++) { const G = loadRules({ seed: s }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setLife(4); G.CHAPS[7].b = 'toll'; G.campJump(7, 3, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]); let was = -1;
  for (let d = 0; d < 3; d++) { G.S.slots = G.S.slots.map((_, i) => [6 + i % 4]); G.doDeal(); const l = G.open().filter(i => G.S.hz[i]?.t === 'gate'); A.equal(l.length, 1); A(l[0] !== 4 && l[0] !== was && G.barred(l[0]), `deal ${d}: ${l} after ${was}`); was = l[0]; } }
console.log(`the Gate does what it says (${seen} turned up)`);
