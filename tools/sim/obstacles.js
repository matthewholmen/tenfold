#!/usr/bin/env node
// How much does each obstacle hurt? The careful bot plays levels 1 to 3 of a chapter with the same dice each time: with no obstacles, and with --count (2)
// of one kind that stay the whole time (nothing else drops in). Ice can't stay, so it isn't here.
//   node tools/sim/obstacles.js [--runs 80] [--ch 6,8,10,12] [--kinds none,mirror,wall] [--count 2] [--budget 500] [--procs 6]
// mirror1 = the Mirror a chapter or boss has (one coin a deal); mirror = the one that drops in now (a coin for every move in).
const { fork } = require('child_process');
const { loadRules } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };

function run({ s, ch, kind, count }) {
  const G = loadRules({ seed: s, patches: [['const OBSP=[.4,.4,.3,.4]', 'const OBSP=[-1,-1,-1,-1]'], ["if(st==='haz')placeObs(msg,r);", "if(st==='haz');"]] });
  G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, 0, 0, {}); place(G); G.S.shop = null; delete G.S.drs; delete G.S.dr;
  G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); settle(G);
  // the obstacles get dice of their own, so the deals stay the same as without them
  let x = s * 7919 + 13; G.setRng(() => (x = (x * 48271) % 2147483647) / 2147483647);
  const t = kind.replace('1', '');
  if (kind !== 'none') for (let q = 0; q < count; q++) { const was = G.S.hz.slice(); G.dropObs(t); const i = G.S.hz.findIndex((h, n) => h && !was[n]); if (i >= 0) Object.assign(G.S.hz[i], kind === 'mirror' ? { lv: 1e6 } : { b: 1, lv: 0 }); }
  G.setRng(G.rng);
  const bot = BOTS.careful(s), l0 = G.S.level, r = { kind, ch, lost: 0, deals: 0, merges: 0, moves: 0 }; let since = 0, d0 = 0;
  for (let n = 0; n < 6000; n++) {
    settle(G); if (G.lvIn(G.S.level) === 3 || G.S.shop) break;
    if (G.isOver() || G.S.dealsLv > 60) { r.lost = G.lvIn(G.S.level) + 1; break; }
    let a = since < 60 ? bot.choose(G, { choices: 0, wide: 0 }) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) { r.lost = G.lvIn(G.S.level) + 1; break; } }
    if (a.type === 'deal') { r.deals++; since = 0; } else { r.moves++; since++; }
    apply(G, a);
  }
  r.merges = G.S.merges; r.lv = G.lvIn(G.S.level); return r;
}

if (process.env.OBSW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = run(j); } catch (e) { r = { err: String(e.stack || e) }; } process.send(r); }); process.send('r'); }
else {
  const kinds = arg('kinds', 'none,wall,sticky,narrow,gate,decay,even,odd,low,spikes,lift,disp,mirror,mirror1').split(','), chs = arg('ch', '6,8,10,12').split(',').map(Number), jobs = [], all = [], t0 = Date.now();
  for (let s = 1; s <= +arg('runs', 80); s++) for (const ch of chs) for (const kind of kinds) jobs.push({ s: s * 100 + ch, ch, kind, count: +arg('count', 2) });
  let live = +arg('procs', 6), errs = 0;
  for (let w = live; w > 0; w--) { const c = fork(__filename, [], { env: { ...process.env, OBSW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > +arg('budget', 500) * 1000 ? null : jobs.shift() || null); });
    c.on('exit', () => { if (!--live) report(); }); }
  function report() { console.log(`${all.length} played, ${jobs.length} not started${errs ? `, ${errs} CRASHED` : ''}\nkind       reached the boss   lost on 1/2/3   deals per level   moves per deal`);
    for (const k of kinds) { const l = all.filter(r => r.kind === k); if (!l.length) continue; const n = f => l.reduce((a, r) => a + f(r), 0), lv = n(r => r.lost ? r.lv : 3);
      console.log(`${k.padEnd(11)}${String(Math.round(100 * n(r => !r.lost) / l.length)).padStart(4)}% of ${l.length}`.padEnd(30) + [1, 2, 3].map(q => l.filter(r => r.lost === q).length).join('/').padEnd(16) + (n(r => r.deals) / Math.max(1, lv)).toFixed(1).padEnd(18) + (n(r => r.moves) / n(r => r.deals)).toFixed(1)); } }
}
