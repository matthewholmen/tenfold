#!/usr/bin/env node
// The Clock Tower: first its rules, then how often the careful bot clears it at a person's speed, per act.
//   node tools/sim/clock.js [--runs 24] [--tempo 1.3,1.8,2.4] [--chs 6,8,13] [--rules]
// PACE='[[5,14,.5,6.5],[5,13,.5,6],[5,12,.5,5.5]]' PILES=4 COINS=2,3 tries other settings.
const { fork } = require('child_process'), A = require('assert'), os = require('os');
const { loadRules } = require('./load.js'), P = require('./play.js'), { BOTS, score } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, E = process.env;
const patches = [...(E.PILES ? [['CLOCKPILES=3', 'CLOCKPILES=' + E.PILES]] : []), ...(E.COINS ? [['CLOCKCOINS=[2,3]', `CLOCKCOINS=[${E.COINS}]`]] : [])];
function fight(ch, s) {
  const G = loadRules({ seed: s * 31 + ch, patches }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setLife(4); G.setMovesCost(1); G.noise = () => 0;
  if (E.PACE) G.CLOCK.splice(0, 3, ...JSON.parse(E.PACE));
  Object.assign(G.CHAPS[ch - 1], { b: 'clock', r: [G.CHAPS[ch - 1].r[1] - 3, G.CHAPS[ch - 1].r[1]] }); G.campJump(ch - 1, 3, 20, { hammer: 1, up: 1 }); while (G.S.pick.length) G.openGroove(G.locked()[0]); return G;
}
// nothing worth a deal to look at: a person would go on tidying, so take the best move that makes the board better at all
function busy(G, a) { if (a.type !== 'deal') return a; let b = a, bs = score(G) + .5;
  for (const m of P.useful(G, P.legalMoves(G))) { const x = { type: 'move', m }, s = P.peek(G, x, score); if (s > bs) { bs = s; b = x; } } return b; }
function run({ ch, s, tempo }) {
  const G = fight(ch, s), bot = BOTS.careful(s), r = { choices: 0, wide: 0 }; let win = 0;
  for (let n = 0; n < 3000 && G.S.el < 4e5; n++) {
    P.settle(G); if (G.S.shop || G.chIdx(G.S.level) > ch - 1) { win = 1; break; }
    if (G.S.over || G.isOver()) break;
    let a = busy(G, bot.choose(G, r)); if (a.type === 'deal' && !G.canDealNow() && !(a = bot.stuck(G, r))) break;
    const el = G.S.el, S = G.S, d = P.clockTurn(G, a, tempo); r.t = (d === 'act' && G.S !== S ? el : S.el || el) / 1000; r.d = S.dealsLv || r.d;
  }
  return { ch, tempo, win, t: r.t, d: r.d };
}
function rules() {
  let n = 0;
  for (const ch of [2, 5, 9, 14]) for (let s = 1; s < 9; s++) {
    const G = fight(ch, s), S = G.S; A.equal(G.bossOf(S.level), 'clock'); A.equal(G.par(S), 0); A.equal(G.dealCost(), 0); A(G.canPay()); A.equal(S.el, 0);
    const at = [0, 2, 6, 8].filter(G.isOpen); A.equal(at.filter(i => S.ench[i] === 'maw').length, 1); A.equal(at.filter(i => S.ench[i] === 'under').length, at.length - 1);
    A.equal(S.ench.filter(e => e === 'maw').length, 1); A(S.slots.every(x => x.length <= 10)); let was = 99;
    A.equal(G.lvlNext(), G.CLOCK[0][0]); A(!P.pass(G, 1)); A(Math.abs(G.lvlNext() - G.CLOCK[0][0] + 1) < 1e-6); P.pass(G, 5); A.equal(S.dealsLv, 1);
    { const s0 = S.slots, el = S.el; S.slots = s0.map(() => [1, 2, 1, 2, 1, 2, 1, 2, 1, 2]); A(!G.canDealNow()); P.pass(G, 1); A(!S.over); P.pass(G, G.CLOCKJAM); A(S.over); S.over = false; S.slots = s0; S.el = el; G.jamEl = null; } // jammed = lost, a moment later
    for (let d = 1; d < 30; d++) { S.dealsLv = d; const p = G.clockPace(); A(p <= was && p >= 3); was = p; } n++;
    const T = loadRules({ seed: s }); T.C = { ...T.modeCfg('campaign'), cfgv: 3 }; T.shapeCfg(); T.setPools(1); A(T.poolDraw().every(x => x)); T.C.cas = 1; for (let q = 0; q < 20; q++) A(!T.poolDraw().some(x => x.b === 'clock'));
  }
  console.log(`the Clock Tower's rules hold (${n} fights set up)`);
}
if (E.CLOCKW) { process.on('message', j => { if (!j) process.exit(0); let r; try { r = run(j); } catch (e) { r = { err: String(e.stack) }; } process.send(r); }); process.send('r'); }
else { rules(); if (!process.argv.includes('--rules')) {
  const chs = arg('chs', '6,8,13').split(',').map(Number), ts = arg('tempo', '1.3,1.8,2.4').split(',').map(Number), jobs = [], all = [], t0 = Date.now(); let live = +arg('procs', Math.min(6, os.cpus().length - 2)), errs = 0;
  for (let s = 1; s <= +arg('runs', 24); s++) for (const ch of chs) for (const tempo of ts) jobs.push({ ch, s, tempo });
  for (let k = live; k--;) { const c = fork(__filename, [], { env: { ...E, CLOCKW: '1' } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() - t0 > 60000 ? null : jobs.shift() || null); });
    c.on('exit', () => { if (--live) return; console.log(`${all.length} fights, ${jobs.length} not played${errs ? `, ${errs} CRASHED` : ''}`);
      for (const ch of chs) console.log(`chapter ${ch}`.padEnd(12) + ts.map(t => { const l = all.filter(r => r.ch === ch && r.tempo === t), w = l.filter(r => r.win), md = (a, k) => a.map(r => r[k]).sort((x, y) => x - y)[a.length >> 1]; return `${t}s: ${Math.round(100 * w.length / l.length)}%  ${Math.round(md(l, 't'))}s ${md(l, 'd')} deals`.padEnd(28); }).join('')); }); }
} }
