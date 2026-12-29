#!/usr/bin/env node
// Finds and checks the boards of Puzzle mode's "Get out" chapter (PZL g1–g3 in dev/index.html).
//   node tools/sim/escape.js                  check every baked board against the real rules
//   node tools/sim/escape.js --find g2        search for boards to paste into PZL ([--n 8] [--secs 45] [--seed 1])
// The search uses a small copy of the movement rules (fast); the check solves with the game's own rules.
const { loadRules, seeded } = require('./load.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1] };
const KEY = 99, CAP = 10;
const NB = [...Array(9)].map((_, i) => [i > 2 ? i - 3 : -1, i < 6 ? i + 3 : -1, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].filter(j => j >= 0));
const run = s => { let k = 1; while (k < s.length && s[s.length - 1 - k] === s[s.length - 1]) k++; return k };

// every board one move away; rules = {jump, min, merge}
function next(b, R) {
  const out = [];
  for (let f = 0; f < 9; f++) {
    const s = b[f]; if (!s.length) continue;
    const v = s[s.length - 1], got = new Set(), q = [f], ok = i => !R.min || v >= R.min[i / 3 | 0];
    while (q.length) { const i = q.shift(); for (const j of NB[i]) if (j !== f && !got.has(j) && ok(j)) { got.add(j); if (!b[j].length) q.push(j) } }
    const J = {};
    if (R.jump && v !== KEY) for (const [dr, dc] of [[0, 2], [0, -2], [2, 0], [-2, 0]]) {
      const r = (f / 3 | 0) + dr, c = f % 3 + dc; if (r < 0 || r > 2 || c < 0 || c > 2) continue;
      const t = r * 3 + c, j = (f + t) / 2, w = b[j][b[j].length - 1]; if (w && w < v) { J[t] = j; got.add(t) }
    }
    for (const t of got) {
      const d = b[t], room = CAP - d.length; if (!room || d.length && d[d.length - 1] !== v) continue;
      const n = Math.min(run(s), room), c = b.slice(); c[f] = s.slice(0, -n); c[t] = d.concat(Array(n).fill(v));
      if (J[t] != null) c[J[t]] = b[J[t]].slice(0, -run(b[J[t]]));
      if (R.merge !== 0 && c[t].length === CAP && c[t].every(x => x === v)) c[t] = [v + 1, v + 1];
      out.push(c);
    }
  }
  return out;
}
// fewest moves to get the key onto `exit`, and how many different ways there are; null if none within max
function solve(b, exit, R, max = 9, cap = 12000) {
  let layer = new Map([[JSON.stringify(b), [b, 1]]]); const seen = new Set(layer.keys());
  for (let d = 1; d <= max; d++) {
    const nx = new Map(); let ways = 0;
    for (const [x, w] of layer.values()) for (const c of next(x, R)) {
      if (c[exit].includes(KEY)) { ways += w; continue }
      const k = JSON.stringify(c); if (seen.has(k)) continue;
      const e = nx.get(k); if (e) e[1] += w; else nx.set(k, [c, w]);
    }
    if (ways) return { par: d, ways };
    for (const k of nx.keys()) seen.add(k);
    if (!nx.size || seen.size > cap) return null;
    layer = nx;
  }
  return null;
}

// what to deal and what to accept, per puzzle. off = the rule switched off: the board must be harder or impossible without it
const FIND = {
  g1: { R: {}, vals: [1, 2, 3, 4], empty: [1, 3], par: [3, 7] },
  g2: { R: { jump: 1 }, vals: [1, 2, 3, 4, 5], empty: [1, 2], par: [3, 7], off: { jump: 0 } },
  g3: { R: { min: [4, 3, 0] }, vals: [2, 3, 4, 5], empty: [2, 4], par: [3, 7], off: { merge: 0 }, stack: 1 },
};
const dump = (b, exit, par) => `${par}|${exit}|${b.map(s => s.map(x => x === KEY ? 'K' : x).join('')).join(',')}`;

function find(id) {
  const F = FIND[id], rng = seeded(+opt('seed', 1)), rnd = n => Math.floor(rng() * n), pick = a => a[rnd(a.length)];
  const end = Date.now() + opt('secs', 45) * 1000, best = {}; let tries = 0;
  while (Date.now() < end) {
    tries++;
    // the key starts at least 2 grooves from the exit, under 1–2 runs of coins
    const exit = rnd(3), far = [...Array(9).keys()].filter(i => (i / 3 | 0) + Math.abs(i % 3 - exit) >= 2), home = pick(far);
    const allow = i => F.vals.filter(v => !F.R.min || v >= F.R.min[i / 3 | 0]);
    const runs = (i, k) => { const s = []; let last = 0; while (k--) { const v = pick(allow(i).filter(x => x !== last)); last = v; s.push(...Array(1 + rnd(3)).fill(v)) } return s };
    const b = Array.from({ length: 9 }, (_, i) => i === home ? [KEY, ...runs(i, 1 + rnd(2))] : runs(i, 1 + rnd(2)));
    const others = [...Array(9).keys()].filter(i => i !== home).sort(() => rng() - .5), ne = F.empty[0] + rnd(F.empty[1] - F.empty[0] + 1);
    for (let k = 0; k < ne; k++) b[others[k]] = [];
    if (F.stack) { // a nearly full pile of low coins, with the missing ones on top of other piles: merging it lets it climb
      const [i, ...o] = others.slice(ne).filter(i => i > 2), v = i > 5 ? 2 + rnd(2) : 3, k = 1 + rnd(3), h = o.filter(j => v >= F.R.min[j / 3 | 0])[0];
      if (i == null || h == null) continue;
      b[i] = Array(CAP - k).fill(v); b[h] = [...b[h].filter(x => x !== v).slice(0, 2), ...Array(k).fill(v)];
    }
    const m = solve(b, exit, F.R, F.par[1]); if (!m || m.par < F.par[0]) continue;
    if (F.off && solve(b, exit, { ...F.R, ...F.off }, m.par + 2)) continue; // needs the puzzle's own trick
    const n = b.reduce((a, s) => a + s.length, 0), e = { s: dump(b, exit, m.par), ways: m.ways, n };
    (best[m.par] ||= []).push(e);
  }
  console.log(`${tries} boards tried`);
  // few solutions first, then few coins
  for (const p in best) { console.log(`par ${p}: ${best[p].length}`); best[p].sort((a, b) => a.ways - b.ways || a.n - b.n).slice(0, +opt('n', 8)).forEach(e => console.log(`  '${e.s}',  ways ${e.ways}, ${e.n} coins`)) }
}

function check() {
  const cfg = { mode: 'puzzle', cols: 3, rows: 2, cap: 10, start: 6, bund: 0, frz: 0, ench: 1, items: 0, goals: 0, shop: 1, par: 0, charms: 0, haz: 0, unlock: 0, puz: 1 };
  let bad = 0; const G = loadRules({ cfg });
  G.PZL.forEach((P, n) => {
    if (P.ch === 'Temple' || P.ch === 'Clear out') return; // their own rules: temple.js, clearout.js
    if (!P.boards) return;
    P.boards.forEach(() => {
      G.puzStart(n); const S = G.S, t = Date.now(), m = G.puzSolve(S.pz.par), f = FIND[P.id];
      const plain = f.off && solve(S.slots.map(s => s.map(x => x > 1000 ? KEY : x)), S.pz.r.exit, { ...f.R, ...f.off }, S.pz.lim);
      if (m !== S.pz.par || plain) bad++;
      console.log(`${P.t.padEnd(10)} board ${S.pz.b + 1}: fewest ${m}${m === S.pz.par ? '' : ` (baked as ${S.pz.par}!)`}, limit ${S.pz.lim}${plain ? ', solvable WITHOUT its trick' : ''}  ${Date.now() - t} ms`);
    });
  });
  console.log(bad ? `${bad} bad` : 'all good'); process.exitCode = bad ? 1 : 0;
}
args.includes('--find') ? find(opt('find')) : check();
