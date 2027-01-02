#!/usr/bin/env node
// Coins come along after a boss (Jan 1 2027): they wait in S.kp while the room is empty for its prizes, and lie on the same trays in the next chapter.
// A chapter tried again opens with a fresh board.   node tools/sim/carry.js
const { loadRules } = require('./load.js'), A = require('assert');
let same = 0, free = 0, n = 0, fill = 0;
for (let s = 1; s <= 300; s++) for (const mode of ['campaign', 'casual']) {
  const G = loadRules({ seed: s }); G.C = { ...G.modeCfg(mode), cfgv: 3 }; G.shapeCfg(); const ch = s % 13; if (mode === 'casual') { if (!G.C.cas) continue; }
  G.campJump(ch, 3, 30, {}); if (G.S.shop) G.campGo();
  const o = G.open(), [lo, hi] = G.range(G.S.level); G.S.slots = G.S.slots.map((_, i) => o.includes(i) ? Array.from({ length: s % 5 ? i % 8 : 10 }, (_, k) => lo + (k * 7 + i + s) % (hi - lo + 1)) : []);
  const was = G.S.slots.map(x => x.slice()); G.S.mk = 99; G.levelUps([]);
  if (G.S.shop || G.S.dr) { A.equal(G.S.slots.flat().length, 0, 'the room is empty for the prizes'); A(G.S.kp.flat().length, 'the coins wait'); G.campGo(); }
  A.equal(G.S.kp, null); const lo2 = G.range(G.S.level)[0]; n++;
  for (const i of o) { const a = was[i].map(v => Math.max(v, lo2)), b = G.S.slots[i].map(G.V); if (a.length && b.join().includes(a.slice(0, 5).join())) same++; else if (a.length) free++; }
  A(G.S.slots.flat().every(x => G.V(x) >= lo2), 'nothing lower than what is dealt'); A(!G.isOver(), 'not stuck from the start'); fill += G.S.slots.flat().length / G.open().length;
  const k = G.S.ck; if (k) { G.campRetry(1); A.equal(G.S.kp, null); } }
console.log(`${n} bosses: ${same} piles came along, ${free} were left behind or changed; ${(fill / n).toFixed(1)} coins a block at the start. All good`);
