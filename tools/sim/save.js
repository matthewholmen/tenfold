#!/usr/bin/env node
// Makes campaign saves to look at in the browser: any chapter (1–24) and level (1–4), as if every boss before it was beaten.
//   node tools/sim/save.js 5:4 8:3 --deals 2 > saves.json      an object {"5:4": "<the save>", …}: put one in localStorage 'coinsort.v3'
const { loadRules } = require('./load.js'), i = process.argv.indexOf('--deals'), deals = i < 0 ? 1 : +process.argv[i + 1], out = {};
for (const a of process.argv.slice(2)) { const m = /^(\d+):(\d)$/.exec(a); if (!m) continue;
  const G = loadRules({ seed: +m[1] * 10 + +m[2] }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); if (!process.env.OLDPIECES) G.setNew(1); G.campJump(m[1] - 1, m[2] - 1, 30, { hammer: 1, up: 1, sort: 1, off: 1, swap: 1 });
  G.S.tp = 1; for (let d = 0; d < deals && G.canDealNow(); d++) { G.doDeal(); let q = 0; while (G.mergeable().length && q++ < 9) G.doMerge(); }
  out[a] = JSON.stringify(G.S); }
console.log(JSON.stringify(out));
