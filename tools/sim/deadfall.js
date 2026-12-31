#!/usr/bin/env node
// The Maw, the Pedestal and the Deadfall: checks their rules on small boards, then plays many random moves with them.   node tools/sim/deadfall.js
const A = require('assert').strict, { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), rep = (v, n) => Array(n).fill(v);
const lvl = (o, x = {}, seed = 3) => { const G = loadRules({ seed }); G.C = G.lvlCfg(G.fixLevel({ cols: 3, rows: 3, mv: { o: 1 }, deal: { lo: 1, hi: 5, first: 0 }, trays: Array.from({ length: 9 }, (_, i) => o[i] || {}), ...x })); G.shapeCfg(); G.newState(); return G; };
const dead = { t: 'dead', k: 0 }; let G, m;
// Pedestal: nine merge, and no tenth coin fits
G = lvl({ 0: { e: 'ped' }, 1: {}, 4: {} }); G.S.slots[0] = rep(3, 8); G.S.slots[1] = rep(3, 4); A.equal(G.capOf(0), 9); A(!G.mergeable().length); A.equal(G.pourCount(1, 0), 1);
G.doMove(1, 0, 1); A.deepEqual(G.mergeable(), [0]); G.doMerge(); A.deepEqual(G.S.slots[0], [4, 4]); A.equal(G.S.slots[1].length, 3); G.S.slots[4] = rep(3, 9); A(!G.mergeable().includes(4), 'a plain tray still needs ten');
// Maw: the bottom coin, after the deal has landed; not a pile about to merge, not under ice
for (let s = 1; s < 80; s++) { G = lvl({ 0: { e: 'maw' }, 1: { e: 'maw' }, 2: { e: 'maw' }, 3: { e: 'maw' } }, {}, s); G.S.slots[0] = [5, 2, 3]; G.S.slots[1] = rep(4, 10); G.S.slots[2] = [1, 2]; G.S.ice[2] = 3; G.S.slots[3] = []; G.S.ench[4] = 'safe'; G.S.slots[4] = [1, 2];
  G.doDeal(); A.deepEqual(G.S.slots[0].slice(0, 2), [2, 3]); A.deepEqual(G.eaten[0].slice(0, 3), [5, 2, 3]); A.equal(G.S.slots[1].length, 10); A.equal(G.S.slots[2][0], 1); A.equal(G.S.slots[4].length, 2); if (G.eaten[3]) A.equal(G.S.slots[3].length, G.eaten[3].length - 1); }
// Deadfall: only the last coins set it off; the boulder lands next door, fills the tray with the two lowest numbers, and never makes a pile that merges
for (let s = 1; s < 200; s++) { const e = ['', 'gold', 'safe', 'forge', 'under', 'magnet', 'maw', 'ped'][s % 8]; G = lvl({ 0: { h: dead, e }, 1: {}, 3: { e: s % 3 ? '' : 'ped' } }, {}, s);
  G.S.slots[0] = [2, 4, 4]; G.S.slots[1] = rep(1, s % 10); G.S.slots[3] = rep(2, s % 9); G.S.slots[8] = [4]; m = G.doMove(0, 8, 2); A(!m.fall); A.equal(G.S.hz[0].t, 'dead');
  const was = G.S.slots.map(x => x.length); m = G.doMove(0, 7, 1); A(m.fall && [1, 3].includes(m.fall.to)); const j = m.fall.to, add = G.S.slots[j].slice(was[j]); A.equal(G.roomOf(j), 0); A.equal(add.length, m.fall.n);
  A(add.every(v => v === 1 || v === 2)); A(add.length < 2 || new Set(add).size === 2); A(!G.mergeable().includes(j)); for (let k = 2; k < add.length; k++) A(!(add[k] === add[k - 1] && add[k] === add[k - 2]), 'three alike');
  A(G.isUsed(G.S.hz[0]) && G.S.ench[0] === e); G.S.slots[0] = [3]; A(!G.doMove(0, 6, 1).fall, 'it goes off once'); }
// nowhere to roll to: it goes on waiting. Nor does it bury a pile that's about to merge, or an iced tray
G = lvl({ 0: { h: dead } }); G.S.slots[0] = [3]; G.S.slots[1] = rep(3, 9); G.S.slots[3] = [1]; G.S.ice[3] = 2; m = G.doMove(0, 1, 1); A(!m.fall); A.equal(G.S.hz[0].t, 'dead'); A.deepEqual(G.mergeable(), [1]);
// an item empties it: nothing happens
G = lvl({ 0: { h: dead } }); G.S.slots[0] = [3, 3]; G.S.items.hammer = 1; G.doItem('hammer', 0); A(!G.S.slots[0].length); A.equal(G.S.hz[0].t, 'dead');
// the campaign: it turns up from chapter 7, on a tray with coins, and a level takes a used one along
let seen = 0, off = 0; for (let s = 1; s <= 160; s++) { const C = loadRules({ seed: s }); C.C = { ...C.modeCfg('campaign'), cfgv: 3 }; C.shapeCfg(); C.setNew(1); C.setLife(4); C.campJump(6 + s % 6, 0, 0, {}); if (C.S.shop) C.campGo();
  for (let n = 0; n < 2; n++) { C.S.mk = 99; C.levelUps([]); if (C.lvIn(C.S.level) === 3) break; const i = C.S.hz.findIndex(h => h?.t === 'dead'); if (i < 0) continue; seen++; A(!C.S.hz.some(h => C.isTrap(h)));
    if (C.S.slots[i].length) { const t = C.open().find(t => { const k = C.pourCount(i, t); return k && k === C.S.slots[i].length; }); if (t != null && C.doMove(i, t, C.S.slots[i].length).fall) { off++; const l = C.S.level; C.S.mk = 99; C.levelUps([]); A(C.S.level > l); A(!C.isUsed(C.S.hz[i]), 'a used one stays behind'); } } } }
A(seen > 8, 'too few Deadfalls: ' + seen);
// random play with all three on the board: nothing crashes, no tray holds too much
let falls = 0, eats = 0; for (let s = 1; s <= 150; s++) { G = lvl({ 0: { h: dead }, 2: { e: 'maw' }, 4: { e: 'ped', h: s % 2 ? dead : null }, 8: { e: 'maw', h: dead } }, { deal: { lo: 1, hi: 3, first: 2 } }, s); let x = s * 7919; const R = n => (x = x * 48271 % 2147483647) % n;
  for (let n = 0; n < 120 && !G.isOver(); n++) { while (G.mergeable().length) G.doMerge(); const l = legalMoves(G); if (l.length && R(3)) { const d = l.filter(([f, , k]) => G.S.hz[f]?.t === 'dead'), [f, t] = d.length ? d[R(d.length)] : l[R(l.length)]; if (G.doMove(f, t, G.pourCount(f, t)).fall) falls++; } else if (G.canDealNow()) { G.doDeal(); eats += Object.keys(G.eaten).length; } else if (!l.length) break;
    for (const i of G.open()) A(G.S.slots[i].length <= 10 && G.S.slots[i].every(Boolean)); } }
A(falls > 12 && eats > 200, `${falls} boulders, ${eats} coins`); console.log(`the Maw, the Pedestal and the Deadfall do what they say (${seen} in the campaign, ${off} set off there; random play: ${falls} boulders, ${eats} coins eaten)`);
