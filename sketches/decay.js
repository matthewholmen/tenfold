// Decay, louder: a mock-up (Dec 30 2026). Three ways for the obstacle to show how close it is and what it does. Drawn inside the game's own room: decay.html loads
// decay-room.js, puts a few hooks in the copy and hands over the drawing tools (k). Everything is a solid thing on the pile; the numbers are always drawn after it.
// st[i] = {from, to, t}: how far tray i has got (0–2 moves), growing from one to the next. bite[i] = {t, old}: the third move, old = the pile as it was
window.makeDecay=k=>{
const {P,T,R,rr,pos,zOf,depth,shape,poly,gemRaw,tumble}=k,PI=Math.PI,cl=u=>Math.max(0,Math.min(1,u)),ease=u=>u*u*(3-2*u),seg=(e,a,b)=>cl((e-a)/(b-a)),back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
const hex=(a,b,t)=>'#'+[1,3,5].map(i=>{const p=parseInt(a.substr(i,2),16),q=parseInt(b.substr(i,2),16);return Math.round(p+(q-p)*t).toString(16).padStart(2,'0')}).join(''),rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
const MS=440,GROW=260,SWAP={shroom:170,rot:170,peel:0};
let look='now',cave=0,st={},bite={},cur=-1,cj=0;
const COL=()=>cave?{cap:[['#ff9a45','#c4552a'],['#ff7fae','#b03a6c'],['#ffc04d','#c47a1e']],spot:'#fff3d8',gill:'#f3e2bd',rot:'#46521a',fuzz:'#d9ee7a',dust:'214,238,122',skin:['#f3e6c4','#cdb98e']}
 :{cap:[['#f1e6fa','#a690c2'],['#e2d2f0','#9480b3'],['#f7eefc','#b29dcc']],spot:'#5b4675',gill:'#3a2a4d',rot:'#2a1d38',fuzz:'#cdb8e6',dust:'217,200,240',skin:['#f0e4f5','#b9a6cc']};
const now=()=>k.clock();
const level=i=>{const s=st[i];if(!s)return 0;const u=cl((now()-s.t)/GROW);return s.from+(s.to-s.from)*(s.to>s.from?back(u):ease(u))};
const biteAt=i=>{const b=bite[i];if(!b)return -1;const e=now()-b.t;return e<0?-1:e<MS?e:-1};
const nervous=i=>st[i]?.to===2&&!bite[i]?Math.sin(now()/115)*Math.max(0,Math.sin(now()/520)):0; // one move left: it can't keep still
const vis=t=>{const {d}=k.vars();return Math.cos(t)*d[0]+Math.sin(t)*d[1]}, lit=t=>{const {r}=k.vars();return cl((Math.cos(t)*r[0]+Math.sin(t)*r[1]+.8)/1.3)};

// ==== 1 MUSHROOMS: shelves of fungus grow out of the side of the pile. More and bigger with every move; at the third they burst and the pile sags
// one shelf: a half dome that sticks out at height z in direction t, q wide
function shelf(x,y,z,t,q,c,C){if(q<.03)return;const m=rr(t,.95),X=x+Math.cos(t)*m,Y=y+Math.sin(t)*m,arc=(w,h,o=0)=>{const l=[];for(let s=0;s<=10;s++){const a=t-PI/2+s*PI/10;l.push(P(X+Math.cos(a)*w+Math.cos(t)*o,Y+Math.sin(a)*w+Math.sin(t)*o,h))}return l};
  const H=q*.62;poly(arc(q*.82,z-q*.16),C.gill,1.2);poly(arc(q,z),c[1],2.2);
  for(let s=1;s<=5;s++){const u=s/5;poly(arc(q*Math.sqrt(1-u*u*.86),z+H*u),hex(c[1],c[0],u),0)}
  const {g,S1}=k.vars(),dot=(a,o,w)=>{const [A,B]=P(X+Math.cos(t+a)*q*o,Y+Math.sin(t+a)*q*o,z+H*(1-o*.55));shape(()=>g.ellipse(A,B,S1*q*w,S1*q*w*.75,0,0,7),C.spot,0)};
  if(q>.07){dot(.15,.42,.17);dot(-.85,.66,.12);dot(.95,.7,.1)}}
// where they come: four sides, so whichever way you look there are two, beside the number and never on it. [side, how high, when, how big]
const SHELVES=[];for(let s=0;s<4;s++)SHELVES.push([s,.62,0,1],[s,.2,1,.95],[s,.92,1,.7]);
function shrooms(i,x,y,z0,n){const C=COL(),e=biteAt(i),l=e>=0?2:level(i),H=n*T,w=1+.09*nervous(i),pop=e<0?1:e<110?1+.4*ease(e/110):Math.max(0,1.4*(1-seg(e,110,190)));
  if(l<=.01||pop<=0)return;const L=SHELVES.map(([s,h,at,q],m)=>({t:s*PI/2+(rnd(m+i*7)-.5)*.42,h:Math.max(.05,h*H-.04),q:(at?.165*Math.max(0,l-1):.135*Math.min(1.1,l)+.05*Math.max(0,l-1))*q*w*pop,c:C.cap[(s+m)%3]})).filter(o=>vis(o.t)>.02);
  for(const o of L.sort((a,b)=>a.h-b.h))shelf(x,y,z0+o.h,o.t,o.q*Math.min(1,vis(o.t)*2.4),o.c,C)}
// the spores: one soft ring that rolls out from under the pile, no specks
function dust(i,x,y,z0){const e=biteAt(i);if(e<110)return;const {g,S1}=k.vars(),u=seg(e,110,MS),q=.42+.38*(1-(1-u)**2),c=COL().dust;for(const [w,a] of [[.3,.22],[.17,.34]]){g.beginPath();for(let s=0;s<=24;s++){const t=s*PI/12,m=q*(1+.05*Math.sin(s*2.6));g[s?'lineTo':'moveTo'](...P(x+Math.cos(t)*m,y+Math.sin(t)*m,z0+.06+.12*u))}g.closePath();g.strokeStyle=`rgba(${c},${a*(1-u)*1.7})`;g.lineWidth=S1*w*(1-.4*u);g.stroke()}}

// ==== 2 THE ROT CLIMBS: the colour goes out of the coins from the bottom up. At the third move it takes the top one, the pile caves in and comes back a number lower
const tide=(i,n)=>{const e=biteAt(i),l=level(i);if(e>=0)return e<SWAP.rot?n*(.72+.28*ease(seg(e,0,100))):n;return n*(l<=1?.36*l:.36+.36*(l-1))+.12*nervous(i)*(l>1?1:0)};
const fade=i=>{const e=biteAt(i);return e<SWAP.rot?1:1-ease(seg(e,SWAP.rot+20,MS))};
function tone(K){if(look!=='rot'||cur<0)return K;const n=k.vars().VW.slots[cur].length,L=tide(cur,n),u=cl(L-cj+.02)*fade(cur);if(u<.02)return K;const c=COL().rot;return K.map((q,m)=>hex(q,m===3?hex(c,'#ffffff',.25):m===0?hex(c,'#ffffff',.1):c,u*(m===3?.7:.84)))}
function creep(i,x,y,z0,n,q){const L=tide(i,n),a=fade(i);if(L<.05)return;const {g,S1}=k.vars(),C=COL(),z=z0+Math.min(L,n)*T*q,A=[];g.globalAlpha=a;
  const {d}=k.vars(),mid=Math.atan2(d[1],d[0]);
  if(L<n-.02){const N=26,up=[],dn=[];for(let s=0;s<=N;s++){const t=mid-PI/2+s*PI/N,m=Math.round(t*13/PI*2),h=s%2?.03+.13*rnd(m*3+i):-.01;up.push(P(x+Math.cos(t)*rr(t),y+Math.sin(t)*rr(t),Math.min(z+h,z0+n*T*q)));dn.unshift(P(x+Math.cos(t)*rr(t),y+Math.sin(t)*rr(t),z-.035))}poly(up.concat(dn),C.rot,0);shape(()=>up.forEach((q,s)=>s?g.lineTo(...q):g.moveTo(...q)),0,S1*.028,C.fuzz)}
  // fuzz: a few pale tufts on what has gone
  for(let s=0;s<34;s++){const t=s*PI*2/34+.2*rnd(s),h=(.08+.84*rnd(s*7+i))*L*T*q;if(vis(t)<.25||Math.abs(Math.sin(t-mid))<.36)continue;const [X,Y]=P(x+Math.cos(t)*rr(t),y+Math.sin(t)*rr(t),z0+h),w=S1*(.018+.03*rnd(s+3));shape(()=>g.ellipse(X,Y,w,w*.8,0,0,7),C.fuzz,0)}
  g.globalAlpha=1}

// ==== 3 IT PEELS: the coins' outside comes off in strips. Underneath is already the colour they are about to be. At the third move the whole skin drops and the top coin's old face pops off
const lower=v=>Math.max(1,v-1),peelOf=(i,f)=>{const l=level(i),two=f%4===0;return (two?.46*Math.min(1,l)+.34*Math.max(0,l-1):.62*Math.max(0,l-1))+(l>1?.035*nervous(i)*(two?1:-1):0)};
function strip(x,y,z0,c,f,u,fall){const {g}=k.vars(),a=f*PI/4,H=c.length*T,p=H*(1-u),ro=.15+.03*(f%3),TH=2.5,C=COL(),ca=Math.cos(a),sa=Math.sin(a);
  const at=(s,v)=>{const b=a+s*PI/8;let o=.012,z=v,th=0;if(v>p){const q=v-p;th=Math.min(q/ro,TH);o+=ro*(1-Math.cos(th));z=p+ro*Math.sin(th);const m=q-ro*TH;if(m>0){o+=m*Math.sin(TH);z+=m*Math.cos(TH)}}o+=.42*fall;z=Math.max(.01,z-H*.9*fall*fall);return [...P(x+Math.cos(b)*R+ca*o,y+Math.sin(b)*R+sa*o,z0+z),th]};
  g.globalAlpha=1-fall*fall;const N=c.length*3,L=[],Q=[];for(let s=0;s<N;s++){const v0=s*T/3,v1=(s+1)*T/3,A=at(-1,v0),B=at(1,v0),D=at(1,v1),E=at(-1,v1),K=gemRaw(c[Math.floor(s/3)]),t=(A[2]+E[2])/2;poly([A,B,D,E],t>1.25?hex(C.skin[1],C.skin[0],lit(a)):hex(hex(K[2],K[1],lit(a)),K[0],Math.min(.6,t*.5)),0);if(!s){L.push(A);Q.push(B)}L.push(E);Q.push(D)}
  poly(L.concat(Q.reverse()),0,1.7);g.globalAlpha=1}
function peel(i,x,y,z0,c){const e=biteAt(i),n=c.length,F=[...Array(8).keys()].filter(f=>vis(f*PI/4)>.03).sort((a,b)=>vis(a*PI/4)-vis(b*PI/4));
  if(e>=0){const old=bite[i].old;for(const f of F){const w=seg(e,(f%3)*35,(f%3)*35+300);if(w<1)strip(x,y,z0,old,f,.8,w)}return}
  for(const f of F){if(f%2)continue;const u=peelOf(i,f);if(u<.02)continue;const a=f*PI/4;
    for(let j=0;j<n;j++){const v0=Math.max(j*T,n*T*(1-u)),v1=(j+1)*T;if(v1<=v0)continue;const K=gemRaw(lower(c[j])),q=(s,v)=>P(x+Math.cos(a+s*PI/8)*R,y+Math.sin(a+s*PI/8)*R,z0+v);poly([q(-1,v0),q(1,v0),q(1,v1),q(-1,v1)],hex(K[2],K[1],lit(a)),0)}
    strip(x,y,z0,c,f,u,0)}}

return {
  set(l,c){look=l;cave=c;st={};bite={};cur=-1},
  // tray i goes to step n (0–2) after ms
  step(i,n,ms=0){st[i]={from:st[i]?.to||0,to:n,t:now()+ms};k.go()},
  // the third move. Gives back when the pile has to become the new one
  bite(i,old){bite[i]={t:now(),old:old.slice()};if(look!=='now')st[i]={from:0,to:0,t:0};k.go();return SWAP[look]||0},
  look:()=>look, at(i,j){cur=i;cj=j}, tone,
  sq(i){const e=biteAt(i);if(e<0||look==='now')return 1;if(look==='peel')return 1;const D=look==='rot'?.5:.3,S=SWAP[look];return e<S?1-D*ease(seg(e,look==='rot'?70:100,S)):1-D*Math.exp(-(e-S)/62)*Math.cos((e-S)/38)},
  under(i,x,y,z0){if(look==='shroom')dust(i,x,y,z0)},
  over(i,x,y,z0,c){if(!c.length)return;if(look==='shroom')shrooms(i,x,y,z0,c.length);if(look==='rot')creep(i,x,y,z0,c.length,this.sq(i));if(look==='peel')peel(i,x,y,z0,c)},
  items(l){if(look==='peel')for(const i in bite){const e=biteAt(i);if(e<0)continue;const {g,r,d}=k.vars(),[x,y]=pos(+i),n=bite[i].old.length,u=e/MS,z=zOf(+i)+n*T;l.push([depth(x,y)+.6,()=>{g.globalAlpha=Math.min(1,(1-u)*3);tumble(bite[i].old.at(-1),x+(r[0]*.75+d[0]*.1)*u,y+(r[1]*.75+d[1]*.1)*u,z+T/2+2.2*u*(1-u)-.35*u*u,-d[0],-d[1],-PI*1.15*u);g.globalAlpha=1}])}},
  busy(){const t=now();for(const i in bite)if(t>bite[i].t+MS)delete bite[i];return Object.keys(bite).length>0||Object.values(st).some(s=>t<s.t+GROW||s.to===2&&look!=='now')}
}};
