#!/usr/bin/env node
// Special trays from the campaign's shop: two kinds you've been taught, placed on a plain tray, there until the boss is beaten, given back by a retry.   node tools/sim/shoptrays.js
const { loadRules } = require('./load.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
let n = 0, held = 0;
for (let seed = 1; seed <= 12; seed++) for (let ch = 2; ch <= 15; ch++) {
  const G = loadRules({ seed: seed * 100 + ch }), w = `chapter ${ch}, seed ${seed}`; G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.campJump(ch - 1, 0, 60, {});
  const tr = G.S.shop.offers.filter(G.trayKey); ok(tr.length === 2 && tr[0] !== tr[1], w + ': two different trays'); ok(tr.every(k => G.CENCH[G.trayKey(k)] <= ch), w + ': a kind not met yet');
  ok(G.S.shop.offers.length <= 6, w + ': too many offers');
  const c0 = G.S.cash; for (const k of tr) ok(G.doBuy(G.S.shop.offers.indexOf(k)), w + ': buying'); ok(G.S.tb.length === 2 && G.S.cash === c0 - tr.reduce((a, k) => a + G.cost(k), 0), w + ': price');
  G.campGo(); G.S.tp = 1; const keep = seed % 3 === 0, [a, b] = G.S.tb, l = G.open().filter(G.canPlace); ok(l.length >= 2, w + ': two plain trays');
  const i = l[0], j = l[1], hz = JSON.stringify(G.S.hz); ok(G.doPlace(a, i), w + ': placing'); ok(!G.doPlace(b, i), w + ': placed on a special tray'); if (!keep) ok(G.doPlace(b, j), w + ': placing the second');
  ok(JSON.stringify(G.S.hz) === hz, w + ': an obstacle changed'); const lv = G.chIdx(G.S.level);
  for (let d = 0, last = 0; d < 400 && G.chIdx(G.S.level) === lv; d++) { // win every level; the trays must stay
    ok(G.clocked() ? [a, ...(keep ? [] : [b])].every(k => G.S.ench.includes(k)) : G.S.ench[i] === a && (keep || G.S.ench[j] === b), // the Clock Tower moves what lay on a corner, but you keep it
      w + `: gone on level ${G.lvIn(G.S.level) + 1}`);
    G.S.over = false; G.S.cash = 99; G.S.ice = G.S.ice.map(() => 0); G.S.hz = G.S.hz.map(() => null); G.S.slots = G.S.slots.map(() => []); if (d % 3 === 0 && last < 60) { G.doDeal(); last++; while (G.mergeable().length && G.chIdx(G.S.level) === lv) G.doMerge(); if (G.chIdx(G.S.level) !== lv) break; }
    G.S.slots = G.S.slots.map(() => []); G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); G.S.slots[l.at(-1)] = Array(G.CAP).fill(G.goalV() - 1); G.doMerge(); }
  ok(G.chIdx(G.S.level) === lv + 1, w + ': the chapter never ended');
  ok(G.S.ench.filter(Boolean).length <= Math.min(6, G.open().length - 2), w + ': a bought tray stayed after the boss'); ok(G.S.tb.length === (keep ? 1 : 0), w + ': the one in hand'); if (keep) held++; n++;
  const S = G.S; G.campRetry(); ok(G.S.shop && G.S.tb.length === (keep ? 1 : 0), w + ': retry'); // back in the shop as it was
  const e = JSON.stringify(G.S.ench), k = G.S.shop.offers.findIndex(G.trayKey); G.S.cash = 60; G.doBuy(k); G.campGo(); G.doPlace(G.S.tb.at(-1), G.open().filter(G.canPlace)[0]); ok(JSON.stringify(G.S.ench) !== e, w + ': second placing');
  G.campRetry(); ok(JSON.stringify(G.S.ench) === e && G.S.tb.length === (keep ? 1 : 0) && G.S.shop, w + ': a retry takes the tray back'); }
console.log(`${n} chapters: bought, placed, kept to the boss, then gone (${held} with one still in hand)`);
