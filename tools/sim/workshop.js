#!/usr/bin/env node
// The Workshop: checks the rules on the real rules. Buying with gems, the five friends beside Sly (tools/sim/sly.js has Sly), the bag filled at every
// chapter and swapped on a retry, the second chance, and where an act's stairs open.   node tools/sim/workshop.js
const { loadRules } = require('./load.js'), { legalMoves, clone } = require('./play.js'), ok = (c, t) => { if (!c) { console.error('FAILED: ' + t); process.exit(1); } };
const kit = (fr, uses = 1, bag = []) => ({ fr, uses, bag });
const fresh = (seed, ch = 5, k = null) => { const G = loadRules({ seed }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setKit(k); G.campJump(ch - 1, 1, 0, {}); if (G.S.shop) G.campGo(); G.S.tp = 1; return G; };
// a board by hand: a plain 3 × 3, nothing on it but what's given
const board = (k, slots, hz = {}) => { const G = fresh(3, 5, k); const S = G.S; S.open = 9; S.pick = []; S.ench = S.ench.map(() => ''); S.hz = S.hz.map(() => null); S.ice = S.ice.map(() => 0); S.off = S.off.map(() => null); S.fr = S.fr.map(() => 0); S.fu = 0; S.fq = [];
  S.slots = S.slots.map((_, i) => (slots[i] || []).slice()); for (const i in hz) S.hz[i] = { b: 0, lv: 6, n: 0, d: 0, v: 0, a: 1, ...hz[i] }; return G; };
const is = (G, i, l, t) => ok(JSON.stringify(G.S.slots[i]) === JSON.stringify(l), `${t}: tray ${i} is ${JSON.stringify(G.S.slots[i])}`);

// ---- buying
let G = loadRules(), o = G.newOwn(), g = { n: 100 };
ok(o.fr.sly && o.who === 'sly' && o.lv === 1 && o.slots === 1 && !o.bag.length && o.acts === 1, 'what you start with');
ok(G.buyFriend(o, g, 'nibble') && g.n === 85 && o.who === 'nibble', 'a friend costs 15 and comes along');
ok(!G.buyFriend(o, g, 'nibble') && !G.buyFriend(o, g, 'sly') && g.n === 85, 'no buying twice');
ok(G.buyUses(o, g) && o.lv === 2 && g.n === 25 && !G.buyUses(o, g) && g.n === 25, 'twice a level for 60, three times is 120');
g.n = 1000; ok(G.buyUses(o, g) && o.lv === 3 && !G.buyUses(o, g) && g.n === 880, 'three times is the most');
ok(G.buyItem(o, g, 'hammer') && o.bag.join() === 'hammer' && g.n === 870, 'an item goes into the free slot');
ok(G.buyItem(o, g, 'all') && o.bag.join() === 'hammer', 'a full bag takes no more');
ok(G.buySlot(o, g) && G.buySlot(o, g) && G.buySlot(o, g) && G.buySlot(o, g) && o.slots === 5 && !G.buySlot(o, g) && g.n === 330, 'five slots for 50+100+150+200: ' + g.n);
ok(G.bagAdd(o, 'hammer') && G.bagAdd(o, 'all') && !G.bagAdd(o, 'all') && !G.bagAdd(o, 'sort'), 'duplicates yes, one Sort all, nothing you don’t own');
ok(G.buyItem(o, g, 'second') && o.bag.filter(k => k === 'second').length === 1 && !G.bagAdd(o, 'second'), 'one second chance');
ok(G.bagAdd(o, 'hammer') && o.bag.length === 5 && !G.bagAdd(o, 'hammer') && G.bagOut(o, 'hammer') && o.bag.length === 4, 'in and out');
g.n = 5; ok(!G.buyItem(o, g, 'up') && !G.buyFriend(o, g, 'peek') && g.n === 5, 'no credit');
ok(G.kitOf(o).fr === 'nibble' && G.kitOf(o).uses === 3 && G.kitOf(o).bag.length === 4, 'the kit');

// ---- Unlock all: everything is yours, and what you bought and packed comes back when it goes off
{ const was = JSON.stringify(G.kitOf(o)), gems = g.n; o.ch = [1, 0, 0]; G.unlockAll(o, 1); G.unlockAll(o, 1);
  ok(Object.keys(G.FRIENDS).every(k => o.fr[k]) && Object.keys({ ...G.BAGPRICE, ...G.BAGCHARM }).every(k => o.it[k]) && Object.keys(G.TRUP).every(k => o.tr[k] === G.TRUP[k].length) && o.lv === 3 && o.slots === 5, 'all of it');
  ok(JSON.stringify(G.kitOf(o).bag) === JSON.stringify(JSON.parse(was).bag) && o.who === 'nibble' && g.n === gems, 'same friend, bag and gems');
  o.who = 'peek'; G.bagOut(o, 'hammer'); ok(G.bagAdd(o, 'piggy'), 'packing something you never bought'); o.ch = [2, 0, 0]; const packed = o.bag.join();
  G.unlockAll(o, 0); G.unlockAll(o, 0); ok(JSON.stringify(G.kitOf(o)) === was && !o.fr.peek && !o.it.piggy, 'off: only what you bought'); ok(o.ch[0] === 2, 'a step cleared meanwhile counts');
  G.unlockAll(o, 1); ok(o.who === 'peek' && o.bag.join() === packed, 'on again: packed as you left it');
  const n = G.newOwn(); G.unlockAll(n, 0); ok(JSON.stringify(n) === JSON.stringify(G.newOwn()), 'off from the start changes nothing'); }

// ---- the friends
G = board(kit('nibble'), [[1, 2], [3, 4]]); ok(G.useFriend(0), 'Nibble eats'); is(G, 0, [1], 'Nibble'); ok(!G.friendLeft() && !G.useFriend(1), 'once a level');
G.S.mk = 999; G.levelUps([]); ok(G.friendLeft() === 1, 'back at the next level');
G = board(kit('nibble', 3), [[1, 2], []]); ok(!G.useFriend(1) && G.friendLeft() === 3, 'nothing to eat costs nothing');
for (const [hz, t] of [[{ t: 'spikes', n: 1 }, 'raised spikes'], [{ t: 'sticky', n: 1 }, 'stuck coins'], [{ t: 'disp' }, 'a Dispenser']])
  for (const fr of ['nibble', 'hop', 'fuss']) { G = board(kit(fr), [[2, 1]], { 0: hz }); ok(!G.useFriend(0), fr + ': ' + t); }
for (const fr of ['nibble', 'hop', 'fuss']) { G = board(kit(fr), [[2, 1]]); G.S.ice[0] = 3; ok(!G.useFriend(0), fr + ': ice'); }
G = board(kit('hop'), [[1, 2, 2]]); ok(G.useFriend(0), 'Hop'); is(G, 0, [1, 2, 3], 'Hop'); ok(G.S.best >= 3, 'best coin');
G = board(kit('hop'), [[2, 2, 2, 2, 2, 2, 2, 2, 2, 1]]); ok(G.useFriend(0) && G.mergeable().includes(0), 'Hop fills a pile');
G = board(kit('hop'), [[1, 2]]); G.S.fr[0] = 2; ok(G.useFriend(0) && G.S.fr[0] === 3, 'a burning coin keeps burning');
G = board(kit('fuss'), [[2, 1, 2, 1]]); ok(G.useFriend(0), 'Fuss'); { const l = G.S.slots[0]; ok(l.length === 4 && l.filter((v, k) => k && v !== l[k - 1]).length === 1, 'Fuss sorts: ' + l); }
G = board(kit('fuss'), [[1, 1, 2]]); { const sorted = G.sortGroove([1, 1, 2]).join() === '1,1,2'; if (sorted) ok(!G.useFriend(0) && G.friendLeft() === 1, 'a sorted tray costs nothing'); else ok(G.useFriend(0), 'Fuss'); }
G = board(kit('peek'), [[1], [2]]); ok(G.useFriend() && G.S.fq.length === 1 && !G.friendLeft(), 'Peek');
{ const seen = G.S.fq[0].slice().sort(), was = G.S.slots.flat().length; const add = G.doDeal(), got = Object.keys(add).flatMap(i => G.S.slots[i].slice(-add[i]).map(G.V)); ok(G.S.slots.flat().length > was && !G.S.fq.length, 'the deal uses it up'); ok(got.every(v => seen.includes(v)), `the deal is what Peek showed: ${seen} then ${got}`); }
G = board(kit('peek', 3), [[1]]); ok(G.useFriend() && !G.useFriend() && G.friendLeft() === 2, 'no second look at the same deal');
G = board(kit('snooze'), [[1, 2], [3]], { 0: { t: 'sticky', n: 1 } }); ok(!G.useFriend(1), 'Snooze needs an obstacle');
ok(G.useFriend(0) && !G.S.hz[0] && G.S.off[0], 'asleep'); G.doDeal(); ok(G.S.hz[0]?.t === 'sticky' && !G.S.off[0], 'awake after one deal');
G = board(kit('snooze'), [[1, 2]]); G.S.ice[0] = 3; ok(G.useFriend(0) && !G.S.ice[0], 'Snooze on ice');

// no friend outside the campaign, on level 1, or without a kit
G = board(null, [[1, 2], [3, 4]]); ok(!G.friend() && !G.useFriend(0, 1), 'no kit');
G = board(kit('nibble'), [[1, 2]]); G.S.level = 1; ok(!G.friend(), 'not on level 1');

// a friend can get a stuck board going, and looking changes nothing
const full = i => [1, 3, 4, 5, 1, 3, 4, 5, 1, 1].map((v, k) => k === 9 ? 1 + (i + 2) % 5 : v), jam = () => Array.from({ length: 9 }, (_, i) => full(i));
for (const fr of ['nibble', 'fuss', 'hop', 'sly', 'snooze', 'peek']) {
  const l = jam(); l[0] = [2, 2, 2, 2, 2, 2, 2, 2, 2, 3]; l[1] = [4, 5, 4, 5, 4, 5, 4, 5, 4, 2];
  G = board(kit(fr), l); const was = JSON.stringify(G.S), saved = !G.isOver(); ok(JSON.stringify(G.S) === was, fr + ': looking changed the board');
  G.S.fu = 1; ok(G.isOver(), fr + ': no uses left is lost');
  if (fr === 'nibble') ok(saved, 'Nibble makes room'); if (fr === 'peek' || fr === 'snooze') ok(!saved, fr + ' can’t help here');
}

// ---- the bag
const held = G => Object.values(G.S.items).reduce((a, n) => a + n, 0);
G = loadRules({ seed: 7 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setKit(kit('sly', 1, ['dyna', 'dyna', 'second'])); G.campJump(4, 0, 0, {});
ok(G.S.items.dyna === 2 && G.S.items.second === 1 && held(G) === 3, 'a jump fills the bag');
if (G.S.shop) G.campGo(); ok(G.S.items.dyna === 2 && G.S.items.second === 1, 'still, past the shop');
const chapterEnd = (late = false) => { while (!G.S.shop) { G.S.mk = G.goalN(); G.S.dealsLv = late ? 999 : 0; G.levelUps([]); while (G.S.pick.length) G.openGroove(G.locked()[0]); } };
G.S.items.dyna = 0; G.S.items.second = 0; chapterEnd(true); ok(G.S.items.dyna === 2 && G.S.items.second === 1, 'full again at the next chapter: ' + JSON.stringify(G.S.items));
// what you bought stays, and the bag doesn't add to it
G.S.items.hammer = 2; G.campGo(); chapterEnd(true); ok(G.S.items.hammer === 2 && G.S.items.dyna === 2, 'bought items stay');
// five is the most
G.S.items.hammer = 5; G.S.items.dyna = 0; G.S.items.second = 0; G.campGo(); chapterEnd(true); ok(held(G) === 5 && !G.S.items.dyna, 'a full hand takes nothing: ' + JSON.stringify(G.S.items));
// a chapter tried again with another bag swaps it, and nothing piles up
G = loadRules({ seed: 9 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setKit(kit('sly', 1, ['dyna', 'dyna'])); G.campJump(4, 1, 0, {});
for (const [bag, t] of [[['sort'], 'another bag'], [['swap', 'swap'], 'and another'], [[], 'an empty one'], [['dyna'], 'back']]) {
  G.setKit(kit('sly', 1, bag)); G.S.over = true; G.campRetry(); if (G.S.shop) G.campGo();
  const has = Object.entries(G.S.items).filter(([, n]) => n).map(([k, n]) => `${k}${n}`).sort().join(), want = Object.entries(bag.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {})).map(([k, n]) => `${k}${n}`).sort().join();
  ok(has === want, `${t}: holding ${has || 'nothing'}, packed ${want || 'nothing'}`);
}
// the chapter's own items and the same ones from the bag: leaving the shop takes none away
G = loadRules({ seed: 7 }); G.C = { ...G.modeCfg('campaign'), cfgv: 3 }; G.shapeCfg(); G.setKit(kit('sly', 1, ['hammer', 'hammer'])); G.campJump(10, 0, 60, { hammer: 3, up: 1 });
{ const before = G.S.items.hammer; if (G.S.shop) G.campGo(); ok(before === 3 && G.S.items.hammer === 3, `three hammers, then ${G.S.items.hammer}`); }
// a new game starts with it
G.campJump(0, 0, 0, {}); ok(held(G) === 0, 'not on level 1'); G.setKit(kit('sly', 1, ['up'])); G.newState(1); ok(G.S.level === 2 && G.S.items.up === 1, 'a new game has it from level 2');
G.newState(0); G.S.mk = G.goalN(); G.levelUps([]); ok(G.S.items.up === 1, 'and gets it after level 1');

// ---- the second chance
const jammed = () => { const G = board(null, jam()); G.S.items = { ...G.S.items, second: 1 }; for (const k in G.S.items) if (k !== 'second') G.S.items[k] = 0; G.S.charms = []; G.S.shop = null; return G; };
G = jammed(); ok(G.isOver() && G.canSecond(), 'stuck, and it can help');
{ const was = JSON.stringify(G.S); G.canSecond(); ok(JSON.stringify(G.S) === was, 'asking changed the board'); const l = G.doSecond(); ok(l.length === 3 && !G.S.items.second && !G.isOver() && G.canDealNow() && l.every(i => !G.S.slots[i].length), 'three trays emptied'); ok(!G.canSecond(), 'once'); }
G = jammed(); G.S.items.second = 0; ok(!G.canSecond(), 'without one');
// broke in a boss fight: what you owe is wiped
for (const late of [false, true]) {
  G = fresh(11, 5); G.setMovesCost(1); G.campJump(4, 3, 0, {}); if (G.S.shop) G.campGo(); G.S.items.second = 1; G.S.cash = 0; G.S.nz = 40; if (late) { G.S.dealsLv = 30; G.S.xd = 2; }
  ok(G.priced() && G.dealCost() > 0 && G.canSecond(), 'can’t pay'); G.doSecond(); ok(G.dealCost() === 0 && G.canPay() && G.canDealNow(), `nothing owed (${late ? 'past the limit' : 'moves'}): ${G.dealCost()}`); G.setMovesCost(0);
}

// ---- the stairs
ok(G.actsOpen(1) === 1 && G.actsOpen(20) === 1 && G.actsOpen(21) === 2 && G.actsOpen(40) === 2 && G.actsOpen(41) === 3 && G.actsOpen(99) === 3, 'an act opens past the boss before it');

// ---- real boards: a friend only ever changes what it says
let used = 0, boards = 0, saved = 0;
for (const fr of ['nibble', 'hop', 'fuss', 'snooze']) for (let seed = 1; seed <= 4; seed++) for (let ch = 1; ch <= 14; ch++) {
  G = fresh(seed * 100 + ch, ch, kit(fr));
  for (let d = 0; d < 25 && !G.S.shop && !G.S.pick.length; d++) {
    boards++; const w = `${fr}, chapter ${ch}, seed ${seed}, deal ${d}`;
    for (const i of G.open()) { const S0 = G.S, a = JSON.stringify(S0.slots), why = G.friendNo(i); G.S = clone(S0); G.S.fu = 0; const did = G.useFriend(i);
      ok(did === !why && JSON.stringify(S0.slots) === a, w + ': allowed and refused disagree ' + why);
      if (did) { used++; const n = G.S.slots.flat().length - S0.slots.flat().length; if (fr === 'nibble') ok(n === -1 || G.S.hz.some(h => h?.t === 'disp'), w + ': Nibble took ' + -n); if (fr === 'hop' || fr === 'fuss') ok(n === 0, w + ': ' + n + ' coins'); }
      else ok(G.S.fu === 0 && JSON.stringify(G.S.slots) === a, w + ': refused, and changed');
      G.S = S0; }
    G.S.fu = 0; if (!G.isOver()) { G.S.fu = 1; if (G.isOver()) saved++; G.S.fu = 0; } else break;
    if (G.canDealNow() && G.canPay()) G.doDeal(); else { const m = legalMoves(G)[0]; if (!m) break; G.doMove(...m); }
    for (let q = 0; G.mergeable().length && q < 20; q++) G.doMerge();
  }
}
console.log(`${boards} boards: ${used} friend uses, ${saved} times only the friend kept the game going`);
console.log('The Workshop does what it says');
