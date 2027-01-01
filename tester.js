// The test with friends (Dec 29 2026, notes/user-test.md): opened with ?test the game asks for a name once, then writes what happens to Matt's Google Sheet.
// Without that link nothing here runs and nothing is sent. ?test=family = the same with a group. window.TESTER is there only while someone takes part.
// It only watches: index.html tells it the state after every save (see), and moves, deals and the Guide as they happen.
(()=>{
const SHEET='https://script.google.com/macros/s/AKfycbxZpr1F4O78TfqAA7yonj5RP1Yw-SJaEuWMxzIj0cHQ1bShRClR1-DG20oFPBT4yHX-4Q/exec'; // the web app link of tools/tester-sheet.gs. Empty = live never asks; dev does, and keeps the rows until there is a link
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname), KEY=PFX+'test', GAP=6e5, IDLE=6e4, MAX=2000, PART=60;
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const link=SHEET||LOCAL&&get('testsheet')||'', q=/[?&]test(?:=([\w-]{1,20}))?(?:&|$)/.exec(location.search);
if(window.claude||DEV&&/[?&](build|sheet)\b/.test(location.search)||!link&&!DEV&&!PREVIEW)return;
let me=get(KEY);if(me?.no||!me&&!q)return; // said no, or never had the link
if(q)document.querySelector('link[rel=manifest]')?.remove(); // so an icon on the home screen opens this link too: on an iPhone it has saves of its own

const day=t=>{const d=new Date(t), p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
const UA=navigator.userAgent, kind=/iPhone/.test(UA)?'iPhone':/iPad/.test(UA)||/Mac/.test(UA)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(UA)?'Android':/Mac/.test(UA)?'Mac':/Windows/.test(UA)?'Windows':'Other';
const device=()=>`${kind} ${innerWidth}×${innerHeight}${matchMedia('(display-mode:standalone)').matches||navigator.standalone?', home screen':''}`;

// time counts while the game is in view, and a pause counts for a minute at most
let last=Date.now(), part=0, mode='', away=0, gone=false;
function tick(){const n=Date.now(), d=document.hidden||gone?0:Math.min(IDLE,n-last);last=n;if(!me)return;part+=d;const c=me.cur[mode];if(c&&!c.over)c.ms+=d}
const keep=()=>put(KEY,me);
// one row. at = the level it's about
function log(ev,at,more){
  if(!me)return;const n=++me.n, l=get(KEY+'q')||[];
  l.push({n,t:Date.now(),ev,m:at?.name||'',ch:at?.ch||'',lv:at?.lv||'',w:at?.what||'',s:at&&at.ms!=null?Math.round(at.ms/1e3):'',mv:at?.mv??'',dl:at?.dl??'',g:at?.gold??'',d:'',v:me.visits,...more});
  put(KEY+'q',l.slice(-MAX));keep();soon()}

// sending: the oldest rows first, and they stay until the sheet says it has them. A row that arrives twice is dropped there (n)
let timer=0, busy=false;
const soon=(ms=4000)=>{clearTimeout(timer);timer=setTimeout(send,ms)};
async function send(leaving){
  const l=(get(KEY+'q')||[]).slice(0,PART);if(!link||!me||!l.length||busy&&!leaving)return;
  if(!leaving)busy=true;let ok=false;
  try{const r=await fetch(link,{method:'POST',keepalive:!!leaving,headers:{'Content-Type':'text/plain'}, // plain text: a Google script can't answer the question a browser asks first for JSON
      body:JSON.stringify({id:me.id,name:me.name,group:me.group,dev:device(),site:PREVIEW?'preview':DEV?'dev':'live',ver:day(document.lastModified),rows:l})});ok=(await r.json()).ok===1}catch(e){}
  if(!leaving)busy=false;
  if(ok)put(KEY+'q',(get(KEY+'q')||[]).filter(x=>x.n>l.at(-1).n));
  if((get(KEY+'q')||[]).length)soon(ok?500:3e4)}

function open(){me.visits++;part=0;last=Date.now();gone=false;log('Opened the game')}
function leave(){if(!me||gone)return;tick();gone=true;away=Date.now();log('Left',{...me.cur[mode],ms:part});part=0;send(1)}
function back(){if(!me||!gone)return;gone=false;last=Date.now();if(last-away>GAP)open()}
document.addEventListener('visibilitychange',()=>document.hidden?leave():back());
addEventListener('pagehide',leave);addEventListener('pageshow',e=>{if(e.persisted)back()});addEventListener('online',()=>soon(500));
addEventListener('pointerdown',()=>tick(),{passive:true,capture:true});

// st = where the game is now: {k: mode, name, g: game, u: which level (a higher one = the one before is done), ch, lv, what, over, win, why, n: merges, rv: revives, won, gold}
function see(st){
  if(!me)return;tick();mode=st.k;let c=me.cur[st.k];
  const begin=ev=>{c=me.cur[st.k]={...st,ms:0,mv:0,dl:0,over:0};log(ev,{...c,ms:null,mv:'',dl:''})};
  if(!c||c.g!==st.g)begin(!c||!st.ch?'Started':c.over&&c.ch===st.ch?'Tried again':'New game'); // chapter 1 again after a loss is a new game to the rules
  else if(st.u>c.u){log('Level done',{...c,gold:st.gold});begin('Started')}
  else if(st.u<c.u||c.over&&!st.over&&st.rv<=c.rv||!c.over&&st.n<c.n)begin(c.over?'Tried again':'Restarted');
  else if(c.over&&!st.over){c.over=0;log('Kept going',{...c,gold:st.gold})}
  if(st.won&&!c.won)log('Finished',{...c,gold:st.gold});
  Object.assign(c,{n:st.n,rv:st.rv,gold:st.gold,won:st.won});if(!c.what)c.what=st.what;
  if(st.over&&!c.over){c.over=1;log(st.win?'Won':'Lost',c,{d:st.why||''})}
  keep()}

function ask(pics){
  if(me)return;
  const e=document.createElement('div'), t=document.getElementById('title');e.className='modal bset on';e.id='tstr';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-labelledby','tstrh');
  const [face,bite]=pics||[]; // Nibble, and Nibble with its mouth shut: it chews on every letter
  e.innerHTML=`<style>#tstr{z-index:60;text-align:center}#tstr form{align-items:center;justify-content:center;gap:0;max-width:352px;text-align:center}
#tstrp{position:relative;width:124px;height:124px;flex:none;animation:tstrin .6s cubic-bezier(.3,1.5,.5,1) both}#tstrp .ico{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:contain}#tstrp .ico+.ico,#tstrp.bite .ico{visibility:hidden}#tstrp.bite .ico+.ico{visibility:visible}
@keyframes tstrin{from{transform:translateY(-24px) scale(.9)}}
#tstr h1{margin:0;font-size:52px;font-weight:800;letter-spacing:-.03em;line-height:1}#tstr h2{margin:20px 0 10px;font-size:24px;line-height:1.1}#tstr p{margin:14px 0 0;font-size:14px;line-height:1.4;color:var(--mute);text-wrap:balance}
#tstr input{width:100%;height:56px;flex:none;box-sizing:border-box;padding:0 16px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font-family:inherit;font-size:20px;font-weight:700;text-align:center}#tstr input:focus{outline:3px solid var(--sun)}
#tstr .big{width:100%;height:56px;flex:none;margin:12px 0 0}#tstr .big:disabled{opacity:.45}#tstrn{height:44px;flex:none;margin-top:4px;border:0;background:none;color:var(--mute);font-family:inherit;font-size:15px;font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
@media (max-height:620px){#tstrp{width:96px;height:96px}#tstr h1{font-size:44px}#tstr h2{margin:14px 0 8px;font-size:22px}#tstr p{margin-top:12px}#tstr input,#tstr .big{height:52px}}</style>
<form class="bsc"><div id="tstrp" aria-hidden="true">${face||''}${bite||''}</div><h1>${NAME}</h1><h2 id="tstrh">What’s your name?</h2>
<input id="tstri" maxlength="24" autocomplete="given-name" autocapitalize="words" spellcheck="false" enterkeyhint="go" aria-labelledby="tstrh"><button class="big deal" disabled>Play</button>
<p>You’re one of the first to try it. Thanks for helping! Matt will see your name, how you play, for how long, and on what kind of device. Nothing else.</p><button type="button" id="tstrn">Play without sharing</button></form>`;
  document.body.append(e);t.inert=true;
  const i=e.querySelector('input'), go=e.querySelector('.big'), shut=()=>{e.remove();t.inert=false;document.getElementById('tgo2')?.focus({preventScroll:true})};
  e.addEventListener('keydown',x=>x.stopPropagation()); // letters are trays' keys in the game
  let chew=0;i.oninput=()=>{go.disabled=!i.value.trim();const p=e.querySelector('#tstrp').classList;p.add('bite');clearTimeout(chew);chew=setTimeout(()=>p.remove('bite'),110)};
  e.querySelector('form').onsubmit=x=>{x.preventDefault();const name=i.value.trim().slice(0,24);if(!name)return;
    me={id:Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4),name,group:q?.[1]||'',n:0,visits:0,cur:{}};i.blur();shut();open()};
  e.querySelector('#tstrn').onclick=()=>{put(KEY,{no:1});window.TESTER=null;shut()};
  i.focus({preventScroll:true})}

window.TESTER={see,ask,forget(){me=null}, // or leaving the page writes it back
  move(){const c=me?.cur[mode];if(c)c.mv++},deal(){const c=me?.cur[mode];if(c)c.dl++},say:(ev,d)=>log(ev,me?.cur[mode]&&{...me.cur[mode],ms:null,mv:'',dl:''},{d:d||''})};
if(me)open();
})();
