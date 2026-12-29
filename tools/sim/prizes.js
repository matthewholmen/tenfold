#!/usr/bin/env node
// The rule of the three prizes after a boss: node tools/sim/prizes.js
const { loadRules } = require('./load.js');
let bad = 0, n = 0; const ok = (x, t, d = '') => { n++; if (!x && bad++ < 12) console.log('WRONG:', t, d); }, seen = {};
const fresh = (seed, on = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setPools(1); G.setPrize3(on); return G; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
for (let seed = 1; seed <= 150; seed++) {
  const G = fresh(seed); G.newState(); G.S.open = 6; let r = seed;
  for (let k = 0; k < 17; k++) {
    G.S.level = k * 4 + 4; const b = G.bossOf(G.S.level), shut = G.locked().length, late = (seed + k) % 6 === 0; G.endChap([], !late); const S = G.S, w = `seed ${seed}, chapter ${k + 1}`;
    ok(!!S.prz === !late, 'prizes only after a win in time', w); ok(!S.drs || S.drs.every(d => !d.w), 'no prize on a door', w);
    if (S.prz) {
      const l = S.prz.l; ok(l.length === 3 && new Set(l).size === 3 && l.every(x => x != null), 'three different prizes', w + ' ' + l); ok(l.includes('groove') === shut > 0, 'a new tray while trays are closed', w);
      ok(S.ck && JSON.parse(S.ck).prz?.l.join() === l.join(), 'a retry picks again', w); for (const x of l) seen[typeof x === 'number' ? 'gold' : x] = (seen[typeof x === 'number' ? 'gold' : x] || 0) + 1;
      const j = (r = r * 7 % 101) % 3, x = l[j], c = { cash: S.cash, it: G.itemsHeld(), ch: S.charms.length, tb: S.tb.length, up: S.parx + S.sh, tr: S.open + S.pick.length }; G.takePrize(j);
      const d = [S.cash - c.cash, G.itemsHeld() - c.it, S.charms.length - c.ch, S.tb.length - c.tb, S.parx + S.sh - c.up, S.open + S.pick.length - c.tr];
      ok(!S.prz && d.filter(Boolean).length === 1 && d.every(q => q >= 0), 'you get exactly that one', w + ' ' + x + ' ' + d); if (typeof x === 'number') ok(d[0] === x && x === G.winCash(b), 'the gold', w); }
    place(G); if (S.items && G.itemsHeld() > 3) for (const q in S.items) S.items[q] = 0; if (S.tb.length > 1) S.tb = [];
    G.campGo(); ok(!G.S.pick.length && !G.S.prz, 'nothing left over', w); if (G.S.won) G.S.won = 2; }
  // full hands: still something to choose, and a loss brings the prizes back
  const F = fresh(seed); F.newState(); F.S.open = 9; F.S.level = 28; F.S.items.hammer = 5; F.S.charms = ['piggy', 'chain', 'lean']; F.S.tb = ['gold', 'safe']; F.endChap([], true); ok(F.S.prz.l.length >= 2 && !F.S.prz.l.some(x => F.SHOP[x]?.[0] === 'Item' || F.SHOP[x]?.[0] === 'Charm'), 'full hands', F.S.prz.l);
  const was = F.S.prz.l.join(); F.takePrize(0); F.campGo(); F.S.over = true; F.campRetry(1); ok(F.S.prz?.l.join() === was, 'after a loss', was);
  const J = fresh(seed); J.campJump(6, 0, 20, {}); ok(!J.S.prz && !JSON.parse(J.S.ck).prz && J.S.open === 9, 'a jump skips them', J.S.open);
  const O = fresh(seed, 0); O.newState(); O.S.level = 8; O.endChap([], true); ok(!O.S.prz && O.S.drs.some(d => d.w), 'off: the old rule'); }
console.log(Object.entries(seen).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', ')); console.log(bad ? `${bad} of ${n} wrong` : `all ${n} right`); process.exit(bad ? 1 : 0);
