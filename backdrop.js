// What's behind it all (Dec 28 2026, Matt: grain): soft light that rolls past in coarse dots, like an old screen. One picture behind the whole page,
// also behind the goals and the buttons, and quieter around the board, so the coins lead. It draws one pixel per dot and lets the browser blow it up,
// eight times a second (a boss's a little more), so it costs next to nothing. A boss's room has its own light or weather in it (FX, Matt: the grain is good but not distinct enough).
// Which colours: the room or the boss the page says it is (html[data-mood], [data-room]).
// words = the line of text under the board: a boss's light is dimmer behind it, so it can always be read
window.makeBackdrop=(room,still,words)=>{
// [dark, light] for each room, and for a boss also the colour of its brightest dots; the page's own colour (--paper) is at the very top, where the phone's strip is
const TONES={
 0:['#33203c','#603751'], 1:['#0f081b','#392566'], 2:['#05161e','#0f3847'], 3:['#0c1218','#222a32'], 4:['#03040b','#192752'], 5:['#010106','#21194a'],
 frost:['#0b1c33','#1a5f7c','#3fae9a'], miser:['#1c1207','#86581a','#c9932f'], bees:['#221304','#7c470a','#b06c14'], mason:['#231011','#75392a','#a9694c'], vise:['#0d131d','#34455f','#b06a2c'],
 trick:['#0d0a18','#38356a','#6663a0'], conductor:['#081614','#2b5a52','#7fa89c'], toll:['#170c1e','#54305f','#7d6590'], twins:['#110d2c','#40368a','#7a78c4'], rot:['#12170a','#4a5c1f','#92a83c'],
 turnstile:['#081510','#1f5c42','#4b8426'], checker:['#150c1c','#553a63','#a8876a'], weaver:['#100a20','#47348a','#9382c8'], jester:['#190b15','#6a2c50','#b04a78'], thorn:['#1f060f','#6e1a33','#93304a'], fire:['#160705','#6e260d','#a8480f'], clock:['#0a0f26','#2c3a78','#a9823f']};
const DOT=3,STEP=.19; // DOT: px on the page; the light itself is worked out once every CELL dots (8, or 4 for a boss unless the screen is big) and smoothed in between
const BAYER=Array.from({length:16},(_,i)=>{const b=(x,y)=>(x*.5+y*y*.75)%1,x=i%4,y=i>>2;return b(x>>1,y>>1)*.25+b(x%2,y%2)});
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,u)=>a+(b-a)*u,soft=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
const cv=document.createElement('canvas'),g=cv.getContext('2d');cv.id='backdrop';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
const mix3=(a,b,u)=>a.map((v,q)=>mix(v,b[q],u));
const hash=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=soft(0,1,x-i),v=soft(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
// slow hills of light, 0–1; t in seconds
const roll=(x,y,t)=>{x=x*.42+t*.018;y=y*.42-t*.026;const a=x+.6*noise(x*1.3+t*.02,y*1.3+t*.02),b=y+.6*noise(x*1.3+7-t*.017,y*1.3+7-t*.017);return soft(.2,.8,.68*noise(a,b)+.32*noise(a*2.1+3,b*2.1+3))};
// ---- the bosses' light and weather (Dec 28 2026). fx(x, y, t, e) = how light it is there, 0–1. x, y = from the middle of the board, about 4 wide on a phone; e = the edges of the
// page {T, B, X}. Only soft light, no outlines or things; each moves in its own way, that's what tells them apart. It must also look right standing still (t = 20)
const PI=Math.PI,sin=Math.sin,cos=Math.cos,exp=Math.exp,abs=Math.abs,hyp=Math.hypot,bell=(v,w)=>exp(-(v/w)*(v/w)),frac=v=>v-Math.floor(v);
const fog=(x,y)=>.65*noise(x,y)+.35*noise(x*2.1+5,y*2.1+9);
// a beam from (a, b) in the direction w (0 = down), q = how wide it opens
const beam=(x,y,a,b,w,q)=>{const X=x-a,Y=y-b,f=X*sin(w)+Y*cos(w),o=X*cos(w)-Y*sin(w);return f<=0?0:bell(o,.12+f*q)};
// the slime's blobs, worked out once a picture: [x, y, size²]
let blobAt=-1,blobL=[];const blobs=(t,e)=>{if(t!==blobAt){blobAt=t;const H=e.B-e.T+2.4;blobL=Array.from({length:Math.max(7,Math.round(e.X*3.4))},(_,k)=>[(2*frac(hash(k,1)+k*.618)-1)*e.X+.22*sin(t*.4+k*2),e.B+1.2-frac(t*(.022+.016*hash(k,3))+hash(k,7))*H,(.34+.3*hash(k,5))**2])}return blobL};
const FX={
 // northern lights: curtains with a sharp hem below, fading upwards, in fine folds
 frost(x,y,t,e){let v=0;for(const [b,h,o,k] of [[e.T+2.1,2.2,0,1],[e.T+3.3,1.5,4,.7],[e.B-.7,1.5,9,.65]]){const hem=b+.42*sin(x*.9+t*.16+o)+.5*(noise(x*.8+t*.07+o,o)-.5),d=hem-y;if(d>-.25)v=Math.max(v,k*soft(-.25,.12,d)*exp(-Math.max(0,d)/h*1.5)*(.55+.6*noise(x*3.4+t*.22+o,t*.1)))}return v},
 // light thrown back by gold: a net of bright ripples that keeps closing and opening
 miser(x,y,t){const a=x+.5*noise(x*.9+t*.09,y*.9),b=y+.5*noise(x*.9+8,y*.9-t*.08),n=1-abs(2*noise(a*1.25+t*.07,b*1.25)-1),m=1-abs(2*noise(a*1.25-t*.06+20,b*1.25+t*.05)-1);return .1+1.3*(n*m)**2.3},
 // the hive breathes: a warm glow from the middle that swells and sinks
 bees(x,y,t){const u=.5+.5*sin(t*1.05),d=hyp(x,y*.72);return bell(d,1.7+1.5*u)*(.72+.3*u)+.14*fog(x*1.5,y*1.5+t*.1)},
 // sun through a gap: slanting beams, with brick dust rolling through them
 mason(x,y,t){const o=x*.82-y*.57+.12*sin(t*.13);let v=0;for(const [c,w,k] of [[-1.75,.42,.9],[-.35,.26,.65],[1.25,.55,1],[3.4,.4,.8],[-3.9,.5,.8]])v+=k*bell(o-c,w);return v*(.45+.75*fog(x*1.7+t*.16,y*1.7+t*.1))+.05},
 // the press: light from above and below that closes in, holds, and lets go
 vise(x,y,t,e){const p=frac(t/5.5),u=p<.45?soft(0,.45,p):p<.6?1:1-soft(.6,1,p),l=.7+2.1*u,d=Math.min(y-e.T,e.B-y);return soft(l+.5,l-.35,d)*(.42+.5*soft(l-.9,l,d))*(.85+.25*noise(x*3,y*3))},
 // one big moon's light, waxing and waning
 trick(x,y,t,e){const a=x,b=y-e.T*.42,d=hyp(a,b),q=2.05,p=t*.12,s=Math.sqrt(Math.max(0,1-(b/q)**2))*q,edge=cos(p)*s,lit=sin(p)>0?soft(edge-.45,edge+.45,a):soft(-edge+.45,-edge-.45,a);return soft(q+.18,q-.3,d)*lit*(.72+.25*fog(a*1.6+3,b*1.6))+.3*bell(d,3.1)*(.5-.5*cos(p))+.05},
 // steam: a leak lets go, a cloud climbs and thins out, then the next one
 conductor(x,y,t,e){let v=0;for(const [a,o,w] of [[-1.55,0,.16],[1.6,.5,-.16],[-4.6,.3,.1],[4.6,.8,-.1]]){const h=e.B+.2-y,f=frac(t/7+o)*9.5;if(h<=0||h>f+.3||h<f-5.6)continue;const u=bell(x-a-w*h-.25*sin(h*1.3+t*.5),.22+.2*h)*soft(f+.3,f-1,h)*soft(f-5.6,f-2.6,h);if(u>.02)v+=u*(.35+1.05*fog(x*2.2,y*2.2+t*1.2))*(1.15-.08*h)}return v+.05},
 // a searchlight that swings over
 toll(x,y,t,e){return .95*beam(x,y,-e.X*.75,e.B+.5,PI-.42*(1+1.05*sin(t*.5)),.15)+.6*beam(x,y,e.X*.8,e.B+.5,PI+.4*(1+1.05*sin(t*.37+2)),.11)+.05},
 // everything twice: glints that run outwards from the middle, the same on both sides
 twins(x,y,t){const a=abs(x),o=a*.9+y*.5,f=v=>{const p=frac(v);return bell(p-.5,.1)+.55*bell(p-.74,.045)};return .92*f(o/3.1-t*.12)*(.7+.3*noise(a*2,y*2))+.08},
 // spores: soft round specks that rise and sway, some near, some far
 rot(x,y,t){let v=.12*fog(x,y);for(const [q,s1,o] of [[1.15,.16,0],[.8,.1,30]]){const X=x/q+.18*sin(t*.35+y*.8+o),Y=y/q+t*s1,i=Math.floor(X),j=Math.floor(Y),z=hash(i+o,j);if(z>.42){const c=.3+.4*hash(i+o,j+50),k=.3+.4*hash(i+70+o,j),R=.17+.15*hash(i,j+o+9);v=Math.max(v,(.55+.45*sin(t*.8+z*40))*soft(R,R*.35,hyp(X-i-c,Y-j-k)))}}return v},
 // slime: slow blobs that come loose from below, like in a lava lamp
 turnstile(x,y,t,e){let v=1.25*exp(-Math.max(0,e.B-.35-y+.2*sin(x*1.6+t*.5))*1.7);for(const [X,Y,q] of blobs(t,e)){const a=x-X,b=(y-Y)*.8,d=a*a+b*b;if(d<2.2){const u=q/(d+.04);v+=.357*u*Math.sqrt(u)}}return soft(.25,1.15,v)},
 // one lamp over the table: its cone, swinging a little, and the pool of light below it
 checker(x,y,t,e){const w=.13*sin(t*.55),b=e.T-.6;return Math.min(1,.95*beam(x,y,0,b,w,.27)*(.72+.28*soft(e.T,e.T+3,y))*soft(e.B+.4,e.B-2.2,y)*(.85+.25*fog(x*1.4,y*1.4-t*.07))+.12*bell(hyp(x,y),3))+.03},
 // moonlight between the threads: a fan of thin rays from one corner, coming and going
 weaver(x,y,t,e){const X=x+e.X+.5,Y=y-e.T+.7,a=Math.atan2(X,Y),d=hyp(X,Y);return (.12+1.15*noise(a*17+t*.05,t*.14)**2.2*(.55+.6*noise(a*6-t*.06,3)))*exp(-d*.075)},
 // three coloured lamps that circle round each other (the colours change: HUES)
 jester(x,y,t,e){let v=.04;for(let k=0;k<3;k++){const w=t*.32+k*2.094,X=cos(w)*Math.min(e.X,3.6)*.75,Y=sin(w*1.0)*(e.B-e.T)*.36+.4;v=Math.max(v,soft(1.42,.7,hyp(x-X,y-Y))*.86)}return v},
 // red mist that creeps up from below and sinks again
 thorn(x,y,t,e){const h=e.B-y,l=2.5+.9*sin(t*.22)+2.1*(fog(x*.75+t*.11,y*.55-t*.05)-.5);return soft(l+1.1,l-1.5,h)*(.5+.75*fog(x*1.2-t*.14,y*1.9+t*.05))+.04},
 // heat: tongues of light that lick up from below
 // a pendulum's light: one wide beam from above that swings over and hangs a moment on each side
 clock(x,y,t,e){const w=.62*sin(t*1.25);return .8*beam(x,y,0,e.T-2.4,w,.13)*(.75+.4*fog(x*1.6,y*1.6))+.55*beam(x,y,0,e.T-2.4,-w*.5,.05)*.5+.06},
 fire(x,y,t,e){const h=e.B-y,n=noise(x*2.1+.25*sin(h*2+t*1.5),y*.95+t*1.35),m=noise(x*4.3+7,y*2+t*2.1);return soft(.1,1,1.28-h*.235+(n-.5)*1.25+(m-.5)*.4)}
};
// the Funhouse's lamps change colour, all together and slowly
const HUES={jester:[['#6a2c50','#b04a78'],['#1d5560','#3a96a0'],['#4a3080','#8560c8'],['#6b4a1c','#b08434']]};
let fxNow='',fxOld='',fxAt=-9e9; // which one it is, which one it was, and since when: they fade into each other
const fadeOf=now=>still?1:soft(0,700,now-fxAt);
// how light it is, in steps of tone: 4 is the brightest there is for a boss; a room keeps to 2.6
const lit=(k,x,y,t,e)=>k?Math.min(1,FX[k](x,y,t,e))*4:roll(x,y,t)*2.6;
// the Clock Tower counts down: beat(1–3) sends a red glow in from the edges, stronger each time, 0 = over. Without motion the red just stays
const RED=[222,64,40];let beatN=0,beatAt=-9e9,warm=0;
let img,px,light,now3=null,was='',hitAt=-9e9,last=0,timer=0;
function draw(now){
  const w=innerWidth,h=innerHeight,e=document.documentElement,W=Math.ceil(w/DOT),H=Math.ceil(h/DOT);if(!w||!h)return 0;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;cv.style.width=W*DOT+'px';cv.style.height=H*DOT+'px';img=g.createImageData(W,H);px=new Uint32Array(img.data.buffer);was=''}
  // the colours glide along when the room changes
  const mood=e.dataset.mood||'',T3=TONES[mood]||TONES[e.dataset.room]||TONES[1],to=[getComputedStyle(e).getPropertyValue('--paper').trim(),...T3,...(T3[2]?[]:[T3[1]])],goal=to.map(rgb),u=now3&&!still?1-Math.exp(-Math.min(200,now-last)/300):1;
  now3=goal.map((c,i)=>c.map((v,j)=>Math.abs(v-(now3?.[i][j]??v))<1?v:mix(now3[i][j],v,u)));const fx=FX[mood]?mood:'';if(fx!==fxNow){fxOld=fxNow;fxNow=fx;fxAt=was?now:-9e9}
  warm=still?beatN/3:mix(warm,beatN/3,1-Math.exp(-Math.min(200,now-last)/(beatN?160:420)));if(!beatN&&warm<.01)warm=0;
  const bt=(now-beatAt)/1000,swell=!beatN?0:still?.45:bt<.12?soft(0,.12,bt):Math.exp(-(bt-.12)*3.2),gliding=warm>0||now-fxAt<700||now3.some((c,i)=>c.some((v,j)=>v!==goal[i][j]));last=now;
  const b=room.getBoundingClientRect(),ox=b.width?b.left+b.width/2:w/2,oy=b.height?b.top+b.height*.53:h/2,s=b.width&&Math.min(b.width/4.1,b.height/5.2)||80,hit=still?9:(now-hitAt)/1000,key=[w,h,ox,oy,s,to,beatN].join();
  if(still&&key===was)return 0;was=key;
  const t=still?20:now/1000+20,CELL=(fxNow||fadeOf(now)<1)&&w*h<9e5?4:8,fade=fadeOf(now),E={T:-oy/s,B:(h-oy)/s,X:Math.max(ox,w-ox)/s},hb=words?.getBoundingClientRect(),hy=hb?.height?(hb.top+hb.bottom)/2:-999,hq=hb?.height/2+6||0,calm=y=>fxNow?1-.55*soft(hq+34,hq,Math.abs(y-hy)):1,nx=Math.ceil(W/CELL)+2,ny=Math.ceil(H/CELL)+2;if(light?.length!==nx*ny)light=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=(i*CELL*DOT-ox)/s,y=(j*CELL*DOT-oy)/s; // a merge sends a faint ring through it
    light[j*nx+i]=calm(j*CELL*DOT)*(fade<1?mix(lit(fxOld,x,y,t,E),lit(fxNow,x,y,t,E),fade):lit(fxNow,x,y,t,E))*mix(fxNow?.6:.5,1,soft(1,fxNow?2.6:3.2,Math.hypot(x,y*.8)))+(hit<1.4?(fxNow?.9:.31)*(1-hit/1.4)*Math.exp(-(((Math.hypot(x,y)-hit*6)*1.1)**2)):0)
      +(warm?beatN*.95*swell*calm(j*CELL*DOT)*soft(1,3.6,Math.hypot(x,y*.8)):0)}
  const tone=new Uint32Array(5),HU=HUES[fxNow],hu=HU&&t/9%HU.length,LT=[2,3].map(q=>HU&&fade===1?mix3(rgb(HU[hu|0][q-2]),rgb(HU[((hu|0)+1)%HU.length][q-2]),soft(.6,1,hu%1)):now3[q]);if(warm){LT[0]=mix3(LT[0],RED,warm*.45);LT[1]=mix3(LT[1],RED,Math.min(1,warm*1.6))}
  const steps=fxNow?[0,.3,.62,1]:[0,STEP,STEP*2,STEP*3];
  for(let y=0,o=0;y<H;y++){if(y<17)for(let k=0;k<5;k++){const c=[0,1,2].map(q=>Math.round(mix(now3[0][q],k===4?LT[1][q]:mix(now3[1][q],LT[0][q],steps[k]),soft(6,46,(y+.5)*DOT))));tone[k]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0}
    const j=Math.floor(y/CELL),v=y/CELL-j,r=(y%4)*4;
    for(let i=0;i*CELL<W;i++){const p=j*nx+i,a=mix(light[p],light[p+nx],v),d=(mix(light[p+1],light[p+nx+1],v)-a)/CELL;
      for(let q=0;q<CELL&&i*CELL+q<W;q++,o++)px[o]=tone[Math.min(fxNow||fade<1?4:3,Math.floor(a+d*q+1-BAYER[r+q%4]))]}}
  g.putImageData(img,0,0);return gliding||hit<1.4?40:fxNow?90:125}
const step=now=>{const ms=draw(now);timer=setTimeout(go,ms||400)},go=()=>{timer=0;requestAnimationFrame(step)};
addEventListener('resize',()=>{if(timer){clearTimeout(timer);go()}});go();
return {beat(n){beatN=n;if(n)beatAt=performance.now();if(timer){clearTimeout(timer);go()}},hit(){hitAt=performance.now();if(timer){clearTimeout(timer);go()}}}}; // ten coins became two
