#!/usr/bin/env node
// The rules of the wall glyphs: what works in which view. node tools/sim/glyphs.js
const { loadRules } = require('./load.js'), ok = (c, m) => { console.log((c ? 'ok   ' : 'WRONG ') + m); if (!c) process.exitCode = 1; };
const board = (ch, fill, mode = 2) => { const G = loadRules({ seed: 3 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setGlyphs(mode); G.campJump(ch, 1, 30, {});
  const S = G.S; S.slots = S.slots.map(() => []); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.ench = S.ench.map(() => ''); fill(S, G.open()); return G; };
const view = (G, ...g) => { for (let v = 0; v < 4; v++) { G.setView(v); if (g.every(G.sees)) return v; } return -1; };
const ten = v => Array(10).fill(v);
for (let ch = 0; ch < 6; ch++) { const G = board(ch, () => {}); let good = true;
  for (let v = 0; v < 4; v++) { G.setView(v); if (['gold', 'more', 'crack'].filter(G.sees).length !== 1 || ['even', 'odd'].filter(G.sees).length !== 1) good = false; }
  ok(good, `chapter ${ch + 1}: every view shows one bonus and one limit`); }
{ let a; const G = board(0, (S, o) => { a = o[0]; S.slots[a] = ten(2); });
  view(G, 'even'); ok(!G.mergeable().length && !G.isOver(), 'a full pile of 2s waits while you see No evens, and the game is not over');
  view(G, 'odd', 'more'); ok(G.mergeable().length === 1, 'after a turn it can merge'); G.doMerge(); ok(G.S.slots[a].length === 3, 'Extra glyph: three coins instead of two'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }), c = G.S.cash; view(G, 'odd', 'gold'); G.doMerge(); ok(G.S.cash === c + 2, 'Gold glyph: 2 gold more'); }
{ let a; const G = board(1, (S, o) => { S.slots[o[0]] = ten(2); a = o[1]; S.hz[a] = { t: 'narrow', lv: 6, n: 0, d: 0, b: 0, a: 1, v: 0 }; }); view(G, 'odd', 'crack'); G.doMerge(); ok(G.S.hz[a]?.lv === 4, 'Breaker glyph: one merge counts twice'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }, 0); ok(!G.glyphOn() && G.mergeable().length === 1, 'switched off, nothing changes'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }, 1); let n = 0; for (let v = 0; v < 4; v++) { G.setView(v); n += G.mergeable().length; } ok(n === 4, 'bonuses only: no view stops a merge'); }
