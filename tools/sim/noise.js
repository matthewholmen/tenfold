#!/usr/bin/env node
// The noise rule (Matt, Dec 27 2026: "you're fighting the temple"), tested on campaign bosses. Nothing here is in the game.
// In a boss fight every move after the first `free` ones since the last deal adds $`per` to the price of the next deal, every merge takes `disc` off,
// and each deal past the boss's limit adds $`over`, then twice that, and so on (instead of the button that sells deals and the bigger piles).
// You pay when you deal. Can't pay = the run is over.
//   node tools/sim/noise.js --make starts.json [--ch 2,4,7] [--runs 16] [--save 15]   play up to each boss and keep the board; --save: cash the bot won't spend in the shop
//   node tools/sim/noise.js --from starts.json --configs "today;15/1/3/5;12/1/4/5" [--care 0,8] [--cash 20,40] [--budget 50] [--by] [--limit 40]
// Every config plays the same boards. --care = what a dollar of price is worth to the bot's board score (0 = it doesn't know about noise). --cash replaces
// the cash it arrived with. --by = a row per chapter. RULES_HTML=… = another copy of the page.
const { fork } = require('child_process'), fs = require('fs');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), bots = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const PATCH = [['  S.fz=-1;if(C.lvl)S.mvs++;', '  S.fz=-1;S.nz=(S.nz||0)+1;if(C.lvl)S.mvs++;'], ['S.merges++;S.streak++;', 'S.merges++;S.nm=(S.nm||0)+1;S.streak++;']];
const load = seed => { const G = loadRules({ seed, patches: PATCH }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); return G; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
const kit = k => ({ cash: Math.min(60, 10 * k), items: { hammer: 1, up: 1, ...(k > 4 ? { sort: 1, swap: 1 } : {}) } }); // chapKit() in the page

// from the chapter's doors to its boss, as the campaign bot does it
function make(j) {
  const G = load(j.s * 100 + j.ch), bot = bots.BOTS.careful(j.s), r = { bought: [], choices: 0, wide: 0 }, k = kit(j.ch - 1), rnd = seeded(j.s * 71 + j.ch);
  G.campJump(j.ch - 1, 0, k.cash, k.items); let since = 0, acts = 0, tries = 0;
  for (;;) {
    settle(G); const S = G.S;
    if (S.shop) { if (S.drs) G.takeDoor(rnd() < .5 ? 0 : 1); const keep = Math.min(S.cash, j.save); S.cash -= keep; bot.shop(G, r); S.cash += keep; G.campGo(); place(G); continue; }
    if (G.bossOf(S.level)) { S.nz = S.nm = 0; return { ch: j.ch, s: j.s, boss: G.bossOf(S.level), cash: S.cash, S: JSON.stringify(S) }; }
    let lost = G.isOver(), a = null;
    if (!lost) { a = since < 60 ? bot.choose(G, r) : { type: 'deal' }; if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) lost = true; } if (++acts > 5000 || S.dealsLv > 60) lost = true; }
    if (lost) { if (++tries > 6) return null; G.campRetry(); place(G); since = acts = 0; continue; }
    since = a.type === 'deal' ? 0 : since + 1; apply(G, a);
  }
}
function fight(j) {
  const G = load(j.st.s * 977 + j.st.ch), st = j.st; G.S = JSON.parse(st.S); if (j.cash != null) G.S.cash = j.cash;
  const today = j.c === 'today', [free, per, disc, over] = today ? [] : j.c.split('/').map(Number), L0 = G.S.level, cash0 = G.S.cash;
  const price = (S = G.S) => today ? 0 : Math.max(0, Math.ceil(((S.nz || 0) - free) * per - disc * (S.nm || 0))) + (S.dealsLv >= G.par(S) ? over * 2 ** S.xd : 0);
  G.noise = today || !j.care ? null : () => G.S.level !== L0 ? 0 : (p => j.care * p + (p > G.S.cash ? 400 : 0))(price()); // bots.js takes it off the score
  const bot = bots.BOTS[j.bot](st.s), r = { bought: [], choices: 0, wide: 0 }, o = { c: j.c, care: j.care, cash: j.cash, ch: st.ch, boss: st.boss, s: st.s, cash0, deals: 0, mv: 0, paid: 0, max: 0, pn: 0, po: 0, prices: [] };
  let since = 0;
  for (;;) {
    settle(G); const S = G.S;
    if (S.level !== L0 || S.shop) { o.end = today && o.late ? 'late' : 'win'; o.left = S.cash; return o; }
    if (G.isOver() || o.deals > 40) { o.end = 'full'; return o; }
    let a = since < 60 ? bot.choose(G, r) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a || since > 150) { o.end = 'full'; return o; } }
    if (a.type === 'deal') {
      const out = S.dealsLv >= G.par(S);
      if (today) { if (out) { const c = G.xdCost(); if (G.doXd()) { o.paid += c; o.max = Math.max(o.max, c); } else o.late = 1; } }
      else { const p = price(); if (p > S.cash) { o.end = 'broke'; o.short = p - S.cash; o.bl = out ? 1 : 0; return o; } const x = out ? over * 2 ** S.xd : 0; o.pn += p - x; o.po += x; S.cash -= p; o.paid += p; o.max = Math.max(o.max, p); o.prices.push(p); if (out) S.xd++; }
      o.deals++; since = 0; apply(G, a); G.S.nz = G.S.nm = 0; // a merge the deal itself makes doesn't count
    } else { since++; if (a.type === 'move') o.mv++; apply(G, a); }
  }
}

if (process.env.NOISEW) {
  process.on('message', j => { if (!j) process.exit(0); let r; try { r = j.make ? make(j) : fight(j); } catch (e) { r = { err: e.stack }; } process.send(r || { skip: 1 }); }); process.send('r');
} else {
  const jobs = [], all = [], t0 = Date.now(), W = +arg('workers', 5); let live = W, bad = 0, skip = 0;
  if (arg('make')) for (let s = 1; s <= +arg('runs', 16); s++) for (const ch of arg('ch', '2,3,4,5,7,9,11,13').split(',')) jobs.push({ make: 1, s: s + +arg('seed', 0), ch: +ch, save: +arg('save', 0) });
  else { const st = JSON.parse(fs.readFileSync(arg('from'), 'utf8')).slice(0, +arg('limit', 1e9));
    for (const x of st) for (const c of arg('configs', 'today').split(';')) for (const care of (c === 'today' ? ['0'] : arg('care', '8').split(','))) for (const cash of arg('cash') ? arg('cash').split(',') : [null]) jobs.push({ st: x, bot: arg('bot', 'careful'), c, care: +care, cash: cash == null ? null : +cash }); }
  for (let w = 0; w < W; w++) { const p = fork(__filename, [], { env: { ...process.env, NOISEW: '1' } });
    p.on('message', m => { if (m !== 'r') { if (m.err) { if (!bad++) console.error(m.err); } else if (m.skip) skip++; else all.push(m); } p.send(Date.now() - t0 > 1000 * +arg('budget', 50) ? null : jobs.shift() || null); });
    p.on('exit', () => { if (!--live) report(); }); }
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, pc = (l, f) => (Math.round(100 * avg(l.map(x => f(x) ? 1 : 0))) + '%').padStart(5);
  function report() {
    console.log(`${all.length} done, ${jobs.length} not started, ${skip} given up, ${bad} crashed, ${Math.round((Date.now() - t0) / 1000)} s`);
    if (arg('make')) { all.sort((a, b) => a.s - b.s || a.ch - b.ch); fs.writeFileSync(arg('make'), JSON.stringify(all)); const by = {}; for (const x of all) (by[x.ch] ||= []).push(x.cash); console.log('cash at the boss: ' + Object.entries(by).map(([k, l]) => `ch ${k} $${avg(l).toFixed(0)} (${l.length})`).join(', ')); return; }
    if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(all));
    console.log('free/per/merge/over  care cash |  n    won  broke  full  late | moves a deal  deals | paid a fight  a deal  dearest | noise / past the limit | broke past the limit | $ in  $ left when won');
    const key = x => [x.c, x.care, x.cash ?? '', process.argv.includes('--by') ? x.ch : ''].join('|'), by = {}; for (const x of all) (by[key(x)] ||= []).push(x);
    for (const k of Object.keys(by).sort((a, b) => a.split('|')[3] - b.split('|')[3])) { const l = by[k], [c, care, cash, ch] = k.split('|'), w = l.filter(x => x.end === 'win');
      console.log(`${ch && 'ch ' + ch + ' '}${c}`.padEnd(21) + care.padStart(4) + cash.padStart(5) + ' |' + String(l.length).padStart(3) + '  ' + ['win', 'broke', 'full', 'late'].map(e => pc(l, x => x.end === e)).join('  ') + ' | ' + (avg(l.map(x => x.mv)) / avg(l.map(x => x.deals || 1))).toFixed(1).padStart(8) + avg(l.map(x => x.deals)).toFixed(1).padStart(11) + '  | ' + ('$' + avg(l.map(x => x.paid)).toFixed(0)).padStart(8) + ('$' + avg(l.map(x => x.paid / (x.deals || 1))).toFixed(1)).padStart(10) + ('$' + avg(l.map(x => x.max)).toFixed(0)).padStart(8) + `   | $${avg(l.map(x => x.pn)).toFixed(0)} / $${avg(l.map(x => x.po)).toFixed(0)}`.padEnd(15) + ` | ${l.filter(x => x.bl).length} of ${l.filter(x => x.end === 'broke').length}`.padEnd(12) + '| $' + avg(l.map(x => x.cash0)).toFixed(0).padEnd(5) + '$' + avg(w.map(x => x.left)).toFixed(0)); }
  }
}
