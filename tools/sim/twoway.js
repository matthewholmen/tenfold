#!/usr/bin/env node
// Two-way trays: which ones a chapter gets, what's on in which view, and that a board only a turn can save isn't over.   node tools/sim/twoway.js
const { loadRules } = require('./load.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; process.exitCode = 1; } console.log((c ? 'ok   ' : 'WRONG ') + m); };
const game = (seed, ch, on = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setTwoWay(on); G.campJump(ch - 1, 1, 30, {}); return G; };
const KIN = Object.keys(game(1, 5).CENCH), PAIRS = KIN.flatMap((a, i) => KIN.slice(i + 1).map(b => [a, b].sort().join())), key = d => d.slice().sort().join();
let got = {}, wrong = 0, max = 0, none = 0, n = 0;
for (let ch = 1; ch <= 14; ch++) for (let s = 1; s <= 60; s++) { const G = game(s * 31 + ch, ch), l = G.S.duo.map((d, i) => d && i).filter(i => i !== null && G.S.duo[i]);
  if (ch < 3 && l.length) wrong++; if (ch >= 3) { n++; if (!l.length) none++; } max = Math.max(max, l.length); if (ch < 5 && l.length > 1) wrong++;
  for (const i of l) { const d = G.S.duo[i]; got[key(d)] = (got[key(d)] || 0) + 1; if (i === 4 || !PAIRS.includes(key(d)) || d.some(e => G.CENCH[e] >= ch)) wrong++;
    for (let v = 0; v < 4; v++) { G.setView(v); if (G.S.ench[i] !== d[v % 2]) wrong++; } }
  const e = JSON.stringify([G.S.duo, G.S.ench]); G.setView(0); const a = JSON.stringify(G.S.duo); G.campRetry(); if (JSON.stringify(G.S.duo) !== a) wrong++; }
ok(!wrong, 'never the middle tray, only kinds from earlier chapters, right in all four views, the same after a retry'); ok(max === 2 && PAIRS.every(p => got[p]), `all ${PAIRS.length} pairs turn up, two at most: ${JSON.stringify(got)}`);
ok(none < n * .25, `${n - none} of ${n} chapters from 3 on have one`);
ok(!game(5, 9, 0).S.duo.some(Boolean), 'switched off: none');
const board = (d, fill, up) => { const G = game(3, 6), S = G.S; S.slots = S.slots.map(() => []); S.hz = S.hz.map(() => null); S.off = S.off.map(() => null); S.ice = S.ice.map(() => 0); S.ench = S.ench.map(() => ''); S.duo = S.duo.map((_, i) => i === 0 ? d : null); if (up) S.up = up; fill(S, G.open()); G.setView(0); return G; }, ten = v => Array(10).fill(v);
{ const run = v => { const G = board(['gold', 'forge'], S => { S.slots[0] = ten(2); }); G.setView(v); const c = G.S.cash; G.doMerge(); return [G.S.slots[0].length, G.S.cash - c]; }, a = run(0), b = run(1); ok(a[0] === 2 && a[1] > 0 && b[0] === 3 && b[1] === 0, `Mint in one view (${a}), Forge in the next (${b})`); }
{ const G = board(['safe', 'magnet'], (S, o) => { for (const i of o) S.slots[i] = i ? [1, 2, 3, 4, 5, 1, 2, 3, 4, 5].map((x, k) => (x + i + k) % 5 + 1) : []; }); G.S.items = Object.fromEntries(Object.keys(G.S.items).map(k => [k, 0])); G.S.charms = [];
  ok(!G.canDealNow() && G.turnDeals() && !G.isOver(), 'only the Safe is free: a turn makes room, so it’s not over'); const e = JSON.stringify(G.S); G.isOver(); ok(JSON.stringify(G.S) === e && G.view() === 0, 'asking changes nothing');
  G.setView(1); ok(G.canDealNow() && !G.turnDeals(), 'after the turn the Magnet takes the deal'); }
{ const G = board(['gold', 'forge'], (S, o) => { for (const i of o) S.slots[i] = i ? [1, 2, 3, 4, 5, 1, 2, 3, 4, 5] : ten(2).slice(1); }, { forge: 1 }); ok(!G.mergeable().length, 'nine coins on a Mint don’t merge'); G.setView(1); ok(G.mergeable().includes(0) === (G.upOf('forge') > 0), 'on the upgraded Forge behind it they do'); }
// every pair, both ways round, on every full pile that behaves differently per kind
{ let w = [], c = 0; for (const p of PAIRS) for (const d of [p.split(','), p.split(',').reverse()]) for (const n of [8, 9, 10]) for (const same of [1, 0]) for (const v of [0, 1]) { c++;
    const G = board(d, S => { S.slots[0] = same ? Array(n).fill(2) : [1, 2, 3, 4, 5, 1, 2, 3, 4, 5].slice(0, n); }), before = JSON.stringify(G.S.slots); G.setView(v); const e = d[v], tag = `${d} ${n}${same ? ' alike' : ' mixed'} view ${v}`;
    if (G.S.ench[0] !== e || JSON.stringify(G.S.slots) !== before) w.push(tag + ': a turn changed the coins');
    const cap = e === 'ped' ? 9 : 10, want = !!same && n >= cap; if (G.mergeable().includes(0) !== want) w.push(tag + ': merge');
    if (G.roomOf(0) !== Math.max(0, cap - n)) w.push(tag + ': room ' + G.roomOf(0));
    if (G.turnDeals() && G.canDealNow()) w.push(tag + ': asks for a turn');
    if (want) { G.doMerge(); if (G.S.slots[0].length !== (e === 'forge' ? 3 : 2)) w.push(tag + ': made ' + G.S.slots[0].length); }
    else { const was = G.S.slots[0].length; G.doDeal(); const l = G.S.slots[0].length; if (l > Math.max(cap, was) || e === 'safe' && l !== was) w.push(tag + ': deal ' + was + ' to ' + l); } }
  ok(!w.length, `${c} boards, every pair both ways round: merges, room and deals follow the one that's on` + (w.length ? '\n' + w.slice(0, 12).join('\n') : '')); }
{ const G = board(['maw', 'ped'], S => { S.slots[0] = [1, 2, 3, 4, 5, 1, 2, 3, 4]; }); G.setView(1); G.doDeal(); const a = G.S.slots[0].length; G.setView(0); G.S.slots[0] = [1, 2, 3, 4, 5, 1, 2, 3, 4, 5]; G.doDeal(); ok(a === 9 && G.S.slots[0].length === 9 && G.S.slots[0][0] === 2, 'Pedestal in one view (stays at nine), Maw in the next (eats the bottom coin)'); }
console.log(bad ? `${bad} wrong` : 'all right');
