// node tools/sim/oldsave.js: nothing the game no longer has may show up, from an old save or a new game (Matt, Jan 1 2027).
// 1. saves from before with an Echo, a Snake, a Bomb coin, charms and items that left, and a shop open in the middle of a level
// 2. new games in every mode a player has, played for a while: no retired block in the room, in hand or in a shop
// 3. the puzzles of a year of days
global.DEV = false; // the rules ask this: what players have, not what dev still shows
const { loadRules } = require('./load.js');
const assert = require('assert'), OUT = ['echo', 'spring'], off = e => OUT.includes(e);
const set = (G, mode) => { G.C = { ...G.modeCfg(mode), cfgv: 3 }; G.shapeCfg(); G.setNew(1); G.setPools(1); G.setPrize3(1); G.setLife(4); G.setMovesCost(1); };
const clean = (G, t) => { const S = G.S; assert(!S.ench.some(off), t + ': in the room'); assert(!(S.tb || []).some(off), t + ': in hand');
  assert(!(S.shop?.offers || []).some(k => OUT.some(e => k === 'tr_' + e || k === e)), t + ': in the shop'); };

for (const [mode, e] of [['campaign', ['echo', '', 'gold', 'forge', 'gold', 'safe', 'safe', 'gold', 'gold']], ['campaign', ['spring', 'gold', '', '', '', '', '', '', 'echo']], ['campaign', ['echo', 'gold', 'gold', 'gold', 'safe', 'safe', 'spring', 'forge', 'forge']],
  ['run', ['spring', '', '', 'gold', '', '', '', '', '']], ['classic', ['echo', 'gold', 'spring', '', '', '', '', '', '']]]) {
  const G = loadRules({ seed: 4 }); set(G, mode); G.newState(); const old = JSON.parse(JSON.stringify(G.S)), n = old.ench.length, camp = mode === 'campaign';
  Object.assign(old, { open: n, order: [...Array(n).keys()], ench: e.slice(0, n), pl: undefined, cash: 10, charms: camp ? ['echo', 'piggy'] : [], tb: mode === 'run' ? ['spring', 'gold'] : [] });
  if (camp) { old.items.siphon = 1; old.items.hammer = 1; old.bag.bomb = 2; old.bag.lucky = 1; old.pile = ['bomb', 'lucky']; old.slots[0] = [3, 4003]; old.shop = { offers: ['hammer'], sold: [], rr: 1 }; }
  G.S = G.norm(old); clean(G, mode + ', old save');
  if (camp) { const S = G.S; assert(S.ench.filter(x => !x).length >= 2, 'two plain blocks'); assert.deepEqual(S.charms, ['piggy']); assert(S.cash > 10, 'the charm is paid back'); assert.equal(S.shop, null);
    assert.equal(S.items.siphon, 0); assert.equal(S.items.hammer, 2); assert.equal(S.bag.bomb, 0); assert.equal(S.bag.lucky, 3); assert.deepEqual(S.pile, ['lucky', 'lucky']); assert.deepEqual(S.slots[0], [3, 1003]);
    const k = JSON.stringify(S); G.S = G.norm(JSON.parse(k)); assert.equal(JSON.stringify(G.S), k, 'a second time changes nothing'); }
  if (mode === 'run') { assert.equal(G.S.ench[0], 'under'); assert.deepEqual(G.S.tb, ['under', 'gold']); } }

let games = 0, shops = 0;
for (const mode of ['campaign', 'casual', 'run']) for (let seed = 1; seed <= 12; seed++) for (const ch of mode === 'campaign' ? [0, 3, 7, 12] : [0, 2, 5]) {
  const G = loadRules({ seed: seed * 31 + ch }); set(G, mode); G.newState(); G.campJump(ch, 0, 30, {}); clean(G, mode); games++;
  for (let k = 0; k < 12; k++) { const s = G.newShop ? G.newShop() : null; if (s) { shops++; assert(!s.offers.some(o => OUT.some(e => o === 'tr_' + e || o === e)), mode + ': shop'); } }
  for (let d = 0; d < 5 && G.canDealNow() && !G.S.over; d++) { G.doDeal(); let q = 0; while (G.mergeable().length && q++ < 9) G.doMerge(); clean(G, mode); } }

// a modern board, also one with more blocks bought than usual, stays as it is
{ const G = loadRules({ seed: 9 }); set(G, 'campaign'); G.newState(); G.campJump(7, 0, 30, {}); const S = JSON.parse(JSON.stringify(G.S)); S.ench = S.ench.map((e, i) => i < S.open - 1 ? e || 'gold' : e); const was = S.ench.slice(); G.S = G.norm(S); assert.deepEqual(G.S.ench, was); }
const html = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'dev', 'index.html'), 'utf8'), G = loadRules({ seed: 1 });
const days = html.match(/const DAILY=\[([^\]]*)\]/)[1].match(/\w+/g);
for (const id of days) { const P = G.PZL.find(p => p.id === id); assert(P && !P.out && !P.ic.some(off), 'daily ' + id); }
for (const P of G.PZL) assert(!P.ic.some(off) || P.out, P.id + ' needs out:1');
console.log(`nothing old shows up: ${games} new games, ${shops} shops, ${days.length} daily puzzles and 5 old saves`);
