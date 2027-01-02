// Bots. Each has choose(G, r) → {type:'move', m:[f,t,n]} | {type:'item', k, i} | {type:'deal'},
// stuck(G, r) for when Deal is greyed out, and shop(G, r) for the shop. They only see the board, never future deals.
const { legalMoves, useful, peek, canDeal } = require('./play.js');
const { seeded } = require('./load.js');

// ---- board score: higher = a better board to be dealt onto
// empty grooves are gold; long one-value runs on top are good (they're close to a merge); every change of value
// inside a groove is a buried coin you'll have to dig out; a full groove that can't merge is a dead end.
// Merges made so far count a lot, so moves that merge win.
const W = { empty: 30, run: 1, pure: 12, brk: 10, dead: 15, merge: 60, fit: 4, level: +(process.env.WLEVEL ?? 0), mk: +(process.env.WMK ?? 0) }; // level / mk: Campaign only (env vars for tuning the bot)
function score(G) {
  const S = G.S; let sc = S.merges * W.merge - (S.tdw || 0); // tdw: coins lost down a Trapdoor (gap.js), nothing in the real game
  // Campaign: levels are goals (make N coins of value V), not XP. A level reached is worth more than any board, coins made toward the goal count too.
  if (G.C.camp) sc += S.level * W.level + S.mk * W.mk;
  const tops = new Map();
  for (const i of G.open()) {
    const s = S.slots[i];
    if (G.frozen(i) || S.hz[i]?.t === 'disp') continue; // a Dispenser refills itself: its pile says nothing about the board
    if (!s.length) { sc += W.empty; continue; }
    const r = G.runLen(s); let brk = 0;
    for (let p = 1; p < s.length; p++) { const a = G.V(s[p - 1]), b = G.V(s[p]); if (a && b && a !== b) brk++; }
    sc += W.run * r * r - W.brk * brk + (brk ? 0 : W.pure);
    const no = G.noMerge(i); // a merge curse: these coins can only be stored here
    if (no) sc -= W.run * r * r / 2;
    if (s.length >= G.CAP && (no || !G.ready(s))) sc -= W.dead;
    if (S.hz[i]?.t === 'gate' && S.hz[i].n) sc += W.run * r * r - 2 * W.brk * brk; else if (s.length >= G.CAP && G.gateStops?.(i)) sc -= W.dead + W.run * r * r; // the Gate's own pile comes first
    const t = G.top(s); tops.set(t, (tops.get(t) || 0) + 1);
  }
  if (G.noise) sc -= G.noise(); // noise.js: what the next deal would cost
  // two grooves showing the same top value can be combined later
  for (const n of tops.values()) if (n > 1) sc += W.fit * (n - 1);
  return sc;
}

const moveActs = G => useful(G, legalMoves(G)).map(m => ({ type: 'move', m }));

// +1 is worth using when it makes a merge right away
function upActs(G) {
  if (!(G.S.items.up > 0)) return [];
  return G.open().filter(i => G.S.slots[i].length && !G.frozen(i)).map(i => ({ type: 'item', k: 'up', i }))
    .filter(a => peek(G, a, G2 => G2.S.merges) > G.S.merges);
}

// Deal is greyed out: try the move or item that leaves the best board
function rescue(G) {
  const acts = moveActs(G);
  const it = G.S.items;
  for (const i of G.open()) {
    if (it.off > 0 && G.canOff(i)) acts.push({ type: 'item', k: 'off', i });
    if (it.axe > 0 && G.canBreak(i)) acts.push({ type: 'item', k: 'axe', i });
    if (G.frozen(i)) continue;
    if (!G.S.slots[i].length) continue;
    if (it.hammer > 0) acts.push({ type: 'item', k: 'hammer', i });
    if (it.up > 0) acts.push({ type: 'item', k: 'up', i });
  }
  let best = null, bs = -Infinity;
  for (const a of acts) { const s = peek(G, a, score); if (s > bs) { bs = s; best = a; } }
  if (it.all > 0 && (!best || bs < score(G) + W.merge)) { const a = { type: 'item', k: 'all', i: G.open()[0] }; if (peek(G, a, score) > bs) best = a; } // the rare one: only when nothing else merges
  return best;
}

// Shop: the same fixed priority list for every bot, so shop changes can be compared across skill levels
const BUY = ['all', 'axe', 'groove', 'parx', 'wild', 'up', 'hammer', 'off', 'twin', 'ench', 'lucky', 'rainbow'];
function shop(G, r) {
  for (const k of BUY) {
    const n = G.S.shop.offers.indexOf(k);
    if (n >= 0 && G.doBuy(n)) r.bought.push(k);
  }
}

// a 1-move bot: the best single move, or deal if nothing beats the current board by `margin`
function greedy(G, r, margin) {
  const base = score(G), acts = moveActs(G).concat(upActs(G));
  if (!acts.length) return { type: 'deal' };
  const sc = acts.map(a => peek(G, a, score));
  let b = 0; for (let k = 1; k < sc.length; k++) if (sc[k] > sc[b]) b = k;
  note(r, sc);
  return sc[b] > base + margin ? acts[b] : { type: 'deal' };
}

// decision density: share of decisions where the best and worst option differ a lot ("a wrong move was possible")
function note(r, sc) {
  if (sc.length < 2) return;
  r.choices++;
  if (Math.max(...sc) - Math.min(...sc) > 25) r.wide++;
}

const BOTS = {
  // never moves, only deals (and smashes when it has to). A sanity check: it should die early.
  dealer: () => ({
    choose: () => ({ type: 'deal' }),
    stuck: G => { const i = G.open().find(i => G.S.slots[i].length && !G.frozen(i)); return G.S.items.hammer > 0 && i != null ? { type: 'item', k: 'hammer', i } : null; },
    shop,
  }),

  // any sensible move at random, leaning toward merges; deals about a third of the time. The floor.
  random: seed => {
    const rnd = seeded(seed * 7919 + 17);
    return {
      choose(G, r) {
        const acts = moveActs(G);
        if (!acts.length || canDeal(G) && rnd() < 0.33) return { type: 'deal' };
        if (rnd() < 0.5) { const m = acts.filter(a => peek(G, a, G2 => G2.S.merges) > G.S.merges); if (m.length) return m[Math.floor(rnd() * m.length)]; }
        return acts[Math.floor(rnd() * acts.length)];
      },
      stuck: rescue, shop,
    };
  },

  // the best single move; deals as soon as nothing obviously helps. Gets stuck on plateaus where the right move
  // only pays off a move later, so it plays worse than a person would; kept for reference.
  greedy: () => ({ choose: (G, r) => greedy(G, r, 3), stuck: rescue, shop }),

  careful: () => planner(0),
  // the careful bot, but 25% of its moves are a random sensible move instead: a distracted player.
  // careful ÷ sloppy is the skill gap: how much do wrong moves cost?
  sloppy: seed => planner(0.25, seed),
  // the careful bot, but 5% of the time it deals while it still had a useful move: an impatient player.
  hasty: seed => planner(0, seed, 0.05),
};

// looks two moves ahead (over its 8 most promising first moves); deals only when no plan improves the board.
// mistakes = share of moves replaced by a random sensible move; hasty = share of moves skipped for an early deal.
function planner(mistakes, seed = 1, hasty = 0) {
  const rnd = seeded(seed * 104729 + 3);
  return {
    choose(G, r) {
      const base = score(G), acts = moveActs(G).concat(upActs(G));
      if (hasty && acts.length && canDeal(G) && rnd() < hasty) return { type: 'deal' };
      if (mistakes && acts.length && rnd() < mistakes) { const m = moveActs(G); if (m.length) return m[Math.floor(rnd() * m.length)]; }
      if (!acts.length) return { type: 'deal' };
      const one = acts.map(a => ({ a, s: peek(G, a, score) })).sort((x, y) => y.s - x.s);
      note(r, one.map(x => x.s));
      let best = null, bs = -Infinity;
      for (const { a, s } of one.slice(0, 8)) {
        const two = peek(G, a, G2 => { let m = s; for (const b of moveActs(G2)) m = Math.max(m, peek(G2, b, score)); return m; });
        const v = two + 0.01 * s; // break ties toward the better first step
        if (v > bs) { bs = v; best = a; }
      }
      return bs > base + 0.5 ? best : { type: 'deal' };
    },
    stuck: rescue, shop,
  };
}

module.exports = { BOTS, score };
