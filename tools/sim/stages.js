#!/usr/bin/env node
// The campaign's obstacles: levels 1 to 3 of a chapter (no boss), how often a bot gets through at the first try, and how many obstacles it meets.
//   node tools/sim/stages.js [--runs 30] [--ch 3,5,7,8,10,11,12,14] [--budget 50] [--only "as built;never"]
// The variants change how often a deal brings an obstacle (OBSP, per act) and how many can be out (OBSMAX). RULES_HTML=<an older page> with --only "as built" plays old rules.
const { fork } = require('child_process'), { loadRules } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const P0 = 'OBSP=[.3,.3,.2,.3], OBSMAX=[1,2,2,3]', set = (p, m) => { const b = `OBSP=[${p}], OBSMAX=[${m}]`; return b === P0 ? [] : [[P0, b]]; };
const V = { 'as built': [], never: set('0,0,0,0', '1,2,3,3'), rarer: set('.15,.2,.25,.3', '1,2,3,3'), oftener: set('.5,.6,.7,.8', '1,2,3,3'), 'oftener, more out': set('.5,.6,.7,.8', '2,3,4,4'), 'max 1/1/1': set('.3,.4,.45,.5', '1,1,1,2'), 'act 3 as often': set('.3,.4,.45,.5', '1,2,3,3'), 'act 3 rarer, max 1': set('.3,.3,.25,.3', '1,2,1,2'), 'with a Sort all': [] };
const KIT = { 'with a Sort all': { all: 1 } };
if (arg('only', '')) for (const v in V) if (!arg('only', '').split(';').includes(v)) delete V[v];
if (process.env.STW) {
  process.on('message', j => { if (!j) process.exit(0);
    const G = loadRules({ seed: j.s * 100 + j.ch, cfg: {}, patches: V[j.v] }); G.C = { ...G.modeCfg('campaign'), vow: {} }; G.shapeCfg();
    G.campJump(j.ch - 1, 0, 30, { hammer: 1, up: 1, ...KIT[j.v] }); const pl = () => { while (G.S.pick.length) G.openGroove(G.locked()[0]); }; pl(); if (G.S.shop) { if (G.S.shop.bt) G.campGo(); else G.S.shop = null; pl(); }
    const bot = BOTS.careful(j.s), r = { choices: 0, wide: 0, bought: [] }, end = j.ch * G.CHL, m0 = G.S.merges, ids = () => G.S.hz.map((h, i) => h ? i + h.t : '').filter(Boolean).concat(G.S.ice.map((x, i) => x > 0 ? i + 'ice' : '').filter(Boolean));
    let since = 0, acts = 0, win = 0, met = 0, out = 0, steps = 0, clash = 0, deals = 0, old = []; settle(G);
    while (acts++ < 6000 && Date.now() < j.end) { if (G.S.level >= end) { win = 1; break; }
      const now = ids(); met += now.filter(x => !old.includes(x)).length; old = now; out += now.length; steps++; if (now.length > 1) clash++;
      if (G.isOver()) break; let a = since < 60 ? bot.choose(G, r) : { type: 'deal' }; if (a.type === 'deal' && !canDeal(G)) a = bot.stuck(G, r); if (!a) break;
      if (a.type === 'deal') { since = 0; if (++deals > 80) break; } else since++; apply(G, a); }
    process.send(Date.now() < j.end ? { v: j.v, ch: j.ch, win, met, out: out / steps, clash: clash / steps, m: G.S.merges - m0, deals } : {}); });
  process.send('r');
} else {
  const chs = arg('ch', '3,5,7,8,10,11,12,14').split(',').map(Number), jobs = [], all = [], end = Date.now() + +arg('budget', 50) * 1000;
  for (let s = 1; s <= +arg('runs', 30); s++) for (const ch of chs) for (const v in V) jobs.push({ s, ch, v, end });
  let live = 6; const total = jobs.length;
  for (let w = 0; w < 6; w++) { const c = fork(__filename, process.argv.slice(2), { env: { ...process.env, STW: '1' } }); c.on('message', m => { if (m.v) all.push(m); c.send(Date.now() > end ? null : jobs.shift() || null); }); c.on('exit', () => { if (!--live) show(); }); }
  const show = () => { console.log(`${all.length} of ${total} games`); console.log('levels 1-3 at the first try'.padEnd(28) + chs.map(c => String(c).padStart(5)).join('') + '   all  deals  merges  obstacles met  out at once');
    for (const v in V) { const g = all.filter(x => x.v === v), pc = a => a.length ? Math.round(100 * a.filter(x => x.win).length / a.length) + '%' : '-', w = g.filter(x => x.win), av = (a, k) => (a.reduce((q, x) => q + x[k], 0) / (a.length || 1)).toFixed(1);
      console.log(v.padEnd(28) + chs.map(c => pc(g.filter(x => x.ch === c)).padStart(5)).join('') + pc(g).padStart(6) + av(w, 'deals').padStart(6) + av(w, 'm').padStart(8) + av(w, 'met').padStart(12) + av(w, 'out').padStart(14) + `   (${g.length})`); } };
}
