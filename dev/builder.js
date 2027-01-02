// Level builder (Dec 22 2026), dev only: the game's page opened with ?build. It edits a level (plain data, see "Custom levels" in
// the RULES block of index.html), draws it in the game's own turning room, and hands it to the game to play. window.GAME = the parts it uses.
(()=>{
const G=window.GAME, $=id=>document.getElementById(id), {LVFX,LVGOAL,LVCHARMS,LVWAY,FXIC,ENCH,HAZ,HAZKEYS,TRAPS,BOSS,ITEMS,ITEMKEYS,SHOP,CHARMS,DECK,COINK,INK,ico,mi}=G;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`, clone=x=>JSON.parse(JSON.stringify(x));

// ---- saved levels: {cur: id, l: [{id, L}]}
const LKEY=G.PFX+'levels';let DB={cur:'',l:[]};
try{const d=JSON.parse(localStorage.getItem(LKEY));if(Array.isArray(d?.l))DB={cur:d.cur,l:d.l.filter(x=>x?.id&&x.L).map(x=>({id:String(x.id).replace(/\W/g,''),L:G.fixLevel(x.L)}))}}catch(e){}
const saveDB=()=>{try{localStorage.setItem(LKEY,JSON.stringify(DB))}catch(e){G.toast('This level couldn’t be saved')}};
const addLevel=L=>{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);DB.l.unshift({id,L:G.fixLevel(L)});DB.cur=id;saveDB();return id};
const freeName=n=>{const has=new Set(DB.l.map(x=>x.L.name));if(!has.has(n))return n;for(let k=2;;k++)if(!has.has(`${n} ${k}`))return `${n} ${k}`};
const code=L=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(L)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function decode(t){ // a link, the code out of one, or plain JSON
  t=String(t).trim();
  try{const j=t[0]==='{'?t:new TextDecoder().decode(Uint8Array.from(atob((t.match(/#l=([\w-]+)/)?.[1]||t).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
    const x=JSON.parse(j);return x&&typeof x==='object'&&Array.isArray(x.trays)?G.fixLevel(x):null}catch(e){return null}}

// ---- state: L = the level, brush = the piece in hand, pickd = the tray being edited, ci = the coin picked in it, amt / mod = how coins are added
let L, tab='board', brush=null, pickd=-1, ci=-1, amt=3, mod='', hist=[], hat=0, drop=-1, delId='';
const cur=()=>DB.l.find(x=>x.id===DB.cur);
function load(id){if(!DB.l.length)addLevel(G.newLevel());
  DB.cur=(DB.l.find(x=>x.id===id)||DB.l[0]).id;saveDB();L=clone(cur().L);hist=[JSON.stringify(L)];hat=0;brush=null;pickd=ci=-1;paint();draw()}
// every change goes through here: tidy it, remember it for Undo, save it, draw it
function commit(){L=G.fixLevel(L);const s=JSON.stringify(L);
  if(s!==hist[hat]){hist=hist.slice(Math.max(0,hat-199),hat+1);hist.push(s);hat=hist.length-1;cur().L=clone(L);saveDB()}
  if(pickd>=L.trays.length)pickd=-1;if(pickd>=0&&ci>=(L.trays[pickd].c||[]).length)ci=-1;
  paint();draw()}
function step(d){if(!hist[hat+d])return;hat+=d;L=JSON.parse(hist[hat]);if(pickd>=L.trays.length)pickd=-1;ci=-1;cur().L=clone(L);saveDB();paint();draw()}

// ---- the board: the game's own room (room.js) shows the level as designed. The canvas moves between the game's screen and this one
const cv=$('room'), R=G.ROOM;
function paint(){G.C=G.lvlCfg(L);G.applyCfg();G.setLook()} // the page takes the colours of the level's room
function setUp(l){G.C=G.lvlCfg(l);G.applyCfg();G.lvlStart(true)}
function drawBoard(){setUp(L);G.showRoom({},'in',{pick:pickd,drop})}
const pics={};
function thumb(l){const k=JSON.stringify([l.trays,l.cols,l.rows,l.cap,l.look]);if(pics[k])return pics[k];
  G.C=G.lvlCfg(l);G.applyCfg();G.lvlStart(true);const u=R.snap(G.viewOf(l),72,72);return pics[k]=`<img src="${u}" alt="">`}

// ---- things worth knowing about this level (the first one shows under the board)
function issue(){
  const T=L.trays, on=T.filter(t=>!t.s), coins=T.flatMap(t=>t.s===2?[]:t.c||[]), g=L.goal, d=L.deal;
  if(!coins.length&&!(d.on&&(d.first||L.lim||!L.stop)))return 'There are no coins yet. Add some, or turn deals on.';
  if(g.t==='clear'&&!T.some(t=>!t.s&&(t.h?.k||t.i)))return 'Nothing here can be broken, so the goal is met at once. Add ice, or a trap that breaks.';
  if(g.t==='empty'&&!(d.on&&d.first)&&on.filter(t=>!t.c&&t.h?.t!=='disp').length>=g.n)return 'The goal is met at once: enough blocks start empty.';
  if(g.t==='empty'&&g.n>=T.filter(t=>t.s!==2).length)return 'The goal needs more empty blocks than you can clear.';
  if(g.t==='make'&&!d.on&&!T.some(t=>['forge','echo','spring'].includes(t.e)||['disp','mirror'].includes(t.h?.t))&&!coins.some(x=>G.K(x))&&!L.charms.length&&!Object.keys(L.items).length){
    const c={};for(const x of coins)c[G.V(x)]=(c[G.V(x)]||0)+1;let made=0;
    for(let v=1;v<g.v;v++){const q=2*Math.floor((c[v]||0)/L.cap);c[v+1]=(c[v+1]||0)+q;if(v+1===g.v)made=q}
    if(made<g.n)return `There aren’t enough coins on the board to make ${g.n===1?'a '+g.v:g.n+' '+g.v+'s'}.`}
  if(lockLoop()>=0)return `Block ${lockLoop()+1} can never open: its lock depends on itself.`;
  const {w}=L.mv, lo=Math.min(L.cols,L.rows);
  if(w===2&&lo<2)return 'Diagonal moves need a room at least 2 by 2.';
  if(w===3&&(lo<2||Math.max(L.cols,L.rows)<3))return 'L-shaped moves need a room of at least 3 by 2.';
  const m=T.findIndex((t,i)=>t.s!==2&&t.h?.t==='mirror'&&(G.opp(i)<0||L.trays[G.opp(i)].s===2));
  if(m>=0)return `The Mirror on block ${m+1} has no block opposite, so it does nothing.`;
  return ''}

// ---- controls. num / seg / tog write straight to a path in the level ("deal.hi", "trays.4.i"); one click handler does them all
const get=p=>p.split('.').reduce((o,k)=>o?.[k],L);
function set(p,v){const k=p.split('.'), last=k.pop();let o=L;for(const q of k)o=o[q]??={};if(v===undefined)delete o[last];else o[last]=v}
const bare=t=>String(t).replace(/<[^>]*>/g,''); // a label can start with an icon
const num=(p,label,lo,hi,{by=1,say=v=>v,d=0,note=''}={})=>{const v=get(p)??d;
  return `<div class="tr"><span>${label}${note?`<small>${note}</small>`:''}</span><div class="st"><button data-num="${p}" data-lo="${lo}" data-hi="${hi}" data-by="${-by}" data-d="${d}" aria-label="${bare(label)}: less"${v<=lo?' disabled':''}>−</button><b>${say(v)}</b><button data-num="${p}" data-lo="${lo}" data-hi="${hi}" data-by="${by}" data-d="${d}" aria-label="${bare(label)}: more"${v>=hi?' disabled':''}>+</button></div></div>`};
const seg=(p,label,opts,d,note='')=>{const v=get(p)??d;
  return `<div class="tr sgr"><span>${label}${note?`<small>${note}</small>`:''}</span><div class="sg" role="group" aria-label="${label}">${opts.map(([x,t])=>`<button data-set="${p}" data-v='${JSON.stringify(x)}' class="${x===v?'on':''}" aria-pressed="${x===v}">${t}</button>`).join('')}</div></div>`};
const onoff=(p,label,d=0,note='')=>seg(p,label,[[0,'Off'],[1,'On']],d,note);
const coinPic=x=>`<img class="cn" alt="" src="${R.coinPic(x)}">`;
const head=t=>`<h3>${t}</h3>`;
const tile=(b,pic,label)=>`<button class="bpc${brush&&brush.k===b.k&&brush.v===b.v?' on':''}" data-b='${JSON.stringify(b)}' aria-pressed="${!!(brush&&brush.k===b.k&&brush.v===b.v)}">${pic}<span>${label}</span></button>`;
const pal=(t,two)=>`<div class="pal${two?' two':''}">${t.join('')}</div>`;
// a spot on the floor, for the pieces that aren't a tray you can photograph
const spot=(inner,dash)=>`<svg viewBox="0 0 56 44" aria-hidden="true"><path d="M28 2 54 22 28 42 2 22Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"${dash?' stroke-dasharray="4 5" opacity=".6"':''}/>${inner}</svg>`;
const WIPE=mi('<path d="M8 20h11M5 14l8.500-8.500a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 20H8l-3-3a2 2 0 0 1 0-3z"/>');
const name=k=>G.hzNameOf(ENCH[k][0]), hname=k=>G.nameCase(HAZ[k][0]);

const PANEL={
  board:()=>pal([tile({k:'s',v:0},spot('<ellipse cx="28" cy="22" rx="15" ry="11" fill="none" stroke="currentColor" stroke-width="2"/>'),'Open block'),tile({k:'s',v:1},spot(`<svg x="17" y="8" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200"><path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4.500" y="11" width="15" height="10" rx="2.500" fill="#fad830" stroke="${INK}"/></svg>`),'Locked'),
      tile({k:'s',v:2},spot('',1),'No block'),...Object.keys(ENCH).map(k=>tile({k:'e',v:k},G.enchTile(k),name(k))),tile({k:'x',v:'all'},WIPE,'Clear block')])
    +num('cols','Room width',1,G.LVMAX,{note:'Big rooms are easier to play on a big screen'})+num('rows','Room depth',1,G.LVROWS)+num('cap','Coins to merge',4,14),
  haz:()=>pal([tile({k:'i'},G.roomTile('ice'),'Ice'),tile({k:'f'},ico('fire'),'On fire'),...HAZKEYS.flatMap(k=>k==='spikes'?['A','B'].map(x=>tile({k:'h',v:k+x},x==='B'&&G.roomTile?G.roomTile(k+x):G.curseTile(k),'Spikes '+x)):[tile({k:'h',v:k},G.curseTile(k),hname(k))]),tile({k:'x',v:'haz'},WIPE,'Take off')],1)
    +head('Hidden traps')+pal(Object.keys(TRAPS).map(k=>tile({k:'h',v:k},G.curseTile(k),hname(k))),1)+'<p class="note">A block with a hidden trap looks like any other until it goes off, once. Leak and Magpie go on until merges break them. The only clue is on the back: turn the room to see it.</p>'
    +onoff('mix','Hide the traps somewhere new each game')
    +num('brk','Merges that break new ice and traps',1,9,{d:3,note:'Tap a block to change it for that block, or to make its trap stay'}),
  coins:()=>{const hi=Math.max(12,L.goal.v,L.deal.hi+1), ex=x=>mod==='tie'?-x:mod==='hid'?G.hide(x):x;
    return pal([...Array.from({length:Math.min(40,hi+3)},(_,n)=>tile({k:'c',v:n+1},coinPic(ex(n+1)),n+1)),tile({k:'x',v:'coin'},WIPE,'Take off')],1)
      +`<div class="tr sgr"><span>Coins each time</span><div class="sg">${[1,3,5,9,99].map(n=>`<button data-amt="${n}" class="${amt===n?'on':''}">${n===99?'Fill':n}</button>`).join('')}</div></div>`
      +`<div class="tr sgr"><span>Kind</span><div class="sg">${[['','Plain'],['tie','Tied in threes'],['hid','Face-down']].map(([k,t])=>`<button data-mod="${k}" class="${mod===k?'on':''}">${t}</button>`).join('')}</div></div>`
      +head('Special coins')+pal(Object.keys(DECK).map(k=>tile({k:'sc',v:k},coinPic(DECK[k]),SHOP[k][1].replace(' coin',''))))
      +(brush?.k==='sc'?`<p class="note">${SHOP[brush.v][2].replace(/ Dealt once a level\.$/,'')}</p>`:'')+(brush?.k==='sc'&&!['wild','mimic'].includes(brush.v)?`<p class="note">It takes the number of the coin it lands on.</p>`:'')},
  dealer:()=>{const d=L.deal;return onoff('deal.on','Deals',1)
    +(d.on?num('deal.lo','Lowest number',1,90)+num('deal.hi','Highest number',1,99)+num('deal.pmin','Smallest pile',1,12)+num('deal.pmax','Biggest pile',1,12)+num('deal.share','Blocks dealt to',10,100,{by:10,say:v=>v+'%'})+num('deal.first','Deals before you start',0,5)
      +num('pace','Deals by itself',0,60,{by:2,say:v=>v?`Every ${v} s`:'No',note:L.pace?'The board thumps 3, 2, 1 before each one. You can still deal early':''})
      +(L.pace?num('pby','Faster after each deal',0,10,{say:v=>v?`${v} s sooner`:'No'})+(L.pby?num('pend','Never faster than',3,60,{say:v=>`Every ${v} s`}):''):'')
      +head('What the dealer does')+Object.keys(LVFX).map(fxRow).join('')
      +head('Fine tuning')+num('deal.sw','Mixed piles',0,100,{by:5,say:v=>v+'%',note:'Chance the number changes from one coin to the next'})+num('deal.skew','Big numbers',20,150,{by:5,say:v=>v+'%',note:'How often each number comes up next to the one below it'})
      +num('deal.mercy','Help when it’s crowded',0,300,{by:25,say:v=>v+'%',note:'Deals more of the numbers already on top'})+num('deal.bund','Tied coins',0,100,{by:10,say:v=>v+'%',note:'Piles that start with three coins tied together'})
      +onoff('deal.strand','Keep dealing leftovers',1,'Numbers below the lowest still come while some are on the board')
      +`<div class="tr sgr"><span>Coins<small>The same every time, or new each game</small></span><div class="sg"><button data-seed="0" class="${L.seed?'':'on'}">New each game</button><button data-seed="1" class="${L.seed?'on':''}">Same every time</button></div></div>`+(L.seed?`<div class="tr"><span>Deal set ${L.seed}</span><button class="lk" data-seed="1">Try another set</button></div>`:'')
    :'<p class="note">Deals are off: the level is only the coins you place, like a puzzle.</p>')},
  rules:()=>{const g=L.goal;return head('Goal')+seg('goal.t','To win',Object.entries(LVGOAL),'make')
    +(g.t==='make'?num('goal.v','Number to make',2,99)+num('goal.n','How many',1,99,{note:'A merge makes two'}):g.t==='merge'?num('goal.n','Merges',1,99):g.t==='empty'?num('goal.n','Empty blocks at once',1,47):'')
    +head('Limits')+(L.deal.on?num('lim','Deals',0,50,{say:v=>v||'No limit'})+(L.lim?seg('stop','After the last deal',[[0,'Piles get bigger'],[1,'No more deals']],0)+onoff('xd','Buy more deals with gold',0,'4 gold, then twice as much each time'):''):'')
    +num('moves','Moves',0,200,{say:v=>v||'No limit'})
    +num('time','Time',0,900,{by:15,say:v=>v?G.clock(v):'No limit',note:'The clock starts with the first tap'})+(L.time?num('tadd','Each merge gives back',0,30,{say:v=>v?v+' s':'Nothing'}):'')
    +head('Moving coins')+seg('mv.w','Directions',LVWAY.map((t,n)=>[n,t]),0,L.mv.w===3?'Two blocks one way, one to the side':'')
    +(L.mv.w===3?'':seg('mv.j','Crossing other piles',[[0,'Yes'],[1,'No']],0,L.mv.j?'Coins need empty blocks all the way':'')+num('mv.d','How far',0,7,{say:v=>!v?'Anywhere':v===1?'The next block':v+' blocks'}))
    +seg('mv.o','Odd, Even and Low blocks',[[1,'Keep others out'],[0,'Any coin can wait']],0)
    +num('mv.n','Most coins in one move',0,L.cap,{say:v=>v||'No limit'})
    +head('Gold')+num('cash','Gold at the start',0,999,{by:5})
    +head('Items to start with')+ITEMKEYS.map(k=>num('items.'+k,`${ico(k)}${ITEMS[k][0]}`,0,9,{note:SHOP[k][2]})).join('')
    +head('Charms')+LVCHARMS.map(k=>`<div class="tr"><span>${ico(k==='frost'?'bell':k)}${CHARMS[k][0]}<small>${CHARMS[k][1]}</small></span><div class="sg"><button data-ch2="${k}" class="${L.charms.includes(k)?'on':''}" aria-pressed="${L.charms.includes(k)}">${L.charms.includes(k)?'On':'Off'}</button></div></div>`).join('')
    +(L.deal.on?head('Special coins the dealer has')+'<p class="note">One comes with each deal until they run out.</p>'+Object.keys(DECK).map(k=>num('bag.'+k,`${ico(k)}${SHOP[k][1]}`,0,20)).join(''):'')},
  look:()=>`<div class="rms">${G.ROOMN.map((n,k)=>`<button data-room="${k}" class="${k===L.look.room?'on':''}" aria-pressed="${k===L.look.room}">${roomPic(k)}<span>${n}</span></button>`).join('')}</div><p class="note">Swipe the room to turn it.</p>`};
const roomPic=k=>thumb({...G.newLevel(3,3),look:{room:k}});
function fxRow(k){const [n,say,max,,by]=LVFX[k], f=L.fx[k];
  return `<div class="fx1${f?' on':''}"><button class="fxt" data-fx="${k}" aria-pressed="${!!f}">${ico(FXIC[k])}<span><b>${n}</b><small>${say(f?.n||LVFX[k][3])}${f?`, ${f.e===1?'every deal':`every ${f.e} deals`}`:''}</small></span><i>${f?'On':'Off'}</i></button>`
    +(f?num(`fx.${k}.n`,k==='dark'?'Share of piles':'How many',by,max,{by,say:v=>k==='dark'?v+'%':v})+num(`fx.${k}.e`,'Every',1,10,{say:v=>v===1?'deal':v+' deals'}):'')+'</div>'}

// the tray being edited: every detail of it
// ---- locks: they sit on the tray they close and point at other trays. link = waiting for a tap on the board to say which one
let link=null;
const LOCKS={'':'None',scale:'Scales',plate:'Plate',num:'Numbers'};
const lockNote={scale:'Of the two linked blocks, the one with more coins is shut.',plate:'This block is shut until its plate holds enough coins, and shuts again when it doesn’t.',num:'This block opens for good once all the numbers lie on top of their blocks at the same time.'};
const linkable=(i,skip=[])=>L.trays.findIndex((t,j)=>j!==i&&!t.s&&!skip.includes(j)&&!t.l);
function newLock(i,k){const j=linkable(i);if(j<0)return null;
  if(k!=='num')return k==='plate'?{k,p:j,n:Math.min(L.cap,7)}:{k,p:j};
  const j2=linkable(i,[j]), q=[[j,L.deal.hi]];if(j2>=0)q.push([j2,Math.max(1,L.deal.hi-2)]);return {k,q}}
function lockPanel(i){const l=L.trays[i].l, p=`trays.${i}.l`, pickb=(s,j)=>`<div class="tr"><span>${s}</span><button class="lk${link===s?' red':''}" data-link="${s}">${link===s?'Tap a block above':'Block '+(j+1)}</button></div>`;
  let h=head('Lock')+`<div class="tr sgr"><span>What shuts it</span><div class="sg" role="group" aria-label="Lock">${Object.entries(LOCKS).map(([k,t])=>`<button data-lock="${k}" class="${k===(l?.k||'')?'on':''}" aria-pressed="${k===(l?.k||'')}">${t}</button>`).join('')}</div></div>`;
  if(!l)return h;h+=`<p class="note">${lockNote[l.k]}</p>`;
  if(l.k==='scale')return h+pickb('Other side',l.p);
  if(l.k==='plate')return h+pickb('Plate',l.p)+num(p+'.n','Coins it needs',1,L.cap);
  l.q.forEach(([j,v],n)=>{h+=pickb('Number '+(n+1),j)+num(`${p}.q.${n}.1`,'has to be',1,99)});
  return h+`<div class="acts"><button class="lk" data-act="lqadd"${l.q.length<3?'':' disabled'}>Add a number</button><button class="lk" data-act="lqcut"${l.q.length>1?'':' disabled'}>Remove one</button></div>`}
function setLink(j){const l=L.trays[pickd].l, s=link;link=null; // the tray tapped on the board becomes the lock's other end
  if(j===pickd||!l||L.trays[j].s===2||l.q?.some((e,n)=>e[0]===j&&'Number '+(n+1)!==s)){G.toast('Pick a different block');return draw()}
  if(l.q)l.q[+s.slice(7)-1][0]=j;else l.p=j;commit()}
// trays have moved: f(old place) = the new one, or -1
function relink(f){for(const t of L.trays){const l=t.l;if(!l)continue;if(l.q)l.q=l.q.map(([j,v])=>[f(j),v]);else l.p=f(l.p)}}
const lockLoop=()=>{const to=i=>{const l=L.trays[i].l;return !l||l.k==='scale'?[]:l.q?l.q.map(e=>e[0]):[l.p]}, go=(i,at,n)=>n<L.trays.length&&to(i).some(j=>j===at||go(j,at,n+1));return L.trays.findIndex((t,i)=>go(i,i,0))};

function trayPanel(){
  const i=pickd, t=L.trays[i], p=`trays.${i}`, c=t.c||[], chips=(k,l,v)=>`<div class="ics">${l.map(([x,pic,n])=>`<button data-set="${p}.${k}" data-v='${JSON.stringify(x)}' class="${x===v?'on':''}" title="${n}" aria-label="${n}" aria-pressed="${x===v}">${pic}</button>`).join('')}</div>`;
  let h=`<div class="tph"><b>Block ${i+1}</b><small></small><button class="lk" data-act="done">Done</button></div>`+seg(p+'.s','Block',[[0,'Open'],[1,'Locked'],[2,'None']],0);
  if(t.s===2)return h;
  if(t.s===1)h+=num(p+'.o','Opens after',0,99,{say:v=>v?plural(v,'merge'):'Never',note:t.o?'':'Only a Key coin can open it'});
  h+=head('Bonus')+chips('e',[['','–','Plain'],...Object.keys(ENCH).map(k=>[k,ico(k),name(k)])],t.e||'')+(t.e?`<p class="note"><b>${name(t.e)}.</b> ${ENCH[t.e][2]}</p>`:'')
    +head('Trap')+`<div class="ics">${[['','–','None'],...[...HAZKEYS,...Object.keys(TRAPS)].map(k=>[k,ico(k),hname(k)])].map(([x,pic,n])=>`<button data-haz="${x}" class="${x===(t.h?.t||'')?'on':''}" title="${n}" aria-label="${n}" aria-pressed="${x===(t.h?.t||'')}">${pic}</button>`).join('')}</div>`;
  if(t.h)h+=`<p class="note"><b>${hname(t.h.t)}.</b> ${t.h.t==='shrink'?'Holds fewer coins.':t.h.t==='narrow'&&L.cap>6?HAZ.narrow[1]:t.h.t==='narrow'?'Holds only 6 coins.':!L.mv.o&&G.WAITS[t.h.t]?G.WAITS[t.h.t]({v:t.h.v||3}):HAZ[t.h.t][1]}</p>`+seg(p+'.h.k','Breaks',[[0,'Never'],[t.h.k||L.brk,'After merges']],0)+(t.h.k?num(p+'.h.k','Merges to break it',1,9):'')
    +(t.h.t==='disp'?num(p+'.h.n','Coins on show',1,8,{d:G.STOCK})+num(p+'.h.m','Coins in it',0,99,{say:v=>v||'Endless',note:t.h.m?'With the ones you placed. After that it stays empty':''})+num(p+'.h.v','Number it hands out',0,99,{say:v=>v||'Any',note:t.h.v?'':'Picked the way the dealer does'}):'')
    +(t.h.t==='spikes'?seg(p+'.h.v','Group',[[1,'A: up first'],[0,'B: down first']],0):['lift','seesaw','cuffs'].includes(t.h.t)?seg(p+'.h.v',t.h.t==='seesaw'?'Other end':'Chained to',[[0,'One side'],[1,'Other side']],0):t.h.t==='low'?num(p+'.h.v','Biggest number that merges',1,99):t.h.t==='shrink'?num(p+'.h.v','Coins it can’t hold',1,L.cap-1):'');
  h+=lockPanel(i);
  h+=head('Ice and fire')+num(p+'.i','Ice',0,9,{say:v=>v?plural(v,'merge'):'None'})+(c.length?onoff(p+'.f','Top coins on fire',0,'They burn at the next deal'):'');
  h+=head(`Coins, bottom to top (${c.length} of ${L.cap})`)+`<div class="cs">${c.map((x,n)=>`<button data-ci="${n}" class="${n===ci?'on':''}" aria-label="Coin ${n+1}">${coinPic(x)}</button>`).join('')}${c.length<L.cap?'<button data-act="addc" class="add" aria-label="Add a coin">+</button>':''}</div>`;
  if(ci>=0&&c[ci]!=null){const x=c[ci];
    h+=(G.isW(x)?'':`<div class="tr"><span>Number</span><div class="st"><button data-cv="-1" aria-label="Less">−</button><b>${G.V(x)}</b><button data-cv="1" aria-label="More">+</button></div></div>`)+`<div class="acts"><button class="lk" data-act="cdn">Move down</button><button class="lk" data-act="cup">Move up</button><button class="lk" data-act="crm">Remove</button></div>`}
  return h+`<div class="acts"><button class="lk" data-act="cflip"${c.length>1?'':' disabled'}>Flip the pile</button><button class="lk" data-act="cclear"${c.length?'':' disabled'}>Remove all coins</button></div>`}

const TABS={board:'Blocks',haz:'Traps',coins:'Coins',dealer:'Dealer',rules:'Rules',look:'Look'};
let shown='';
function draw(){
  if(!editing())return;
  drawBoard();
  if(document.activeElement!==$('lbname'))$('lbname').value=L.name;
  $('lbu').disabled=!hist[hat-1];$('lbr').disabled=!hist[hat+1];
  const w=issue(), fx=L.deal.on?Object.keys(L.fx).map(k=>LVFX[k][0]):[];
  $('lbn').className=w&&!brush?'warn':'';
  $('lbn').textContent=brush?`${says(brush)} Tap blocks to place it. Tap the piece again to let go.`:w||(pickd>=0?'Drag the yellow block onto another to swap them.':fx.length?`The dealer brings: ${fx.join(', ')}.`:'Drag a piece into the room. Tap a block to change it.');
  $('lbt').innerHTML=Object.entries(TABS).map(([k,t])=>`<button data-tab="${k}" class="${k===tab&&pickd<0?'on':''}">${t}</button>`).join('');
  const c=$('lbc'), key=pickd>=0?'t'+pickd:tab, keep=key===shown?[c.scrollTop,...[...c.querySelectorAll('.pal,.ics')].map(e=>e.scrollLeft)]:null; // the same panel again: stay where you were
  const f=document.activeElement?.closest?.('#lbc button'), fi=f&&key===shown?[...c.querySelectorAll('button')].indexOf(f):-1;
  c.innerHTML=pickd>=0?trayPanel():PANEL[tab]();shown=key;if(tab==='look'&&pickd<0){paint();setUp(L)}
  if(keep){c.scrollTop=keep[0];c.querySelectorAll('.pal,.ics').forEach((e,n)=>{e.scrollLeft=keep[n+1]||0})}else c.scrollTop=0;
  if(fi>=0)c.querySelectorAll('button')[fi]?.focus({preventScroll:true})}
const SPK={spikesA:'Up first, then by turns with B.',spikesB:'Down first, then by turns with A.'}; // two groups of spikes: one is up while the other is down
const says=b=>b.k==='e'?`${name(b.v)}: ${ENCH[b.v][2]}`:b.k==='h'&&SPK[b.v]?`Spikes ${b.v.slice(-1)}: ${SPK[b.v]}`:b.k==='h'?`${hname(b.v)}: ${b.v==='shrink'?'Holds fewer coins.':HAZ[b.v][1]}`:b.k==='c'?`${amt===99?'Fill with':plural(amt,'coin')+' of'} ${b.v}.`:({i:'Ice: the block can’t be used until it thaws.',f:'Fire: the top coins burn at the next deal.',sc:'A special coin.',s:['An open block.','A locked block: it opens after some merges.','No block here at all.'][b.v],x:'Take things off.'})[b.k];

// ---- putting a piece on a tray. toggle = a tap (the same piece twice takes it off); a drag always puts it on
function apply(i,b,toggle){
  const t=L.trays[i];if(!t)return;
  if(b.k==='x'){if(b.v==='all')L.trays[i]=t.s===2?{s:2}:{};else if(b.v==='haz'){delete t.h;delete t.i;delete t.f}else if(toggle)t.c?.pop();else delete t.c;return}
  if(b.k==='s'){if(b.v===2)L.trays[i]=toggle&&t.s===2?{}:{s:2};else if(b.v===1&&!(toggle&&t.s===1)){t.s=1;t.o??=3}else{delete t.s;delete t.o}return}
  if(t.s===2)delete t.s; // anything put on an empty place brings a tray with it
  if(b.k==='e'){if(toggle&&t.e===b.v)delete t.e;else t.e=b.v}
  else if(b.k==='h'){const n=newHaz(b.v);if(toggle&&t.h?.t===n.t&&(!SPK[b.v]||t.h.v===n.v))delete t.h;else t.h=n}
  else if(b.k==='i'){if(toggle&&t.i)delete t.i;else t.i=L.brk}
  else if(b.k==='f'){if(toggle&&t.f)delete t.f;else if(t.c?.length)t.f=1;else G.toast('Fire needs coins to burn')}
  else{const c=t.c||=[], room=L.cap-c.length;if(room<=0)return G.toast('That block is full');
    if(b.k==='sc'){const v=G.V(c.at(-1)||0)||L.deal.lo;c.push(b.v==='wild'?9000:b.v==='mimic'?7000:COINK[b.v]*1000+v)}
    else{let n=Math.min(room,amt);if(mod==='tie'){n=amt===99?room-room%3:Math.max(3,Math.ceil(amt/3)*3);if(n>room)n=room-room%3;if(!n)return G.toast('Tied coins need 3 spaces')}
      while(n--)c.push(mod==='tie'?-b.v:mod==='hid'?G.hide(b.v):b.v)}}}
const newHaz=t=>t.startsWith('spikes')?{t:'spikes',k:L.brk,v:t==='spikesB'?0:1}:({t,k:L.brk,...(t==='low'?{v:Math.max(2,Math.floor((L.deal.lo+L.deal.hi)/2))}:t==='shrink'?{v:2}:{})});
// more or fewer columns and rows: every tray keeps its row and column. New places are open trays
function resize(k,v){const o=L, T=L.trays, c0=L.cols;L={...o,[k]:v};
  L.trays=Array.from({length:L.cols*L.rows},(_,i)=>{const r=Math.floor(i/L.cols), c=i%L.cols;return c<c0&&r<o.rows?T[r*c0+c]:{}});
  relink(j=>{const c=j%c0, r=Math.floor(j/c0);return c<L.cols&&r<L.rows?r*L.cols+c:-1});pickd=ci=-1}

// ---- pointer work: drag pieces from the panel, paint with the piece in hand, drag a tray onto another to swap
const trayAt=(x,y)=>R.hit(x,y);
let drag=null, ghost=null, noClick=0;
const setDrop=i=>{if(i!==drop){drop=i;drawBoard()}};
function lift(html,x,y){ghost=document.createElement('div');ghost.className='lbgh';ghost.innerHTML=html;document.body.append(ghost);moveGhost(x,y)}
const moveGhost=(x,y)=>{ghost.style.transform=`translate(${x}px,${y}px) translate(-50%,-75%)`};
function endDrag(){drag=null;ghost?.remove();ghost=null;if(drop>=0){drop=-1;drawBoard()}}
function down(e){
  if(!editing()||e.button>0||drag)return;
  const p=e.target.closest('.bpc'), onB=!p&&e.target.closest('#lbs');if(!p&&!onB)return;
  if(p){drag={k:'piece',b:JSON.parse(p.dataset.b),pic:p.querySelector('svg,img').outerHTML};}
  else{const i=trayAt(e.clientX,e.clientY); // with a piece in hand you paint, from the yellow tray you drag it; anything else turns the room or taps a tray (room.js)
    if(i<0||e.target.closest('button')||!brush&&i!==pickd)return;
    e.preventDefault();e.stopPropagation();try{$('lbs').setPointerCapture(e.pointerId)}catch(x){}
    if(brush){drag={k:'paint',last:i};apply(i,brush,true);commit()}
    else drag={k:'tray',i,ok:L.trays[i].s!==2}}
  Object.assign(drag,{id:e.pointerId,x:e.clientX,y:e.clientY,go:false})}
const ghostOf=t=>t.e?G.enchTile(t.e):t.h?G.curseTile(t.h.t):t.c?.length?coinPic(t.c.at(-1)):spot('');
function moved(e){
  if(!drag||e.pointerId!==drag.id)return;
  const i=trayAt(e.clientX,e.clientY);
  if(drag.k==='paint'){if(i>=0&&i!==drag.last){drag.last=i;apply(i,brush,false);commit()}return}
  if(!drag.go){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
    if(drag.k==='tray'&&!drag.ok)return;
    drag.go=true;brush=null;
    lift(drag.k==='piece'?drag.pic:ghostOf(L.trays[drag.i]),e.clientX,e.clientY)}
  moveGhost(e.clientX,e.clientY);setDrop(drag.k==='tray'&&i===drag.i?-1:i)}
function up(e){
  if(!drag||e.pointerId!==drag.id)return;const d=drag, i=trayAt(e.clientX,e.clientY);endDrag();
  if(d.go){noClick=Date.now();if(i>=0&&d.k==='piece'){apply(i,d.b,false);commit()}
    else if(i>=0&&i!==d.i){[L.trays[i],L.trays[d.i]]=[L.trays[d.i],L.trays[i]];relink(j=>j===i?d.i:j===d.i?i:j);if(pickd===d.i)pickd=i;commit()}else draw()}
  else if(d.k==='tray')pickTray(d.i)}
function pickTray(i){if(link&&pickd>=0)return setLink(i);link=null;if(brush){apply(i,brush,true);return commit()}pickd=pickd===i?-1:i;ci=-1;draw()}
addEventListener('pointerdown',down,true); // before the room gets it
const onRoom=i=>{if(i>=0)pickTray(i);else if(pickd>=0){pickd=ci=-1;draw()}};
addEventListener('pointermove',moved);addEventListener('pointerup',up);
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){endDrag();draw()}});

// ---- clicks in the panel
function click(e){
  if(Date.now()-noClick<120)return;
  const b=e.target.closest('button');if(!b)return;const d=b.dataset, t=L.trays[pickd];
  if(d.b){const x=JSON.parse(d.b);brush=brush&&brush.k===x.k&&brush.v===x.v?null:x;return draw()}
  if(d.lock!=null){link=null;const l=d.lock&&newLock(pickd,d.lock);if(d.lock&&!l)return G.toast('It needs another open block');if(l)t.l=l;else delete t.l;return commit()}
  if(d.link){link=link===d.link?null:d.link;return draw()}
  link=null;
  if(d.tab){tab=d.tab;pickd=ci=-1;brush=null;return draw()}
  if(d.num){const v=Math.min(+d.hi,Math.max(+d.lo,(get(d.num)??+d.d)+ +d.by));
    if(d.num==='cols'||d.num==='rows')resize(d.num,v);else set(d.num,v);
    if(d.num==='deal.lo')L.deal.hi=Math.max(L.deal.hi,v);if(d.num==='deal.hi')L.deal.lo=Math.min(L.deal.lo,v);
    if(d.num==='deal.pmin')L.deal.pmax=Math.max(L.deal.pmax,v);if(d.num==='deal.pmax')L.deal.pmin=Math.min(L.deal.pmin,v);return commit()}
  if(d.set){const v=JSON.parse(d.v);if(d.set.endsWith('.s')&&v===1)t.o??=3;if(d.set==='goal.t'&&v==='empty')L.goal.n=Math.min(2,L.goal.n);set(d.set,v);return commit()}
  if(d.haz!=null){if(d.haz)t.h=newHaz(d.haz);else delete t.h;return commit()}
  if(d.fx){if(L.fx[d.fx])delete L.fx[d.fx];else L.fx[d.fx]={n:LVFX[d.fx][3],e:LVFX[d.fx][5]};return commit()}
  if(d.seed){L.seed=+d.seed?1+Math.floor(Math.random()*9999):0;return commit()}
  if(d.ch2){L.charms=L.charms.includes(d.ch2)?L.charms.filter(k=>k!==d.ch2):[...L.charms,d.ch2];return commit()}
  if(d.room){L.look.room=+d.room;return commit()}
  if(d.amt){amt=+d.amt;return draw()}
  if(d.mod!=null){mod=d.mod;return draw()}
  if(d.ci){ci=ci===+d.ci?-1:+d.ci;return draw()}
  if(d.cv){const x=t.c[ci], v=Math.min(99,Math.max(1,G.V(x)+ +d.cv)), dv=v-G.V(x);
    if(x<0){let a=ci,z=ci;while(a>0&&t.c[a-1]===x)a--;while(z<t.c.length-1&&t.c[z+1]===x)z++;const s=a+3*Math.floor((ci-a)/3);for(let q=s;q<s+3;q++)t.c[q]-=dv} // tied coins change together
    else t.c[ci]+=dv;return commit()}
  switch(d.act){
    case 'done':pickd=ci=-1;return draw();
    case 'addc':{const c=t.c||=[], x=c.at(-1);c.push(x&&!G.isW(x)?G.V(x):L.deal.lo);ci=c.length-1;return commit()}
    case 'crm':t.c.splice(ci,1);ci=Math.min(ci,t.c.length-1);return commit();
    case 'cup':case 'cdn':{const q=ci+(d.act==='cup'?1:-1);if(t.c[q]==null)return;[t.c[ci],t.c[q]]=[t.c[q],t.c[ci]];ci=q;return commit()}
    case 'lqadd':{const j=linkable(pickd,t.l.q.map(e=>e[0]));if(j<0)return G.toast('It needs another open block');t.l.q.push([j,L.deal.lo]);return commit()}
    case 'lqcut':t.l.q.pop();return commit();
    case 'cflip':t.c.reverse();ci=-1;return commit();
    case 'cclear':delete t.c;ci=-1;return commit()}}

// ---- playing: the game's own screen, with Edit and Restart in its header
const editing=()=>document.body.classList.contains('lbe');
function play(){document.activeElement?.blur();brush=null;pickd=ci=-1;document.body.classList.remove('lbe');document.querySelector('main').inert=false;$('lb').inert=true;$('board').after(cv);G.tapRoom=null;
  G.idle();paint();G.C=G.lvlCfg(clone(L));G.newGame()}
function edit(){G.idle();for(const k of ['over','news','book'])$(k).classList.remove('on');enter();$('lb').inert=false;paint();draw()}
function enter(){document.body.classList.add('lbe');document.querySelector('main').inert=true;$('lbs').prepend(cv);G.tapRoom=onRoom}

// ---- the list of levels
// TIMED ─ levels to copy where the dealer deals by itself, easiest first. tools/sim/timed.js reads this block and plays them at a person's speed
const TIMED=[
  {name:'First bell',cols:3,rows:2,cap:8,pace:10,goal:{t:'make',v:3,n:4},deal:{lo:1,hi:2,pmin:2,pmax:3,share:50,sw:20,first:2}},
  {name:'Hot potato',cols:3,rows:2,cap:8,pace:8,goal:{t:'make',v:4,n:4},deal:{lo:1,hi:3,pmin:2,pmax:4,share:50,sw:20,first:2},fx:{fire:{n:1,e:1}}},
  {name:'Dodge',cols:3,rows:2,cap:8,pace:6,goal:{t:'merge',n:8},deal:{lo:1,hi:3,pmin:4,pmax:5,share:30,sw:30,first:2}},
  {name:'Rising tide',cols:3,rows:3,cap:8,pace:12,goal:{t:'merge',n:14},deal:{lo:1,hi:3,pmin:2,pmax:3,share:60,sw:30,first:1},fx:{grow:{n:1,e:3}}},
  {name:'Clean sweep',cols:3,rows:2,cap:8,pace:16,goal:{t:'empty',n:3},deal:{lo:1,hi:2,pmin:2,pmax:3,share:100,sw:20,first:2}},
  {name:'Borrowed time',cols:3,rows:3,cap:8,pace:10,time:45,tadd:6,goal:{t:'merge',n:10},deal:{lo:1,hi:3,pmin:2,pmax:4,share:60,sw:20,first:2}},
  // the Clock Tower (Dec 31 2026, Matt: a boss that deals by itself, slowly at first, then faster and faster). One board, three ways: Drawers on the corners (coins come up
  // from below), a Maw at the front that never fills up, or both. No deal limit: you lose when the board jams
  ...[['Clock Tower: Drawers','under','under'],['Clock Tower: Maw','','maw'],['Clock Tower: both','under','maw']].map(([name,a,b])=>({name,cols:3,rows:3,pace:16,pby:1,pend:5,mv:{o:1},goal:{t:'make',v:5,n:4},
    deal:{lo:1,hi:4,pmin:2,pmax:3,share:40,sw:20,first:2},trays:[{e:a},{},{e:a},{},{},{},{e:a},{},{e:b}]}))];
// END TIMED
// TRIES ─ levels that test an idea (notes/research.md). tools/sim/gap.js plays them: --configs "@Twelve trays"
const TRIES=[
  // movement limits + room against coins (Dec 23 2026): two Column only, a Row only, an Even and an Odd that keep the wrong coins out, a Safe, a Dispenser.
  // The Dispenser isn't endless on purpose: with endless coins the deal limit means nothing
  {name:'Twelve blocks',cols:3,rows:4,lim:6,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:2},trays:[
    {h:{t:'lane'}},{},{h:{t:'disp',m:30}},
    {},{h:{t:'even'}},{},
    {h:{t:'wall'}},{},{h:{t:'odd'}},
    {e:'safe'},{},{h:{t:'lane'}}]},
  // the basic trays (Dec 24 2026): one of each, the rest plain
  {name:'Four new blocks',cols:3,rows:3,lim:10,stop:1,goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:2},trays:[
    {e:'fill'},{},{e:'keep'},
    {},{},{},
    {e:'under'},{},{e:'queue'}]},
  // locks (Dec 26 2026): one of each kind, a row each. Deals land on the plate too, so it needs 7 coins and the level opens with one deal, not two: otherwise it starts open
  {name:'Three locks',cols:3,rows:3,lim:10,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:1},trays:[
    {},{c:[6,6,6,6,6,6],l:{k:'num',q:[[0,5],[2,3]]}},{},
    {l:{k:'scale',p:4}},{},{},
    {},{c:[5,5,5,5,5,5],l:{k:'plate',p:6,n:7}},{}]},
  // the same board with one lock each, easiest first (the coins the other locks would hold lie there free)
  {name:'Plate only',cols:3,rows:3,lim:10,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:1},trays:[
    {},{c:[6,6,6,6,6,6]},{},
    {},{},{},
    {},{c:[5,5,5,5,5,5],l:{k:'plate',p:6,n:7}},{}]},
  {name:'Scales only',cols:3,rows:3,lim:10,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:1},trays:[
    {},{c:[6,6,6,6,6,6]},{},
    {l:{k:'scale',p:4}},{},{},
    {},{c:[5,5,5,5,5,5]},{}]},
  {name:'Number lock only',cols:3,rows:3,lim:10,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:1},trays:[
    {},{c:[6,6,6,6,6,6],l:{k:'num',q:[[0,5],[2,3]]}},{},
    {},{},{},
    {},{c:[5,5,5,5,5,5]},{}]},
  // traps (Dec 27 2026, notes/traps.md): they hide somewhere new every game (mix), so knowing the level doesn't help
  {name:'First traps',cols:3,rows:3,lim:6,stop:1,brk:4,mix:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:90,first:2},items:{axe:1,off:1},trays:[
    {h:{t:'tdown',k:4}},{h:{t:'tdown',k:4}},{h:{t:'talarm',k:4}},
    {h:{t:'tflip',k:4}},{},{},
    {},{},{}]},
  {name:'Merge traps',cols:3,rows:3,lim:6,stop:1,brk:4,mix:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:90,first:2},trays:[
    {h:{t:'tshort',k:4}},{h:{t:'tshort',k:4}},{h:{t:'tscat',k:4}},
    {h:{t:'tpenny',k:4}},{h:{t:'tdown',k:4}},{},
    {},{},{}]},
  {name:'Moving traps',cols:3,rows:3,lim:6,stop:1,brk:4,mix:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:90,first:2},trays:[
    {h:{t:'tflip',k:4}},{h:{t:'tflip',k:4}},{h:{t:'tglue',k:4}},
    {h:{t:'tglue',k:4}},{h:{t:'tdoor',k:4}},{},
    {},{},{}]},
  {name:'Deal traps',cols:3,rows:3,lim:6,stop:1,brk:4,mix:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:90,first:2},trays:[
    {h:{t:'tleak',k:4}},{h:{t:'tleak',k:4}},{h:{t:'tmag',k:4}},
    {},{},{},
    {},{},{}]},
  // spikes (Dec 27 2026): two groups, A up first and B down first; two trays are always shut, never the same two deals running
  {name:'Spikes A and B',cols:3,rows:3,lim:7,stop:1,brk:4,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:90,first:2},items:{off:1},trays:[
    {},{h:{t:'spikes',v:1,k:0}},{},
    {h:{t:'spikes',v:0,k:0}},{},{h:{t:'spikes',v:0,k:0}},
    {},{h:{t:'spikes',v:1,k:0}},{}]},
  // two pairs (Dec 28 2026): the end of the Seesaw with fewer coins is out of reach; cuffed trays only merge once both are full
  {name:'The Seesaw',cols:3,rows:3,lim:8,stop:1,brk:6,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:60,first:1},items:{off:1},trays:[
    {},{},{},
    {},{},{},
    {},{c:[4,4]},{c:[5,5,5,5],h:{t:'seesaw',v:1,k:0}}]},
  {name:'The Shackles',cols:3,rows:3,lim:8,stop:1,brk:6,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:60,first:1},items:{off:1},trays:[
    {},{},{},
    {},{},{},
    {},{c:[4,4,4,4,4,4]},{c:[5,5,5,5,5,5,5],h:{t:'cuffs',v:1,k:0}}]},
  // Ouroboros (Dec 29 2026): at every deal the matching coins on top go to the bottom. Three of them, already mixed, so the first deal shows it
  {name:'Ouroboros',cols:3,rows:3,lim:8,stop:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:60,first:0},trays:[
    {c:[1,1]},{e:'ring',c:[4,4,4,2,2]},{c:[3,3,3]},
    {},{},{e:'ring',c:[1,1,1,5,5]},
    {c:[4,4,4]},{e:'ring',c:[2,2,2,3,3,1]},{}]},
  // the Gate (Jan 1 2027): two full piles wait for it; one move, and all three go off
  {name:'The Gate',cols:3,rows:3,lim:8,stop:1,mv:{o:1},goal:{t:'make',v:6,n:4},deal:{lo:1,hi:5,pmin:2,pmax:5,share:60,first:0},trays:[
    {c:[5,5]},{c:[1,1,1]},{c:[2,2,4,4,4]},
    {},{c:[3,3,3,3,3,3,3,3,3,3]},{c:[1,1]},
    {c:[2,2,2,2,2,2,2,2,2,2]},{},{c:[4,4,4,4,4,4,4],h:{t:'gate',v:0,k:0}}]}];
// END TRIES
function bossLevel(k){ // a boss as a level: its layout as obstacles that stay, or what it does as a dealer effect
  const l=G.newLevel(3,3), eff={frost:{frost:[1,1]},fire:{fire:[1,1]},trick:{dark:[100,1]},toll:{toll:[1,1]},turnstile:{turn:[1,1]},jester:{jest:[4,1]}}[k];
  Object.assign(l,{name:BOSS[k][0],lim:BOSS[k][2][0],goal:{t:'make',v:5,n:4}});l.deal.hi=4;
  if(k==='clock')return Object.assign(JSON.parse(JSON.stringify(TIMED.at(-1))),{name:BOSS[k][0]});
  if(k==='miser'){l.deal.pmin=1;l.deal.pmax=2;l.deal.hi=5;l.goal.v=6}
  else if(eff)for(const f in eff)l.fx[f]={n:eff[f][0],e:eff[f][1]};
  else{G.C=G.lvlCfg(l);G.applyCfg();G.lvlStart(true);const m=BOSS[k][3]?.(0)||{};for(const i in m)l.trays[i].h={t:m[i],k:0,v:m[i]==='spikes'?+(i%8===0):3}}
  return l}
function drawList(){
  const box=$('lblist'), y=box.scrollTop;
  box.innerHTML=`<div class="acts"><button class="big deal" data-l="new">New level</button><button class="big ghost" data-l="share">Copy link</button></div>`
    +DB.l.map(({id,L:l})=>`<div class="lv${id===DB.cur?' on':''}"><button class="lvo" data-l="open" data-id="${id}">${thumb(l)}<span><b>${esc(l.name)}</b><small>${l.cols} × ${l.rows} · ${esc(goalOf(l))}</small></span></button><button class="lk sq" data-l="dup" data-id="${id}" aria-label="Copy ${esc(l.name)}">${mi('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.500a2.500 2.500 0 0 0-2.500-2.500h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>')}</button><button class="lk${delId===id?' red':' sq'}" data-l="del" data-id="${id}" aria-label="Delete ${esc(l.name)}">${delId===id?'Delete?':mi('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}</button></div>`).join('')
    +'<h3>Worth a try</h3><div class="bss">'+TRIES.map((l,n)=>`<button data-l="try" data-k="${n}">${ico('lane')}<span>${l.name}</span></button>`).join('')+'</div>'
    +'<h3>Beat the clock</h3><div class="bss">'+TIMED.map((l,n)=>`<button data-l="timed" data-k="${n}">${mi('<circle cx="12" cy="13.500" r="7.500" fill="#fad830"/><path d="M12 9.500v4l2.500 2M10 2.500h4M12 2.500V6"/>')}<span>${l.name}</span></button>`).join('')+'</div>'
    +'<h3>Start from a boss</h3><div class="bss">'+Object.keys(BOSS).map(k=>`<button data-l="boss" data-k="${k}">${ico(k)}<span>${BOSS[k][0].replace('The ','')}</span></button>`).join('')+'</div>'
    +'<h3>Open a link</h3><div class="pst"><input id="lbin" placeholder="Paste a level link" aria-label="Paste a level link" autocomplete="off"><button class="lk" data-l="paste">Open</button></div>'
    +'<div class="acts"><a class="lk" href="./">Back to the game</a></div>';paint();drawBoard();
  box.scrollTop=y}
const goalOf=l=>G.lvlGoal(l.goal);
const openList=()=>{delId='';drawList();$('lbl').classList.add('on')}, closeList=()=>{$('lbl').classList.remove('on');draw()};
async function share(){const url=location.href.replace(/[?#].*$/,'')+'?build#l='+code(L);
  try{await navigator.clipboard.writeText(url);G.toast('Link copied')}catch(e){const i=$('lbin');i.value=url;i.focus();i.select();G.toast('Copy the link from the box below')}}
function listClick(e){
  if(e.target.id==='lbl'||e.target.closest('#lblx'))return closeList();
  const b=e.target.closest('[data-l]');if(!b)return;const {l:a,id,k}=b.dataset, x=DB.l.find(x=>x.id===id);
  if(a!=='del')delId='';
  if(a==='new'){load(addLevel({...G.newLevel(),name:freeName('My level')}));closeList()}
  else if(a==='boss'){load(addLevel({...bossLevel(k),name:freeName(BOSS[k][0])}));closeList()}
  else if(a==='timed'||a==='try'){const l=(a==='try'?TRIES:TIMED)[k];load(addLevel({...clone(l),name:freeName(l.name)}));closeList()}
  else if(a==='open'){load(id);closeList()}
  else if(a==='dup'){const cp=clone(x.L);cp.name=freeName(cp.name);load(addLevel(cp));drawList()}
  else if(a==='del'){if(delId!==id){delId=id;return drawList()}delId='';DB.l=DB.l.filter(y=>y.id!==id);if(DB.cur===id||!DB.l.length)load();else saveDB();drawList()}
  else if(a==='share')share();
  else if(a==='paste'){const v=decode($('lbin').value);if(!v)return G.toast('That isn’t a level link');v.name=freeName(v.name);load(addLevel(v));closeList()}}
function fromHash(){
  const t=location.hash.match(/^#(try|timed)(\d+)$/), l=t&&(t[1]==='try'?TRIES:TIMED)[t[2]]; // ?build#try0 or #timed0 opens that level, a fresh copy unless you already have it
  if(l){history.replaceState(null,'',location.pathname+location.search);const had=DB.l.find(x=>x.L.name===l.name);if(had)DB.cur=had.id;else addLevel(clone(l));return true}
  if(!location.hash.startsWith('#l='))return false;const v=decode(location.hash);history.replaceState(null,'',location.pathname+location.search);
  if(!v){G.toast('That level link is broken');return false}
  const s=JSON.stringify(v), had=DB.l.find(x=>JSON.stringify(x.L)===s);if(had)DB.cur=had.id;else{v.name=freeName(v.name);addLevel(v)}return true}

// ---- the page
document.head.insertAdjacentHTML('beforeend',`<style>
#lb{position:fixed;inset:0;z-index:10;display:none;grid-template:auto minmax(0,1fr) auto min(43dvh,370px)/minmax(0,1fr);padding:calc(env(safe-area-inset-top) + 12px) 0 0}
body.lbe #lb{display:grid}body.lbe main{visibility:hidden}
.lbh{display:flex;gap:6px;align-items:center;padding:0 10px 6px}
.lbh input{flex:1;height:40px;border:1.5px solid transparent;border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:16px;font-weight:700;padding:0 4px;text-overflow:ellipsis;user-select:text;-webkit-user-select:text}
.lbh input:hover,.lbh input:focus{border-color:var(--faint);background:var(--card);outline:none}
.ib{width:38px;height:40px;display:grid;place-items:center;border-radius:8px;flex:none}.ib svg{width:22px;height:22px}.ib:disabled{opacity:.25;cursor:default}
.lbh .deal{height:40px;padding:0 16px;font-size:15px;box-shadow:0 3px 0 var(--line);flex:none}
#lbs{position:relative;margin:0;min-height:0;touch-action:none}#lbs #room{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer}#lbtl,#lbtr{position:absolute;bottom:2px;z-index:1}#lbtl{left:8px}#lbtr{right:8px}
#lbn{padding:6px 14px 8px;min-height:46px;display:grid;place-items:center;text-align:center;text-wrap:balance;font-size:14px;line-height:1.25;color:var(--mute);font-weight:600}#lbn.warn{color:var(--red)}
.lbp{display:flex;flex-direction:column;min-height:0;background:var(--card);border-top:1.5px solid var(--line)}
#lbt{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:none;padding:0 6px;border-bottom:1px solid var(--rule)}
#lbt button{flex:1 0 auto;height:44px;padding:0 6px;font-size:13.5px;font-weight:700;color:var(--mute);border-bottom:3px solid transparent}#lbt button.on{color:var(--ink);border-color:var(--sun)}
#lbc{flex:1;overflow-y:auto;min-height:0;padding:10px 14px calc(env(safe-area-inset-bottom) + 20px)}
#lbc h3,#lblist h3{margin:18px 0 6px;font-size:13px;font-weight:700;color:var(--mute)}#lbc h3:first-child{margin-top:4px}
#lbc .note{font-size:13px;color:var(--mute);margin:6px 0 10px;line-height:1.35}#lbc .note b{color:var(--ink)}
#lbc .tr{min-height:48px}#lbc .tr>span{line-height:1.25}#lbc .tr small,.fxt small,.lvo small,.tph small{display:block;font-size:12px;letter-spacing:0;text-transform:none;font-weight:500;margin-top:2px;line-height:1.3}
#lbc .tr>span .ico{width:22px;height:22px;vertical-align:-6px;margin-right:8px}#lbc .st button:disabled{opacity:.3;cursor:default}#lbc .st b{min-width:58px}
.pal{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 8px;padding:2px 14px 6px;scrollbar-width:none;touch-action:pan-x}
.pal.two{display:grid;grid-template-rows:auto auto;grid-auto-flow:column;grid-auto-columns:max-content}
.bpc{flex:none;min-width:70px;height:74px;border:1.5px solid transparent;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;padding:4px 2px 6px;cursor:grab;touch-action:pan-x}
.bpc .cn{width:44px;height:44px;pointer-events:none}.cs .cn{width:34px;height:34px}.bpc img{pointer-events:none;-webkit-user-drag:none}.lbgh img{width:72px;height:auto}.lvo img{width:54px;height:54px;border-radius:8px;flex:none}.bpc svg{width:56px;height:44px;flex:none;pointer-events:none;overflow:visible}.bpc>.ico{width:30px;height:44px;background:none!important;box-shadow:none!important}.bpc>.ico.curse{width:58px;height:46px}.bpc span{font-size:11.5px;font-weight:600;line-height:1.1;white-space:nowrap}
.bpc.on{background:var(--sun);color:var(--on);border-color:var(--line)}
.sg{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;flex:none;max-width:100%}.sg button{min-height:34px;padding:5px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--card);font-size:13px;font-weight:700}.sg button.on,.ics button.on{background:var(--sun);color:var(--on)}
.sgr{flex-wrap:wrap}
.fx1{border-top:1px solid var(--rule)}.fx1.on{padding-bottom:6px}.fx1 .tr{border:0;padding:2px 0 2px 40px;min-height:40px}.fxt{display:flex;width:100%;gap:12px;align-items:center;text-align:left;padding:10px 0;min-height:52px}.fxt .ico{width:28px;height:28px;flex:none}.fxt span{flex:1}.fxt b{font-size:15px}.fxt i,.sg button[data-ch2]{font-style:normal;font-size:13px;font-weight:700;min-width:46px;text-align:center;border:1.5px solid var(--line);border-radius:8px;padding:6px 8px}.fx1.on .fxt i{background:var(--sun);color:var(--on)}
.ics{display:flex;gap:6px;flex-wrap:wrap}.ics button{width:42px;height:42px;border:1.5px solid var(--line);border-radius:9px;display:grid;place-items:center;font-weight:700}.ics .ico{width:26px;height:26px}
.ics button.on .ico,.fxt .ico{box-shadow:none}
.cs{display:flex;flex-wrap:wrap;gap:4px}.cs button{width:40px;height:52px;border:1.5px solid transparent;border-radius:8px;display:grid;place-items:center}.cs button.on{border-color:var(--ink);background:var(--sun)}.cs svg{width:32px;height:44px}.cs .add{border:1.5px dashed var(--mute);font-size:20px;font-weight:700}
.tph{display:flex;align-items:baseline;gap:10px;margin-bottom:4px}.tph b{font-size:18px}.tph small{flex:1;margin:0}
.lk{min-height:36px;padding:6px 12px;border:1.5px solid var(--line);border-radius:8px;font-size:13px;font-weight:700;background:var(--card);color:var(--ink);text-decoration:none;display:inline-grid;place-items:center;flex:none}.lk:disabled{opacity:.35;cursor:default}.lk.red{background:var(--red);color:var(--card)}
.acts{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}.acts .big{flex:1;height:46px;font-size:14px;letter-spacing:0;text-transform:none;box-shadow:0 3px 0 var(--line)}
.rms{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.rms button{display:grid;justify-items:center;gap:4px;padding:8px 2px;font-size:12px;font-weight:600;border:1.5px solid var(--faint);border-radius:10px}.rms button.on{border-color:var(--sun);border-width:2.5px}.rms img{width:72px;height:72px;border-radius:8px}
.lbgh{position:fixed;left:0;top:0;z-index:50;pointer-events:none;filter:drop-shadow(0 6px 4px #0004)}.lbgh svg{width:84px;height:68px;overflow:visible}
#lblist .sq{padding:0;width:40px;height:40px;display:grid;place-items:center;flex:none}#lblist .sq svg{width:20px;height:20px}#lbl .card{max-width:420px;text-align:left;padding:16px 18px;max-height:calc(100dvh - 40px);display:flex;flex-direction:column}#lbl h2{font-size:22px;margin:0}#lblist{overflow-y:auto;margin:0 -18px -16px;padding:0 18px 18px}
.lv{display:flex;gap:6px;align-items:center;padding:8px 0;border-top:1px solid var(--rule)}.acts+.lv{border-top:0}.lvo{flex:1;display:flex;gap:12px;align-items:center;text-align:left}.lvo{padding-left:8px}.lvo b{display:block;overflow:hidden;text-overflow:ellipsis;font-size:15px}.lvo small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvo span{flex:1}.lvo b{white-space:nowrap}.lv.on{background:linear-gradient(var(--sun),var(--sun)) 0/3px 70% no-repeat}.lv .lk{padding:6px 9px}
.bss{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:6px}.bss button{display:grid;justify-items:center;gap:5px;padding:9px 2px;font-size:12px;font-weight:600;border:1.5px solid var(--faint);border-radius:9px}.bss .ico{width:28px;height:28px}
.pst{display:flex;gap:8px}.pst input{flex:1;height:40px;border:1.5px solid var(--line);border-radius:8px;background:var(--card2);color:var(--ink);font:inherit;padding:0 10px;user-select:text;-webkit-user-select:text}
main.cust .cr1 .lk{min-height:36px}
@media (min-width:900px){#lb{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) 420px}.lbh{grid-column:1/-1;padding:4px 20px 14px 20px}#lbs{grid-column:1}#lbn{grid-column:1;padding-bottom:20px}.lbp{grid-area:2/2/4/3;border:0;border-left:1.5px solid var(--line);border-top:1.5px solid var(--line);border-radius:14px 0 0 0}#lbt{padding:0 10px}
  #lbs{margin:0 0 10px}.pal,.pal.two{display:flex;flex-wrap:wrap;overflow:visible;margin:0 -6px 10px;padding:0}#lbc{padding:14px 20px 30px}main.cust{max-width:min(860px,100%)}main.cust>:not(.stage){width:100%;max-width:520px;margin-left:auto;margin-right:auto}}
@media (max-height:640px) and (max-width:899px){#lb{grid-template-rows:auto minmax(0,1fr) auto 250px}#lbn{min-height:40px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="lb"><div class="lbh"><button class="ib" id="lbm" aria-label="Your levels">${mi('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button><input id="lbname" maxlength="40" aria-label="Level name" autocomplete="off" spellcheck="false">
  <button class="ib" id="lbu" aria-label="Undo">${mi('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>')}</button><button class="ib" id="lbr" aria-label="Redo">${mi('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>')}</button><button class="big deal" id="lbgo">Play</button></div>
  <div id="lbs"><button class="ib" id="lbtl" aria-label="Turn the room left">${mi('<path d="M4 5v5h5M4.6 10a8 8 0 1 1-.6 4"/>')}</button><button class="ib" id="lbtr" aria-label="Turn the room right">${mi('<path d="M20 5v5h-5M19.4 10a8 8 0 1 0 .6 4"/>')}</button></div><div id="lbn" aria-live="polite"></div><div class="lbp"><div id="lbt"></div><div id="lbc"></div></div></div>
<div class="modal" id="lbl"><div class="card"><div class="th"><h2>Your levels</h2><button id="lblx" aria-label="Close">×</button></div><div id="lblist"></div></div></div>`);
document.title='Level builder';
$('cmenu').outerHTML='<button class="lk" id="lbrs">Restart</button><button class="lk" id="lbed">Edit</button>';
$('lbrs').onclick=()=>{G.idle();G.newGame()};$('lbed').onclick=edit;
$('lbgo').onclick=play;$('lbtl').onclick=()=>R.turn(1);$('lbtr').onclick=()=>R.turn(-1);$('lbu').onclick=()=>step(-1);$('lbr').onclick=()=>step(1);$('lbm').onclick=openList;$('lbl').onclick=listClick;
$('lbt').onclick=click;$('lbc').onclick=click;
$('lbname').onchange=e=>{L.name=e.target.value.trim()||'My level';commit()};$('lbname').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
addEventListener('keydown',e=>{
  if(!editing())return;const typing=e.target.matches?.('input'), m=e.metaKey||e.ctrlKey;
  if(e.key==='Escape'){if($('lbl').classList.contains('on'))return closeList();if(typing)return e.target.blur();if(drag)endDrag();brush=null;pickd=ci=-1;return draw()}
  if(typing||$('lbl').classList.contains('on'))return;
  if(m&&e.key.toLowerCase()==='z'){e.preventDefault();return step(e.shiftKey?1:-1)}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();return R.turn(e.key==='ArrowLeft'?1:-1)}
  if((e.key==='Backspace'||e.key==='Delete')&&pickd>=0){e.preventDefault();if(ci>=0){L.trays[pickd].c.splice(ci,1);ci=-1}else apply(pickd,{k:'x',v:'all'});commit()}});
addEventListener('hashchange',()=>{if(fromHash()){load(DB.cur);if(!editing())edit()}});
window.BUILDER={edit,play,get level(){return clone(L)}};
enter();
fromHash();load(DB.cur);
})();
