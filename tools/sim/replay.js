// Seeded replay: same seed + same scripted taps → state trace. Run on old and new page, compare.
(async()=>{
const SEED=window.__seed||12345, STEPS=window.__steps||300;
let a=SEED;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const st0=window.__st0||(window.__st0=window.setTimeout);window.setTimeout=(f,ms)=>st0(f,0);

const w=ms=>new Promise(r=>st0(r,ms));
const g=()=>JSON.parse(localStorage.getItem('coinsort.v3'));
document.getElementById('yes').click();await w(30);
const V=x=>{const k=Math.floor(Math.abs(x)/1000);return k===9?0:Math.abs(x)%1000};
const top=s=>{for(let p=s.length-1;p>=0;p--){const v=V(s[p]);if(v)return v}return 0};
const lane=i=>document.querySelector(`.lane[data-i="${i}"]`);
const click=i=>lane(i)?.dispatchEvent(new MouseEvent('click',{bubbles:true}));
const trace=[];
for(let n=0;n<STEPS;n++){
  let s=g();if(s.over)break;
  if(s.shop){const o=s.shop.offers.findIndex((k,j)=>true);document.querySelector('[data-o="0"]')?.click();await w(5);document.getElementById('shopgo').click();await w(20);s=g()}
  // scripted player: pour a smaller top run onto a bigger matching one; else unbury onto an empty groove; else deal
  const N=s.slots.length;let mv=null;
  const openSet=new Set([...document.querySelectorAll('.lane[data-i]')].map(e=>+e.dataset.i));
  const ok=i=>openSet.has(i)&&!(s.ice[i]>0);
  const run=A=>{let k=0;const t=top(A);while(k<A.length&&(V(A[A.length-1-k])===t||!V(A[A.length-1-k])))k++;return k};
  for(let f=0;f<N&&!mv;f++)for(let t=0;t<N&&!mv;t++){
    if(f===t||!ok(f)||!ok(t))continue;const A=s.slots[f],B=s.slots[t];if(!A.length||B.length>=10)continue;
    if(B.length&&top(B)===top(A)&&(run(B)>run(A)||run(B)===run(A)&&t<f))mv=[f,t];}
  for(let f=0;f<N&&!mv;f++)for(let t=0;t<N&&!mv;t++){
    if(f===t||!ok(f)||!ok(t))continue;const A=s.slots[f],B=s.slots[t];
    if(!B.length&&A.length>run(A))mv=[f,t];}
  if(mv&&n%8!==7){click(mv[0]);await w(2);click(mv[1]);}
  else if(n%11===10&&Object.values(s.items||{}).some(x=>x>0)){
    const k=Object.keys(s.items).find(k=>s.items[k]>0);if(k){document.querySelector(`[data-it="${k}"]`)?.click();await w(2);const t=[...openSet].find(i=>s.slots[i].length&&!(s.ice[i]>0));if(t!=null)click(t);}}
  else{document.getElementById('deal').click()}
  await w(40);
  trace.push(localStorage.getItem('coinsort.v3'));
}
window.__trace=trace;window.__done=true;
})();
