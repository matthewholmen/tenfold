// One game, start to finish: a bot picks moves, the real rules (G, from load.js) play them.
// The loop mirrors the page: merges resolve after every action, the shop opens after a level-up,
// Deal only works while some open groove has room, and the game ends when isOver() says so.

// a copy of the game state, fast (bots copy it thousands of times a game). Keep in step with the fields of S.
const clone = S => ({ ...S, gk: S.gk && { c: S.gk.c, l: S.gk.l.map(q => q && { ...q }) }, lk: S.lk && { ...S.lk }, slots: S.slots.map(a => a.slice()), rb: S.rb.slice(), ice: S.ice.slice(), ench: S.ench.slice(), bk: S.bk.slice(),
  items: { ...S.items }, bg: S.bg && { ...S.bg }, bag: { ...S.bag }, pile: S.pile.slice(), goal: S.goal && { ...S.goal },
  charms: S.charms.slice(), hz: S.hz.map(h => h && { ...h }), tray: S.tray.slice(), fq: S.fq.map(q => q.slice()), eb: S.eb && S.eb.slice(), pick: S.pick.slice(), fr: S.fr.slice(), order: S.order.slice(), tt: S.tt?.slice(), th: S.th?.map(h => h && { ...h }), clr: S.clr?.slice(), off: S.off?.map(o => o && { ...o, h: o.h && { ...o.h } }), sc: S.sc && { ...S.sc, now: S.sc.now.slice(), was: S.sc.was.slice() }, run: S.run && { ...S.run }, up: S.up && { ...S.up }, bf: S.bf && { ...S.bf },
  shop: S.shop && { ...S.shop, offers: S.shop.offers.slice(), sold: S.shop.sold.slice() } });

// every pour the page would allow: [from, to, coins]
function legalMoves(G) {
  const o = G.open(), out = [];
  for (const f of o) {
    if (!G.S.slots[f].length) continue;
    for (const t of o) { const n = G.pourCount(f, t); if (n) out.push([f, t, n]); }
  }
  return out;
}
// drop moves that can't change anything: a whole one-value groove poured into an empty one
const useful = (G, ms) => ms.filter(([f, t, n]) => !(n === G.S.slots[f].length && !G.S.slots[t].length));

// bots don't choose where a new groove opens: always the first locked one
const place = G => { while (G.S.pick.length) G.openGroove(G.locked()[0]); };
// wall glyphs: turning is free, so before a merge the bot turns to the best view: the extra coin, then obstacles, then gold
function face(G) { if (!G.glyphOn() && !G.isDuo()) return; let best = -1;
  for (let v = 0, at = 0; v < 4; v++) { G.setView(v); const m = G.mergeable(), n = m.length, s = n ? n * 4 + m.reduce((a, i) => a + ({ forge: 3, gold: 2 }[G.S.ench[i]] || 0), 0) + (G.sees('more') ? 3 : 0) + (G.sees('bat') && G.S.gb < 3 ? 2 : 0) + (G.sees('spot') ? 2 : 0) + (G.sees('crack') && G.S.hz.some(Boolean) ? 2 : 0) + (G.sees('gold') ? 1 : 0) : 0; if (s > best) { best = s; at = v; } if (v === 3) return G.setView(at); } }
// before a deal: the view that's best to deal in
function faceDeal(G) { if (!G.glyphOn() && !G.isDuo()) return; const W = { low: -3, match: 2, heavy: -2, fog: -2 }; let best = -99, at = 0;
  for (let v = 0; v < 4; v++) { G.setView(v); let s = 0; for (const k in W) if (G.sees(k)) s += W[k]; if (!G.canDealNow()) s -= 50; if (G.isDuo()) G.S.duo.forEach((d, i) => { if (d && G.S.ench[i] === 'magnet') s += 1; }); if (s > best) { best = s; at = v; } } G.setView(at); }
// a full Battery: smash the shortest run on top of the fullest pile
function useBattery(G) { if (!G.batFull()) return; const s = G.S.slots, o = G.open().filter(i => !G.frozen(i) && s[i].length);
  if (o.length) { const at = i => s[i].length * 2 - G.runLen(s[i]) * 3; G.doItem('zap', o.reduce((a, b) => at(b) > at(a) ? b : a)); } }
// sleeping glyphs: before a deal the bot pays for a bonus when it's cheap enough. What a sign waits for it doesn't aim at
function wakeGlyphs(G) { const l = G.keys(); if (!l) return; const S = G.S, o = G.open(), empty = o.filter(i => !S.slots[i].length).length;
  l.forEach((q, k) => { if (!q || q.on || !G.glyList()[k]) return;
    if (q.t === 'gold') { if (S.cash >= q.n + 8) G.payGlyph(k); }
    else if (q.t === 'dare') { if (empty >= 3) G.payGlyph(k); }
    else if (q.t === 'vise') { const c = o.filter(G.viseOK); if (empty >= 3 && c.length) G.payGlyph(k, c.reduce((a, b) => S.slots[b].length < S.slots[a].length ? b : a)); }
    else if (q.t === 'feed') { const c = o.filter(i => G.runLen(S.slots[i]) >= q.n && G.top(S.slots[i]) === G.range(S.level)[0]); if (c.length) G.payGlyph(k, c[0]); } }); }
// stuck: feeding a sign makes room too
function feedAny(G) { const k = (G.keys() || []).findIndex((q, k) => q && q.t === 'feed' && !q.on && G.glyList()[k]); if (k >= 0) G.open().some(i => G.payGlyph(k, i)); }
function settle(G) { let k = 0; place(G); face(G); while (G.mergeable().length) { G.doMerge(); place(G); k++; face(G); } return k; }
const canDeal = G => G.canDealNow() || G.isDuo() && G.turnDeals(); // room, no ice, not a Safe groove (and not Campaign's fixed first level)

function apply(G, a) {
  if (a.type === 'move') G.doMove(...a.m);
  else if (a.type === 'item') G.doItem(a.k, a.i);
  else { useBattery(G); wakeGlyphs(G); faceDeal(G); G.doDeal(); }
  settle(G);
}

// The Clock Tower deals on its own clock: `secs` go by, and it may deal. True = it did, so a move you were about to make is off
function pass(G, secs) {
  G.S.el += secs * 1000;
  if (!G.canDealNow()) { G.jamEl ??= G.S.el; if (G.S.el - G.jamEl >= G.CLOCKJAM * 1000) G.S.over = true; return false; } // no room: a few seconds, then lost
  G.jamEl = null; if (G.lvlNext() > 0) return false;
  G.doDeal(); const m = settle(G); G.S.el += m * 800; return true;
}
const TEMPO = +(process.env.TEMPO || 1.8); // seconds a move takes a person
// one action of the bot there: it waits instead of dealing by hand. Returns what happened: 'deal', 'wait' or 'act'
function clockTurn(G, a, tempo = TEMPO) {
  if (a.type === 'deal') return pass(G, .4) ? 'deal' : 'wait';
  if (pass(G, tempo)) return 'deal';
  const m = G.S.merges; apply(G, a); if (G.clocked()) G.S.el += (G.S.merges - m) * 800; return 'act';
}

// Try action a on a copy of the board and return the resulting state (G.S is put back after).
// The game's RNG is swapped for a fixed dummy meanwhile, so looking ahead never changes the real deal.
const DUMMY = () => 0.5;
function peek(G, a, then) {
  const S0 = G.S, rng0 = G.cur || G.rng, v0 = G.view(); // lookaheads nest, so put back whatever was active, not always the real one
  G.S = clone(S0); G.setRng(DUMMY); G.cur = DUMMY;
  try { apply(G, a); return then(G); }
  finally { G.S = S0; G.setView(v0); G.setRng(rng0); G.cur = rng0; }
}

// How the board looks at the end: what's on it relative to the values being dealt.
function snapshot(G) {
  const S = G.S, [lo, hi] = G.range(S.level);
  let coins = 0, stranded = 0; const vals = new Set();
  for (const i of G.open()) for (const x of S.slots[i]) {
    const v = G.V(x); if (!v) continue; coins++; vals.add(v); if (v < lo) stranded++;
  }
  return { coins, values: vals.size, stranded, lo, hi };
}

function playGame(G, bot, { maxDeals = 1500, maxMovesPerDeal = 60 } = {}) {
  G.newState(); settle(G);
  const r = { level: 1, best: 1, deals: 0, moves: 0, items: 0, bought: [], end: 'over', overtimeDeals: 0, choices: 0, wide: 0 };
  let sinceDeal = 0;
  for (;;) {
    settle(G);
    if (G.S.shop) { bot.shop(G, r); G.S.shop = null; place(G); }
    if (G.isOver()) break;
    if (r.deals >= maxDeals) { r.end = 'cap'; break; }
    let a = sinceDeal < maxMovesPerDeal ? bot.choose(G, r) : { type: 'deal' };
    if (a.type === 'deal' && !canDeal(G)) {
      // Deal is greyed out: a move or an item has to make room, or the run is stuck
      a = bot.stuck(G, r);
      if (!a) { r.end = 'stuck'; break; }
    }
    if (a.type === 'deal') { if (G.overtime(G.S)) r.overtimeDeals++; r.deals++; sinceDeal = 0; }
    else if (a.type === 'move') { r.moves++; sinceDeal++; }
    else { r.items++; sinceDeal++; }
    apply(G, a);
  }
  const S = G.S;
  Object.assign(r, { won: !!S.won, level: S.level, best: S.best, merges: S.merges, cash: S.cash, open: S.open,
    inOvertime: !!G.overtime(S), board: snapshot(G) });
  return r;
}

module.exports = { pass, clockTurn, useBattery, feedAny, playGame, legalMoves, useful, settle, canDeal, peek, apply, clone };
