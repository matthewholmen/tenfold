#!/usr/bin/env node
// Three ideas on paper (notes/dark-side.md), as patches on the real rules. Nothing here is in the game.
//   node tools/sim/darkside.js heights|pipe|round [--runs 40] [--ch 3,6,9,12] [--kinds …] [--budget 50] [--procs 6]
// heights: levels 1 to 3 of a chapter without other obstacles; coins never go uphill. none = flat (also what free turning comes down to: any move is downhill from
//   some side); corner = the back three trays high, three in the middle, the front three low, always; rows = the same by straight rows; quarter = corner, a quarter
//   turn after every deal; pick = after every deal the player picks the side once (the bot tries all four); one = corner, but one step up is fine, two isn't
//   qone = one, and a quarter turn after every deal; climb = uphill goes one coin at a time
// pipe: one tray is a pipe: it's never dealt to, and what you move in is gone from this side, up to N coins a chapter (pipe20). lost = the tray is just missing
// round: the bonus round on its own: ten of each number, a matching ten leaves the board. How many moves, and what a set number of moves gets you
const { fork } = require('child_process');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal, peek } = require('./play.js'), { BOTS, score } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
const turn = (i, v) => { let c = i % 3, r = i / 3 | 0; while (v--) [c, r] = [r, 2 - c]; return r * 3 + c; };
const CORNER = [2, 2, 1, 2, 1, 0, 1, 0, 0], ROWS = [2, 2, 2, 1, 1, 1, 0, 0, 0];
const high = (v, by = CORNER) => CORNER.map((_, i) => by[turn(i, v)]);

function run({ s, ch, kind }) {
  const n = +/\d+$/.exec(kind)?.[0] || 0, P = /pipe|lost/.test(kind) ? 4 : -1, max = kind === 'lost' ? 0 : n;
  const G = loadRules({ seed: s, patches: [['const OBSP=[.4,.4,.3,.4]', 'const OBSP=[-1,-1,-1,-1]'], ["if(st==='haz')placeObs(msg,r);", "if(st==='haz');"],
    ['const lk=linkShut(f)||linkShut(t);if(lk)return lk;', `const lk=linkShut(f)||linkShut(t);if(lk)return lk;if(S.hill&&f>=0&&t>=0&&S.hill[t]-S.hill[f]>${/one$/.test(kind) ? 1 : kind === 'climb' ? 9 : 0})return 'hill';if(t===${P}&&(S.pipe||[]).length>=${max})return 'pipe';`],
    ...(kind === 'climb' ? [['rm=roomOf(t), mx=grab()', 'rm=roomOf(t), mx=S.hill&&f>=0&&t>=0&&S.hill[t]>S.hill[f]?1:grab()']] : []),
    ['const dealable=(i,st=S)=>roomOf', `const dealable=(i,st=S)=>i!==${P}&&roomOf`],
    ['S.fz=-1;S.nz++;if(C.lvl)S.mvs++;', `S.fz=-1;S.nz++;if(t===${P})S.pipe=(S.pipe||[]).concat(dst.splice(0));if(C.lvl)S.mvs++;`]] });
  G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setLife(0); G.setGlyphs(0); G.setPools(0); G.campJump(ch - 1, 0, 0, {}); place(G); G.S.shop = null; delete G.S.drs; delete G.S.dr;
  const wipe = () => { G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); G.S.ench = G.S.ench.map(() => ''); }; wipe();
  if (P >= 0) { G.S.slots[P] = []; } G.S.pipe = [];
  let v = 0; if (/^(corner|quarter|pick|one|qone|climb)$/.test(kind)) G.S.hill = high(0); if (kind === 'rows') G.S.hill = high(0, ROWS);
  settle(G);
  const bot = BOTS.careful(s), r = { kind, ch, lost: 0, deals: 0, moves: 0, open: G.open().length }; let since = 0;
  for (let k = 0; k < 6000; k++) {
    settle(G); if (G.lvIn(G.S.level) === 3 || G.S.shop) break;
    if (since === 0 && kind === 'pick') { let b = -1e9, at = 0; for (let q = 0; q < 4; q++) { G.S.hill = high(q); const a = bot.choose(G, { choices: 0, wide: 0 }), z = a.type === 'deal' ? score(G) : peek(G, a, G2 => { const c = bot.choose(G2, { choices: 0, wide: 0 }); return c.type === 'deal' ? score(G2) : peek(G2, c, score); }); if (z > b) { b = z; at = q; } } G.S.hill = high(at); }
    if (G.S.dealsLv > 60 || G.isOver()) { r.lost = G.lvIn(G.S.level) + 1; break; }
    let a = since < 60 ? bot.choose(G, { choices: 0, wide: 0 }) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) { r.lost = G.lvIn(G.S.level) + 1; break; } }
    if (a.type === 'deal') { r.deals++; since = 0; if (/^q/.test(kind)) G.S.hill = high(v = (v + 1) % 4); } else { r.moves++; since++; }
    apply(G, a); wipe();
  }
  const p = G.S.pipe || []; r.lv = G.lvIn(G.S.level); r.pipe = p.length; const c = {}; p.forEach(x => c[G.V(x)] = (c[G.V(x)] || 0) + 1); r.tens = Object.values(c).reduce((a, x) => a + (x / 10 | 0), 0); r.nums = Object.keys(c).length; return r;
}

// ---- the round on its own
const runOf = s => { let n = 0; while (n < s.length && s[s.length - 1 - n] === s[s.length - 1]) n++; return n; };
function round({ s, nums, empty, uphill, per = 1, bot = 'plan' }) {
  const rnd = seeded(s * 31 + nums * 7 + empty), bag = []; for (let v = 0; v < nums; v++) for (let k = 0; k < 10 * per; k++) bag.push(v);
  // small groups of one to four, like a deal
  const gr = []; for (let v = 0; v < nums; v++) { let left = 10 * per; while (left) { const n = Math.min(left, 1 + (rnd() * 4 | 0)); gr.push(Array(n).fill(v)); left -= n; } }
  for (let i = gr.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[gr[i], gr[j]] = [gr[j], gr[i]]; }
  const B = Array.from({ length: 9 }, () => []), use = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => rnd() - .5).slice(empty);
  for (const g of gr) { const t = use.filter(i => B[i].length + g.length <= 10).sort((a, b) => B[a].length - B[b].length)[0]; if (t == null) return null; B[t].push(...g); }
  let v = 0; const Hs = [0, 1, 2, 3].map(q => high(q)), clean = b => { let m = 0; for (const x of b) if (x.length === 10 && runOf(x) === 10) { x.length = 0; m++; } return m; };
  const acts = (b, v) => { const H = uphill ? Hs[v] : null; const o = []; for (let f = 0; f < 9; f++) if (b[f].length) for (let t = 0; t < 9; t++) { if (f === t || H && H[t] > H[f]) continue; const n = Math.min(runOf(b[f]), 10 - b[t].length); if (n < 1 || b[t].length && b[t].at(-1) !== b[f].at(-1) || n === b[f].length && !b[t].length) continue; o.push([f, t, n]); } if (uphill === 2) o.push([-1, (v + 1) % 4], [-1, (v + 3) % 4]); return o; };
  const go = (b, [f, t, n], v) => { if (f < 0) return [b, 0, t]; const c = b.map(x => x.slice()); c[t].push(...c[f].splice(-n)); return [c, clean(c), v]; };
  const val = b => b.reduce((a, x) => { if (!x.length) return a + 30; let brk = 0; for (let p = 1; p < x.length; p++) brk += x[p] !== x[p - 1]; const r = runOf(x); return a + r * r - 10 * brk + (brk ? 0 : 12); }, 0);
  let b = B, m = clean(b), k = 0; const at = {}, seen = new Set();
  const best = (b, d, v) => { let z = val(b); if (d) { const l = acts(b, v).map(a => { const [c, g, w] = go(b, a, v); return [val(c) + 60 * g, c, g, w]; }).sort((x, y) => y[0] - x[0]).slice(0, 8); for (const [, c, g, w] of l) z = Math.max(z, 60 * g + best(c, d - 1, w) - 1); } return z; };
  for (; k < 120 && m < nums * per; k++) { at[k] = m; let l = acts(b, v); if (!l.length) break;
    if (bot === 'random') l = [l[rnd() * l.length | 0]]; else l = l.map(a => { const [c, g, w] = go(b, a, v); return { a, z: seen.has(w + String(c)) ? -1e6 : 60 * g + best(c, 2, w) }; }).sort((x, y) => y.z - x.z).map(x => x.a);
    const [c, g, w] = go(b, l[0], v); b = c; v = w; m += g; seen.add(v + String(b)); }
  for (let q = k; q <= 120; q++) at[q] = m; return { nums, empty, bot, uphill, clear: m === nums * per, k, m, at: [10, 15, 20, 25, 30, 40].map(q => at[q]) };
}

if (process.env.DSW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = j.nums ? round(j) || {} : run(j); } catch (e) { r = { err: String(e.stack) }; } process.send(r); }); process.send('r'); }
else {
  const what = process.argv[2], jobs = [], all = [], t0 = Date.now(), runs = +arg('runs', 40);
  if (what === 'round') { for (let s = 1; s <= runs; s++) for (const [nums, empty] of [[4, 3], [5, 3], [5, 2], [6, 2], [7, 1]]) for (const uphill of [0, 1, 2]) for (const bot of ['plan', 'random']) jobs.push({ s, nums, empty, uphill, bot }); }
  else for (let s = 1; s <= runs; s++) for (const ch of arg('ch', '3,6,9,12').split(',').map(Number)) for (const kind of arg('kinds', what === 'pipe' ? 'none,lost,pipe10,pipe20,pipe40,pipe400' : 'none,corner,rows,quarter,pick,one,qone,climb').split(',')) jobs.push({ s: s * 100 + ch, ch, kind });
  const total = jobs.length; let live = +arg('procs', 6), errs = 0;
  for (let w = live; w > 0; w--) { const c = fork(__filename, [], { env: { ...process.env, DSW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > +arg('budget', 50) * 1000 ? null : jobs.shift() || null); }); c.on('exit', () => { if (!--live) report(); }); }
  const med = a => a.sort((x, y) => x - y)[a.length >> 1];
  function report() { console.log(`${all.length} of ${total} played${errs ? `, ${errs} CRASHED` : ''}`);
    if (what === 'round') { for (const bot of ['plan', 'random']) for (const uphill of [0, 1, 2]) for (const [nums, empty] of [[4, 3], [5, 3], [5, 2], [6, 2], [7, 1]]) { const l = all.filter(r => r.nums === nums && r.empty === empty && r.bot === bot && r.uphill === uphill); if (l.length) console.log(`${bot.padEnd(7)}${['flat     ', 'downhill ', 'turning  '][uphill]}${nums} numbers, ${empty} empty: cleared ${Math.round(100 * l.filter(r => r.clear).length / l.length)}% of ${l.length}, moves ${med(l.filter(r => r.clear).map(r => r.k)) ?? '-'}; tens after 10/15/20/25/30/40 moves: ${[0, 1, 2, 3, 4, 5].map(q => (l.reduce((a, r) => a + r.at[q], 0) / l.length).toFixed(1)).join(' ')}`); } return; }
    const chs = [...new Set(all.map(r => r.ch))].sort((a, b) => a - b); console.log('kind      reached the boss   by chapter ' + chs.join('/'));
    for (const k of [...new Set(all.map(r => r.kind))]) { const l = all.filter(r => r.kind === k), n = f => l.reduce((a, r) => a + f(r), 0), pc = l => Math.round(100 * l.filter(r => !r.lost).length / l.length);
      console.log(`${k.padEnd(10)}${pc(l)}% of ${l.length}`.padEnd(29) + chs.map(c => pc(l.filter(r => r.ch === c))).join('/').padEnd(16) + `deals a level ${(n(r => r.deals) / n(r => r.lost ? r.lv + 1 : 3)).toFixed(1)}  moves a deal ${(n(r => r.moves) / n(r => r.deals)).toFixed(1)}` + (/pipe/.test(k) ? `  down the pipe ${(n(r => r.pipe) / l.length).toFixed(0)} coins, ${(n(r => r.nums) / l.length).toFixed(1)} numbers, ${(n(r => r.tens) / l.length).toFixed(1)} full tens` : '')); } }
}
