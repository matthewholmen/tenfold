#!/usr/bin/env node
// Gems: checks the paying rule on the real rules. A level 1, its boss by act (only in time, once a run), an act's bonus, the first time past a boss,
// nothing taken back by a retry, a campaign under way paid for its levels, and only the campaign pays.   node tools/sim/gems.js
const { loadRules } = require('./load.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
const fresh = (seed = 1) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.campStartFresh = () => { G.campJump(0, 0, 0, {}); G.takeGems(); }; G.campStartFresh(); return G; };
const store = () => ({ n: 0, first: {}, run: null });
// finish the level we're on (late = over the boss's deal limit) and pay it
function level(G, g, id = 'a', late = false) {
  if (G.S.shop) G.campGo();
  const l = G.S.level, was = g.n; G.S.mk = G.goalN(); G.S.dealsLv = late ? 999 : 0; G.levelUps([]);
  const due = G.takeGems(); ok(due.length === 1 && due[0].l === l, `one payment for level ${l}, got ${JSON.stringify(due)}`);
  for (const e of due) G.gemPay(g, id, e);
  while (G.S.pick.length) G.openGroove(G.locked()[0]);
  return g.n - was;
}
const chapter = (G, g, id, late) => [0, 1, 2, 3].slice(G.lvIn(G.S.level)).map(n => level(G, g, id, late));
const run = (G, g, id, n, late) => { const l = []; for (let k = 0; k < n; k++) l.push(chapter(G, g, id, late)); return l; };
const sum = l => l.flat().reduce((a, b) => a + b, 0);

// a whole campaign, the first time and the second
let G = fresh(), g = store(), l = run(G, g, 'a', 14);
ok(l[0].join() === '1,1,1,16', 'chapter 1 (levels 1 to 4): ' + l[0]);
ok(l[1].join() === '1,1,1,16', 'chapter 2: ' + l[1]);
ok(l[4][3] === 1 + 5 + 10 + 10, 'the last boss of act 1 pays the act too: ' + l[4][3]);
ok(l[5][3] === 1 + 8 + 10, 'act 2 boss: ' + l[5][3]);
ok(l[9][3] === 1 + 8 + 10 + 20, 'act 2 done: ' + l[9][3]);
ok(l[13][3] === 1 + 12 + 10 + 30, 'act 3 done: ' + l[13][3]);
// (a door can bring the same boss twice, and then there's one first time less)
const met = g.run.fb.length, all = 14 * 4 + 5 * 5 + 5 * 8 + 4 * 12 + 60 + met * 10;
ok(met === Object.keys(g.first).length && met >= 12, 'first times: ' + met);
ok(sum(l) === all && g.n === all && g.run.n === all, `a whole campaign: ${g.n}, expected ${all}`);
ok(g.run.lv === 56 && g.run.nb === 14 && g.run.na === 3, 'the count of what paid: ' + JSON.stringify(g.run));
// past the end: act 3's rate, no act bonus
ok(sum(run(G, g, 'a', 1)) === 4 + 12 + (g.run.fb.length > 14 ? 10 : 0), 'endless chapter');
// the same bosses in a new run: no first times
const had = Object.keys(g.first).length; G = fresh(); const before = g.n; run(G, g, 'b', 5);
ok(g.n - before === 20 + 25 + 10 && g.run.id === 'b' && g.run.fb.length === 0 && Object.keys(g.first).length === had, 'a second run of act 1: ' + (g.n - before));

// over the deal limit: the level pays, the boss doesn't; the act done still does
G = fresh(); g = store(); l = run(G, g, 'a', 5, true);
ok(l[0].join() === '1,1,1,1' && l[4][3] === 11, 'a boss that beat you pays nothing: ' + l[4]);
ok(g.run.nb === 0 && !Object.keys(g.first).length, 'no boss was counted');

// lose a chapter and try it again: levels pay again, nothing is taken back, the boss pays once
G = fresh(); g = store(); run(G, g, 'a', 1); level(G, g); level(G, g); const kept = g.n;
G.S.over = true; G.campRetry(); ok(g.n === kept, 'a retry takes nothing'); ok(chapter(G, g, 'a').join() === '1,1,1,16' && g.run.n === g.n, 'the chapter again: ' + g.n);
// the same chapter's boss twice in one run pays once
G = fresh(); g = store(); run(G, g, 'a', 1); G = fresh(); ok(chapter(G, g, 'a')[3] === 1, 'a boss pays once a run');
// an act isn't done if you jumped into its middle
G = fresh(); g = store(); G.campJump(4, 0, 0, {}); G.takeGems(); ok(chapter(G, g, 'a').at(-1) === 16, 'jumped to chapter 5: no act bonus');

// a campaign already under way: its levels, once, and the act still counts
g = G.gemStart({ level: 19, gid: 'a' }); ok(g.n === 18 && g.run.lv === 18 && g.run.id === 'a', 'paid for the levels done: ' + g.n);
ok(G.gemStart(null).n === 0 && G.gemStart({ level: 1 }).n === 0, 'nothing under way, nothing paid');
G = fresh(); G.campJump(4, 0, 0, {}); G.takeGems(); ok(chapter(G, g, 'a').at(-1) === 26, 'and the act it was in is done at its boss');

// only the campaign pays
G = loadRules({ seed: 3 }); G.C = { ...G.modeCfg('run'), cfgv: 3 }; G.shapeCfg(); G.newState(); G.takeGems(); G.S.mk = 999; G.S.level = 2; G.levelUps([]); ok(!G.takeGems().length, 'Random run pays nothing');
console.log('gems ok: a whole campaign pays ' + all);
