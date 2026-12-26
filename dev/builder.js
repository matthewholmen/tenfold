// Level builder (Dec 22 2026), dev only: the game's page opened with ?build. It edits a level (plain data, see "Custom levels" in
// the RULES block of index.html), draws it with the game's own art, and hands it to the game to play. window.GAME = the parts it uses.
(()=>{
const G=window.GAME, $=id=>document.getElementById(id), {LVFX,LVGOAL,LVCHARMS,LVWAY,FXIC,ENCH,HAZ,HAZKEYS,BOSS,ITEMS,ITEMKEYS,SHOP,CHARMS,DECK,COINK,INK,ico,mi}=G;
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

// ---- the look: a level's own background and tray colour. Text and cards follow the background
const look0=look, css=document.documentElement.style;
const lum=h=>{const n=parseInt(h.slice(1),16);return ((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
function paint(){
  const {bg,tray}=L.look, dk=bg&&lum(bg)<.5;look=bg?dk?'dark':'light':look0;G.setLook(); // look: the page's own light/dark setting, changed here only in memory
  for(const v of ['--paper','--card','--card2','--veil','--shade'])css.removeProperty(v);
  if(bg){css.setProperty('--paper',bg);css.setProperty('--veil',bg+'d9');css.setProperty('--shade',G.shade(bg,0,dk?.6:.18));css.setProperty('--card',G.shade(bg,1,dk?.09:.65));css.setProperty('--card2',G.shade(bg,1,dk?.14:.85));
    document.querySelector('meta[name=theme-color]').content=bg;G.PIT.splice(0,2,G.shade(bg,0,.12),G.shade(bg,0,.26))}
  if(tray)G.PALE.splice(0,3,tray,G.shade(tray,1,.55),G.shade(tray,0,.13))}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{paint();if(editing())draw()});

// ---- the board, drawn by the game from the level as designed
const LOCK='<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4.500" y="11" width="15" height="10" rx="2.500" fill="#fad830"/>';
function boardSVG(l,edit){
  G.C=G.lvlCfg(l);G.applyCfg();G.lvlStart(true);
  let g=l.trays.map((t,i)=>t.e==='echo'&&!t.s?G.ringsSVG(i):'').join('');const n=l.cols*l.rows, o=[0,0], wrap=(i,s)=>`<g transform="translate(${G.origin(i).map(v=>v.toFixed(1)).join(' ')}) scale(${G.SC.toFixed(4)})">${s}</g>`;
  const ring=(m,q)=>`<polygon points="${G.pts(o,G.rim(m,8))}" fill="none" stroke-linejoin="round" ${q}/>`, [cx,cy]=G.P(o,G.L/2,G.WD/2,0);
  for(let k=0;k<n;k++){const r=Math.floor(k/l.cols), i=r*l.cols+l.cols-1-k%l.cols, t=l.trays[i];
    if(t.s===2){if(edit)g+=`<g class="lane hole" data-i="${i}" role="button" tabindex="0" aria-label="Place ${i+1}: no tray">${wrap(i,ring(0,`stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 6" stroke-linecap="round" opacity=".35"`)+`<path d="M${cx-8} ${cy}h16M${cx} ${cy-8}v16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" opacity=".45"/>`)}</g>`;continue}
    const s=G.laneSVG(i,{},'in');
    if(t.s!==1){g+=s;continue}
    const [bx,by]=G.P(o,-2,G.WD+2,-G.TRAY/2), w=t.o?46:30; // locked: faded, with a lock and the merges it takes
    g+=`<g class="lkd">${s}</g><g pointer-events="none">${wrap(i,`<rect x="${(cx-w/2).toFixed(1)}" y="${(cy-15).toFixed(1)}" width="${w}" height="30" rx="15" fill="#fffaf2" stroke="${INK}" stroke-width="1.8"/><svg x="${(cx-w/2+6).toFixed(1)}" y="${(cy-9.5).toFixed(1)}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${LOCK}</svg>${t.o?`<text x="${(cx+11).toFixed(1)}" y="${(cy+.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="800" fill="${INK}">${t.o}</text>`:''}`)}</g>`}
  if(edit)for(const [i,c] of [[pickd,'var(--ink)'],[drop,'#1f8f5f']])if(i>=0&&i<n)g+=`<g pointer-events="none">${wrap(i,ring(-5,`stroke="${c}" stroke-width="4"`))}</g>`;
  return [g,l.cols*G.COLW,G.VBH]}
function drawBoard(){const [g,w,h]=boardSVG(L,1), b=$('lbb');b.setAttribute('viewBox',`0 0 ${w} ${h}`);b.style.width=`min(100cqw,100cqh*${w}/${h})`;b.innerHTML=g}
const thumb=l=>{const p=drop,[g,w,h]=boardSVG(l);drop=p;return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${g}</svg>`};

// ---- things worth knowing about this level (the first one shows under the board)
function issue(){
  const T=L.trays, on=T.filter(t=>!t.s), coins=T.flatMap(t=>t.s===2?[]:t.c||[]), g=L.goal, d=L.deal;
  if(!coins.length&&!(d.on&&(d.first||L.lim||!L.stop)))return 'There are no coins yet. Add some, or turn deals on.';
  if(g.t==='clear'&&!T.some(t=>!t.s&&(t.h?.k||t.i)))return 'Nothing here can be broken, so the goal is met at once. Add ice, or an obstacle that breaks.';
  if(g.t==='empty'&&!(d.on&&d.first)&&on.filter(t=>!t.c&&t.h?.t!=='disp').length>=g.n)return 'The goal is met at once: enough trays start empty.';
  if(g.t==='empty'&&g.n>=T.filter(t=>t.s!==2).length)return 'The goal needs more empty trays than you can clear.';
  if(g.t==='make'&&!d.on&&!T.some(t=>['forge','echo'].includes(t.e)||['disp','mirror'].includes(t.h?.t))&&!coins.some(x=>G.K(x))&&!L.charms.length&&!Object.keys(L.items).length){
    const c={};for(const x of coins)c[G.V(x)]=(c[G.V(x)]||0)+1;let made=0;
    for(let v=1;v<g.v;v++){const q=2*Math.floor((c[v]||0)/L.cap);c[v+1]=(c[v+1]||0)+q;if(v+1===g.v)made=q}
    if(made<g.n)return `There aren’t enough coins on the board to make ${g.n===1?'a '+g.v:g.n+' '+g.v+'s'}.`}
  if(lockLoop()>=0)return `Tray ${lockLoop()+1} can never open: its lock depends on itself.`;
  const {w}=L.mv, lo=Math.min(L.cols,L.rows);
  if(w===2&&lo<2)return 'Diagonal moves need at least 2 columns and 2 rows.';
  if(w===3&&(lo<2||Math.max(L.cols,L.rows)<3))return 'L-shaped moves need a board of at least 3 by 2.';
  const m=T.findIndex((t,i)=>t.s!==2&&t.h?.t==='mirror'&&(G.opp(i)<0||L.trays[G.opp(i)].s===2));
  if(m>=0)return `The Mirror on tray ${m+1} has no tray opposite, so it does nothing.`;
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
const head=t=>`<h3>${t}</h3>`;
const tile=(b,pic,label)=>`<button class="pt${brush&&brush.k===b.k&&brush.v===b.v?' on':''}" data-b='${JSON.stringify(b)}' aria-pressed="${!!(brush&&brush.k===b.k&&brush.v===b.v)}">${pic}<span>${label}</span></button>`;
const pal=(t,two)=>`<div class="pal${two?' two':''}">${t.join('')}</div>`;
const slot=(q,inner='')=>`<svg viewBox="-46 -20 130 104" aria-hidden="true"><polygon points="${G.pts([0,0],G.rim())}" ${q} stroke-width="3" stroke-linejoin="round"/>${inner}</svg>`;
const WIPE=mi('<path d="M8 20h11M5 14l8.500-8.500a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 20H8l-3-3a2 2 0 0 1 0-3z"/>');
const PLAIN='#fffdf2', name=k=>G.hzNameOf(ENCH[k][0]), hname=k=>G.nameCase(HAZ[k][0]);

const PANEL={
  board:()=>pal([tile({k:'s',v:0},slot(`fill="${PLAIN}" stroke="${INK}"`),'Open tray'),tile({k:'s',v:1},slot(`fill="#ddd3b4" stroke="${INK}"`,`<svg x="0" y="12" width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="2.200">${LOCK}</svg>`),'Locked'),
      tile({k:'s',v:2},slot('fill="none" stroke="currentColor" stroke-dasharray="6 7" opacity=".5"'),'No tray'),...Object.keys(ENCH).map(k=>tile({k:'e',v:k},G.enchTile(k),name(k))),tile({k:'x',v:'all'},WIPE,'Clear tray')])
    +num('cols','Columns',1,G.LVMAX)+num('rows','Rows',1,G.LVROWS)+num('cap','Coins to merge',4,14)+seg('gap','Space between rows',[[0,'Tight'],[8,'Snug'],[20,'Normal'],[36,'Roomy']],8),
  haz:()=>pal([tile({k:'i'},G.miniGroove('#dbe9f2',icon('frost')),'Ice'),tile({k:'f'},G.miniGroove('#f7a58c',icon('fire')),'On fire'),...HAZKEYS.map(k=>tile({k:'h',v:k},G.curseTile(k),hname(k))),tile({k:'x',v:'haz'},WIPE,'Take off')],1)
    +num('brk','Merges that break new ice and obstacles',1,9,{d:3,note:'Tap a tray to change it for that tray, or to make its obstacle stay'}),
  coins:()=>{const hi=Math.max(12,L.goal.v,L.deal.hi+1), ex=x=>mod==='tie'?-x:mod==='hid'?G.hide(x):x;
    return pal([...Array.from({length:Math.min(40,hi+3)},(_,n)=>tile({k:'c',v:n+1},G.coinIcon(ex(n+1),3),n+1)),tile({k:'x',v:'coin'},WIPE,'Take off')],1)
      +`<div class="tr sgr"><span>Coins each time</span><div class="sg">${[1,3,5,9,99].map(n=>`<button data-amt="${n}" class="${amt===n?'on':''}">${n===99?'Fill':n}</button>`).join('')}</div></div>`
      +`<div class="tr sgr"><span>Kind</span><div class="sg">${[['','Plain'],['tie','Tied in threes'],['hid','Face-down']].map(([k,t])=>`<button data-mod="${k}" class="${mod===k?'on':''}">${t}</button>`).join('')}</div></div>`
      +head('Special coins')+pal(Object.keys(DECK).map(k=>tile({k:'sc',v:k},G.coinIcon(DECK[k],3),SHOP[k][1].replace(' coin',''))))
      +(brush?.k==='sc'?`<p class="note">${SHOP[brush.v][2].replace(/ Dealt once a level\.$/,'')}</p>`:'')+(brush?.k==='sc'&&!['wild','mimic'].includes(brush.v)?`<p class="note">It takes the number of the coin it lands on.</p>`:'')},
  dealer:()=>{const d=L.deal;return onoff('deal.on','Deals',1)
    +(d.on?num('deal.lo','Lowest number',1,90)+num('deal.hi','Highest number',1,99)+num('deal.pmin','Smallest pile',1,12)+num('deal.pmax','Biggest pile',1,12)+num('deal.share','Trays dealt to',10,100,{by:10,say:v=>v+'%'})+num('deal.first','Deals before you start',0,5)
      +num('pace','Deals by itself',0,60,{by:2,say:v=>v?`Every ${v} s`:'No',note:L.pace?'The board thumps 3, 2, 1 before each one. You can still deal early':''})
      +head('What the dealer does')+Object.keys(LVFX).map(fxRow).join('')
      +head('Fine tuning')+num('deal.sw','Mixed piles',0,100,{by:5,say:v=>v+'%',note:'Chance the number changes from one coin to the next'})+num('deal.skew','Big numbers',20,150,{by:5,say:v=>v+'%',note:'How often each number comes up next to the one below it'})
      +num('deal.mercy','Help when it’s crowded',0,300,{by:25,say:v=>v+'%',note:'Deals more of the numbers already on top'})+num('deal.bund','Tied coins',0,100,{by:10,say:v=>v+'%',note:'Piles that start with three coins tied together'})
      +onoff('deal.strand','Keep dealing leftovers',1,'Numbers below the lowest still come while some are on the board')
      +`<div class="tr sgr"><span>Coins<small>The same every time, or new each game</small></span><div class="sg"><button data-seed="0" class="${L.seed?'':'on'}">New each game</button><button data-seed="1" class="${L.seed?'on':''}">Same every time</button></div></div>`+(L.seed?`<div class="tr"><span>Deal set ${L.seed}</span><button class="lk" data-seed="1">Try another set</button></div>`:'')
    :'<p class="note">Deals are off: the level is only the coins you place, like a puzzle.</p>')},
  rules:()=>{const g=L.goal;return head('Goal')+seg('goal.t','To win',Object.entries(LVGOAL),'make')
    +(g.t==='make'?num('goal.v','Number to make',2,99)+num('goal.n','How many',1,99,{note:'A merge makes two'}):g.t==='merge'?num('goal.n','Merges',1,99):g.t==='empty'?num('goal.n','Empty trays at once',1,47):'')
    +head('Limits')+(L.deal.on?num('lim','Deals',0,50,{say:v=>v||'No limit'})+(L.lim?seg('stop','After the last deal',[[0,'Piles get bigger'],[1,'No more deals']],0)+onoff('xd','Buy more deals with cash',0,'$4, then twice as much each time'):''):'')
    +num('moves','Moves',0,200,{say:v=>v||'No limit'})
    +num('time','Time',0,900,{by:15,say:v=>v?G.clock(v):'No limit',note:'The clock starts with the first tap'})+(L.time?num('tadd','Each merge gives back',0,30,{say:v=>v?v+' s':'Nothing'}):'')
    +head('Moving coins')+seg('mv.w','Directions',LVWAY.map((t,n)=>[n,t]),0,L.mv.w===3?'Two trays one way, one to the side':'')
    +(L.mv.w===3?'':seg('mv.j','Crossing other piles',[[0,'Yes'],[1,'No']],0,L.mv.j?'Coins need empty trays all the way':'')+num('mv.d','How far',0,7,{say:v=>!v?'Anywhere':v===1?'Next door':v+' trays'}))
    +seg('mv.o','Odd, Even and Low trays',[[1,'Keep others out'],[0,'Any coin can wait']],0)
    +num('mv.n','Most coins in one move',0,L.cap,{say:v=>v||'No limit'})
    +head('Money')+num('cash','Cash at the start',0,999,{by:5,say:v=>'$'+v})
    +head('Items to start with')+ITEMKEYS.map(k=>num('items.'+k,`${ico(k)}${ITEMS[k][0]}`,0,9,{note:SHOP[k][2]})).join('')
    +head('Charms')+LVCHARMS.map(k=>`<div class="tr"><span>${ico(k)}${CHARMS[k][0]}<small>${CHARMS[k][1]}</small></span><div class="sg"><button data-ch2="${k}" class="${L.charms.includes(k)?'on':''}" aria-pressed="${L.charms.includes(k)}">${L.charms.includes(k)?'On':'Off'}</button></div></div>`).join('')
    +(L.deal.on?head('Special coins the dealer has')+'<p class="note">One comes with each deal until they run out.</p>'+Object.keys(DECK).map(k=>num('bag.'+k,`${ico(k)}${SHOP[k][1]}`,0,20)).join(''):'')},
  look:()=>head('Background')+swatches('bg',BGS)+head('Trays')+swatches('tray',TRAYS)+'<p class="note">Text and buttons switch to light or dark by themselves. Special trays keep their own colours.</p>'};
const BGS=['','#fff3f0','#fde4c8','#e6f0d8','#d9ecf2','#e6e0f5','#f3b8a4','#8fc4a6','#2f5d50','#23395d','#4a2c4d','#1c1a22'], TRAYS=['','#f2efe9','#f4d9b0','#d9b48a','#cfe3d4','#c9dcec','#e3cfe6','#b9bcc6'];
const swatches=(k,l)=>{const v=L.look[k], own=v&&!l.includes(v);
  return `<div class="sws">${l.map(c=>`<button class="sw${c===v?' on':''}" data-look="${k}" data-c="${c}" style="--sw:${c||(k==='bg'?look0==='dark'?'#282431':'#fffbe8':'#e3d6ac')}" aria-label="${c||'Default'}" aria-pressed="${c===v}">${c?'':'<small>Default</small>'}</button>`).join('')}<label class="sw own${own?' on':''}" style="--sw:${own?v:'conic-gradient(#f0542d,#fad830,#8fc46a,#2aaea1,#2a67b1,#8a4fc2,#f0542d)'}"><small>Yours</small><input type="color" data-own="${k}" value="${v||'#fffbe8'}" aria-label="Your own colour"></label></div>`};
function fxRow(k){const [n,say,max,,by]=LVFX[k], f=L.fx[k];
  return `<div class="fx1${f?' on':''}"><button class="fxt" data-fx="${k}" aria-pressed="${!!f}">${ico(FXIC[k])}<span><b>${n}</b><small>${say(f?.n||LVFX[k][3])}${f?`, ${f.e===1?'every deal':`every ${f.e} deals`}`:''}</small></span><i>${f?'On':'Off'}</i></button>`
    +(f?num(`fx.${k}.n`,k==='dark'?'Share of piles':'How many',by,max,{by,say:v=>k==='dark'?v+'%':v})+num(`fx.${k}.e`,'Every',1,10,{say:v=>v===1?'deal':v+' deals'}):'')+'</div>'}
const icon=k=>ico(k).replace(/^<svg[^>]*>|<\/svg>$/g,'');

// the tray being edited: every detail of it
// ---- locks: they sit on the tray they close and point at other trays. link = waiting for a tap on the board to say which one
let link=null;
const LOCKS={'':'None',scale:'Scales',plate:'Plate',num:'Numbers'};
const lockNote={scale:'Of the two linked trays, the one with more coins is closed.',plate:'This tray is closed until its plate holds enough coins, and closes again when it doesn’t.',num:'This tray opens for good once all the numbers lie on top of their trays at the same time.'};
const linkable=(i,skip=[])=>L.trays.findIndex((t,j)=>j!==i&&!t.s&&!skip.includes(j)&&!t.l);
function newLock(i,k){const j=linkable(i);if(j<0)return null;
  if(k!=='num')return k==='plate'?{k,p:j,n:Math.min(L.cap,7)}:{k,p:j};
  const j2=linkable(i,[j]), q=[[j,L.deal.hi]];if(j2>=0)q.push([j2,Math.max(1,L.deal.hi-2)]);return {k,q}}
function lockPanel(i){const l=L.trays[i].l, p=`trays.${i}.l`, pickb=(s,j)=>`<div class="tr"><span>${s}</span><button class="lk${link===s?' red':''}" data-link="${s}">${link===s?'Tap a tray above':'Tray '+(j+1)}</button></div>`;
  let h=head('Lock')+`<div class="tr sgr"><span>What closes it</span><div class="sg" role="group" aria-label="Lock">${Object.entries(LOCKS).map(([k,t])=>`<button data-lock="${k}" class="${k===(l?.k||'')?'on':''}" aria-pressed="${k===(l?.k||'')}">${t}</button>`).join('')}</div></div>`;
  if(!l)return h;h+=`<p class="note">${lockNote[l.k]}</p>`;
  if(l.k==='scale')return h+pickb('Other side',l.p);
  if(l.k==='plate')return h+pickb('Plate',l.p)+num(p+'.n','Coins it needs',1,L.cap);
  l.q.forEach(([j,v],n)=>{h+=pickb('Number '+(n+1),j)+num(`${p}.q.${n}.1`,'has to be',1,99)});
  return h+`<div class="acts"><button class="lk" data-act="lqadd"${l.q.length<3?'':' disabled'}>Add a number</button><button class="lk" data-act="lqcut"${l.q.length>1?'':' disabled'}>Remove one</button></div>`}
function setLink(j){const l=L.trays[pickd].l, s=link;link=null; // the tray tapped on the board becomes the lock's other end
  if(j===pickd||!l||L.trays[j].s===2||l.q?.some((e,n)=>e[0]===j&&'Number '+(n+1)!==s)){G.toast('Pick a different tray');return draw()}
  if(l.q)l.q[+s.slice(7)-1][0]=j;else l.p=j;commit()}
// trays have moved: f(old place) = the new one, or -1
function relink(f){for(const t of L.trays){const l=t.l;if(!l)continue;if(l.q)l.q=l.q.map(([j,v])=>[f(j),v]);else l.p=f(l.p)}}
const lockLoop=()=>{const to=i=>{const l=L.trays[i].l;return !l||l.k==='scale'?[]:l.q?l.q.map(e=>e[0]):[l.p]}, go=(i,at,n)=>n<L.trays.length&&to(i).some(j=>j===at||go(j,at,n+1));return L.trays.findIndex((t,i)=>go(i,i,0))};

function trayPanel(){
  const i=pickd, t=L.trays[i], p=`trays.${i}`, c=t.c||[], chips=(k,l,v)=>`<div class="ics">${l.map(([x,pic,n])=>`<button data-set="${p}.${k}" data-v='${JSON.stringify(x)}' class="${x===v?'on':''}" title="${n}" aria-label="${n}" aria-pressed="${x===v}">${pic}</button>`).join('')}</div>`;
  let h=`<div class="tph"><b>Tray ${i+1}</b><small>Row ${Math.floor(i/L.cols)+1}, column ${i%L.cols+1}</small><button class="lk" data-act="done">Done</button></div>`+seg(p+'.s','Tray',[[0,'Open'],[1,'Locked'],[2,'None']],0);
  if(t.s===2)return h;
  if(t.s===1)h+=num(p+'.o','Opens after',0,99,{say:v=>v?plural(v,'merge'):'Never',note:t.o?'':'Only a Key coin can open it'});
  h+=head('Special')+chips('e',[['','–','Plain'],...Object.keys(ENCH).map(k=>[k,ico(k),name(k)])],t.e||'')+(t.e?`<p class="note"><b>${name(t.e)}.</b> ${ENCH[t.e][2]}</p>`:'')
    +head('Obstacle')+`<div class="ics">${[['','–','None'],...HAZKEYS.map(k=>[k,ico(k),hname(k)])].map(([x,pic,n])=>`<button data-haz="${x}" class="${x===(t.h?.t||'')?'on':''}" title="${n}" aria-label="${n}" aria-pressed="${x===(t.h?.t||'')}">${pic}</button>`).join('')}</div>`;
  if(t.h)h+=`<p class="note"><b>${hname(t.h.t)}.</b> ${t.h.t==='shrink'?'Holds fewer coins.':t.h.t==='narrow'&&L.cap>6?HAZ.narrow[1]:t.h.t==='narrow'?'Holds only 6 coins.':!L.mv.o&&G.WAITS[t.h.t]?G.WAITS[t.h.t]({v:t.h.v||3}):HAZ[t.h.t][1]}</p>`+seg(p+'.h.k','Breaks',[[0,'Never'],[t.h.k||L.brk,'After merges']],0)+(t.h.k?num(p+'.h.k','Merges to break it',1,9):'')
    +(t.h.t==='disp'?num(p+'.h.n','Coins on show',1,8,{d:G.STOCK})+num(p+'.h.m','Coins in it',0,99,{say:v=>v||'Endless',note:t.h.m?'With the ones you placed. After that it stays empty':''})+num(p+'.h.v','Number it hands out',0,99,{say:v=>v||'Any',note:t.h.v?'':'Picked the way the dealer does'}):'')
    +(t.h.t==='low'?num(p+'.h.v','Biggest number that merges',1,99):t.h.t==='shrink'?num(p+'.h.v','Coins it can’t hold',1,L.cap-1):'');
  h+=lockPanel(i);
  h+=head('Ice and fire')+num(p+'.i','Ice',0,9,{say:v=>v?plural(v,'merge'):'None'})+(c.length?onoff(p+'.f','Top coins on fire',0,'They burn at the next deal'):'');
  h+=head(`Coins, bottom to top (${c.length} of ${L.cap})`)+`<div class="cs">${c.map((x,n)=>`<button data-ci="${n}" class="${n===ci?'on':''}" aria-label="Coin ${n+1}">${G.coinIcon(x,1)}</button>`).join('')}${c.length<L.cap?'<button data-act="addc" class="add" aria-label="Add a coin">+</button>':''}</div>`;
  if(ci>=0&&c[ci]!=null){const x=c[ci];
    h+=(G.isW(x)?'':`<div class="tr"><span>Number</span><div class="st"><button data-cv="-1" aria-label="Less">−</button><b>${G.V(x)}</b><button data-cv="1" aria-label="More">+</button></div></div>`)+`<div class="acts"><button class="lk" data-act="cdn">Move down</button><button class="lk" data-act="cup">Move up</button><button class="lk" data-act="crm">Remove</button></div>`}
  return h+`<div class="acts"><button class="lk" data-act="cflip"${c.length>1?'':' disabled'}>Flip the pile</button><button class="lk" data-act="cclear"${c.length?'':' disabled'}>Remove all coins</button></div>`}

const TABS={board:'Trays',haz:'Obstacles',coins:'Coins',dealer:'Dealer',rules:'Rules',look:'Look'};
let shown='';
function draw(){
  if(!editing())return;
  drawBoard();
  if(document.activeElement!==$('lbname'))$('lbname').value=L.name;
  $('lbu').disabled=!hist[hat-1];$('lbr').disabled=!hist[hat+1];
  const w=issue(), fx=L.deal.on?Object.keys(L.fx).map(k=>LVFX[k][0]):[];
  $('lbn').className=w&&!brush?'warn':'';
  $('lbn').textContent=brush?`${says(brush)} Tap trays to place it. Tap the piece again to let go.`:w||(pickd>=0?'Drag this tray onto another to swap them.':fx.length?`The dealer brings: ${fx.join(', ')}.`:'Drag a piece onto the board. Tap a tray to change it.');
  $('lbt').innerHTML=Object.entries(TABS).map(([k,t])=>`<button data-tab="${k}" class="${k===tab&&pickd<0?'on':''}">${t}</button>`).join('');
  const c=$('lbc'), key=pickd>=0?'t'+pickd:tab, keep=key===shown?[c.scrollTop,...[...c.querySelectorAll('.pal,.ics')].map(e=>e.scrollLeft)]:null; // the same panel again: stay where you were
  const f=document.activeElement?.closest?.('#lbc button'), fi=f&&key===shown?[...c.querySelectorAll('button')].indexOf(f):-1;
  c.innerHTML=pickd>=0?trayPanel():PANEL[tab]();shown=key;
  if(keep){c.scrollTop=keep[0];c.querySelectorAll('.pal,.ics').forEach((e,n)=>{e.scrollLeft=keep[n+1]||0})}else c.scrollTop=0;
  if(fi>=0)c.querySelectorAll('button')[fi]?.focus({preventScroll:true})}
const says=b=>b.k==='e'?`${name(b.v)}: ${ENCH[b.v][2]}`:b.k==='h'?`${hname(b.v)}: ${b.v==='shrink'?'Holds fewer coins.':HAZ[b.v][1]}`:b.k==='c'?`${amt===99?'Fill with':plural(amt,'coin')+' of'} ${b.v}.`:({i:'Ice: the tray can’t be used until it melts.',f:'Fire: the top coins burn at the next deal.',sc:'A special coin.',s:['An open tray.','A locked tray: it opens after some merges.','No tray here at all.'][b.v],x:'Take things off.'})[b.k];

// ---- putting a piece on a tray. toggle = a tap (the same piece twice takes it off); a drag always puts it on
function apply(i,b,toggle){
  const t=L.trays[i];if(!t)return;
  if(b.k==='x'){if(b.v==='all')L.trays[i]=t.s===2?{s:2}:{};else if(b.v==='haz'){delete t.h;delete t.i;delete t.f}else if(toggle)t.c?.pop();else delete t.c;return}
  if(b.k==='s'){if(b.v===2)L.trays[i]=toggle&&t.s===2?{}:{s:2};else if(b.v===1&&!(toggle&&t.s===1)){t.s=1;t.o??=3}else{delete t.s;delete t.o}return}
  if(t.s===2)delete t.s; // anything put on an empty place brings a tray with it
  if(b.k==='e'){if(toggle&&t.e===b.v)delete t.e;else t.e=b.v}
  else if(b.k==='h'){if(toggle&&t.h?.t===b.v)delete t.h;else t.h=newHaz(b.v)}
  else if(b.k==='i'){if(toggle&&t.i)delete t.i;else t.i=L.brk}
  else if(b.k==='f'){if(toggle&&t.f)delete t.f;else if(t.c?.length)t.f=1;else G.toast('Fire needs coins to burn')}
  else{const c=t.c||=[], room=L.cap-c.length;if(room<=0)return G.toast('That tray is full');
    if(b.k==='sc'){const v=G.V(c.at(-1)||0)||L.deal.lo;c.push(b.v==='wild'?9000:b.v==='mimic'?7000:COINK[b.v]*1000+v)}
    else{let n=Math.min(room,amt);if(mod==='tie'){n=amt===99?room-room%3:Math.max(3,Math.ceil(amt/3)*3);if(n>room)n=room-room%3;if(!n)return G.toast('Tied coins need 3 spaces')}
      while(n--)c.push(mod==='tie'?-b.v:mod==='hid'?G.hide(b.v):b.v)}}}
const newHaz=t=>({t,k:L.brk,...(t==='low'?{v:Math.max(2,Math.floor((L.deal.lo+L.deal.hi)/2))}:t==='shrink'?{v:2}:{})});
// more or fewer columns and rows: every tray keeps its row and column. New places are open trays
function resize(k,v){const o=L, T=L.trays, c0=L.cols;L={...o,[k]:v};
  L.trays=Array.from({length:L.cols*L.rows},(_,i)=>{const r=Math.floor(i/L.cols), c=i%L.cols;return c<c0&&r<o.rows?T[r*c0+c]:{}});
  relink(j=>{const c=j%c0, r=Math.floor(j/c0);return c<L.cols&&r<L.rows?r*L.cols+c:-1});pickd=ci=-1}

// ---- pointer work: drag pieces from the panel, paint with the piece in hand, drag a tray onto another to swap
function trayAt(x,y){const b=$('lbb').getBoundingClientRect(), k=b.width/(L.cols*G.COLW), px=(x-b.left)/k, py=(y-b.top)/k;let best=-1,bd=G.COLW*.62;
  for(let i=0;i<L.trays.length;i++){const [mx,my]=G.mid(i), d=Math.hypot(px-mx,(py-my-8*G.SC)*.9);if(d<bd){bd=d;best=i}}return best}
let drag=null, ghost=null, noClick=0;
const setDrop=i=>{if(i!==drop){drop=i;drawBoard()}};
function lift(html,x,y){ghost=document.createElement('div');ghost.className='lbgh';ghost.innerHTML=html;document.body.append(ghost);moveGhost(x,y)}
const moveGhost=(x,y)=>{ghost.style.transform=`translate(${x}px,${y}px) translate(-50%,-75%)`};
function endDrag(){drag=null;ghost?.remove();ghost=null;if(drop>=0){drop=-1;drawBoard()}}
function down(e){
  if(!editing()||e.button>0||drag)return;
  const p=e.target.closest('.pt'), onB=!p&&e.target.closest('#lbs');if(!p&&!onB)return;
  if(p){drag={k:'piece',b:JSON.parse(p.dataset.b),pic:p.querySelector('svg').outerHTML};}
  else{const i=trayAt(e.clientX,e.clientY);if(i<0){if(pickd>=0){pickd=ci=-1;draw()}return}
    e.preventDefault();try{$('lbs').setPointerCapture(e.pointerId)}catch(x){} // the board is redrawn under the finger: hold on to something that stays
    if(brush){drag={k:'paint',last:i};apply(i,brush,true);commit()}
    else drag={k:'tray',i,ok:L.trays[i].s!==2}}
  Object.assign(drag,{id:e.pointerId,x:e.clientX,y:e.clientY,go:false})}
function moved(e){
  if(!drag||e.pointerId!==drag.id)return;
  const i=trayAt(e.clientX,e.clientY);
  if(drag.k==='paint'){if(i>=0&&i!==drag.last){drag.last=i;apply(i,brush,false);commit()}return}
  if(!drag.go){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
    if(drag.k==='tray'&&!drag.ok)return;
    drag.go=true;brush=null;
    lift(drag.k==='piece'?drag.pic:G.miniGroove(L.trays[drag.i].e?ENCH[L.trays[drag.i].e][1]:PLAIN,icon(L.trays[drag.i].h?.t||L.trays[drag.i].e||'swap')),e.clientX,e.clientY)}
  moveGhost(e.clientX,e.clientY);setDrop(drag.k==='tray'&&i===drag.i?-1:i)}
function up(e){
  if(!drag||e.pointerId!==drag.id)return;const d=drag, i=trayAt(e.clientX,e.clientY);endDrag();
  if(d.go){noClick=Date.now();if(i>=0&&d.k==='piece'){apply(i,d.b,false);commit()}
    else if(i>=0&&i!==d.i){[L.trays[i],L.trays[d.i]]=[L.trays[d.i],L.trays[i]];relink(j=>j===i?d.i:j===d.i?i:j);if(pickd===d.i)pickd=i;commit()}else draw()}
  else if(d.k==='tray')pickTray(d.i)}
function pickTray(i){if(link&&pickd>=0)return setLink(i);link=null;if(brush){apply(i,brush,true);return commit()}pickd=pickd===i?-1:i;ci=-1;draw()}
addEventListener('pointerdown',down);addEventListener('pointermove',moved);addEventListener('pointerup',up);
addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){endDrag();draw()}});

// ---- clicks in the panel
function click(e){
  if(Date.now()-noClick<120)return;
  const b=e.target.closest('button');if(!b)return;const d=b.dataset, t=L.trays[pickd];
  if(d.b){const x=JSON.parse(d.b);brush=brush&&brush.k===x.k&&brush.v===x.v?null:x;return draw()}
  if(d.lock!=null){link=null;const l=d.lock&&newLock(pickd,d.lock);if(d.lock&&!l)return G.toast('It needs another open tray');if(l)t.l=l;else delete t.l;return commit()}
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
  if(d.look){L.look[d.look]=d.c;return commit()}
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
    case 'lqadd':{const j=linkable(pickd,t.l.q.map(e=>e[0]));if(j<0)return G.toast('It needs another open tray');t.l.q.push([j,L.deal.lo]);return commit()}
    case 'lqcut':t.l.q.pop();return commit();
    case 'cflip':t.c.reverse();ci=-1;return commit();
    case 'cclear':delete t.c;ci=-1;return commit()}}

// ---- playing: the game's own screen, with Edit and Restart in its header
const editing=()=>document.body.classList.contains('lbe');
function play(){document.activeElement?.blur();brush=null;pickd=ci=-1;document.body.classList.remove('lbe');document.querySelector('main').inert=false;$('lb').inert=true;
  G.idle();G.C=G.lvlCfg(clone(L));G.applyCfg();paint();G.newGame()}
function edit(){G.idle();for(const k of ['over','news','book'])$(k).classList.remove('on');document.body.classList.add('lbe');document.querySelector('main').inert=true;$('lb').inert=false;paint();draw()}

// ---- the list of levels
// TIMED ─ levels to copy where the dealer deals by itself, easiest first. tools/sim/timed.js reads this block and plays them at a person's speed
const TIMED=[
  {name:'First bell',cols:3,rows:2,cap:8,pace:10,goal:{t:'make',v:3,n:4},deal:{lo:1,hi:2,pmin:2,pmax:3,share:50,sw:20,first:2}},
  {name:'Hot potato',cols:3,rows:2,cap:8,pace:8,goal:{t:'make',v:4,n:4},deal:{lo:1,hi:3,pmin:2,pmax:4,share:50,sw:20,first:2},fx:{fire:{n:1,e:1}}},
  {name:'Dodge',cols:3,rows:2,cap:8,pace:6,goal:{t:'merge',n:8},deal:{lo:1,hi:3,pmin:4,pmax:5,share:30,sw:30,first:2}},
  {name:'Rising tide',cols:3,rows:3,cap:8,pace:12,goal:{t:'merge',n:14},deal:{lo:1,hi:3,pmin:2,pmax:3,share:60,sw:30,first:1},fx:{grow:{n:1,e:3}}},
  {name:'Clean sweep',cols:3,rows:2,cap:8,pace:16,goal:{t:'empty',n:3},deal:{lo:1,hi:2,pmin:2,pmax:3,share:100,sw:20,first:2}},
  {name:'Borrowed time',cols:3,rows:3,cap:8,pace:10,time:45,tadd:6,goal:{t:'merge',n:10},deal:{lo:1,hi:3,pmin:2,pmax:4,share:60,sw:20,first:2}}];
// END TIMED
// TRIES ─ levels that test an idea (notes/research.md). tools/sim/gap.js plays them: --configs "@Twelve trays"
const TRIES=[
  // movement limits + room against coins (Dec 23 2026): two Column only, a Row only, an Even and an Odd that keep the wrong coins out, a Safe, a Dispenser.
  // The Dispenser isn't endless on purpose: with endless coins the deal limit means nothing
  {name:'Twelve trays',cols:3,rows:4,gap:8,lim:6,stop:1,mv:{o:1},goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:2},trays:[
    {h:{t:'lane'}},{},{h:{t:'disp',m:30}},
    {},{h:{t:'even'}},{},
    {h:{t:'wall'}},{},{h:{t:'odd'}},
    {e:'safe'},{},{h:{t:'lane'}}]},
  // the basic trays (Dec 24 2026): one of each, the rest plain
  {name:'Four new trays',cols:3,rows:3,lim:10,stop:1,goal:{t:'make',v:7,n:4},deal:{lo:1,hi:6,pmin:2,pmax:5,share:90,first:2},trays:[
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
    {},{c:[5,5,5,5,5,5]},{}]}];
// END TRIES
function bossLevel(k){ // a boss as a level: its layout as obstacles that stay, or what it does as a dealer effect
  const l=G.newLevel(3,3), eff={frost:{frost:[1,1]},fire:{fire:[1,1]},trick:{dark:[100,1]},toll:{toll:[1,1]},turnstile:{turn:[1,1]},jester:{jest:[4,1]}}[k];
  Object.assign(l,{name:BOSS[k][0],lim:BOSS[k][2][0],goal:{t:'make',v:5,n:4}});l.deal.hi=4;
  if(k==='miser'){l.deal.pmin=1;l.deal.pmax=2;l.deal.hi=5;l.goal.v=6}
  else if(eff)for(const f in eff)l.fx[f]={n:eff[f][0],e:eff[f][1]};
  else{G.C=G.lvlCfg(l);G.applyCfg();G.lvlStart(true);const m=BOSS[k][3](0);for(const i in m)l.trays[i].h={t:m[i],k:0,v:3}}
  return l}
function drawList(){
  const box=$('lblist'), y=box.scrollTop;
  box.innerHTML=`<div class="acts"><button class="big deal" data-l="new">New level</button><button class="big ghost" data-l="share">Copy link</button></div>`
    +DB.l.map(({id,L:l})=>`<div class="lv${id===DB.cur?' on':''}"><button class="lvo" data-l="open" data-id="${id}">${thumb(l)}<span><b>${esc(l.name)}</b><small>${l.cols} × ${l.rows} · ${esc(goalOf(l))}</small></span></button><button class="lk sq" data-l="dup" data-id="${id}" aria-label="Copy ${esc(l.name)}">${mi('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.500a2.500 2.500 0 0 0-2.500-2.500h-7A2.500 2.500 0 0 0 4 6.500v7A2.500 2.500 0 0 0 6.500 16H8"/>')}</button><button class="lk${delId===id?' red':' sq'}" data-l="del" data-id="${id}" aria-label="Delete ${esc(l.name)}">${delId===id?'Delete?':mi('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}</button></div>`).join('')
    +'<h3>Worth a try</h3><div class="bss">'+TRIES.map((l,n)=>`<button data-l="try" data-k="${n}">${ico('lane')}<span>${l.name}</span></button>`).join('')+'</div>'
    +'<h3>Beat the clock</h3><div class="bss">'+TIMED.map((l,n)=>`<button data-l="timed" data-k="${n}">${mi('<circle cx="12" cy="13.500" r="7.500" fill="#fad830"/><path d="M12 9.500v4l2.500 2M10 2.500h4M12 2.500V6"/>')}<span>${l.name}</span></button>`).join('')+'</div>'
    +'<h3>Start from a boss</h3><div class="bss">'+Object.keys(BOSS).map(k=>`<button data-l="boss" data-k="${k}">${ico(k)}<span>${BOSS[k][0].replace('The ','')}</span></button>`).join('')+'</div>'
    +'<h3>Open a link</h3><div class="pst"><input id="lbin" placeholder="Paste a level link" aria-label="Paste a level link" autocomplete="off"><button class="lk" data-l="paste">Open</button></div>'
    +'<div class="acts"><a class="lk" href="./">Back to the game</a></div>';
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
  const t=location.hash.match(/^#try(\d+)$/), l=t&&TRIES[t[1]]; // ?build#try0 opens that level, a fresh copy unless you already have it
  if(l){history.replaceState(null,'',location.pathname+location.search);const had=DB.l.find(x=>x.L.name===l.name);if(had)DB.cur=had.id;else addLevel(clone(l));return true}
  if(!location.hash.startsWith('#l='))return false;const v=decode(location.hash);history.replaceState(null,'',location.pathname+location.search);
  if(!v){G.toast('That level link is broken');return false}
  const s=JSON.stringify(v), had=DB.l.find(x=>JSON.stringify(x.L)===s);if(had)DB.cur=had.id;else{v.name=freeName(v.name);addLevel(v)}return true}

// ---- the page
document.head.insertAdjacentHTML('beforeend',`<style>
#lb{position:fixed;inset:0;z-index:10;display:none;grid-template:auto minmax(0,1fr) auto min(43dvh,370px)/minmax(0,1fr);background:var(--paper);padding:calc(env(safe-area-inset-top) + 12px) 0 0}
body.lbe #lb{display:grid}body.lbe main{visibility:hidden}
.lbh{display:flex;gap:6px;align-items:center;padding:0 10px 6px}
.lbh input{flex:1;height:40px;border:1.5px solid transparent;border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:16px;font-weight:700;padding:0 4px;text-overflow:ellipsis;user-select:text;-webkit-user-select:text}
.lbh input:hover,.lbh input:focus{border-color:var(--faint);background:var(--card);outline:none}
.ib{width:38px;height:40px;display:grid;place-items:center;border-radius:8px;flex:none}.ib svg{width:22px;height:22px}.ib:disabled{opacity:.25;cursor:default}
.lbh .deal{height:40px;padding:0 16px;font-size:15px;box-shadow:0 3px 0 var(--line);flex:none}
#lbs{container-type:size;display:grid;place-items:center;margin:4px 10px;min-height:0;touch-action:none}
#lbb{display:block;max-height:100cqh;overflow:visible}#lbb .key{display:none}#lbb .lkd{opacity:.45}#lbb .lane{cursor:grab}#lbb.br .lane{cursor:copy}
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
.pt{flex:none;min-width:70px;height:74px;border:1.5px solid transparent;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;padding:4px 2px 6px;cursor:grab;touch-action:pan-x}
.pt svg{width:56px;height:44px;flex:none;pointer-events:none;overflow:visible}.pt>.ico{width:30px;height:44px;background:none!important;box-shadow:none!important}.pt>.ico.curse{width:58px;height:46px}.pt span{font-size:11.5px;font-weight:600;line-height:1.1;white-space:nowrap}
.pt.on{background:var(--sun);color:var(--on);border-color:var(--line)}
.sg{display:flex;flex-wrap:wrap;gap:5px;justify-content:flex-end;flex:none;max-width:100%}.sg button{min-height:34px;padding:5px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--card);font-size:13px;font-weight:700}.sg button.on,.ics button.on{background:var(--sun);color:var(--on)}
.sgr{flex-wrap:wrap}
.fx1{border-top:1px solid var(--rule)}.fx1.on{padding-bottom:6px}.fx1 .tr{border:0;padding:2px 0 2px 40px;min-height:40px}.fxt{display:flex;width:100%;gap:12px;align-items:center;text-align:left;padding:10px 0;min-height:52px}.fxt .ico{width:28px;height:28px;flex:none}.fxt span{flex:1}.fxt b{font-size:15px}.fxt i,.sg button[data-ch2]{font-style:normal;font-size:13px;font-weight:700;min-width:46px;text-align:center;border:1.5px solid var(--line);border-radius:8px;padding:6px 8px}.fx1.on .fxt i{background:var(--sun);color:var(--on)}
.ics{display:flex;gap:6px;flex-wrap:wrap}.ics button{width:42px;height:42px;border:1.5px solid var(--line);border-radius:9px;display:grid;place-items:center;font-weight:700}.ics .ico{width:26px;height:26px}
.ics button.on .ico,.fxt .ico{box-shadow:none}
.cs{display:flex;flex-wrap:wrap;gap:4px}.cs button{width:40px;height:52px;border:1.5px solid transparent;border-radius:8px;display:grid;place-items:center}.cs button.on{border-color:var(--ink);background:var(--sun)}.cs svg{width:32px;height:44px}.cs .add{border:1.5px dashed var(--mute);font-size:20px;font-weight:700}
.tph{display:flex;align-items:baseline;gap:10px;margin-bottom:4px}.tph b{font-size:18px}.tph small{flex:1;margin:0}
.lk{min-height:36px;padding:6px 12px;border:1.5px solid var(--line);border-radius:8px;font-size:13px;font-weight:700;background:var(--card);color:var(--ink);text-decoration:none;display:inline-grid;place-items:center;flex:none}.lk:disabled{opacity:.35;cursor:default}.lk.red{background:var(--red);color:var(--card)}
.acts{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px}.acts .big{flex:1;height:46px;font-size:14px;letter-spacing:0;text-transform:none;box-shadow:0 3px 0 var(--line)}
.sws{display:flex;flex-wrap:wrap;gap:10px;padding:2px 0 6px}.sw{position:relative;width:54px;height:54px;border-radius:12px;border:1.5px solid var(--line);background:var(--sw);display:grid;place-items:end center;padding-bottom:3px;cursor:pointer;overflow:hidden}.sw small{font-size:10px;letter-spacing:0;text-transform:none;color:#15131c;background:#fffaf2d0;border-radius:4px;padding:0 3px}.sw.on{outline:3px solid var(--ink);outline-offset:2px}.sw input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.lbgh{position:fixed;left:0;top:0;z-index:50;pointer-events:none;filter:drop-shadow(0 6px 4px #0004)}.lbgh svg{width:84px;height:68px;overflow:visible}
#lblist .sq{padding:0;width:40px;height:40px;display:grid;place-items:center;flex:none}#lblist .sq svg{width:20px;height:20px}#lbl .card{max-width:420px;text-align:left;padding:16px 18px;max-height:calc(100dvh - 40px);display:flex;flex-direction:column}#lbl h2{font-size:22px;margin:0}#lblist{overflow-y:auto;margin:0 -18px -16px;padding:0 18px 18px}
.lv{display:flex;gap:6px;align-items:center;padding:8px 0;border-top:1px solid var(--rule)}.acts+.lv{border-top:0}.lvo{flex:1;display:flex;gap:12px;align-items:center;text-align:left}.lvo{padding-left:8px}.lvo svg{width:54px;height:54px;flex:none}.lvo svg .key{display:none}.lvo b{display:block;overflow:hidden;text-overflow:ellipsis;font-size:15px}.lvo small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvo span{flex:1}.lvo b{white-space:nowrap}.lv.on{background:linear-gradient(var(--sun),var(--sun)) 0/3px 70% no-repeat}.lv .lk{padding:6px 9px}
.bss{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:6px}.bss button{display:grid;justify-items:center;gap:5px;padding:9px 2px;font-size:12px;font-weight:600;border:1.5px solid var(--faint);border-radius:9px}.bss .ico{width:28px;height:28px}
.pst{display:flex;gap:8px}.pst input{flex:1;height:40px;border:1.5px solid var(--line);border-radius:8px;background:var(--card2);color:var(--ink);font:inherit;padding:0 10px;user-select:text;-webkit-user-select:text}
main.cust .cr1 .lk{min-height:36px}
@media (min-width:900px){#lb{grid-template:auto minmax(0,1fr) auto/minmax(0,1fr) 420px;padding-left:20px}.lbh{grid-column:1/-1;padding:4px 20px 14px 0}#lbs{margin:10px 20px 10px 0;grid-column:1}#lbn{grid-column:1;padding-bottom:20px}.lbp{grid-area:2/2/4/3;border:0;border-left:1.5px solid var(--line);border-top:1.5px solid var(--line);border-radius:14px 0 0 0}#lbt{padding:0 10px}
  .pal,.pal.two{display:flex;flex-wrap:wrap;overflow:visible;margin:0 -6px 10px;padding:0}#lbc{padding:14px 20px 30px}main.cust{max-width:min(860px,100%)}main.cust>:not(.stage){width:100%;max-width:520px;margin-left:auto;margin-right:auto}}
@media (max-height:640px) and (max-width:899px){#lb{grid-template-rows:auto minmax(0,1fr) auto 250px}#lbn{min-height:40px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="lb"><div class="lbh"><button class="ib" id="lbm" aria-label="Your levels">${mi('<path d="M4 6h16M4 12h16M4 18h16"/>')}</button><input id="lbname" maxlength="40" aria-label="Level name" autocomplete="off" spellcheck="false">
  <button class="ib" id="lbu" aria-label="Undo">${mi('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>')}</button><button class="ib" id="lbr" aria-label="Redo">${mi('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>')}</button><button class="big deal" id="lbgo">Play</button></div>
  <div id="lbs"><svg id="lbb" role="group" aria-label="The level’s board"></svg></div><div id="lbn" aria-live="polite"></div><div class="lbp"><div id="lbt"></div><div id="lbc"></div></div></div>
<div class="modal" id="lbl"><div class="card"><div class="th"><h2>Your levels</h2><button id="lblx" aria-label="Close">×</button></div><div id="lblist"></div></div></div>`);
document.title='Level builder';
$('cmenu').outerHTML='<button class="lk" id="lbrs">Restart</button><button class="lk" id="lbed">Edit</button>';
$('lbrs').onclick=()=>{G.idle();G.newGame()};$('lbed').onclick=edit;
$('lbgo').onclick=play;$('lbu').onclick=()=>step(-1);$('lbr').onclick=()=>step(1);$('lbm').onclick=openList;$('lbl').onclick=listClick;
$('lbt').onclick=click;$('lbc').onclick=click;
$('lbname').onchange=e=>{L.name=e.target.value.trim()||'My level';commit()};$('lbname').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
// your own colour: shown live while you pick, one Undo step when you're done
$('lbc').addEventListener('input',e=>{const k=e.target.dataset?.own;if(k){L.look[k]=e.target.value;paint();drawBoard()}});
$('lbc').addEventListener('change',e=>{if(e.target.dataset?.own)commit()});
$('lbb').addEventListener('keydown',e=>{const l=e.target.closest('[data-i]');if(l&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const i=+l.dataset.i;pickTray(i);$('lbb').querySelector(`[data-i="${i}"]`)?.focus()}});
addEventListener('keydown',e=>{
  if(!editing())return;const typing=e.target.matches?.('input'), m=e.metaKey||e.ctrlKey;
  if(e.key==='Escape'){if($('lbl').classList.contains('on'))return closeList();if(typing)return e.target.blur();if(drag)endDrag();brush=null;pickd=ci=-1;return draw()}
  if(typing||$('lbl').classList.contains('on'))return;
  if(m&&e.key.toLowerCase()==='z'){e.preventDefault();return step(e.shiftKey?1:-1)}
  if((e.key==='Backspace'||e.key==='Delete')&&pickd>=0){e.preventDefault();if(ci>=0){L.trays[pickd].c.splice(ci,1);ci=-1}else apply(pickd,{k:'x',v:'all'});commit()}});
addEventListener('hashchange',()=>{if(fromHash()){load(DB.cur);if(!editing())edit()}});
window.BUILDER={edit,play,get level(){return clone(L)}};
document.body.classList.add('lbe');document.querySelector('main').inert=true;
fromHash();load(DB.cur);
})();
