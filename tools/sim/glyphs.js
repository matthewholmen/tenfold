#!/usr/bin/env node
// The rules of the wall glyphs: what works in which view. node tools/sim/glyphs.js
const { loadRules } = require('./load.js'), ok = (c, m) => { console.log((c ? 'ok   ' : 'WRONG ') + m); if (!c) process.exitCode = 1; };
const board = (ch, fill, mode = 2) => { const G = loadRules({ seed: 3 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setGlyphs(mode); G.campJump(ch, 1, 30, {}); G.setGlyRow(ch); // one row of GLYCH, whatever the level would get
  const S = G.S; S.slots = S.slots.map(() => []); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.ench = S.ench.map(() => ''); fill(S, G.open()); return G; };
const view = (G, ...g) => { for (let v = 0; v < 4; v++) { G.setView(v); if (g.every(G.sees)) return v; } return -1; };
const ten = v => Array(10).fill(v);
const LIM = ['even', 'odd', 'heavy', 'fog', 'low'], BON = ['gold', 'more', 'crack', 'spot', 'bat', 'match', 'quake'];
for (let ch = 0; ch < 14; ch++) { const G = board(ch, () => {}); let good = true;
  for (let v = 0; v < 4; v++) { G.setView(v); if (BON.filter(G.sees).length !== 1 || LIM.filter(G.sees).length !== 1) good = false; }
  ok(good, `row ${ch + 1}: every view shows one bonus and one limit`); }
{ let a; const G = board(0, (S, o) => { a = o[0]; S.slots[a] = ten(2); });
  view(G, 'even'); ok(!G.mergeable().length && !G.isOver(), 'a full pile of 2s waits while you see No evens, and the game is not over');
  view(G, 'odd', 'more'); ok(G.mergeable().length === 1, 'after a turn it can merge'); G.doMerge(); ok(G.S.slots[a].length === 3, 'Extra glyph: three coins instead of two'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }), c = G.S.cash; view(G, 'odd', 'gold'); G.doMerge(); ok(G.S.cash === c + 2, 'Gold glyph: 2 gold more'); }
const narrow = () => ({ t: 'narrow', lv: 6, n: 0, d: 0, b: 0, a: 1, v: 0 });
// trays by their place on the board: 4 is the middle, 1 and 7 sit beside the middle lines
{ const G = board(7, S => { S.hz[4] = narrow(); S.hz[1] = narrow(); S.ice[4] = 0; }); const v = view(G, 'crack'); G.ruin();
  ok(!G.S.hz[4] && !!G.S.off[4] && !!G.S.hz[1], 'Ruin: the obstacle on the middle line is off, one beside it is not');
  let w = 0; while (w < 4) { G.setView(w); if (!G.sees('crack')) break; w++; } G.ruin(); ok(w < 4 && !!G.S.hz[4] && !G.S.off[4], 'and it comes back when you turn away'); }
{ const G = board(3, S => { S.slots[4] = ten(1); S.slots[1] = [3, 3, 4]; }); view(G, 'quake'); G.doMerge(); ok(G.S.slots[1].length === 2, 'Quake: the top coin next door is gone'); }
{ const G = board(0, S => { S.slots[0] = ten(1); S.hz[1] = narrow(); S.hz[8] = narrow(); }, 0); G.S.charms = ['frost']; G.doMerge(); ok(!G.S.hz[1] && !!G.S.hz[8], 'Crowbar: a merge breaks the obstacle next to it, not one far off'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }, 0); ok(!G.glyphOn() && G.mergeable().length === 1, 'switched off, nothing changes'); }
{ const G = board(0, (S, o) => { S.slots[o[0]] = ten(2); }, 1); let n = 0; for (let v = 0; v < 4; v++) { G.setView(v); n += G.mergeable().length; } ok(n === 4, 'bonuses only: no view stops a merge'); }
// deals: n of them in one view, on a board that's set up again each time. got(added coins, S, trays before)
const deals = (ch, g, fill, got, n = 60) => { const G = board(ch, fill), S0 = JSON.stringify(G.S); let good = true; if (view(G, g) < 0) return false;
  for (let q = 0; q < n; q++) { G.S = JSON.parse(S0); const was = G.S.slots.map(s => s.length), add = G.doDeal(); if (!got(add, G.S, was, G)) good = false; } return good; };
const base = (ch, g) => { const c = []; for (const on of [0, 1]) { let s = 0; const G = board(ch, () => {}), S0 = JSON.stringify(G.S); const v = view(G, g); G.setView(on ? v : (v + 2) % 4); if (!on && G.sees(g)) return null;
  for (let q = 0; q < 400; q++) { G.S = JSON.parse(S0); s += Object.values(G.doDeal()).reduce((a, b) => a + b, 0); } c.push(s / 400); } return c; };
ok(deals(4, 'low', () => {}, (add, S, was, G) => { const lo = G.range(S.level)[0]; return S.slots.flat().every(x => G.K(x) || G.V(x) <= lo + 1); }), 'Low tide: only the two lowest numbers are dealt');
ok(deals(1, 'match', (S, o) => { S.slots[o[2]] = [3, 3, 3]; S.fd = 0; }, (add, S, was, G) => { const i = G.open()[2]; return add[i] > 0 && G.V(S.slots[i][3]) === 3; }), 'Matchmaker: the pile lands on its own number');
ok(deals(1, 'match', (S, o) => { S.slots[o[2]] = Array(8).fill(3); }, (add, S, was, G) => S.slots[G.open()[2]].length < 10 || G.V(S.slots[G.open()[2]][9]) !== 3), 'Matchmaker never fills a tray by itself');
ok(deals(4, 'fog', () => {}, (add, S, was, G) => S.slots.every(s => s.every((x, p) => Math.abs(x) >= 1e5 || G.fits(G.V(x), G.top(s)) || Math.abs(x) % 1000 !== Math.abs(x)))), 'Fog: what you see is only the number on top');
{ const [a, b] = base(1, 'heavy'); ok(Math.abs(b - a - 2) < .5, `Heavy deal: two coins more (${a.toFixed(1)} and ${b.toFixed(1)} a deal)`); }
{ const G = board(1, (S, o) => { for (const i of o) S.slots[i] = ten(2); }), v = view(G, 'spot', 'heavy'); G.setView(v); const o = G.open(), l = o.map(i => G.planOf(i).made);
  ok(l.every(m => m === 2 || m === 3) && l.filter(m => m === 3).length <= 3 && l.includes(3), `Spotlight: ${l.filter(m => m === 3).length} of ${o.length} open trays are lit`); }
{ let a; const G = board(2, (S, o) => { a = o[1]; S.slots[a] = [1, 1, 3, 3, 3]; }); const v = view(G, 'bat');
  ok(!G.batFull() && G.doItem('zap', a) === null, 'an empty Battery does nothing');
  for (let q = 0; q < 3; q++) { G.S.slots[G.open()[0]] = ten(2); G.setView(view(G, 'bat', 'heavy')); G.doMerge(); }
  const h = G.S.items.hammer; ok(G.batFull(), 'three merges fill the Battery'); G.setView((v + 2) % 4); ok(G.batFull() && !!G.doItem('zap', a) && G.S.slots[a].length === 2 && G.S.gb === 0 && G.S.items.hammer === h, 'it smashes the coins on top, costs no item and is empty again'); }
// every level its own signs (Jan 1 2027)
{ const G = board(3, () => {}), at = l => { G.S.level = l; return G.glyList(); }; G.setGlyRow(-1); let good = true, ruin = true;
  for (let l = 2; l < 60; l++) { const a = at(l), b = at(l + 1); if (a.some((g, k) => g === b[k]) || a.filter(g => BON.includes(g)).length !== 2 || BON.includes(a[0]) !== BON.includes(a[2])) good = false; if (l % 4 === 0 && a.includes('crack')) ruin = false; }
  ok(good, 'the next room has another sign on every wall, bonus facing bonus'); ok(ruin, 'no Ruin in a boss room'); }
// ---- sleeping glyphs: conditions (HOLDS) and prices (PRICES)
const LAZY = ['mid', 'empty', 'full', 'same', 'high', 'crowd'], PAY = ['gold', 'feed', 'vise', 'dare'];
const sleepy = (t, n, fill, on = 0) => { const G = board(2, fill || (() => {})); G.setSleep(1); G.setView(view(G, 'gold')); const w = G.glyList(), l = w.map(() => null); G.setSleep(1); l[w.indexOf('gold')] = { t, n, on }; G.S.gk = { c: G.S.level, l }; G.k = w.indexOf('gold'); G.setView((G.k + 2) % 4); return G; };
{ const seen = {}; let good = true;
  for (let s = 0; s < 200; s++) { const G = loadRules({ seed: s + 1 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setGlyphs(2); G.setSleep(1); G.campJump(s % 14, 1, 30, {}); const w = G.glyList(), l = G.keys();
    l.forEach((q, k) => { if (q) seen[q.t] = (seen[q.t] || 0) + 1; if (LIM.includes(w[k]) && q && PAY.includes(q.t) || w[k] === 'bat' && q && LAZY.includes(q.t) && q.t !== 'high') good = false; });
    if (l !== G.keys() || l.filter((q, k) => BON.includes(w[k]) && q && LAZY.includes(q.t)).length !== 1) good = false; }
  ok(good && [...LAZY, ...PAY].every(t => seen[t]), 'every condition and price turns up, one bonus a level has a condition, a limit never has a price'); }
{ const T = { mid: [1, (S, o) => { S.slots[0] = [1]; }, S => { S.slots[4] = [1]; }], empty: [3, (S, o) => o.slice(3).forEach(i => S.slots[i] = [1]), (S, o) => { S.slots[o[0]] = [1]; }],
    full: [2, (S, o) => o.slice(0, 2).forEach(i => S.slots[i] = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2]), (S, o) => S.slots[o[0]].pop()], same: [3, (S, o) => o.slice(0, 3).forEach(i => S.slots[i] = [3]), (S, o) => { S.slots[o[0]] = [2]; }],
    high: [1, (S, o) => { S.slots[o[0]] = [6]; }, (S, o) => { S.slots[o[0]] = [5]; }], crowd: [1, (S, o) => o.forEach(i => S.slots[i] = [1]), (S, o) => { S.slots[o[0]] = []; }] };
  for (const t in T) { const [n, on, off] = T[t], G = sleepy(t, n, on), a = G.sees('gold'); off(G.S, G.open()); ok(a && !G.sees('gold'), `${t}: works while it's true, sleeps again when it isn't`); } }
{ const G = sleepy('gold', 8); G.S.cash = 7; const no = G.payGlyph(G.k); G.S.cash = 10; ok(!no && !G.sees('gold') && G.payGlyph(G.k) && G.S.cash === 2 && G.sees('gold') && !G.payGlyph(G.k), 'gold: only with enough of it, and only once'); }
{ let a; const G = sleepy('feed', 5, (S, o) => { a = o[1]; S.slots[a] = [1, 3, 3, 3, 3, 3]; S.slots[o[2]] = [3, 3]; }); ok(!G.payGlyph(G.k, G.open()[2]) && G.payGlyph(G.k, a) && G.S.slots[a].join() === '1' && G.sees('gold'), 'feed: takes the matching coins on top, not a short run'); }
{ const G = sleepy('vise', 6), i = G.open().find(G.viseOK); ok(!G.payGlyph(G.k, 4) && G.payGlyph(G.k, i) && G.S.hz[i].t === 'narrow' && G.roomOf(i) === 6 && G.sees('gold'), 'vise: one tray at the edge holds 6'); }
{ const G = sleepy('vise', 6), i = G.open().find(G.viseOK); G.payGlyph(G.k, i); const has = () => G.S.hz[i]?.k > 0; G.S.slots = G.S.slots.map(() => []); for (let q = 0; q < 8; q++) { G.S.slots[i === 4 ? 0 : 4] = ten(1); G.doMerge(); } const a = has();
  G.S.level = 6; G.S.mk = 99; G.levelUps([]); const b = has(); G.S.mk = 99; G.levelUps([]); ok(a && b && G.S.level === 8 && !has(), 'vise: merges don’t break it, it lasts this room and the next'); }
{ const G = sleepy('vise', 6), S0 = JSON.stringify(G.S); let n = 0; const o = G.open(); // on a tray the boss needs itself, the boss's own trap takes its place
  for (const i of o) { G.S = JSON.parse(S0); G.S.level = 7; G.S.gk.c = 7; G.S.hz[i] = { t: 'narrow', b: 1, k: 2, a: 1, lv: 0, n: 0, d: 0, v: 0 }; G.S.mk = 99; G.levelUps([]); const a = G.S.hz[i]?.k === 1; G.doDeal(); if (a && G.S.hz[i]?.k === 1) n++; }
  ok(n >= o.length - 4, `vise: it comes along into a boss room (${n} of ${o.length} blocks)`); }
{ const G = sleepy('dare', 6), S0 = JSON.stringify(G.S), sum = () => Object.values(G.doDeal()).reduce((x, y) => x + y, 0); let a = 0, b = 0, once = true; for (let q = 0; q < 300; q++) { G.S = JSON.parse(S0); a += sum(); G.S = JSON.parse(S0); G.payGlyph(G.k); b += sum(); if (G.S.gx) once = false; }
  ok(once && Math.abs((b - a) / 300 - 6) < .8, `dare: ${((b - a) / 300).toFixed(1)} extra coins, in one deal`); }
{ const G = sleepy('feed', 5, (S, o) => o.forEach((i, n) => S.slots[i] = [1, 2, 1, 2, 1, 3 + n, 3 + n, 3 + n, 3 + n, 3 + n])); G.setView(0); ok(!G.isOver() && G.isOver(1), 'a stuck board isn’t lost while a sign can be fed'); }
