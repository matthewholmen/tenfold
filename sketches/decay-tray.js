// The Decay tray itself, a mock-up (Dec 30 2026): three trays that belong with the rot that climbs the pile. decay-tray.html loads dev/room.js, puts a few hooks in the copy
// and hands over the drawing tools. side() = one side of the block, top() = what the pile stands on (its height stays .16 over the slab)
window.DT=(()=>{let look='climb',now=()=>false;const rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)},PI=Math.PI;
// [light side, dark side] of the rot, its pale edge, the wood
const COL=cave=>cave?{rot:['#46521a','#2f3911'],deep:'#1c2209',top:['#5d6b26','#46521a','#2f3911'],edge:'#d9ee7a',wood:['#7a5534','#4a301e'],bark:'#2c1a10',ring:['#c99a63','#8a5a35','#5a3820'],line:'#7a4d2c',cap:[['#ff9a45','#c4552a'],['#ff7fae','#b03a6c']],gill:'#f3e2bd'}
 :{rot:['#2f2140','#1b1029'],deep:'#0d0716',top:['#43324f','#2f2140','#1b1029'],edge:'#d5c2ec',wood:['#5b4660','#352642'],bark:'#1a1026',ring:['#a98fae','#6b5272','#43304d'],line:'#5b4464',cap:[['#f1e6fa','#a690c2'],['#e2d2f0','#9480b3']],gill:'#3a2a4d'};
const line=(g,l)=>()=>l.forEach((p,j)=>g[j?'lineTo':'moveTo'](...p));
const tufts=(f,n,s,w,y0,y1,c,ok=()=>true)=>{for(let j=0;j<n;j++){const x=.06+rnd(s+j*3)*(w-.12),y=y0+rnd(s*2+j*7+1)*(y1-y0),q=.014+.024*rnd(j+s);if(ok(x,y))f.dot(x,y,q,c,0)}};
const SIDE={
 // the rot climbs the block just as it climbs the coins: teeth from the ground up
 climb({g,k,w,h,c,F,clip,whole,base,S},C){base();const up=[],N=9;for(let j=0;j<=N;j++){const x=j*w/N,b=h*(.6+.14*Math.sin(j*1.1+k*2));up.push([x,b+(j%2?.1+.17*rnd(j*3+k):-.06)])}
  clip(k,whole,()=>F(k,0,f=>{f.path(()=>{g.moveTo(0,-.1);up.forEach(p=>g.lineTo(...p));g.lineTo(w,-.1);g.closePath()},c(...C.rot),0);f.path(line(g,up),0,S*.05,c(C.edge,C.edge));
    f.path(()=>{g.moveTo(0,-.1);up.forEach(([x,y],j)=>g.lineTo(x,y*.42+(j%2?.07:0)));g.lineTo(w,-.1);g.closePath()},C.deep,0);tufts(f,26,k*9+2,w,.04,h*.62,C.edge)}))},
 // eaten through: holes with nothing behind them, rot round their rims
 eaten({g,k,w,h,c,F,clip,whole,base,S},C){base();const HO=[[[.3,.86,.25],[.86,.4,.31],[.24,.2,.14],[.93,.98,.13]],[[.78,.84,.27],[.28,.42,.29],[.9,.24,.13],[.2,.98,.12]]][k%2];
  const ring=([x,y,q],s,o=0)=>()=>{for(let j=0;j<14;j++){const a=j*PI/7,m=(q+o)*(1+(j%2?.13:-.07)+.1*(rnd(s*5+j)-.5));g[j?'lineTo':'moveTo'](x*w+m*Math.cos(a),y*h+m*Math.sin(a))}g.closePath()};
  clip(k,whole,()=>{F(k,0,f=>HO.forEach((o,s)=>f.path(ring(o,s+k,.09),c(...C.rot),0)));HO.forEach((o,s)=>{F(k,0,f=>f.path(ring(o,s+k),C.deep,S*.045,c(C.edge,C.edge)));clip(k,ring(o,s+k),()=>F(k,.12,f=>f.path(ring(o,s+k),'#000000',0)))});F(k,0,f=>tufts(f,16,k*5+4,w,.05,h-.08,C.edge,(x,y)=>HO.every(([a,b,q])=>Math.hypot(x-a*w,y-b*h)>q+.05)))})},
 // a rotten stump: bark with deep grooves, shelves of mushrooms on it
 stump({g,k,w,h,c,F,clip,raise,whole,S},C){F(k,0,f=>f.rect(0,0,w,h,c(...C.wood),0));clip(k,whole,()=>F(k,0,f=>{for(let j=0;j<7;j++){const x=(j+.5)*w/7+.04*(rnd(j+k)-.5);f.path(()=>{g.moveTo(x,-.05);g.bezierCurveTo(x+.07*(rnd(j+3)-.5),h*.3,x-.09*(rnd(j+k*3)-.5),h*.65,x+.03,h+.05)},0,S*(.018+.03*rnd(j*3+k)),C.bark)}
    f.path(()=>{g.moveTo(0,-.1);for(let j=0;j<=8;j++)g.lineTo(j*w/8,j%2?.3+.14*rnd(j+k):.13);g.lineTo(w,-.1);g.closePath()},C.deep,0)}));
  for(const [x,y,q,n] of [[[.27,.84,.21,0],[.52,.62,.15,1],[.8,.34,.23,0]],[[.74,.8,.22,1],[.46,.52,.16,0],[.22,.28,.21,1]]][k%2]){const X=x*w,Y=y*h,half=s=>()=>{g.moveTo(X-q*s,Y);g.bezierCurveTo(X-q*s,Y+q*1.15*s,X+q*s,Y+q*1.15*s,X+q*s,Y);g.closePath()};
    F(k,-.03,f=>f.path(()=>{g.moveTo(X-q*.86,Y);g.quadraticCurveTo(X,Y-q*.55,X+q*.86,Y);g.closePath()},C.gill,1.3));raise(k,half(1),.1,C.cap[n][1],c(...C.cap[n]),1.7);F(k,-.1,f=>{f.dot(X-q*.35,Y+q*.4,q*.15,'rgba(255,255,255,.75)',0);f.dot(X+q*.3,Y+q*.28,q*.11,'rgba(255,255,255,.75)',0)})}}};
const pts=(n,fn)=>[...Array(n).keys()].map(j=>{const a=j*2*PI/n,m=fn(j);return [m*Math.cos(a),m*Math.sin(a)]});
const TOP={
 climb(x,y,z,H,t,C){const o=pts(28,j=>j%2?.53+.04*rnd(j):.47);t.floorPlane(x,y,z+.01,f=>{f.path(()=>{o.forEach((p,j)=>t.g()[j?'lineTo':'moveTo'](...p));t.g().closePath()},C.rot[0],t.S()*.045,C.edge)});t.bump(x,y,z,H,pts(16,j=>.44+.015*(j%2)),C.top);t.floorPlane(x,y,z+H,f=>{for(let j=0;j<12;j++){const a=j*PI/6+.2;f.dot(.425*Math.cos(a),.425*Math.sin(a),.014+.012*rnd(j),C.edge,0)}})},
 eaten(x,y,z,H,t,C){t.bump(x,y,z,H,pts(24,j=>[.53,.5,.4,.41,.5,.54][j%6]*(1+.04*(rnd(j)-.5))),C.top);t.floorPlane(x,y,z+H,f=>{const o=pts(24,j=>[.53,.5,.4,.41,.5,.54][j%6]*(1+.04*(rnd(j)-.5)));f.path(()=>{o.forEach((p,j)=>t.g()[j?'lineTo':'moveTo'](...p));t.g().closePath()},0,t.S()*.035,C.edge)})},
 stump(x,y,z,H,t,C){t.bump(x,y,z,H,pts(18,j=>.52+.02*(j%3?0:1)),C.ring);t.floorPlane(x,y,z+H,f=>{for(const q of [.485,.445])f.dot(0,0,q,0,1.4,C.line);for(const a of [.5,2.3,4.1])f.path(()=>{t.g().moveTo(.4*Math.cos(a),.4*Math.sin(a));t.g().lineTo(.52*Math.cos(a),.52*Math.sin(a))},0,2.2,C.bark)})}};
return {set(l){look=l},on:()=>look!=='now',get look(){return look},side(o){if(look==='now')return false;SIDE[look](o,COL(o.cave));return true},top(x,y,z,hb,t){if(look==='now')return false;TOP[look](x,y,z-hb,hb+.16,t,COL(t.cave));return true}}})();
