#!/usr/bin/env node
// Ouroboros (tray key `ring`): at every deal the matching coins on top go to the bottom.
//   node tools/sim/ring.js                       the rule, checked
//   node tools/sim/ring.js --play [--runs 40] [--ch 4,6,8,10] [--kinds none,run,one,…] [--count 2] [--procs 3] [--budget 400]
// --play: the careful bot plays levels 1 to 3 of a chapter, the same dice for every kind, with no obstacles and --count trays of that kind (none: plain trays).
//   --fight with --play: only the boss fight, where moves cost (all bosses by turns, set up as in fights.js). A kind can end in =9: on that many trays
//   run = as built · one = only one coin goes round · run+ / one+ = the same, after the deal's coins have landed · any other tray key: that tray
//   move = the piles turn after every move you make (not the two trays of the move), instead of at a deal
//   -know after a kind: the bot also looks at how the board will lie once the piles have turned (it still doesn't know what's dealt)
const { fork } = require('child_process'), A = require('assert');
const { loadRules } = require('./load.js'), { settle, apply, canDeal, peek, legalMoves, useful } = require('./play.js'), { BOTS, score } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };

// ---- the rule
function check() {
  const lvl = (trays, more = {}) => { const G = loadRules({ seed: 3 }); G.C = G.lvlCfg(G.fixLevel({ cols: 3, rows: 3, cap: 10, deal: { on: 1, lo: 1, hi: 5, pmin: 2, pmax: 3, first: 0 }, ...more, trays: Array.from({ length: 9 }, (_, i) => trays[i] || {}) })); G.shapeCfg(); G.newState(); return G; };
  const after = (c, t = {}, f) => { const G = lvl({ 0: { e: 'ring', c, ...t } }); if (f) f(G); G.dealTick(); return G.S.slots[0].join(); };
  A.equal(after([3, 3, 2, 2, 2]), '2,2,2,3,3', 'the matching coins on top go under');
  A.equal(after([2, 3, 2, 2]), '2,2,2,3', 'and join their own number there');
  A.equal(after([4]), '4', 'one coin'); A.equal(after([4, 4, 4]), '4,4,4', 'one number'); A.equal(after([]), '', 'empty');
  A.equal(after([1, 1, 1, 1, 1, 2, 2, 2, 3, 3]), '3,3,1,1,1,1,1,2,2,2', 'a full mixed pile turns too');
  A.equal(after([1, -2, -2, -2]), '-2,-2,-2,1', 'tied coins stay together');
  A.equal(after([1, 2, 6003]), '1,2,6003', 'a Lead coin on top holds the pile');
  A.equal(after([1, 2], { i: 3 }), '1,2', 'ice'); A.equal(after([1, 2], { h: { t: 'spikes', v: 1, k: 0 } }), '1,2', 'raised spikes');
  A.equal(after([1, 2], {}, G => { G.S.hz[0] = { t: 'sticky', b: 1, lv: 0, n: 1, w: 3, d: 0 }; }), '1,2', 'stuck coins');
  A.equal(after([1, 2], { h: { t: 'sticky', k: 0 } }, G => { G.S.hz[0].n = 0; }), '2,1', 'loose coins on Sticky');
  let G = lvl({ 0: { e: 'ring', c: [1, 2] }, 1: { c: [1, 2] } }); G.doDeal(); A.equal(G.S.slots[0].slice(0, 2).join(), '2,1', 'before the coins land'); A.deepEqual({ ...G.rolled }, { 0: 1 }); A.equal(G.S.slots[1].slice(0, 2).join(), '1,2', 'other trays keep still');
  // never by itself a merge, no coin lost, and three deals bring a pile of three numbers round
  let s = [1, 2, 2, 3]; G = lvl({ 0: { e: 'ring', c: s } }); for (let k = 0; k < 3; k++) G.dealTick(); A.equal(G.S.slots[0].join(), s.join(), 'round in three');
  // off the board everywhere but in the builder
  G = loadRules(); A(!('ring' in G.CENCH) && !('ring' in G.CAMPTRAY) && !G.SHOPCH?.ring);
  for (const m of ['campaign', 'casual', 'classic', 'sandbox', 'adventure', 'bag', 'run']) for (let seed = 1; seed <= 60; seed++) { const G = loadRules({ seed }); G.C = { ...G.modeCfg(m), cfgv: 3 }; G.shapeCfg(); G.newState(); A(!G.S.ench.concat(G.S.pick).includes('ring'), m); }
  console.log('Ouroboros: the rule is good');
}

// ---- how much it helps or hurts
const HOOK = 'function rollAll(l){rolled={};for(const i of l){const s=S.slots[i], n=lift(s);', LATE = 'dealing=0;for(const j in hopped)';
function run({ s, ch, kind, count, b }) {
  const full = kind; if (kind.includes('=')) { count = +kind.split('=')[1]; kind = kind.split('=')[0]; }
  const know = kind.endsWith('-know'), k0 = kind.replace('-know', ''), late = k0.endsWith('+'), k = k0.replace('+', ''), ring = ['run', 'one', 'move'].includes(k);
  const patches = [['const OBSP=[.4,.4,.3,.4]', 'const OBSP=[-1,-1,-1,-1]'], ["if(st==='haz')placeObs(msg,r);", "if(st==='haz');"]];
  if (k === 'one') patches.push([HOOK, HOOK.replace('n=lift(s)', 'n=lift(s)?s.at(-1)<0?3:1:0')]);
  if (k === 'move') patches.push(['  rollAll(go);\n', ''], ['  const trap=trapMove(t);\n', '  const trap=trapMove(t);rollAll(open().filter(i=>i!==f&&i!==t&&rolls(i)));\n']);
  if (late) patches.push(['  rollAll(go);\n', '  rollGo=go;\n'], ['let rolled={};', 'let rolled={},rollGo=[];'], [LATE, 'dealing=0;rollAll(rollGo);for(const j in hopped)']);
  if (b) patches.push(['function wayChap(k,b){const d=CHAPS[k];', 'function wayChap(k,b){const d=CHAPS[k];return CH(d.a,d.b,[],d.r,MK,({2:7,7:9,12:11})[k]||d.lim);']);
  const G = loadRules({ seed: s, patches });
  G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1);
  if (b) { G.setLife(4); G.setMovesCost(1); G.noise = () => G.priced() ? (p => 8 * p + (p > G.S.cash ? 400 : 0))(G.dealCost()) : 0; G.CHAPS[ch - 1].b = b; G.campJump(ch - 1, 3, 20, { hammer: 1, up: 1 }); place(G); }
  else { G.campJump(ch - 1, 0, 0, {}); place(G); G.S.shop = null; delete G.S.drs; delete G.S.dr; G.S.hz = G.S.hz.map(() => null); G.S.ice = G.S.ice.map(() => 0); }
  G.S.ench = G.S.ench.map(() => '');
  const spots = G.open().slice(); let x = s * 7919 + 13; for (let q = 0; q < count && kind !== 'none'; q++) { x = (x * 48271) % 2147483647; G.S.ench[spots.splice(x % spots.length, 1)[0]] = ring ? 'ring' : k; }
  settle(G);
  // what a person sees coming: half of a board's worth is how it lies after the turn
  const seen = G2 => { const S = G2.S, keep = S.slots; let v = score(G2); S.slots = keep.map((p, i) => { if (S.ench[i] !== 'ring' || G2.frozen(i)) return p; const n = k === 'one' ? 1 : G2.lift(p); return n && n < p.length ? [...p.slice(-n), ...p.slice(0, -n)] : p; }); v = (v + score(G2)) / 2; S.slots = keep; return v; };
  const smart = { choose(G) { const acts = useful(G, legalMoves(G)).map(m => ({ type: 'move', m })); if (!acts.length) return { type: 'deal' }; const base = seen(G);
    const one = acts.map(a => ({ a, s: peek(G, a, seen) })).sort((p, q) => q.s - p.s); let best = null, bs = -Infinity;
    for (const { a, s } of one.slice(0, 8)) { const v = peek(G, a, G2 => { let m = s; for (const b of useful(G2, legalMoves(G2))) m = Math.max(m, peek(G2, { type: 'move', m: b }, seen)); return m; }) + .01 * s; if (v > bs) { bs = v; best = a; } }
    return bs > base + .5 ? best : { type: 'deal' }; }, stuck: BOTS.careful(s).stuck };
  const bot = know ? smart : BOTS.careful(s), r = { kind: full, ch, b, s, lost: 0, deals: 0, moves: 0, rolls: 0 }; let since = 0;
  for (let n = 0; n < 6000; n++) {
    settle(G); if (b ? G.chIdx(G.S.level) > ch - 1 || G.S.shop : G.lvIn(G.S.level) === 3 || G.S.shop) break;
    if (G.isOver() || G.S.dealsLv > (b ? 40 : 60)) { r.lost = G.lvIn(G.S.level) + 1; break; }
    let a = since < 60 ? bot.choose(G, { choices: 0, wide: 0 }) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) { r.lost = G.lvIn(G.S.level) + 1; break; } }
    if (a.type === 'deal') { r.deals++; since = 0; } else { r.moves++; since++; }
    G.rolled && Object.keys(G.rolled).forEach(q => delete G.rolled[q]); apply(G, a); if (a.type === 'deal' || k === 'move') r.rolls += Object.keys(G.rolled).length;
  }
  r.lv = G.lvIn(G.S.level); return r;
}

if (process.env.RINGW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = run(j); } catch (e) { r = { err: String(e.stack || e) }; } process.send(r); }); process.send('r'); }
else if (!process.argv.includes('--play')) check();
else {
  const kinds = arg('kinds', 'none,run,one').split(','), chs = arg('ch', '4,6,8,10').split(',').map(Number), jobs = [], all = [], t0 = Date.now();
  for (let s = 1; s <= +arg('runs', 40); s++) for (const ch of chs) for (const kind of kinds) jobs.push({ s: s * 100 + ch, ch, kind, count: +arg('count', 2) });
  if (process.argv.includes('--fight')) { jobs.length = 0; const B = Object.keys(loadRules().BOSS), from = +arg('from', 0);
    for (let s = 1 + from; s <= +arg('runs', 6) + from; s++) for (const b of B) for (const ch of chs) for (const kind of kinds) jobs.push({ s: s * 31 + ch, ch, kind, b, count: +arg('count', 2) }); }
  let live = +arg('procs', 3), errs = 0;
  for (let w = live; w > 0; w--) { const c = fork(__filename, [], { env: { ...process.env, RINGW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > +arg('budget', 400) * 1000 ? null : jobs.shift() || null); });
    c.on('exit', () => { if (!--live) report(); }); }
  function report() {
    if (process.argv.includes('--fight')) { const by = {}; for (const r of all) (by[r.b + r.ch + '/' + r.s] ||= {})[r.kind] = r; const l = Object.values(by).filter(x => kinds.every(k => x[k])); // only fights every kind has played
      console.log(`${l.length} fights each, ${jobs.length} not started${errs ? `, ${errs} CRASHED` : ''}\nkind          won     against ${kinds[0]}: won more / fewer   deals   moves per deal   turns per deal`);
      for (const k of kinds) { const n = f => l.reduce((a, x) => a + f(x[k], x[kinds[0]]), 0), d = n(r => r.deals); console.log(k.padEnd(14) + (Math.round(100 * n(r => !r.lost) / l.length) + '%').padEnd(16) + `${n((r, q) => !r.lost && q.lost ? 1 : 0)} / ${n((r, q) => r.lost && !q.lost ? 1 : 0)}`.padEnd(27) + (d / l.length).toFixed(1).padEnd(8) + (n(r => r.moves) / d).toFixed(1).padEnd(17) + (n(r => r.rolls) / d).toFixed(2)); }
      if (arg('out')) require('fs').writeFileSync(arg('out'), JSON.stringify(all)); return; }
    console.log(`${all.length} played, ${jobs.length} not started${errs ? `, ${errs} CRASHED` : ''}\nkind          reached the boss  lost on 1/2/3   deals per level   moves per deal   turns per deal`);
    for (const k of kinds) { const l = all.filter(r => r.kind === k); if (!l.length) continue; const n = f => l.reduce((a, r) => a + f(r), 0), lv = n(r => r.lost ? r.lv : 3), d = n(r => r.deals);
      console.log(`${k.padEnd(14)}${String(Math.round(100 * n(r => !r.lost) / l.length)).padStart(4)}% of ${l.length}`.padEnd(32) + [1, 2, 3].map(q => l.filter(r => r.lost === q).length).join('/').padEnd(16) + (d / Math.max(1, lv)).toFixed(1).padEnd(18) + (n(r => r.moves) / d).toFixed(1).padEnd(17) + (n(r => r.rolls) / d).toFixed(2)); } }
}
