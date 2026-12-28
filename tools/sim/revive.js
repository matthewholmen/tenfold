#!/usr/bin/env node
// Revive: plays campaign chapters badly until the board is stuck, then checks the rule: offered only with enough gold and only if you can play on
// (a deal that lands and can be paid), the look-ahead changes nothing, the price doubles, a retry resets it.   node tools/sim/revive.js
const { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
let stuck = 0, sold = 0, no = 0;
for (let seed = 1; seed <= 15; seed++) for (let ch = 1; ch <= 14; ch++) for (const cost of [0, 1]) {
  const G = loadRules({ seed: seed * 100 + ch }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setMovesCost(cost); G.campJump(ch - 1, seed % 4 || 1, 0, {});
  if (G.S.shop) G.campGo(); G.S.tp = 1; const w = `chapter ${ch}, seed ${seed}`;
  for (let d = 0; d < 80 && !G.isOver(); d++) { if (G.S.shop || G.S.pick.length) break; if (G.canDealNow() && G.canPay()) G.doDeal(); else { const m = legalMoves(G)[0]; if (!m) break; const n = G.pourCount(...m.slice(0, 2)); if (!n) break; G.doMove(m[0], m[1], n); } let q = 0; while (G.mergeable().length && q++ < 20) G.doMerge(); }
  if (!G.isOver()) continue; stuck++;
  G.S.cash = 9; ok(!G.canRevive(), w + ': sold without the gold');
  G.S.cash = 60; const was = JSON.stringify(G.S), can = G.canRevive(); ok(JSON.stringify(G.S) === was, w + ': looking changed the board');
  if (!can) { no++; continue; } sold++;
  const l = G.doRevive(); ok(l.length === 3 && l.every(i => !G.S.slots[i].length), w + ': three trays empty'); ok(G.S.cash === 50 && G.revCost() === 20, w + ': price');
  ok(!G.isOver() && G.canDealNow() && G.canPay(), w + ': still stuck'); G.doDeal(); if (G.S.ck) { G.campRetry(); ok(G.S.rv === 0, w + ': a retry starts at the first price'); } }
ok(stuck > 100, 'too few stuck boards: ' + stuck); console.log(`${stuck} stuck boards: ${sold} revived, ${no} not offered (nothing could follow)`);
