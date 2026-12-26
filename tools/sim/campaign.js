#!/usr/bin/env node
// Play the Campaign with a bot, chapter after chapter, and report how each chapter goes.
//   node tools/sim/campaign.js [--runs 24] [--bot careful|greedy|sloppy] [--only 1,2,3] [--endless 2] [--budget 120] [--quiet]
// The bot plays like the page: merges after every action, the shop between chapters, extra deals in a boss fight once it's out (NOXD=1: never), retries a lost chapter (up to 6 times,
// then the chapter is forced past, as if its boss had run you out of deals). Level 1 (the fixed board) is played too.
// --to 10 stops after chapter 10. --only plays each listed chapter on its own, from a fresh start where the earlier bosses count as beaten (their trays
// open, no items or cash). Without it every run plays chapters 1..14 in a row (+ --endless n more). 6 worker processes;
// stops handing out runs after --budget seconds (default 100).
const { fork } = require('child_process');
const { loadRules } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const MAXRETRY = 6;
const fill = G => { let c = 0; const o = G.open(); for (const i of o) c += G.S.slots[i].length; return c / (o.length * G.CAP); };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };

// play chapters from..to (1-based) for one seed; returns one record per chapter
function runJob(j) {
  if (process.env.PATCH) j.patches = JSON.parse(process.env.PATCH);
  const G0 = loadRules(), cfg = { ...G0.modeCfg('campaign'), vow: {} };
  const G = loadRules({ seed: j.s, cfg, patches: j.patches || [] });
  G.newState(); settle(G);
  if (j.from > 1) { // as if the earlier bosses were beaten: six trays, a reward tray each
    G.S.open = 6; G.S.level = 3;
    for (let c = 1; c < j.from; c++) { G.S.level = (c - 1) * G.CHL + G.CHL; G.endChap([], true); place(G); }
    G.S.ck = null; G.S.ck = JSON.stringify(G.S); // retry = this chapter's start
    G.S.level = (j.from - 1) * G.CHL + 1; // endChap already dealt the opening board: back to the checkpoint
    G.campRetry(); place(G);
  }
  const bot = BOTS[j.bot](j.s), recs = [], r = { bought: [], choices: 0, wide: 0 };
  const newRec = () => ({ ch: G.chIdx(G.S.level), att: 1, lost: [], forced: 0, deals: [], beat: 0, fills: [], cash: 0, items: 0, open: 0, xd: 0, all: 0, l3: null });
  let cur = newRec(), acts = 0, since = 0; // since = moves since the last deal: after 60 the bot deals (it can shuffle forever)
  for (;;) {
    settle(G);
    const S = G.S;
    if (S.shop) { bot.shop(G, r); if (S.shop.bt) G.campGo(); else S.shop = null; place(G); continue; } // between chapters: leaving the shop deals the next board
    if (G.chIdx(S.level) >= j.to || Date.now() > j.deadline) break;
    let lost = G.isOver(), a = null;
    if (!lost) {
      a = since < 60 ? bot.choose(G, r) : { type: 'deal' };
      if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) lost = true; }
      if (S.dealsLv > 60 || ++acts > 20000) lost = true; // a run-away level counts as lost
    }
    if (lost) {
      cur.l3 = null;
      cur.lost.push(G.lvIn(S.level) + 1);
      if (++cur.att > MAXRETRY + 1) { cur.att--; cur.forced = 1; G.campRetry(); G.campForce(); place(G); recs.push(cur); cur = newRec(); }
      else { G.campRetry(); place(G); }
      acts = 0; since = 0; continue;
    }
    const nOb = G.lvIn(S.level) === 2 ? S.hz.filter(h => h && !h.b).length + S.ice.filter(x => x > 0).length : -1; // obstacles that can break, on level 3
    if (nOb >= 0) { if (!cur.l3) cur.l3 = { m: S.merges, n: nOb, left: nOb, gone: [] }; if (nOb < cur.l3.left) { cur.l3.gone.push(S.merges - cur.l3.m); cur.l3.left = nOb; } cur.l3.end = S.merges - cur.l3.m; }
    if (a.k === 'all') cur.all++;
    const before = { level: S.level, deals: S.dealsLv, par: G.par(S) }, isDeal = a.type === 'deal';
    if (isDeal && G.canXd() && S.dealsLv >= before.par && !process.env.NOXD && G.doXd()) { cur.xd++; before.par++; } // out of deals in a boss fight: buy one more
    if (isDeal) cur.fills.push(fill(G));
    since = isDeal ? 0 : since + 1;
    apply(G, a);
    if (G.S.level !== before.level) {
      cur.deals[G.lvIn(before.level)] = before.deals + (isDeal ? 1 : 0);
      if (G.chIdx(G.S.level) !== G.chIdx(before.level)) { // the boss is done
        cur.beat = (before.deals + (isDeal ? 1 : 0)) <= before.par ? 1 : 0; cur.cash = G.S.cash; cur.items = G.itemsHeld(); cur.open = G.S.open + G.S.pick.length;
        recs.push(cur); cur = newRec(); acts = 0;
      }
    }
  }
  return recs;
}

if (process.env.CAMPW) {
  process.on('message', j => {
    if (!j) process.exit(0);
    let recs = []; try { recs = runJob(j); } catch (e) { process.send({ err: String(e.stack || e), j }); }
    process.send({ recs });
  });
  process.send('r');
} else {
  const only = arg('only', ''), cs = only ? only.split(',').map(Number) : null, to = +arg('to', 14) + +arg('endless', 0), bot = arg('bot', 'careful');
  const budget = +arg('budget', 100), t0 = Date.now(), deadline = t0 + budget * 1000, jobs = [], all = [];
  for (let s = 1; s <= +arg('runs', 24); s++) {
    if (cs) for (const c of cs) jobs.push({ s, from: c, to: c, bot });
    else jobs.push({ s, from: 1, to, bot });
  }
  jobs.forEach(j => j.deadline = deadline);
  let live = 6, errs = 0, total = jobs.length;
  for (let w = 0; w < 6; w++) {
    const c = fork(__filename, [], { env: { ...process.env, CAMPW: '1' } });
    c.on('message', m => {
      if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(...m.recs); }
      c.send(Date.now() > deadline ? null : jobs.shift() || null);
    });
    c.on('exit', () => { if (!--live) report(); });
  }
  function report() {
    const G = loadRules(), med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : '-'; };
    const pc = (n, d) => d ? String(Math.round(100 * n / d)).padStart(3) + '%' : '  - ';
    console.log(`bot ${bot}; ${total - jobs.length} of ${total} runs started, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `; ${errs} runs crashed` : ''}`);
    console.log('ch boss       range   runs  1st-try  tries  forced  boss<=lim  deals/level (par 5, boss lim)   fill  cash  items  xdeal  lost on L1/L2/L3/L4');
    const by = {}; for (const r of all) (by[r.ch] ||= []).push(r);
    const act = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
    for (const k of Object.keys(by).map(Number).sort((a, b) => a - b)) {
      const rs = by[k], c = G.chap(k * G.CHL + 1), ok = rs.filter(r => !r.forced), first = rs.filter(r => r.att === 1 && !r.forced).length;
      const lost = [1, 2, 3, 4].map(l => rs.reduce((a, r) => a + r.lost.filter(x => x === l).length, 0));
      const dl = [0, 1, 2, 3].map(l => med(ok.map(r => r.deals[l]))), fl = rs.flatMap(r => r.fills), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
      if (k < 14) { act[c.a][0] += first; act[c.a][1] += rs.length; }
      console.log(String(k + 1).padStart(2) + ' ' + c.b.padEnd(10) + `${c.r[0]}-${c.r[1]}`.padEnd(7) + String(rs.length).padStart(5) + pc(first, rs.length).padStart(9)
        + (avg(rs.map(r => r.att)).toFixed(1)).padStart(8) + pc(rs.filter(r => r.forced).length, rs.length).padStart(8) + pc(ok.filter(r => r.beat).length, ok.length).padStart(10)
        + ('  ' + dl.join('/') + ` (${c.lim})`).padEnd(31) + (Math.round(100 * avg(fl)) + '%').padStart(5) + ('$' + Math.round(avg(rs.map(r => r.cash)))).padStart(6)
        + avg(rs.map(r => r.items)).toFixed(1).padStart(6) + avg(rs.map(r => r.xd)).toFixed(1).padStart(7) + '   ' + lost.join('/'));
    }
    if (process.argv.includes('--l3')) for (const k of Object.keys(by).map(Number).sort((a, b) => a - b)) { // how the obstacle level goes
      const l = by[k].map(r => r.l3).filter(Boolean); if (!l.length || k < 1) continue; const av = f => (l.reduce((a, x) => a + f(x), 0) / l.length).toFixed(1);
      console.log(`  ch ${k + 1}: can break ${av(x => x.n)}, still there before the last merge ${av(x => x.left)}, merges in the level ${av(x => x.end + 1)}; Sort all used ${(by[k].reduce((a, r) => a + r.all, 0) / by[k].length).toFixed(2)}`); }
    console.log('first-try clear by act: ' + [1, 2, 3].map(a => `act ${a} ${pc(act[a][0], act[a][1]).trim()}`).join(', '));
  }
}
