#!/usr/bin/env node
// Ways to soften Sticky (Matt, Dec 29 2026: one that lands on mixed coins is lost for the whole level). The careful bot plays levels 1 to 3 of a chapter with
// the same dice each time and --count (1) Sticky trays, drawn anew each level on whatever lies there, as layRoom() does.
//   node tools/sim/sticky.js [--runs 60] [--ch 6,8,10,12] [--count 1] [--kinds none,now,…] [--budget 500] [--procs 6]
// dead = levels whose Sticky tray held a mixed pile from start to end, never merged or emptied.
const { fork } = require('child_process');
const { loadRules } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
const LET = "refill();reveal();fixFire();\n  msg.push(...track({merged,thawed}),...levelUps(r));unspike();", EVERY = q => [LET, `for(const i of open()){const h=S.hz[i];if(h?.t==='sticky'&&h.n&&!r.includes(i)&&(h.w=(h.w||0)+r.length)>=${q}){h.n=0;h.w=0}}` + LET];
const DEAL = ["const dealable=(i,st=S)=>", "const dealable=(i,st=S)=>st.hz[i]?.t!=='sticky'&&"];
const KINDS = { none: [], now: [], // now = the game as it is
  loose: [], // what lies there when it comes is still loose; only what you move in sticks
  ice3: [], ice6: [], // breaks after 3 or 6 merges anywhere, then it's gone for the level
  let1: [EVERY(1)], let2: [EVERY(2)], let3: [EVERY(3)], // every 1st, 2nd or 3rd merge somewhere else loosens the coins; the tray stays Sticky
  nodeal: [DEAL], nodealloose: [DEAL] }; // deals never land there

function run({ s, ch, kind, count }) {
  const G = loadRules({ seed: s, patches: [['const OBSP=[.4,.4,.3,.4]', 'const OBSP=[-1,-1,-1,-1]'], ["if(st==='haz')placeObs(msg,r);", "if(st==='haz');"], ...KINDS[kind]] });
  G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.campJump(ch - 1, 0, 0, {}); place(G); G.S.shop = null; delete G.S.drs; delete G.S.dr;
  G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); settle(G);
  let x = s * 7919 + 13, at = -1, dead = 0, n0 = 0, lv0 = -1, live = 0;
  const lay = () => { // dice of its own, so the deals stay the same as without it
    G.S.hz = G.S.hz.map(() => null); live = 0; lv0 = G.S.level; if (kind === 'none') return;
    G.setRng(() => (x = (x * 48271) % 2147483647) / 2147483647);
    for (let q = 0; q < count; q++) { const was = G.S.hz.slice(); G.dropObs('sticky'); const i = G.S.hz.findIndex((h, n) => h && !was[n]); if (i < 0) continue; const h = G.S.hz[i], ice = /^ice(\d)/.exec(kind);
      Object.assign(h, ice ? { b: 0, lv: +ice[1] } : { b: 1, lv: 0 }); if (/loose/.test(kind)) h.n = 0; at = i; n0++; live = new Set(G.S.slots[i].map(G.V)).size > 1 ? 1 : 0; }
    G.setRng(G.rng); };
  lay();
  const bot = BOTS.careful(s), r = { kind, ch, lost: 0, deals: 0 }; let since = 0;
  const mixed = () => { if (live && (!G.S.hz[at] || !G.S.hz[at].n || new Set(G.S.slots[at].map(G.V)).size < 2)) live = 0; };
  for (let n = 0; n < 6000; n++) {
    settle(G); if (G.S.level !== lv0) { dead += live; if (G.lvIn(G.S.level) === 3 || G.S.shop) { live = 0; break; } lay(); settle(G); }
    if (G.isOver() || G.S.dealsLv > 60) { r.lost = G.lvIn(G.S.level) + 1; break; }
    let a = since < 60 ? bot.choose(G, { choices: 0, wide: 0 }) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) { r.lost = G.lvIn(G.S.level) + 1; break; } }
    if (a.type === 'deal') { r.deals++; since = 0; } else since++;
    const l = G.S.level; apply(G, a); if (G.S.level === l) mixed();
  }
  dead += live; return { ...r, dead, n0, lv: r.lost ? r.lost - 1 : 3 };
}

if (process.env.STW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = run(j); } catch (e) { r = { err: String(e.stack || e) }; } process.send(r); }); process.send('r'); }
else {
  const kinds = arg('kinds', Object.keys(KINDS).join()).split(','), chs = arg('ch', '6,8,10,12').split(',').map(Number), jobs = [], all = [], t0 = Date.now();
  for (let s = 1; s <= +arg('runs', 60); s++) for (const ch of chs) for (const kind of kinds) jobs.push({ s: s * 100 + ch, ch, kind, count: +arg('count', 1) });
  let live = +arg('procs', 6), errs = 0;
  for (let w = live; w > 0; w--) { const c = fork(__filename, [], { env: { ...process.env, STW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > +arg('budget', 500) * 1000 ? null : jobs.shift() || null); });
    c.on('exit', () => { if (!--live) report(); }); }
  function report() { console.log(`${all.length} played, ${jobs.length} not started${errs ? `, ${errs} CRASHED` : ''}\nkind         reached the boss   lost on 1/2/3   deals per level   dead trays`);
    for (const k of kinds) { const l = all.filter(r => r.kind === k); if (!l.length) continue; const n = f => l.reduce((a, r) => a + f(r), 0);
      console.log(`${k.padEnd(13)}${String(Math.round(100 * n(r => !r.lost) / l.length)).padStart(4)}% of ${l.length}`.padEnd(32) + [1, 2, 3].map(q => l.filter(r => r.lost === q).length).join('/').padEnd(16) + (n(r => r.deals) / Math.max(1, n(r => r.lv))).toFixed(1).padEnd(18) + (n(r => r.n0) ? Math.round(100 * n(r => r.dead) / n(r => r.n0)) + '%' : '')); } }
}
