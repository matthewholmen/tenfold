#!/usr/bin/env node
// Spikes and the Thorn: checks the rule on real boards (up for one deal, down for the next; no moves while up; the Off switch keeps time; a board
// that only spikes hold up gets going again; the Thorn's corners take turns).   node tools/sim/spikes.js
const { loadRules } = require('./load.js'), { legalMoves } = require('./play.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
const lvl = (trays, x = {}) => { const G = loadRules({ seed: 3 }); G.C = G.lvlCfg(G.fixLevel({ cols: 3, rows: 3, mv: { o: 1 }, deal: { lo: 1, hi: 5, first: 0 }, trays, ...x })); G.shapeCfg(); G.newState(); return G; };
const T = (o = {}) => Array.from({ length: 9 }, (_, i) => o[i] || {}), sp = v => ({ t: 'spikes', v, k: 0 });
let G = lvl(T({ 0: { h: sp(1), c: [2, 2] }, 1: { c: [2] }, 2: { h: sp(0), c: [2] } })), up = () => G.S.hz.map(h => h?.n);
ok(!G.pourCount(0, 1) && !G.pourCount(1, 0), 'up: nothing in or out'); ok(G.pourCount(1, 2) === 1 && G.pourCount(2, 1) === 1, 'down: a plain tray');
G.doMove(1, 2, 1); ok(up()[0] === 1 && !up()[2], 'a move changes nothing'); G.doItem && (G.S.items.off = 1); ok(G.canOff(0), 'the Off switch works on it'); G.doItem('off', 0);
G.doDeal(); ok(up()[2] === 1 && G.S.off[0].h.n === 0, 'a deal swaps them, a switched-off one too'); G.doDeal(); G.doDeal(); ok(G.S.hz[0]?.n === 0 && up()[2] === 1, 'back on, still in time');
// no deals, and the only way on is behind the spikes
G = lvl(T({ 0: { h: sp(1), c: [3, 2, 2] }, 1: { c: [2, 4] }, 2: { c: [5, 1] }, 3: { c: [1, 5] }, 4: { s: 2 }, 5: { s: 2 }, 6: { s: 2 }, 7: { s: 2 }, 8: { s: 2 } }), { deal: { on: 0 } }); G.S.slots[1] = [4, 2]; G.S.slots[2] = [5, 1]; G.S.slots[3] = [1]; 
G.doMove(3, 2, 1); ok(up()[0] === 1, 'other moves left: they stay up'); ok(!G.isOver(), 'not over'); 
G.doMove(1, 3, 1); G.S.slots[3] = [5, 3]; G.S.slots[1] = [2]; G.S.slots[2] = [5, 4]; G.S.hz[0].n = 1; G.S.items.up = 1; G.doItem('up', 2); ok(up()[0] === 0 && !G.isOver(), 'only spikes in the way: they go down');
// the Thorn
let turns = 0, freed = 0;
for (let seed = 1; seed <= 40; seed++) {
  const C = loadRules({ seed }); C.C = { ...C.modeCfg('campaign'), cfgv: 3 }; C.shapeCfg(); C.campJump(8, 0, 0, {}); if (C.S.shop) C.campGo(); C.S.pt = C.wayOf().slice(); C.S.pt[8] = 'thorn'; while (C.lvIn(C.S.level) < 3) { C.S.mk = 99; C.levelUps([]); }
  for (let d = 0; d < 6; d++) {
    const set = l => l.filter(i => C.isOpen(i) && C.S.hz[i]), A = set([0, 8]), B = set([2, 6]), n = i => C.S.hz[i].n, w = `the Thorn, board ${seed}, deal ${d}`;
    if ([...A, ...B].every(i => !n(i))) { // all down: only right when the set whose turn it is would leave the board stuck
      const up = d % 2 ? B : A; up.forEach(i => C.S.hz[i].n = 1); ok(!legalMoves(C).length && !C.canDealNow(), w + ': down without a reason'); freed++; break; }
    ok(A.every(i => n(i) === (d + 1) % 2) && B.every(i => n(i) === d % 2), w); turns++;
    for (const [f, t] of legalMoves(C)) ok(!C.S.hz[f]?.n && !C.S.hz[t]?.n, 'a move through spikes'); if (!C.canDealNow()) break; C.doDeal(); } }
ok(turns > 80, 'too few turns looked at'); console.log(`the Thorn: ${turns} turns on 40 boards, ${freed} stuck boards freed`);
console.log('spikes do what they say');
