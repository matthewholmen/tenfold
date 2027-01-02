// Loads the game's rules straight out of dev/index.html (the block between "// RULES" and "// END RULES"), so the
// sim always plays the real game. Each call returns a fresh, independent copy of the rules.
//   const G = loadRules({seed: 1, cfg: {start: 12}});
//   G.newState(); G.doDeal(); G.pourCount(f, t); G.doMove(f, t, n); G.doMerge(); G.isOver(); G.S …
const fs = require('fs');
const path = require('path');

const HTML = process.env.RULES_HTML || path.join(__dirname, '..', '..', 'dev', 'index.html'); // RULES_HTML: another copy of the page (an old one, for before/after checks)
let SRC = null;
function rulesSource() {
  if (SRC) return SRC;
  const html = fs.readFileSync(HTML, 'utf8');
  const a = html.indexOf('// RULES ─'), b = html.indexOf('// END RULES');
  if (a < 0 || b < a) throw new Error('No RULES block in dev/index.html');
  return (SRC = html.slice(a, b));
}

// mulberry32: small, fast, good enough for dealing coins. The replay test (replay.js) uses the same one.
function seeded(seed) {
  let a = seed | 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const EXPORTS = ['DEF', 'ENCH', 'ITEMS', 'ITEMKEYS', 'SHOP', 'GOALS', 'RBN',
  'shapeCfg', 'need', 'tierOf', 'range', 'K', 'V', 'top', 'fits', 'runLen', 'lift', 'ready', 'open', 'isOpen', 'frozen', 'wild',
  'dealValue', 'addCoins', 'par', 'overtime', 'fillPile', 'norm', 'newGoal', 'track', 'levelUps', 'cost', 'shopOk', 'newShop',
  'doBuy', 'doPlace', 'canPlace', 'trayKey', 'CAMPTRAY', 'doReroll', 'newState', 'pourCount', 'goalEv', 'doMove', 'doDeal', 'doItem', 'mergeable', 'doMerge', 'isOver',
  'CHARMS', 'HAZ', 'TRAPS', 'isTrap', 'COINK', 'TR', 'isW', 'sz', 'capOf', 'roomOf', 'slot', 'blocked', 'shutWhy', 'dealTick', 'sortGroove', 'sortBoard', 'waits', 'hzTurn', 'staged', 'doSell', 'hasC',
  'dealable', 'BOSS', 'planOf', 'noteAims', 'VOWS', 'vowPts', 'opp', 'ADVHAZ', 'noMerge', 'keepOut', 'openGroove', 'locked', 'PZL', 'puzStart', 'puzSolve', 'puzDone', 'puzReset',
  'deadAims', 'rubble', 'short1', 'isUsed', 'nbrs', 'dealWear', 'ruin', 'layRoom', 'LAYN', 'liftMates', 'liftOver', 'liftNeeds', 'LIFTN', 'LINK', 'links', 'linkOver', 'linkShut', 'upBy', 'cuffed', 'gateStops', 'barred', 'heldBack', 'CHAPS', 'BRANK', 'BPOOL', 'BFIRST', 'OBFROM', 'poolDraw', 'campStart', 'poolHard', 'poolAgain', 'taught', 'fork', 'CENCH', 'SHOPCH', 'CHL', 'ITEMMAX', 'chap', 'chIdx', 'lvIn', 'cstop', 'goalN', 'goalV', 'campGoal', 'campRetry', 'gemPay', 'gemStart', 'GEMBOSS', 'GEMACT', 'GEMFIRST', 'canRevive', 'useFriend', 'friendNo', 'friendWhy', 'friendLeft', 'friend', 'FRIENDS', 'slyNo', 'topBag', 'swapBag', 'canSecond', 'doSecond', 'newOwn', 'kitOf', 'buyFriend', 'buyUses', 'buyItem', 'buySlot', 'bagAdd', 'bagOut', 'BAGPRICE', 'LVPRICE', 'SLOTPRICE', 'ACTAT', 'actsOpen', 'levelUps', 'unspike', 'doRevive', 'revCost', 'revTrays', 'campForce', 'campJump', 'setPrize3', 'takePrize', 'skipPrize', 'drawPrizes', 'winCash', 'winName', 'canDealNow', 'doDrop', 'itemsHeld', 'bossOf', 'enchPool', 'endChap', 'chapIntro', 'MODES', 'modeCfg', 'campGo', 'doPlace', 'canPlace', 'canOff', 'canBreak', 'trayKey', 'offerOf', 'RUNC', 'RUNP', 'RUNLATER', 'RUNHARD', 'RUNWIN', 'takeDoor', 'fork', 'wayOf', 'hardOf', 'campDoors', 'itemMax', 'traysFull', 'canXd', 'xdCost', 'doXd', 'dealCost', 'priced', 'canPay', 'fireAt', 'ignite',
  'chalStart', 'endlStart', 'stairs', 'stairItems', 'setPick', 'oneLife', 'stepN', 'CHSTEPS', 'TRUP', 'upOf', 'warded', 'primed', 'BAGCHARM', 'unlockAll', 'buyTray', 'gemDay', 'STEPGEM', 'DAYPAY', 'bossLim', 'hzN', 'breakN', 'actEnd', 'campUps', 'hamStep', 'earnHam', 'HAMSTEP', 'CHARMKEYS', 'hz', 'bossSet', 'dropObs', 'sellPrice', 'mz', 'rerollCost', 'taught', 'rollObs', 'arrive', 'lowCap', 'NEWCH', 'openDeal', 'LVFX', 'LVGOAL', 'LVCHARMS', 'fixLevel', 'newLevel', 'lvlCfg', 'lvlStart', 'lvlEnd', 'lvlDone', 'gone', 'nbrs', 'rowOf', 'lvlRoad', 'lvlTime', 'grab', 'lvlNext', 'clocked', 'clockPace', 'CLOCK', 'CLOCKJAM'];

// The page calls it topOf since Jan 1 2027 (the browser keeps `top` for itself); the sims still say top.
// patches: [[find, replace], …] applied to the rules source, for variants (an old rule, a new dealer…).
// Each find must appear exactly once.
function patched(patches) {
  let src = rulesSource();
  for (const [a, b] of patches) {
    const n = src.split(a).length - 1;
    if (n !== 1) throw new Error(`Patch target found ${n} times: ${a.slice(0, 60)}`);
    src = src.replace(a, () => b);
  }
  return src;
}

function loadRules({ seed = 1, cfg = {}, patches = [] } = {}) {
  const src = patched(patches), body = (/^const top=/m.test(src) ? '' : 'const top=s=>topOf(s);') + src + `
return {${EXPORTS.map(k => `${k}:typeof ${k}==='undefined'?undefined:${k}`).join(',')}, // a name missing from an older page is just undefined
  get S(){return S}, set S(v){S=v},
  get C(){return C}, set C(v){C=v},
  get rolled(){return typeof rolled==='undefined'?{}:rolled},
  get eaten(){return typeof eaten==='undefined'?{}:eaten},
  get CAP(){return CAP}, get N(){return N}, get ORDER(){return ORDER},
  takeGems:()=>typeof gemDue==='undefined'?[]:gemDue.splice(0), // the levels finished since the last call
  setNew(v){if(typeof setNew!=='undefined')setNew(v)},
  setKit(k){if(typeof setKit!=='undefined')setKit(k)},
  setLife(v){if(typeof HZLIFE!=='undefined')HZLIFE=v},life:()=>typeof HZLIFE==='undefined'?0:HZLIFE,
  setPools(v){if(typeof POOLS!=='undefined')POOLS=v},
  setMovesCost(v){if(typeof MOVESCOST!=='undefined')MOVESCOST=v},
  setRng(f){rng=f},setGlyphs(v){if(typeof GLYPHS!=='undefined')GLYPHS=v},setGlyRow(k){GLYFIX=k},setView(v){VIEW=v;if(typeof flip==='function')flip()},view:()=>VIEW,setTwoWay(v){if(typeof TWOWAY!=='undefined')TWOWAY=v},addDuos:k=>addDuos(k),isDuo:()=>typeof isDuo==='function'&&isDuo(),turnDeals:()=>turnDeals(),overHere:()=>overHere(),glyphOn:()=>typeof glyphs==='function'&&!!glyphs(),setSleep(v){if(typeof GLYSLEEP!=='undefined')GLYSLEEP=v},keys:()=>typeof keys==='function'?keys():null,awake:k=>awake(k),payGlyph:(k,i)=>payGlyph(k,i),viseOK:i=>viseOK(i),glyList:()=>glyphs(),glyNow:t=>HOLDS[t].now(),sees:g=>sees(g),batFull:()=>typeof batFull==='function'&&batFull()};`;
  const G = new Function(body)();
  // G.rng is the game's own random stream. Bots that look ahead swap in a dummy (G.setRng) and put this back,
  // so thinking never changes what gets dealt.
  G.rng = seeded(seed);
  G.setRng(G.rng);
  G.C = { ...G.DEF, ...cfg };
  G.shapeCfg();
  return G;
}

module.exports = { loadRules, seeded, rulesSource };
