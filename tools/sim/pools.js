#!/usr/bin/env node
// The rule of the pools: which bosses and obstacles a campaign draws, the doors, and what changes after a loss.
//   node tools/sim/pools.js [--runs 1500]
const { loadRules } = require('./load.js'), i = process.argv.indexOf('--runs'), RUNS = i < 0 ? 1500 : +process.argv[i + 1];
let bad = 0; const no = (t, x = '') => { if (bad++ < 12) console.log('WRONG', t, x); }, ok = (c, t, x) => c || no(t, x);
const seen = [{}, {}, {}], sets = new Set(); let back = 0, doors = 0;
const G = loadRules({ seed: 5 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setLife(4); G.setPools(1);
const place = () => { while (G.S.pick.length) G.openGroove(G.locked()[0]); }, act = k => G.CHAPS[k].a - 1;
for (let n = 0; n < RUNS; n++) { // the draw
  const pl = G.poolDraw(), bs = pl.map(x => x.b); sets.add(bs.join());
  ok(new Set(bs).size === 14, 'a boss twice', bs.join()); ok(G.BFIRST.includes(bs[0]), 'chapter 1', bs[0]);
  pl.forEach((x, k) => { seen[act(k)][x.b] = (seen[act(k)][x.b] || 0) + 1;
    if (act(k) < 1) ok(G.BPOOL[0].includes(x.b), 'act 1', x.b); if (act(k) === 2) ok(G.BPOOL[2].includes(x.b), 'act 3', x.b);
    ok(k ? x.o.length : !x.o.length, 'obstacles', k); for (const t of x.o) ok(G.OBFROM[t] <= k + 1 && act(G.OBFROM[t] - 1) === act(k), 'obstacle in the wrong act', k + t); });
  for (const e of [4, 9, 13]) for (let k = e; k >= 0 && act(k) === act(e); k--) ok(k === 0 || G.BRANK.indexOf(bs[k]) <= G.BRANK.indexOf(bs[e]), 'the last isn’t the hardest', bs.join());
}
for (let n = 0; n < RUNS / 25; n++) for (let k = 0; k < 14; k++) { // lose each chapter a few times, then go on
  if (k) G.campJump(k, 0, 30, {}); else G.campStart(1); place(); if (!k) { ok(G.S.pl, 'no draw'); }
  for (let q = 0; q < 4; q++) {
    if (G.S.drs) { const [a, b] = G.S.drs; doors++; ok(a.b !== b.b, 'the same boss twice at the doors', a.b);
      if (k > 0) for (const d of [a, b]) ok(d.b !== G.chap(k * 4 - 3).b, 'the boss you just beat', d.b);
      const d = G.S.drs[q % 2].b; G.takeDoor(q % 2); ok(G.bossOf(k * 4 + 4) === d, 'the door’s boss', d); }
    const b = G.bossOf(k * 4 + 4), o = G.chap(k * 4 + 1).o.join(), past = G.S.pl.slice(0, k).map(x => x.b);
    if (past.includes(b)) back++;
    if (G.S.shop) G.campGo(); const same = JSON.parse(G.S.ck), cash = same.cash;
    G.S.level = k * 4 + 4; G.S.over = false; G.campRetry(); ok(JSON.stringify(G.S.pl) === JSON.stringify(same.pl), 'Restart chapter changed the draw');
    G.S.over = true; if (G.S.shop) { if (G.S.drs) { const j = G.S.drs.findIndex(d => d.b === b); if (j >= 0) G.takeDoor(j); } G.campGo(); }
    G.S.level = k * 4 + 4; const lost = G.bossOf(G.S.level); G.campRetry(1);
    ok(!G.S.over && G.S.cash === cash, 'the checkpoint'); ok(G.S.drs ? !G.S.drs.some(d => d.b === lost) : G.bossOf(k * 4 + 4) !== lost, 'the boss you lost to is back', k + ' ' + lost);
    if (k && ![].concat(o).includes('trap')) ok(G.chap(k * 4 + 1).o.join() !== o, 'the same obstacle', k + ' ' + o);
    ok(JSON.stringify(JSON.parse(G.S.ck).pl) === JSON.stringify(G.S.pl), 'not in the checkpoint');
    for (const t of G.taught(k)) ok(G.OBFROM[t] <= k + 1, 'an obstacle too early', t); }
}
// a game from before the pools: what's behind stays, the rest is drawn
G.setPools(0); G.campJump(6, 0, 30, {}); place(); ok(!G.S.pl, 'pools while off'); const was = G.wayOf().slice(0, 6);
G.setPools(1); if (G.S.shop) G.campGo(); const b6 = G.bossOf(28); G.S.level = 28; G.endChap([], true);
ok(G.wayOf().slice(0, 7).join() === [...was, b6].join(), 'the past changed'); ok(G.S.pl[7] && !G.S.pl[6], 'the rest isn’t drawn'); ok(!G.wayOf().slice(7).some(b => was.includes(b)), 'an old boss again');
console.log(`${RUNS} draws, ${sets.size} different; ${doors} pairs of doors, a boss came back ${back} times`);
seen.forEach((s, a) => console.log(`act ${a + 1}: ` + Object.entries(s).sort((x, y) => y[1] - x[1]).map(([b, n]) => `${b} ${Math.round(100 * n / RUNS)}%`).join(', ')));
console.log(bad ? `${bad} WRONG` : 'the pools do what they say'); process.exit(bad ? 1 : 0);
