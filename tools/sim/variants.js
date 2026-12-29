// Named rule variants for the sim: settings (cfg) and/or patches to the rules source ([find, replace], see load.js).
// When an idea proves out, build it into the game behind a Tune toggle and drop the patch.
const ADV = { mode: 'adventure', bund: 0, frz: 0, ench: 1, items: 1, goals: 0, shop: 1, par: 5, charms: 1, haz: 0, unlock: 0 };
module.exports = {
  base: {},

  // Magnet before the Dec 18 fix: always fed its own top value, all the way to 10. Deal alone climbed forever.
  oldmagnet: {
    patches: [
      ["mag=st.ench[i]==='magnet'&&t&&t<=hi&&s.length<CAP-1?t:0", "mag=st.ench[i]==='magnet'&&t?t:0"],
      ['Math.min(CAP-s.length-(mag?1:0),', 'Math.min(CAP-s.length,'],
    ],
  },

  noshop: { cfg: { shop: 0 } },
  noitems: { cfg: { items: 0 } },
  // the core puzzle with no extras: no shop, items, goals, bundles, ice or enchantments
  core: { cfg: { shop: 0, items: 0, goals: 0, bund: 0, frz: 0, ench: 0 } },
  // the modes on the new-game screen (Dec 19 2026); keep in step with MODES in dev/index.html
  adventure: { cfg: { mode: 'adventure', bund: 0, frz: 0, ench: 1, items: 1, goals: 0, shop: 1, par: 5, charms: 1, haz: 0, unlock: 0 } },
  bag: { cfg: { mode: 'bag', bund: 0, frz: 0, ench: 1, items: 1, goals: 0, shop: 1, par: 5, charms: 1, haz: 0, unlock: 0, bag: 1, vals: 3 } },
  // Adventure before the Dec 19 keepers: only Gold and Magnet grooves, only Gate / Wall / Sticky (One-way was retired Dec 22) hazards
  advold: { cfg: { mode: 'adventure', bund: 0, frz: 0, ench: 1, items: 1, goals: 0, shop: 1, par: 5, charms: 1, haz: 0, unlock: 0 },
    patches: [
      ["const ADVHAZ=['gate','wall','sticky','narrow','lane','mirror','even','odd','low','disp'];", "const ADVHAZ=['gate','wall','sticky'];"],
      ["const enchPool=()=>Object.keys(ENCH).filter(k=>k!=='bank'||C.shop);", "const enchPool=()=>['gold','magnet'];"],
    ] },
  // stress tests for the keepers: only the new grooves / only the new hazards, as often as possible
  newench: { cfg: { mode: 'sandbox', haz: 0 }, patches: [["const enchPool=()=>Object.keys(ENCH).filter(k=>k!=='bank'||C.shop);", "const enchPool=()=>['bank','spring','forge','safe','echo'];"]] },
  newhaz: { cfg: { mode: 'sandbox', haz: 100 }, patches: [["const HAZKEYS=Object.keys(HAZ).filter(k=>k!=='lift');", "const HAZKEYS=['narrow','lane','mirror'];"]] },
  // the Dispenser (Dec 20 2026): Adventure without it, and with one as the first curse of every hazard level
  nodisp: { cfg: ADV, patches: [["'even','odd','low','disp'];", "'even','odd','low'];"]] },
  moredisp: { cfg: ADV, patches: [["addHaz(msg,r,ks[n])}", "addHaz(msg,r,n?ks[n]:'disp')}"]] },
  // the 4×3 board every result before Dec 20 2026 used, with today's rules
  adv43: { cfg: { mode: 'adventure', cols: 4, start: 9, bund: 0, frz: 0, ench: 1, items: 1, goals: 0, shop: 1, par: 5, charms: 1, haz: 0, unlock: 0 } },
  classic: { cfg: { mode: 'classic', bund: 0, frz: 0, ench: 0, items: 0, goals: 0, shop: 0, par: 0, charms: 0, haz: 0 } },
};
