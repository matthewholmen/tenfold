#!/usr/bin/env node
// How long obstacles last (HZLIFE, Dev tools → Obstacles last): by merges, by deals, for the level, until the boss.   node tools/sim/life.js
const { loadRules } = require('./load.js'), A = require('assert');
const camp = (life, ch = 8, lv = 1, seed = 1) => { const G = loadRules({ seed, patches: [['const OBSP=[.4,.4,.3,.4]', 'const OBSP=[-1,-1,-1,-1]']] }); G.setLife(life); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, lv - 1, 60, {});
  while (G.S.pick.length) G.openGroove(G.locked()[0]); G.S.slots = G.S.slots.map(() => []); G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); G.S.ench = G.S.ench.map(() => ''); return G; };
const kinds = G => G.S.hz.filter(Boolean).map(h => h.t).sort().join(), wipe = G => { G.S.slots = G.S.slots.map(() => []); };
const merge = G => { const i = G.open().find(i => !G.S.hz[i]); wipe(G); G.S.slots[i] = Array(10).fill(G.range(G.S.level)[0]); G.doMerge(); };
const next = G => { G.S.mk = 99; const l = G.S.level; merge(G); A.equal(G.S.level, l + 1); };
let G;
// merges: one at a time, six each; deals do nothing
G = camp(0); G.dropObs('wall'); G.dropObs('gate'); for (let q = 0; q < 6; q++) { wipe(G); G.doDeal(); } A.equal(kinds(G), 'gate,wall'); for (let q = 0; q < 6; q++) merge(G); A.equal(kinds(G), 'gate');
// deals: each its own clock, merges do nothing, nothing waits its turn, and the Crowbar counts double
G = camp(1); G.dropObs('wall'); wipe(G); G.doDeal(); G.dropObs('gate'); for (let q = 0; q < 8; q++) merge(G); A.equal(kinds(G), 'gate,wall'); A(!G.open().some(G.waits));
for (let q = 0; q < 3; q++) { wipe(G); G.doDeal(); } A.equal(kinds(G), 'gate'); wipe(G); G.doDeal(); A.equal(kinds(G), '');
G = camp(1); G.S.charms = ['frost']; G.dropObs('wall'); for (let q = 0; q < 2; q++) { wipe(G); G.doDeal(); } A.equal(kinds(G), '');
// the level: gone with it. Until the boss: into the next level, gone at the boss. A Dispenser goes by deals in both
G = camp(2); G.dropObs('wall'); G.dropObs('disp'); for (let q = 0; q < 4; q++) { wipe(G); G.doDeal(); merge(G); } A.equal(kinds(G), 'wall'); next(G); A.equal(kinds(G), '');
G = camp(3, 11, 2); G.dropObs('wall'); G.dropObs('disp'); for (let q = 0; q < 4; q++) { wipe(G); G.doDeal(); } A.equal(kinds(G), 'wall'); next(G); A(kinds(G).includes('wall')); A(G.S.hz.filter(h => h && h.t === 'wall').every(h => h.x)); next(G); A(!G.S.hz.some(h => h?.x));
// ice always goes by merges
G = camp(3); G.S.ice[5] = 3; for (let q = 0; q < 4; q++) { wipe(G); G.doDeal(); } A.equal(G.S.ice[5], 3); for (let q = 0; q < 3; q++) merge(G); A.equal(G.S.ice[5], 0);
// a layout per level: there from the start, still there at the end, the next level has another one, coins stay, nothing drops in, never stuck, five trays free
let seen = 0, pairs = 0, same = 0, none = 0, full = 0, own = 0;
for (let s = 1; s <= 240; s++) {
  const ch = 2 + s % 13; G = loadRules({ seed: s }); G.setLife(4); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, 1, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]);
  const trays = () => G.open().filter(i => G.S.hz[i] || G.frozen(i) || G.S.hz.some(h => h && h.p === i)), a = G.S.hz.filter(Boolean).map(h => h.t);
  A(!G.isOver(), 'stuck at the start'); A(G.open().length - trays().length >= 4, 'too full'); if (!trays().length) none++; seen++; if (new Set(a).size < a.length) pairs++;
  for (let q = 0; q < 5 && G.canDealNow(); q++) { const n = JSON.stringify(G.S.hz.map(h => h && h.t)), f = G.S.ice.filter(Boolean).length; G.doDeal(); A(G.S.ice.filter(Boolean).length <= f); JSON.parse(n).forEach((t, i) => A(!G.S.hz[i] || G.S.hz[i].t === t, 'something dropped in')); A(JSON.parse(n).every((t, i) => !t || t === 'disp' || G.S.hz[i]), 'something went'); }
  const i = G.open().find(i => !G.S.hz[i] && !G.frozen(i)); G.S.slots[i] = Array(10).fill(G.range(G.S.level)[0]); const c1 = G.S.slots.map((x, q) => G.mergeable().includes(q) ? 0 : x.length); G.S.mk = 99; const was = G.S.hz.filter(h => h?.x).map(h => h.t).join(); G.doMerge(); A.equal(G.lvIn(G.S.level), 2); c1.forEach((n, q) => A(G.S.slots[q].length >= n, 'coins went'));
  A(G.S.ice.filter(Boolean).length <= 1, 'ice came along');
  const b = G.S.hz.filter(h => h?.x).map(h => h.t).join(); if (b && b === was) same++; if (G.isOver()) { full++; A(!G.S.hz.some(h => h?.x), 'the layout got it stuck'); const h = G.S.hz, i = G.S.ice; G.S.hz = h.map(() => null); G.S.ice = i.map(() => 0); if (!G.isOver()) own++; G.S.hz = h; G.S.ice = i; } // the test never tidies, so a board can be full by itself
  G.S.slots = G.S.slots.map(() => []); const j = G.open().find(i => !G.S.hz[i] && !G.frozen(i)); G.S.slots[j] = Array(10).fill(G.range(G.S.level)[0]); G.S.mk = 99; G.doMerge(); A.equal(G.lvIn(G.S.level), 3); A(!G.S.hz.some(h => h?.x), 'a layout in the boss room');
}
console.log(`${seen} levels with a layout: ${pairs} with a pair, ${none} without any, ${same} the same as the level before, ${full} boards stuck without one (${own} by the chapter’s own obstacle)`);
console.log('obstacles last as long as they should');
