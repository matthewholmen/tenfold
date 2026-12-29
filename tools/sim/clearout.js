#!/usr/bin/env node
// "Clear out": puzzles where every tray has to be merged out. A small, fast copy of the rules to compare readings of the idea and to find boards.
//   node tools/sim/clearout.js --compare            the readings side by side, on random boards
//   node tools/sim/clearout.js --find 5 --cap 6     boards for one shape ([--rule once] [--sets 2,2,1] [--secs 40] [--lo 8] [--hi 20] [--seed 1] [--n 10])
//   node tools/sim/clearout.js                      solve the game's own boards and check them against the real rules
// each = as once, but a tray that merged stays open
// Rules: gone = a merge leaves the board, the tray can be used again · shut = a merge leaves the board and the tray shuts ·
//        top = ten make two of the next number, only the highest number leaves · once = ten make two, and a tray that merged only lets coins out
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1] };
// a tray is a string, bottom to top; '#' in front = it has merged (once) or is shut
const runOf = s => { let k = 1; while (k < s.length && s[s.length - 1 - k] === s[s.length - 1]) k++; return k };
function next(b, R) {
  const out = [], seen = new Set();
  for (let f = 0; f < b.length; f++) {
    const s = b[f], d = s[0] === '#', c = d ? s.slice(1) : s; if (!c) continue;
    const v = c[c.length - 1], r = runOf(c);
    for (let t = 0; t < b.length; t++) {
      if (t === f) continue; const shut = b[t][0] === '#'; if (shut && R.rule !== 'each') continue; const p = shut ? b[t].slice(1) : b[t];
      if (p && p[p.length - 1] !== v || p.length >= R.cap) continue;
      if (!R.all && !p && d === shut && r === c.length) continue; // a whole pile to an empty tray changes nothing
      const m = Math.min(r, R.cap - p.length), n = b.slice(); n[f] = (d ? '#' : '') + c.slice(0, -m); let q = p + v.repeat(m), mg = 0;
      if (q.length === R.cap && runOf(q) === R.cap) { mg = 1; const up = String(+v + 1).repeat(2); q = R.rule === 'gone' ? '' : R.rule === 'shut' ? '#' : R.rule === 'top' ? (+v >= R.hi ? '' : up) : '#' + up; }
      if (shut && q[0] !== '#') q = '#' + q; n[t] = q; const k = key(n); if (!R.all && seen.has(k)) continue; seen.add(k); out.push({ b: n, k, mg, mv: [f, t] });
    }
  }
  return out;
}
const key = b => b.slice().sort().join(',');
const done = (b, R) => ['once', 'each'].includes(R.rule) ? b.every(s => s[0] === '#') : b.every(s => !s || s === '#');
// fewest moves (d), -1 = can't, -2 = too big to say
function solve(b0, R, max = 60000) {
  const seen = new Set([key(b0)]); let q = [{ b: b0 }];
  for (let d = 1; q.length; d++) { const nq = [];
    for (const x of q) for (const c of next(x.b, R)) { if (seen.has(c.k)) continue; seen.add(c.k); c.up = x;
      if (done(c.b, R)) { const w = []; for (let z = c; z.up; z = z.up) w.unshift(z.mv.join('>')); return { d, way: w, seen: seen.size } }
      nq.push(c); if (seen.size > max) return { d: -2 } }
    q = nq }
  return { d: -1, seen: seen.size };
}
// every position you can reach: how many of them can still be solved, and on the best way, how often a wrong move spoils it
function whole(b0, R, max = 60000) {
  const at = new Map([[key(b0), { b: b0, to: [], ok: false }]]), q = [key(b0)], from = new Map();
  for (let z = 0; z < q.length; z++) { const x = at.get(q[z]); if (done(x.b, R)) { x.ok = true; continue }
    for (const c of next(x.b, R)) { x.to.push(c.k); if (!from.has(c.k)) from.set(c.k, []); from.get(c.k).push(q[z]); if (!at.has(c.k)) { at.set(c.k, { b: c.b, to: [], ok: false }); q.push(c.k); if (q.length > max) return null } } }
  const w = q.filter(k => at.get(k).ok); for (let z = 0; z < w.length; z++) for (const p of from.get(w[z]) || []) { const x = at.get(p); if (!x.ok) { x.ok = true; w.push(p) } }
  return { at, n: q.length, ok: w.length / q.length };
}
// how often random legal moves (never straight back) solve it, before getting stuck or 4 times the fewest moves
function tapping(b0, R, d, rnd, runs = 300) {
  let w = 0; for (let g = 0; g < runs; g++) { let b = b0, last = ''; for (let m = 0; m < 4 * d; m++) { const o = next(b, R).filter(c => c.k !== last); if (!o.length) break; last = key(b); b = o[Math.floor(rnd() * o.length)].b; if (done(b, R)) { w++; break } } }
  return w / runs }
// a random board: sets[v] = merges of number v+1 the board needs. Coins are laid in small groups of 1 to `grp`
function deal(R, rnd) {
  const pool = []; R.sets.forEach((m, k) => { let n = R.cap * m - (k && ['top', 'once', 'each'].includes(R.rule) ? 2 * R.sets[k - 1] : 0); while (n > 0) { const g = Math.min(n, 1 + Math.floor(rnd() * R.grp)); pool.push(String(k + 1).repeat(g)); n -= g } });
  for (let i = pool.length; i > 1;) { const j = Math.floor(rnd() * i--);[pool[i], pool[j]] = [pool[j], pool[i]] }
  const b = Array(R.n).fill(''); for (const g of pool) { const l = b.map((s, i) => i).filter(i => i < R.n - (R.free || 0) && b[i].length + g.length <= R.cap && b[i].slice(-1) !== g[0]); if (!l.length) return null; const i = l[Math.floor(rnd() * l.length)]; b[i] += g }
  return b.some(s => s.length === R.cap && runOf(s) === R.cap) ? null : b }
function search(R, secs, rnd, max) {
  const t0 = Date.now(), o = { tried: 0, big: 0, l: [] };
  while (Date.now() - t0 < secs * 1000) { const b = deal(R, rnd); if (!b) continue; o.tried++; const a = solve(b, R, max); if (a.d === -2) o.big++; if (a.d > 0) o.l.push({ b, ...a }) }
  return o }
module.exports = { next, solve, whole, tapping, deal, key, done };
if (require.main === module) {
  const { loadRules, seeded } = require('./load.js'), rnd = seeded(+opt('seed', 1)), pc = x => (x * 100).toFixed(0) + '%', med = l => l.slice().sort((a, b) => a - b)[l.length >> 1] ?? '-';
  if (args.includes('--compare')) {
    console.log('rule  cap trays sets        solvable  fewest(med,max)  tapping  open positions still good');
    for (const [rule, cap, n, sets, free] of [['gone', 10, 6, [1, 1, 1, 1], 1], ['gone', 10, 6, [2, 1, 1, 1], 1], ['shut', 10, 6, [1, 1, 1, 1], 1], ['shut', 10, 6, [2, 1, 1, 1], 1], ['top', 10, 6, [2, 2, 1], 1], ['top', 6, 6, [3, 2, 2], 1], ['once', 6, 4, [2, 1, 1], 1], ['once', 6, 5, [2, 2, 1], 1], ['once', 6, 6, [3, 2, 1], 1], ['once', 6, 6, [2, 2, 1, 1], 1], ['once', 10, 4, [2, 1, 1], 0], ['once', 10, 5, [2, 2, 1], 0], ['once', 10, 6, [2, 2, 1, 1], 1], ['once', 10, 7, [3, 2, 1, 1], 1], ['once', 10, 8, [3, 2, 2, 1], 1], ['once', 10, 9, [3, 3, 2, 1], 1], ['once', 8, 6, [2, 2, 1, 1], 1], ['once', 8, 7, [3, 2, 1, 1], 1], ['once', 6, 7, [3, 2, 1, 1], 1], ['each', 6, 5, [2, 2, 1], 1], ['each', 6, 6, [2, 2, 1, 1], 1], ['each', 6, 6, [3, 2, 1], 1]]) {
      if (opt('shape') && !opt('shape').split(' ').includes([rule, cap, n].join('-'))) continue; // --shape "once-6-6 once-10-6": only those, so shapes can run at the same time
      const R = { rule, cap, n, sets, free, hi: sets.length, grp: cap > 6 ? 5 : 3 }, o = search(R, 6, rnd, 30000), l = o.l.slice(0, 40), wh = l.map(x => whole(x.b, R, 30000)).filter(Boolean);
      console.log(`${rule.padEnd(5)} ${String(cap).padStart(3)} ${n}     ${sets.join(',').padEnd(10)} ${pc(o.l.length / o.tried).padStart(6)}${o.big ? ` (${pc(o.big / o.tried)} too big)` : ''}   ${med(o.l.map(x => x.d))}, ${Math.max(0, ...o.l.map(x => x.d))}   ${pc(l.reduce((a, x) => a + tapping(x.b, R, x.d, rnd, 100), 0) / (l.length || 1))}   ${pc(wh.reduce((a, x) => a + x.ok, 0) / (wh.length || 1))}   [${o.tried} boards]`);
    }
  } else if (args.includes('--find')) {
    const sets = opt('sets').split(',').map(Number), n = +opt('find'), R = { rule: opt('rule', 'once'), cap: +opt('cap', 6), n, sets, free: +opt('free', 1), hi: sets.length, grp: +opt('grp', 3) }, max = +opt('max', 60000), o = search(R, +opt('secs', 30), rnd, max);
    const l = o.l.filter(x => x.d >= +opt('lo', 1) && x.d <= +opt('hi', 99)).slice(0, +opt('sample', 80)).map(x => ({ ...x, t: tapping(x.b, R, x.d, rnd, 100) })).sort((a, b) => args.includes('--easy') ? b.t - a.t : a.t - b.t);
    console.log(`${o.tried} boards tried, ${o.l.length} can be solved, ${o.big} too big`);
    for (const x of l.slice(0, +opt('n', 8))) { const w = whole(x.b, R, max), first = next(x.b, R), good = w && first.filter(c => w.at.get(c.k).ok).length; console.log(`${x.d} moves · tapping ${pc(x.t)} · good positions ${w ? pc(w.ok) : '?'} of ${w?.n} · first moves ${good}/${first.length} good · ${x.b.join(',')} · ${x.way.join(' ')}`) }
  } else {
    // the boards as built: fewest moves, and whether the game's own moves match the copy above on every position (up to 3000 a board)
    const base = loadRules().modeCfg('puzzle'), G = loadRules({ cfg: base }); let bad = 0;
    G.PZL.forEach((P, n) => {
      if (P.ch !== 'Clear out') return;
      G.puzStart(n); const N = G.S.slots.length, R = { rule: 'once', cap: G.CAP, n: N, all: 1 }, raw = c => c.join(','), read = () => raw(G.S.slots.map((s, i) => (G.S.pz.dn[i] ? '#' : '') + s.join('')));
      const lay = b => { G.S = JSON.parse(S0); G.S.slots = b.map(s => [...s.replace('#', '')].map(Number)); G.S.pz.dn = b.map(s => +(s[0] === '#')) }, S0 = JSON.stringify(G.S), b0 = G.S.slots.map(s => s.join('')), a = solve(b0, { ...R, all: 0 }, 4e5), w = whole(b0, { ...R, all: 0 }, 1e5);
      // the way there, played with the real rules
      for (const m of a.way) { const [f, t] = m.split('>').map(Number), k = G.pourCount(f, t); if (!k) { bad++; console.log('move not allowed: ' + m); break } G.doMove(f, t, k); while (G.mergeable().length) G.doMerge() }
      const won = G.puzDone(); G.puzReset(); const again = read() === raw(b0) && !G.puzDone(); let diff = 0, stuck = 0; const seen = new Set([raw(b0)]), q = [b0];
      for (let z = 0; z < q.length && z < 3000; z++) { const b = q[z], want = next(b, R).map(c => raw(c.b)).sort().join(' '), got = []; let any = 0;
        for (let f = 0; f < N; f++) for (let t = 0; t < N; t++) { lay(b); const m = G.pourCount(f, t); if (!m) continue; any = 1; G.doMove(f, t, m); while (G.mergeable().length) G.doMerge(); const k = read(); got.push(k); if (G.puzDone() !== done(k.split(','), R)) diff++; if (!seen.has(k)) { seen.add(k); if (!G.puzDone()) q.push(k.split(',')) } }
        if (got.sort().join(' ') !== want) diff++; if (!any) stuck++ }
      const ok = won && again && !diff && a.d === +P.boards[0].split('|')[0]; if (!ok) bad++;
      console.log(`${P.t.padEnd(17)} fewest ${a.d} (page says ${P.boards[0].split('|')[0]}) · played with the real rules: ${won ? 'solved' : 'NOT solved'} · random tapping ${pc(tapping(b0, { ...R, all: 0 }, a.d, rnd, 1000))} · ${w ? pc(w.ok) : '?'} of positions can still be solved · ${Math.min(q.length, 3000)} positions, ${diff} differ, ${stuck} stuck\n   ${a.way.join(' ')}`) });
    console.log(bad ? `${bad} wrong` : 'ok'); process.exitCode = bad ? 1 : 0;
  }
}
