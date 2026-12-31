// node tools/sim/pieces.js: the rules of the pieces that came back on Dec 28 2026 (notes/pieces.md), checked on real campaign boards
const { loadRules } = require('./load.js'), A = require('assert'), rep = (v, n) => Array(n).fill(v);
const camp = (ch, seed = 1, on = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(on); G.campJump(ch - 1, 0, 60, {}); while (G.S.pick.length) G.openGroove(G.locked()[0]); delete G.S.drs; if (G.S.shop) G.campGo(); return G; };
const clean = G => { G.S.slots = G.S.slots.map(() => []); G.S.hz = G.S.hz.map(() => null); G.S.ench = G.S.ench.map(() => ''); G.S.ice = G.S.ice.map(() => 0); };
const next = G => { G.S.mk = 99; G.levelUps([]); };
// Short number: only the lowest number, 9 and then 8; an ordinary pile still needs 10
let G = camp(5), [lo, hi] = G.range(G.S.level); clean(G); A.equal(G.mz(lo), 10); G.S.sh = 1; G.S.slots[0] = rep(lo, 9); G.S.slots[1] = rep(lo + 1, 9);
A.deepEqual(G.mergeable(), [0]); G.doMerge(); A.deepEqual(G.S.slots[0], [lo + 1, lo + 1]); G.S.sh = 2; A.equal(G.mz(lo), 8); A.equal(G.mz(lo + 1), 10); A(!G.shopOk('short')); G.S.sh = 0; A(G.shopOk('short'));
// a Magnet still never makes the merge by itself
for (let s = 1; s < 60; s++) { G = camp(5, s); clean(G); G.S.sh = 2; [lo] = G.range(G.S.level); G.S.ench[0] = 'magnet'; G.S.slots[0] = rep(lo, 5); G.doDeal(); A(G.S.slots[0].length <= 7 && !G.ready(G.S.slots[0]), 'the Magnet merged by itself'); }
// Low only: everything but the highest number dealt
G = camp(7); clean(G); [lo, hi] = G.range(G.S.level); A.equal(G.lowCap(), hi - 1); G.S.hz[0] = { t: 'low', b: 0, lv: 6, n: 0, d: 0, v: G.lowCap() };
A(!G.keepOut(0, hi - 1) && G.keepOut(0, hi) && G.keepOut(0, hi + 1)); A(G.taught(2).includes('low') && !G.taught(1).includes('low'));
// Gambler: one free set of offers a shop, prices as usual
G = camp(5); G.S.shop = { offers: [], sold: [], rr: 2, bt: 1 }; G.S.charms = ['gambler']; A.equal(G.cost('hammer'), 4); A.equal(G.rerollCost(), 0); const c = G.S.cash; G.doReroll(); A.equal(G.S.cash, c); A.equal(G.rerollCost(), 0); G.doReroll(); A.equal(G.S.cash, c); A.equal(G.rerollCost(), 2); G.doReroll(); A.equal(G.S.cash, c - 2); A.equal(G.rerollCost(), 3);
// Lean deals: smaller piles, never none
const drop = l => { let n = 0; for (let s = 1; s < 40; s++) { const G = camp(5, s); clean(G); G.S.charms = l; G.doDeal(); n += G.S.slots.flat().length; } return n; }; const a = drop([]), b = drop(['lean']); A(b < a && b > a * .4, `lean ${a} ${b}`);
// Forecast tells the truth
G = camp(5); clean(G); G.S.items.forecast = 1; G.doItem('forecast'); const q = G.S.fq[0].slice(); G.doDeal(); for (const s of G.S.slots) for (const x of s) A(q.includes(G.V(x)) || !G.V(x));
// spikes on chapter 11's third level: two trays by turns; its boss is the Briar
let two = 0; for (let s = 1; s < 30; s++) { G = camp(11, s); A.equal(G.chap(41).b, 'thorn'); next(G); next(G); const l = G.S.hz.filter(h => h?.t === 'spikes' && h.b); if (l.length === 2) { two++; A.equal(l[0].n + l[1].n, 1); } next(G); A.equal(G.bossOf(G.S.level), 'thorn'); } A(two > 20);
// traps on chapter 14's: three, hidden, never named; all gone at the boss, used ones too
for (let s = 1; s < 60; s++) { G = camp(14, s); next(G); G.S.mk = 99; const m = G.levelUps([]), at = G.S.hz.map((h, i) => G.isTrap(h) ? i : -1).filter(i => i >= 0); A(at.length === 3, 'three traps'); A(at.every(i => !G.S.hz[i].s)); A(!JSON.stringify(m).match(/Obstacle: (Down|Short|Scat|Bad|Alarm|Flip|Glue|Trap|Leak|Mag)/)); A(!G.S.hz.some(h => h?.t === 'trap'));
  G.S.slots[at[0]] = rep(13, 10); if (G.mergeable().includes(at[0])) G.doMerge([at[0]]); while (G.lvIn(G.S.level) < 3) next(G); A(!G.S.hz.some(h => G.isTrap(h) || h?.t === 'used')); }
// switched off, nothing of it shows: the live game
G = camp(14, 1, 0); A.equal(G.chap(41).b, 'turnstile'); A.deepEqual(G.chap(53).o, []); A(!G.shopOk('short') && !G.shopOk('lean') && !G.shopOk('down') && !G.taught(9).includes('low'));
console.log('the pieces do what they say');
