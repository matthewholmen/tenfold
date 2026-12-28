#!/usr/bin/env node
// Challenges, Endless, tray upgrades, charms in the bag, and the gems they pay, checked on the real rules.   node tools/sim/onelife.js
const { loadRules, seeded } = require('./load.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
const kit = (bag = [], tr = {}) => ({ fr: 'sly', uses: 1, bag, tr });
const load = (mode, k = null, seed = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg(mode), cfgv: 3 }; G.shapeCfg(); G.setKit(k); return G; };
const chal = (a, s, k, seed) => { const G = load('chal', k, seed); G.setPick({ a, s }); G.chalStart(); return G; };
const leave = G => { if (G.S.shop) G.campGo(); };

// ---- a Challenge: where it starts, one life
for (const [a, ch] of [[0, 0], [1, 5], [2, 10]]) {
  const G = chal(a, 1, kit());
  ok(G.chIdx(G.S.level) === ch && G.S.ch.a === a && G.S.ch.s === 1 && !G.S.ck && G.oneLife() && G.stepN() === 1, `act ${a + 1} starts at chapter ${ch + 1}: ${G.chIdx(G.S.level) + 1}`);
  ok(a ? G.S.cash > 0 : G.S.cash === 0, 'the stairs’ gold');
}
// each step keeps the ones before it
const boss = (G, k) => { G.S.level = k * G.CHL + G.CHL; return G; };
{
  const s = [1, 2, 3, 4, 5].map(n => boss(chal(0, n, kit()), 1));
  ok(s[1].bossLim(1) === s[0].bossLim(1) - 1, 'step 2: one deal less');
  ok(s[2].breakN() === s[1].breakN() + 2 && s[2].hzN() === s[1].hzN() + 2, 'step 3: 2 more merges');
  ok(s[3].stepN() === 4, 'step 4');
  const [a, b] = [s[3], s[4]].map(G => G.range(G.S.level));
  ok(b[0] === a[0] - 1 || a[0] === 1, `step 5: one more number at a boss: ${a} ${b}`);
  ok(s[0].CHSTEPS.length === 5, 'five steps');
}
// the act's last boss clears the step; one before it goes on
{
  const G = chal(0, 2, kit(['hammer']));
  const r = () => ({ pours: [], landed: [] });
  G.S.level = 3 * G.CHL + G.CHL; G.S.mk = 999; G.campUps(r()); ok(!G.S.won && !G.S.ck, 'the fourth boss is not the end');
  leave(G); G.takeGems(); G.S.level = 4 * G.CHL + G.CHL; G.S.mk = 999; G.campUps(r());
  ok(G.S.won === 1, 'the fifth boss clears act 1');
  const e = G.takeGems().at(-1); ok(e.m === 'c' && e.step.join() === '0,2', 'the step is reported');
  const g = { n: 0, first: {} }, n = G.gemPay(g, 'x', e); ok(n >= G.STEPGEM && g.steps['0:2'] && g.crun && !g.run, 'its own count, and the step bonus: ' + n);
  const n2 = G.gemPay(g, 'y', e); ok(n2 === n - G.STEPGEM - (g.first[e.b] ? G.GEMFIRST : 0) || n2 < n, 'the bonus is paid once');
}
// a loss leaves nothing to go back to
{ const G = chal(0, 1, kit()); ok(G.campRetry() === null, 'no second try'); }
{ const G = chal(0, 4, kit()); G.S.cash = 99; ok(!G.canRevive(), 'step 4: no Keep going'); }

// ---- Endless
{
  const G = load('endless', kit(['hammer'])); G.endlStart();
  ok(G.chIdx(G.S.level) === G.CHAPS.length && !G.S.ck && G.oneLife() && G.stepN() === 1, 'starts past the last chapter');
  const step = [], wide = [];
  for (let n = 0; n < 14; n++) { G.S.level = (G.CHAPS.length + n) * G.CHL + 1; step.push(G.stepN()); const r = G.chap(G.S.level).r; wide.push(r[1] - r[0] + 1); }
  ok(step.slice(0, 6).join() === '1,2,3,4,5,5', 'a rule harder every chapter: ' + step);
  ok(wide[0] === 5 && wide[6] === 6 && wide[12] === 7, 'numbers: ' + wide);
}
{ // the bag is full again every third chapter
  const G = load('endless', kit(['hammer'])); G.endlStart(); leave(G);
  const full = [];
  for (let n = 0; n < 6; n++) { G.S.items.hammer = 0; G.S.level = G.chIdx(G.S.level) * G.CHL + G.CHL; G.endChap([], true); full.push(G.S.items.hammer > 0 ? 1 : 0); leave(G); }
  ok(full.join() === '0,0,1,0,0,1', 'bag: ' + full);
}

// ---- tray upgrades
const board = (k, ench) => { const G = chal(0, 1, k, 3); const S = G.S; S.open = 9; S.pick = []; S.up = {}; S.ench = S.ench.map((_, i) => ench[i] || ''); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.off = S.off.map(() => null); S.fr = S.fr.map(() => 0); S.slots = S.slots.map(() => []); return G; };
{
  const G = board(kit(), ['forge', 'safe']);
  G.S.slots[0] = Array(9).fill(2); ok(!G.primed(0), 'nine coins don’t merge'); G.S.up = { forge: 1 }; ok(G.primed(0), 'an upgraded Forge merges with 9');
  ok(!G.warded(1), 'a plain Safe'); G.S.up = { safe: 1 }; ok(G.warded(1), 'an upgraded Safe takes no obstacle');
}
for (const [lv, pay] of [[0, 2], [1, 3], [2, 4]]) {
  const G = board(kit(), ['gold']); G.S.up = lv ? { gold: lv } : {}; G.S.slots[0] = Array(10).fill(1); G.S.cash = 0; G.doMerge([0]);
  ok(G.S.cash === pay, `Mint ${lv}: ${G.S.cash}`);
}
for (let seed = 1; seed <= 20; seed++) {
  const G = board(kit(), ['under']); G.S.up = { under: 1 }; G.S.slots[0] = [2];
  G.setRng(seeded(seed));
  G.addCoins(G.S); const l = G.S.slots[0]; if (l.length > 1) ok(G.V(l[0]) === 2, 'Underneath matches the bottom coin: ' + l);
}
{ // the shop offers only what you bought, and buying lifts every tray of the kind
  const G = chal(1, 1, kit([], { gold: 2 })); G.S.cash = 500; G.S.level = 6 * G.CHL + G.CHL; G.endChap([], true);
  ok(G.S.shop.offers.includes('lv_gold'), 'offered: ' + G.S.shop.offers);
  G.doBuy(G.S.shop.offers.indexOf('lv_gold')); ok(G.upOf('gold') === 1, 'bought');
  const H = chal(1, 1, kit()); H.S.level = 6 * H.CHL + H.CHL; H.endChap([], true); ok(!H.S.shop.offers.some(k => k.startsWith('lv_')), 'not offered without the gems');
  const o = G.newOwn(), g = { n: 200 }; ok(G.buyTray(o, g, 'gold') && G.buyTray(o, g, 'gold') && !G.buyTray(o, g, 'gold') && g.n === 80, 'two Mint levels, 40 and 80: ' + g.n);
}

// ---- charms in the bag
{
  const G = load('campaign'), o = G.newOwn(), g = { n: 200 }; o.slots = 5;
  ok(G.buyItem(o, g, 'piggy') && o.bag.join() === 'piggy' && g.n === 160, 'a charm costs 40');
  ok(G.buyItem(o, g, 'chain') && o.bag.join() === 'piggy', 'one charm a bag');
}
{
  const G = load('campaign', kit(['piggy', 'hammer'])); G.campJump(4, 0, 0, {}); leave(G);
  ok(G.hasC('piggy') && G.S.bc === 'piggy' && G.S.items.hammer >= 1 && !G.S.items.piggy, 'the charm comes along: ' + G.S.charms);
  G.setKit(kit(['chain'])); G.swapBag(); ok(!G.hasC('piggy') && G.hasC('chain'), 'packed something else: ' + G.S.charms);
  const n = G.S.cash; G.doSell('chain'); ok(G.hasC('chain') && G.S.cash === n, 'the bag’s charm can’t be sold');
}

// ---- the daily puzzle and boss of the day
{
  const G = load('campaign'), g = { n: 0, first: {} };
  ok(G.gemDay(g, 'dp', 7) === G.DAYPAY && G.gemDay(g, 'dp', 7) === 0 && G.gemDay(g, 'bd', 7) === G.DAYPAY && G.gemDay(g, 'dp', 8) === G.DAYPAY && g.n === 9, 'once a day each');
}
console.log('all checks passed');
