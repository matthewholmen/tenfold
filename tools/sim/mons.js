#!/usr/bin/env node
// Silly Mon and Insane Mon (notes/mons.md), a sketch: how often would they come? Nothing here is in the game, and the visits change nothing: the bots play levels 1–3
// of a chapter by the game's own rules, every action is noted, and the ring of ten stones is worked out afterwards.
//   node tools/sim/mons.js [--runs 12] [--ch 2,5,8,11] [--rule 20/5,24/6]   (more than 20 moves = violet / 5 merges = gold) [--budget 90]
const { fork } = require('child_process');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal } = require('./play.js'), { BOTS } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };

// one chapter up to its boss: a list of levels, each a list of actions [is it a deal?, merges it gave]
function play(j) {
  const G = loadRules({ seed: j.s * 100 + j.ch }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setPools(1); G.setPrize3(1); G.setLife(4);
  const bot = BOTS[j.bot](j.s), r = { bought: [], choices: 0, wide: 0 }, out = []; G.campJump(j.ch - 1, 0, Math.min(60, 10 * (j.ch - 1)), { hammer: 1, up: 1 });
  let since = 0, acts = 0, cur = null, lv = 0;
  for (;;) {
    settle(G); const S = G.S; if (Date.now() > j.end) return null;
    if (S.shop) { if (S.prz) { G.takePrize(0); place(G); } if (S.drs) G.takeDoor(0); bot.shop(G, r); G.campGo(); place(G); continue; }
    if (S.level !== lv) { if (cur) out.push(cur); cur = []; lv = S.level; if (G.bossOf(lv)) return out; }
    if (G.isOver() || S.dealsLv > 60 || ++acts > 3000) return cur.length ? [...out, cur] : out;
    let a = since < 60 ? bot.choose(G, r) : { type: 'deal' }; if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) return [...out, cur]; }
    const d = a.type === 'deal', m0 = S.merges; since = d ? 0 : since + 1; apply(G, a); cur.push([d ? 1 : 0, G.S.merges - m0]);
  }
}
// the ring, worked out at every deal, over the turn since the last one: more than `fuss` moves turns one gray stone violet; `good` merges, or two at once, turn one gold. So one stone of
// each colour a deal at most. Then the deal draws one of the ten: a coloured one = a visit, and that god's stones turn gray. Stones stay from level to level
function ring(levels, fuss, good, rnd) {
  let sun = 0, vio = 0, mv = 0, mg = 0, two = 0, ns = 0; const v = { sun: 0, vio: 0, gs: 0, vs: 0, two: 0 };
  for (const l of levels) for (const [d, m] of l) {
    if (d) { if (mv > fuss && sun + vio < 10) { vio++; v.vs++; } if ((mg >= good || two) && sun + vio < 10) { sun++; v.gs++; } mv = mg = two = 0;
      const q = rnd() * 10; if (q < sun) { v.sun++; sun = 0; if (++ns === 2) v.two++; } else if (q < sun + vio) { v.vio++; vio = 0; } }
    else mv++;
    mg += m; if (m > 1) two = 1;
  }
  return v;
}
if (process.env.MONW) {
  process.on('message', j => { if (!j) process.exit(0); let l = null, err; try { l = play(j); } catch (e) { err = String(e.stack); } process.send({ j, l, err }); }); process.send('r');
} else {
  const t0 = Date.now(), end = t0 + arg('budget', 90) * 1000, jobs = [], all = []; let live = 6, bad = 0;
  for (let s = 1; s <= +arg('runs', 12); s++) for (const ch of arg('ch', '2,5,8,11').split(',')) for (const bot of ['careful', 'sloppy']) jobs.push({ s, ch: +ch, bot, end });
  const n0 = jobs.length;
  for (let w = live; w--;) { const c = fork(__filename, [], { env: { ...process.env, MONW: '1' } }); c.on('message', m => { if (m !== 'r') { if (m.err && !bad++) console.error(m.err); if (m.l?.length) all.push(m); } c.send(Date.now() > end ? null : jobs.shift() || null); }); c.on('exit', () => { if (!--live) report(); }); }
  function report() {
    console.log(`${all.length} of ${n0} chapters, ${Math.round((Date.now() - t0) / 1000)} s${bad ? `, ${bad} CRASHED` : ''}`);
    for (const bot of ['careful', 'sloppy']) { const L = all.filter(x => x.j.bot === bot), l = L.flatMap(x => x.l), a = l.flat(), deals = a.filter(x => x[0]).length, mv = a.length - deals, mg = a.reduce((s, x) => s + x[1], 0);
      const turns = []; let q = [0, 0]; for (const [d, m] of a) { if (d) { turns.push(q); q = [0, 0]; } else q[0]++; q[1] += m; } const P = (k, p) => turns.map(t => t[k]).sort((x, y) => x - y)[turns.length * p | 0];
      console.log(`${bot.padEnd(8)} moves a deal ${[.25, .5, .75, .9].map(p => P(0, p)).join('/')}, merges a deal ${[.25, .5, .75, .9].map(p => P(1, p)).join('/')} (quarter, half, three quarters, nine tenths)\n         per level: ${(deals / l.length).toFixed(1)} deals, ${(mv / l.length).toFixed(1)} moves, ${(mg / l.length).toFixed(1)} merges, ${(a.filter(x => x[1] > 1).length / l.length).toFixed(2)} doubles`);
      for (const f of arg('rule', '12/4,16/4,20/4,20/5,24/5,24/6,30/5').split(',')) { const t = { sun: 0, vio: 0, gs: 0, vs: 0, two: 0 }, K = 200; for (const x of L) for (let k = 0; k < K; k++) { const v = ring(x.l, ...f.split('/').map(Number), seeded(k * 7 + x.j.s)); for (const q in t) t[q] += v[q] / K / L.length; }
        console.log(`   ${f.padEnd(6)} a chapter gives ${t.gs.toFixed(1)} gold and ${t.vs.toFixed(1)} violet stones; Silly comes ${t.sun.toFixed(2)}×, Insane ${t.vio.toFixed(2)}×, Silly twice in ${Math.round(100 * t.two)}%`); } }
  }
}
