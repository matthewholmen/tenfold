#!/usr/bin/env node
// Custom levels (the level builder): makes random levels with every setting in play, plays random legal moves on them, and checks
// that nothing breaks and the board stays sane. Also feeds fixLevel() junk, since links bring levels in from outside.
//   node tools/sim/custom.js [--runs 400] [--from 1]   (--from: the first seed, so a long check can run as several parts at once)
const { loadRules, seeded } = require('./load.js');
const runs = +(process.argv[process.argv.indexOf('--runs') + 1]) || 400;
const from = process.argv.includes('--from') ? +process.argv[process.argv.indexOf('--from') + 1] : 1;
const ends = {}; let moves = 0, deals = 0; const basic = { fill: 0, keep: 0, under: 0, queue: 0 }; // deals (moves for Bottom first) checked on each basic tray
const fail = (seed, why, L) => { console.error(`seed ${seed}: ${why}\n${JSON.stringify(L)}`); process.exit(1); };
for (let seed = from; seed < from + runs; seed++) {
  const r = seeded(seed * 7919), n = k => Math.floor(r() * k), yes = p => r() < p, any = a => a[n(a.length)];
  const G = loadRules({ seed }), cols = 1 + n(6), rows = 1 + n(8), cap = 4 + n(9), hi = 2 + n(6);
  const coin = () => yes(.9) ? 1 + n(hi) : any([9000, 7000, 100003, ...Object.values(G.COINK).filter(k => k !== 7 && k !== 9).map(k => k * 1000 + 1 + n(hi))]);
  const raw = { cols, rows, cap, deal: { on: yes(.85) ? 1 : 0, lo: 1, hi, first: n(4), bund: yes(.3) ? 40 : 0, pmin: 1 + n(3), pmax: 3 + n(5) },
    lim: yes(.5) ? n(9) : 0, stop: n(2), moves: yes(.2) ? 5 + n(40) : 0, xd: n(2), cash: n(30), brk: 1 + n(5), seed: yes(.5) ? 1 + n(999) : 0,
    mv: { w: yes(.5) ? n(4) : 0, j: n(2), d: yes(.3) ? n(4) : 0, n: yes(.3) ? n(cap + 1) : 0, o: n(2) }, time: yes(.2) ? 15 + n(200) : 0, tadd: n(6), pace: n(20), pby: n(4), pend: 3 + n(8),
    goal: { t: any(Object.keys(G.LVGOAL)), v: 2 + n(hi), n: 1 + n(6) }, fx: {}, items: { hammer: n(3), dyna: n(2), swap: n(2), sort: n(2), all: n(2), off: n(3) }, bag: { bomb: n(2), key: n(2), twin: n(2) },
    charms: G.LVCHARMS.filter(() => yes(.2)), trays: [] };
  for (const k in G.LVFX) if (yes(.25)) raw.fx[k] = { n: 1 + n(G.LVFX[k][2]), e: 1 + n(4) };
  for (let i = 0; i < cols * rows; i++) raw.trays.push({ s: yes(.12) ? 1 : yes(.1) ? 2 : 0, o: n(5), e: yes(.25) ? any(Object.keys(G.ENCH)) : '', i: yes(.12) ? 1 + n(4) : 0, f: n(2),
    h: yes(.3) ? { t: any(Object.keys(G.HAZ)), k: n(5), v: n(8), n: n(9), m: yes(.5) ? n(30) : 0 } : null, c: Array.from({ length: n(cap + 1) }, (_, q, v) => coin()) });
  if (seed % 4 === 0) { // a calm board with only the basic trays, so their rules can be checked exactly
    Object.assign(raw, { fx: {}, bag: {}, items: {}, charms: [] });
    for (const t of raw.trays) { t.h = null; t.i = t.f = 0; t.e = yes(.6) ? any(Object.keys(basic)) : ''; t.c = t.c.filter(c => c > 0 && c < 100).slice(0, n(cap)); } }
  const L = G.fixLevel(raw), str = JSON.stringify(L);
  if (JSON.stringify(G.fixLevel(JSON.parse(str))) !== str) fail(seed, 'fixLevel changes its own output', L);
  G.C = G.lvlCfg(L); G.shapeCfg(); G.newState();
  const settle = () => { for (let q = 0; G.mergeable().length; q++) { if (q > 200) fail(seed, 'merges never stop', L); G.doMerge(); } };
  settle();
  let end = '';
  for (let q = 0; q < 250 && !(end = G.lvlEnd()); q++) {
    const o = G.open(), l = []; for (const f of o) for (const t of o) { const m = G.pourCount(f, t); if (m) l.push([f, t, m]); }
    const it = Object.keys(G.S.items).filter(k => G.S.items[k] > 0 && k !== 'rewind');
    if (it.length && yes(.05)) G.doItem(any(it), any(o), any(o));
    else if (l.length && (yes(.75) || !G.canDealNow())) { const mo = any(l), L0 = G.C.lvl.mv; // the moving rules hold for every move the game allows
      if (L0.o && G.noMerge(mo[1], G.top(G.S.ench[mo[0]] === 'queue' ? G.S.slots[mo[0]].slice().reverse() : G.S.slots[mo[0]]))) fail(seed, 'a coin went into a tray that keeps it out', L);
      if (L0.n && mo[2] > L0.n) fail(seed, 'too many coins in a move', L);
      const dc = Math.abs(mo[0] % cols - mo[1] % cols), dr = Math.abs(G.rowOf(mo[0]) - G.rowOf(mo[1]));
      if (L0.w === 1 && dc && dr || L0.w === 2 && dc !== dr || L0.w === 3 && dc * dr !== 2 || L0.w < 3 && L0.d && Math.max(dc, dr) > L0.d) fail(seed, `a move the rules forbid: ${mo}`, L);
      G.S.el += 1000;
      const f = mo[0], q0 = G.S.slots[f].slice(), bf = G.S.ench[f] === 'queue' && !['disp', 'decay', 'mirror'].includes(G.S.hz[f]?.t) && !G.S.hz.some(h => h?.t === 'mirror');
      G.doMove(...mo); moves++; if (bf) basic.queue++;
      if (bf && G.S.slots[f].map(x => G.V(x)).join() !== q0.slice(mo[2]).map(x => G.V(x)).join()) fail(seed, 'Bottom first gave out the wrong coins', L); }
    else if (G.canDealNow()) {
      const calm = !Object.keys(L.fx).length && !Object.values(G.S.bag).some(Boolean) && !L.trays.some(t => t.h || t.i || t.f) && !G.S.slots.flat().some(x => G.K(x)); // nothing else touches the piles
      const b4 = G.S.slots.map(s => s.slice()); G.doDeal(); deals++;
      if (calm) for (const i of G.open()) { const e = G.S.ench[i], a = b4[i], z = G.S.slots[i]; if (e in basic) basic[e]++;
        if (e === 'fill' && G.roomOf(i)) fail(seed, 'Fill up was left with room', L);
        if (e === 'keep' && a.length && z.length !== a.length) fail(seed, 'Stays covered was dealt to', L);
        if (e === 'under' && z.slice(z.length - a.length).map(G.V).join() !== a.map(G.V).join()) fail(seed, 'Underneath was dealt to on top', L); } }
    settle(); if (G.S.pick.length && G.locked().length) G.openGroove(G.locked()[0]);
    for (let i = 0; i < G.N; i++) {
      if (!G.isOpen(i) && G.S.slots[i].length) fail(seed, `coins on closed tray ${i}`, L);
      if (G.isOpen(i) && G.gone(i)) fail(seed, `missing tray ${i} opened`, L);
      if (G.S.slots[i].some(c => !Number.isFinite(c))) fail(seed, 'a broken coin', L); }
    if (G.open().length !== G.S.open || new Set(G.S.order).size !== G.N) fail(seed, 'order is off', L);
  }
  ends[end || 'still going'] = (ends[end || 'still going'] || 0) + 1;
  if (JSON.stringify(L) !== str) fail(seed, 'playing changed the level', L);
}
const G = loadRules();
for (const j of [null, 5, 'x', [], { trays: 7 }, { name: {}, cols: 'a', trays: [{ c: 'abc', h: 1, e: 'constructor' }] }, { fx: { frost: 1, x: { n: 1 } }, look: { bg: 'red;}' }, goal: { t: 'toString' }, trays: [{ s: 2 }], cols: 1, rows: 1 }]) G.fixLevel(j);
console.log('basic trays checked:', basic);
console.log(`${runs} random levels ok · ${moves} moves, ${deals} deals · ended: ${Object.entries(ends).map(([k, v]) => `${k} ${v}`).join(', ')}`);
