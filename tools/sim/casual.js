#!/usr/bin/env node
// Casual: its rules, then how far a bot gets on one life and how often a hammer comes.
//   node tools/sim/casual.js [--runs 24] [--bot careful|sloppy|greedy] [--to 14] [--trays 1]
// Stops after --budget seconds (55); --procs worker processes (6), so split a comparison: a few runs side by side with --procs 2 or 3.
// --trays: CASTRAY, how many trays more than the campaign (0 can't be asked for here: edit it). --rules: only the rules.
const { fork } = require('child_process');
const { loadRules, rulesSource } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const make = (seed, step) => { const G0 = loadRules(); const G = loadRules({ seed, cfg: { ...G0.modeCfg('casual'), vow: {} }, patches: step ? [[/CASTRAY=\d/.exec(rulesSource())[0], `CASTRAY=${step}`]] : [] });
  // everything the campaign can have switched on, as on dev: none of it may reach Casual
  G.setNew(1); G.setLife(0); G.setPools(0); G.setMovesCost(1); G.setPrize3(1); G.setGlyphs(2); G.setSleep(1); G.setKit({ fr: 'sly', uses: 3, bag: ['hammer', 'all'] }); return G; };

function run(j) {
  const G = make(j.s, j.step), bot = BOTS[j.bot](j.s), r = { bought: [], choices: 0, wide: 0 }, out = { ch: [], used: 0 };
  G.newState(1); settle(G);
  let since = 0, acts = 0, deals = 0, lv = G.S.level, bh = 0;
  const rec = () => out.ch[G.chIdx(lv)] ||= { deals: [], ham: 0, lost: 0 };
  while (acts++ < 60000) {
    settle(G);
    if (G.S.level !== lv) { rec().deals.push(deals); rec().sc = G.S.score; rec().ham = G.S.items.hammer + out.used; lv = G.S.level; deals = 0; }
    if (G.S.shop || G.S.prz || G.S.drs || G.S.pick.length) throw Error('a stop between chapters');
    if (Object.entries(G.S.items).some(([k, n]) => n && k !== 'hammer') || G.S.cash || G.S.ench.some(Boolean) || G.S.charms.length) throw Error('something that is not in Casual: ' + JSON.stringify(G.S.items));
    if (G.chIdx(G.S.level) >= j.to || deals > 400 || Date.now() > j.deadline) { out.cut = Date.now() > j.deadline; break; }
    if (G.isOver()) { rec().lost = 1; out.lost = G.S.level; break; }
    let a = since < 60 ? bot.choose(G, r) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) { rec().lost = 1; out.lost = G.S.level; break; } }
    if (a.type === 'item') out.used++;
    if (a.type === 'deal') { deals++; since = 0; } else since++;
    apply(G, a);
  }
  out.sc = G.S.score; out.end = G.S.level; return out;
}
function rules() {
  let bad = 0; const ok = (x, t) => { if (!x) bad++; console.log((x ? 'ok   ' : 'BAD  ') + t); };
  const G = make(3); G.newState(1); const S = () => G.S;
  ok(G.par(S()) === 0 && G.overtime(S()) === 0, 'no deal limit');
  ok(S().pl[1].b === 'bees' && new Set(S().pl.map(x => x.b)).size === S().pl.length, 'the Hive is the second boss, no boss twice');
  S().level = 4; ok(G.par(S()) === 0 && !G.priced(), 'none at a boss, and a deal there is free'); S().level = 2;
  const n = S().nh; S().score = n; G.earnHam(); ok(S().items.hammer === 2 && S().nf === n && S().nh > n, 'enough points: a hammer, and a new step');
  S().score = S().nh * 3; G.earnHam(); ok(S().nh > S().score, 'a lot of points at once: all the hammers they are worth');
  const o = S().open, b = S().slots.map(s => s.length); S().level = 4; S().dealsLv = 99; S().mk = 99; G.campUps([]);
  ok(S().level === 5 && S().open === o + 1 && !S().pick.length && !S().shop, 'a boss after 99 deals: beaten, a new tray, straight on');
  ok(G.takeGems().length === 0, 'no gems');
  const c = JSON.parse(S().ck); S().score += 500; S().items.hammer = 9; S().over = true; G.campRetry(1);
  ok(S().score === c.score && S().items.hammer === c.items.hammer && S().nh === c.nh && S().level === 5, 'a retry: the score and hammers from the start of the chapter');
  return bad;
}
module.exports = { make };
if (process.env.CASW) { process.on('message', j => { if (!j) process.exit(0); let o; try { o = run(j); } catch (e) { o = { err: String(e.stack) }; } process.send(o); }); process.send('r'); }
else if (require.main === module) {
  const bad = rules(); if (process.argv.includes('--rules')) process.exit(bad ? 1 : 0);
  const runs = +arg('runs', 24), deadline = Date.now() + +arg('budget', 55) * 1000, jobs = Array.from({ length: runs }, (_, s) => ({ s: s + 1, bot: arg('bot', 'careful'), to: +arg('to', 14), step: +arg('trays', 0), deadline })), all = [];
  const procs = +arg('procs', 6); let live = procs; for (let w = 0; w < procs; w++) { const c = fork(__filename, [], { env: { ...process.env, CASW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) console.log(m.err); else all.push(m); } c.send(Date.now() > deadline ? null : jobs.shift() || null); }); c.on('exit', () => { if (!--live) report(); }); }
  function report() { const med = a => a.sort((x, y) => x - y)[a.length >> 1];
    console.log(`${all.length} runs (${all.filter(x => x.cut).length} cut off by the clock, ${jobs.length} not started); median score ${med(all.map(x => x.sc))}, median end: chapter ${(med(all.map(x => x.end)) - 1) / 4 + 1 | 0}; ${all.filter(x => x.lost).length} lost, ${(all.reduce((a, x) => a + x.used, 0) / all.length).toFixed(1)} hammers used a run`);
    for (let k = 0; k < 20; k++) { const l = all.map(x => x.ch[k]).filter(Boolean); if (!l.length) break;
      console.log(`ch ${String(k + 1).padStart(2)}  reached ${String(l.length).padStart(3)}  lost here ${String(Math.round(100 * l.filter(x => x.lost).length / l.length)).padStart(3)}%  hammers earned so far ${(l.reduce((a, x) => a + x.ham, 0) / l.length).toFixed(1).padStart(5)}  deals a level ${[0, 1, 2, 3].map(q => { const d = l.map(x => k ? x.deals[q] : x.deals[q - 1]).filter(x => x != null); return d.length ? med(d) : '-'; }).join('/')}`); } }
}
