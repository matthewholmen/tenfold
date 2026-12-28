// What's behind it all (Dec 28 2026, Matt: grain): soft light that rolls past in coarse dots, like an old screen. One picture behind the whole page,
// also behind the goals and the buttons, and quieter around the board, so the coins lead. It draws one pixel per dot and lets the browser blow it up,
// eight times a second, so it costs next to nothing. Which colours: the room or the boss the page says it is (html[data-mood], [data-room]).
window.makeBackdrop=(room,still)=>{
// [dark, light] for each room and boss; the page's own colour (--paper) is at the very top, where the phone's strip is
const TONES={
 0:['#33203c','#603751'], 1:['#0f081b','#392566'], 2:['#05161e','#0f3847'], 3:['#0c1218','#222a32'], 4:['#03040b','#192752'], 5:['#010106','#21194a'],
 frost:['#0d1f36','#194965'], miser:['#1f1409','#533713'], bees:['#241506','#603909'], mason:['#251112','#5c2a21'], vise:['#101620','#2d384d'],
 trick:['#100c18','#33284c'], conductor:['#0b1917','#21453f'], toll:['#1a0e21','#482551'], twins:['#130f2f','#352c72'], rot:['#14190b','#3a461b'],
 turnstile:['#0b1813','#1f4739'], checker:['#180e21','#412a56'], weaver:['#120b23','#342460'], jester:['#1b0c16','#4e263e'], thorn:['#230812','#631b33'], fire:['#190a08','#5e2412']};
const DOT=3,CELL=8,STEP=.19; // DOT: px on the page; the light itself is worked out once every CELL dots and smoothed in between
const BAYER=Array.from({length:16},(_,i)=>{const b=(x,y)=>(x*.5+y*y*.75)%1,x=i%4,y=i>>2;return b(x>>1,y>>1)*.25+b(x%2,y%2)});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,u)=>a+(b-a)*u,soft=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.id='backdrop';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const hash=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=soft(0,1,x-i),v=soft(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
// slow hills of light, 0–1; t in seconds
const roll=(x,y,t)=>{x=x*.42+t*.018;y=y*.42-t*.026;const a=x+.6*noise(x*1.3+t*.02,y*1.3+t*.02),b=y+.6*noise(x*1.3+7-t*.017,y*1.3+7-t*.017);return soft(.2,.8,.68*noise(a,b)+.32*noise(a*2.1+3,b*2.1+3))};
let img,px,light,now3=null,was='',hitAt=-9e9,last=0,timer=0;
function draw(now){
  const w=innerWidth,h=innerHeight,e=document.documentElement,W=Math.ceil(w/DOT),H=Math.ceil(h/DOT);if(!w||!h)return 0;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.width=W*DOT+'px';cv.style.height=H*DOT+'px';img=g.createImageData(W,H);px=new Uint32Array(img.data.buffer);was=''}
  // the colours glide along when the room changes
  const to=[getComputedStyle(e).getPropertyValue('--paper').trim(),...(TONES[e.dataset.mood]||TONES[e.dataset.room]||TONES[1])],goal=to.map(rgb),u=now3&&!still?1-Math.exp(-Math.min(200,now-last)/300):1;
  now3=goal.map((c,i)=>c.map((v,j)=>Math.abs(v-(now3?.[i][j]??v))<1?v:mix(now3[i][j],v,u)));const gliding=now3.some((c,i)=>c.some((v,j)=>v!==goal[i][j]));last=now;
  const b=room.getBoundingClientRect(),ox=b.width?b.left+b.width/2:w/2,oy=b.height?b.top+b.height*.53:h/2,s=b.width&&Math.min(b.width/4.1,b.height/5.2)||80,hit=still?9:(now-hitAt)/1000,key=[w,h,ox,oy,s,to].join();
  if(still&&key===was)return 0;was=key;
  const t=still?20:now/1000+20,nx=Math.ceil(W/CELL)+2,ny=Math.ceil(H/CELL)+2;if(light?.length!==nx*ny)light=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=(i*CELL*DOT-ox)/s,y=(j*CELL*DOT-oy)/s; // a merge sends a faint ring through it
    light[j*nx+i]=roll(x,y,t)*mix(.5,1,soft(1,3.2,Math.hypot(x,y*.8)))+(hit<1.4?.12*(1-hit/1.4)*Math.exp(-(((Math.hypot(x,y)-hit*6)*1.1)**2)):0)}
  const tone=new Uint32Array(4);
  for(let y=0,o=0;y<H;y++){if(y<17)for(let k=0;k<4;k++){const c=[0,1,2].map(q=>Math.round(mix(now3[0][q],mix(now3[1][q],now3[2][q],k*STEP),soft(6,46,(y+.5)*DOT))));tone[k]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0}
    const j=Math.floor(y/CELL),v=y/CELL-j,r=(y%4)*4;
    for(let i=0;i*CELL<W;i++){const p=j*nx+i,a=mix(light[p],light[p+nx],v)*2.6,d=(mix(light[p+1],light[p+nx+1],v)*2.6-a)/CELL;
      for(let q=0;q<CELL&&i*CELL+q<W;q++,o++)px[o]=tone[Math.min(3,Math.floor(a+d*q+1-BAYER[r+q%4]))]}}
  g.putImageData(img,0,0);return gliding||hit<1.4?40:125}
const step=now=>{const ms=draw(now);timer=setTimeout(go,ms||400)},go=()=>{timer=0;requestAnimationFrame(step)};
addEventListener('resize',()=>{if(timer){clearTimeout(timer);go()}});go();
return {hit(){hitAt=performance.now();if(timer){clearTimeout(timer);go()}}}}; // ten coins became two
