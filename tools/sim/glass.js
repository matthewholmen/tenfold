#!/usr/bin/env node
// Plays the level in sketches/glass-level.html with the bots: how often it's won, in how many deals, how full the board gets.
//   node tools/sim/glass.js [--runs 40]
const fs = require('fs'), path = require('path');
const { loadRules } = require('./load.js'), { settle } = require('./play.js'), bots = require('./bots.js');
const src = fs.readFileSync(path.join(__dirname, '../../sketches/glass-level.html'), 'utf8');
const LEVEL = new Function('return ' + src.match(/const LEVEL=(\{[\s\S]*?\});\/\/ END LEVEL/)[1])();
if (process.env.LV) Object.assign(LEVEL, eval('(' + process.env.LV + ')')(LEVEL)); // a quick change to try: LV='L=>({goal:{t:"make",v:7,n:6}})'
const runs = +(process.argv[process.argv.indexOf('--runs') + 1]) || 40;
module.exports = { LEVEL };
for (const name of ['careful', 'sloppy']) {
  const out = [];
  for (let seed = 1; seed <= runs; seed++) {
    const G = loadRules({ seed }), bot = (bots.BOTS || bots.bots || bots)[name];
    G.C = G.lvlCfg(G.fixLevel({ ...LEVEL, seed })); G.shapeCfg(); G.newState(); settle(G);
    const r = {}, b = typeof bot === 'function' ? bot(G, seed) : bot; let end = '', since = 0, fill = [], kinds = [], moves = 0; const log = [];
    while (!(end = G.lvlEnd()) && G.S.dealsLv < 60 && moves < 3000) {
      let a = since < 40 ? b.choose(G, r) : { type: 'deal' };
      if (a.type === 'deal' && !G.canDealNow()) { a = b.stuck(G, r); if (!a) { end = 'stuck'; break; } }
      if (a.type === 'deal') { log.push('d'); G.doDeal(); since = 0; const all = G.S.slots.flat(); fill.push(all.length); kinds.push(new Set(all.map(G.V)).size); }
      else if (a.type === 'move') { log.push(a.m[0] * 10 + a.m[1]); G.doMove(...a.m); since++; moves++; } else { since++; moves++; }
      settle(G);
    }
    out.push({ seed, log, end, d: G.S.dealsLv, fill, kinds, moves });
  }
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1], w = out.filter(o => o.end === 'win');
  if (process.argv.includes('--log') && w.length) { const b = w.sort((x, y) => x.moves - y.moves)[0]; console.log(JSON.stringify({ seed: b.seed, log: b.log })); }
  console.log(name, `won ${w.length}/${runs}`, 'deals to win', w.length ? med(w.map(o => o.d)) : '-', 'moves', w.length ? med(w.map(o => o.moves)) : '-', 'coins after a deal', med(out.flatMap(o => o.fill)), 'numbers', med(out.flatMap(o => o.kinds)));
}
// --log: the shortest win, to replay on the page (glass-level.html#seed=…)
