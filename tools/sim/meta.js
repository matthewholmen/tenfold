#!/usr/bin/env node
// Progress between runs, tested on the real rules (Dec 28 2026, notes/meta-progression.md). Nothing here is in the game: every power, tray level,
// starting kit and rung of the ladder is a patch on the rules, or something this file does to the board.
//   node tools/sim/meta.js --set powers|limits|trays|kits|rungs [--runs 40] [--seed 0] [--budget 55]   one attempt at each of a few chapters (--at 4,7,11,13)
//   node tools/sim/meta.js --set life --depths 0,2,4 --tiers 0,1,2,3 [--to 14]     whole runs on one life, from chapter 1 (--from 6: from the stairs)
//   node tools/sim/meta.js --set act --act 1 --steps 1,3,5 --tiers 0,1,2,3          one act on one life, a step of a Challenge each
//   node tools/sim/meta.js --set bag [--act 1 --steps 1 | --endless]               five slots, duplicates, four signs
//   node tools/sim/meta.js --set endless --tiers 0,1,2,3                            one life from chapter 15, five numbers, a rule more every chapter
//   node tools/sim/meta.js --set deep [--at 15,20,25,28]                            chapters past the end, one attempt each
//   --only a,b: just those rows · --show FILES: tables of results from earlier runs (each run adds a file to tools/sim/out/, so slices with another
//   --seed add up). 6 workers, so run one at a time.
const { fork } = require('child_process'), fs = require('fs'), path = require('path');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal, clone, legalMoves } = require('./play.js'), { BOTS, score } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };

// ---- the patches. __M = what this run has bought (tray levels, wall signs) and how deep it is on the ladder; read as the rules run
const PATCHES = [
  ['const GOLDPAY=2;', 'const GOLDPAY=2, M=globalThis.__M;'],
  ["S.ench[i]==='gold'?GOLDPAY:0)", "S.ench[i]==='gold'?GOLDPAY+M.gold-1:0)"], // Mint: +1 gold a level
  ["+(S.ench[i]==='forge'||snake(i)?1:0)", "+(S.ench[i]==='forge'?M.forge:snake(i)?1:0)"], // Forge: one more coin a level
  ['const primed=i=>ready(S.slots[i])&&', "const primed=i=>(ready(S.slots[i])||M.fless>0&&S.ench[i]==='forge'&&S.slots[i].length>=CAP-M.fless&&runLen(S.slots[i])===S.slots[i].length&&!!top(S.slots[i]))&&"], // or: merges with fewer coins
  ["  const full=room.filter(i=>st.ench[i]==='fill');", "  if(M.magnet>1){const h=range(st.level)[1], m=room.filter(i=>st.ench[i]==='magnet'&&top(st.slots[i])&&top(st.slots[i])<=h&&roomOf(i,st)>1);room.unshift(...m,...room.splice(0).filter(i=>!m.includes(i)))}\n  const full=room.filter(i=>st.ench[i]==='fill');"], // Magnet 2: a deal never skips it
  ['&&t&&t<=hi&&roomOf(i,st)>1?t:0;', "&&t&&t<=hi&&roomOf(i,st)>1?t:M.under>1&&st.ench[i]==='under'&&V(s[0])&&V(s[0])<=hi&&roomOf(i,st)>1?V(s[0]):0;"], // Underneath 2: what slides in matches the bottom coin
  ['Math.max(1,bp+Math.floor(heavy/k)', "Math.max(1,bp+(mag&&mg&&M.magnet>2?2:0)+Math.floor(heavy/k)"], // Magnet 3: two more coins
  // Magnet, another level 2: at every deal it pulls the matching coins off the top of the trays next door, never the one that would fill it. (A Safe that sorts itself was
  // tried and does nothing: coins only ever go onto their own number, so a Safe never holds a mixed pile)
  ['dealTick();trapDeal();S.shop=null;', "dealTick();if(M.pull)for(const i of open())if(S.ench[i]==='magnet'&&!frozen(i)&&top(S.slots[i]))for(const j of nbrs(i)){const v=top(S.slots[i]);while(roomOf(i)>1&&!frozen(j)&&!noSource(j)&&S.slots[j].at(-1)===v)S.slots[i].push(S.slots[j].pop())}trapDeal();S.shop=null;"],
  ['const dealable=(i,st=S)=>', 'const dealable=(i,st=S)=>M.skip!==i&&'], // the Umbrella power: the next deal misses this tray
  // the ladder
  ['?chap(st?.level||1,st).lim:', '?chap(st?.level||1,st).lim-M.lim:'],
  ["+(hasC('gambler')?1:0)+vow('price');", "+(hasC('gambler')?1:0)+M.price;"],
  ['rng()>=OBSP[a]||', 'rng()>=OBSP[a]+M.obs*.2||'], ['>=OBSMAX[a]||', '>=OBSMAX[a]+M.obs||'],
  ['hzN=()=>staged()?STAGE:breakN();', 'hzN=()=>staged()?STAGE+M.hold:breakN();'],
  ['Math.min(CTRAYS[1],at.length-2)', 'Math.min(M.few?3:CTRAYS[1],at.length-2)'],
  ['Math.max(1,r[0]-XNUM)', 'Math.max(1,r[0]-(M.x||M.xb&&lvIn(l)===3?1:0))'], // xb = one more number in boss fights only
  ['lo+ENDW-1]', 'lo+(M.end||ENDW)-1]'], // endless: how many numbers
  ["return glyAll().map(g=>GLYPHS<2&&GLIMIT[g]?'':g)}", "return M.signs>1?[0,1,2,3].map(i=>['gold','spot','more','bat','crack','match'][(chIdx(S.level)+i)%6]):glyAll().map(g=>GLIMIT[g]?M.limits?g:'':M.signs?g:'')}"], // signs 2 = a good one on all four walls
  ['revCost=()=>REVIVE*2**S.rv;', 'revCost=()=>(M.norev?1e6:REVIVE)*2**S.rv;'],
];
const PLAIN = { gold: 1, forge: 1, fless: 0, magnet: 1, pull: 0, safe: 1, under: 1, skip: -1, lim: 0, price: 0, obs: 0, hold: 0, few: 0, x: 0, limits: 0, signs: 0, norev: 0, one: 0, bag: 0, xb: 0, end: 0 };

// ---- the powers: every way to use one on this board, and what it does. A bundle or a lead coin counts as too heavy for the one-coin powers
const one = c => c > 0 && Math.floor(c / 1000) !== 6, runs = (G, i) => G.runLen(G.S.slots[i]);
const free = G => G.open().filter(i => !G.frozen(i) && G.S.hz[i]?.t !== 'disp');
const fuseAt = need => ({ at: G => free(G).filter(i => runs(G, i) >= need && runs(G, i) < G.CAP && G.top(G.S.slots[i]) && !G.noMerge(i)).map(i => [i]),
  go: (G, [i]) => { const n = runs(G, i); G.doMerge([i], { [i]: G.S.slots[i].length - n }); } });
const POWERS = {
  swapall: { at: G => { const o = free(G); return o.flatMap((i, a) => o.slice(a + 1).filter(j => G.S.slots[i].length || G.S.slots[j].length).map(j => [i, j])); },
    go: (G, [i, j]) => { const s = G.S.slots; [s[i], s[j]] = [s[j], s[i]]; [G.S.fr[i], G.S.fr[j]] = [G.S.fr[j], G.S.fr[i]]; } },
  swaptop: { at: G => { const o = free(G).filter(i => one(G.S.slots[i].at(-1) ?? -1)); return o.flatMap((i, a) => o.slice(a + 1).filter(j => G.top(G.S.slots[i]) !== G.top(G.S.slots[j])).map(j => [i, j])); },
    go: (G, [i, j]) => { const s = G.S.slots, a = s[i].pop(), b = s[j].pop(); s[i].push(b); s[j].push(a); } },
  up1: { at: G => free(G).filter(i => one(G.S.slots[i].at(-1) ?? -1) && G.V(G.S.slots[i].at(-1))).map(i => [i]), go: (G, [i]) => { G.S.slots[i][G.S.slots[i].length - 1]++; } },
  chip: { at: G => free(G).filter(i => G.S.slots[i].length).map(i => [i]), go: (G, [i]) => { const s = G.S.slots[i]; s.splice(s.at(-1) < 0 ? -3 : -1); } },
  tidy: { at: G => free(G).filter(i => new Set(G.S.slots[i].map(G.V)).size > 1).map(i => [i]), go: (G, [i]) => { G.S.slots[i] = G.sortGroove(G.S.slots[i]); } },
  rain: { at: G => { const o = free(G); return o.flatMap(f => o.filter(t => t !== f && G.S.slots[t].length && G.top(G.S.slots[f]) !== G.top(G.S.slots[t])).map(t => [f, t])); },
    go: (G, [f, t]) => { G.S.rb[t] = 1; const n = G.pourCount(f, t); if (n) G.doMove(f, t, n); G.S.rb[t] = 0; } },
  fuse9: fuseAt(9), fuse8: fuseAt(8), fuse7: fuseAt(7),
  // the bot can't see the deal, so this is only a rule of thumb: keep a deal off the tray that's closest to a merge
  brella: { rule: G => { const o = free(G).filter(i => { const s = G.S.slots[i]; return s.length > 4 && runs(G, i) === s.length && G.roomOf(i) > 0; }); return o.length ? [o.reduce((a, b) => runs(G, b) > runs(G, a) ? b : a)] : null; } },
  off1: { at: G => G.open().filter(G.canOff).map(i => [i]), go: (G, [i]) => { G.S.items.off++; G.doItem('off', i); if (G.S.off[i]) G.S.off[i].n = 1; } },
};
const DUMMY = () => 0.5;
function look(G, p, args, then) { // what the board would be, without touching the real one
  const S0 = G.S; G.S = clone(S0); G.setRng(DUMMY); G.cur = DUMMY;
  try { p.go(G, args); G.S.over = false; settle(G); return then(G); } finally { G.S = S0; G.setRng(G.rng); G.cur = G.rng; } }
function best(G, key, stuck) { // the best use of the power: the board after it, one more move ahead for the best few
  const p = POWERS[key]; if (p.rule) return null;
  const l = p.at(G).map(a => ({ a, s: look(G, p, a, score) })).sort((x, y) => y.s - x.s).slice(0, 5);
  let b = null; for (const { a, s } of l) {
    const v = look(G, p, a, G2 => { if (stuck && G2.isOver()) return -1e9; let m = s; for (const x of legalMoves(G2)) { const S1 = G2.S; G2.S = clone(S1); apply(G2, { type: 'move', m: x }); m = Math.max(m, score(G2)); G2.S = S1; } return m; });
    if (!b || v > b.v) b = { a, v }; }
  return b; }
// charge: 'deal' = once a deal, 'd3' = once every 3 deals, 'x2' = twice a deal, 'm6' = after 6 merges, 'l1' = once a level. It starts full, except after merges
const THR = { d: .5, x: .5, m: 25, l: 45 };

// the rules, loaded once a worker: loading them anew for every game made it four times slower
let RULES = null;
function rules() { if (RULES) return RULES; const G0 = loadRules(); return RULES = loadRules({ cfg: { ...G0.modeCfg('campaign'), vow: {} }, patches: PATCHES }); }

// ---- one run, or one attempt at a chapter. j = {s, key, at (chapter, 0 = a whole run), to, M, pow, per, kit, rev, tier}
function play(j) {
  const M = Object.assign(globalThis.__M ||= {}, PLAIN, j.M), G = rules();
  G.rng = seeded(j.s); G.setRng(G.rng); G.cur = null; G.setGlyphs(0); G.setView(0);
  G.setMovesCost(1); G.noise = () => G.priced() ? (p => 8 * p + (p > G.S.cash ? 400 : 0))(G.dealCost()) : 0;
  if (M.signs || M.limits) G.setGlyphs(2);
  const place = () => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
  G.newState(1); settle(G);
  if (j.at > 1) { G.S.open = 6; G.S.level = 3;
    for (let c = 1; c < j.at; c++) { G.S.level = c * G.CHL; G.endChap([], true); place(); }
    G.S.cash = Math.min(60, 10 * (j.at - 1)); for (const k in G.S.items) G.S.items[k] = 0;
    Object.assign(G.S.items, { hammer: 1, up: 1 }, j.at > 5 ? { sort: 1, swap: 1 } : {}); G.S.charms = []; // chapKit()
  }
  const kit = j.kit ? { ...j.kit, items: { ...j.kit.items } } : {}; if (M.bag) delete kit.items?.[Object.keys(kit.items).pop()]; G.S.cash += kit.cash || 0; for (const k in kit.items || {}) G.S.items[k] += kit.items[k];
  for (const c of kit.charms || []) if (!G.hasC(c)) G.S.charms.push(c); G.S.parx += kit.parx || 0; for (let n = kit.open || 0; n-- && G.S.open < 9;) G.S.open++;
  const bot = BOTS.careful(j.s), r = { bought: [], choices: 0, wide: 0 }, drnd = seeded(j.s * 71 + 5);
  const per = j.per || 'deal', every = +per.slice(1) || 1; let charge = per[0] === 'm' ? 0 : 'lx'.includes(per[0]) ? every : 1, wait = 0, m0 = G.S.merges, lv = G.S.level, rev = j.rev || 0;
  const out = { key: j.key, s: j.s, at: j.life ? 0 : j.at || 0, ch: 0, lost: 0, uses: 0, deals: 0, merges: 0, cash: 0, rev: 0 };
  const ready = () => j.pow && (per[0] === 'm' ? G.S.merges - m0 >= every : charge > 0);
  const spend = () => { out.uses++; if (per[0] === 'm') m0 = G.S.merges; else charge--; wait = every; };
  const power = stuck => { if (!ready() || !POWERS[j.pow].go) return false; const b = best(G, j.pow, stuck); if (!b || b.v <= (stuck ? -1e8 : score(G) + (j.thr ?? THR[per[0]]))) return false;
    spend(); POWERS[j.pow].go(G, b.a); G.S.over = false; settle(G); return true; };
  const reach = () => { if (!j.endless) return; const n = G.chIdx(G.S.level) - G.CHAPS.length; if (n < 0 || n === reach.n) return; reach.n = n; // endless: one rule more every chapter, and every third one the bag is full again
    for (const [k, v] of ENDRULES.slice(0, n).flat()) M[k] = v; M.end = n < 6 ? 5 : n < 12 ? 6 : 7;
    if (n && n % 3 === 0) { for (const k in kit.items || {}) if (G.itemsHeld() < G.ITEMMAX) G.S.items[k] += kit.items[k]; rev = j.rev || 0; } };
  let since = 0, acts = 0; const from = (j.at || 1) - 1, to = j.to || j.at;
  for (;;) {
    reach(); settle(G); const S = G.S;
    if (M.safe > 1) for (const i of G.open()) if (S.ench[i] === 'safe') { S.hz[i] = null; S.ice[i] = 0; } // Safe 2: no obstacle, a boss's neither
    if (S.level !== lv) { if (per[0] === 'l') charge = every; lv = S.level; acts = 0; }
    if (S.shop) { if (S.drs) G.takeDoor(drnd() < .5 ? 0 : 1); const keep = Math.min(S.cash, 15); S.cash -= keep; bot.shop(G, r); G.S.cash += keep; if (G.S.shop.bt) G.campGo(); else G.S.shop = null; place(); since = 0; continue; }
    out.ch = G.chIdx(S.level); if (out.ch >= to || Date.now() > j.deadline) { if (out.ch < to) out.cut = 1; break; }
    let a = null, lost = G.isOver() && !power(true);
    if (!lost && G.S !== S) continue; if (!lost && G.isOver()) continue;
    if (!lost) {
      a = since < 60 ? bot.choose(G, r) : { type: 'deal' };
      if (a.type === 'deal' && power(false)) { since++; continue; }
      if (a.type === 'deal' && !canDeal(G)) { a = bot.stuck(G, r); if (!a) lost = !power(true); if (!lost && !a) continue; }
      if (a?.type === 'deal' && !G.canPay()) lost = true;
      if (S.dealsLv > 60 || ++acts > 6000) lost = true;
    }
    if (lost && !M.norev && G.isOver() && G.canRevive()) { G.doRevive(); out.rev++; since = 0; continue; }
    if (lost && rev > 0) { rev--; out.rev++; const c = G.S.cash; G.S.cash = c + 999; const l = G.doRevive(); G.S.cash = c; G.S.rv--; G.S.over = false; since = 0; if (!l.length || !canDeal(G) || !G.canPay()) { if (G.priced()) { G.S.nz = 0; G.S.xd = 0; G.S.dealsLv = Math.min(G.S.dealsLv, G.par(G.S) - 1); } if (!canDeal(G)) { out.lost = G.lvIn(G.S.level) + 1; break; } } continue; } // a free one also pays what you owe in a boss fight
    if (lost) { out.lost = G.lvIn(S.level) + 1; out.boss = G.bossOf(S.level); break; }
    if (a.type === 'deal') { out.deals++; since = 0; if (j.pow === 'brella' && ready()) { const t = POWERS.brella.rule(G); if (t) { spend(); M.skip = t[0]; } } } else since++;
    apply(G, a); M.skip = -1; if (a.type === 'deal') { if (per[0] === 'd' && --wait <= 0) charge = 1; if (per[0] === 'x') charge = every; }
  }
  out.merges = G.S.merges; out.cash = G.S.cash; out.n = out.ch - from; return out;
}

// ---- what to try
const P = (pow, per, M) => ({ pow, per, ...(M ? { M } : {}) });
// what a player owns: 0 nothing, 1 after a few runs, 2 about half, 3 the strongest of everything that fits (three bag slots: +1, Sort all, a second chance)
const TIERS = [{},
  { pow: 'swaptop', per: 'l1', kit: { items: { hammer: 1 } } },
  { pow: 'swaptop', per: 'l2', thr: 20, kit: { items: { up: 1 } }, rev: 1, M: { gold: 2, under: 2 } },
  { pow: 'off1', per: 'l3', thr: 15, kit: { items: { up: 1, all: 1 } }, rev: 1, M: { gold: 3, fless: 1, under: 2, signs: 1 } }];
// the five steps of a Challenge (one act, one life) as proposed after the critique, and what endless adds chapter by chapter
const STEPS = [[['one', 1]], [['price', 2], ['lim', 1]], [['hold', 2]], [['obs', 1], ['norev', 1]], [['xb', 1]]];
const steps = n => Object.fromEntries(STEPS.slice(0, n).flat());
const ENDRULES = [[['price', 2]], [['lim', 1]], [['hold', 2]], [['few', 1]], [['obs', 1]], [], [['limits', 1]], [['lim', 2]], [['obs', 2]], [['hold', 4]]];
// the ladder, rung by rung; each keeps all the ones before it
// ('one' = one life, which --set life always plays; 'bag' = one bag slot less)
const RUNGS = [['one', 1], ['price', 2], ['lim', 1], ['few', 1], ['limits', 1], ['hold', 2], ['norev', 1], ['obs', 1], ['bag', 1], ['x', 1]];
const depth = n => Object.fromEntries(RUNGS.slice(0, n));
const SETS = {
  powers: { none: {}, ...Object.fromEntries(['swapall', 'swaptop', 'up1', 'chip', 'tidy', 'rain', 'fuse9', 'fuse8', 'brella', 'off1'].map(k => [k, P(k, 'deal')])) },
  // the friends as proposed: once, twice, three times a level; thr = how much better the board must get before the bot uses it
  limits: { none: {}, ...Object.fromEntries([['swaptop', 1], ['swaptop', 3], ['off1', 1], ['off1', 3], ['chip', 1], ['chip', 3], ['up1', 1], ['up1', 3], ['tidy', 1], ['tidy', 3], ['fuse8', 1]].map(([k, n]) => [`${k} x${n}`, { ...P(k, 'l' + n), thr: n > 1 ? 15 : 30 }])) },
  trays: { none: {}, 'Mint +3': { M: { gold: 2 } }, 'Mint +4': { M: { gold: 3 } }, 'Mint +6': { M: { gold: 5 } }, 'Forge makes 4': { M: { forge: 2 } }, 'Forge makes 5': { M: { forge: 3 } }, 'Forge needs 9': { M: { fless: 1 } }, 'Forge needs 8': { M: { fless: 2 } },
    'Magnet never skipped': { M: { magnet: 2 } }, 'Magnet +2 coins': { M: { magnet: 3 } }, 'Magnet pulls': { M: { pull: 1 } }, 'Safe keeps clear': { M: { safe: 2 } }, 'Underneath matches': { M: { under: 2 } }, 'all level 2': { M: { gold: 2, forge: 2, magnet: 2, safe: 2, under: 2 } } },
  kits: { none: {}, '+15 gold': { kit: { cash: 15 } }, Smash: { kit: { items: { hammer: 1 } } }, '3 Smash': { kit: { items: { hammer: 3 } } }, '+1': { kit: { items: { up: 1 } } }, Dynamite: { kit: { items: { dyna: 1 } } }, 'Sort all': { kit: { items: { all: 1 } } }, Pickaxe: { kit: { items: { axe: 1 } } },
    'Spare tray': { kit: { charms: ['tray'] } }, 'Extra deal': { kit: { parx: 1 } }, 'free revive': { rev: 1 }, '2 free revives': { rev: 2 }, 'two signs': { M: { signs: 1 } } },
  rungs: { none: {}, ...Object.fromEntries([['lim', 1], ['lim', 2], ['price', 2], ['obs', 1], ['few', 1], ['hold', 2], ['limits', 1], ['norev', 1], ['x', 1]].map(([k, v]) => [`${k} ${v}`, { M: { [k]: v } }])) },
};
function jobsOf(set) {
  const seeds = Array.from({ length: +arg('runs', 40) }, (_, n) => n + 1 + +arg('seed', 0)), only = arg('only', '').split(arg('only', '').includes(';') ? ';' : ',').filter(Boolean), jobs = [];
  if (set === 'life') { const to = +arg('to', 14); for (const s of seeds) for (const d of arg('depths', '0').split(',')) for (const t of arg('tiers', '0,1,2,3').split(',')) { const T = TIERS[t]; jobs.push({ s, key: `depth ${d} · owns ${t}${+arg('from', 1) > 1 ? ' · from ' + arg('from') : ''}`, to, ...(+arg('from', 1) > 1 ? { at: +arg('from') } : {}), life: 1, ...T, M: { ...T.M, ...depth(+d) } }); } return jobs; }
  if (set === 'act') { const [from, to] = [[1, 5], [6, 10], [11, 14]][+arg('act', 1) - 1]; // one act, one life, step 0 to 5 of a Challenge
    for (const s of seeds) for (const d of arg('steps', '1,3,5').split(',')) for (const t of arg('tiers', '0,1,2,3').split(',')) { const T = TIERS[t]; jobs.push({ s, key: `act ${arg('act', 1)} · step ${d} · owns ${t}`, life: 1, to, ...(from > 1 ? { at: from } : {}), ...T, M: { ...T.M, ...steps(+d) } }); } return jobs; }
  if (set === 'minus') { // everything there is, and then without one part: what makes it strong?
    const [from, to] = [[1, 5], [6, 10], [11, 14]][+arg('act', 1) - 1], T = TIERS[3], w = { everything: T, nothing: {}, 'no friend': { ...T, pow: undefined }, 'no items': { ...T, kit: {} }, 'no second chance': { ...T, rev: 0 },
      'no tray upgrades': { ...T, M: { signs: 1 } }, 'no signs': { ...T, M: { ...T.M, signs: 0 } }, 'only signs': { M: { signs: 1 } }, 'only trays': { M: { ...T.M, signs: 0 } }, 'only friend': { ...T, kit: {}, rev: 0, M: {} }, 'only bag': { kit: T.kit, rev: 1 } };
    for (const s of seeds) for (const [k, o] of Object.entries(w)) if (!only.length || only.includes(k)) jobs.push({ s, key: k, life: 1, to, ...(from > 1 ? { at: from } : {}), ...o, M: { ...o.M, ...steps(+arg('steps', 1)) } }); return jobs; }
  if (set === 'bag') { // a bigger bag, duplicates, a sign on every wall (Matt, Dec 28). Everything else as in the last tier
    const [from, to] = [[1, 5], [6, 10], [11, 14]][+arg('act', 1) - 1], T = TIERS[3], K = (items, rev = 0, charms) => ({ ...T, kit: { items, charms }, rev }), S4 = o => ({ ...o, M: { ...T.M, signs: 2 } });
    const w = { '3 slots, 2 signs': T, '3 slots, 4 signs': S4(T), '5: 1 of the best, 2 Sort': K({ up: 1, sort: 2, all: 1 }, 1), '5 Smash': K({ hammer: 5 }), '5 Sort': K({ sort: 5 }), '5 +1': K({ up: 5 }), '4 Smash, 2nd chance': K({ hammer: 4 }, 1),
      '3 Sort all, 2 chances': K({ all: 3 }, 2), '5 slots, 4 signs': S4(K({ up: 1, sort: 2, all: 1 }, 1)), 'Chain for +1': K({ all: 1 }, 1, ['chain']), 'Piggy bank for +1': K({ all: 1 }, 1, ['piggy']) };
    for (const s of seeds) for (const [k, o] of Object.entries(w)) if (!only.length || only.includes(k)) jobs.push({ s, key: k, life: 1, ...(process.argv.includes('--endless') ? { endless: 1, at: 15, to: 60 } : { to, ...(from > 1 ? { at: from } : {}) }), ...o, M: { ...o.M, ...(process.argv.includes('--endless') ? { end: 5 } : steps(+arg('steps', 1))) } }); return jobs; }
  if (set === 'endless') { for (const s of seeds) for (const t of arg('tiers', '0,1,2,3').split(',')) jobs.push({ s, key: `endless · owns ${t}`, life: 1, endless: 1, at: 15, to: 60, ...TIERS[t], M: { ...TIERS[t].M, end: 5 } }); return jobs; }
  if (set === 'deep') { for (const s of seeds) for (const at of arg('at', '14,16,20,24,28').split(',')) for (const t of arg('tiers', '0,1,2,3').split(',')) jobs.push({ s, at: +at, key: `owns ${t}`, ...TIERS[t] }); return jobs; }
  for (const s of seeds) for (const at of arg('at', '4,7,11,13').split(',')) for (const [key, o] of Object.entries(SETS[set])) if (!only.length || only.includes(key)) jobs.push({ s, at: +at, key, ...o });
  return jobs;
}

// ---- tables
const pc = (n, d) => d ? (Math.round(100 * n / d) + '%').padStart(5) : '    –';
function show(rows) {
  const keys = [...new Set(rows.map(r => r.key))], ats = [...new Set(rows.map(r => r.at))].sort((a, b) => a - b), of = k => rows.filter(r => r.key === k && !r.cut);
  if (ats[0]) { // chapters
    const win = l => l.filter(r => !r.lost).length, base = of('none').length ? 'none' : 'owns 0', bs = new Map(of(base).map(r => [r.s + ':' + r.at, r.lost ? 0 : 1]));
    console.log('cleared, one attempt'.padEnd(24) + ats.map(a => ('ch ' + a).padStart(7)).join('') + '      all    n   gain (±)   uses/lv');
    for (const k of keys) { const l = of(k), d = l.filter(r => bs.has(r.s + ':' + r.at)).map(r => (r.lost ? 0 : 1) - bs.get(r.s + ':' + r.at)), m = d.reduce((a, b) => a + b, 0) / (d.length || 1), sd = Math.sqrt(d.reduce((a, b) => a + (b - m) ** 2, 0) / (d.length || 1) / (d.length || 1));
      console.log(k.padEnd(24) + ats.map(a => pc(win(l.filter(r => r.at === a)), l.filter(r => r.at === a).length).padStart(7)).join('') + pc(win(l), l.length).padStart(9) + String(l.length).padStart(5) + `   ${(m >= 0 ? '+' : '') + Math.round(100 * m)} (${Math.round(100 * sd)})`.padEnd(12) + (l.reduce((a, r) => a + r.uses, 0) / l.length / 4).toFixed(1).padStart(6)); }
  } else { const f = Math.min(...rows.map(r => r.ch - r.n)), acts3 = f || Math.max(...rows.map(r => r.ch)) <= 5 || rows.some(r => /^act/.test(r.key));
    if (acts3) { console.log('one life, from chapter ' + (f + 1) + '\n' + ''.padEnd(26) + '   n   chapters cleared: mean, 10/50/90%      5+     10+   uses  revives  gold left');
      const end = /^act/.test(rows[0].key) ? { 0: 5, 5: 5, 10: 4 }[f] : 0;
      for (const k of keys.sort()) { const l = of(k), c = l.map(r => r.n).sort((a, b) => a - b), q = p => c[Math.floor((c.length - 1) * p)], av = g => (l.reduce((a, r) => a + g(r), 0) / l.length);
        console.log(k.padEnd(26) + String(l.length).padStart(4) + av(r => r.n).toFixed(1).padStart(12) + `   ${q(.1)}/${q(.5)}/${q(.9)}`.padEnd(22) + (end ? 'whole act ' + pc(c.filter(x => x >= end).length, c.length) : pc(c.filter(x => x >= 5).length, c.length) + '   ' + pc(c.filter(x => x >= 10).length, c.length)) + av(r => r.uses).toFixed(1).padStart(7) + av(r => r.rev).toFixed(1).padStart(8) + av(r => r.cash).toFixed(0).padStart(8)); } return; }
    console.log('whole runs, one life'.padEnd(24) + '    n   ch cleared: mean, 10/50/90%   act 1  act 2    all  revives  deals');
    for (const k of keys.sort()) { const l = of(k), c = l.map(r => r.ch).sort((a, b) => a - b), q = p => c[Math.floor((c.length - 1) * p)];
      console.log(k.padEnd(24) + String(l.length).padStart(5) + (c.reduce((a, b) => a + b, 0) / c.length).toFixed(1).padStart(12) + `   ${q(.1)}/${q(.5)}/${q(.9)}`.padEnd(18) + pc(c.filter(x => x >= 5).length, c.length) + '  ' + pc(c.filter(x => x >= 10).length, c.length) + '  ' + pc(c.filter(x => x >= 14).length, c.length) + (l.reduce((a, r) => a + r.rev, 0) / l.length).toFixed(1).padStart(8) + (l.reduce((a, r) => a + r.deals, 0) / l.length).toFixed(0).padStart(8)); } }
}

if (process.env.METAW) {
  process.on('message', j => { if (!j) process.exit(0); try { process.send({ r: play(j) }); } catch (e) { process.send({ err: String(e.stack || e) + ' ' + JSON.stringify(j) }); } });
  process.send('r');
} else if (arg('show')) { const i = process.argv.indexOf('--show'); show(process.argv.slice(i + 1).flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(x => JSON.parse(x)))); }
else {
  const set = arg('set', 'powers'), jobs = jobsOf(set), t0 = Date.now(), deadline = t0 + 1000 * +arg('budget', 55), rows = [], total = jobs.length; let live = 6, errs = 0;
  jobs.forEach(j => j.deadline = deadline + 20000);
  for (let w = 0; w < 6; w++) { const c = fork(__filename, [], { env: { ...process.env, METAW: '1' } });
    c.on('message', m => { if (m.err) { if (!errs++) console.error(m.err); } else if (m.r) rows.push(m.r); c.send(Date.now() > deadline ? null : jobs.shift() || null); });
    c.on('exit', () => { if (--live) return; const dir = path.join(__dirname, 'out'); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, `meta-${set}-${arg('tag', '')}${arg('seed', 0)}.jsonl`);
      fs.writeFileSync(f, rows.map(r => JSON.stringify(r)).join('\n') + '\n'); console.log(`${rows.length} of ${total} done, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `, ${errs} CRASHED` : ''} → ${path.relative(process.cwd(), f)}`); show(rows); }); }
}
