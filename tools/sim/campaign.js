#!/usr/bin/env node
// Play the Campaign with a bot, chapter after chapter, and report how each chapter goes.
// --door any|easy|hard|tray|prize|one: which of the two doors it takes: at random (default), the easier or harder boss (hardOf), the one with or without the new
// tray, or no choice (the default order, a tray or $8 from every boss). After a loss it takes the other door (--same: the same one). --table: a row per boss and act.
// --ways 9:twins,conductor/4:fire  one attempt at a chapter with that boss, from a fresh start (all trays open, no items or cash; --trays 7: only 7 open).
// --try "8:6-10/4444/9,8:6-11/4444/8" --once: one attempt at a chapter with other numbers/coins to make/deal limit, a line per variant.
//   node tools/sim/campaign.js [--runs 24] [--bot careful|greedy|sloppy] [--only 1,2,3] [--endless 2] [--budget 120] [--quiet]
// The bot plays like the page: merges after every action, the shop between chapters, extra deals in a boss fight once it's out (NOXD=1: never), retries a lost chapter (up to 6 times,
// then the chapter is forced past as if its boss was beaten, since a player would go on till it is; OLDFORCE=1: as if the boss had won, so no new tray). Level 1 (the fixed board) is played too.
// --to 10 stops after chapter 10. --only plays each listed chapter on its own, from a fresh start where the earlier bosses count as beaten (their trays
// open, no items or cash). Without it every run plays chapters 1..14 in a row (+ --endless n more). 6 worker processes;
// stops handing out runs after --budget seconds (default 100).
const { fork } = require('child_process');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal, useBattery, feedAny, clockTurn } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const MAXRETRY = process.argv.includes('--once') || process.env.ONCE ? 0 : 6; // --once: one try a chapter, for quick tuning
const COST = !process.argv.includes('--nocost') && !process.env.NOCOST; // moves raise the price of deals in boss fights (the default on dev); --nocost: the old rule
const REV = process.argv.includes('--revive') || !!process.env.REV; // --revive: pay gold to go on from a stuck board, as in the game (off here: the balance target counts chapters without it)
const TRAYS = arg('trays-bought', process.env.TRAYS || ''); // --trays-bought any | gold,forge: the bot also buys special trays (after its usual list) and places them at once
const fill = G => { let c = 0; const o = G.open(); for (const i of o) c += G.S.slots[i].length; return c / (o.length * G.CAP); };
// how many of the goal's coins the board could make right now, if every pile were sorted: a level's head start
const pot = G => { const c = {}, V = G.goalV(); for (const i of G.open()) for (const x of G.S.slots[i]) if (G.V(x)) c[G.V(x)] = (c[G.V(x)] || 0) + 1; let m = 0; for (let v = 1; v < V; v++) { m = 2 * Math.floor((c[v] || 0) / G.CAP); if (v + 1 < V) c[v + 1] = (c[v + 1] || 0) + m; } return m; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };

// play chapters from..to (1-based) for one seed; returns one record per chapter
function runJob(j) {
  if (process.env.PATCH) j.patches = JSON.parse(process.env.PATCH);
  const G0 = loadRules(), cfg = { ...G0.modeCfg('campaign'), vow: {} };
  const G = loadRules({ seed: j.s, cfg, patches: j.patches || [] });
  if (!process.env.OLDPIECES) G.setNew(1); // the pieces of notes/pieces.md, on by default on dev; OLDPIECES=1: without them
  if (j.row) { const [r, mk, lim] = j.row.split('/'); Object.assign(G.CHAPS[j.from - 1], { r: r.split('-').map(Number), mk: mk.split('').map(Number), lim: +lim }); }
  G.setMovesCost(COST ? 1 : 0); G.noise = () => G.priced() ? (p => 8 * p + (p > G.S.cash ? 400 : 0))(G.dealCost()) : 0; // the bot sees the price
  G.setLife(+(process.env.HZLIFE ?? 4)); // 4 = every level its own layout (the default on dev). HZLIFE=0: 6 merges (live), 1: some deals, 2: the level, 3: until the boss
  G.setSleep(+(process.env.SLEEP || 0)); G.setGlyphs(+(process.env.GLYPHS || 0)); // GLYPHS=1 or 2: wall glyphs, bonuses only or limits too
  G.setPools(+(process.env.POOLS ?? 1)); // bosses and obstacles drawn from the act's pools (the default on dev). POOLS=0: the fixed order (live)
  G.setPrize3(+(process.env.PRIZE3 ?? 1)); // three prizes after a boss (the default on dev). PRIZE3=0: one prize a door (live)
  G.setTwoWay(+(process.env.TWOWAY || 0)); // TWOWAY=1: with two-way trays (the default on dev)
  G.newState(); settle(G);
  if (j.from > 1) { // as if the earlier bosses were beaten: six trays, a reward tray each
    G.S.open = 6; G.S.level = 3;
    for (let c = 1; c < j.from; c++) { G.S.level = (c - 1) * G.CHL + G.CHL; G.endChap([], true); G.skipPrize(); place(G); }
    if (j.kit) { G.S.cash = Math.min(60, 10 * (j.from - 1)); Object.assign(G.S.items, { hammer: 1, up: 1 }, j.from > 5 ? { sort: 1, swap: 1 } : {}); G.S.shop ||= null; } // what a player has by then (chapKit() in the page)
    delete G.S.drs; delete G.S.dr; G.S.ck = null; G.S.ck = JSON.stringify(G.S); // retry = this chapter's start
    G.S.level = (j.from - 1) * G.CHL + 1; // endChap already dealt the opening board: back to the checkpoint
    G.campRetry(); place(G);
    if (j.boss) { const p = G.wayOf().slice(), n = p.indexOf(j.boss, j.from); if (n >= 0) p[n] = p[j.from - 1]; p[j.from - 1] = j.boss; G.S.pt = p; if (G.S.pl) G.S.pl = G.S.pl.map((x, k) => x && { ...x, b: p[k] }); if (j.trays) { G.S.open = j.trays; } G.S.ck = JSON.stringify(G.S); }
  }
  const bot = BOTS[j.bot](j.s), recs = [], r = { bought: [], choices: 0, wide: 0 };
  const newRec = () => ({ ch: G.chIdx(G.S.level), att: 1, lost: [], forced: 0, deals: [], beat: 0, fills: [], cash: 0, items: 0, open: 0, xd: 0, all: 0, l3: null });
  const drnd = seeded(j.s * 71 + 5);
  const door = () => { // the choice, and the other one after a loss
    const S = G.S, d = S.drs; if (!d) return; cur.two = 1;
    if (j.door === 'one') { delete S.drs; return; }
    const h = d.map(x => G.hardOf(x.b)), t = d.findIndex(x => x.w === 'groove'), any = drnd() < .5 ? 0 : 1;
    let n = j.door === 'easy' ? (h[0] === h[1] ? any : h[0] < h[1] ? 0 : 1) : j.door === 'hard' ? (h[0] === h[1] ? any : h[0] > h[1] ? 0 : 1)
      : t >= 0 && j.door === 'tray' ? t : t >= 0 && j.door === 'prize' ? 1 - t : any;
    if (cur.dn != null) n = j.same ? cur.dn : 1 - cur.dn; cur.dn = n;
    cur.ds = d[n]; G.takeDoor(n); if (!G.S.pl && new Set(G.wayOf()).size < 11 || G.bossOf(G.S.level + 3) !== cur.ds.b) throw Error('path'); };
  let hs = null, cur = newRec(), acts = 0, since = 0; // since = moves since the last deal: after 60 the bot deals (it can shuffle forever)
  for (;;) {
    settle(G);
    const S = G.S;
    if (S.shop) { if (S.prz) { const l = S.prz.l, w = process.env.PRIZE || 'tray', t = l.indexOf('groove'); cur.pz = l.join(); G.takePrize(t >= 0 && w === 'tray' ? t : w === 'gold' && l.some(x => typeof x === 'number') ? l.findIndex(x => typeof x === 'number') : drnd() * l.length | 0); place(G); } door(); const keep = COST ? Math.min(S.cash, 15) : 0; S.cash -= keep; bot.shop(G, r); if (TRAYS) S.shop.offers.forEach((k, n) => { if (G.trayKey(k) && (TRAYS === 'any' || TRAYS.split(',').includes(G.trayKey(k)))) if (G.doBuy(n)) cur.bt = (cur.bt || 0) + 1; }); G.S.cash += keep; if (S.shop.bt) G.campGo(); else S.shop = null; place(G); for (const k of S.tb.slice()) { const o = G.open().filter(G.canPlace); if (!o.length) break; const t = JSON.stringify(G.S), i = o.reduce((a, b) => S.slots[b].length < S.slots[a].length ? b : a); G.doPlace(k, i); if (G.isOver()) G.S = JSON.parse(t); } continue; } // between chapters: leaving the shop deals the next board
    if (G.chIdx(S.level) >= j.to || Date.now() > j.deadline) break;
    if (!canDeal(G)) { useBattery(G); settle(G); if (!canDeal(G) && G.isOver(1)) { feedAny(G); settle(G); } if (G.S.shop) continue; }
    let lost = G.clocked() && !!G.S.over || G.isOver(), a = null;
    if (!lost) {
      a = since < 60 ? bot.choose(G, r) : { type: 'deal' };
      if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) lost = true; }
      if (a?.type === 'deal' && !G.canPay()) { lost = true; cur.broke = (cur.broke || 0) + 1; }
      if (S.dealsLv > 60 || ++acts > 20000) lost = true; // a run-away level counts as lost
    }
    if (lost && REV && G.isOver() && G.canRevive()) { G.doRevive(); cur.rev = (cur.rev || 0) + 1; since = 0; continue; }
    if (lost) {
      (cur.tr ||= []).push([G.bossOf(G.chIdx(S.level) * G.CHL + G.CHL), G.lvIn(S.level) + 1]);
      cur.l3 = null;
      cur.lost.push(G.lvIn(S.level) + 1);
      if (++cur.att > (j.boss ? 0 : MAXRETRY) + 1) { cur.att--; cur.forced = 1; G.campRetry(); if (process.env.OLDFORCE) G.campForce(); else { G.S.level = G.chIdx(G.S.level) * G.CHL + G.CHL; G.endChap([], true); G.S.over = false; } place(G); recs.push(cur); cur = newRec(); }
      else { G.campRetry(1); place(G); }
      acts = 0; since = 0; continue;
    }
    const nOb = G.lvIn(S.level) === 2 ? S.hz.filter(h => h && !h.b).length + S.ice.filter(x => x > 0).length : -1; // obstacles that can break, on level 3
    if (nOb >= 0) { if (!cur.l3) cur.l3 = { m: S.merges, n: nOb, left: nOb, gone: [] }; if (nOb < cur.l3.left) { cur.l3.gone.push(S.merges - cur.l3.m); cur.l3.left = nOb; } cur.l3.end = S.merges - cur.l3.m; }
    if (a.k === 'all') cur.all++;
    if (!hs || hs.l !== S.level || hs.att !== cur.att) hs = { l: S.level, att: cur.att, p: pot(G), n: G.goalN(), m0: S.merges, mv: 0 };
    if (a.type !== 'deal') hs.mv++;
    const before = { level: S.level, deals: S.dealsLv, par: G.par(S) }, isDeal = a.type === 'deal';
    if (isDeal && G.canXd() && S.dealsLv >= before.par && !process.env.NOXD && G.doXd()) { cur.xd++; before.par++; } // out of deals in a boss fight: buy one more
    if (isDeal) cur.fills.push(fill(G));
    since = isDeal ? 0 : since + 1;
    const hz0 = G.S.hz.map(h => h && h.t);
    if (G.clocked()) { if (clockTurn(G, a) === 'wait') { since = 0; continue; } } else apply(G, a);
    if (G.lvIn(before.level) < 3) { const o = cur.ob ||= [0, 0, 0]; if (isDeal) o[0]++; G.S.hz.forEach((h, i) => { if (h && (!h.b || h.x) && !G.isTrap(h)) { if (isDeal) o[1]++; if (h.t !== hz0[i]) o[2]++; } }); }
    if (G.S.level !== before.level) {
      (cur.hs ||= [])[G.lvIn(before.level)] = { p: hs.p, n: hs.n, m: G.S.merges - hs.m0, mv: hs.mv, d: before.deals + (isDeal ? 1 : 0) };
      cur.deals[G.lvIn(before.level)] = before.deals + (isDeal ? 1 : 0);
      if (G.chIdx(G.S.level) !== G.chIdx(before.level)) { // the boss is done
        (cur.tr ||= []).push([G.bossOf(before.level), 0]);
        cur.beat = (before.deals + (isDeal ? 1 : 0)) <= before.par || !before.par ? 1 : 0; cur.cash = G.S.cash; cur.items = G.itemsHeld(); cur.open = G.S.open + G.S.pick.length;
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
    process.send({ recs: recs.map(r => ({ ...r, key: j.key })) });
  });
  process.send('r');
} else {
  const only = arg('only', ''), cs = only ? only.split(',').map(Number) : null, to = +arg('to', 14) + +arg('endless', 0), bot = arg('bot', 'careful');
  const budget = +arg('budget', 100), t0 = Date.now(), deadline = t0 + budget * 1000, jobs = [], all = [], door = arg('door', 'any'), same = process.argv.includes('--same');
  for (let s = 1 + +arg('seed', 0); s <= +arg('runs', 24) + +arg('seed', 0); s++) {
    if (arg('try')) for (const t of arg('try').split(',')) { const [c, row] = t.split(':'); jobs.push({ s, from: +c, to: +c, bot, door, kit: 1, row, key: t }); }
    else if (arg('ways')) for (const w of arg('ways').split('/')) { const [c, bs] = w.split(':'); for (const boss of bs.split(',')) jobs.push({ s, from: +c, to: +c, bot, door, boss, trays: +arg('trays', 0) }); }
    else if (cs) for (const c of cs) jobs.push({ s, from: c, to: c, bot, door, same, kit: 1 });
    else jobs.push({ s, from: 1, to, bot, door, same });
  }
  jobs.forEach(j => j.deadline = deadline);
  let live = +arg('procs', 6), errs = 0, total = jobs.length;
  for (let w = live; w > 0; w--) {
    const c = fork(__filename, [], { env: { ...process.env, CAMPW: '1', ONCE: MAXRETRY ? '' : '1', NOCOST: COST ? '' : '1', REV: REV ? '1' : '', TRAYS } });
    c.on('message', m => {
      if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(...m.recs); }
      c.send(Date.now() > deadline ? null : jobs.shift() || null);
    });
    c.on('exit', () => { if (!--live) report(); });
  }
  function report() {
    { const [d, n, k] = [0, 1, 2].map(q => all.reduce((a, r) => a + (r.ob?.[q] || 0), 0)); if (d) console.log(`obstacles that dropped in: ${(n / d).toFixed(2)} on the board at a deal, one came every ${(d / k).toFixed(1)} deals and lay there for ${(n / k).toFixed(1)}; cleared ${Math.round(100 * all.filter(r => !r.forced).length / all.length)}% of ${all.length}`); }
    if (arg('try')) { const by = {}; for (const r of all) (by[r.key] ||= []).push(r); // one line per variant
      console.log(`${all.length} attempts, ${jobs.length} not started, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `, ${errs} CRASHED` : ''}\nvariant               cleared  lost on L1/L2/L3/boss (broke)   merges per level`);
      for (const k of arg('try').split(',')) { const l = by[k] || [], m = x => { const a = l.map(r => r.hs?.[x]?.m).filter(y => y != null).sort((p, q) => p - q); return a.length ? a[a.length >> 1] : '-'; };
        console.log(`${k.padEnd(22)}${String(Math.round(100 * l.filter(r => !r.forced).length / l.length)).padStart(4)}%    ${[1, 2, 3, 4].map(n => l.filter(r => r.lost[0] === n).length).join('/')} (${l.reduce((a, r) => a + (r.broke || 0), 0)})`.padEnd(62) + [0, 1, 2, 3].map(m).join('/')); }
      return; }
    if (arg('ways')) { const t = {}; for (const r of all) { const e = t[`${r.ch + 1}:${r.tr[0][0]}`] ||= [0, 0, [0, 0, 0, 0], 0]; e[0]++; if (r.forced) e[2][r.tr[0][1] - 1]++; else { e[1]++; e[3] += r.beat; } }
      console.log(`${all.length} attempts, ${jobs.length} not started, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `, ${errs} CRASHED` : ''}`);
      for (const [k, e] of Object.entries(t).sort((a, b) => a[0].split(':')[0] - b[0].split(':')[0] || b[1][1] / b[1][0] - a[1][1] / a[1][0])) console.log(`${k.padEnd(14)} cleared ${String(Math.round(100 * e[1] / e[0])).padStart(3)}% of ${e[0]}, in time ${e[3]}, lost on level ${e[2].join('/')}`); return; }
    const G = loadRules(); if (!process.env.OLDPIECES) G.setNew(1); const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)] : '-'; };
    const pc = (n, d) => d ? String(Math.round(100 * n / d)).padStart(3) + '%' : '  - ';
    console.log(`bot ${bot}; ${total - jobs.length} of ${total} runs started, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `; ${errs} runs crashed` : ''}`);
    console.log('ch boss       range   runs  1st-try  tries  forced  boss<=lim  deals/level (par 5, boss lim)   fill  cash  items  broke  lost on L1/L2/L3/L4');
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
        + avg(rs.map(r => r.items)).toFixed(1).padStart(6) + String(rs.reduce((a, r) => a + (r.broke || 0), 0)).padStart(7) + '   ' + lost.join('/'));
    }
    if (process.argv.includes('--l3')) for (const k of Object.keys(by).map(Number).sort((a, b) => a - b)) { // how the obstacle level goes
      const l = by[k].map(r => r.l3).filter(Boolean); if (!l.length || k < 1) continue; const av = f => (l.reduce((a, x) => a + f(x), 0) / l.length).toFixed(1);
      console.log(`  ch ${k + 1}: can break ${av(x => x.n)}, still there before the last merge ${av(x => x.left)}, merges in the level ${av(x => x.end + 1)}; Sort all used ${(by[k].reduce((a, r) => a + r.all, 0) / by[k].length).toFixed(2)}`); }
    if (process.argv.includes('--head')) { console.log('head start: levels where the board could already make the whole goal / over in 1 merge or without a deal; median merges, moves');
      for (const k of Object.keys(by).map(Number).sort((a, b) => a - b)) console.log(`  ch ${String(k + 1).padStart(2)}  ` + [0, 1, 2, 3].map(l => { const h = by[k].map(r => r.hs?.[l]).filter(Boolean); return h.length ? `L${l + 1} ${pc(h.filter(x => x.p >= x.n).length, h.length)}/${pc(h.filter(x => x.m <= 1 || !x.d).length, h.length)} ${med(h.map(x => x.m))}, ${med(h.map(x => x.mv))}`.padEnd(24) : ''; }).join('')); }
    if (process.argv.includes('--table')) { const t = {}; for (const r of all) for (const [b, l] of r.tr || []) { const e = t[`${b}@${r.ch < 14 ? G.chap(r.ch * 4 + 1).a : 4}`] ||= [0, 0, 0, 0]; e[0]++; if (l) e[1]++; if (l === 3) e[2]++; if (l === 4) e[3]++; }
      console.log('boss@act: chapter lost (on level 3 / on the boss), tries: ' + Object.entries(t).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]).map(([k, e]) => `${k} ${pc(e[1], e[0]).trim()} (${e[2]}/${e[3]}) ${e[0]}`).join(', ')); }
    console.log(`tries for the chapters played: ${(all.reduce((a, r) => a + r.att, 0) / all.length).toFixed(2)} a chapter, ${pc(all.filter(r => r.att === 1 && !r.forced).length, all.length).trim()} first try, ${pc(all.filter(r => r.forced).length, all.length).trim()} forced`);
    if (REV) console.log(`revived: ${all.filter(r => r.rev).length} of ${all.length} chapters, ${all.reduce((a, r) => a + (r.rev || 0), 0)} times`);
    if (TRAYS) console.log(`special trays bought: ${all.reduce((a, r) => a + (r.bt || 0), 0)} in ${all.length} chapters`);
    console.log('first-try clear by act: ' + [1, 2, 3].map(a => `act ${a} ${pc(act[a][0], act[a][1]).trim()}`).join(', '));
  }
}
