#!/usr/bin/env node
// How hard is every boss? The careful bot plays only the fight, at three depths, with the same numbers, goal and deal limit for all. BRANK in the page follows this.
//   node tools/sim/fights.js [--runs 24] [--seed 0] [--budget 100] [--procs 8] [--only toll,vise]
const { fork } = require('child_process');
const { loadRules } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : +process.argv[i + 1]; }, CHS = [3, 8, 13], ONLY = process.argv.includes('--only') && process.argv[process.argv.indexOf('--only') + 1].split(',');
const P = [['function wayChap(k,b){const d=CHAPS[k];', 'function wayChap(k,b){const d=CHAPS[k];return CH(d.a,d.b,[],d.r,MK,({2:7,7:9,12:11})[k]||d.lim);']];
function run({ s, ch, b }) {
  const G = loadRules({ seed: s * 31 + ch, patches: P }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setLife(4); G.setMovesCost(1);
  G.noise = () => G.priced() ? (p => 8 * p + (p > G.S.cash ? 400 : 0))(G.dealCost()) : 0;
  G.CHAPS[ch - 1].b = b; G.campJump(ch - 1, 3, 20, { hammer: 1, up: 1 }); while (G.S.pick.length) G.openGroove(G.locked()[0]);
  const bot = BOTS.careful(s), r = { ch, b, win: 0 }; let since = 0;
  for (let n = 0; n < 5000; n++) {
    settle(G); if (G.chIdx(G.S.level) > ch - 1 || G.S.shop) { r.win = 1; break; }
    if (G.isOver() || G.S.dealsLv > 40) break;
    let a = since < 60 ? bot.choose(G, { choices: 0, wide: 0 }) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) break; }
    since = a.type === 'deal' ? 0 : since + 1; apply(G, a);
  }
  return r;
}
if (process.env.FIGHTW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = run(j); } catch (e) { r = { err: String(e.stack) }; } process.send(r); }); process.send('r'); }
else {
  const jobs = [], all = [], t0 = Date.now(); let live = arg('procs', 8), errs = 0;
  for (let s = 1 + arg('seed', 0); s <= arg('runs', 24) + arg('seed', 0); s++) for (const ch of CHS) for (const b of Object.keys(loadRules.B ||= loadRules().BOSS).filter(b => !ONLY || ONLY.includes(b))) jobs.push({ s, ch, b });
  for (let w = live; w > 0; w--) { const c = fork(__filename, [], { env: { ...process.env, FIGHTW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > arg('budget', 100) * 1000 ? null : jobs.shift() || null); });
    c.on('exit', () => { if (!--live) report(); }); }
  function report() { const t = {}; for (const r of all) { const e = ((t[r.b] ||= {})[r.ch] ||= [0, 0]); e[0] += r.win; e[1]++; }
    const pc = e => e ? 100 * e[0] / e[1] : 0, sum = b => CHS.reduce((a, c) => a + pc(t[b][c]), 0);
    console.log(`${all.length} fights, ${jobs.length} not played${errs ? `, ${errs} CRASHED` : ''}\nboss       won in chapter ${CHS.join(' / ')}`);
    for (const b of Object.keys(t).sort((x, y) => sum(y) - sum(x))) console.log(b.padEnd(11) + CHS.map(c => (Math.round(pc(t[b][c])) + '%').padStart(6)).join('')); }
}
