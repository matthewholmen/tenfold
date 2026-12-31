#!/usr/bin/env node
// The Coin pouch and the Good luck charm. node tools/sim/charms.js
const { loadRules } = require('./load.js'), ok = (c, m) => { console.log((c ? 'ok   ' : 'WRONG ') + m); if (!c) process.exitCode = 1; };
const board = charm => { const G = loadRules({ seed: 5 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.campJump(4, 1, 30, {});
  const S = G.S; S.charms = [charm]; S.slots = S.slots.map(() => []); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.ench = S.ench.map(() => ''); return G; };
const count = S => S.slots.reduce((a, s) => a + s.length, 0);
{ const G = board('tray'); G.S.tray = [3, 3, 4]; const add = G.doDeal(), n = Object.values(add).reduce((a, b) => a + b, 0);
  ok(!G.S.tray.length && count(G.S) === n, 'Coin pouch: its coins land with the deal, and the deal counts them'); }
{ const G = board('tray'); G.S.slots = G.S.slots.map(() => Array(10).fill(0).map((_, j) => 1 + (j % 2))); G.S.tray = [3]; G.doDeal(); ok(G.S.tray.length === 1, 'with no room the coin stays in the pouch'); }
const fill = (G, empty) => { const o = G.open(); o.forEach((i, n) => { G.S.slots[i] = n < empty ? [] : [1 + (n % 3)]; }); return o; };
let good = true, spent = 0;
for (let q = 0; q < 50; q++) { const G = board('luck'), o = fill(G, 1), was = G.S.slots.map(s => s.slice()), add = G.doDeal();
  for (const i of o) if (was[i].length && add[i] && G.S.slots[i].some(x => x !== was[i][0])) good = false; if (G.S.gl) spent++; }
ok(good && spent === 50, 'Good luck charm: with 1 empty block, every pile lands on its own number, and it is spent');
{ const G = board('tray'), o = G.open(); G.S.tray = [3]; G.S.slots[o[0]] = [3]; ok(!G.pourCount(G.TR, o[0]) && G.pourCount(o[0], G.TR) === 1, 'coins go into the pouch and not back out by hand'); }
{ const G = board('tray'), o = G.open(); G.S.tray = [3]; G.S.slots[o[0]] = [1]; ok(G.pourCount(o[0], G.TR) === 1, 'the pouch takes any coins, matching or not'); }
{ const G = board('luck'); fill(G, 3); G.doDeal(); ok(!G.S.gl, 'with 3 empty blocks it waits'); }
