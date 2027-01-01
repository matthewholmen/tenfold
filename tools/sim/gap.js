#!/usr/bin/env node
// Do decisions matter? Plays the same one-level challenge ("make 4 coins of the next number") under different rules with three players:
//   sloppy  = careful, but a quarter of the moves are random      careful = plans 2 moves ahead      deep = plans 5 moves ahead
// Every game runs without a deal limit; the deal the goal was reached on is noted, so any limit can be read off afterwards.
// The table uses, for each setup, the limit where careful clears about 60%, so easy and hard setups can be compared:
//   mistakes cost = careful − sloppy at that limit · planning pays = deep − careful
//   node tools/sim/gap.js --set bosses [--runs 60] [--budget 55] [--nums 5]      sets: see SETS
// New rules are patches on the real rules (nothing here is in the game).
const { fork } = require('child_process');
const { loadRules, seeded } = require('./load.js'), { legalMoves, useful, clone } = require('./play.js'), { score: base0 } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const MAXD = 40;

// ---- setups. x: {cols, rows, nums, h(c,r,cols,rows) → obstacle, n random trays of kind k, e: special trays, mv, fx, bag, items, rule flags f}
const corner = (c, r, C, R) => (c === 0 || c === C - 1) && (r === 0 || r === R - 1), edge = (c, r, C, R) => c === 0 || c === C - 1 || r === 0 || r === R - 1;
const LAY = {
  mason: (c, r) => c === r ? 'wall' : '', conductor: (c, r, C, R) => edge(c, r, C, R) && !corner(c, r, C, R) && r < R - 1 ? 'lane' : '',
  weaver: (c, r, C, R) => !corner(c, r, C, R) || c && r ? '' : c || r ? 'lane' : 'wall', vise: (...a) => corner(...a) ? 'narrow' : '', rot: (...a) => corner(...a) ? 'decay' : '',
  bees: (...a) => corner(...a) || !edge(...a) ? 'sticky' : '', checker: (c, r) => (c + r) % 2 ? 'even' : 'odd', twins: (c, r, C) => c === 0 || c === C - 1 ? 'mirror' : '',
};
// the Thorn: spk(up first, up second); thornall and thorncols are layouts that were far too hard. spikemove = they flip with every move, not every deal
const spk = (a, b) => ({ h: (...x) => a(...x) ? { t: 'spikes', v: 1 } : b(...x) ? { t: 'spikes', v: 0 } : '' });
const P = { plain: {}, thorn: spk((c, r, C, R) => corner(c, r, C, R) && !c === !r, corner), thorncols: spk(c => c === 0, c => c === 2), thornall: spk((c, r) => (c + r) % 2 === 0, (c, r) => (c + r) % 2), spikemove: { f: ['spikemove'] } };
for (const k in LAY) P[k] = { h: LAY[k] };
Object.assign(P, { miser: { pm: [1, 2] }, frost: { fx: { frost: { n: 1, e: 1 } } }, trick: { fx: { dark: { n: 100, e: 1 } } }, fire: { fx: { fire: { n: 2, e: 1 } } }, turnstile: { fx: { turn: { n: 1, e: 1 } } }, toll: { fx: { toll: { n: 1, e: 1 } } }, jester: { fx: { jest: { n: 4, e: 1 } } } });
for (const k of ['wall', 'lane', 'sticky', 'gate', 'narrow', 'decay', 'mirror', 'even', 'odd', 'low', 'spikes']) P[k + '3'] = { k, n: 3 };
P.evenin3 = { k: 'even', n: 3, mv: { o: 1 } }; P.oddin3 = { k: 'odd', n: 3, mv: { o: 1 } }; P.lowin3 = { k: 'low', n: 3, mv: { o: 1 } };
P.checkerin = { h: LAY.checker, mv: { o: 1 } }; P.stripes = { h: (c, r) => ['odd', '', 'even'][c % 3], mv: { o: 1 } };
P.halfcheck = { h: (c, r, C, R) => corner(c, r, C, R) ? ((c ? 1 : 0) + (r ? 1 : 0)) % 2 ? 'even' : 'odd' : '', mv: { o: 1 } };
Object.assign(P, { rowscols: { mv: { w: 1 } }, nextdoor: { mv: { d: 1 } }, nocross: { mv: { j: 1 } }, diagonal: { mv: { w: 2 } }, knight: { mv: { w: 3 } }, three: { mv: { n: 3 } } });
Object.assign(P, { safe1: { e: { 4: 'safe' } }, safe2: { e: { 4: 'safe', 0: 'safe' } }, disp12: { d: { m: 12 } }, disp24: { d: { m: 24 } }, dispinf: { d: { m: 0 } }, lost1: { gone: [4] }, vacancy: { f: ['vacancy'] } });
Object.assign(P, { solitaire: { f: ['solitaire'] }, evens: { f: ['evens'] }, quick: { f: ['quick'] }, deep: { f: ['deep'] }, riser: { f: ['riser'] }, sorter: { f: ['sorter'] }, lean: { f: ['lean'] },
  spark: { bag: { bomb: 2 }, f: ['spark'] }, leader: { bag: { copper: 2 }, f: ['leader'] }, twin: { bag: { twin: 2 } }, flip: { it: { flip: 2 } }, pluck: { it: { pluck: 2 } }, melt: { it: { melt: 2 } }, dyna: { it: { dyna: 2 } }, crowbar: { bag: { key: 2 }, f: ['crowbar'] } });
// long = no goal to reach, so a game shows how many deals a board survives (read `deals`, not the clear rate); flat = every number equally likely
// resort1 = one use of a power-up that gathers every coin and lays each number out on its own tray, like the store games have
Object.assign(P, { long: { long: 1 }, flat: { flat: 1 }, open7: { gone: [2, 5] }, resort1: { it: { resort: 1 } }, resort2: { it: { resort: 2 } } });
// Trapdoor on the middle tray: holds 6, the 7th coin drops the whole pile. trapcost: a drop also uses up a deal. traprest: after a drop the doors hang open,
// and the tray is out of use, for 2 deals. trapsafe: deals never spring it, only your own moves. TRAPW = what the bot thinks a dropped coin of number 1 is worth (see trapPatch)
Object.assign(P, { trap: { f: ['trap'] }, trapcost: { f: ['trap', 'trapcost'] }, traprest: { f: ['trap', 'traprest'] }, trapsafe: { f: ['trap', 'trapsafe'] }, narrow1: { h: (c, r) => c === 1 && r === 1 ? 'narrow' : '' } });
// m8 = at most 8 moves between two deals (a full board with no moves left is lost); m8r = every merge gives one back
// b80 = 80 moves for the whole level, to spend when you like
for (const n of [40, 60, 80, 100, 120]) P['b' + n] = { mb: n };
for (const n of [4, 5, 6, 8, 10, 12, 15, 18, 20, 25]) { P['m' + n] = { ml: n }; P['m' + n + 'r'] = { ml: n, f: ['refund'] }; }
const PIECES = ['solitaire', 'evens', 'vacancy', 'quick', 'deep', 'riser', 'sorter', 'spark', 'leader', 'twin', 'flip', 'pluck', 'melt', 'dyna', 'lean'];
const SETS = {
  bosses: ['plain', 'weaver', 'conductor', 'mason', 'checker', 'checkerin', 'bees', 'turnstile', 'toll', 'vise', 'rot', 'twins', 'miser', 'frost', 'trick', 'fire', 'jester'],
  three: ['plain', 'wall3', 'lane3', 'sticky3', 'gate3', 'narrow3', 'decay3', 'mirror3', 'even3', 'odd3', 'low3', 'evenin3', 'oddin3', 'lowin3'],
  moving: ['plain', 'rowscols', 'nextdoor', 'nocross', 'diagonal', 'three', 'stripes', 'halfcheck', 'checkerin'],
  space: ['plain', 'lost1', 'safe1', 'safe2', 'vacancy', 'disp12', 'disp24', 'dispinf'],
  pieces: ['plain', ...PIECES], piecesw: ['weaver', ...PIECES.map(k => 'weaver+' + k), 'weaver+crowbar'],
};
// "4x3n6:weaver+vacancy" = a 4-column, 3-row board, numbers 1–6
// "@Name" = a finished level from the TRIES block in dev/builder.js, or from a JSON file of {name: level} given in LEVELS. REAL=1 keeps its own deal limit
let TRY = null;
function tries() { if (TRY) return TRY; const src = require('fs').readFileSync(require('path').join(__dirname, '../../dev/builder.js'), 'utf8'), a = src.indexOf('const TRIES='); TRY = {};
  if (a >= 0) for (const l of new Function(src.slice(a, src.indexOf('// END TRIES')) + ';return TRIES')()) TRY[l.name] = l;
  if (process.env.LEVELS) Object.assign(TRY, JSON.parse(require('fs').readFileSync(process.env.LEVELS, 'utf8'))); return TRY; }
function setup(s) {
  if (s[0] === '@') { const lv = tries()[s.slice(1)]; if (!lv) throw Error('no level ' + s); return { lv, f: [], it: {} }; }
  const m = /^(?:(\d)x(\d))?(?:n(\d+))?:?(.*)$/.exec(s), x = { cols: +(m[1] || 3), rows: +(m[2] || 3), nums: +(m[3] || arg('nums', process.env.NUMS || 5)), f: [], e: {}, it: {}, bag: {}, fx: {} };
  for (const k of (m[4] || 'plain').split('+')) { const p = P[k]; if (!p) throw Error('no setup ' + k); for (const q in p) x[q] = q === 'f' ? x.f.concat(p.f) : typeof p[q] === 'object' && !Array.isArray(p[q]) ? { ...x[q], ...p[q] } : p[q]; }
  return x;
}
// S.tdw = what the dropped coins were worth to the bot (bots.js takes it off the board's score), S.tdn / S.tdd = drops by a move / by a deal, S.tdc = coins dropped
function trapPatch(on, w = +(process.env.TRAPW ?? 3)) {
  return [["function doDeal(){worn=[];", `let TDD=0;const tdShut=(st=S)=>st.tdo>0;
function trapDrop(deal){const s=S.slots[4];if(s.length<=6)return;for(const x of s)S.tdw=(S.tdw||0)+${w}*V(x);S.tdc=(S.tdc||0)+s.length;S[deal?'tdd':'tdn']=(S[deal?'tdd':'tdn']||0)+1;s.length=0;S.fr[4]=0;
  ${on('trapcost') ? 'S.dealsLv++;' : ''}${on('traprest') ? 'S.tdo=2;' : ''}}
function doDeal(){worn=[];`],
  ["S.fz=-1;if(C.lvl)S.mvs++;", "S.fz=-1;if(C.lvl)S.mvs++;if(t===4)trapDrop(0);"],
  ["const add=addCoins(S);S.fd=fd;", `TDD=${on('trapsafe') ? 1 : 0};const add=addCoins(S);TDD=0;if(S.tdo>0)S.tdo--;trapDrop(1);S.fd=fd;`],
  ["const capOf=(i,st=S)=>i===TR?TRAYCAP:", "const capOf=(i,st=S)=>i===TR?TRAYCAP:i===4&&tdShut(st)?0:i===4&&TDD?6:"]];
}
function patches(f) {
  const on = k => f.includes(k), p = [];
  if (on('trap')) p.push(...trapPatch(on));
  if (on('spikemove')) p.push(["h.t==='spikes'?1-h.n:0}", "h.t==='spikes'?h.n:0}"], ["S.fz=-1;if(C.lvl)S.mvs++;", "S.fz=-1;if(C.lvl)S.mvs++;for(const i of open())if(hz(i)==='spikes')S.hz[i].n=1-S.hz[i].n;"]); // they flip with every move, not every deal
  if (on('solitaire')) p.push(["return n>0&&(!s.length||fits(topOf(s),mv)||wild(t))?n:0;", "return n>0&&(!s.length||fits(top(s),mv)||wild(t)||top(s)===mv+1)?n:0;"]);
  if (on('evens')) p.push(["C.bag&&vb(v,st).m||CAP;", "v%2?CAP:8;"]);
  if (on('vacancy')) p.push(["const room=openOf(st).filter(i=>dealable(i,st));", "let room=openOf(st).filter(i=>dealable(i,st));{const q=room.filter(i=>st.slots[i].length);if(q.length)room=q}"]);
  if (on('quick') || on('deep')) p.push(["const primed=i=>ready(S.slots[i])&&!noMerge(i);", `const primed=i=>(i===4?runLen(S.slots[i])>=${on('quick') ? 7 : 10}&&top(S.slots[i])>0:ready(S.slots[i]))&&!noMerge(i);`],
    ["const add={}, merged=[], pays=[]", "for(const i of r)if(i===4&&keep[i]==null)keep[i]=S.slots[i].length-runLen(S.slots[i]);const add={}, merged=[], pays=[]"]);
  if (on('deep')) p.push([":CAP-(st.hz[i]?.t==='shrink'", ":CAP+(i===4?2:0)-(st.hz[i]?.t==='shrink'"]);
  if (on('riser')) p.push(["S.streak=0;S.cu=0;S.fz=-1;burnUp();", "S.streak=0;S.cu=0;S.fz=-1;burnUp();{const s=S.slots[4],n=runLen(s);for(let p=s.length-n;p<s.length;p++)s[p]=shift(s[p],1)}"]);
  if (on('sorter')) p.push(["const add=addCoins(S);refill();S.dealsLv++;", "const add=addCoins(S);S.slots[4]=sortGroove(S.slots[4]);refill();S.dealsLv++;"]);
  if (on('lean')) p.push(["-(hasC('lean',st)?1:0)", "-1"]);
  if (on('spark')) p.push(["for(const i of bombs)for(const j of nbrs(i)){", "if(bombs.length){const q=open().filter(j=>!r.includes(j)&&!frozen(j)&&!noMerge(j)&&runLen(S.slots[j])>=7&&top(S.slots[j]));if(q.length){const kp={};for(const j of q)kp[j]=S.slots[j].length-runLen(S.slots[j]);doMerge(q,kp)}}\n  for(const i of [])for(const j of nbrs(i)){"]);
  if (on('leader')) p.push(["S.fz=-1;if(C.lvl)S.mvs++;", "S.fz=-1;if(C.lvl)S.mvs++;for(let p=dst.length-n;p<dst.length;p++)if(K(dst[p])===8){dst[p]=V(dst[p]);if(t!==TR)for(const j of nbrs(t)){const s=S.slots[j];if(frozen(j)||j===f||top(s)!==tv||takeBlock(j,t))continue;let q=Math.min(runLen(s),roomOf(t));while(q-->0)dst.push(s.pop())}}"]);
  if (on('crowbar')) p.push(["if(has(3)){const kg", "if(has(3))for(const j of nbrs(i))if(S.hz[j]){S.off={...S.off,[j]:S.hz[j]};S.hz[j]=null}\n    if(0){const kg"], ["if(C.lvl)lvlLay(S.dealsLv+1);", "if(S.off){for(const j in S.off)S.hz[j]=S.off[j];S.off=null}if(C.lvl)lvlLay(S.dealsLv+1);"]);
  return p;
}
function level(x, seed) {
  const N = x.cols * x.rows, trays = Array.from({ length: N }, () => ({})), rnd = seeded(seed * 409 + 7);
  if (x.h) trays.forEach((t, i) => { const k = x.h(i % x.cols, Math.floor(i / x.cols), x.cols, x.rows); if (k) t.h = typeof k === 'string' ? { t: k, k: 0 } : { ...k, k: 0 }; });
  if (x.n) { const o = [...trays.keys()]; for (let i = N; i > 1;) { const j = Math.floor(rnd() * i--); [o[i], o[j]] = [o[j], o[i]]; } for (const i of o.slice(0, x.n)) trays[i].h = { t: x.k, k: 0, v: Math.ceil(x.nums / 2) }; } // the same trays for every kind
  for (const i in x.e) trays[i].e = x.e[i];
  if (x.d) trays[4].h = { t: 'disp', k: 0, m: x.d.m };
  for (const i of x.gone || []) trays[i] = { s: 2 };
  return { cols: x.cols, rows: x.rows, trays, goal: x.long ? { t: 'make', v: 99, n: 99 } : { t: 'make', v: x.nums + 1, n: 4 }, deal: { ...(x.flat ? { skew: 100 } : {}), lo: 1, hi: x.nums, share: 90, pmin: (x.pm || [2, 5])[0], pmax: (x.pm || [2, 5])[1], first: 2 }, mv: x.mv || {}, fx: x.fx, bag: x.bag };
}

// ---- the players: one planner, different depth
const LOOK = { sloppy: [2, 8, .25], careful: [2, 8, 0], deep: [5, 10, 0] };
const DUMMY = () => .5, cp = S => ({ ...clone(S), it: S.it && { ...S.it } });
function play(j) {
  const x = setup(j.c), G = loadRules({ seed: j.s, patches: patches(x.f) }), [depth, width, miss] = LOOK[j.bot], rnd = seeded(j.s * 104729 + 3), sol = x.f.includes('solitaire'), qk = x.f.includes('quick') || x.f.includes('deep');
  G.C = G.lvlCfg(G.fixLevel(x.lv ? { ...x.lv, seed: 0, ...(process.env.REAL ? {} : { lim: 0 }) } : level(x, j.s))); G.shapeCfg(); G.newState(); G.S.it = { ...x.it };
  const settle = () => { let q = 0; while (G.mergeable().length && q++ < 50) G.doMerge(); };
  const val = () => { let v = base0(G) + (G.lvlDone() ? 1e5 : 0); // reaching the goal beats everything
    if (sol) for (const i of G.open()) { const s = G.S.slots[i]; for (let p = 1; p < s.length; p++) if (G.V(s[p - 1]) === G.V(s[p]) + 1) v += 7; } // a tidy staircase is hardly a mess
    if (qk) { const r = G.runLen(G.S.slots[4]); v += r * r * .4; }
    return v; };
  const item = a => { const s = G.S.slots[a.i]; G.S.it[a.k]--; if (a.k === 'resort') resort(); else if (a.k === 'dyna') G.S.slots[a.i] = []; else if (a.k === 'flip') s.reverse(); else if (a.k === 'melt') { const m = Math.min(...s.map(G.V)); G.S.slots[a.i] = s.map(() => m); }
    else { const run = s.splice(a.b, a.n); G.S.slots[a.t].push(...run); } };
  const resort = () => { const at = G.open().filter(i => !G.frozen(i)), by = {}, ch = []; for (const i of at) { for (const c of G.S.slots[i]) (by[c] ||= []).push(c); G.S.slots[i] = []; }
    for (const v in by) while (by[v].length) ch.push(by[v].splice(0, G.CAP));
    ch.sort((a, b) => b.length - a.length); for (const c of ch) while (c.length) { const t = at.filter(i => G.roomOf(i) > 0).sort((a, b) => G.S.slots[a].length - G.S.slots[b].length)[0]; G.S.slots[t].push(...c.splice(0, G.roomOf(t))); } };
  const act = a => { if (a.m) G.doMove(...a.m); else if (a.k) item(a); else G.doDeal(); settle(); };
  const moves = () => useful(G, legalMoves(G)).map(m => ({ m }));
  const items = () => { const out = []; for (const k in G.S.it) if (G.S.it[k] > 0) for (const i of G.open()) { const s = G.S.slots[i]; if (s.length < 2 || G.frozen(i)) continue;
    if (k === 'resort') { out.push({ k, i }); break; }
    if (k !== 'pluck') { out.push({ k, i }); continue; }
    for (let b = 0; b < s.length;) { let e = b; while (e < s.length && G.V(s[e]) === G.V(s[b])) e++; if (e < s.length) for (const t of G.open()) if (t !== i && G.roomOf(t) >= e - b && (!G.S.slots[t].length || G.top(G.S.slots[t]) === G.V(s[b])) && !G.blocked(i, t)) out.push({ k, i, b, n: e - b, t }); b = e; } } return out; };
  const S1 = f => { const S0 = G.S; G.setRng(DUMMY); try { return f(S0); } finally { G.S = S0; G.setRng(G.rng); } };
  // the best plan of up to `depth` moves, or null if nothing beats the board as it is
  let used = 0, m0 = 0; const left = () => x.mb ? x.mb - mv : x.ml ? x.ml - used + (x.f.includes('refund') ? G.S.merges - m0 : 0) : 1e9;
  const plan = () => S1(S0 => { let front = [{ S: S0, p: [] }], best = null, bs = val() + .5; const seen = new Set();
    for (let d = 0; d < Math.min(depth, left()); d++) { const next = [];
      for (const { S, p } of front) { G.S = S; const ms = moves(); for (const a of ms) { G.S = cp(S); act(a); const key = JSON.stringify(G.S.slots) + G.S.merges; if (seen.has(key)) continue; seen.add(key); next.push({ S: G.S, p: [...p, a], v: val() }); } }
      next.sort((a, b) => b.v - a.v); front = next.slice(0, width); if (front.length && front[0].v > bs) { bs = front[0].v; best = front[0].p; } if (!front.length) break; }
    return best; });
  const bestOf = (as, min) => S1(S0 => { let b = null, bs = min; for (const a of as) { G.S = cp(S0); act(a); const v = val(); if (v > bs) { bs = v; b = a; } } return b; });
  let mv = 0, since = 0, q = [], end = '', opened = null; const shut = {}; settle(); // locks: the deal the number lock opened on, and how many deals each tray was closed for
  const cap = G.open().reduce((a, i) => a + G.CAP, 0), fill = () => G.open().reduce((a, i) => a + G.S.slots[i].length, 0) / cap;
  for (;;) {
    if (G.lvlDone()) { end = 'win'; break; }
    if (G.S.dealsLv >= MAXD) { end = 'long'; break; }
    if (G.isOver()) { const a = bestOf(items(), -Infinity); if (!a) { end = 'full'; break; } act(a); continue; }
    let a = null;
    if (left() <= 0) { if (x.mb) { end = 'moves'; break; } if (!G.canDealNow()) { end = 'full'; break; } since = 0; q = []; act({}); used = 0; m0 = G.S.merges; continue; }
    if (since < 80) { const ms = miss && rnd() < miss ? moves() : []; if (ms.length) { a = ms[Math.floor(rnd() * ms.length)]; q = []; } else { if (!q.length) q = plan() || []; a = q.shift(); } }
    if (!a && fill() > .6) a = bestOf(items().filter(a => a.k !== 'resort'), val() + 40); // the re-sort waits until the board is full
    if (!a && !G.canDealNow()) { a = since < 160 ? bestOf(moves().concat(items()), -Infinity) : null; if (!a) { end = 'full'; break; } }
    if (a?.m || a?.k) { mv++; since++; used++; } else { a = {}; since = 0; q = []; }
    if (!a.m && !a.k) for (const i of G.open()) if (G.shutWhy(i)) shut[i] = (shut[i] || 0) + 1;
    act(a); if (!a.m && !a.k) { used = 0; m0 = G.S.merges; } if (opened == null && G.S.lk) opened = G.S.dealsLv;
  }
  return { c: j.c, bot: j.bot, s: j.s, end, d: G.S.dealsLv, mv, opened, shut, td: [G.S.tdn || 0, G.S.tdd || 0, G.S.tdc || 0] };
}

if (process.env.GAPW) {
  process.on('message', j => { if (!j) process.exit(0); let r; try { r = play(j); } catch (e) { r = { err: j.c + ' ' + e.stack }; } process.send(r); }); process.send('r');
} else if (require.main === module) {
  const cs = arg('configs') ? arg('configs').split(';') : SETS[arg('set', 'bosses')], bots = arg('bots', 'sloppy,careful,deep').split(','), runs = +arg('runs', 60), jobs = [], all = [], t0 = Date.now(), W = +arg('workers', 6); let live = W, err = 0;
  for (let s = 1; s <= runs; s++) for (const c of cs) for (const bot of bots) jobs.push({ c, s, bot });
  for (let w = 0; w < W; w++) { const p = fork(__filename, [], { env: { ...process.env, GAPW: '1', NUMS: arg('nums', process.env.NUMS || '5') } });
    p.on('message', m => { if (m !== 'r') { if (m.err) { if (!err++) console.error(m.err); } else all.push(m); } p.send(Date.now() - t0 > 1000 * +arg('budget', 55) ? null : jobs.shift() || null); });
    p.on('exit', () => { if (!--live) report(); }); }
  const by = (c, b) => { const m = {}; for (const x of all) if (x.c === c && x.bot === b) m[x.s] = x; return m; }, avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), pc = v => (Math.round(100 * v) + '%').padStart(5);
  const at = (x, D) => x.end === 'win' && x.d <= D ? 1 : 0;
  function diff(A, B, D) { const d = Object.keys(A).filter(s => B[s]).map(s => at(A[s], D) - at(B[s], D)), m = avg(d), se = Math.sqrt(avg(d.map(v => (v - m) ** 2)) / (d.length || 1)); return `${m >= 0 ? '+' : ''}${Math.round(100 * m)}`.padStart(5) + ` ±${Math.round(196 * se)}`.padEnd(5); }
  function report() {
    if (arg('out')) require('fs').writeFileSync(arg('out'), JSON.stringify(all));
    const REF = by(cs[0], 'careful'), lim = m => { for (let D = 1; D < MAXD; D++) if (avg(Object.values(m).map(x => at(x, D))) >= .6) return D; return MAXD; }, D0 = lim(REF);
    console.log(`${all.length} games, ${jobs.length} not played, ${Math.round((Date.now() - t0) / 1000)} s${err ? `, ${err} crashed` : ''}. Same limit for all = ${D0} deals (careful clears ~60% of ${cs[0]}); own limit = ~60% on that setup`);
    console.log('setup'.padEnd(24) + 'runs  careful: ' + `in ${D0}  no limit  full board  moves/deal | own limit  sloppy careful deep | mistakes cost  planning pays`);
    for (const c of cs) { const [s, k, d] = ['sloppy', 'careful', 'deep'].map(b => by(c, b)), kv = Object.values(k); if (!kv.length) continue; const D = lim(k), r = (m, D) => avg(Object.values(m).map(x => at(x, D)));
      console.log(c.padEnd(24) + String(kv.length).padStart(4) + '          ' + pc(r(k, D0)) + '   ' + pc(r(k, MAXD)) + '      ' + pc(avg(kv.map(x => x.end === 'full' ? 1 : 0))) + '      ' + (avg(kv.map(x => x.mv / Math.max(1, x.d)))).toFixed(1).padStart(5) + '    |   ' + (D === MAXD ? 'none' : String(D)).padStart(4) + '     ' + pc(r(s, D)) + ' ' + pc(r(k, D)) + '  ' + pc(r(d, D)) + ' |  ' + diff(k, s, D) + '    ' + diff(d, k, D) + (c.includes('trap') ? `   drops a game, own / by a deal / coins lost: ${[0, 1, 2].map(q => avg(Object.values(d).map(x => x.td[q])).toFixed(1)).join(' / ')}` : '')); }
  }
}
module.exports = { trapPatch, play, patches, level, setup };
