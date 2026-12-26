#!/usr/bin/env node
// Prototype, sim only (nothing here is in the game): special trays you buy, hold and place, gone after a few deals.
// Compares how many slots each type should get. The rules changes are patches on the real rules; the bot here shops, uses items
// and places trays, which the bots in bots.js don't.
// --random: a Balatro-style run instead of the campaign. 8 chapters, bosses and obstacles drawn at random (one obstacle a chapter), everything
// on sale from the start, difficulty from bigger goals and harder bosses (CURVE, LATER). One life: the run ends at the first loss.
//   node tools/sim/slots.js --random --configs "i3t2c3;i5t2c5" --runs 60
// --gifts "none;hammer;forge;…" --at 6: what one piece is worth. Plays only chapter 6 of a random run, one life, no shop, with that piece in hand
// (2 of an item, tray or special coin, 1 of a charm); a+b gives both.
//   node tools/sim/slots.js --configs "today;i3t2c3;i5t3c3" [--runs 24] [--to 10] [--budget 600] [--dur 3]
// game = the Random run mode as built in dev/index.html, nothing patched (only with --random). The i/t/c setups are still the prototype.
// game:any / game:easy / game:hard / game:one = how it picks a door after each boss: at random, the boss with the lower or higher RUNHARD, or no choice (the drawn boss, no prize).
// i = item slots, t = tray slots, c = charm slots, today = the shipped rules with this same bot. Options after a colon:
// "i3t2c3:o2" = two tray offers a shop (default 1), "x" = an obstacle stays on under a special tray, "p" = items in pairs, "d8" = trays last 8 deals.
const { fork } = require('child_process');
const { loadRules, seeded } = require('./load.js'), { settle, apply, canDeal, peek, legalMoves, useful } = require('./play.js'), { score } = require('./bots.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const MAXRETRY = 6, KINDS = { gold: [1, 5], safe: [2, 5], forge: [3, 8], echo: [4, 6], magnet: [5, 5] }; // chapter it's first sold, price
const parse = s => { if (/^game/.test(s)) return { game: 1, i: 3, t: 2, c: 3, offers: 0, door: s.split(':')[1] || 'any', name: s }; const m = /^i(\d+)t(\d+)c(\d+)(?::(.*))?$/.exec(s); if (!m) return { today: 1, i: 5, t: 0, c: 3, name: s };
  const o = m[4] || ''; return { i: +m[1], t: +m[2], c: +m[3], offers: +(/o(\d)/.exec(o)?.[1] || 1), stay: /x/.test(o), pairs: /p/.test(o), dur: +(/d(\d+)/.exec(o)?.[1] || 0), name: s }; };

// number range and coins to make on the 4 levels, chapter by chapter
const CURVE = JSON.parse(process.env.CURVE || 'null') || [[1, 3, [1, 2, 4, 4]], [1, 4, [2, 4, 4, 4]], [2, 5, [2, 4, 4, 6]], [3, 6, [4, 4, 6, 6]], [4, 7, [4, 6, 6, 8]], [5, 8, [4, 6, 8, 8]], [6, 9, [6, 8, 8, 10]], [7, 10, [6, 8, 10, 12]]];
// the harder bosses wait, like Balatro's (--wild: any boss any time): from chapter 3, from chapter 5
const LATER = { frost: 3, toll: 3, bees: 3, mason: 3, vise: 3, conductor: 5, weaver: 5 };
const OBS = ['sticky', 'ice', 'wall', 'narrow', 'fd', 'lane', 'gate', 'mirror', 'decay', 'odd', 'even', 'low', 'disp'];
function plan(G, seed) { // the same bosses and obstacles for a seed, whatever the setup
  const rnd = seeded(seed * 6007 + 11), mix = a => { a = a.slice(); for (let i = a.length; i > 1;) { const j = Math.floor(rnd() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const all = mix(Object.keys(G.BOSS)), os = mix(OBS), bs = CURVE.map((_, n) => all.splice(process.env.WILD ? 0 : all.findIndex(b => (LATER[b] || 1) <= n + 1), 1)[0]);
  return { bs, os };
}
function randomize(G, seed) {
  const { bs, os } = plan(G, seed);
  G.CHAPS.length = 0; CURVE.forEach(([lo, hi, mk], n) => G.CHAPS.push({ a: 1, b: bs[n], o: n ? [os[n]] : [], r: [lo, hi], mk, lim: 8 }));
  for (const k in G.SHOPCH) G.SHOPCH[k] = 1;
}

function patches(c) {
  if (c.today || c.game) return [];
  const p = [
    ['ITEMMAX=5,', `ITEMMAX=${c.i},`],
    ['const nk=chIdx(S.level)?', 'const nk=false?'],                                    // no permanent kinds…
    ['enchLeft=()=>enchPool()', 'enchLeft=()=>[]&&enchPool().slice(0,0)'],               // …and reward trays are plain
    ['if(g.length){S.ench[pick(g)]=\'gold\';msg.push(', 'if(g.length){S.tb=[...(S.tb||[]),\'gold\'];msg.push('], // the free Gold is handed over instead
    ['  S.slots=Array.from({length:N},()=>[]);S.ice=Array(N).fill(0);S.hz=Array(N).fill(null);', '  S.ench=Array(N).fill(\'\');S.tt=Array(N).fill(0);S.th=Array(N).fill(null);S.slots=Array.from({length:N},()=>[]);S.ice=Array(N).fill(0);S.hz=Array(N).fill(null);'],
    ['kind===\'Charm\'&&S.charms.length>=3', `kind==='Charm'&&S.charms.length>=${c.c}`],
    ['if(S.charms.length>=3)last', `if(S.charms.length>=${c.c})last`],
    ['...it.slice(0,2)]', '...it.slice(0,1)]'],
  ];
  if (!c.stay) p.push(['for(const i of open()){const h=S.hz[i];\n    if(m[i])', 'for(const i of open()){const h=S.hz[i];\n    if(S.tt?.[i]){S.th=S.th.slice();S.th[i]=m[i]?{t:m[i],b:1,lv:0,n:m[i]===\'gate\'?1:0,d:0,v:m[i]===\'low\'?lowCap():0}:null;continue}\n    if(m[i])']);
  if (!c.pairs) p.push(['itemN=()=>C.camp&&!C.run?TWO:1, two=k=>C.camp&&(SHOP[k][0]===\'Item\'&&!C.run||SHOP[k][0]===\'Coin\')', 'itemN=()=>1, two=k=>C.camp&&SHOP[k][0]===\'Coin\'']);
  return p;
}

// ---- the bot
const boosted = G => !!G.S.tt?.some(Boolean);
const val = G => score(G) + (boosted(G) ? 15 * G.S.mk + 150 * G.S.level + 3 * G.S.cash : 0); // while a special tray is on, merge where it pays
const moves = G => useful(G, legalMoves(G)).map(m => ({ type: 'move', m }));
const fill = G => { let c = 0; const o = G.open(); for (const i of o) c += G.S.slots[i].length; return c / (o.length * G.CAP); };
function itemActs(G, all) {
  const it = G.S.items, out = [];
  for (const i of G.open()) {
    if (G.frozen(i)) { if (it.torch > 0) out.push({ type: 'item', k: 'torch', i }); continue; }
    const s = G.S.slots[i]; if (!s.length) continue;
    for (const k of all ? ['hammer', 'up', 'dyna', 'fuse', 'sort'] : ['up', 'fuse']) if (it[k] > 0 && (k !== 'fuse' || G.runLen(s) >= 7 && !G.noMerge(i))) out.push({ type: 'item', k, i });
  }
  return out;
}
const pickBest = (G, acts, f) => { let b = null, bs = -Infinity; for (const a of acts) { const s = peek(G, a, f); if (s > bs) { bs = s; b = a; } } return [b, bs]; };
function choose(G) {
  const base = val(G), m0 = G.S.merges, acts = moves(G).concat(itemActs(G, false).filter(a => peek(G, a, g => g.S.merges) > m0));
  let best = null, bs = -Infinity;
  const one = acts.map(a => ({ a, s: peek(G, a, val) })).sort((x, y) => y.s - x.s);
  for (const { a, s } of one.slice(0, 5)) {
    const v = peek(G, a, g => { let m = s; for (const b of moves(g)) m = Math.max(m, peek(g, b, val)); return m; }) + .01 * s;
    if (v > bs) { bs = v; best = a; }
  }
  if (bs > base + .5) return best;
  if (fill(G) > .68) { const [a, s] = pickBest(G, itemActs(G, true), val); if (a && s > base + 40) return a; } // crowded: an item before the next deal
  return { type: 'deal' };
}
const stuck = G => pickBest(G, moves(G).concat(itemActs(G, true)), val)[0];
const taughtIce = (G, j) => j.random || G.chIdx(G.S.level) >= 2;
const LAST = ['parx', 'heavy', 'insure', 'chain', 'piggy', 'undertaker', 'frost', 'wild', 'twin', 'seed', 'lucky'], ITEM = ['up', 'fuse', 'dyna', 'hammer', 'torch', 'sort'];
function shopping(G, c, j, st) {
  const S = G.S, ch = G.chIdx(S.level) + 1, rnd = seeded(j.s * 977 + ch * 31 + 5), pool = Object.keys(KINDS).filter(k => j.random || KINDS[k][0] <= ch), keep = 4;
  st.shops++;
  for (let round = 0; ; round++) {
    const off = c.today ? [] : pool.slice().sort(() => rnd() - .5).slice(0, c.offers);
    let blockedI = 0, blockedT = 0, blockedC = 0;
    const buy = k => { const n = S.shop.offers.indexOf(k); if (n < 0 || S.shop.sold.includes(n) || S.cash - G.cost(k) < keep) return; const kind = G.offerOf(k)[0];
      if (kind === 'Tray' && G.traysFull()) { blockedT = 1; return; }
      if (kind === 'Item' && G.itemsHeld() + (c.today || c.pairs ? 2 : 1) > c.i) { blockedI = 1; return; }
      if (kind === 'Charm' && S.charms.length >= c.c) { blockedC = 1; return; }
      if (G.doBuy(n)) st.bought[kind] = (st.bought[kind] || 0) + 1; };
    const trays = () => { if (c.game) return G.S.shop.offers.filter(G.trayKey).forEach(buy); for (const k of off) { if (S.cash - KINDS[k][1] < keep) continue; if ((S.tb || []).length >= c.t) { blockedT = 1; continue; } S.cash -= KINDS[k][1]; S.tb = [...(S.tb || []), k]; st.bought.Tray = (st.bought.Tray || 0) + 1; } };
    buy('parx'); LAST.filter(k => G.SHOP[k][0] === 'Charm').forEach(buy); trays(); ITEM.filter(k => k !== 'torch' || taughtIce(G, j)).forEach(buy); LAST.forEach(buy);
    if (!round) { st.fullI += blockedI; st.fullT += blockedT; st.fullC += blockedC; }
    const room = G.itemsHeld() < c.i || !c.today && (S.tb || []).length < c.t || S.charms.length < c.c;
    if (round >= 3 || !room || S.cash < 14 + S.shop.rr || !G.doReroll()) break;
  }
}
// put a held special tray on the board? Saved for the obstacle and boss levels, or for a crowded board; used early when the slots are full
function maybePlace(G, c, dur, st) {
  const S = G.S, held = S.tb || []; if (c.today || !held.length || S.level < 3) return;
  S.tt ||= Array(G.N).fill(0); S.th ||= Array(G.N).fill(null);
  const on = S.tt.filter(Boolean).length, n = G.lvIn(S.level), f = fill(G);
  const want = n === 3 ? (on < 1 || f > .5 && on < 2) : f > .68 ? on < 2 : on < 1 && (n === 2 ? held.length >= 2 : held.length >= Math.max(2, c.t));
  if (!want) return;
  let b = null, bs = -Infinity;
  for (const k of new Set(held)) for (const i of G.open()) {
    if (S.ench[i] || G.frozen(i)) continue;
    const s = S.slots[i], r = G.runLen(s), pure = r === s.length;
    let v = c.stay ? (S.hz[i] ? -25 : 0) : S.hz[i] ? 14 : 0;
    v += k === 'safe' ? (s.length ? r * (pure ? 1 : .3) : 6) : k === 'magnet' ? (r >= 3 ? r * 1.5 : -5) + (pure ? 3 : 0) : r * (pure ? 1.5 : 1) + (s.length ? 0 : 4) + (k === 'forge' ? 6 : k === 'echo' ? 3 : 0);
    if (v > bs) { bs = v; b = [k, i]; }
  }
  if (!b) return;
  if (c.game) { if (!G.doPlace(...b)) throw Error('placement refused'); st.used[b[0]] = (st.used[b[0]] || 0) + 1; st.place++; return; }
  const [k, i] = b, at = held.indexOf(k); S.tb = held.filter((_, q) => q !== at);
  S.ench = S.ench.slice(); S.ench[i] = k; S.tt[i] = dur; if (!c.stay) { S.th[i] = S.hz[i]; S.hz[i] = null; }
  st.used[k] = (st.used[k] || 0) + 1; st.place++;
}
function afterAct(G, c, isDeal) {
  const S = G.S; if (!S.tt || c.game) return;
  for (const i of G.open()) if (S.tt[i]) {
    if (!c.stay && S.hz[i]) { S.th[i] = S.hz[i]; S.hz[i] = null; } // an obstacle that lands on it waits
    if (isDeal && !--S.tt[i]) { S.ench[i] = ''; if (!c.stay) { S.hz[i] = S.th[i]; S.th[i] = null; } }
  }
}

// the built mode must never break its own rules
function check(G) { const S = G.S, bad = m => { throw Error('run state: ' + m); };
  if (S.tb.length > 2 || G.itemsHeld() > 3 || S.charms.length > 3) bad('too many held');
  if (new Set(S.rn.map(x => x.b)).size !== 8 || S.rn.some((x, n) => (G.RUNLATER[x.b] || 1) > n + 1)) bad('bosses');
  for (let i = 0; i < G.N; i++) { if (!!S.ench[i] !== S.tt[i] > 0) bad(`tray ${i}: ${S.ench[i]} with ${S.tt[i]} deals`); if (S.tt[i] > 3 || S.th[i] && !S.tt[i] || S.tt[i] && S.hz[i]) bad('obstacle on a special tray'); if (S.slots[i].length > G.CAP) bad('overfull'); } }

function runJob(j) {
  const c = parse(j.c), cfg = { ...loadRules().modeCfg(c.game ? 'run' : 'campaign'), vow: {} }, G = loadRules({ seed: j.s, cfg, patches: patches(c) });
  if (j.random && !c.game) randomize(G, j.s);
  G.newState(); if (c.game) { check(G); const p = plan(G, j.s); G.S.rn = p.bs.map((b, n) => ({ b, o: n ? p.os[n] : '' })); } // its own draw is checked, then swapped for the one the other setups get
  settle(G);
  const st = { shops: 0, fullI: 0, fullT: 0, fullC: 0, bought: {}, used: {}, place: 0, items: 0, boostMerges: 0 }, recs = [];
  const rec = () => ({ ch: G.chIdx(G.S.level), att: 1, forced: 0 }), place = () => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
  if (j.gift) {
    G.campJump(j.at - 1, 0, 0, {}); G.S.tb = [];
    for (const k of j.gift.split('+')) { const S = G.S;
      if (KINDS[k]) S.tb = [...S.tb, k, k]; else if (k === 'spring') S.tb = [...S.tb, k, k]; else if (k === 'cash') S.cash += 20; else if (k === 'parx') S.parx++;
      else if (G.CHARMS[k]) S.charms = [...S.charms, k]; else if (k in S.bag && G.SHOP[k]?.[0] === 'Coin') S.bag[k] += 2; else if (k in S.items) S.items[k] += 2; else if (k !== 'none') throw Error('no piece ' + k); }
    if (G.S.shop) G.campGo(); place(); settle(G);
  }
  let cur = rec(), acts = 0, since = 0;
  for (;;) {
    settle(G); afterAct(G, c, false);
    const S = G.S;
    if (c.game) check(G);
    if (c.game && S.won) { cur.boss = G.chap(S.level).b; cur.ob = G.chap(S.level).o[0]; cur.cash = S.cash; recs.push(cur); break; }
    if (S.drs) { if (c.door === 'one') delete S.drs; else { const h = S.drs.map(d => G.RUNHARD[d.b] || 0), m = c.door === 'easy' ? Math.min(...h) : Math.max(...h); G.takeDoor(c.door === 'any' ? 0 : h.indexOf(m)); } check(G); }
    if (S.shop) { shopping(G, c, j, st); if (G.S.shop.bt) G.campGo(); else G.S.shop = null; place(); continue; }
    if (G.chIdx(S.level) >= j.to || Date.now() > j.deadline) break;
    let lost = G.isOver(), a = null;
    if (lost && !c.today && (S.tb || []).length) lost = lost; // a held tray can't make room, so it can't save a full board
    if (!lost) {
      if (since === 0 || fill(G) > .68) maybePlace(G, c, c.dur || j.dur, st);
      a = since < 60 ? choose(G) : { type: 'deal' };
      if (a.type === 'deal' && !canDeal(G)) { a = stuck(G); if (!a) lost = true; }
      if (S.dealsLv > 60 || ++acts > 20000) lost = true;
    }
    if (lost && j.random) { cur.att = 2; cur.lost = G.lvIn(S.level) + 1; cur.boss = G.chap(S.level).b; cur.ob = G.chap(S.level).o[0]; recs.push(cur); break; }
    if (lost) {
      if (++cur.att > MAXRETRY + 1) { cur.att--; cur.forced = 1; G.campRetry(); G.campForce(); place(); recs.push(cur); cur = rec(); } else { G.campRetry(); place(); }
      acts = since = 0; continue;
    }
    const lv = S.level, isDeal = a.type === 'deal';
    if (isDeal && G.canXd() && S.dealsLv >= G.par(S)) G.doXd();
    if (a.type === 'item') st.items++;
    since = isDeal ? 0 : since + 1;
    apply(G, a); afterAct(G, c, isDeal);
    if (G.chIdx(G.S.level) !== G.chIdx(lv)) { cur.boss = G.chap(lv).b; cur.ob = G.chap(lv).o[0]; cur.cash = G.S.cash; cur.held = G.itemsHeld(); cur.tb = (G.S.tb || []).length; cur.charms = G.S.charms.length; recs.push(cur); cur = rec(); acts = 0; }
  }
  return { c: j.gift || j.c, s: j.s, recs, st };
}

if (process.env.SLOTW) {
  process.on('message', j => { if (!j) process.exit(0); let m; try { m = runJob(j); } catch (e) { m = { err: String(e.stack || e), j }; } process.send(m); });
  process.send('r');
} else if (require.main === module) {
  const random = process.argv.includes('--random') ? 1 : 0, gifts = arg('gifts'), at = +arg('at', 6), cs = (gifts || arg('configs', 'today;i3t2c3')).split(';'), runs = +arg('runs', 24), from = +arg('seed', 1), to = +arg('to', 10), t0 = Date.now(), deadline = t0 + 1000 * +arg('budget', 600), jobs = [], all = [];
  for (let s = from; s < from + runs; s++) for (const c of cs) jobs.push(gifts ? { s, c: 'i5t2c3', gift: c, at, to: at, random: 1, dur: +arg('dur', 3), deadline } : { s, c, to: random ? CURVE.length : to, random, dur: +arg('dur', 3), deadline });
  let live = 6, errs = 0; const total = jobs.length;
  for (let w = 0; w < 6; w++) {
    const c = fork(__filename, [], { env: { ...process.env, SLOTW: '1', ...(process.argv.includes('--wild') ? { WILD: '1' } : {}) } });
    c.on('message', m => { if (m !== 'r') { if (m.err) { if (!errs++) console.error(m.err); } else all.push(m); } c.send(Date.now() > deadline ? null : jobs.shift() || null); });
    c.on('exit', () => { if (!--live) report(); });
  }
  // one-life runs: how far they get. ± is twice the standard error of the difference from the first setup, seed by seed
  function lives() {
    const by = {}; for (const x of all) (by[x.c] ||= {})[x.s] = x;
    const T = gifts ? 1 : CURVE.length, clr = x => x.recs.filter(r => r.att === 1).length, avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
    console.log(`${all.length} of ${total} runs, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `, ${errs} crashed` : ''}`);
    for (const c of cs) {
      const l = Object.values(by[c] || {}), d = l.filter(x => by[cs[0]][x.s]).map(x => clr(x) - clr(by[cs[0]][x.s])), m = avg(d), se = Math.sqrt(avg(d.map(x => (x - m) ** 2)) / (d.length || 1));
      const f = gifts ? 100 : 1, dg = gifts ? 0 : 2, reach = gifts ? '' : '  still alive after ch 1-' + T + ': ' + [...Array(T)].map((_, n) => Math.round(100 * l.filter(x => clr(x) > n).length / l.length)).join(' ');
      const ch = l.reduce((a, x) => a + x.recs.length, 0), b = k => (l.reduce((a, x) => a + (x.st.bought[k] || 0), 0) / ch).toFixed(1), last = l.flatMap(x => x.recs).filter(r => r.cash != null);
      console.log(c.padEnd(16) + String(l.length).padStart(4) + ' runs, ' + (gifts ? 'cleared ' : 'chapters ') + (f * avg(l.map(clr))).toFixed(dg) + (gifts ? '%' : '') + `  vs first ${(f * m).toFixed(dg)} ±${(2 * f * se).toFixed(dg)}` + reach + (gifts ? '' : `  bought i/t/c ${b('Item')}/${b('Tray')}/${b('Charm')}, items used ${(l.reduce((a, x) => a + x.st.items, 0) / ch).toFixed(1)}, cash left $${Math.round(avg(last.map(r => r.cash)))}`));
    }
    const R = all.flatMap(x => x.recs), tab = (k, only) => { const t = {}; for (const r of R) { if (!r[k] || only && r.lost && r.lost < 4 && k === 'boss') continue; const e = t[r[k]] ||= [0, 0]; e[1]++; if (k === 'boss' ? r.lost === 4 : r.lost === 3) e[0]++; } return Object.entries(t).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1]).map(([n, [a, b]]) => `${n} ${Math.round(100 * a / b)}% (${b})`).join(', '); };
    console.log('lost at the boss: ' + tab('boss', 1)); console.log('lost on the obstacle level: ' + tab('ob')); console.log('losses on level 1/2/3/4: ' + [1, 2, 3, 4].map(n => R.filter(r => r.lost === n).length).join('/'));
  }
  function report() {
    if (arg('out')) require('fs').writeFileSync(arg('out'), JSON.stringify(all));
    if (random || gifts) return lives();
    const pc = (a, b) => (b ? Math.round(100 * a / b) + '%' : '-').padStart(6), sum = (l, f) => l.reduce((a, x) => a + (f(x) || 0), 0);
    console.log(`${all.length} of ${total} runs, ${Math.round((Date.now() - t0) / 1000)} s${errs ? `, ${errs} crashed` : ''}. Full = share of shops where the bot could pay for something but had no slot. Per chapter: bought / used`);
    console.log('config            runs  act1 act2 act3 (first try)  act1 act2 (no loss)  forced  full: item tray charm   bought i/t/c   trays placed  items used  cash left');
    for (const c of cs) {
      const l = all.filter(x => x.c === c), rs = l.flatMap(x => x.recs), n = rs.length || 1, A = (a, b) => rs.filter(r => r.ch >= a && r.ch <= b), ft = q => pc(q.filter(r => r.att === 1).length, q.length);
      const clean = (a, b) => { const q = l.filter(x => x.recs.some(r => r.ch === b)); return pc(q.filter(x => x.recs.filter(r => r.ch >= a && r.ch <= b).every(r => r.att === 1)).length, q.length); };
      const sh = sum(l, x => x.st.shops), b = k => (sum(l, x => x.st.bought[k]) / n).toFixed(1);
      console.log(c.padEnd(17) + String(l.length).padStart(5) + ft(A(0, 4)) + ft(A(5, 9)) + ft(A(10, 13)) + '           ' + clean(0, 4) + clean(5, 9) + '      ' + pc(rs.filter(r => r.forced).length, n) + '      '
        + pc(sum(l, x => x.st.fullI), sh) + pc(sum(l, x => x.st.fullT), sh) + pc(sum(l, x => x.st.fullC), sh) + `    ${b('Item')}/${b('Tray')}/${b('Charm')}`.padEnd(17) + (sum(l, x => x.st.place) / n).toFixed(1).padStart(9) + (sum(l, x => x.st.items) / n).toFixed(1).padStart(13) + ('$' + Math.round(sum(rs, r => r.cash) / n)).padStart(11));
    }
  }
}
module.exports = { runJob };
