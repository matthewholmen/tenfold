// The turning room (Dec 26 2026): draws the campaign's board as a small room you turn, on a canvas over the flat board.
// It only draws and reports taps. The rules, saves, animation timing and every other screen stay in index.html, which calls
// show() at every render and hands over the moves to animate; the flat SVG board stays underneath, invisible, for screen readers
// and the keyboard. Two looks: temple and plain. The drawing code came from sketches/room.html, which is no longer the source.
// a = what the page lends: {tap, door (the open door was tapped), V, K, run, hidden, opp, still, wake}
window.makeRoom=(cv,a)=>{
let g=cv.getContext('2d');const still={matches:a.still};
// what's on screen: a copy of the game's state from its last render, so a merge or a boss sweep can play out before the new board shows
let VW={slots:[],ench:[],hz:[],ice:[],fire:[],rb:[],tt:[],open:[],down:[],held:-1,up:0,pick:null,hall:0,set:1,paper:'#120a20',bare:false,nudge:-1,keys:[]};
const S=()=>VW, G={opp:a.opp,isOpen:i=>VW.open[i],tierOf:()=>[VW.hall]};
let apart=false; // drawing a small picture (aside), not the room itself
let WK=null,calm=false,WL=false,WSKIP=-1; // the move to the next level (THE ROOM NEXT DOOR); WL: only the walls are being drawn, without wall WSKIP
let walls=true,hk=1; // hk: how tall piles are drawn; only aside() changes it, for a picture
let fly=[],pop={},shake={},feed={},squash={},bits=[],burst=[],sink=Array(64).fill(0),lifts=Array(64).fill(0),ups=[],ft=[],turnTo=null,raf=0,last=0,nap=0,temple=false,focus=-1;
let INK='#4a0f16',LW=1; // outline colour and weight, set by the look
let PAPER='#f4efe3',NX=3,NY=3,STR=3,CAP=10; // NX × NY spots; tray i is at i%STR, i/STR (the first level's room is 2 × 2 out of a 3 × 3 board). CAP: coins a tray holds
const T=.15,R=.4,HIGH=1.95;
// The camera looks down at 50° and spots are 1.14 apart: then a column of piles never covers the column next to it,
// and a full pile covers only the lower part of the one straight behind. Measured with tools/sim/room-see.js.
const KY=.766,KZ=.643,GAP=1.14;
const pos=i=>[(i%STR-(NX-1)/2)*GAP,((i/STR|0)-(NY-1)/2)*GAP], ALL=[0,1,2,3,4,5,6,7,8], cells=()=>WL?[]:NX===STR?ALL:ALL.filter(i=>i%STR<NX&&(i/STR|0)<NY); // ALL is changed in place: items.js holds on to it
const half=k=>k%2?[NY*GAP/2,NX*GAP/2]:[NX*GAP/2,NY*GAP/2]; // wall k: how far away it is, and half its width
// a room of another size; true = it changed
function grid(nx,ny,str){if(NX===nx&&NY===ny&&STR===str)return false;NX=nx;NY=ny;STR=str;ALL.splice(0,ALL.length,...Array(str*(nx===str?ny:str)).keys());sink.fill(0);lifts.fill(0);ft.length=0;return true}
// [light top, right face, left face]
const C={teal:['#a5dadb','#84cdd0','#6f97a5'],green:['#c5e3a4','#acd688','#7fae68'],white:['#ffffff','#fffdf7','#d6cdb8'],yellow:['#ffd548','#fbc40f','#bd920d'],purple:['#c3adc7','#a98fae','#7d527b'],pink:['#f8d6e6','#f1bfda','#b98aa3'],orange:['#ff8f4d','#f26a21','#c94e1b'],beige:['#e6ddc9','#d6cdb8','#b7ab92']};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t))})`};
Object.assign(C,{dark:['#87464f','#5f1e28','#4a0f16'],honey:['#ffd968','#f7b324','#c58410'],steel:['#c4d6ea','#9ab4d2','#7490b1'],lilac:['#dfcff3','#c6ade8','#9c80c4'],red:['#e2646a','#c93a42','#962530'],stone:['#ddd6c8','#bfb6a5','#978d7c'],glass:['#dff1f6','#c5e4ed','#a9d2df']});
// coins by number: [top, side, shaded side]; the 13th on use the colours again with a ring on top
const PAL=[C.orange,C.teal,C.yellow,C.purple,C.green,C.pink,C.white,['#e2646a','#c93a42','#962530'],['#8fb0d6','#6a90bd','#4d6e97'],['#f79ab4','#ec6a8f','#bd4469'],['#c99a78','#ad7850','#85573a'],C.beige];
const TICKS=[0,24,10,0,16,0,30,0,12,24,0,10]; // lines round the edge, so neighbours in a pile differ by more than colour
let W=0,H=0,S1=60,ox=0,oy=0,ang=Math.PI/4,d=[0,0],r=[0,0];
const aim=()=>{d=[Math.cos(ang),Math.sin(ang)];r=[-d[1],d[0]]};
const P=(x,y,z)=>[ox+(x*r[0]+y*r[1])*S1,oy+(x*d[0]+y*d[1])*S1*KY-z*S1*KZ];
const depth=(x,y)=>x*d[0]+y*d[1];
// where tray i lies as you see it (after a turn that's still going on): 0–8 = QWE / ASD / ZXC, each a straight row of trays: Q the left corner, E the back, C the right, Z the front, S the middle
const spotOf=i=>{const a=Math.round((turnTo??ang)/(Math.PI/2)-.5)*Math.PI/2+Math.PI/4,[x,y]=pos(i),c=Math.cos(a),s=Math.sin(a),n=v=>Math.sign(Math.round(v*2/GAP));return [1,2,5,0,4,8,3,6,7][(n(x*c+y*s)+1)*3+n(-x*s+y*c)+1]};
const keyAt=i=>NX===3&&NY===3?spotOf(i):i; // which key tray i has: as you see the room; in a room of another size each tray keeps its own
const ink=(w=1.5)=>{g.strokeStyle=INK;g.lineWidth=w*LW;g.stroke()};
const poly=(pts,fill,w=1.5)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(w)ink(w)};
// draw in the plane through o with axes u and v, in tiles; lines keep their width
function plane(o,u,v,draw){
  const a=P(...o),b=P(o[0]+u[0],o[1]+u[1],o[2]+u[2]),c=P(o[0]+v[0],o[1]+v[1],o[2]+v[2]);
  const put=(path,fill,w=1.3,col)=>{g.save();g.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);g.beginPath();path();g.restore();if(fill){g.fillStyle=fill;g.fill()}if(w){ink(w);if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}}};
  draw({text:(s,x,y,h,col=INK,edge=0)=>{g.save();g.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);g.translate(x,y);g.scale(h/20,-h/20);g.fillStyle=col;g.font=(temple?'700 20px Skranji,':'800 20px ')+'"DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';if(edge){g.strokeStyle=INK;g.lineWidth=edge;g.strokeText(s,0,1)}g.fillText(s,0,1);g.restore()},rect:(x,y,w,h,f,l,q)=>put(()=>g.rect(x,y,w,h),f,l,q),dot:(x,y,q,f,l)=>put(()=>g.arc(x,y,q,0,7),f,l),
    line:(x,y,X,Y,l)=>put(()=>{g.moveTo(x,y);g.lineTo(X,Y)},0,l),path:put})}
const floorPlane=(x,y,z,f)=>plane([x,y,z],[1,0,0],[0,1,0],f);
// Pictures on the floor lie still and turn with the room (Matt, Dec 27 2026); only numbers and number signs keep facing you.
// D0, R0 = towards you and to your right, as the room lies when a level starts. pinned() = draw round 0,0 in pixels as if seen from there
const Q0=Math.SQRT1_2,D0=[Q0,Q0],R0=[-Q0,Q0];
const lying=(x,y,z,f)=>plane([x,y,z],[R0[0],R0[1],0],[-D0[0],-D0[1],0],f);
const pinned=(X,Y,f)=>{const w=ang-Math.PI/4,c=Math.cos(w),s=Math.sin(w);g.save();g.transform(c,s*KY,-s/KY,c,X,Y);f();g.restore()};
// upright box: side(k,face,tone) decorates each side you can see; u and v run 0–1
const SIDES=[[1,0],[0,1],[-1,0],[0,-1]], artOf=k=>VW?.two&&k===2?1:k; // what hangs on a wall; with two doors open, wall 2 gets a door too
function box(b,z0,z1,col,side,top){
  SIDES.forEach((n,k)=>{if(n[0]*d[0]+n[1]*d[1]<=.001)return;
    const t=[-n[1],n[0]],hn=k%2?b.hy:b.hx,ht=k%2?b.hx:b.hy,at=(s,z)=>[b.x+n[0]*hn+t[0]*ht*s,b.y+n[1]*hn+t[1]*ht*s,z];
    const lit=Math.max(0,Math.min(1,((n[0]*r[0]+n[1]*r[1])/.7071+1)/2)),tone=c=>mix(c[2],c[1],lit);
    const q=[at(-1,z0),at(1,z0),at(1,z1),at(-1,z1)].map(p=>P(...p));
    poly(q,tone(col),0);
    if(side)plane(at(-1,z0),[t[0]*ht*2,t[1]*ht*2,0],[0,0,z1-z0],f=>side(k,f,tone));
    poly(q)});
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>P(b.x+a*b.hx,b.y+c*b.hy,z1));
  poly(q,col[0],0);if(top)plane([b.x-b.hx,b.y-b.hy,z1],[b.hx*2,0,0],[0,b.hy*2,0],top);poly(q)}

// upright box measured in tiles: side(f,w,h,tone,k) draws on each face you can see, from its bottom left corner
function slab(x,y,hx,hy,z0,z1,col,side,top){
  SIDES.forEach((n,k)=>{if(n[0]*d[0]+n[1]*d[1]<=.001)return;
    const t=[-n[1],n[0]],hn=k%2?hy:hx,ht=k%2?hx:hy,at=(s,z)=>[x+n[0]*hn+t[0]*ht*s,y+n[1]*hn+t[1]*ht*s,z];
    const lit=Math.max(0,Math.min(1,((n[0]*r[0]+n[1]*r[1])/.7071+1)/2)),tone=c=>mix(c[2],c[1],lit),q=[at(-1,z0),at(1,z0),at(1,z1),at(-1,z1)].map(p=>P(...p));
    if(col)poly(q,tone(col),0);if(side)plane(at(-1,z0),[t[0],t[1],0],[0,0,1],f=>side(f,ht*2,z1-z0,tone,k));poly(q)});
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,c])=>P(x+a*hx,y+c*hy,z1));if(col)poly(q,col[0],0);if(top)floorPlane(x,y,z1,top);poly(q)}
const near=(l)=>l.sort((a,b)=>depth(a[0],a[1])-depth(b[0],b[1])).forEach(a=>a[2]());
const ROOMS=[['purple','teal'],['beige','pink'],['green','beige'],['yellow','purple'],['teal','green'],['pink','white']]; // floor and walls change with each new number
// one coin; q: size (1 = normal). num = also write its number on the edge, on the block's middle coin
function coin(v,x,y,z,q=1,covered,below,above){
  const soft=(on,w)=>{g.globalAlpha=on?.3:1;ink(w);g.globalAlpha=1};
  const X=typeof v==='object'?v:0,k=X?0:(v-1)%PAL.length,K=X?(X.k==='key'?KEYK:X.k==='hid'?C.stone:X.k==='mimic'?MIMK:C.white):PAL[k],[cx,y1]=P(x,y,z),y0=y1-T*S1*KZ,a=R*S1*q,b=a*KY;
  const side=()=>{g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.ellipse(cx,y1,a,b,0,Math.PI,0,true);g.lineTo(cx+a,y0);g.closePath()};
  side();g.fillStyle=K[1];g.fill();g.save();g.clip();g.fillStyle=K[2];g.fillRect(cx-a,y0-b,a*.5,y1-y0+b*3);
  g.beginPath();for(let i=0,n=TICKS[k];i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);if(c*d[0]+s*d[1]<0)continue;const X=cx+(c*r[0]+s*r[1])*a,Y=(c*d[0]+s*d[1])*b;g.moveTo(X,y0+Y);g.lineTo(X,y1+Y)}
  g.globalAlpha=.55;ink(.8);g.globalAlpha=1;g.restore();g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.moveTo(cx+a,y0);g.lineTo(cx+a,y1);ink(1.3);g.beginPath();g.ellipse(cx,y1,a,b,0,Math.PI,0,true);soft(below,1.5);
  g.beginPath();g.ellipse(cx,y0,a,b,0,0,7);g.fillStyle=K[0];g.fill();soft(above,1.3);if(covered)return;
  if(!X&&v>PAL.length){g.beginPath();g.ellipse(cx,y0,a*.84,b*.84,0,0,7);ink(1)}
  g.save();g.translate(cx,y0);g.scale(.95,.8);g.fillStyle=INK;g.font=`800 ${a*(v>9?.74:.86)}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(X?X.t:v,0,a*.07);g.restore();if(X.k==='key')keyIcon(cx,y0,a*.62,.8)}
// a key, lying on its coin or standing on the coin's edge
function keyIcon(X,Y,s,sy=1){for(const [c,w] of [[INK,.42],['#ffcf4b',.22]]){g.beginPath();g.ellipse(X-s*.5,Y,s*.34,s*.34*sy,0,0,7);g.moveTo(X-s*.16,Y);g.lineTo(X+s*.85,Y);g.moveTo(X+s*.45,Y);g.lineTo(X+s*.45,Y+s*.34*sy);g.moveTo(X+s*.8,Y);g.lineTo(X+s*.8,Y+s*.3*sy);g.strokeStyle=c;g.lineWidth=s*w;g.stroke()}}
// the number on the edge of a block of matching coins, always on the side facing you
function tag(v,n,x,y,z){if(v.k==='mimic')return;if(v.k==='key')return keyTag(n,x,y,z);const [X0,Y]=P(x,y,z+n*T/2),h=n*T*S1*KZ,s=Math.min(R*S1*.46,h*1.15),yy=Y+R*S1*KY;
  g.font=`800 ${s}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const X=typeof v==='object'?v:0,tx=X?X.t:v,w=g.measureText(tx).width/2+s*.22,q=X?(X.k==='hid'?C.stone:C.white):PAL[(v-1)%PAL.length];
  g.fillStyle=q[1];g.beginPath();g.rect(X0-w,yy-Math.min(h*.5,s*.42),w*2,Math.min(h,s*.84));g.fill();g.fillStyle=INK;g.fillText(tx,X0,yy+s*.06)}


const keyTag=(n,x,y,z)=>{const [X,Y]=P(x,y,z+n*T/2);keyIcon(X,Y+R*S1*KY*.96,R*S1*.34)};
// ---- What a pile stands on. A coloured base = a special tray, a dark base = an obstacle; a tray with both stacks them.
// EB, HB = their heights. Everything is drawn at (x,y) from height z up.
const EB=0,HB=.14,ES=GAP/2, ebOf=e=>e==='ped'?T:e?EB:0; // a special tray is its floor tile (Dec 27 2026): flat, so EB is 0. ES = half a tile
// something in all four corners of a special tray's top, where the pile leaves it free
const corners=(x,y,z,q,f)=>floorPlane(x,y,z,p=>{for(const a of [-1,1])for(const b of [-1,1])f(p,a*q,b*q,a,b)});
const bar3=(x,y,z,h,mid,end)=>near([[x-.35,y,()=>slab(x-.35,y,.11,.44,z,z+h,end)],[x,y,()=>slab(x,y,.24,.44,z,z+h,mid)],[x+.35,y,()=>slab(x+.35,y,.11,.44,z,z+h,end)]]);
// an upright block with any outline, fixed to its tile: it turns with the room. pts = the outline in tiles from (x,y); col(k) = the colours of side k;
// the sides in hol belong to a hollow and are drawn first; art(k,f,w,h) draws on side k
function solid(x,y,pts,z0,z1,col,hol=()=>false,art){
  const n=pts.length,at=(k,z)=>P(x+pts[k%n][0],y+pts[k%n][1],z),turn=Math.sign(pts.reduce((m,p,k)=>{const q=pts[(k+1)%n];return m+p[0]*q[1]-q[0]*p[1]},0));
  const N=pts.map((p,k)=>{const q=pts[(k+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[1]-p[1])/l*turn,(p[0]-q[0])/l*turn]}),see=k=>depth(...N[k%n])>.001;
  for(const inner of [true,false])for(let k=0;k<n;k++){if(!see(k)||hol(k)!==inner)continue;const c=col(k),m=N[k],lit=Math.max(0,Math.min(1,((m[0]*r[0]+m[1]*r[1])/.7071+1)/2)),f=inner?mix(c[2],INK,.25):mix(c[2],c[1],lit),A0=at(k,z0),B0=at(k+1,z0),B1=at(k+1,z1),A1=at(k,z1);
    poly([A0,B0,B1,A1],f,0);g.strokeStyle=f;g.lineWidth=.8;g.stroke();
    if(art&&!inner){const p=pts[k],q=pts[(k+1)%n],w=Math.hypot(q[0]-p[0],q[1]-p[1]),rt=(q[0]-p[0])*r[0]+(q[1]-p[1])*r[1]>0,[o,e]=rt?[p,q]:[q,p];plane([x+o[0],y+o[1],z0],[(e[0]-o[0])/w,(e[1]-o[1])/w,0],[0,0,1],v=>art(k,v,w,z1-z0))}
    if(!inner){shape(()=>{g.moveTo(...A0);g.lineTo(...B0)});for(const [j,o,u,v] of [[k+n-1,k,A0,A1],[k+1,k,B0,B1]])if(!see(j)||N[j%n][0]*N[o][0]+N[j%n][1]*N[o][1]<.6)shape(()=>{g.moveTo(...u);g.lineTo(...v)})}}
  }
// Everything on a tray is a solid thing that stays where it is when the room turns (Matt, Dec 28 2026); only numbers keep facing you.
// bump = a low piece with any outline, stud = a round one, pyramid = a cut stone. They stay under .08 high, or the front one covers the bottom coin's number
const bump=(x,y,z,h,pts,col,w=1.2)=>{solid(x,y,pts,z,z+h,()=>col);poly(pts.map(p=>P(x+p[0],y+p[1],z+h)),col[0],w)};
const stud=(x,y,z,q,h,col,w=1.2)=>{const [X,Y]=P(x,y,z),a=q*S1,b=a*KY,e=h*S1*KZ;shape(()=>{g.ellipse(X,Y,a,b,0,0,Math.PI);g.lineTo(X-a,Y-e);g.ellipse(X,Y-e,a,b,0,Math.PI,0,true);g.closePath()},col[1],w);shape(()=>g.ellipse(X,Y-e,a,b,0,0,7),col[0],w)};
const pyramid=(x,y,z,q,h,col)=>{const o=[[-q,0],[0,q],[q,0],[0,-q]].map(([a,b])=>[x+a,y+b]),t=P(x,y,z+h);o.map((p,k)=>{const n=o[(k+1)%4],m=[(p[0]+n[0])/2-x,(p[1]+n[1])/2-y];return [depth(...m),()=>poly([P(...p,z),P(...n,z),t],mix(col[2],col[0],Math.max(0,Math.min(1,.5+(m[0]*r[0]+m[1]*r[1])/q*.7))),1)]}).sort((a,b)=>a[0]-b[0]).forEach(f=>f[1]())};
const nearest=l=>l.sort((a,b)=>depth(...a)-depth(...b)), FOUR=()=>nearest([[-1,-1],[1,-1],[1,1],[-1,1]]);
// a horseshoe magnet lying down, square on its tile: the arch on one side, the two white ends on the other
const SHOE={O:.53,I:.18,B:.53,E:.27};
function shoe(x,y,z,h,mid,end,a=0){
  const {O,I,B,E}=SHOE,ca=Math.cos(a),sa=Math.sin(a),rot=([u,v])=>[u*ca-v*sa,u*sa+v*ca],arc=(q,n)=>[...Array(n+1).keys()].map(k=>[-q*Math.cos(k/n*Math.PI),-q*Math.sin(k/n*Math.PI)]),out=arc(O,14),inn=arc(I,10).reverse();
  const pts=[[-O,B],[-O,E],...out,[O,E],[O,B],[I,B],[I,E],...inn,[-I,E],[-I,B]],n=pts.length,o=out.length+4,up=l=>l.map(rot).map(p=>P(x+p[0],y+p[1],z+h)); // sides before o-1 are the outside
  solid(x,y,pts.map(rot),z,z+h,k=>Math.min(pts[k][1],pts[(k+1)%n][1])>=E?end:mid,k=>k>=o&&k<n-1);
  poly(up(pts),mid[0],0);for(const s of [-1,1])poly(up([[s*O,E],[s*O,B],[s*I,B],[s*I,E]]),end[0],1.1);poly(up(pts))}
// Every obstacle is made of the same black iron, [top, right, left], and every sign on it is the same pale colour (Matt, Dec 27 2026). Red = now, yellow = only the bolts
const IRON=['#4a3a60','#382a49','#1d1429'], PALE='#efe6f6';
// ...but in a boss's room its own obstacles have the room's colours (Matt, Dec 28 2026): ST.suit[kind], '*' = every kind. The shape stays, so you still know it
const suitOf=t=>t&&temple&&SG>6&&ST.suit&&(ST.suit[t]||ST.suit['*'])||null, ironOf=t=>suitOf(t)?.iron||IRON;
// ==== TWO-WAY TRAYS (Matt, Dec 30 2026; the sketch: sketches/two-way.html). VW.duo[i] = [the one from views 0 and 2, the one from views 1 and 3]; VW.ench has the one that's on.
// The change plays just after a turn, so you see it however fast you turned: the new picture pushes the old one up and out, the top drops and comes back as the new one. The sign is a
// switch under the block, so the picture keeps its whole side (Matt): one track in the color of the tray that's on. The knob slides over first, then the track fades to the new color.
// Each tray has a clock of its own: swp[i] = {to, t, u: 0–1 over SWAPMS}; the pictures and the knob take the first SWAPIN of it, the fade the rest
const SWAPMS=640,SWAPLAG=230,SWAPIN=.7,DUOBAR=.36,DUOROOM=.42,swp={},DUOCOL={gold:'#ffd548',forge:'#f47a1f',safe:'#7ea4d6',magnet:'#e8305c',under:'#1fb58f',maw:'#9a63e6',ped:'#fff1dc'};let duoPic=null;
const duoIdx=(x,y)=>VW.duo?ALL.find(i=>{if(!VW.duo[i])return false;const p=pos(i);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01}):undefined, duoAt=(x,y)=>duoPic||VW.duo?.[duoIdx(x,y)], duoTo=()=>((Math.round((turnTo??ang)/(Math.PI/2)-.5)%2)+2)%2;
const swapOf=(x,y)=>!duoPic&&swp[duoIdx(x,y)]||{to:duoPic?0:duoTo(),u:1};
function duoClock(now){if(!VW.duo)return;const to=duoTo();let n=0;
  for(const i of ALL){if(!VW.duo[i]||!VW.ench[i]){delete swp[i];continue}const s=swp[i]??={to,t:-9e9,u:1};
    if(s.to!==to){const back=s.u<1?1-s.u:0;s.to=to;s.t=still.matches?-9e9:now+(turnTo===null?0:SWAPLAG)+n*70-back*SWAPMS;if(!still.matches)thumps.push({i,a:.3,t:Math.max(now,s.t+SWAPMS*.35)})}n++;
    s.u=Math.max(0,Math.min(1,(now-s.t)/SWAPMS));if(s.u<1)go()}}
// how high the floor of tray i is: a Pedestal's stone lifts the pile by a coin, and between two trays the height goes over with the pictures
const ebAt=i=>{const d=VW.duo?.[i],s=d&&swp[i];if(!s)return ebOf(VW.ench[i]);const u=Math.min(1,s.u/SWAPIN),x=u*u*(3-2*u);return ebOf(d[s.to])*x+ebOf(d[1-s.to])*(1-x)}, swapping=i=>!!VW.duo?.[i]&&swp[i]?.u<1;
const duoKey=()=>VW.duo?ALL.filter(i=>VW.duo[i]).map(i=>{const s=swp[i];return i+VW.duo[i].join('-')+(s?s.to+':'+s.u.toFixed(3):'')}).join():'';
// the top: the old plate drops into the block, the new one comes up with a small bump under the coins
function duoTop(x,y,z,duo){const {to,u:u0}=swapOf(x,y),u=Math.min(1,u0/SWAPIN);if(u>=1){(BASE[duo[to]]||BASE.bank)(x,y,z);return}
  const a=[[-ES,-ES],[ES,-ES],[ES,ES],[-ES,ES]].map(([p,q])=>P(x+p,y+q,z)),old=u<.42,v=old?u/.42:(u-.42)/.58,D=Math.max(0,old?v*v*.8:.8*(1-(1+2.4*(v-1)**3+1.4*(v-1)**2)));
  poly(a,'#1d1025',1.8);g.save();g.beginPath();const eb=ebOf(duo[old?1-to:to])*S1*KZ; // a Pedestal's stone stands up out of the floor
  if(eb){const xs=a.map(p=>p[0]),L=a[xs.indexOf(Math.min(...xs))],Q=a[xs.indexOf(Math.max(...xs))],mid=a.filter(p=>p!==L&&p!==Q).sort((p,q)=>p[1]-q[1]);[L,[L[0],L[1]-eb],[mid[0][0],mid[0][1]-eb],[Q[0],Q[1]-eb],Q,mid[1]].forEach(p=>g.lineTo(...p))}else a.forEach(p=>g.lineTo(...p));g.closePath();g.clip();(BASE[duo[old?1-to:to]]||BASE.bank)(x,y,z-D);g.fillStyle=`rgba(20,8,30,${Math.min(.75,D).toFixed(3)})`;g.fillRect(-9999,-9999,19999,19999);g.restore();poly(a,0,1.8)}
// ==== END OF TWO-WAY TRAYS
const BASE={}; // the special trays, filled in below (flat tiles)
// A special tray moves when it does something (Matt, Dec 27 2026). works[i] = {t: when it starts, ms}; ac = how far along the one being drawn is, 0–1 (null = at rest).
// Every movement ends exactly as it began. hump = there and back
let works={},ac=null;
// Ouroboros at a deal: the n coins on top slide out to your side, go down while the rest comes up, and slide in underneath. len = coins in the pile then
const ROLLMS=720;let roll={};
const WORKMS={gold:760,safe:820,forge:900,magnet:760,under:620,ring:ROLLMS}, hump=()=>ac===null?0:Math.sin(Math.PI*ac), swing=()=>ac===null?0:ac*ac*(3-2*ac);
const working=(i,now)=>{const w=works[i];if(!w||now<w.t)return null;const u=(now-w.t)/w.ms;return u<1?u:null};
const work=(i,wait=0)=>{const ms=WORKMS[VW.ench[i]];if(ms&&!still.matches)works[i]={t:performance.now()+wait,ms}};
const arr=(f,m,y,w,h,c='#fff')=>f.path(()=>{g.moveTo(m-w*.45,y);g.lineTo(m-w*.45,y+h*.45);g.lineTo(m-w,y+h*.45);g.lineTo(m,y+h);g.lineTo(m+w,y+h*.45);g.lineTo(m+w*.45,y+h*.45);g.lineTo(m+w*.45,y);g.closePath()},c,.9);
const pips=n=>(f,w,h)=>{for(let q=0;q<n;q++)f.dot(w/2+(q-(n-1)/2)*.15,h/2,.034,'#f4efe3',0)};
const drum=(x,y,z,h)=>{const [cx,y1]=P(x,y,z),y0=y1-h*S1*KZ,a=R*S1,b=a*KY;g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.ellipse(cx,y1,a,b,0,Math.PI,0,true);g.lineTo(cx+a,y0);g.closePath();g.fillStyle=C.dark[1];g.fill();g.save();g.clip();g.fillStyle=C.dark[2];g.fillRect(cx-a,y0-b,a*.5,h*S1+b*3);g.restore();ink();g.beginPath();g.ellipse(cx,y0,a,b,0,0,7);g.fillStyle=C.dark[0];g.fill();ink()};
const arrow2=(f,w,h)=>f.path(()=>{const a=.13,m=w/2,y=h/2;g.moveTo(m-.3,y);g.lineTo(m-.17,y+a);g.lineTo(m-.17,y+.045);g.lineTo(m+.17,y+.045);g.lineTo(m+.17,y+a);g.lineTo(m+.3,y);g.lineTo(m+.17,y-a);g.lineTo(m+.17,y-.045);g.lineTo(m-.17,y-.045);g.lineTo(m-.17,y-a);g.closePath()},'#f4efe3',0);
// extra height an obstacle puts under the coins, above its dark base
const TB=.26; // a trap's block, and the one under every tray on a board that has traps
// Spikes stand on no slab: they come out of the floor, or out of the special tray that lies there
const spk=h=>h?.t==='spikes', hbOf=h=>!h||spk(h)||FLAT[h.t]&&!h.trap?0:HB;
const lift0=(h,n)=>h.t==='dead'&&!h.w?SUNK-HB:h.trap?TB-HB:({plinth:TB-HB,narrow:(CAP-6)*T,shrink:h.n*T,lode:.14,decay:.16,disp:.36,plate:pu??PLATEUP(h),seesaw:pu??SEEUP(h)})[h.t]||0;
// The Lift (Dec 28 2026, Matt): two trays with a chain between them. The coins on one press its plate down, and when it's down (h.k of h.of coins) the other one
// comes up out of its pit (the page says so: VW.down). h.to = the way to the other one. pu = how high the plate being drawn stands, on its way there
// The Seesaw (redrawn Dec 29 2026): one plank across both trays, on a trestle where they meet, a wedge under each pile. The end with more coins is down (h.k = 1)
// and open, the light end (-1) is up in the air: it doesn't sink into a pit like other shut trays (aloft()), it only goes into the shade
const PANS={plate:1,seesaw:1}, SEEMID=.42, SEEUP=h=>SEEMID-.13*(h.k||0), SEAT=.1; // the low end touches the ground
// this tray's half of it. up = how high its pile stands, so both halves meet in the middle at every moment of the tilt
function plank(x,y,z,to,up,n){
  const [a,b]=to,e=GAP/2,far=-.49,hw=.3,th=.075,sl=(SEEMID-up)/e,top=s=>up-SEAT+sl*s,at=(s,t,v)=>P(x+a*s-b*t,y+b*s+a*t,z+v),see=(u,v)=>u*d[0]+v*d[1]>.001,lt=(u,v)=>Math.max(0,Math.min(1,((u*r[0]+v*r[1])/.7071+1)/2)),tone=(K,u,v)=>mix(K[2],K[1],lt(u,v));
  poly([at(far,-hw,0),at(e,-hw,0),at(e,hw,0),at(far,hw,0)],'rgba(14,6,20,.5)',0); // its shadow
  const m=top(e)-th,b0=e-.27,tw=hw-.05;if(see(-a,-b))poly([at(b0,-tw,0),at(b0,tw,0),at(e,tw,m),at(e,-tw,m)],tone(STEEL,-a,-b),1.4);
  for(const t of [-1,1])if(see(-b*t,a*t)){poly([at(b0,tw*t,0),at(e,tw*t,0),at(e,tw*t,m)],tone(STEEL,-b*t,a*t),1.4);
    poly([at(far,hw*t,top(far)-th),at(e,hw*t,top(e)-th),at(e,hw*t,top(e)),at(far,hw*t,top(far))],tone(BEAM,-b*t,a*t),1.5)}
  if(see(-a,-b))poly([at(far,-hw,top(far)-th),at(far,hw,top(far)-th),at(far,hw,top(far)),at(far,-hw,top(far))],tone(BEAM,-a,-b),1.5);
  poly([at(far,-hw,top(far)),at(e,-hw,top(e)),at(e,hw,top(e)),at(far,hw,top(far))],BEAM[0],1.6);
  for(const t of [-.1,.1]){const p=at(far,t,top(far)),q=at(e,t,top(e));g.beginPath();g.moveTo(...p);g.lineTo(...q);ink(.8)} // three boards
  // empty: a ring painted on the boards. Coins: a wooden wedge under them keeps the pile level
  if(!n){const c=q=>{for(let j=0;j<24;j++){const w=j*Math.PI/12,p=at(q*Math.cos(w),q*Math.sin(w),top(q*Math.cos(w)));g[j?'lineTo':'moveTo'](...p)}g.closePath()};shape(()=>c(.25),BEAM[1],1.4);return}
  const q=.37,A0=Math.atan2(d[1],d[0]),l=[];for(let j=0;j<=16;j++){const w=A0-Math.PI/2+j*Math.PI/16,X=q*Math.cos(w),Y=q*Math.sin(w);l.push([X,Y,Math.min(up,top(X*a+Y*b))])}
  poly([...l.map(([X,Y,v])=>P(x+X,y+Y,z+v)),...l.reverse().map(([X,Y])=>P(x+X,y+Y,z+up))],BEAM[2],1.4)}
let pu=null;const PLATEUP=h=>.2-.17*Math.min(1,(h.k||0)/(h.of||6)), STEEL=['#cfc4da','#a497b4','#6f6282'], BEAM=['#d9955c','#b06c40','#74422f'];
// the chain on top: two short pieces that go over the edge to the other tray, left and right of the piles
function chainTop(h,x,y,z){if(!h.to)return;const [a,b]=h.to;floorPlane(x,y,z,f=>{for(const s of [-1,1])for(let j=0;j<2;j++){const q=ES-.05-j*.12,X=a*q-b*s*.44,Y=b*q+a*s*.44,w=j%2?.028:.05,l=.075;
  f.path(()=>g.ellipse(X,Y,a?l:w,a?w:l,0,0,7),0,S1*.034+2,INK);f.path(()=>g.ellipse(X,Y,a?l:w,a?w:l,0,0,7),0,S1*.034,STEEL[0])}})}
// a trap's sign, S tall and centred at (x,y) on the side of its block
const backs=()=>{const w=turnTo??ang;return SIDES.map((n,k)=>[n[0]*Math.cos(w)+n[1]*Math.sin(w),k]).sort((p,q)=>p[0]-q[0]).slice(0,2).map(p=>p[1])};
function trapSign(f,k,x,y,S,col,w){const [l,dots=[]]=a.traps(k)||[[]],X=v=>x+(v-12)/24*S,Y=v=>y-(v-12)/24*S,go=()=>{for(const p of l)for(let q=0;q<p.length;q+=2)q?g.lineTo(X(p[q]),Y(p[q+1])):g.moveTo(X(p[0]),Y(p[1]))};
  f.path(go,0,w,col);for(const [u,v,q] of dots)f.dot(X(u),Y(v),q/24*S,col,0)}
// h.c = a trap that hasn't gone off: its sign is scratched into the two sides that faced away when the board came up (tback). You have to turn the room to see it
let tback=[2,3];
// a used trap: burnt-out plates with the sign in grey, on all sides and on top. Yellow = can still go off, grey = used
const spent=(f,k,x,y,S,w,W,H)=>{f.rect(x-W/2,y-H/2,W,H,'#2a1420',.8);trapSign(f,k,x,y,S,'#a8949c',w)};
const trayAt=(x,y)=>ALL.find(j=>{const p=pos(j);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01}); // the tray that lies there
// The Deadfall (Dec 30 2026, Matt: the boulder in Indiana Jones): a black platform like the other traps have, with a boulder on a slope on its sides, on top of any tray, whose own
// colour, marks and side stay whole. A used one is a sunken, cracked plate without a sign
const ROCK=['#c9ad8c','#a0825f','#5f4738'],SUNK=.07;let sunkT={};
// its last coins are in your hand (VW.warn = that tray): the plate trembles inside a red line. Where the boulder will land isn't shown (Matt)
let warn=null;const warnU=now=>!warn?0:warn.on?Math.min(1,(now-warn.t)/160):Math.max(0,1-(now-warn.t)/160);
function warned(i=-1){const now=performance.now();if(i>=0?warn?.on&&warn.i===i:!warn?.on)return;warn=i>=0?{i,t:now,on:1}:{...warn,t:now,on:0}}
// h.w = waiting: the plate in its iron platform is up. Without it the plate has sunk, cracked, no sign
function deadBlock(x,y,z,h){const st=floorOf().map(c=>mix(c[0]==='#'?c:'#8a7a68','#1d1025',.12)),plateAt=(v,cracked,red=0,jx=0,jy=0)=>floorPlane(x+jx,y+jy,v,f=>{f.rect(-.37-jx,-.37-jy,.74,.74,'#120a1a',1.2);if(red){g.save();g.globalAlpha*=red;f.path(()=>g.rect(-.365-jx,-.365-jy,.73,.73),0,S1*.05,'#ff4338');g.restore()}f.rect(-.33,-.33,.66,.66,st[0],1.2);
    if(cracked)for(const l of [[-.33,.1,-.16,.04,-.06,-.1,.08,-.08,.18,-.33],[-.06,-.1,-.13,-.24,-.08,-.33],[.08,-.08,.18,.1,.33,.16],[.18,.1,.12,.24,.16,.33]])f.path(()=>{for(let j=0;j<l.length;j+=2)g[j?'lineTo':'moveTo'](l[j],l[j+1])},0,1.7)});
  const i=trayAt(x,y),u=h.w?0:sunkT[i]&&!still.matches?Math.max(0,Math.min(1,(performance.now()-sunkT[i])/130)):1;
  slab(x,y,.46,.46,z,z+TB+(SUNK-TB)*u*u,IRON,u?null:(f,w,q)=>{const Y='#ffb02e'; // a boulder on a slope
    f.path(()=>{g.moveTo(w*.2,q*.5);g.lineTo(w*.8,q*.13);g.lineTo(w*.2,q*.13);g.closePath()},Y,0);f.dot(w*.52,q*.63,.078,Y,1.6)});
  const now=performance.now(),red=h.w&&warn?.i===i?warnU(now):0,j=still.matches?0:.014*red;plateAt(z+TB+(SUNK-TB)*u*u,u===1,red,j*Math.sin(now/17),j*Math.cos(now/13))}
// the boulder: a plain cracked stone (coins stuck in it looked like eyes). DROP, ROLL = ms for falling in and for rolling next door
const DROP=300,ROLL=430,BR0=.6,onBall=(a,c)=>{const q=Math.sqrt(1-c*c);return [q*Math.cos(a),q*Math.sin(a),c]},
  // cracks that wander over the stone, and chips
  CRACKS=[[.2,.9],[1.6,.1],[3,.75],[4.2,-.35],[5.3,.45],[.6,-.7],[2.4,-.55]].map(([a,c],j)=>[...Array(6).keys()].map(k=>onBall(a+k*.2*(j%2?1:-1)+(k%2?.1:-.06),Math.max(-.97,Math.min(.97,c-k*.17+(k%2?.07:-.04)))))),CHIPS=[...Array(15).keys()].map(j=>onBall(j*2.4+.5,1-2*(j+.5)/15));
let bld=null,wreck=null;
function rock(x,y,z,q,way,roll){const [X,Y]=P(x,y,z+q),a=q*S1;shape(()=>g.arc(X,Y,a,0,7),ROCK[1],0);g.save();g.beginPath();g.arc(X,Y,a,0,7);g.clip();
  shape(()=>g.arc(X+a*.22,Y-a*.26,a*.84,0,7),ROCK[0],0);shape(()=>{g.arc(X,Y,a*1.02,0,7);g.arc(X+a*.24,Y-a*.24,a*1.04,0,7,true)},ROCK[2],0);
  const C1=Math.cos(roll),S2=Math.sin(roll),at=([u,v,w])=>{const f=u*way[0]+v*way[1],e=-u*way[1]+v*way[0],f1=f*C1+w*S2,w1=-f*S2+w*C1,A1=f1*way[0]-e*way[1],B1=f1*way[1]+e*way[0];return [X+(A1*r[0]+B1*r[1])*a,Y+((A1*d[0]+B1*d[1])*KY-w1*KZ)*a,(A1*d[0]+B1*d[1])*KZ+w1*KY]};
  CHIPS.forEach((n,j)=>{const [x1,y1,see]=at(n);if(see<.15)return;const t=Math.atan2(y1-Y,x1-X),b=a*(.05+.025*(j%3));g.save();g.translate(x1,y1);g.rotate(t);g.beginPath();for(const [u,v] of [[0,-1.5],[.9,-.2],[.3,1.4],[-.8,.4]])g.lineTo(u*b*see,v*b);g.closePath();g.restore();g.fillStyle=ROCK[2];g.fill()});
  g.strokeStyle='#3a2620';g.lineWidth=Math.max(1.4,a*.05);for(const l of CRACKS){const q=l.map(at);g.beginPath();let on=false;for(const [x1,y1,see] of q){if(see<.05){on=false;continue}g[on?'lineTo':'moveTo'](x1,y1);on=true}g.stroke()}
  g.restore();shape(()=>g.arc(X,Y,a,0,7),0,2.2)}
function boulder(items,now){if(warn){if(!warnU(now)&&!warn.on)warn=null;else if(!still.matches||warnU(now)<1)go()}
  if(bld){const t=now-bld.t,[a,b]=[pos(bld.a),pos(bld.b)],way=[(b[0]-a[0])/GAP,(b[1]-a[1])/GAP];if(t>DROP+ROLL)bld=null;else if(t>0){
    const s0=.3,u=Math.min(1,t/DROP),v=Math.max(0,(t-DROP)/ROLL),e=v*v*.45+v*.55,go1=-s0+(t<DROP?0:(GAP+s0)*e),x=a[0]+way[0]*go1,y=a[1]+way[1]*go1,end=bld.top,z=t<DROP?SUNK+3.1*(1-u*u):SUNK+(end-SUNK)*e+Math.sin(Math.PI*Math.min(1,v*1.02))*.42*(1-.3*v);
    items.push([Math.max(depth(x,y),depth(...(v<.5?a:b)))+.02,()=>{const [X,Y]=P(x,y,.02+(end-.02)*e);g.save();g.globalAlpha=.45*(t<DROP?u:1);shape(()=>g.ellipse(X,Y,BR0*S1*.9,BR0*S1*.9*KY,0,0,7),'#120816',0);g.restore();
      rock(x,y,z,BR0,way,go1/BR0*1.5)}])}go()}
  if(wreck){const t=now-wreck.t,u=t/620;if(u>=1)wreck=null;else if(u>0){const [x,y]=pos(wreck.i);items.push([depth(x,y)+.6,()=>{
    for(let j=0;j<8;j++){const w=j*.785+.3,m=.3+.55*Math.sqrt(u),[X,Y]=P(x+Math.cos(w)*m,y+Math.sin(w)*m,.25+.2*u);g.save();g.globalAlpha=.75*(1-u)**1.5;shape(()=>g.arc(X,Y,S1*(.13+.2*u),0,7),'#d8c4ac',0);g.restore()}
    for(let j=0;j<13;j++){const w=j*2.4,m=(.45+.75*rnd(j*3))*u,[X,Y]=P(x+Math.cos(w)*(.25+m),y+Math.sin(w)*(.25+m),Math.max(.05,wreck.z+.35+2.3*u*(.5+rnd(j))-3.6*u*u)),q=S1*(.09+.12*rnd(j*7))*(1-.35*u),n=5+j%2;g.save();g.globalAlpha=Math.min(1,(1-u)*3);
      const pts=[...Array(n).keys()].map(k=>{const a=k/n*6.283+j+u*(j%2?7:-7),l=q*(.75+.4*rnd(j*5+k));return [X+l*Math.cos(a),Y+l*Math.sin(a)]});poly(pts,ROCK[j%3?1:0],1.7);g.beginPath();g.moveTo(...pts[0]);g.lineTo(X,Y);g.lineTo(...pts[2]);ink(1.1);g.restore()}}])}go()}}
function block(x,y,z,h){
  if(h.t==='dead')return deadBlock(x,y,z,h);
  if(!h.trap){slab(x,y,.46,.46,z,z+TB,floorOf(),(f,w,q,tone,k)=>{f.rect(.05,.045,w-.1,q-.09,0,.7);if(h.c&&tback.includes(k)){f.rect(.05,.045,w-.1,q-.09,'#2a1420',.9);trapSign(f,h.c,w/2,q/2,q*.86,'#ffb02e',S1*.036)}
    if(h.used)spent(f,h.used,w/2,q/2,q*.8,S1*.034,w-.1,q-.09)});
    if(h.used)lying(x,y,z+TB,f=>spent(f,h.used,0,0,.46,S1*.05,.62,.62));return}
  const n=h.b||h.next!==undefined?0:h.lv;
  slab(x,y,.46,.46,z,z+TB,IRON,(f,w,q)=>{const m=n?w*.26:w/2;trapSign(f,h.t,m,q/2,q*.92,temple?'#ffb02e':'#f4efe3',S1*.036);for(let k=0;k<n;k++)f.dot(w*.68+(k-(n-1)/2)*Math.min(.13,.46/n),q/2,.034,temple?'#ffb02e':'#f4efe3',0)});
  lying(x,y,z+TB,f=>trapSign(f,h.t,0,0,.6,temple?'#ffb02e':'#f4efe3',S1*.06))} // and on top, under the coins
// the Gate (Dec 27 2026, Matt): red rings spread out from the pile while it waits for this deal's first move, then it goes quiet. u = 1 waiting, 0 used;
// gt[i] = u on its way there, gu = that of the tray being drawn
const gt=[],turns=h=>h?.t==='gate'||h?.t==='spikes'||h?.t==='seesaw', gtTo=h=>h.t==='seesaw'?+(h.k<0):h.n?1:0, aloft=i=>VW.hz[i]?.t==='seesaw'?gt[i]??gtTo(VW.hz[i]):0;let gu=null;
function beat(x,y,z,m,u){
  const now=still.matches?0:performance.now()/1000,box=()=>[[-m,-m],[m,-m],[m,m],[-m,m]].map(([p,q])=>P(x+p,y+q,z)),edge=()=>{box().forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  if(u>.02){g.save();g.beginPath();edge();g.clip();floorPlane(x,y,z,f=>{for(let k=0;k<3;k++){const v=still.matches?(k+.5)/3:(now*.55+k/3)%1;f.path(()=>g.arc(0,0,.38+.4*v,0,7),0,S1*.075*(1-v*.5),`rgba(255,70,60,${u*(1-v*.75)})`)}});g.restore()}
  if(u<.98)floorPlane(x,y,z,f=>f.path(()=>g.arc(0,0,.44,0,7),0,2.5,`rgba(150,110,140,${.8*(1-u)})`));
  g.beginPath();edge();ink();if(temple&&u>.02){const [X,Y]=P(x,y,z);glow(X,Y,S1*.95,'255,50,50',.3*u)}}
// Spikes (Dec 27 2026, Matt: as in the Gate sketches, sketches/low-gate.html C): sixteen short red ones round the pile that go up and down by turns
// (gt[i] = u, 1 = up). Up they reach the second coin from below; down, only their holes are left.
// The one right in front of the pile is shorter, or it would cover the number of the bottom coin
// Up = shut: a black tile with a thick red edge. Down = free: just the floor (or the special tray) with holes in it, so a free tray looks free (Matt, Dec 27:
// it wasn't obvious which were locked while both had the black tile). On a special tray the black leaves its edge in sight
let su=0; // how far up the spikes of the tray being drawn are
function spikeTile(h,e,x,y,z){const u=su,c=IRON,m=e?.47:ES,b=e?.05:.075;
  if(u>.02){g.save();g.globalAlpha*=u;floorPlane(x,y,z,f=>{f.rect(-m,-m,m*2,m*2,'#e0323c',1.8);f.rect(-m+b,-m+b,(m-b)*2,(m-b)*2,c[1],1.4)});g.restore()}
  if(!h.b&&h.next===undefined)for(const n of SIDES)if(n[0]*d[0]+n[1]*d[1]>.001)floorPlane(x,y,z,f=>{for(let k=0;k<h.lv;k++){const a=(k-(h.lv-1)/2)*.13;f.dot(n[0]*.535+n[1]*a,n[1]*.535+n[0]*a,.028,temple?'#ffb02e':'#f4efe3',.8)}})} // merges left to break it
// A tray you can't use now sinks (pit()), but one whose spikes are up shoots them taller instead and stays where it is, while its coins sink into a hole inside the ring (Matt, Dec 28 2026: each obstacle
// should say no in its own way; this is the first). It runs round the pile and overshoots a little. grows(i) = how much it does so, 0–1; in front of the pile
// only the middle one stays short: the numbers show through that gap. At the back all are tall; the middle one is lower if a pile stands right behind it. Its shade is light, so the spikes stay red
const BRISTLEMS=300,grows=i=>{const h=VW.hz[i];return spk(h)&&!(VW.ice[i]>0)?gt[i]??(h.n?1:0):0},over=v=>v<=0?0:v>=1?1:1+2.7*(v-1)**3+1.7*(v-1)**2;
// hides(i) = 0–1: a pile stands straight behind tray i as you look now
const hides=i=>{const [x,y]=pos(i);return Math.max(0,...ALL.map(j=>{if(!VW.open[j]||!VW.slots[j]?.length)return 0;const [a,b]=pos(j),u=a-x,v=b-y,f=u*d[0]+v*d[1];return f<-.8&&f>-2?Math.max(0,Math.min(1,(.4-Math.abs(u*r[0]+v*r[1]))/.25)):0}))};
const taller=(i,k,dx,front,n)=>{if(i<0||!sink[i])return 0;const w=Math.abs(dx)/S1,gap=Math.max(0,Math.min(1,(w-.05)/.08)),free=front?n?gap:1:1-(1-gap)*hides(i),lo=front?.7:1;return over(sink[i]*1.6-.6*k/15)*grows(i)*free*(lo+(1-lo)*Math.min(1,w/.643))};
function spikes(i,h,x,y,z){
  const u=gt[i]??(h.n?1:0),c=[[-1,-1],[1,-1],[1,1],[-1,1]],e0=i<0?'':VW.ench[i],m=e0?.4:.455,[mx,my]=P(x,y,z),l=[];if(e0==='magnet')z-=ebOf(e0);
  c.forEach(([a,b],k)=>{const [e,f]=c[(k+1)%4];for(let j=0;j<4;j++){const X=x+m*(a+(e-a)*j/4),Y=y+m*(b+(f-b)*j/4);l.push([X,Y,()=>{const [A,B]=P(X,Y,z),up=taller(i,k*4+j,A-mx,B>my,i>=0&&sits(i)),q=S1*(.062+.018*up),H=S1*(.02+.2*u*(B>my?1-.55*Math.max(0,1-Math.abs(A-mx)/(S1*.2))*(1+(i<0?0:press(i))):1)+.75*up);
    shape(()=>g.ellipse(A,B,q*1.25,q*.75,0,0,7),'#1a0c14',1);if(u<.08)return;
    shape(()=>{g.moveTo(A-q,B);g.lineTo(A,B-H);g.lineTo(A+q,B);g.quadraticCurveTo(A,B+q*.6,A-q,B);g.closePath()},mix('#d8303a','#f0303c',Math.min(1,up)),1.4);
    shape(()=>{g.moveTo(A-q*.15,B);g.lineTo(A,B-H);g.lineTo(A+q,B);g.closePath()},'#ff8a72',0)}])}});
  return l.sort((p,q)=>depth(p[0],p[1])-depth(q[0],q[1]))}
// Pick up a pile between fences and they run on along its whole line, to the edge of the board: that's how far its coins can go (Matt, Dec 28 2026: like the spikes, its own way to say no).
// The planks shoot up one after the other, away from the pile. reach[i] = {u: 0–1, how far out; a: along x}, for every tray that's doing it; VW.run = the one picked up
let reach=[];const RUNMS=380;
const lineOf=(i,a)=>a?i/STR|0:i%STR, inRun=(i,a)=>reach.some((f,k)=>f&&f.a===a&&f.u>0&&lineOf(k,a)===lineOf(i,a));
function fenceRun(items){for(const a of [true,false])for(const j of cells()){if(VW.gone?.[j]||!inRun(j,a))continue;const [x,y]=pos(j),c=a?x:y,own=VW.hz[j]?.t===(a?'wall':'lane')&&VW.open[j],N=a?NX:NY,at=a?j%STR:j/STR|0,next=k=>k>=0&&k<N&&!VW.gone?.[a?j-at+k:j%STR+k*STR];
  const l=[-.475,-.285,-.095,.095,.285,.475].map(q=>[q,own&&Math.abs(q)<.4?1:Math.max(0,...Array.from(reach,(f,k)=>{if(!f||f.a!==a||lineOf(k,a)!==lineOf(j,a))return 0;const D=Math.max(0,(Math.abs(c+q-pos(k)[a?0:1])-.3)/GAP)/Math.max(1,N-1);return over(f.u*1.8-.8*Math.min(1,D))}))]);
  for(const s of [-1,1])items.push([depth(a?x:x+s*.47,a?y+s*.47:y),()=>BL.fence(x,y,s,a,rise(j),l,[next(at-1),next(at+1)])])}}
// Even and Odd are lamps (Matt, Dec 28 2026), lit in the colours of the coins they take: 1 3 5 or 2 4 6.
// On the side a traffic light with three; on top one in every corner, the middle one twice. The figures keep facing you
const lampNo=(h,k)=>(h.t==='odd'?1:2)+k*2; // always 1 3 5 or 2 4 6, in every chapter (Matt)
const lampText=(f,v,x,y,s)=>f.text(String(v),x,y,v>9?s*.8:s,'#fff',4.5);
function lamps(h,e,x,y,z){floorPlane(x,y,z,f=>f.rect(-.5,-.5,1,1,ironOf(h.t)[1],1.6,!e&&temple&&SG>3?'#8a78a8':0));
  FOUR().forEach(([a,b])=>{const v=lampNo(h,a<0&&b<0?1:a<0?2:b<0?0:1),K=gemOf(v),X=x+a*.395,Y=y+b*.395;stud(X,Y,z,.14,.03,[suitOf(h.t)?.lip[0]||'#5d4a78',ironOf(h.t)[2]],1.4);stud(X,Y,z+.03,.108,.025,[K[1],K[2]],1);plane([X,Y,z+.055],[r[0],r[1],0],[-d[0],-d[1],0],f=>lampText(f,v,0,0,.2))})}
// the obstacles that lie flat on the block (FLAT)
function lies(h,e,x,y,z,n){
  if(h.t==='lift'||h.t==='plate'){const I=ironOf('lift');floorPlane(x,y,z,f=>f.rect(-ES,-ES,ES*2,ES*2,I[1],1.6,!e&&temple&&SG>3?'#8a78a8':0));
    if(h.t==='lift'){floorPlane(x,y,z,f=>{f.rect(-.43,-.43,.86,.86,I[0],1.3);f.dot(0,0,.45,I[2],1.3)});FOUR().forEach(([a,b])=>stud(x+a*.42,y+b*.42,z,.055,.035,[STEEL[0],STEEL[2]],1.1));chainTop(h,x,y,z)}
    else{chainTop(h,x,y,z);slab(x,y,.41,.41,z,z+lift0(h),STEEL,null,f=>f.dot(0,0,.39,STEEL[1],1.1))}}if(h.t==='seesaw'){const I=ironOf('seesaw');floorPlane(x,y,z,f=>f.rect(-ES,-ES,ES*2,ES*2,I[1],1.6,!e&&temple&&SG>3?'#8a78a8':0));plank(x,y,z,h.to||[1,0],lift0(h),n)}
  if(h.t==='cuffs'){const I=ironOf('cuffs');floorPlane(x,y,z,f=>{f.rect(-ES,-ES,ES*2,ES*2,I[1],1.6,!e&&temple&&SG>3?'#8a78a8':0);f.dot(0,0,.52,I[2],1.2)});chainTop(h,x,y,z); // a steel ring round the foot of the pile
    for(let j=0;j<=5;j++)floorPlane(x,y,z+j*.012,f=>{f.path(()=>g.arc(0,0,.465,0,7),0,S1*.075+(j?0:2.6),j?STEEL[2]:INK)});floorPlane(x,y,z+.066,f=>{f.path(()=>g.arc(0,0,.465,0,7),0,S1*.075,STEEL[0]);for(const q of [.43,.5])f.path(()=>g.arc(0,0,q,0,7),0,1.2,INK)})}
  if(h.t==='even'||h.t==='odd')lamps(h,e,x,y,z);if(h.t==='gate')beat(x,y,z,ES-.09,gu??(h.n?1:0));if(h.t==='narrow'||h.t==='shrink')BL.iron(x,y,z);
  if(h.t==='sticky'){BL.top(x,y,z);if(e==='spring')snakeHead(x,y,z);if(temple)for(let k=0;k<3;k++){const u=still.matches?.6:(tm*.45+k*.37)%1,a=k*2.1+.6,[X,Y]=P(x+.5*Math.cos(a),y+.5*Math.sin(a),z);shape(()=>g.arc(X,Y-u*S1*.03,S1*.045*u,0,7),HL(),1)}}}
// what Decay and the Dispenser put under the pile
// (Decay: the whole top is rotten, and the pile stands on a lump of it)
const rotten=(x,y,z)=>{const K=rotK(),q=S1*.035;floorPlane(x,y,z-HB+.004,f=>{f.rect(-ES,-ES,ES*2,ES*2,K[1],1.6);for(let j=0;j<26;j++){const a1=(rnd(j*3+1)-.5)*1.02,b1=(rnd(j*5+2)-.5)*1.02;if(Math.hypot(a1,b1)>.47)f.dot(a1,b1,.012+.018*rnd(j),K[3],0)}});
  bump(x,y,z-HB,HB+.16,OCT.flatMap((t,j)=>[[.455*Math.cos(t),.455*Math.sin(t)],[.45*Math.cos(t+Math.PI/8),.45*Math.sin(t+Math.PI/8)]]),K);floorPlane(x,y,z+.16,f=>f.path(()=>{OCT.forEach((t,j)=>g[j?'lineTo':'moveTo'](.435*Math.cos(t),.435*Math.sin(t)));g.closePath()},0,q,K[3]))};
const hopper=(x,y,z)=>slab(x,y,.45,.45,z,z+.36,ironOf('disp'),(f,w,q)=>f.rect(.07,.07,w-.14,q-.14,0,1.1),f=>f.dot(0,0,.43,'#120a1a',1.4));
// An obstacle quiets the tray under it: the tray keeps its colour, but the marks on its top go (hush = how far, 0–1), so only one thing on it is a picture
let hush=0;const hs=[]; // hs[i] = that of tray i, on its way
const marks=f=>{if(hush>.98)return;g.save();g.globalAlpha*=1-hush;f();g.restore()};
const loud=h=>!h||h.trap||h.t==='plinth'||h.t==='mirror'; // the Mirror leaves the top alone
// draws the base; returns how high the coins start
function stand(e,h,x,y,z,n){
  if(e){(BASE[e]||BASE.bank)(x,y,z);z+=ebOf(e)}
  if(!h)return z;if(h.trap||h.t==='plinth'){block(x,y,z,h);return z+(h.t==='dead'&&!h.w?SUNK:TB)}if(spk(h)){spikeTile(h,e,x,y,z-(e==='magnet'?ebOf(e):0));return z}
  if(FLAT[h.t])lies(h,e,x,y,z,n);else{if(h.t!=='decay')slab(x,y,.46,.46,z,z+HB,IRON,h.b||h.next!==undefined?null:pips(h.lv));z+=HB}const up=lift0(h,n);
  if(h.t==='narrow'||h.t==='shrink')drum(x,y,z,up);
  if(h.t==='lode')shoe(x,y,z,.14,IRON,h.n?C.red:C.white);
  if(h.t==='decay')rotten(x,y,z);if(h.t==='disp')hopper(x,y,z);
  return z+up}
const TALL=()=>.4+1.3*hk, tallAt=(x,y)=>[x-r[0]*.34-d[0]*.28,y-r[1]*.34-d[1]*.28]; // where the bees fly: a full pile and a bit high, at the back left of it
// the parts that stand round the pile: list of [x, y, draw]; those behind the pile are drawn before it, the rest after
function around(i,h,x,y,z,top){
  const l=[];if(!h)return l;const t=h.t;if(t==='spikes')return spikes(i,h,x,y,z);
  if(t==='wall'||t==='lane')for(const s of [-1,1]){const a=t==='wall';if(i<0||!inRun(i,a))l.push([a?x:x+s*.47,a?y+s*.47:y,()=>BL.fence(x,y,s,a,z)])}
  if(t==='mirror'){const o=i<0?-1:G.opp(i),[ox2,oy2]=o<0?[x+1,y]:pos(o),a=Math.abs(ox2-x)>.5,s=Math.sign(a?ox2-x:oy2-y)||1,X=a?x+s*.45:x,Y=a?y:y+s*.45;
    l.push([X,Y,()=>{g.globalAlpha=.62;slab(X,Y,a?.03:.46,a?.46:.03,z,z+1.45,C.glass,(f,w,q)=>{if(w>.5){f.line(.18,q-.5,.42,q-.16,2);f.line(.3,q-.52,.5,q-.24,2)}});g.globalAlpha=1}])}
  return l}
// a number sign on a post at the back corner, always facing you, always just above the pile
function sign(h,x,y,z,top){
  const s=h.t==='even'?'2 4 6':h.t==='odd'?'1 3 5':`1–${h.v}`,bx=x-d[0]*.62,by=y-d[1]*.62,Z=Math.max(z+.4,top-.08),[X,Y]=P(bx,by,Z),[,Y0]=P(bx,by,z-HB),w=S1*(s.length>3?.68:.46),q=S1*.26,dk=h.t==='odd';
  g.lineCap='butt';g.beginPath();g.moveTo(X,Y0);g.lineTo(X,Y);ink(5);g.lineCap='round';
  g.beginPath();g.roundRect(X-w/2,Y-q,w,q,S1*.06);g.fillStyle=dk?C.dark[1]:h.t==='low'?C.stone[0]:'#fff';g.fill();ink();
  g.fillStyle=dk?'#f4efe3':INK;g.font=`800 ${S1*.21}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,X,Y-q/2+S1*.015)}
function iceBlock(x,y,z,H,left){
  g.globalAlpha=.42;slab(x,y,.47,.47,z,H,['#ffffff','#e3f3f8','#c3dfea']);g.globalAlpha=.5;
  slab(x,y,.47,.47,z,H,null,(f,w,h)=>{f.path(()=>{g.moveTo(.12,h);g.lineTo(.12,h-.16);g.arc(.17,h-.16,.05,Math.PI,0);g.lineTo(.22,h)},'#fff');f.path(()=>{g.moveTo(.6,h);g.lineTo(.6,h-.09);g.arc(.65,h-.09,.05,Math.PI,0);g.lineTo(.7,h)},'#fff');
    for(let q=left;q<3;q++){const a=q===2?.35:.75;f.path(()=>{g.moveTo(a,h);g.lineTo(a-.08,h*.7);g.lineTo(a+.07,h*.5);g.lineTo(a-.05,h*.22);g.moveTo(a+.07,h*.5);g.lineTo(a+.2,h*.38)},0,2)}});g.globalAlpha=1}
const DECOR=[
 (f,n)=>{for(const x of [n/2-.95,n/2+.15]){f.rect(x,.62,.8,.86,'#fff');f.line(x+.4,.62,x+.4,1.48);f.line(x,1.05,x+.8,1.05)}},
 (f,n)=>{f.path(()=>{g.moveTo(n/2-.4,0);g.lineTo(n/2-.4,1);g.arc(n/2,1,.4,Math.PI,0,true);g.lineTo(n/2+.4,0);g.closePath()},INK);f.path(()=>{g.moveTo(n/2-.4,0);g.lineTo(n/2+.4,0);g.lineTo(n/2+.16,.42);g.lineTo(n/2-.16,.42);g.closePath()},'#acd688')},
 (f,n)=>{f.dot(n/2,1.2,.36,'#fff');f.path(()=>{g.moveTo(n/2,1.44);g.lineTo(n/2,1.2);g.lineTo(n/2+.16,1.1)},0,2);for(let i=0;i<12;i++){const a=i*Math.PI/6;f.dot(n/2+.29*Math.cos(a),1.2+.29*Math.sin(a),.014,INK,0)}},
 (f,n)=>{f.rect(n/2-.7,.72,.62,.8,'#fbc40f');f.dot(n/2-.39,1.16,.17,'#f26a21');f.rect(n/2+.12,.9,.5,.5,'#acd688');f.path(()=>{g.moveTo(n/2+.17,.95);g.lineTo(n/2+.35,1.25);g.lineTo(n/2+.57,.95)})}];
function room(){
  const s=S(),[fl,wa]=ROOMS[G.tierOf(s.level)[0]%ROOMS.length];
  plainSides();
  SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001||k===WSKIP)return;
    const t=[-s[1],s[0]],lit=((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2,[h,w]=half(k),n=w*2,o=[s[0]*h-t[0]*w,s[1]*h-t[1]*w,0],e=[s[0]*h+t[0]*w,s[1]*h+t[1]*w],Q=[P(...o),P(...e,0),P(...e,HIGH),P(o[0],o[1],HIGH)];
    poly(Q,mix(C[wa][2],C[wa][1],Math.max(0,Math.min(1,lit))),0);plane(o,[t[0],t[1],0],[0,0,1],f=>{f.line(0,.12,n,.12);if(n>1.8)DECOR[artOf(k)](f,n)});poly(Q)});
  const mir=new Set;s.hz.forEach((h,i)=>{if(h?.t==='mirror'&&G.opp(i)>=0)mir.add(G.opp(i))});
  for(const i of cells()){const [x,y]=pos(i);floorPlane(x,y,0,f=>tile0(i,f,mir.has(i)))}}
function tile0(i,f,mir){const F=C[ROOMS[G.tierOf()[0]%ROOMS.length][0]];f.rect(-GAP/2,-GAP/2,GAP,GAP,F[0],.7);if(G.isOpen(i))f.dot(0,0,R,F[1],.9);if(mir){f.rect(-.48,-.48,.96,.96,0,5);f.rect(-.48,-.48,.96,.96,0,2.5,'#c5e4ed')}}
// a padlock on a dark plate, the same in all six rooms, so a closed spot never passes for floor. It lies on its plate, and stays low enough to leave the pile behind it alone
function padlock(x,y,o=0,z=0){slab(x,y,.44,.44,z,z+.07,boss()?ST.lock.slice(0,3):['#4a3557','#33223f','#211429'],null,f=>f.rect(-.37,-.37,.74,.74,0,1.3,boss()?ST.lock[3]:'#8a6f9c'));if(worn())BR.trim(SG,x,y,.44,.44,z+.07,.05,3);
  const [X0,Y0]=P(x,y,z+.07),X=0,Y=0,q=S1*.19,K=TC.yellow;pinned(X0+o*S1,Y0,()=>{
  shape(()=>g.roundRect(X-q*1.15,Y-q*.5,q*2.3,q*1.85,q*.35),'rgba(8,3,16,.5)',0)});
  // a solid lock lying on its plate: bow and body each have a side, down to the plate
  const bow=()=>{g.moveTo(X-q*.62,Y-q*.3);g.lineTo(X-q*.62,Y-q*.8);g.arc(X,Y-q*.8,q*.62,Math.PI,0);g.lineTo(X+q*.62,Y-q*.3)},body=()=>g.roundRect(X-q,Y-q*.45,q*2,q*1.5,q*.25),up=(v,f)=>pinned(X0+o*S1,Y0-v*S1*KZ,f),N=6;
  for(const [w,c] of [[q*.62,INK],[q*.34,'#7d889c']])for(let j=0;j<=4;j++)up(.015+.045*j/4,()=>shape(bow,0,w,c));up(.06,()=>shape(bow,0,q*.34,'#cfd8e6'));
  for(const [c,w] of [[INK,3.2],[K[2],0]])for(let j=0;j<=N;j++)up(.1*j/N,()=>shape(body,c,w));
  up(.1,()=>{shape(body,K[1],1.6);shape(()=>g.rect(X-q*.82,Y-q*.3,q*1.64,q*.24),K[0],0);
  shape(()=>{g.arc(X,Y+q*.18,q*.24,0,7)},INK,0);shape(()=>g.rect(X-q*.1,Y+q*.2,q*.2,q*.5),INK,0);
  if(icy())shape(()=>{g.moveTo(X-q*1.08,Y-q*.2);g.quadraticCurveTo(X-q,Y-q*.72,X-q*.4,Y-q*.6);g.quadraticCurveTo(X,Y-q*.78,X+q*.45,Y-q*.6);g.quadraticCurveTo(X+q,Y-q*.7,X+q*1.08,Y-q*.2);g.lineTo(X+q*.75,Y+q*.12);g.lineTo(X+q*.5,Y-q*.2);g.lineTo(X-q*.35,Y-q*.24);g.lineTo(X-q*.6,Y+q*.3);g.lineTo(X-q*.8,Y-q*.2);g.closePath()},'#f4fbff',1.3)})}
const jolt=(i,now)=>{if(!shake[i])return 0;const t=(now-shake[i])/320;if(t<1)return Math.sin(t*18)*.05*(1-t);delete shake[i];return 0};
// a spot that isn't open yet: bare floor with a small padlock
function lock(i,now){let [X,Y]=P(...pos(i),0);const q=S1*.1;if(shake[i]){const t=(now-shake[i])/320;if(t<1)X+=Math.sin(t*18)*.05*(1-t)*S1;else delete shake[i]}
  const X0=X,Y0=Y;X=Y=0;pinned(X0,Y0,()=>{g.beginPath();g.arc(X,Y-q*.5,q*.62,Math.PI,0);g.lineTo(X+q*.62,Y);g.moveTo(X-q*.62,Y-q*.5);g.lineTo(X-q*.62,Y);ink(2.2);g.beginPath();g.roundRect(X-q,Y-q*.1,q*2,q*1.5,q*.3);g.fillStyle=PAPER;g.fill();ink();g.beginPath();g.arc(X,Y+q*.6,q*.2,0,7);g.fillStyle=INK;g.fill()})}
// ---- The temple look: the same board and rules, drawn as a ruined temple at night. Every function here stands in for
// the plain one of the same name and keeps its measurements, so taps, heights and dips work the same in both looks.
const LINE_W=1.45; // outlines are heavier than in the plain look
const TC={dark:['#5d2b45','#421a33','#2a0f22'],honey:['#c9f76a','#8ad836','#4b9a22'],steel:['#a9b7cf','#7f8fae','#55627f'],lilac:['#c79bff','#9a62e8','#6535ac'],red:['#ff6a5c','#d8303a','#8f1730'],stone:['#cfc3b4','#a89a8c','#776a66'],glass:['#c8fff6','#5fe6dc','#2aa7b4'],
  yellow:['#ffe27a','#f7b52c','#b4701a'],orange:['#6d4c58','#4d3040','#33192b'],teal:['#a5e07a','#5fb64c','#2f7a3c'],white:['#eee6ff','#c3b3e6','#8573ad'],beige:['#b9adbd','#8d8197','#61566f'],rock:['#b7a9ad','#8f8089','#645663']};
// gems by number: [flat top, lit side, dark side, shine]
const GEMS=[['#ff5a5f','#e3263f','#8c1034','#ffc2b8'],['#4fb0ff','#1f78ea','#1a3f9e','#cdeaff'],['#ffc93c','#f39a16','#a95a0c','#fff0b0'],['#46dd7c','#15a957','#0b6a42','#c9ffd8'],['#c078ff','#8f3ee6','#55209c','#ecd3ff'],['#3fe4dc','#12b0b4','#0b6b7c','#d2fffa'],['#ff86c8','#ec4a9f','#9a1f6b','#ffd9ee'],['#f4f3ff','#c9c8ea','#8483b4','#ffffff'],['#ff9a4d','#ef6a1c','#9c380f','#ffdcb8'],['#c6ee4a','#8fc41c','#55800f','#f2ffc0'],['#7f86ff','#4d50d8','#2c2b8c','#d6d9ff'],['#d9a27a','#ae7148','#6c3f28','#ffe0c4']];
// the temple's stone: floor and walls
const HALL=[['#8a7ea6','#5f5480','#3d3459'],['#6d6090','#4b4069','#32294c']], hall=()=>HALL;
const rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
let tm=0; // seconds, for flames, eyes and sparks; stands still with reduced motion
const glow=(X,Y,R2,c,a=1)=>{const G2=g.createRadialGradient(X,Y,0,X,Y,R2);G2.addColorStop(0,`rgba(${c},${a})`);G2.addColorStop(.4,`rgba(${c},${a*.36})`);G2.addColorStop(1,`rgba(${c},0)`);g.save();g.globalCompositeOperation='lighter';g.fillStyle=G2;g.fillRect(X-R2,Y-R2,R2*2,R2*2);g.restore()};
const shape=(f,fill,w=1.4,col)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(w){if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else ink(w)}};
const star=(X,Y,q,c='#fff6c9')=>shape(()=>{for(let k=0;k<8;k++){const a=k*Math.PI/4,m=k%2?q*.22:q;g.lineTo(X+Math.cos(a)*m,Y+Math.sin(a)*m)}g.closePath()},c,0);
let FIRE=['#e2401c','#ff9a2e','#ffe98a','255,140,50']; // a boss's room can have a fire of its own
function flame(X,Y,q,s=0,cols=FIRE.slice(0,3),gl=1){
  glow(X,Y-q,q*4.6*gl,FIRE[3],.42+.07*Math.sin(tm*9+s));
  cols.forEach((c,k)=>{const m=q*(1-.3*k),h=m*(2.5+.28*Math.sin(tm*8+s+k)),b=m*.4*Math.sin(tm*6+s*2+k);
    shape(()=>{g.moveTo(X-m*.8,Y);g.bezierCurveTo(X-m*1.35,Y-h*.45,X-m*.25+b*.4,Y-h*.55,X+b,Y-h);g.bezierCurveTo(X+m*.3+b*.4,Y-h*.6,X+m*1.35,Y-h*.4,X+m*.8,Y);g.quadraticCurveTo(X,Y+m*.45,X-m*.8,Y);g.closePath()},c,k?0:1.4)})}
const leaf=(X,Y,q,a,c='#5fae3f')=>{g.save();g.translate(X,Y);g.rotate(a);shape(()=>{g.moveTo(0,0);g.quadraticCurveTo(q*.6,-q*.6,q*1.3,0);g.quadraticCurveTo(q*.6,q*.6,0,0)},c,1);g.restore()};
// a vine through screen points, with leaves
function vine(p,q=S1*.05){for(const [w,c] of [[q*.9+2.6,INK],[q*.9,'#3f8a3a']]){shape(()=>{g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p.at(-1))},0,w,c)}
  p.forEach((a,i)=>{if(i){leaf(a[0],a[1],q*1.9,i%2?.5:2.5,i%3?'#6dbb45':'#4d9a3c')}})}
// an eight-sided block that turns with the room; faces catch the light from the right
const OCT=[...Array(8).keys()].map(k=>k*Math.PI/4+Math.PI/8);
// a gem: like the block, but matching gems in a pile are parted by a faint line and different ones by a dark one,
// so a pile reads as a few blocks of colour
function gem(x,y,z0,z1,q,K,below){
  const pt=(a,z)=>P(x+Math.cos(a)*q,y+Math.sin(a)*q,z),F=OCT.filter(a=>Math.cos(a+Math.PI/8)*d[0]+Math.sin(a+Math.PI/8)*d[1]>.01).sort((a,b)=>{const m=a=>Math.cos(a+Math.PI/8)*r[0]+Math.sin(a+Math.PI/8)*r[1];return m(b)-m(a)});
  const pts=F.map(a=>[a,a+Math.PI/4]);
  for(const [a,b] of pts){const n=a+Math.PI/8,c=mix(K[2],K[1],Math.max(0,Math.min(1,(Math.cos(n)*r[0]+Math.sin(n)*r[1]+.8)/1.3)));poly([pt(a,z0),pt(b,z0),pt(b,z1),pt(a,z1)],c,0);g.strokeStyle=c;g.lineWidth=.8;g.stroke()}
  shape(()=>pts.forEach(([,b])=>{g.moveTo(...pt(b,z0));g.lineTo(...pt(b,z1))}),0,1,'rgba(28,13,36,.22)');
  const all=pts.flat(),sx=a=>Math.cos(a)*r[0]+Math.sin(a)*r[1],L=all.reduce((m,a)=>sx(a)<sx(m)?a:m),Rr=all.reduce((m,a)=>sx(a)>sx(m)?a:m);
  shape(()=>{for(const a of [L,Rr]){g.moveTo(...pt(a,z0));g.lineTo(...pt(a,z1))}},0,1.4);
  shape(()=>pts.forEach(([a,b])=>{g.moveTo(...pt(a,z0));g.lineTo(...pt(b,z0))}),0,below?1:2.3,below?'rgba(28,13,36,.34)':INK)}
function prism(x,y,z0,z1,q,K){
  const pt=(a,m,z)=>P(x+Math.cos(a)*q*m,y+Math.sin(a)*q*m,z);
  for(let k=0;k<8;k++){const a=OCT[k],b=a+Math.PI/4,n=a+Math.PI/8,c=Math.cos(n),s=Math.sin(n);if(c*d[0]+s*d[1]<=.01)continue;
    poly([pt(a,1,z0),pt(b,1,z0),pt(b,1,z1),pt(a,1,z1)],mix(K[2],K[1],Math.max(0,Math.min(1,(c*r[0]+s*r[1]+.8)/1.3))),1)}
  cap(x,y,z1,q,K)}
function cap(x,y,z1,q,K){const pt=(a,m,z)=>P(x+Math.cos(a)*q*m,y+Math.sin(a)*q*m,z);
  poly(OCT.map(a=>pt(a,1,z1)),K[0],1);
  for(let k=0;k<8;k++){const a=OCT[k],b=a+Math.PI/4,n=a+Math.PI/8,l=(Math.cos(n)*r[0]+Math.sin(n)*r[1])*.5-(Math.cos(n)*d[0]+Math.sin(n)*d[1])*.5;
    poly([pt(a,.97,z1),pt(b,.97,z1),pt(b,.72,z1),pt(a,.72,z1)],l>0?mix(K[0],K[3],Math.min(1,l*1.1)):mix(K[0],K[1],Math.min(1,-l*1.5)),0)}
  shape(()=>{OCT.forEach((a,i)=>{const p=pt(a,.72,z1);i?g.lineTo(...p):g.moveTo(...p)});g.closePath()},K[0],.7)}
const big=(t,X,Y,s,sy=1)=>{g.save();g.translate(X,Y);g.scale(1,sy);g.font=`700 ${s}px Skranji,"DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=Math.max(2.4,s*.2);g.strokeText(t,0,0);g.fillStyle='#fff';g.fillText(t,0,0);g.restore()};
const gemOf=v=>typeof v==='object'?v.k==='key'?KEYK:(v.k==='hid'?boss()&&ST.hid||['#8f86a3','#675d7d','#3f3654','#c9c0dc']:v.k==='mimic'?MIMK:v.k==='wild'?WILDK:GEMS[7]):GEMS[(v-1)%GEMS.length];
const eyes=(X,Y,w,q,c)=>{for(const s of [-1,1]){glow(X+s*w,Y,q*4,c==='#ffd34a'?'255,200,60':c==='#ff3b2f'?'255,60,40':'70,240,255',.5);shape(()=>g.ellipse(X+s*w,Y,q,q*.75,s*.25,0,7),c,1)}};

const KEYK=['#54473d','#36302b','#1a1613','#a08a5c'];
const JADE=['#7fe07a','#45b058','#1f6b45','#b9f5a0']; // the snake: [top, lit side, dark side, shine]
// the snake's head lies on its own coils, at the corner nearest you when the level starts. Seen from above, snout to the corner
function snakeHead(x,y,z){const m=ES-.13,u=m-.02,[X0,Y0]=P(x+u,y+u,z),X=0,Y=0,q=S1*.175,w=still.matches?0:Math.sin(tm*1.8)*q*.12,h=S1*.07,at=l=>()=>{l.forEach(([a,b],k)=>g[k?'lineTo':'moveTo'](X+w+a*q,Y+b*q));g.closePath()};
  const L=[[-.7,-1.15],[.7,-1.15],[1.35,-.45],[1.2,.25],[.5,.85],[-.5,.85],[-1.2,.25],[-1.35,-.45]];
  for(const [c,l] of [[INK,3.2],[JADE[2],0]])for(let k=0;k<=3;k++)pinned(X0,Y0+h*k/3,()=>shape(at(L),c,l,INK)); // its side, down to the coils
  pinned(X0,Y0,()=>{
  if((tm*.6)%1<.3)shape(()=>{g.moveTo(X+w,Y+q*.9);g.lineTo(X+w,Y+q*1.7);g.lineTo(X+w-q*.35,Y+q*2.1);g.moveTo(X+w,Y+q*1.7);g.lineTo(X+w+q*.35,Y+q*2.1)},0,2.4,'#ff4d5a');
  shape(at(L),JADE[0],0);shape(at([[-.7,-1.15],[.7,-1.15],[.45,.1],[-.45,.1]]),JADE[3],0);shape(at([[-.7,-1.15],[-.45,.1],[-.5,.85],[-1.2,.25],[-1.35,-.45]]),JADE[1],0);shape(at(L),0,1.6);
  shape(at([[0,-1],[.3,-.6],[0,-.2],[-.3,-.6]]),'#e3263f',1);
  for(const e of [-1,1]){shape(at([[e*.42,.1],[e*1.05,-.32],[e*1.05,.12],[e*.6,.36]]),'#ffe14d',1);shape(()=>g.ellipse(X+w+e*q*.78,Y+q*.08,q*.1,q*.2,0,0,7),INK,0);shape(()=>g.arc(X+w+e*q*.2,Y+q*.62,q*.08,0,7),INK,0)}})}
// the Ouroboros (Dec 29 2026): the Snake's skin on one long snake that lies round the pile with its tail in its mouth. at(s) = a place on its loop, s from the tail (0) to
// the head (1). Its spots go round one place while the pile turns
const loopOf=fn=>s=>{const [x,y]=fn(s),[X,Y]=fn(s+.004),l=Math.hypot(X-x,Y-y);return [x,y,(X-x)/l,(Y-y)/l]};
const ringAt=loopOf(s=>{const a=Math.PI/4+s*Math.PI*2,c=Math.cos(a),n=Math.sin(a),q=.488/(Math.abs(c)**5+Math.abs(n)**5)**.2;return [c*q,n*q]});
const ringBody=(at,w)=>{const a=[],b=[];for(let j=0;j<=48;j++){const s=j/48,[x,y,u,v]=at(s),q=w*Math.min(1,.3+s*5);a.push([x-v*q,y+u*q]);b.unshift([x+v*q,y-u*q])}return a.concat(b)};
const ringPart=(at,s,q,l)=>{const [x,y,u,v]=at(s);return l.map(([a,b])=>[x+(u*a-v*b)*q,y+(v*a+u*b)*q])};
const RINGK=['#35a06a','#226f4b'],RINGHEAD=[[1.35,-.4],[1.35,.4],[.55,.95],[-.45,.85],[-1.1,.5],[-1.1,-.5],[-.45,-.85],[.55,-.95]], outline=l=>()=>{l.forEach(([a,b],k)=>g[k?'lineTo':'moveTo'](a,b));g.closePath()};
const RINGTOP=ringBody(ringAt,.07),RINGIN=ringBody(ringAt,.042);
function ringSpots(f,at,n,q,col){for(let k=0;k<n;k++){const s=(k+swing())/n;f.path(outline(ringPart(at,s,q*Math.min(1,s*7),[[1,0],[0,.75],[-1,0],[0,-.75]])),col,0)}}
function ringHead(f,at,q,col,eye,lw=1.5){const pt=l=>outline(ringPart(at,.985,q,l));f.path(pt(RINGHEAD),col[0],lw);f.path(pt([[1.35,-.4],[1.35,.4],[.3,.3],[.3,-.3]]),col[1],0);f.path(pt([[-.1,0],[-.5,.32],[-.95,0],[-.5,-.32]]),'#e3263f',1);
  for(const e of [-1,1]){f.path(pt([[.75,e*.42],[.35,e*.85],[0,e*.75],[.2,e*.4]]),eye,1);f.path(pt([[.52,e*.52],[.36,e*.72],[.26,e*.66],[.4,e*.48]]),INK,0)}}
const AWAKE=['#8fb4e0','#5f86bd','#3a5488']; // the Safe: blue stone, so it doesn't pass for floor
// ---- the special trays, painted on their floor tile. The pile leaves the four corners free, so that's where the picture is
const colOf=k=>(temple?TC:C)[k]||C[k], slate=(x,y,z,c,f)=>floorPlane(x,y,z,p=>{p.rect(-ES,-ES,ES*2,ES*2,c,1.8);f?.(p)});
// small pictures in the corners, upright as the room lies when a level starts
const signs=(x,y,z,f,q=.4)=>{for(const a of [-1,1])for(const b of [-1,1])lying(x+a*q,y+b*q,z,f)};
const gemAt=(f,a,b,m,c)=>f.path(()=>{for(const [u,v] of [[-m,0],[0,m],[m,0],[0,-m]])g.lineTo(a+u,b+v);g.closePath()},c,1.2);
Object.assign(BASE,{ // Gold, Safe, Forge, Snake and Magnet: see THE BLOCKS
  echo(x,y,z){const c=colOf('lilac');slate(x,y,z,c[1],f=>{f.rect(-.5,-.5,1,1,c[0],1.2);for(const q of [.48,.45])f.dot(0,0,q,0,1.2)});corners(x,y,z,.41,(f,a,b)=>{f.dot(a,b,.085,'#f0dcff',1.2);f.dot(a,b,.045,'#9a62e8',0)})},
  bank(x,y,z){const c=colOf('green');slate(x,y,z,c[1],f=>f.rect(-.5,-.5,1,1,c[0],1.2));signs(x,y,z,f=>f.text('$',0,0,.2))},
  // the builder's basic trays: a small picture of what the deal does
  fill(x,y,z){const c=colOf('green');slate(x,y,z,c[1],f=>f.rect(-.5,-.5,1,1,c[0],1.2));signs(x,y,z,f=>{for(let k=0;k<3;k++)f.rect(-.1+k*.07,-.09,.055,.06+k*.06,'#fff',.9)})},
  keep(x,y,z){const c=colOf('pink');slate(x,y,z,c[1],f=>f.rect(-.5,-.5,1,1,c[0],1.2));signs(x,y,z,f=>{f.rect(-.1,-.09,.2,.17,'#fff',.9);f.line(-.1,.02,.1,.02,.9);f.dot(0,.01,.03,'#fbc40f',.9)})},
  queue(x,y,z){const c=C.beige;slate(x,y,z,c[1],f=>f.rect(-.5,-.5,1,1,c[0],1.2));signs(x,y,z,f=>{f.rect(-.1,.06,.2,.05,INK,0);f.path(()=>{for(const [a,b] of [[-.04,.03],[-.04,-.03],[-.09,-.03],[0,-.12],[.09,-.03],[.04,-.03],[.04,.03]])g.lineTo(a,b);g.closePath()},'#fff',.9)})}});
// where a special tray lies at the edge, its tile goes over it: the block under it has the tray's own side instead of the room's stone.
// f = that side, bottom left is 0,0 · w × h its size · k = which side of the room · c(light, dark) = a colour in this side's light
const RIMS={
  gold(f,w,h,k,c){const y=colOf('yellow');f.rect(0,0,w,h,c(y[1],y[2]),0);f.rect(0,h*.78,w,h*.22,c(y[0],y[1]),1);for(let j=0;j<5;j++)gemAt(f,(j+.5)*w/5,h*.38,h*.24,j%2?c('#ffffff','#ead9b0'):temple?'#e3263f':'#fff')},
  magnet(f,w,h,k,c){const R0=colOf('red');f.rect(0,0,w,h,temple?c('#6b1f3a','#43102a'):c(C.steel[1],C.steel[2]),0);f.rect(0,h*.3,w,h*.4,c(R0[0],R0[1]),1.4)},
  // the melt runs out of the cracks and down the rock
  forge(f,w,h,k,c){f.rect(0,0,w,h,temple?c('#6a2f24','#431a1c'):c(C.orange[1],C.orange[2]),0);for(const [u,q,l] of [[w/2-.2,.07,.95],[w/2+.2,.07,.7],[.1,.045,.5],[w-.12,.045,.62]])for(const [m,e] of [['#e2401c',1],['#ffb83a',.55]])f.path(()=>{const a=q*e,b=h*(1-l*(e<1?.82:1));g.moveTo(u-a*1.5,h);g.quadraticCurveTo(u-a,h*.9,u-a,b+a);g.arc(u,b+a,a,Math.PI,Math.PI*2);g.quadraticCurveTo(u+a,h*.9,u+a*1.5,h);g.closePath()},m,e<1?0:1.2)},
  ring(f,w,h,k,c){f.rect(0,0,w,h,c(JADE[1],JADE[2]),0);for(let j=0;j<5;j++)gemAt(f,(j+.5)*w/5,h*.5,h*.2,c('#ffe14d','#d9b02e'))},
  safe(f,w,h,k,c){const y=temple?AWAKE:C.steel;f.rect(0,0,w,h,c(y[1],y[2]),0);f.rect(.05,h*.18,w-.1,h*.64,c(y[0],y[1]),1.2);f.rect(.11,h*.42,w-.22,h*.16,'#59f0ff',.8);for(const u of [.08,w/2,w-.08])f.dot(u,h*.5,h*.2,c('#f4ecff','#cfc2e6'),1)},
  // the coils again, one on top of the other
  spring(f,w,h,k,c){f.rect(0,0,w,h,c(JADE[2],JADE[2]),0);for(const [y,a,b] of [[0,1,2],[.5,0,1]]){f.path(()=>g.roundRect(0,h*y,w,h*.5,h*.2),c(JADE[a],JADE[b]),1.4);for(let j=0;j<6;j++)gemAt(f,(j+(y?.5:1))*w/6,h*(y+.25),h*.13,'#ffd84d')}},
  echo(f,w,h,k,c){const y=colOf('lilac');f.rect(0,0,w,h,c(y[1],y[2]),0);for(const q of [.8,.5,.2])f.path(()=>{g.moveTo(0,h*q);for(let j=0;j<6;j++)g.quadraticCurveTo((j+.5)*w/6,h*(q+(j%2?.22:-.22)),(j+1)*w/6,h*q)},0,1.6,'#f0dcff')},
  bank(f,w,h,k,c){plainRim('green')(f,w,h,k,c);for(let j=0;j<3;j++)f.text('$',(j+.5)*w/3,h*.5,h*.8)}};
// Spikes: a black band with a red edge, only while the tray's own are up (su = 1 up, 0 down); down, the room's stone is back
RIMS.spikes=(f,w,h,k,c)=>{f.rect(0,0,w,h,c(IRON[1],IRON[2]),0);f.rect(0,h*.6,w,h*.4,c('#e0323c','#b3202f'),1)};
const plainRim=n=>(f,w,h,k,c)=>{const y=colOf(n);f.rect(0,0,w,h,c(y[1],y[2]),0);f.rect(.05,h*.2,w-.1,h*.6,c(y[0],y[1]),1)};
for(const [k,n] of [['fill','green'],['keep','pink'],['queue','beige']])RIMS[k]=plainRim(n);
// It's thicker than the floor (.2), so it covers the stone and the start of the rock below.
// z = how high the tile lies: on a step it shows on every side, down to the step's foot
function skirt(e,i,z=0){if(!z&&e!=='spikes')return BL.side(...pos(i),e,null,edgeSides(...pos(i)));const [x,y]=pos(i),h=e==='spikes'?.17:z?Math.min(.36,z):.36;
  SIDES.forEach((n,k)=>{const c=n[0]*d[0]+n[1]*d[1];if(c<=.001||!z&&n[0]*x+n[1]*y+ES<half(k)[0]-.01)return;
    const t=[-n[1],n[0]],lit=Math.max(0,Math.min(1,((n[0]*r[0]+n[1]*r[1])/.7071+1)/2)),at=(s,v)=>[x+n[0]*ES+t[0]*ES*s,y+n[1]*ES+t[1]*ES*s,v],q=[at(-1,-h),at(1,-h),at(1,0),at(-1,0)].map(p=>P(...p));
    g.save();g.beginPath();q.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();
    plane(at(-1,-h),[t[0],t[1],0],[0,0,1],f=>(RIMS[e]||RIMS.bank)(f,GAP,h,k,(a,b)=>mix(b,a,lit)));g.restore();poly(q,0,1.8)})}
// ==== THE BLOCKS (Matt, Dec 27 2026): every tray stands on its own block of the board, and at the edge you see the block's side.
// A special tray is what its block is made of; an obstacle is something black fitted over it, so both show at once and each is drawn only once.
// Plain blocks stay bare: one with a picture on it looked as if it could do something. The sheets: sketches/tray-blocks.png and tray-blocks-2.png.
// The drawings are GAP wide and HH high; BD is how deep the blocks really are, less on a short screen (size()).
const FULL=1.25; // a full block, about a cube: what a phone with room for it shows, and the title screen and the sketches
let BD=.8;
const FLAT={even:1,odd:1,gate:1,sticky:1,wall:1,lane:1,narrow:1,shrink:1,lift:1,plate:1,seesaw:1,cuffs:1,mirror:1}; // these lie flat on the tray; the others stand on a black slab. The Mirror is only its glass, so the tray's top stays in sight (Matt, Dec 29)
const BL=(()=>{
  const JADE0=['#7fe07a','#45b058','#1f6b45'],E=GAP/2,HH=1.32,w=GAP,h=HH,m=w/2;let X0=0,Y0=0,LT=1,KS=[];
  const up=e=>VW.trup?.[e]||0; // a special tray bought up in the shop (the run's upgrades)
  const c=(a,b)=>mix(b,a,LT), nt=k=>{const n=SIDES[k];return [n,[-n[1],n[0]]]}, seen=k=>SIDES[k][0]*d[0]+SIDES[k][1]*d[1]>.001;
  // face k, q further in (or out, below 0); u and v from its bottom left corner
  const pt=(k,u,v,q=0)=>{const [n,t]=nt(k);return P(X0+n[0]*(E-q)+t[0]*(u-E),Y0+n[1]*(E-q)+t[1]*(u-E),(v-HH)*BD/HH)};
  const F=(k,q,fn)=>{const [n,t]=nt(k);plane([X0+n[0]*(E-q)-t[0]*E,Y0+n[1]*(E-q)-t[1]*E,-BD],[t[0],t[1],0],[0,0,BD/HH],fn)};
  const pg=l=>()=>{l.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](a,b));g.closePath()}, bx=(a,b,p,q)=>pg([[a,b],[a+p,b],[a+p,b+q],[a,b+q]]), circ=(x,y,q)=>()=>g.arc(x,y,q,0,7);
  const arch=(a,y0,y1)=>()=>{g.moveTo(m-a,y0);g.lineTo(m-a,y1);g.arc(m,y1,a,Math.PI,0,true);g.lineTo(m+a,y0);g.closePath()};
  const clip=(k,s,fn)=>{g.save();F(k,0,f=>f.path(s,0,0));g.clip();fn();g.restore()}, whole=bx(0,0,w,h);
  // a hole with a back wall, q deep: you see its sill and one side of it
  const recess=(k,s,q,jamb,sill,[x0,x1,y0],back)=>{const t=nt(k)[1],X=t[0]*d[0]+t[1]*d[1]>0?x0:x1;F(k,0,f=>f.path(s,jamb,0));clip(k,s,()=>{back();poly([pt(k,x0,y0),pt(k,x1,y0),pt(k,x1,y0,q),pt(k,x0,y0,q)],sill,1.1);poly([pt(k,X,y0),pt(k,X,y0,q),pt(k,X,h,q),pt(k,X,h)],jamb,1.1)});F(k,0,f=>f.path(s,0,1.8))};
  // something that sticks out by q. s = its outline; with an argument it's a function of how far out: s(v) = the outline there
  const raise=(k,s,q,side,front,lw=1.5)=>{const n=Math.max(4,Math.ceil(q/.015)),at=v=>s.length?s(v):s;for(let j=0;j<=n;j++)F(k,-q*j/n,f=>f.path(at(q*j/n),INK,lw*2));for(let j=0;j<=n;j++)F(k,-q*j/n,f=>f.path(at(q*j/n),side,0));F(k,-q,f=>f.path(at(q),front,lw))};
  const gem4=(x,y,a,b,f)=>{const s=[[x-a,y],[x,y+b],[x+a,y],[x,y-b]];f.path(pg(s),'#e3263f',0);f.path(pg([s[0],s[1],s[3]]),'#ff6a78',0);f.path(pg(s),0,1.5)};
  const plate=(a,b)=>k=>F(k,0,f=>{f.rect(0,0,w,h,c(...a),0);f.rect(.07,.07,w-.14,h-.14,c(...b),1.1)});
  const thin=(f,l)=>{g.globalAlpha*=.45;for(const [x,y,X,Y] of l)f.line(x,y,X,Y,1);g.globalAlpha/=.45};
  // ---- plain blocks: only the room's own material, no picture
  const plain=k=>{const G=floorOf(),s=temple?SG:-1;F(k,0,f=>{
    if(s===5){const a=pt(k,0,h),b=pt(k,0,0),G2=g.createLinearGradient(0,a[1],0,b[1]);G2.addColorStop(0,c(G[1],G[2]));G2.addColorStop(1,'rgba(20,14,50,0)');f.path(whole,G2,0);f.line(0,h,w,h,1.4);return} // the Other Side: it fades into nothing
    f.rect(0,0,w,h,c(G[1],G[2]),0);
    if(s>6&&ST.side)ST.side(f,w,h,k,c,40+Math.round((X0*3+Y0*7)/GAP),Math.round((X0+Y0)/GAP+NX+NY));
    else if(s===0)thin(f,[[0,.44,w,.44],[0,.88,w,.88],[.7,0,.7,.44],[.34,.44,.34,.88],[.78,.88,.78,h]]);
    else if(s===1)thin(f,[[0,.2,w,.2],[0,h-.2,w,h-.2]]);
    else if(s===2)thin(f,[[0,.5,.4,.7],[.4,.7,.75,.42],[.75,.42,w,.6],[.4,.7,.5,h]]);
    else if(s===3)thin(f,[[.08,.08,w-.08,.08],[.08,h-.08,w-.08,h-.08],[.08,.08,.08,h-.08],[w-.08,.08,w-.08,h-.08]]);
    else if(s===4)thin(f,[[0,h-.16,w,h-.16],[0,h-.26,w,h-.26]]);
    else thin(f,[[0,h-.2,w,h-.2]]);
    f.rect(0,0,w,h,0,1.6)})};
  // ---- special trays. side = with its picture, plate = without, for when an obstacle is cut into it
  const MAT={
    maw:{plate:plate(['#9a63e6','#5a2f9c'],['#ae7cf2','#6a3bb0']),side(k){const t=ac===null?1:ac,J=jawAt(t),shut=Math.max(0,J),wide=Math.max(0,-J),cy=.64,bone=c('#fff3dc','#cdb6c4'),N=4;
      const x0=.13-.05*wide-.03*shut,x1=w-x0,y0=.17-.09*wide+.09*shut,y1=1.12+.1*wide-.09*shut,p=(x1-x0)/N,mouth=()=>g.roundRect(x0,y0,x1-x0,y1-y0,.2),grind=t>.33&&t<.8?Math.sin(t*150)*.022*shut:0,K=mawK(X0,Y0,t);
      F(k,0,f=>{f.rect(0,0,w,h,c('#9a63e6','#5a2f9c'),0);f.path(()=>g.roundRect(x0-.07,y0-.07,x1-x0+.14,y1-y0+.14,.26),c('#c79bff','#7d4cc4'),1.4);
        // the lips wrinkle as the jaws clench
        if(shut>.4)for(const u of [.06,w-.06])for(const v of [-.2,0,.2])f.line(u-.045,cy+v*1.2,u+.045,cy+v*.7,1.5)});
      recess(k,mouth,.16,c('#8c1a4a','#5c0f38'),c('#ff7aa0','#c2406e'),[x0,x1,y0],()=>F(k,.16,f=>{f.rect(-.3,-.3,w+.6,h+.6,c('#5c0f38','#3a0826'),0);f.dot(m,.5,.3+.12*wide,c('#3a0826','#260418'),0)}));
      const coin=(f,x,y,q)=>{f.path(oct(x,y-.05,q),c(K[2],mix2(K[2])),1.4);f.path(oct(x,y,q),c(K[0],K[1]),1.5);f.path(oct(x,y,q*.72),c(K[1],K[2]),1)};
      clip(k,mouth,()=>{
        if(K)F(k,.09,f=>{const q=.33,y=cy+.02;if(t<=.33)coin(f,m,y+.05*wide,q*(1+.1*wide));
          else if(t<.68)for(const s of [-1,1]){const a=(t-.33)/.35,X=m+s*(.05+.12*a),Y=y-.16*a*a,z=[[0,.6],[.09,.2],[-.06,.06],[.07,-.1],[-.03,-.6]];g.save();f.path(pg([...z.map(([u,v])=>[X+u,Y+v]),[X+s*.7,Y-.6],[X+s*.7,Y+.6]]),0,0);g.clip();coin(f,X,Y,q);f.path(()=>z.forEach(([u,v],j)=>g[j?'lineTo':'moveTo'](X+u,Y+v)),0,3.4);g.restore()}
          else if(t>.82)coin(f,m,y-.7*(1-(t-.82)/.18)**2,q)});
        // shut, the lower teeth go between the upper ones
        const jaw=(q,top)=>F(k,q,f=>{const off=top?0:shut*p/2;for(let j=-1;j<=N;j++){const a=x0+j*p+off+(top?grind:-grind),end=j<=0||j>=N-1,l=Math.max(.1,(end?.3:.36)*(1-.45*wide)+(end?.34:.3)*shut),b=top?y1+.02:y0-.02,e=top?b-l:b+l;f.path(()=>{g.moveTo(a+.008,b);g.lineTo(a+p-.008,b);g.quadraticCurveTo(a+p*.9,b+(e-b)*.55,a+p/2,e);g.quadraticCurveTo(a+p*.1,b+(e-b)*.55,a+.008,b);g.closePath()},bone,1.5)}});
        jaw(.02,true);jaw(.02,false)});
      F(k,0,f=>f.path(mouth,0,2+1.2*shut));
      // splinters shoot out of the mouth, at both bites
      if(K)for(const [t0,n] of [[.32,9],[.67,6]]){const a=(t-t0)/.3;if(a>0&&a<1)for(let j=0;j<n;j++){const w0=rnd(j*5+k*3+t0*9)*6.283,v=.35+.5*rnd(j*7+k+t0),X=m+Math.cos(w0)*v*a*1.1,Y=cy+Math.sin(w0)*v*a+.25*a-.95*a*a,q=(.08+.1*rnd(j*3+k))*(1-.6*a);F(k,-.75*a*(.4+rnd(j+k*2)),f=>f.path(pg([0,2.2,4].map((b,i)=>[X+q*(i?1:1.7)*Math.cos(b+a*9+j),Y+q*(i?1:1.7)*Math.sin(b+a*9+j)])),c(K[j%2],K[j%2+1]),1.2))}}}},
    ped:{plate:plate(['#f1e4cf','#b9a2ae'],['#fff6e6','#cbb6bd']),side(k){const I=['#fff6e6','#c9b4bc'],D=['#d8c4b4','#97818f'];
      F(k,0,f=>{f.rect(0,0,w,h,c('#e6d6c2','#a892a0'),0)});
      // the shaft, with its grooves; a foot and a head that stick out
      F(k,0,f=>{for(const x of [.09,w-.17])f.path(()=>g.roundRect(x,.3,.08,h-.6,.04),c(...D),1)});
      raise(k,bx(0,0,w,.2),.07,c(...D),c(...I),1.6);raise(k,bx(0,h-.2,w,.2),.07,c(...D),c(...I),1.6);
      // the first coin is there, the places above it are still empty
      const cw=.5,ch=.18,yy=.25,X=q=>m+q*cw/2;F(k,0,f=>f.rect(m-.33,.2,.66,h-.4,c('#e2703a','#9c4322'),1.5));
      for(let j=3;j>=1;j--)F(k,0,f=>f.rect(X(-1),yy+j*(ch+.02),cw,ch,c('#a8452a','#6e2a20'),1.1));
      raise(k,bx(X(-1),yy-.05,cw,ch+.05),.08,c(...D),c(...I),1.8);F(k,-.08,f=>{f.rect(X(.42),yy-.05,cw*.29,ch+.05,c('#e6d6c2','#a892a0'),0);f.rect(X(-1),yy-.05,cw,ch+.05,0,1.8);for(const q of [-.42,.42])f.line(X(q),yy-.05,X(q),yy+ch,1)})}},
    gold:{plate:plate(['#ffd548','#d09a18'],['#f3bd2c','#ba8514']),side(k){F(k,0,f=>{f.rect(0,0,w,h,c('#ffd548','#d09a18'),0);for(const [a,b,p,q] of [[0,h,.13,h-.13],[w,h,w-.13,h-.13],[0,0,.13,.13],[w,0,w-.13,.13]])f.line(a,b,p,q,1.1)});
      recess(k,bx(.13,.13,w-.26,h-.26),.07,c('#b87a10','#7d4f0c'),c('#ffe98a','#e8b838'),[.13,w-.13,.13],()=>F(k,.07,f=>{f.rect(-.1,-.1,w+.2,h+.2,c('#e8a81c','#a8720f'),0);for(let j=0;j<16;j+=2)f.path(()=>{const a=j*Math.PI/8,b=a+Math.PI/8;g.moveTo(m,h/2);g.lineTo(m+1.2*Math.cos(a),h/2+1.2*Math.sin(a));g.lineTo(m+1.2*Math.cos(b),h/2+1.2*Math.sin(b));g.closePath()},c('#f7c436','#c08a1a'),0)}));
      const t=Math.max(.06,Math.abs(Math.cos(swing()*Math.PI*2))),el=q=>()=>g.ellipse(m,h/2,q*t,q,0,0,7);raise(k,el(.33),.05+.06*hump(),c('#b87a10','#7d4f0c'),c('#ffe060','#e6b030'));F(k,-.05-.06*hump(),f=>{f.path(el(.26),c('#ffd034','#d29a1c'),1.1);gem4(m,h/2,.15*t,.19,f)});
      // upgraded: more coins round the big one, two a level
      F(k,0,f=>[[.25,.27],[w-.25,.27],[.25,h-.27],[w-.25,h-.27]].slice(0,2*up('gold')).forEach(([x,y])=>{f.dot(x,y,.11,c('#ffe060','#e6b030'),1.4);gem4(x,y,.05,.07,f)}))}},
    safe:{plate:plate(['#7ea4d6','#45639c'],['#8fb4e0','#5577b0']),side(k){const y=h/2-.02;F(k,0,f=>{f.rect(0,0,w,h,c('#7ea4d6','#45639c'),0);f.rect(.07,.07,w-.14,h-.14,0,1);for(const a of [.15,w-.15])for(const b of [.15,h-.15])f.dot(a,b,up('safe')?.085:.045,up('safe')?c('#ffd548','#c08a1a'):c('#f4ecff','#c3cbe8'),1.1)});
      recess(k,circ(m,h/2,.46),.08,c('#2c4270','#1b2a4c'),c('#a9c8ee','#6f8fc4'),[m-.46,m+.46,h/2-.5],()=>F(k,.08,f=>{f.rect(-.2,-.2,w+.4,h+.4,c('#a9c8ee','#6f8fc4'),0);f.dot(m,h/2,.44,c('#3a5488','#24365e'),1.3)}));
      raise(k,circ(m,y,.36),.05,c('#4a6ca6','#2e4676'),c('#8fb4e0','#5577b0'));F(k,-.05,f=>f.dot(m,y,.3,0,1));
      F(k,-.11,f=>{const tn=.5+swing()*Math.PI*2/3,L=(a,l,col)=>f.path(()=>{g.moveTo(m-.24*Math.cos(a),y-.24*Math.sin(a));g.lineTo(m+.24*Math.cos(a),y+.24*Math.sin(a))},0,l,col);for(let j=0;j<3;j++)L(j*Math.PI/3+tn,S1*.062);for(let j=0;j<3;j++)L(j*Math.PI/3+tn,S1*.04,'#59f0ff');for(let j=0;j<6;j++)f.dot(m+.24*Math.cos(j*Math.PI/3+tn),y+.24*Math.sin(j*Math.PI/3+tn),.045,'#59f0ff',1.2);f.dot(m,y,.085,'#f4ecff',1.4)})}},
    forge:{plate:k=>F(k,0,f=>{f.rect(0,0,w,h,c('#8a4030','#562621'),0);for(const [y,o] of [[0,.2],[.33,.95],[.66,.16],[.99,.9]]){f.line(0,y,w,y,1);f.line(o,y,o,y+.33,1)}}),
     side(k){this.plate(k);F(k,0,f=>{for(let j=0;j<6;j++){const a=Math.PI*j/6,b=a+Math.PI/6,q=(v,l)=>[m+l*Math.cos(v),.56+l*Math.sin(v)];f.path(pg([q(a,.37),q(a,.49),q(b,.49),q(b,.37)]),c('#b5614a','#74362c'),1.2)}for(const x of [m-.49,m+.37])f.rect(x,0,.12,.56,c('#b5614a','#74362c'),1.2)});
      recess(k,arch(.37,.1,.56),.14,c('#c2340f','#a02a10'),'#ffb83a',[m-.37,m+.37,.1],()=>F(k,.14,f=>{const b=hump();f.rect(-.2,-.2,w+.4,h+.4,b>.4?'#ffa52e':'#ff7a1f',0);f.dot(m,.4,.46+.14*b,b>.4?'#ffd34a':'#ffa52e',0);f.dot(m,.34,.32+.16*b,b>.4?'#fff0a8':'#ffd34a',0)}));
      clip(k,arch(.37,.1,.56),()=>{for(const [q,cl,z] of [[.12,'#ff5a1f',1],[.09,'#ffb02e',.72],[.07,'#fff0a8',.42]])F(k,q,f=>f.path(()=>{g.moveTo(m-.42,.05);for(const [x,y] of [[-.3,.42],[-.2,.24],[-.06,.68],[.06,.3],[.17,.52],[.26,.22],[.34,.36]])g.lineTo(m+x,.1+y*z*(1+hump()*(.75+.25*Math.sin(x*23+(ac||0)*26))));g.lineTo(m+.42,.05);g.closePath()},cl,q>.1?1.2:0));
        F(k,.03,f=>{for(const [x,q] of [[-.3,.07],[-.17,.09],[0,.08],[.15,.09],[.3,.07]])f.path(()=>g.ellipse(m+x,.12,q,q*.7,0,0,7),'#4a1a18',1.2)})});
      F(k,0,f=>{f.path(arch(.37,.1,.56),0,1.8);for(const [u,q,y] of up('forge')?[[.11,.085,.34],[w-.11,.085,.5],[.1,.055,.86],[w-.1,.055,1]]:[[.1,.05,.72],[w-.1,.05,.86]])for(const [e,cl,l] of [[1,'#e2401c',1.3],[.5,'#ffc23f',0]])f.path(()=>{const a=q*e;g.moveTo(u-a*2,h);g.quadraticCurveTo(u-a,h-.03,u-a,h-.12);g.lineTo(u-a,y);g.arc(u,y,a,Math.PI,Math.PI*2);g.lineTo(u+a,h-.12);g.quadraticCurveTo(u+a,h-.03,u+a*2,h);g.closePath()},cl,l)})}},
    // the same rope of scales on top and all the way down
    spring:{plate:plate([JADE0[1],JADE0[2]],[JADE0[0],JADE0[1]]),side:k=>clip(k,whole,()=>F(k,0,f=>{f.rect(0,0,w,h,INK,0);for(let j=0;j<4;j++){const y=j*.33+.005,H1=.32;f.path(()=>g.roundRect(-.03,y,w+.06,H1,H1*.32),c(JADE[1],JADE[2]),1.6);f.path(()=>g.roundRect(-.01,y+H1*.52,w+.02,H1*.4,H1*.18),c(JADE[0],JADE[1]),0);for(let i=0;i<4;i++){const a=(i+.5)*w/4;f.path(pg([[a-.055,y+H1/2],[a,y+H1*.82],[a+.055,y+H1/2],[a,y+H1*.18]]),c('#ffe14d','#d9b02e'),1.1)}}}))},
    magnet:{dark:plate(['#6b1f3a','#401027'],['#7d2946','#4d1630']),plate:k=>F(k,0,f=>{f.rect(0,0,w,h,c('#e0454f','#a82c3c'),0);f.rect(0,h-.2,w,.2,c('#ffffff','#d8cfe2'),1.2)}),side(k){clip(k,whole,()=>F(k,0,f=>{f.rect(0,0,w,h,c('#6b1f3a','#401027'),0);for(const q of [.55,.72,.89,1.06])f.path(()=>g.arc(m,h-.1,ac===null?q:q-.17*(ac*3%1),Math.PI,Math.PI*2),0,1.4+1.4*hump(),hump()>.35?c('#ff9aa4','#b8506a'):c('#a23a5e','#702842'))}));
      const U=()=>{g.arc(m,.52,.41,Math.PI,Math.PI*2);g.lineTo(m+.41,h);g.lineTo(m+.15,h);g.lineTo(m+.15,.52);g.arc(m,.52,.15,0,Math.PI,true);g.lineTo(m-.15,h);g.lineTo(m-.41,h);g.closePath()};
      raise(k,U,.05,c('#a82a38','#741a2a'),c('#ff5a5f','#cf3644'),1.7);F(k,-.05,f=>{for(const a of [-.41,.15])f.rect(m+a,h-.27,.26,.27,hump()>.35||up('magnet')?c('#ffd548','#c08a1a'):c('#ffffff','#d8cfe2'),1.5)})}},
    ring:{plate:plate(RINGK,['#3fb479','#28825a']),side(k){const at=loopOf(s=>{const a=Math.PI/2-.35+s*Math.PI*2;return [m+.37*Math.cos(a),h/2-.02+.37*Math.sin(a)]});
      F(k,0,f=>{f.rect(0,0,w,h,c(...RINGK),0);});
      raise(k,outline(ringBody(at,.13)),.05,c('#1f6b45','#123a28'),c(JADE[1],JADE[2]),1.6);F(k,-.05,f=>{f.path(outline(ringBody(at,.085)),c(JADE[0],JADE[1]),0);ringSpots(f,at,8,.07,c('#ffe14d','#d9b02e'))});
      raise(k,outline(ringPart(at,.985,.21,RINGHEAD)),.09,c('#1f6b45','#123a28'),c(JADE[0],JADE[1]),1.6);F(k,-.09,f=>ringHead(f,at,.21,[c(JADE[0],JADE[1]),c(JADE[3],JADE[0])],c('#ffe14d','#d9b02e')))}},
    // Underneath: a drawer below the pile, with the coins that go in
    under:{plate:plate(['#1fb58f','#0f6f63'],['#2cc9a0','#14806f']),side(k){const o=.05+.24*hump(),a0=.13,b0=w-.26,y0=.26,h0=.5,y1=.8,[n,t]=nt(k);this.plate(k);
      recess(k,bx(a0,y0,b0,.86),.12,c('#0a4a45','#06302f'),c('#0a4a45','#06302f'),[a0,w-a0,y0],()=>{F(k,.12,f=>f.rect(-.2,-.2,w+.4,h+.4,c('#0c3f42','#072a2e'),0));
        for(const [u,cl] of [[m-.25,['#ff6a5c','#b8303a']],[m,['#ffd548','#c08a1a']],[m+.25,['#4f9bff','#2a5cb8']]])F(k,.05-o*.4,f=>{f.path(()=>g.roundRect(u-.115,y1-.12,.23,.2,.04),c(...cl),1.3);f.line(u-.1,y1+.0,u+.1,y1+.0,.9)})});
      raise(k,bx(a0+.02,y0+.03,b0-.04,h0-.05),o,c('#0f7d6c','#0a5450'),c('#48e0b6','#1f9a82'),1.7);
      F(k,-o,f=>{f.rect(a0+.09,y0+.09,b0-.18,h0-.17,0,1);f.path(pg([[m-.055,y0+.1],[m-.055,y0+.24],[m-.15,y0+.24],[m,y0+.41],[m+.15,y0+.24],[m+.055,y0+.24],[m+.055,y0+.1]]),up('under')?'#ffd548':'#ffffff',1.3)})}}};
  // the builder's and the old modes' trays: their colour, with the rim they had
  const OLD={bank:'green',echo:'lilac',fill:'green',keep:'pink',queue:'beige'};
  const matOf=e=>e?MAT[e]||{side:k=>{const y=colOf(OLD[e]||'green');F(k,0,f=>f.rect(0,0,w,h,c(y[1],y[2]),0));const [n,t]=nt(k);g.save();plane([X0+n[0]*E-t[0]*E,Y0+n[1]*E-t[1]*E,-.36],[t[0],t[1],0],[0,0,1],f=>(RIMS[e]||RIMS.bank)(f,w,.36,k,c));g.restore()}}:{side:plain};
  // ---- obstacles
  const IR=['#382a49','#1d1429'],TIP=PALE, HON=()=>temple?TC.honey:C.honey;
  // where the slime hangs down: [from, to, how far down it stops]
  const DRIPS=[[[0,.14,1.02],[.14,.36,.58],[.36,.5,1],[.5,.76,.34],[.76,.9,.96],[.9,w,.8]],[[0,.2,.8],[.2,.36,1.04],[.36,.6,.42],[.6,.74,.98],[.74,.95,.68],[.95,w,1.02]]];
  // a fence: three big planks on two rails, standing out from the block (Matt, Dec 28 2026: the thin iron pickets looked weak on a side this big).
  // The two open sides stay as they are: nothing there is what open looks like
  // on top: four planks of one height (Matt, Dec 28 2026: uneven ones didn't look like a fence) with a rail behind them. None stands in the very corner: that's where a pile's lowest number is when that corner is in front
  const FENCE=.5,TOPS=[-.285,-.095,.095,.285];
  // white, the one color no coin (5 is purple) and no room has. [lit, shaded] for two planks by turns, then the top edge and the back
  const PLANK=[['#f1e2cf','#b9a9c0'],['#fff6e6','#cdbfd0']], PLANKTOP='#ffffff', PLANKBACK='#8d7b98';
  const pickets=(k,M,e)=>{if(boss()&&ST.wallSide){e?(M.dark||M.plate||M.side).call(M,k):M.side(k);ST.wallSide({k,w,h,c,raise,F,bx});return}
    e?(M.dark||M.plate||M.side).call(M,k):M.side(k);F(k,0,f=>f.rect(0,0,w,h,'rgba(20,10,32,.55)',0));for(const y of [.3,.84])raise(k,bx(.02,y,w-.04,.13),.03,c('#2c203c','#1d1429'),c('#5d4a78','#43335a'),1.5);
    for(let j=0;j<3;j++){const x=.2+j*.37;raise(k,pg([[x-.135,.08],[x+.135,.08],[x+.135,1.02],[x,1.2],[x-.135,1.02]]),.09,c('#4a3866','#33254a'),c(...(boss()&&ST.plank||PLANK)[j%2]),1.9);F(k,-.09,f=>{for(const y of [.365,.905])f.dot(x,y,.022,'#241833',0)})}};
  const oct=(x,y,q)=>()=>{for(let j=0;j<8;j++){const a=(j+.5)*Math.PI/4;g[j?'lineTo':'moveTo'](x+q*Math.cos(a),y+q*Math.sin(a))}g.closePath()};
  const bare=(k,M,e)=>e?(M.plate||M.side).call(M,k):M.side(k); // what an obstacle with a picture of its own goes over
  // SUI = the colours of the obstacle being drawn, in a boss's room; su(name, light, dark) = one of them, or the usual black
  let SUI=null;const su=(n,a,b)=>c(...(SUI?.[n]||[a,b])), tip=()=>SUI?.pale?.[0]||TIP;
  const sheet=(k,M,e,fn)=>{bare(k,M,e);raise(k,bx(.13,.16,w-.26,h-.32),.05,su('deep','#241833','#140d1d'),su('mid','#382a49','#211730'),1.7);F(k,-.05,f=>{fn(f)})};
  // black on the plain blocks of the two darkest rooms needs a pale edge
  const EDGE='#8a78a8', dim=e=>!e&&temple&&(SG===4||SG===5);
  const traffic=(k,M,h0,e)=>{bare(k,M,e);const box=()=>g.roundRect(m-.27,.05,.54,h-.1,.17);raise(k,box,.09,su('deep','#241833','#140d1d'),su('mid','#43335a','#271b36'),1.8);
      F(k,-.09,f=>{if(dim(e))f.path(box,0,1.6,EDGE);for(let j=0;j<3;j++){const y=1.06-j*.4,v=lampNo(h0,j),K=gemOf(v);f.dot(m,y,.195,'#120a1a',1.3);f.dot(m,y,.165,c(K[0],K[1]),1.3);f.path(()=>g.ellipse(m-.06,y+.085,.06,.03,.5,0,7),'rgba(255,255,255,.55)',0);lampText(f,v,m,y-.01,.27);
        f.path(()=>{g.arc(m,y,.215,.1,Math.PI-.1);g.arc(m,y-.02,.18,Math.PI-.35,.35,true);g.closePath()},su('pale','#a996bd','#75648a'),1.2)}})};
  const hoist=(k,M,h0,e,fn)=>{const y=.5,q=.24,t=nt(k)[1],to=h0.to?h0.to[0]*t[0]+h0.to[1]*t[1]:0,a0=(h0.k||0)*.42;bare(k,M,e);
    raise(k,()=>g.roundRect(.12,.12,w-.24,h-.24,.1),.05,su('deep','#241833','#140d1d'),su('mid','#43335a','#271b36'),1.7);
    F(k,-.05,f=>{if(dim(e))f.path(()=>g.roundRect(.12,.12,w-.24,h-.24,.1),0,1.6,EDGE);fn(f)});
    if(to)F(k,-.05,f=>{const x0=m,x1=to>0?w:0,s=Math.sign(x1-x0),L=Math.abs(x1-x0),n=5;for(const v of [y+q,y-q])for(let j=0;j<n;j++){const x=x0+s*(j+.5)*L/n,rx=L/n*.62,ry=j%2?.022:.045;f.path(()=>g.ellipse(x,v,rx,ry,0,0,7),0,S1*.036+2.4,INK);f.path(()=>g.ellipse(x,v,rx,ry,0,0,7),0,S1*.036,c(STEEL[0],STEEL[1]))}});
    raise(k,circ(m,y,q),.05,c(STEEL[1],STEEL[2]),c(STEEL[0],STEEL[1]),1.7);
    F(k,-.1,f=>{f.dot(m,y,q*.72,su('mid','#4a3866','#2c203c'),1.2);for(let j=0;j<3;j++){const a=a0+j*Math.PI/3,u=Math.cos(a)*q*.72,v=Math.sin(a)*q*.72;f.path(()=>{g.moveTo(m-u,y-v);g.lineTo(m+u,y+v)},0,S1*.045,STEEL[0])}f.dot(m,y,.06,c(STEEL[0],STEEL[1]),1.2)})};
  // a two-way tray's side: while it changes, the new picture comes in from below and pushes the old one out at the top
  const duoSide=(k,duo)=>{const {to,u:u0}=swapOf(X0,Y0),u=Math.min(1,u0/SWAPIN),x=u*u*(3-2*u);if(u>=1)return matOf(duo[to]).side(k);
    const a=pt(k,0,0),b=pt(k,0,h);clip(k,whole,()=>{for(const [e,o] of [[duo[1-to],x],[duo[to],x-1]])if(Math.abs(o)<1){g.save();g.translate((b[0]-a[0])*o,(b[1]-a[1])*o);matOf(e).side(k);F(k,0,f=>f.rect(0,0,w,h,0,1.6));g.restore()}})};
  const hexMix=(a,b,t)=>{a=rgb(a);b=rgb(b);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
  // the switch: a bar that hangs under the block and runs round the board's corner; where it ends you see its end
  const duoBar=(k,duo)=>{const [,t]=nt(k),{to,u}=swapOf(X0,Y0),v=Math.min(1,u/SWAPIN),x=v*v*(3-2*v),kx=to?x:1-x,fd=Math.max(0,(u-SWAPIN+.08)/(1.08-SWAPIN)),b=-.07-DUOBAR,mid=b+DUOBAR/2,q=.13;
    for(const [s,U] of [[1,w],[-1,0]]){if(KS.includes((k+(s>0?1:3))%4)||depth(t[0]*s,t[1]*s)<.02)continue;const A0=pt(k,0,0),B0=pt(k,w,0),Y=v=>A0[1]+(B0[1]-A0[1])*(v-A0[0])/(B0[0]-A0[0]);
      g.save();g.beginPath();g.moveTo(-999,Y(-999));g.lineTo(9999,Y(9999));g.lineTo(9999,9999);g.lineTo(-999,9999);g.closePath();g.clip();poly([pt(k,U,b),pt(k,U,b,w),pt(k,U,b+DUOBAR,w),pt(k,U,b+DUOBAR)],'#2c203c',1.6);g.restore()}
    F(k,0,f=>f.rect(0,b,w,DUOBAR,c('#4a3866','#33254a'),1.7));const C1=hexMix(DUOCOL[duo[1-to]]||'#a996bd',DUOCOL[duo[to]]||'#a996bd',fd*fd*(3-2*fd));
    F(k,0,f=>f.path(()=>g.roundRect(.09,mid-q,w-.18,q*2,q),c(C1,hexMix(C1,'#1d1025',.25)),1.7));raise(k,circ(.09+q+(w-.18-q*2)*kx,mid,.115),.07,c('#a996bd','#75648a'),c('#ffffff','#d8cfe2'),1.7)};
  const low=(x,y)=>duoAt(x,y)?-.07-DUOBAR:0; // where the block ends
  const OB={
    // an opening cut into the block itself, with black bars and red light behind them until it's used
    gate(k,M,h0,e){const A=arch(.4,.13,.76),on=h0.n;bare(k,M,e);
      recess(k,A,.13,su('deep','#241833','#160e20'),su('lip','#7b688f','#4a3b5c'),[m-.4,m+.4,.13],()=>{F(k,.13,f=>{f.rect(-.2,-.2,w+.4,h+.4,on?'#d41f2c':su('mid','#4a3a5c','#30243f'),0);if(on){f.dot(m,.62,.42,'#ff4a3f',0);f.dot(m,.58,.24,'#ff8a5c',0)}})});
      clip(k,A,()=>F(k,.05,f=>{for(const y of [.52,.88])f.rect(m-.6,y,1.2,.05,'#2a1d38',1);for(const x of [-.2,0,.2]){f.rect(m+x-.028,.32,.056,1.1,SUI?.bar||'#3a2a4c',1);f.path(pg([[m+x-.06,.34],[m+x,.18],[m+x+.06,.34]]),tip(),1)}}));
      F(k,0,f=>{f.path(A,0,3.6);f.path(A,0,2,on?'#ff3b3b':SUI?.lip[0]||'#8a6f9c')})},
    sticky(k,M,h0,e){bare(k,M,e);const L=DRIPS[k%2],K=HON(),s=()=>{g.moveTo(0,h);L.forEach(([a,b,y],j)=>{const q=(b-a)/2;g.lineTo(a,y+q);if(j%2===k%2^1||j===L.length-1&&y<.9)g.arc(a+q,y+q,q,Math.PI,Math.PI*2);else g.quadraticCurveTo(a+q,y+q*2.4,b,y+q)});g.lineTo(w,h);g.closePath()};
      clip(k,whole,()=>{raise(k,s,.03,c(K[2],mix2(K[2])),c(K[0],K[1]),1.5);F(k,-.03,f=>{if(!bees())f.path(s,0,1.1,GLINT());for(const [a,b,y] of L)if(y<.85)f.path(()=>g.ellipse(a+(b-a)*.32,y+(b-a)*.62,.028,.07,0,0,7),HL(),0);f.dot(.3,1.18,.03,HL(),0);f.dot(.86,1.2,.022,HL(),0)})})},
    // two jaws that leave little room
    // each is one solid piece round the corner of the block; where another tray is next to it, it stops at the edge
    // a belt pulled tight round the block, a buckle on every side; above and below it the tray keeps its whole picture
    narrow(k,M,h0,e){M.side(k);F(k,0,f=>f.rect(0,0,w,h,0,1.9));const q=.05,y=.46,H=.23,on=[-1,1].map(s=>KS.includes((k+(s>0?1:3))%4)?1:0),l=v=>-v*on[0],r1=v=>w+v*on[1],rr=(a,b,W1,H1,o)=>()=>g.roundRect(a,b,W1,H1,o);
      raise(k,v=>pg([[l(v),y],[r1(v),y],[r1(v),y+H],[l(v),y+H]]),q,su('deep','#241833','#140d1d'),su('mid','#4a3866','#2c203c'),1.7);poly([pt(k,l(0),y+H),pt(k,r1(0),y+H),pt(k,r1(q),y+H,-q),pt(k,l(q),y+H,-q)],SUI?.lip[0]||'#6a5488',1.3);
      F(k,-q,f=>{for(const u of [.1,.24,w-.24,w-.1])f.dot(u,y+H/2,.028,'#120a1a',.9);if(dim(e))for(const v of [y,y+H])f.path(()=>{g.moveTo(l(q),v);g.lineTo(r1(q),v)},0,1.4,EDGE)});
      raise(k,rr(m-.19,y-.055,.38,H+.11,.06),q+.04,su('lip','#8a74ac','#5d4a78'),su('pale','#efe6f6','#b9a8cc'),1.7);F(k,-q-.04,f=>{f.path(rr(m-.11,y+.02,.22,H-.04,.03),su('mid','#4a3866','#2c203c'),1.3);f.rect(m-.03,y+H/2-.025,.19,.05,su('pale','#efe6f6','#b9a8cc'),1.1)})},
    // a fence on two sides; the two open ones are the way coins can go. wall: along x, so its fences face 1 and 3
    wall(k,M,h0,e){k%2?pickets(k,M,e):M.side(k)}, lane(k,M,h0,e){k%2?M.side(k):pickets(k,M,e)},
    // a mirror let into the block: a black frame, and in the glass the same coin twice
    mirror(k,M,h0,e){sheet(k,M,e,f=>{const G1=bx(.24,.27,w-.48,h-.54);f.path(G1,c('#a9e6e6','#6fa9b8'),0);g.save();f.path(G1,0,0);g.clip();f.path(pg([[.2,.2],[.42,.2],[.92,h],[.7,h]]),c('#d6f7f3','#8cc3cd'),0);g.restore();
        f.line(m,.27,m,h-.27,1.2);for(const s of [-1,1])f.path(oct(m+s*.165,h/2,.12),tip(),1.3);f.path(G1,0,1.3)})},
    // the Magnet's shoe in black iron; its ends go red when the next deal comes here
    lode(k,M,h0,e){bare(k,M,e);const on=h0.n,U=()=>{g.arc(m,.52,.41,Math.PI,Math.PI*2);g.lineTo(m+.41,h);g.lineTo(m+.15,h);g.lineTo(m+.15,.52);g.arc(m,.52,.15,0,Math.PI,true);g.lineTo(m-.15,h);g.lineTo(m-.41,h);g.closePath()};
      raise(k,U,.06,su('deep','#241833','#140d1d'),su('mid','#43335a','#261a35'),1.7);F(k,-.06,f=>{for(const a of [-.41,.15])f.rect(m+a,h-.27,.26,.27,on?c('#ff4a4a','#c42c3a'):su('pale','#a996bd','#75648a'),1.5)})},
    // the rot runs out from under the pile: down the block here, up the coins in rot() (Matt, Dec 30 2026). Jagged with a pale edge, so it isn't Sticky's tar
    decay(k,M,h0,e){bare(k,M,e);const K=rotK(),N=9,l=[...Array(N+1).keys()].map(j=>[j*w/N,h*(j%2?.14+.34*rnd(j*3+k*5):.46+.16*rnd(j*7+k*3))]),run=f=>{g.moveTo(0,h+.1);l.forEach(([x,y])=>g.lineTo(x,h-(h-y)*f));g.lineTo(w,h+.1);g.closePath()};
      clip(k,whole,()=>F(k,0,f=>{f.path(()=>run(1),c(K[1],K[2]),0);f.path(()=>l.forEach((p,j)=>g[j?'lineTo':'moveTo'](...p)),0,S1*.05,K[3]);f.path(()=>run(.5),K[4],0);
        for(let j=0;j<30;j++){const x=.05+rnd(k*9+j*3)*(w-.1),y=h*(.36+.62*rnd(k*4+j*7+1)),n=Math.min(N-1,Math.floor(x/w*N)),u=x/w*N-n;if(y>l[n][1]+(l[n+1][1]-l[n][1])*u+.06)f.dot(x,y,.013+.024*rnd(j+k),K[3],0)}}))},
    // a black hatch: the coins wait inside and come up
    disp(k,M,h0,e){bare(k,M,e);const A=bx(m-.31,.16,.62,h-.34);
      recess(k,A,.13,su('deep','#241833','#160e20'),su('lip','#7b688f','#4a3b5c'),[m-.31,m+.31,.16],()=>{F(k,.13,f=>f.rect(-.2,-.2,w+.4,h+.4,su('mid','#33254a','#20162f'),0));
        F(k,.06,f=>{for(let j=0;j<3;j++)f.path(()=>g.roundRect(m-.21,.17+j*.16,.42,.15,.03),['#d8434a','#e79a2a','#3f7fe0'][j],1.3);f.path(pg([[m-.05,.72],[m-.05,.88],[m-.15,.88],[m,1.07],[m+.15,.88],[m+.05,.88],[m+.05,.72]]),tip(),1.3)})});
      F(k,0,f=>{f.path(A,0,4.2);f.path(A,0,2.2,SUI?.lip[0]||'#8a6f9c')})},
    // a traffic light with the numbers that may go in, each in its coin's colour
    even(k,M,h0,e){traffic(k,M,h0,e)}, odd(k,M,h0,e){traffic(k,M,h0,e)},
    // Low is parked: the old plate and post, only the low steps lit
    low(k,M,h0,e){sheet(k,M,e,f=>{for(let j=0;j<4;j++)f.rect(m-.35+j*.18,h/2-.31,.15,.16+j*.15,j<2?tip():'#5a4970',1.2);})},
    // the Lift and its plate: a wheel on each block with one chain round both. The plate's side counts its coins in a row of lamps; the lift's points up
    lift(k,M,h0,e){hoist(k,M,h0,e,f=>f.path(pg([[m-.2,.93],[m,1.12],[m+.2,.93],[m+.08,.93],[m+.08,.84],[m-.08,.84],[m-.08,.93]]),h0.n?tip():su('lip','#7b688f','#4a3b5c'),1.3))},
    plate(k,M,h0,e){hoist(k,M,h0,e,f=>{const n=h0.of||6;for(let j=0;j<n;j++){const x=m+(j-(n-1)/2)*Math.min(.15,.7/(n-1)),on=j<(h0.k||0);f.path(()=>g.roundRect(x-.05,.86,.1,.24,.03),on?tip():'#120a1a',1.3,on?tip():'#8a78a8')}})},
    // the Seesaw: its rule on every side, two piles of coins: the high one is bright (that end is down, you can use it), the low one dark. Equal = both bright. On the long side they stand
    // as the real ones do (Matt, Dec 29 2026: half a trestle said nothing, least of all on the short ends; a little seesaw was too fine to read, a weight looked like a folder)
    seesaw(k,M,h0,e){const t=nt(k)[1],to=h0.to?Math.round(h0.to[0]*t[0]+h0.to[1]*t[1]):0,k0=h0.k||0,s=k0?(to?-to*k0:-1):0,box=()=>g.roundRect(.06,.08,w-.12,h-.16,.1);bare(k,M,e); // s = where the high pile is: -1 left, 1 right
      raise(k,box,.05,su('deep','#241833','#140d1d'),su('mid','#43335a','#271b36'),1.7);if(dim(e))F(k,-.05,f=>f.path(box,0,1.6,EDGE));
      for(const v of [-1,1]){const low=s&&v!==s,n=!s?3:low?2:4;for(let j=0;j<n;j++)raise(k,()=>g.roundRect(m+v*.235-.195,.2+j*.225,.39,.225,.06),.05,low?su('deep','#241833','#140d1d'):c('#a996bd','#75648a'),low?su('lip','#7b688f','#4a3b5c'):tip(),1.2)}},
    // the Handcuffs: a cuff on each side, one chain between them. Its middle lights up when this tray is full
    cuffs(k,M,h0,e){const y=.62,q=.3,t=nt(k)[1],to=h0.to?h0.to[0]*t[0]+h0.to[1]*t[1]:0,box=()=>g.roundRect(.1,.1,w-.2,h-.2,.1);bare(k,M,e);
      raise(k,box,.05,su('deep','#241833','#140d1d'),su('mid','#43335a','#271b36'),1.7);if(dim(e))F(k,-.05,f=>f.path(box,0,1.6,EDGE));
      if(Math.abs(to)>.5)F(k,-.05,f=>{const s=Math.sign(to),x0=m+s*q,x1=to>0?w:0,L=Math.abs(x1-x0),n=3;for(let j=0;j<n;j++){const x=x0+s*(j+.5)*L/n,rx=L/n*.66,ry=j%2?.025:.06;f.path(()=>g.ellipse(x,y,rx,ry,0,0,7),0,S1*.042+2.4,INK);f.path(()=>g.ellipse(x,y,rx,ry,0,0,7),0,S1*.042,c(STEEL[0],STEEL[1]))}});
      raise(k,bx(m-.12,y+q-.03,.24,.2),.07,c(STEEL[1],STEEL[2]),c(STEEL[0],STEEL[1]),1.6);raise(k,circ(m,y,q),.07,c(STEEL[1],STEEL[2]),c(STEEL[0],STEEL[1]),1.8);
      F(k,-.07,f=>{f.dot(m,y,q*.68,h0.k?tip():'#120a1a',1.5);f.dot(m,y+q+.09,.032,INK,0);f.rect(m-.013,y+q+.03,.026,.06,INK,0);if(h0.k){f.path(()=>{g.moveTo(m-.1,y);g.lineTo(m-.025,y-.08);g.lineTo(m+.11,y+.09)},0,S1*.05,INK)}})},
    // anything new that has no drawing yet: an iron frame
    other(k,M){M.side(k);F(k,0,f=>{for(const x of [0,w-.1])f.rect(x,0,.1,h,c(...IR),1.4);f.rect(0,h-.14,w,.14,c(...IR),1.4);for(const x of [.05,w-.05])for(const y of [.2,.62])f.dot(x,y,.022,'#a996bd',.8);for(let j=1;j<4;j++)f.dot(j*w/4,h-.07,.022,'#a996bd',.8)})}};
  OB.shrink=OB.narrow;
  const mix2=v=>v[0]==='#'?'#'+rgb(v).map(n=>Math.round(n*.65).toString(16).padStart(2,'0')).join(''):v;
  const lines=fn=>{const o=LW;LW*=Math.max(.6,Math.min(1,S1/112));try{fn()}finally{LW=o}};
  return {
    // the sides of the block at x, y that are in all[k] and turned to you: e = its special tray, ob = its obstacle
    side(x,y,e,ob,ks=[0,1,2,3]){X0=x;Y0=y;KS=ks;lines(()=>{for(const k of ks){if(!seen(k))continue;const n=SIDES[k];LT=Math.max(0,Math.min(1,((n[0]*r[0]+n[1]*r[1])/.7071+1)/2));const du=e&&duoAt(x,y),M=du?{...matOf(e),side:k=>duoSide(k,du)}:matOf(e);SUI=suitOf(ob?.t);
      if(ob&&!spk(ob)&&!ob.trap&&ob.t!=='plinth'){(OB[ob.t]||OB.other)(k,M,ob,e);SUI?.deco?.({k,w,h,m,c,raise,F,on:ob.n})}else M.side(k);if((e||ob||SG!==5)&&OB[ob?.t]!==OB.narrow)F(k,0,f=>f.rect(0,0,w,h,0,1.9));if(du)duoBar(k,du)}})},
    // the slime on top: o = how far it has spread (the Beekeeper's honey comes and goes)
    top(x,y,z,o=1){if(o<=0)return;const K=HON(),q=.35+.65*Math.sqrt(o);floorPlane(x,y,z,f=>{f.path(()=>{const n=16;for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,b=a-Math.PI/n,R1=v=>Math.min(E/Math.max(Math.abs(Math.cos(v)),Math.abs(Math.sin(v))),.68)*q,p=R1(a),s=R1(b);if(!j)g.moveTo(p*Math.cos(a),p*Math.sin(a));else g.quadraticCurveTo(s*Math.cos(b),s*Math.sin(b),p*Math.cos(a),p*Math.sin(a))}g.closePath()},K[0],1.6,bees()?undefined:GLINT());f.dot(0,0,.47*q,K[1],1);if(o===1)for(const [a,b,s] of [[.47,-.4,.045],[-.42,.45,.05],[.48,.3,.03],[-.47,-.1,.03]])f.dot(a,b,s,HL(),1)})},
    // a tray that has sunk: its side goes into the shade with it
    shade(x,y,u,ks){X0=x;Y0=y;const b=low(x,y);for(const k of ks)if(seen(k))poly([pt(k,0,b),pt(k,w,b),pt(k,w,h),pt(k,0,h)],`rgba(14,6,24,${SHADE*u})`,0)},
    // is the point X, Y on the side of the block at x, y? The top sliver still belongs to the tray
    hit(x,y,X,Y,z=0){return edgeSides(x,y).some(k=>{X0=x;Y0=y;if(!seen(k))return false;const l=z*S1*KZ,b0=low(x,y),q=[pt(k,0,b0),pt(k,w,b0),pt(k,w,h*.93),pt(k,0,h*.93)].map(([a,b],j)=>[a,j>1?b-l:b]);return q.every(([a,b],j)=>{const [A,B]=q[(j+1)%4],[c1,d1]=q[(j+2)%4];return ((A-a)*(Y-b)-(B-b)*(X-a))*((A-a)*(d1-b)-(B-b)*(c1-a))>=0})})},
    // the yellow line round the block you asked about
    mark(x,y,u,z=0){X0=x;Y0=y;g.save();g.globalAlpha=u;g.translate(0,-z*S1*KZ);for(const k of edgeSides(x,y))if(seen(k))F(k,0,f=>f.rect(.02,.02+low(x,y),w-.04,h-.04-low(x,y),0,3.4,'#ffc93c'));g.restore()},
    // one of a tray's two fences, standing well inside the tray, so you see whose fence it is on the middle tray too (Matt, Dec 28 2026).
    // x, y = the middle of the tray, s = which of the two, along = it runs along x. l = other planks: [place, how far up 0–1]; ends = the rail runs on past the first and the last (fenceRun)
    fence(x,y,s,along,z,l=TOPS.map(q=>[q,1]),ends=[0,0]){if(boss()&&ST.wallTop){ST.wallTop(x,y,s,along,z,l,ends);return}
      const o=s*.47,hw=.077,to=Math.sign(along?d[1]:d[0])*.03,at=(q,b,v)=>along?P(x+q,y+o+b,v):P(x+o+b,y+q,v),up=l.map(([q,u])=>[q,u,q-hw,q+hw]).filter(p=>p[1]>.04);
      const bar=(p,q,u)=>{const z0=z+.2*u,z1=z+.3*u,b=-to;poly([at(p,b,z1),at(q,b,z1),at(q,b-to*.6,z1),at(p,b-to*.6,z1)],PLANKTOP,1);poly([at(p,b,z0),at(q,b,z0),at(q,b,z1),at(p,b,z1)],PLANK[0][1],1.1)};
      up.forEach(([q,u],k)=>{const n=up[k+1];if(n&&n[0]-q<.2)bar(q,n[0],Math.min(u,n[1]))});if(up.length){const f=up[0],e=up[up.length-1];if(ends[0])bar(f[0]-.095,f[0],f[1]);if(ends[1])bar(e[0],e[0]+.095,e[1])}
      const PL=boss()&&ST.plank;for(const [q,u] of up.sort((p,q)=>(p[0]-q[0])*(along?d[0]:d[1]))){const H=FENCE*u,c=Math.min(.09,H*.4),face=b=>[at(q-hw,b,z),at(q+hw,b,z),at(q+hw,b,z+H-c),at(q,b,z+H),at(q-hw,b,z+H-c)],A1=face(to),B1=face(-to);
        poly(B1,PLANKBACK,1.3);for(const [p,q] of [[1,2],[2,3],[3,4],[4,0]])poly([A1[p],A1[q],B1[q],B1[p]],p===2||p===3?PLANKTOP:PLANKBACK,1.1);poly(A1,PL?PL[Math.round((q+.475)/.19)%2][0]:PLANK[1][0],1.4)}},
    // the tops of the jaws, one with their ledge, and a dark hole the pile stands in
    iron(x,y,z){floorPlane(x,y,z,f=>f.dot(0,0,.46,'#1f1530',1.6))}};
})();
const edgeSides=(x,y)=>[0,1,2,3].filter(k=>SIDES[k][0]*x+SIDES[k][1]*y+ES>half(k)[0]-.01);
// all the plain blocks round the edge: part of the kept picture of the room
function plainSides(){for(const i of cells().slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))))BL.side(...pos(i),'',null,edgeSides(...pos(i)))}
// the blocks that have something: a picture of their own, drawn again when the room turns or one of them changes; then the new one fades in over the old
const dressed=()=>cells().filter(i=>VW.open[i]&&!stepOf(i)&&!baseOf(i)&&!VW.gone?.[i]&&(VW.ench[i]||VW.hz[i]&&!spk(VW.hz[i])&&!VW.hz[i].trap&&VW.hz[i].t!=='plinth'));
let was=null;
function dressedSides(now){if(VW.door!=null)return;const l=dressed(),what=l.map(i=>[i,VW.duo?.[i]?'two':VW.ench[i],VW.ench[i]==='maw'?VW.slots[i][0]:'',VW.trup?.[VW.ench[i]]||0,VW.hz[i]?.t||'',VW.hz[i]?.n?1:0,VW.hz[i]?.k??'',VW.hz[i]?.to||'']).join(),geo=[SG,W,H,ox,oy,S1,BD,NX,NY,ang,temple,bees(),duoKey()].join(),k=kept.sides,m0=g.getTransform().a;
  if(k?.what!==undefined&&k.what!==what&&k.geo===geo&&!still.matches&&!WK&&!calm){const o=was?.c||document.createElement('canvas');o.width=k.c.width;o.height=k.c.height;o.getContext('2d').drawImage(k.c,0,0);was={c:o,t:now,geo}}
  const u=was&&was.geo===geo?Math.min(1,(now-was.t)/220):1,put=()=>keep('sides',1e9,geo+what,()=>{g.clearRect(0,0,W,H);for(const i of l.sort((a,b)=>depth(...pos(a))-depth(...pos(b))))BL.side(...pos(i),VW.ench[i],VW.hz[i],edgeSides(...pos(i)))});
  if(u<1){g.globalAlpha=1-u;g.drawImage(was.c,0,0,W,H);g.globalAlpha=u;put();g.globalAlpha=1;go()}else{was=null;put()}
  calm=false;kept.sides.what=what;kept.sides.geo=geo;
  for(const i of l)if((ac=working(i,now))!==null){BL.side(...pos(i),VW.ench[i],VW.hz[i],edgeSides(...pos(i)));ac=null}} // at work: drawn afresh over the kept picture
// the same without the fading, for the small pictures
function dressedNow(){for(const i of dressed().sort((a,b)=>depth(...pos(a))-depth(...pos(b))))BL.side(...pos(i),VW.ench[i],VW.hz[i],edgeSides(...pos(i)))}
// the tops: calm, in the block's material. The middle tray never shows its side and the back ones only after a turn, so each still has its own colour and one clear thing
Object.assign(BASE,{
  gold(x,y,z){slate(x,y,z,'#ffd548',f=>f.rect(-.46,-.46,.92,.92,'#ffe98a',1.2));marks(()=>{FOUR().forEach(([a,b])=>pyramid(x+a*.42,y+b*.42,z,.085,.07,['#ff7a84','#e3263f','#a3142c']));if(VW.trup?.gold)nearest([[0,-.45],[.45,0],[0,.45],[-.45,0]].slice(0,VW.trup.gold>1?4:2)).forEach(([a,b])=>stud(x+a,y+b,z,.075,.05,['#ffe98a','#c08a1a']))});
    if(temple&&hush<.5)for(let k=0;k<3;k++){const u=still.matches?.5:(tm*.5+k/3+x*.2)%1,[X,Y]=P(x+R0[0]*(k-1)*.62+D0[0]*.3,y+R0[1]*(k-1)*.62+D0[1]*.3,z);star(X,Y,S1*.11*Math.sin(u*Math.PI))}},
  safe(x,y,z){slate(x,y,z,'#8fb4e0',f=>{f.rect(-.48,-.48,.96,.96,'#a5c5ea',1.1);f.dot(0,0,.465,'#59f0ff',1.3);f.dot(0,0,.425,'#7ea4d6',1.1)});
    nearest([...Array(6).keys()].map(j=>{const a=j*Math.PI/3+.26+swing()*Math.PI*2/3;return [.468*Math.cos(a),.468*Math.sin(a)]})).forEach(([a,b])=>stud(x+a,y+b,z,.05,.035,['#59f0ff','#1f9db8']));marks(()=>FOUR().forEach(([a,b])=>stud(x+a*.46,y+b*.46,z,VW.trup?.safe?.075:.05,.05,VW.trup?.safe?['#ffe98a','#c08a1a']:['#f4ecff','#9aa4c8'])))},
  forge(x,y,z){slate(x,y,z,'#8a4030',f=>{if(VW.trup?.forge)f.dot(0,0,.545,'#ffc23f',1.6);f.dot(0,0,.5,'#e2401c',1.6);f.dot(0,0,.46,'#ff9a2e',0);f.dot(0,0,.43,'#ffeb9a',0);
      for(const a of [-1,1])for(const b of [-1,1])for(const [q,cl,l] of [[.17,'#e2401c',1.4],[.11,'#ffc23f',0]])f.path(()=>{g.moveTo(a*ES,b*ES);g.lineTo(a*ES,b*(ES-q));g.quadraticCurveTo(a*(ES-q*.45),b*(ES-q*.45),a*(ES-q),b*ES);g.closePath()},cl,l)});
    if(temple||ac!==null){const [X,Y]=P(x+d[0]*.4,y+d[1]*.4,z);glow(X,Y,S1*(.8+.35*hump()),'255,110,30',.28+.07*Math.sin(tm*3)+.4*hump())}
    forgeFire(x,y,z)},
  // the pile stands over an opening, and four arrows go in under it
  under(x,y,z){slate(x,y,z,'#1fb58f',f=>{const o=.02*hump();f.rect(-.5,-.5,1,1,'#48e0b6',1.1);f.dot(0,0,.485+o,'#0c3f42',1.4)});
    marks(()=>{for(const [a,b] of nearest(SIDES.map(n=>[n[0]-n[1],n[1]+n[0]])).map(([u,v])=>[(u+v)/2,(v-u)/2])){const s=1,q=.05*hump(),l0=[],p=(l,v)=>l0.push([(a-b*s)*Math.SQRT1_2*l-(b+a*s)*Math.SQRT1_2*v,(b+a*s)*Math.SQRT1_2*l+(a-b*s)*Math.SQRT1_2*v]);p(.5-q,0);p(.6-q,.1);p(.6-q,.045);p(.7-q,.045);p(.7-q,-.045);p(.6-q,-.045);p(.6-q,-.1);bump(x,y,z,.05,l0,VW.trup?.under?['#ffe98a','#e0b850','#b08a34']:['#ffffff','#a9d8cc','#7fb5aa'])}})},
  spring(x,y,z){slate(x,y,z,INK,f=>{const sq=(e,q)=>()=>g.roundRect(-e,-e,e*2,e*2,q);f.path(sq(ES,.2),JADE[1],1.6);f.path(sq(.535,.18),JADE[0],0);f.path(sq(.42,.14),JADE[1],0);f.path(sq(.37,.13),JADE[2],1.4);
      for(const s of [-1,1])for(let j=0;j<4;j++){const u=(j-1.5)*.21;gemAt(f,u,s*.465,.045,'#ffe14d');gemAt(f,s*.465,u,.045,'#ffe14d')}});snakeHead(x,y,z)},
  // the snake with its tail in its mouth, low, round the pile
  ring(x,y,z){slate(x,y,z,RINGK[0],f=>f.dot(0,0,.425,RINGK[1],1.1));
    marks(()=>{for(let k=0;k<4;k++)floorPlane(x,y,z+k*.013,f=>{f.path(outline(RINGTOP),k?JADE[2]:INK,k?0:3);f.path(outline(ringPart(ringAt,.985,.145,RINGHEAD)),k?JADE[2]:INK,k?0:3)});
      floorPlane(x,y,z+.05,f=>{f.path(outline(RINGTOP),JADE[1],1.5);f.path(outline(RINGIN),JADE[0],0);ringSpots(f,ringAt,12,.042,'#ffe14d')});floorPlane(x,y,z+.062,f=>ringHead(f,ringAt,.145,[JADE[0],JADE[3]],'#ffe14d'))})},
  magnet(x,y,z){slate(x,y,z,'#6b1f3a',f=>{if(hush>.02){g.save();g.globalAlpha*=hush;f.rect(-ES,-ES,ES*2,ES*2,'#e0454f',1.8);for(const a of [-1,1])for(const b of [-1,1])f.path(()=>{g.moveTo(a*ES,b*ES);g.lineTo(a*ES,b*(ES-.3));g.lineTo(a*(ES-.3),b*ES);g.closePath()},'#ffffff',1.2);g.restore()}
      if(ac!==null){g.save();f.path(()=>g.rect(-ES,-ES,ES*2,ES*2),0,0);g.clip();for(let j=0;j<3;j++){const q=(ac*2+j/3)%1;g.globalAlpha=hump();f.dot(0,0,.78-.3*q,0,2.2,'#ffd0d4')}g.restore()}f.dot(0,0,.47,'#ff5a5f',1.5);f.dot(0,0,.42,'#8a2a48',1.1)});
    // the ends of the four magnets in its sides, bent over the edge
    marks(()=>{const hot=hump()>.35,l=SIDES.flatMap(([a,b])=>[-1,1].map(s=>{const u=s*.28,A=(p,q)=>[a*p-b*q,b*p+a*q];return [...A(.5,u),(p0,p1,c)=>bump(x,y,z,.05,[A(p1,u-.12),A(p1,u+.12),A(p0,u+.12),A(p0,u-.12)],c)]}));
      for(const [,,bar] of l.sort((p,q)=>depth(p[0],p[1])-depth(q[0],q[1])))bar(.42,ES,hot||VW.trup?.magnet?['#ffe27a','#e0b850','#b08a34']:['#ffffff','#d8cfe2','#a99cb8'])})}
});
// The Maw (Dec 30 2026, Matt: a trash compactor): the pile stands in a mouth, and in the mouth lies the coin it eats next, in its own colour. No eyes: a tray isn't a friend.
// The Pedestal: a stone coin already lies there, as thick as a real one, so nine coins on it are as tall as a full pile
WORKMS.maw=760;
// how far the jaws are: opens, slams, holds, slams again
const JAWS=[[0,0],[.22,-1],[.29,-1],[.33,1],[.5,1],[.59,-.55],[.62,-.55],[.67,1],[.8,1],[1,0]];
function jawAt(t){const k=JAWS.findIndex(j=>j[0]>=t);if(k<1)return 0;const [a,u]=JAWS[k-1],[b,v]=JAWS[k],q=(t-a)/(b-a);return u+(v-u)*(v===1?q*q:q*q*(3-2*q))}
// the colours of the coin in the mouth at x, y; bitK[i] = the one it's biting, lookK = for the pictures
let bitK={},lookK;
function mawK(x,y,t){if(lookK!==undefined)return lookK;const i=trayAt(x,y),v=VW.slots[i]?.[0];return ac!==null&&t<.82&&bitK[i]||(v===undefined?null:gemOf(face(v)))}
const PEDK=['#fff6e6','#e2d0bd','#a48d99','#ffffff'];
Object.assign(BASE,{
  maw(x,y,z){const u=ac===null?0:jawAt(ac),bone=['#fff3dc','#e2cdd0','#b79db0'];slate(x,y,z,'#9a63e6',f=>{f.rect(-.52,-.52,1.04,1.04,'#c79bff',1.2);f.dot(0,0,.5,'#8c1a4a',1.5);f.dot(0,0,.455,'#3a0826',0)});
    // teeth all round the hole; they close on the pile
    marks(()=>nearest([...Array(12).keys()].map(j=>{const a=j*Math.PI/6;return [Math.cos(a),Math.sin(a)]})).forEach(([a,b])=>{const big=Math.abs(Math.abs(a)-Math.abs(b))<.1,o=big?.68:.55,i0=(big?.5:.44)-(u>0?.08:.05)*u,s=big?.1:.085;bump(x,y,z,.045,[[a*o-b*s,b*o+a*s],[a*o+b*s,b*o-a*s],[a*i0,b*i0]],bone,1.2)}))},
  // the stone under the pile is one coin thick (PEDUP), a bit wider than a coin
  ped(x,y,z){slate(x,y,z,'#fff6e6',f=>{f.rect(-.49,-.49,.98,.98,'#e2703a',1.3)});marks(()=>FOUR().forEach(([a,b])=>stud(x+a*.45,y+b*.45,z,.06,.03,['#e6d6c2','#a892a0'])));
    gem(x,y,z,z+T,R*1.13,PEDK,false);cap(x,y,z+T,R*1.13,PEDK)}
});
// the Forge at work: a tongue of fire in each corner of the tile. It's drawn before the coins, so it never covers a number
function forgeFire(x,y,z){const u=hump();if(u<.05)return;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const [X,Y]=P(x+a*.44,y+b*.44,z),H=S1*.42*u*(.85+.15*Math.sin(ac*40+a*2+b)),w=S1*.1;
  for(const [q,cl,l] of [[1,'#e2401c',1.3],[.62,'#ffb02e',0],[.32,'#fff0a8',0]])shape(()=>{g.moveTo(X-w*q,Y);g.quadraticCurveTo(X-w*q*1.2,Y-H*q*.45,X+w*.25*Math.sin(ac*30),Y-H*q);g.quadraticCurveTo(X+w*q*1.2,Y-H*q*.45,X+w*q,Y);g.quadraticCurveTo(X,Y+w*q*.7,X-w*q,Y);g.closePath()},cl,l)}}
// ==== END OF THE BLOCKS
const TEMPLE={
  coin(v,x,y,z,q=1,covered,below){const K=gemOf(v);gem(x,y,z,z+T,R*q,K,below);if(covered)return;cap(x,y,z+T,R*q,K);
    const [X,Y]=P(x,y,z+T);if(typeof v!=='object'&&v>GEMS.length)shape(()=>g.ellipse(X,Y,R*S1*.62*q,R*S1*.36*q,0,0,7),0,2,'#ffe27a');big(v.t??v,X,Y+R*S1*.03,R*S1*q*(v>9?.7:.82),.84);if(v.k==='key')pinned(X,Y,()=>keyIcon(0,0,R*S1*.56*q))},
  tag(v,n,x,y,z){if(v.k==='mimic')return;if(v.k==='key')return keyTag(n,x,y,z);const [X,Y]=P(x,y,z+n*T/2),h=n*T*S1*KZ;big(v.t??v,X,Y+R*S1*KY*.94,Math.min(R*S1*.46,h*1.15))},
  room(){
    const [F,Wl]=hall(),low1=-.2;
    plainSides();
    // walls: broken along the top, with torches
    const fires=[], paint=()=>SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001||k===WSKIP)return;
      const t=[-s[1],s[0]],[h,w]=half(k),n=w*2,lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),at=(u,z,o=0)=>P(s[0]*(h+o)+t[0]*(u-w),s[1]*(h+o)+t[1]*(u-w),z),
        H=[2.3,[2.12,2.3,1.96,2.2][k],[2.3,2.02,2.14,2.3][k],[2.2,2.3,2.3,2.2][k],[2.16,2.06,2.3,1.92][k],2.3].map((z,j)=>SCN.level(k,j,glyTop(k,j,z-.35))),sg=n/6,e=[];
      H.forEach((z,j)=>{e.push([j*sg,z],[(j+1)*sg,z])});
      H.forEach((z,j)=>poly([at(j*sg,z),at((j+1)*sg,z),at((j+1)*sg,z,.16),at(j*sg,z,.16)],mix(Wl[1],Wl[0],.6+.4*lit)));
      const Q=[at(0,0),at(n,0),...e.reverse().map(a=>at(...a))];poly(Q,mix(Wl[2],Wl[1],lit),0);
      plane([s[0]*h-t[0]*w,s[1]*h-t[1]*w,0],[t[0],t[1],0],[0,0,1],f=>{
        for(let row=0;row<7;row++){const z=row*.33,o=row%2*.25;for(let j=0;j<n*2+1;j++){const a=Math.max(0,j*.5-o),b=Math.min(n,j*.5+.5-o),v=rnd(k*50+row*7+j);if(b<=a||z+.33>H[Math.min(5,Math.floor((a+b)/2/sg))])continue;
          if(v>.72)f.rect(a,z,b-a,.33,mix(Wl[2],Wl[1],Math.min(1,lit+.25)),.6);else if(v<.16)f.rect(a,z,b-a,.33,mix(Wl[2],INK,.25),.6);else f.rect(a,z,b-a,.33,0,.6)}}
        if(n>1.8&&!VW.gly?.[k])MURAL[artOf(k)]?.(f,n)});
      SCN.wall(k,n,lit,H,Q);poly(Q,'rgba(20,10,38,.42)');SCN.edge(k,n,lit,H); // the walls step back so the gems stand out
      if(!SCN.on()&&(k===1||k===2)){const a=k===1?n-.3:.3;vine([at(a,H[Math.floor(a/sg)]),at(a-.08,1.45),at(a+.07,1.25),at(a-.05,1.1),at(a+.03,.85)])}});
    // the walls are a kept picture, drawn twelve times a second like the other rooms'; the torches burn over it. Not in a small picture (apart)
    if(walls){if(apart)paint();else keep('walls1',.08,[ang,WL,WSKIP,NX,NY,VW.gly?.map(e=>e?1:0),BD,SCN.key()].join(';'),paint)}
    SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001||k===WSKIP)return;
      const t=[-s[1],s[0]],[h,w]=half(k),n=w*2,at=(u,z)=>P(s[0]*h+t[0]*(u-w),s[1]*h+t[1]*(u-w),z);
      for(const u of [.42,n-.42]){const m=Math.max(0,Math.min(1,.5+3*(t[0]*d[0]+t[1]*d[1])*Math.sign(u-w)));if(m>.05)fires.push(()=>{ // only the torch nearer you, none behind the back pile
        const [X,Y]=P(s[0]*(h-.12)+t[0]*(u-w),s[1]*(h-.12)+t[1]*(u-w),1.42),[A,B]=at(u,1.18);shape(()=>{g.moveTo(A,B);g.lineTo(X,Y)},0,6);shape(()=>{g.moveTo(X-S1*.1,Y-S1*.05);g.lineTo(X+S1*.1,Y-S1*.05);g.lineTo(X+S1*.045,Y+S1*.07);g.lineTo(X-S1*.045,Y+S1*.07);g.closePath()},'#e9a32a');flame(X,Y-S1*.04,S1*.1*m,k*3+u)})}});
    fires.forEach(f=>f());
    const mir=new Set;S().hz.forEach((q,i)=>{if(q?.t==='mirror'&&G.opp(i)>=0)mir.add(G.opp(i))});
    for(const i of cells()){const [x,y]=pos(i);floorPlane(x,y,0,f=>this.tile(i,f,mir.has(i)));
      if(i%4===2){const [X,Y]=P(x+.5,y+.5,0);for(const a of [-2.3,-1.6,-.9])leaf(X,Y,S1*.07,a,'#5a9c44')}}
    },
  tile(i,f,mir){const [F]=hall(),v=rnd(i+3);
    const e=GAP/2;f.rect(-e,-e,GAP,GAP,mix(F[0],F[1],v*.4),1);
    if(i%3===1)f.path(()=>{g.moveTo(-e,.2);g.lineTo(-.41,.1);g.lineTo(-.43,-.05);g.lineTo(-.34,-.2)},0,1);if(i%4===0)f.path(()=>{g.moveTo(e,-.32);g.lineTo(.38,-.38);g.lineTo(.32,-e)},0,1);
    if(G.isOpen(i)&&sits(i))f.dot(0,0,.47,mix(F[1],F[2],.75),0);
    else if(G.isOpen(i)){f.dot(0,0,.45,mix(F[1],F[2],.35),1);for(let k=0;k<12;k++){const a=k*Math.PI/6;f.path(()=>{g.moveTo(.375*Math.cos(a),.375*Math.sin(a));g.lineTo(.43*Math.cos(a),.43*Math.sin(a))},0,1.6,'#ffcf6b')}f.dot(0,0,.34,F[1],1)}
    if(mir){f.rect(-.47,-.47,.94,.94,0,6);f.rect(-.47,-.47,.94,.94,0,3,'#6ff5ea')}},
  stand(e,h,x,y,z,n){
    if(e){const du=duoAt(x,y);if(du)duoTop(x,y,z,du);else (BASE[e]||BASE.bank)(x,y,z);z+=du&&!duoPic?ebAt(duoIdx(x,y)):ebOf(e)}
    if(!h)return z;if(h.trap||h.t==='plinth'){block(x,y,z,h);return z+(h.t==='dead'&&!h.w?SUNK:TB)}if(spk(h)){spikeTile(h,e,x,y,z-(e==='magnet'?ebOf(e):0));return z}
    if(FLAT[h.t])lies(h,e,x,y,z,n);else{if(h.t!=='decay')slab(x,y,.46,.46,z,z+HB,ironOf(h.t),h.b||h.next!==undefined?null:(f,w,q)=>{for(let k=0;k<h.lv;k++){const a=w/2+(k-(h.lv-1)/2)*.17;f.dot(a,q/2,.042,'#ffb02e',1);f.dot(a,q/2,.018,'#fff3b8',0)}});z+=HB}const up=lift0(h,n);
    if(h.t==='narrow'||h.t==='shrink'){skulls(x,y,z,up,false);blanks(x,y,z,up);skulls(x,y,z,up,true)}
    if(h.t==='lode'){shoe(x,y,z,.14,ironOf('lode'),h.n?TC.red:TC.white);if(h.n){const [X,Y]=P(x,y,z+.1);glow(X,Y,S1*.8,'255,40,50',.32+.12*Math.sin(tm*4))}}
    if(h.t==='decay'){rotten(x,y,z);for(let k=0;k<5;k++){const a=k*1.3+.4,u=still.matches?.4:(tm*.7+k*.23)%1,[X,Y]=P(x+.45*Math.cos(a),y+.45*Math.sin(a),z+.1-u*.12);shape(()=>g.rect(X,Y,3,3),`rgba(232,215,190,${1-u})`,0)}}
    if(h.t==='disp')hopper(x,y,z);
    return z+up},
  around(i,h,x,y,z){
    const l=[];if(!h)return l;const t=h.t;if(t==='spikes')return spikes(i,h,x,y,z);
    if(t==='wall'||t==='lane')for(const s of [-1,1]){const a=t==='wall';if(i<0||!inRun(i,a))l.push([a?x:x+s*.47,a?y+s*.47:y,()=>BL.fence(x,y,s,a,z)])}
    if(t==='mirror'){const o=i<0?-1:G.opp(i),[ox2,oy2]=o<0?[x+1,y]:pos(o),a=Math.abs(ox2-x)>.5,s=Math.sign(a?ox2-x:oy2-y)||1,X=a?x+s*.45:x,Y=a?y:y+s*.45,H=1.35,u0=Math.max(0,Math.min(1,.5+(depth(X,Y)-depth(x,y))*2.2)); // u0: 1 = it stands between you and its coins, then it's nearly clear (Matt, Dec 29: tall, but more see-through)
      l.push([X,Y,()=>{g.globalAlpha=.42-.32*u0;slab(X,Y,a?.03:.46,a?.46:.03,z,z+H,TC.glass);g.globalAlpha=1-.75*u0;slab(X,Y,a?.03:.46,a?.46:.03,z,z+H,null,(f,w,q)=>{if(w<.5)return;f.rect(.04,.04,w-.08,q-.08,0,5.5);f.rect(.04,.04,w-.08,q-.08,0,3,suitOf('mirror')?.lip[0]||PALE);for(let k=0;k<2;k++){const u=still.matches?.4+k*.3:(tm*.25+k*.5)%1;f.path(()=>g.ellipse(w/2,q/2,.36*u,.58*u,0,0,7),0,1.8,`rgba(225,255,250,${1-u})`)}});g.globalAlpha=1}])}
    return l},
  sign(h,x,y,z,top){const s=h.t==='even'?'2 4 6':h.t==='odd'?'1 3 5':`1–${h.v}`,bx=x-d[0]*.62,by=y-d[1]*.62,Z=Math.max(z+.4,top-.08),[X,Y]=P(bx,by,Z),[,Y0]=P(bx,by,z-HB),w=S1*(s.length>3?.74:.5),q=S1*.29,dk=h.t==='odd';
    g.lineCap='butt';shape(()=>{g.moveTo(X,Y0);g.lineTo(X,Y)},0,8,INK);shape(()=>{g.moveTo(X,Y0);g.lineTo(X,Y)},0,4.5,'#6a5488');g.lineCap='round';
    shape(()=>{const a=w/2,k=S1*.035;g.moveTo(X-a,Y-q+k);g.lineTo(X-a*.6,Y-q);g.lineTo(X+a*.7,Y-q+k*.4);g.lineTo(X+a,Y-q+k);g.lineTo(X+a*.95,Y-k);g.lineTo(X+a*.4,Y);g.lineTo(X-a*.8,Y-k*.3);g.lineTo(X-a,Y-k*1.4);g.closePath()},dk?IRON[1]:PALE,1.7);
    g.fillStyle=dk?PALE:IRON[2];g.font=`700 ${S1*.22}px Skranji,"DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,X,Y-q/2)},
  iceBlock(x,y,z,H,left){icy()?coldBlock(x,y,z,H,left):iceBlock(x,y,z,H,left);const [X,Y]=P(x,y,z+H*.5);glow(X,Y,S1*.85,'70,170,255',.3);for(let k=0;k<3;k++){const [A,B]=P(x+[.4,-.4,.4][k],y+[-.4,.4,.4][k],z+H*(.4+.25*(k%2))),u=still.matches?.6:.5+.5*Math.sin(tm*2+k*2);star(A,B+S1*.15,S1*.09*u,'#fff')}},
  // the background is the page's own (backdrop.js), so the room's canvas is see-through; small pictures get the plain page colour
  back(){if(clear())return g.clearRect(0,0,W,H);g.fillStyle=BG;g.fillRect(0,0,W,H)},
  front(){
    if(!still.matches)for(let k=0;k<7;k++){const u=(tm*(.07+.05*rnd(k))+rnd(k+20))%1,x=(rnd(k+40)-.5)*NX*1.03+.12*Math.sin(tm+k),y=(rnd(k+60)-.5)*NY*1.03,[X,Y]=P(x,y,.1+u*2.5);g.globalAlpha=Math.sin(u*Math.PI);shape(()=>g.arc(X,Y,1.7,0,7),k%3?'#ffd98a':'#9df7ff',0)}g.globalAlpha=1;}
};
function skull(X,Y,q,eye='#2a1a35'){shape(()=>{g.moveTo(X-q*.5,Y+q*.95);g.lineTo(X-q*.55,Y+q*.45);g.bezierCurveTo(X-q*1.4,Y+q*.2,X-q*1.15,Y-q,X,Y-q);g.bezierCurveTo(X+q*1.15,Y-q,X+q*1.4,Y+q*.2,X+q*.55,Y+q*.45);g.lineTo(X+q*.5,Y+q*.95);g.closePath()},eye?'#f3e8d6':'#a79bab',1.5);
  for(const s of [-1,1])shape(()=>g.ellipse(X+s*q*.42,Y-q*.05,q*.27,q*.3,0,0,7),'#2a1a35',0);if(eye==='#ff3b2f')eyes(X,Y-q*.05,q*.42,q*.16,eye);shape(()=>{g.moveTo(X,Y+q*.22);g.lineTo(X-q*.1,Y+q*.42);g.lineTo(X+q*.1,Y+q*.42);g.closePath()},'#2a1a35',0);shape(()=>{for(const s of [-.2,0,.2]){g.moveTo(X+s*q,Y+q*.62);g.lineTo(X+s*q,Y+q*.92)}},0,1)}
// Narrow: the places it takes away are black coins at the bottom of the pile, one for each, so you can count what's left (Matt, Dec 28 2026)
function blanks(x,y,z,up){const n=Math.max(1,Math.round(up/T)),t=up/n;for(let j=0;j<n;j++)prism(x,y,z+j*t,z+(j+1)*t,R,(suitOf('narrow')?.coin||[['#5a4a66','#43344f','#271b33','#7d6b8c'],['#5a4a66','#75618a','#4b3a5e','#7d6b8c']])[j%2])}
// Narrow's skulls: four, carved out of the four sides of its black coins that face you when the room stands still, one at a time. near = those on the side you see
function skulls(x,y,z,up,near){const q=Math.min(up*.32,.145),R1=R*Math.cos(Math.PI/8);if(q<.07)return;
  for(let k=0;k<4;k++){const t=Math.PI/4+k*Math.PI/2,v=seen1(t);if(v>.001!==near||v<-.4)continue;
    const at=(o,fn)=>plane([x+Math.cos(t)*(R1+o),y+Math.sin(t)*(R1+o),z+up*.5],[-Math.sin(t)*q,Math.cos(t)*q,0],[0,0,q*1.3],fn),lit=Math.max(0,Math.min(1,.75+.5*Math.sin(t-ang))),
      head=()=>{g.moveTo(-.5,-.95);g.lineTo(-.55,-.45);g.bezierCurveTo(-1.4,-.2,-1.15,1,0,1);g.bezierCurveTo(1.15,1,1.4,-.2,.55,-.45);g.lineTo(.5,-.95);g.closePath()};
    for(const [c,w] of [[INK,2.4],['#a8977f',0]])for(let j=0;j<=4;j++)at(.04*j/4,f=>f.path(head,c,w));
    at(.04,f=>{f.path(head,mix('#c9b99f','#f3e8d6',lit),1.4);for(const s of [-1,1])f.path(()=>g.ellipse(s*.42,.05,.27,.3,0,0,7),'#2a1a35',0);f.path(()=>{g.moveTo(0,-.2);g.lineTo(-.12,-.42);g.lineTo(.12,-.42);g.closePath()},'#2a1a35',0);for(const s of [-.2,0,.2])f.line(s,-.62,s,-.93,1)})}}
// what's on the walls: idol, magic door, painting; the fourth is bare
const MURAL=[
 (f,n)=>{const m=n/2,s='#8d7fa8',k='#241634';f.path(()=>{g.moveTo(m-.62,.42);g.lineTo(m-.7,1.3);g.lineTo(m-.45,1.82);g.lineTo(m+.45,1.82);g.lineTo(m+.7,1.3);g.lineTo(m+.62,.42);g.closePath()},s,2);f.path(()=>{g.moveTo(m-.6,1.42);g.lineTo(m-.08,1.28);g.lineTo(m+.08,1.28);g.lineTo(m+.6,1.42);g.lineTo(m+.5,1.6);g.lineTo(m-.5,1.6);g.closePath()},'#b3a6c9',1.4);
  for(const e of [-.32,.32]){f.dot(m+e,1.16,.14,k,1.4);f.dot(m+e,1.16,.055+.035*(.5+.5*Math.sin(tm*2)),'#ff3b2f',0);f.dot(m+e*2.35,.95,.09,'#f7b52c',1.4);f.dot(m+e*2.35,.95,.04,k,0)}f.path(()=>{g.moveTo(m-.1,1.2);g.lineTo(m-.16,.86);g.lineTo(m+.16,.86);g.lineTo(m+.1,1.2)},'#b3a6c9',1.4);f.rect(m-.42,.5,.84,.26,k,1.4);for(let i=0;i<5;i++)f.rect(m-.38+i*.157,i%2?.5:.6,.13,.16,'#efe4cf',1);f.dot(m,1.7,.07,'#c078ff',1.2)},
 (f,n)=>{const m=n/2,arch=(w,h)=>()=>{g.moveTo(m-w,0);g.lineTo(m-w,h);g.arc(m,h,w,Math.PI,0,true);g.lineTo(m+w,0);g.closePath()};f.path(arch(.62,1),'#a597bf',2);for(let i=1;i<8;i++){const a=i*Math.PI/8;f.path(()=>{g.moveTo(m+.45*Math.cos(a),1+.45*Math.sin(a));g.lineTo(m+.62*Math.cos(a),1+.62*Math.sin(a))},0,1)}f.path(arch(.45,1),'#0f2f56',1.8);
  for(let i=0;i<4;i++){const u=((still.matches?.2:tm*.18)+i/4)%1,q=1-u;f.path(()=>g.ellipse(m,.8,.4*q,.6*q,.3+u,0,7),['#1b6fa8','#22b5c4','#5ff0df','#d5fff6'][Math.min(3,Math.floor(u*4))],0)}f.dot(m,1.52,.07,'#ffc93c',1.2)},
 (f,n)=>{const m=n/2,c='#f3cf86';f.rect(m-.72,.5,1.44,1.15,'#3b2748',1.8);f.path(()=>{g.moveTo(m-.6,1.35);g.quadraticCurveTo(m-.35,1.6,m-.1,1.35);g.quadraticCurveTo(m-.35,1.15,m-.6,1.35);g.moveTo(m-.35,1.2);g.lineTo(m-.35,1.02);g.quadraticCurveTo(m-.2,.98,m-.17,1.08)},0,2.4,c);f.dot(m-.35,1.36,.06,c,0);
  f.path(()=>{g.moveTo(m+.1,1.12);for(const [a,b] of [[.2,1.5],[.3,1.25],[.4,1.5],[.5,1.25],[.6,1.12]])g.lineTo(m+a,b);g.closePath()},0,2.4,c);f.path(()=>{g.moveTo(m-.62,.72);for(let i=0;i<8;i++)g.lineTo(m-.62+(i+1)*.155,i%2?.72:.84)},0,2.2,'#4fd3c4');f.dot(m+.35,.98,.055,'#e3263f',0)}];
// ---- which look is on
const PLAIN={coin,tag,stand,around,sign,iceBlock,room,tile:tile0,lock,back(){g.fillStyle=PAPER;g.fillRect(0,0,W,H)},front(){}};
let A=PLAIN;const MC={...C};
// ---- what the campaign has and the sketch didn't
const RAIN=['#e2404a','#f7b52c','#46c46c','#3b8be0','#9a62e8'];
const face=raw=>a.key(raw)?{k:'key',t:''}:a.hidden(raw)?{k:'hid',t:'?'}:a.V(raw)||(a.K(raw)===7?{k:'mimic',t:''}:{k:'wild',t:'★'});
const same=(p,q)=>{p=face(p);q=face(q);return p===q||p.k!==undefined&&p.k===q.k};
const fontOf=s=>`800 ${s}px ${temple?'Skranji,':''}"DM Sans",system-ui,sans-serif`;
// ---- SPECIAL COINS (Dec 27 2026, Matt: recognisable at a glance): each kind dresses the whole coin, its rim on top and its side, so it also shows
// in the middle of a pile. The number's place in the middle and enough of the coin's own colour stay free. The dress is part of the coin: it turns with the room
const rr=(t,m=1)=>{if(!temple)return R*m;const u=((t+Math.PI/8)%(Math.PI/4)+Math.PI/4)%(Math.PI/4)-Math.PI/8;return R*m*Math.cos(Math.PI/8)/Math.cos(u)}; // how far out the edge of a coin is in direction t
const rimAt=(x,y,t,m,z)=>{const q=rr(t,m);return P(x+Math.cos(t)*q,y+Math.sin(t)*q,z)};
const turnsOf=(t0,t1)=>{const l=[t0],s=temple?Math.PI/4:Math.PI/12,o=temple?Math.PI/8:0;for(let t=Math.ceil((t0-o)/s+.01)*s+o;t<t1-.01;t+=s)l.push(t);l.push(t1);return l};
// a piece of the rim on top, and a piece of the side (v = 0–1 from the bottom up; nothing when it's on the far side)
const rimPiece=(x,y,z,t0,t1,m0,m1)=>()=>{const l=turnsOf(t0,t1);for(const t of l)g.lineTo(...rimAt(x,y,t,m1,z));for(const t of l.slice().reverse())g.lineTo(...rimAt(x,y,t,m0,z));g.closePath()};
const wrap=t=>{t=(t+Math.PI)%(Math.PI*2);return (t<0?t+Math.PI*2:t)-Math.PI};
function sidePiece(x,y,z,t0,t1,v0,v1,m,c,w=.9){const q=wrap((t0+t1)/2-ang),h=(t1-t0)/2,a0=Math.max(-Math.PI/2,q-h),b0=Math.min(Math.PI/2,q+h);if(b0-a0<.03)return;const l=turnsOf(ang+a0,ang+b0);
  shape(()=>{for(const t of l)g.lineTo(...rimAt(x,y,t,m,z+T*v0));for(const t of l.slice().reverse())g.lineTo(...rimAt(x,y,t,m,z+T*v1));g.closePath()},c,w)}
const seen1=t=>Math.cos(t-ang), each=(n,f)=>{for(let k=0;k<n;k++)f(k*Math.PI*2/n,k)};
const ringOf=(x,y,z,q,c,m0=.76,w=1.2)=>shape(()=>{rimPiece(x,y,z,0,Math.PI*2,m0*q,q)()},c,0)||shape(()=>{for(const m of [m0,1]){turnsOf(0,Math.PI*2).forEach((t,k)=>g[k?'lineTo':'moveTo'](...rimAt(x,y,t,m*q,z)));g.closePath()}},0,w);
const band=(x,y,z,v0,v1,q,c,w)=>sidePiece(x,y,z,ang-Math.PI/2,ang+Math.PI/2,v0,v1,q,c,w);
const MIMK=['#46557a','#2c3857','#161d31','#8fa3cf'];
const WILDK=['#fffaf0','#e6dcf0','#9d8fbd','#ffffff']; // the Wild coin under its colours
// Opal: the coins' own colours flowing into each other, OPN steps round the coin (a list that goes round twice is a tighter flow)
const OPAL=[0,2,3,5,1,4,0,2,3,5,1,4], OPN=72,
  OPC=[...Array(OPN).keys()].map(k=>{const u=k/OPN*OPAL.length,i=Math.floor(u);const A1=rgb(GEMS[OPAL[i]][0]),B1=rgb(GEMS[OPAL[(i+1)%OPAL.length]][0]);return `rgb(${A1.map((v,n)=>Math.round((v+(B1[n]-v)*(u-i))*.86+36))})`});
// a star lying round 0,0, cut like a stone: every point has a lit and a dark half
const cutStar=m=>{const p=k=>{const w=-Math.PI/2+k*Math.PI/5,l=k%2?m*.5:m;return [Math.cos(w)*l,Math.sin(w)*l]};
  shape(()=>{for(let k=0;k<10;k++)g.lineTo(...p(k));g.closePath()},INK,Math.max(2,m*.12));
  for(let k=0;k<5;k++)for(const e of [1,9])shape(()=>{g.moveTo(0,0);g.lineTo(...p(k*2));g.lineTo(...p((k*2+e)%10));g.closePath()},e===1?'#ddd3ee':'#ffffff',0)};
const at0=(x,y,t,m)=>[x+Math.cos(t)*rr(t,m),y+Math.sin(t)*rr(t,m)];
// METAL: how bright polished metal is in direction t, seen from here: two sharp glints and a soft one. It belongs to the view, so it slides over the coin when the room turns
const ramps=new Map(),ramp=(M,u)=>{let l=ramps.get(M);if(!l)ramps.set(M,l=[...Array(48).keys()].map(k=>{const v=k/48*(M.length-1),i=Math.floor(v);return mix(M[i],M[i+1],v-i)}));return l[Math.max(0,Math.min(47,Math.floor(u*48)))]};
const shine=t=>{const w=t-ang,p=(a,n)=>Math.pow(Math.max(0,Math.cos(w-a)),n);return .3+.75*p(2.3,14)+.62*p(-.85,14)+.28*p(.75,5)+.2*p(-2.4,6)};
const NW=64,WW=Math.PI*2/NW;
const metalSide=(x,y,z,q,M,v0=.02,v1=.98,t0=0,t1=Math.PI*2)=>{for(let t=t0;t<t1-.001;t+=WW){const c=seen1(t+WW/2);if(c<-.1)continue;const w=wrap(t+WW/2-ang),f=Math.round(w/(Math.PI/4)); // each face its own tone, with one streak
  sidePiece(x,y,z,t,Math.min(t1,t+WW*1.35),v0,v1,q,ramp(M,.38+.16*Math.sin(w)+.6*Math.pow(Math.max(0,Math.cos(w-.5)),40)+.35*Math.pow(Math.max(0,Math.cos(w+.75)),50)),0)}};
const metalTop=(x,y,z,q,M,m0=.71,t0=0,t1=Math.PI*2,m1=1)=>{for(let t=t0;t<t1-.001;t+=WW)shape(rimPiece(x,y,z+T,t,Math.min(t1,t+WW*1.35),m0*q,m1*q),ramp(M,shine(t+WW/2)),0)};
const lip=(x,y,z,q,m,w=1.2)=>shape(()=>{turnsOf(0,Math.PI*2).forEach((t,k)=>g[k?'lineTo':'moveTo'](...rimAt(x,y,t,m*q,z+T)));g.closePath()},0,w);
const blob=(x,y,z,t,m,s,c,w=0)=>{const [a,b]=at0(x,y,t,m);shape(()=>{for(let k=0;k<12;k++){const u=k*Math.PI/6;g.lineTo(...P(a+Math.cos(u)*s,b+Math.sin(u)*s,z+T))}g.closePath()},c,w)};
const COPM=['#7a2f1c','#c25a34','#f08a5c','#ffd9bf','#ffffff'],GOLM=['#a8650c','#eda81c','#ffd23e','#fff0a0','#ffffff'],STEM=['#4f5a70','#8492aa','#b7c3d6','#eef4ff','#ffffff'];
// things that hang over the edge: from the rim on top down the side, w wide (radians), v = how far down
const drape=(x,y,z,q,t,w,v,c,c2)=>{const pt=(o,u)=>rimAt(x,y,t+o*w,q*1.03,z+T*(1-u)),up=(o,m)=>rimAt(x,y,t+o*w,q*m,z+T),e=seen1(t);
  if(e>.12)shape(()=>{g.moveTo(...pt(-1,0));g.quadraticCurveTo(...pt(-1,v*.9),...pt(0,v));g.quadraticCurveTo(...pt(1,v*.9),...pt(1,0));g.closePath()},c2,1.2);
  return ()=>shape(()=>{g.moveTo(...up(-1,1.03));g.quadraticCurveTo(...up(-.9,.72),...up(0,.66));g.quadraticCurveTo(...up(.9,.72),...up(1,1.03));g.lineTo(...up(0,1.035));g.closePath()},c,1.2)};
const hot=(x,y,z,a=.5)=>{const [X,Y]=P(x,y,z+T*.5);glow(X,Y,S1*.43,'255,120,30',a*1.2)};
const DRESS={
  // Lucky: polished gold with a milled edge
  1(x,y,z,q,top){metalSide(x,y,z,q*1.02,GOLM);each(28,t=>{if(seen1(t)>.1){const a=rimAt(x,y,t,q*1.02,z+T*.1),b=rimAt(x,y,t,q*1.02,z+T*.9);shape(()=>{g.moveTo(...a);g.lineTo(...b)},0,1.1,'rgba(130,72,0,.75)')}});if(top){metalTop(x,y,z,q,GOLM,.71,0,Math.PI*2,1.02);lip(x,y,z,q,1.02);lip(x,y,z,q,.71)}},
  // Twin: hot metal, straight from the Forge (which does the same): white-hot at the bottom, cooling to dark iron at the top
  2(x,y,z,q,top){const H=['#fff3b8','#ffd24a','#ff9a2e','#f0561e','#8e2a1c'];H.forEach((c,k)=>band(x,y,z,.03+k*.19,.03+(k+1)*.19+.01,q*1.02,c,0));
    if(top){for(const [m0,m1,c] of [[.86,1,'#8e2a1c'],[.77,.87,'#f0561e'],[.71,.78,'#ffb63a']])shape(rimPiece(x,y,z+T,0,Math.PI*2,m0*q,m1*q),c,0);lip(x,y,z,q,1);hot(x,y,z,.3)}},
  // Bomb: black, with a burning fuse
  4(x,y,z,q,top){each(8,t=>sidePiece(x,y,z,t-.27,t+.27,.03,.97,q,'#241b2e'));if(top){ringOf(x,y,z+T,q,'#241b2e');each(8,(t,k)=>k%2&&shape(rimPiece(x,y,z+T,t-.2,t+.2,.8*q,.96*q),'#ff6a2c',.8));
    const fx=x+(R0[0]*.3-D0[0]*.2)*q,fy=y+(R0[1]*.3-D0[1]*.2)*q,[X,Y]=P(fx,fy,z+T),[X1,Y1]=P(fx+R0[0]*.09,fy+R0[1]*.09,z+T+.23);for(const [w,c] of [[S1*.06,INK],[S1*.03,'#f3e3b8']])shape(()=>{g.moveTo(X,Y);g.quadraticCurveTo(X,Y-S1*.13,X1,Y1)},0,w,c);star(X1,Y1,S1*.1,'#ff9a2e');star(X1,Y1,S1*.06,'#fff6c9')}},
  // Seed: four thick leaves folded over the edge, beside the number
  5(x,y,z,q,top){const l=[0,1,2,3].map(k=>k*Math.PI/2).map(t=>[t,drape(x,y,z,q,t,.5,1.3,'#b4f25a','#74cf3e')]);if(top)l.forEach(([t,f])=>{f();const a=rimAt(x,y,t,.73*q,z+T),b=rimAt(x,y,t,1.02*q,z+T);shape(()=>{g.moveTo(...a);g.lineTo(...b)},0,1.3,'#3f8a2a')});
    l.forEach(([t])=>{if(seen1(t)>.2){const a=rimAt(x,y,t,q*1.03,z+T),b=rimAt(x,y,t,q*1.03,z+T*.2);shape(()=>{g.moveTo(...a);g.lineTo(...b)},0,1.3,'#2f6e22')}})},
  // Lead: two steel jaws with a big bolt each: it counts as 2 and doesn't move
  6(x,y,z,q,top){for(const k of [0,1]){const t=Math.PI/4+k*Math.PI+Math.PI/2,a=t-1.05,b=t+1.05;metalSide(x,y,z,q*1.05,STEM,0,1,a,b);sidePiece(x,y,z,a,b,0,1,q*1.05,0,1);
    if(top){metalTop(x,y,z,q,STEM,.7,a,b,1.05);shape(rimPiece(x,y,z+T,a,b,.7*q,1.05*q),0,1.3);blob(x,y,z,t,.87*q,.06,'#39435a',1);blob(x-R0[0]*.008+D0[0]*-.01,y-R0[1]*.008+D0[1]*-.01,z,t,.87*q,.036,'#c9d4e6')}}},
  // Mimic: a mouth full of teeth all round and two eyes looking at you. Once it's moved it's an ordinary coin
  7(x,y,z,q,top){band(x,y,z,.1,.92,q,'#8c1330',.8);each(20,t=>{const h=Math.PI/20;if(seen1(t)<.08)return;shape(()=>{g.moveTo(...rimAt(x,y,t-h,q,z+T*.95));g.lineTo(...rimAt(x,y,t+h,q,z+T*.95));g.lineTo(...rimAt(x,y,t,q,z+T*.12));g.closePath()},'#ffffff',.7)});
    if(top){const w=S1*.135*q,X=0,Y=0;pinned(...P(x,y,z+T),()=>{for(const s of [-1,1]){shape(()=>g.ellipse(X+s*w,Y,w*.82,w*.8,0,0,7),'#ffe14d',1.3);shape(()=>g.ellipse(X+s*w*.9,Y+w*.12,w*.26,w*.52,0,0,7),'#1a0c14',0)}shape(()=>{for(const s of [-1,1]){g.moveTo(X+s*w*1.9,Y-w*1.05);g.lineTo(X+s*w*.35,Y-w*.62)}},0,2.6,MIMK[3])})}},
  // Copper: one piece of polished copper
  8(x,y,z,q,top){metalSide(x,y,z,q*1.02,COPM);if(top){metalTop(x,y,z,q,COPM,.71,0,Math.PI*2,1.02);lip(x,y,z,q,1.02);lip(x,y,z,q,.71)}},
  // Wild: an opal, every colour flowing into the next over its top and side, with a white cut star
  9(x,y,z,q,top){const w=Math.PI*2/OPN;each(OPN,(t,k)=>{if(seen1(t+w/2)>-.1)sidePiece(x,y,z,t,t+w*1.4,.03,.97,q,OPC[k],0)});
    each(8,t=>{const l=Math.sin(t-ang);if(seen1(t)>.01)sidePiece(x,y,z,t-Math.PI/8,t+Math.PI/8,.03,.97,q,`rgba(40,14,60,${(.09-.08*l).toFixed(3)})`,0)});
    if(top){each(OPN,(t,k)=>shape(rimPiece(x,y,z+T,t,t+w*1.4,0,.97*q),OPC[k],0));
      each(8,t=>{const l=(Math.sin(t-ang)-Math.cos(t-ang))*.5;shape(rimPiece(x,y,z+T,t-Math.PI/8,t+Math.PI/8,.72*q,.97*q),l>0?`rgba(255,255,255,${(l*.6).toFixed(3)})`:`rgba(60,20,80,${(-l*.3).toFixed(3)})`,0)});
      pinned(...P(x,y,z+T),()=>cutStar(R*S1*.6*q))}}};
// Ghost: pale, with a dot for each deal it has left
DRESS[11]=DRESS[12]=DRESS[13]=(x,y,z,q,top,k)=>{band(x,y,z,0,1,q,'rgba(240,248,255,.62)',0);if(top)shape(rimPiece(x,y,z+T,0,Math.PI*2,.74*q,q),'rgba(240,248,255,.8)',0);
  for(const t of top?[Math.PI/4]:[0,1,2,3].map(n=>n*Math.PI/2))for(let j=0;j<k-10;j++){const w=t+(j-(k-11)/2)*(top?.42:.2);if(!top&&seen1(w)<.1)continue;const [X,Y]=top?rimAt(x,y,w,.87*q,z+T):rimAt(x,y,w,q,z+T/2);shape(()=>g.ellipse(X,Y,S1*.034,S1*.028,0,0,7),'#3a4a78',.6)}};
// a coin as it lies there, dress and all. Everything that draws a coin of the board goes through this
function coinOf(raw,x,y,z,q=1,covered,below,above){A.coin(face(raw),x,y,z,q,covered,below,above);const k=a.K(raw);if(!DRESS[k]||a.hidden(raw)||k===7&&a.V(raw))return;g.save();DRESS[k](x,y,z,q,!covered,k);g.restore()}
// steps and movable bases (puzzles): VW.step = how high tray i's square of floor is, VW.base2 = {k:'plate'|'pan',c,h}: a base that goes up and down with its coins
const rz=[],stepOf=i=>VW.step?.[i]||0,baseOf=i=>VW.base2?.[i],rise=i=>stepOf(i)+(baseOf(i)?rz[i]??baseOf(i).h:0);
// Bag: what a number has been given, on the edge of each block's top coin, left of the number: a short merge (its size), an echo, a gold star
const EXTRA={m:'#fff3d6',e:'#c9a9ff',g:'#ffcf4b'};
function extras(raw,x,y,z){const l=a.extra?.(raw);if(!l)return;const [X,Y]=P(x,y,z+T/2),q=S1*.09;l.forEach(([k,t],n)=>{const w=(38+n*27)*Math.PI/180,B=X-R*S1*Math.sin(w),D=Y+R*S1*KY*Math.cos(w);shape(()=>g.arc(B,D,q,0,7),EXTRA[k],1.2);
  if(k==='g')star(B,D,q*.9,'#2a1420');else if(k==='e'){g.strokeStyle='#2a1420';g.lineWidth=q*.24;for(const w of [.25,.62]){g.beginPath();g.arc(B-q*.25,D,q*w,-1,1);g.stroke()}}else{g.fillStyle='#2a1420';g.font=`800 ${q*1.45}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,B,D+q*.08)}})}
const zOf=(i,n)=>rise(i)+zIn(i,n);
const zIn=(i,n=VW.slots[i].length)=>{const h=VW.hz[i];if(ooze[i]!=null)return ebAt(i)+poolTop(ooze[i]);return ebAt(i)+(h?hbOf(h)+lift0(h,n):0)};
const topZ=i=>zOf(i)+VW.slots[i].length*T*hk;
function fires(x,y,z0,z1){for(let k=0;k<4;k++){const t=k*Math.PI/2,v=seen1(t);if(v<-.1)continue;const [X,Y]=rimAt(x,y,t,.98,z0+(z1-z0)*.15);flame(X,Y,S1*.12*Math.min(1,(v+.1)*2),k*2+x)}const [X,Y]=P(x,y,z1);flame(X,Y,S1*.1,x+4)}
// a spot you can open now: the tray you won, waiting
function choose(i,now){const [x,y]=pos(i),e=VW.pick,u=still.matches?.5:.5+.5*Math.sin(now/260+i);g.globalAlpha=.55;if(e)skirt(e,i);const z=A.stand(e,null,x,y,0,0);g.globalAlpha=1;
  floorPlane(x,y,0,f=>{f.rect(-.52,-.52,1.04,1.04,0,5);f.rect(-.52,-.52,1.04,1.04,0,2.5+u*1.5,temple?'#ffe27a':'#fbc40f')});
  const [X,Y]=P(x,y,z),q=S1*(.17+.02*u);g.beginPath();g.arc(X,Y,q,0,7);g.fillStyle=temple?'#ffe27a':'#fbc40f';g.fill();ink();g.strokeStyle='#2a1420';g.lineWidth=3;g.beginPath();g.moveTo(X-q*.5,Y);g.lineTo(X+q*.5,Y);g.moveTo(X,Y-q*.5);g.lineTo(X,Y+q*.5);g.stroke()}
// ---- the Beekeeper's room: amber honey, a hive in the far corner, and a bee over every honey tray. A deal sends each bee one tray on:
// it sucks the honey up (DRAIN), flies over with it (FLY) and lets it run into the next tray (FILL)
const DRAIN=420,FLY=640,FILL=460,RUN=380; // RUN: then it runs down the pile
const GOO0=['#3f3058','#231833','#140c1f'],GOO=()=>bees()||WK&&VW.set===9?AMBER:temple&&ST?.goo||GOO0,GLINT=()=>temple&&SG>6&&ST.goo?.[4]||'#7f6a9c',AMBER=['#ffd45c','#f7a81f','#b8690c','#e08f16'];
const bees=()=>VW.boss==='bees'&&VW.door==null, HL=()=>bees()?'#fff3bf':temple&&SG>6&&ST.goo?.[3]||'#d9c8f0';
let runs={}, ooze={}; // how full of honey a tray is, 0 to 1, only while it runs in or out
let hum=[]; // each bee: the tray it's on, the one it came from, and when it left
function swarm(now){ // match the bees to the honey trays: whoever is nearest goes
  const at=cells().filter(i=>VW.open[i]&&VW.hz[i]?.t==='sticky'&&VW.hz[i].b);if(hum.length!==at.length)hum=at.map(i=>({i,f:i,t:-9e9}));
  const free=at.filter(i=>!hum.some(b=>b.i===i));for(const b of hum)if(!at.includes(b.i)&&free.length){const [x,y]=pos(b.i);free.sort((a,c)=>Math.hypot(pos(a)[0]-x,pos(a)[1]-y)-Math.hypot(pos(c)[0]-x,pos(c)[1]-y));b.f=b.i;b.i=free.shift();b.t=now}
  ooze={};runs={};if(!still.matches)hum.forEach((b,n)=>{const t=now-b.t-n*90,all=DRAIN+FLY+FILL;if(t>=all){if(t<all+RUN)runs[b.i]=(t-all)/RUN;return}
    ooze[b.i]=Math.max(0,t-DRAIN-FLY)/FILL;if(!VW.hz[b.f]&&t<DRAIN)ooze[b.f]=1-Math.max(0,t)/DRAIN})}
// a tray half full of honey: a shallow pool that widens as it rises
function pool(x,y,z,o){BL.top(x,y,z,o);return z}
const poolTop=()=>0;
const combs=f=>{for(const [u,v] of [[.24,.3],[.5,.15],[.76,.3],[.24,.62],[.5,.47],[.76,.62],[.5,.79]])f.path(()=>{for(let k=0;k<6;k++){const a=k*Math.PI/3;g[k?'lineTo':'moveTo']((u-.5)*.96+.15*Math.cos(a),(v-.47)*.96+.15*Math.sin(a))}g.closePath()},AMBER[1],1,AMBER[2])};
function bee(X,Y,q,dir){const fl=still.matches?.8:.55+.45*Math.abs(Math.sin(tm*42));g.save();g.translate(X,Y);g.scale(dir*q,q);
  for(const [a,x] of [[-.5,-.12],[.35,.16]]){g.save();g.translate(x,-.3);g.rotate(a);g.scale(1,fl);g.beginPath();g.ellipse(0,-.34,.2,.38,0,0,7);g.restore();g.fillStyle='rgba(255,255,255,.88)';g.fill();ink(1.2/q)}
  shape(()=>{g.moveTo(-.5,0);g.lineTo(-.72,.05);g.lineTo(-.48,.12)},INK,1/q);
  g.save();g.beginPath();g.ellipse(0,.04,.54,.36,0,0,7);g.fillStyle='#ffc62e';g.fill();g.clip();g.fillStyle='#2a1530';g.fillRect(-.36,-.5,.17,1.2);g.fillRect(-.02,-.5,.17,1.2);g.restore();
  g.beginPath();g.ellipse(0,.04,.54,.36,0,0,7);ink(1.7/q);shape(()=>g.arc(.33,-.03,.065,0,7),'#1c0d24',0);g.restore()}
function hive(){for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const hx=NX*GAP/2,hy=NY*GAP/2,fc=-(a*d[0]+b*d[1])/Math.SQRT2,al=Math.min(1,Math.max(0,(fc-.76)/.16));if(!al)continue; // in the corner that's far from you
  const [X,Y]=P(a*(hx-.2),b*(hy-.2),HIGH-.32),q=S1*.5;g.save();g.globalAlpha=al;glow(X,Y,q*3,'255,180,50',.4);
  for(let k=0;k<5;k++){const w=q*[.42,.7,.84,.78,.52][k],y=Y+q*(-.62+k*.31);shape(()=>g.ellipse(X,y,w,q*.24,0,0,7),k%2?'#eba52b':'#ffc94f',1.8)}
  shape(()=>g.ellipse(X,Y+q*.36,q*.2,q*.17,0,0,7),'#3a1a10',1.4);
  shape(()=>{g.moveTo(X-q*.5,Y+q*.72);g.quadraticCurveTo(X-q*.42,Y+q*1.25,X-q*.32,Y+q*.8);g.quadraticCurveTo(X-q*.1,Y+q*.9,X+q*.02,Y+q*.82);g.quadraticCurveTo(X+q*.1,Y+q*1.55,X+q*.2,Y+q*.8);g.lineTo(X+q*.45,Y+q*.72);g.closePath()},AMBER[0],1.4);
  for(let k=0;k<2;k++){const t=(still.matches?0:tm*1.1)+k*3.3;bee(X+Math.cos(t)*q*1.5,Y+q*.1+Math.sin(t*1.7)*q*.6,q*.34,Math.sin(t)>0?-1:1)}
  g.restore()}}
function buzz(now){let busy=false;for(const [n,b] of hum.entries()){const t=still.matches?9e9:now-b.t-n*90,all=DRAIN+FLY+FILL,u=Math.min(1,Math.max(0,(t-DRAIN)/FLY)),e=u*u*(3-2*u),A0=tallAt(...pos(b.f)),B0=tallAt(...pos(b.i)),bob=still.matches?0:Math.sin(tm*3+n*2)*.05,
  z=TALL()+.12+bob+Math.sin(Math.PI*u)*.5,x=A0[0]+(B0[0]-A0[0])*e,y=A0[1]+(B0[1]-A0[1])*e,[X,Y]=P(x,y,z),[X0]=P(...A0,0),[X1]=P(...B0,0),q=S1*.36,K=temple?TC.honey:C.honey;
  if(t<all+RUN)busy=true;if(t<all){const load=t<DRAIN?Math.max(0,t)/DRAIN:t<DRAIN+FLY?1:1-(t-DRAIN-FLY)/FILL,on=t>0&&t<DRAIN||t>DRAIN+FLY,by=Y+q*.36;
    if(on){const i=t<DRAIN?b.f:b.i,Y1=P(x,y,zOf(i,0))[1],w=S1*.028;shape(()=>{g.moveTo(X-w*1.5,by);g.quadraticCurveTo(X-w*.6,by+S1*.2,X-w*.8,Y1);g.quadraticCurveTo(X,Y1+w*2,X+w*.8,Y1);g.quadraticCurveTo(X+w*.6,by+S1*.2,X+w*1.5,by);g.closePath()},K[1],1.1)} // the stream between bee and tray
    if(load>.03){const w=q*.44*Math.sqrt(load),h=q*.95*Math.sqrt(load),sw=u>0&&u<1?(X0-X1)/S1*Math.sin(Math.PI*u)*q*.3:0; // the drop it carries, trailing behind in flight
      shape(()=>{g.moveTo(X-w*.35,by-q*.1);g.bezierCurveTo(X-w*1.1+sw*.4,by+h*.45,X-w+sw,by+h,X+sw,by+h);g.bezierCurveTo(X+w+sw,by+h,X+w*1.1+sw*.4,by+h*.45,X+w*.35,by-q*.1);g.closePath()},K[1],1.5);
      shape(()=>g.ellipse(X-w*.35+sw*.7,by+h*.6,w*.14,h*.16,.2,0,7),temple?HL():'#fff6cf',0)}}
  bee(X,Y,q,u>0&&u<1?X1<X0?-1:1:1)}
  return busy}
// ==== END OF THE BEES
// Stuck coins: tar over the pile's shoulders, running down all the way round (Matt, Dec 27 2026). Every drip has its own place on the pile and turns
// with it: long ones on the sides that never face you straight on, only drops where the numbers show. The numbers are drawn after it, over it.
// tar[i] = {l: how many coins it covers (it creeps up over new ones), c: how far it has closed over the top one, a: under 1 it's letting go, p: with a puddle}.
// In small pictures (tar = null) it's simply all there
let tar={},tarNew=true;
const LETGO=430, TARWAIT=140, stuck=h=>h?.t==='sticky'&&h.n||h?.trap&&h.g, tarry=h=>h?.t==='sticky'||h?.trap&&h.g;
const landed=i=>VW.slots[i].length-airOf(i);
function tars(dt,ease){let more=false;for(const i of ALL){const h=VW.hz[i],on=VW.open[i]&&ooze[i]==null&&tarry(h);let t=tar[i];if(!VW.slots[i]||!on&&!t)continue;const n=landed(i);
    if(on){const w=stuck(h)?n:0;if(!t)t=tar[i]={l:tarNew?w:0,c:tarNew?1:0};t.a=1.3;t.p=h.t==='sticky';if(runs[i]!=null||still.matches){t.l=w;t.c=1}
      else if(!stuck(h)){t.q=0;t.l=Math.min(t.l,n);if(t.l>0){t.c=ease(t.c,0,50,.02);t.l=ease(t.l,0,130,.1);more=true}} // loose: it slides back down
      else if(airOf(i)){t.q=TARWAIT;t.l=Math.min(t.l,w);more=true} // coins on their way: it waits till the last one is down (Matt, Dec 29)
      else if(t.q>0){t.q-=dt;more=true}
      else{t.l=Math.min(t.l,w);if(t.l<w){t.l=ease(t.l,w,150,.15);t.c=0;more=true}else if(t.c<1&&w){t.c=ease(t.c,1,80,.02);more=true}}}
    else{t.a=Math.min(t.a,ooze[i]!=null?1:9)-dt/LETGO;t.p=t.p&&ooze[i]==null;t.l=Math.min(t.l,n);if(t.a<=0||still.matches||tarNew||!VW.open[i])delete tar[i];more=true}}
  tarNew=false;return more}
const dripsOf={};
function drips1(i){return dripsOf[i]||=(()=>{const h=k=>{const v=Math.sin((i+1)*12.99+k*78.23)*43758.5;return v-Math.floor(v)},l=[];
  for(let q=0;q<4;q++){const m=q*Math.PI/2,k=q*9+1;for(const s of [-1,1])l.push({t:m+s*(.17+.07*h(k+s)),w:.06+.028*h(k+s+3),h:.3+.7*h(k+s+6)});for(const s of [-1,0,1])l.push({t:m+Math.PI/4+s*(.3+.05*h(k+s+30)),w:.032+.014*h(k+s+40),d:.02+.05*h(k+s+50)})}return l})()}
function slime(x,y,z0,z1,i,run=1,c=1,al=1,q=1){const K=temple?TC.honey:C.honey,h=P(x,y,z0)[1]-P(x,y,z1)[1],as=temple?OCT:[...Array(28).keys()].map(k=>k*Math.PI/14),lip=Math.min(S1*.045,h*.6);if(h<1)return;
  const ring=m=>as.map(a=>P(x+Math.cos(a)*R*m*q,y+Math.sin(a)*R*m*q,z1)),o=ring(1.07),sx=o.slice().sort((a,b)=>a[0]-b[0]),L=sx[0],E=sx.at(-1);
  const rim=sx.filter(p=>p===L||p===E||p[1]>L[1]+(E[1]-L[1])*(p[0]-L[0])/(E[0]-L[0])),a=(E[0]-L[0])/2; // the near edge of the top coin, left to right: the drips hang from it
  const edge=X1=>{let k=1;while(k<rim.length-1&&rim[k][0]<X1)k++;const [p,q]=[rim[k-1],rim[k]];return p[1]+(q[1]-p[1])*Math.max(0,Math.min(1,(X1-p[0])/((q[0]-p[0])||1)))};
  const l=drips1(i).map((e,k)=>{const v=Math.cos(e.t-ang);return v<.12?null:{x:Math.max(L[0],Math.min(E[0],rimAt(x,y,e.t,1.07*q,z1)[0])),w:S1*e.w*(.25+.75*v),l:Math.min(h-lip,run*(e.h?Math.max(S1*.1,h*e.h)+(still.matches?0:S1*.012*Math.sin(tm*1.3+k*2)):S1*e.d))}}).filter(Boolean).sort((p,q)=>q.x-p.x);
  g.save();g.globalAlpha=.94*al;
  shape(()=>{rim.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.lineTo(E[0],E[1]+lip);
    l.forEach(({x:X1,w,l:len},k)=>{const y1=edge(X1)+lip,b=y1+Math.max(0,len),R1=Math.min(E[0],X1+w*1.5,k?(l[k-1].x+X1)/2:1e9),L1=Math.max(L[0],X1-w*1.5,k<l.length-1?(l[k+1].x+X1)/2:-1e9);g.lineTo(R1,edge(R1)+lip);
      g.bezierCurveTo(X1+w*.7,y1+lip*.3,X1+w*.6,y1+len*.3,X1+w*.62,b-w*.4);g.bezierCurveTo(X1+w*1.15,b+w*.9,X1-w*1.15,b+w*.9,X1-w*.62,b-w*.4);g.bezierCurveTo(X1-w*.6,y1+len*.3,X1-w*.7,y1+lip*.3,L1,edge(L1)+lip)});
    g.lineTo(L[0],L[1]+lip);g.closePath()},K[1],1.4);
  for(const {x:X1,w,l:len} of l)if(len>S1*.12){const y1=edge(X1)+lip;shape(()=>{g.moveTo(X1-w*.2,y1+len*.35);g.lineTo(X1-w*.25,y1+len*.9)},0,Math.max(1.4,w*.3),temple&&!bees()?GLINT():K[0])}
  if(c>.02){const n=ring(1.07-.33*c).reverse();shape(()=>{o.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath();n.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath()},K[0],1.3); // a rim as wide as the coin's own bevel
    if(c>.9){g.globalAlpha=al;for(const [t,q1] of [[-2.4,.036],[-2.1,.02],[-.7,.026]]){const [X0,Y0]=P(x+Math.cos(t)*R*.86,y+Math.sin(t)*R*.86,z1);shape(()=>g.arc(X0,Y0,S1*q1,0,7),temple?HL():'#fff6cf',0)}}}
  g.restore()}
// A full tray: one light, round its base and standing behind the whole pile, so it also shows when the pile in front hides the base (Dec 27 2026).
// Nothing on a tray that still has room (Matt, Dec 26: a light per place was too busy). lit[i] = 0–1, how far it's on; lit = null in small pictures
let lit=[];const LIGHT=()=>temple?'#ffe9a8':'#fbc40f';
function full(x,y,z=.01,m=.505,u=1){const c=[[-m,-m],[m,-m],[m,m],[-m,m]].map(([a,b])=>P(x+a,y+b,z)),[X,Y]=P(x,y,z-.01);
  if(temple)glow(X,Y,S1*1.15,'255,214,120',.42*u);
  g.save();g.globalAlpha=u;g.lineJoin='round';for(const [k,w] of [[INK,.125],[LIGHT(),.08]]){g.beginPath();c.forEach((p,n)=>n?g.lineTo(...p):g.moveTo(...p));g.closePath();g.strokeStyle=k;g.lineWidth=S1*w;g.stroke()}g.restore()}
function behind(x,y,z0,z1,u,q){const l=turnsOf(ang-Math.PI/2,ang+Math.PI/2),b=turnsOf(ang+Math.PI/2,ang+Math.PI*1.5),m=1+.17*u*q,[X,Y]=P(x,y,(z0+z1)/2+.25);if(temple)glow(X,Y,S1*.95,'255,214,120',.4*u);
  g.save();g.globalAlpha=u;shape(()=>{for(const t of l)g.lineTo(...rimAt(x,y,t,m,z0));for(const t of b)g.lineTo(...rimAt(x,y,t,m,z1));g.closePath()},LIGHT(),1.3);g.restore()}
// the colour a tray shares with its partners: a line on the floor round it, under every coin
const edge=i=>{const c=VW.marks?.[i]?.c;if(c)floorPlane(...pos(i),0,f=>f.rect(-.52,-.52,1.04,1.04,0,3.5,c))};
// A tray you can't use now sinks into the floor and goes into the shade (Matt, Dec 27 2026: empty ones used to turn black at once, the others only dipped).
// sink[i] = 0–1, DIP = how deep; sag() = how far its coins are from where zOf() says: sunk, or still rising or falling because what's under them changed (ft)
const DIP=.27,SHADE=.36,SINKMS=210,ease3=u=>u*u*(3-2*u),footOf=i=>ebAt(i)+(VW.hz[i]?hbOf(VW.hz[i])+lift0(VW.hz[i],VW.slots[i].length):0),step=i=>ft[i]==null||ooze[i]!=null?0:ft[i]-footOf(i),dip=i=>ease3(sink[i])*(1-grows(i))*(1-aloft(i)),press=i=>.66*ease3(sink[i])*grows(i),sag=i=>step(i)-(dip(i)+press(i))*DIP; // 0–1: dip = how far down the tray is, press = only its coins, between the spikes (any deeper and the hole's edge cuts the bottom number)
const sits=i=>VW.slots[i].length>airOf(i); // coins lie on it, not just on their way
// the hole it sinks into: its own piece of floor at the bottom, the two walls you can see, m = half its width
function pit(i,x,y,m,h){const u=Math.min(1,h/DIP),F=floorOf(),at=(a,b,z)=>P(x+a*m,y+b*m,z),rim=()=>{g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],k)=>g[k?'lineTo':'moveTo'](...at(a,b,0)));g.closePath()};
  g.save();rim();g.clip();floorPlane(x,y,-h,f=>A.tile(i,f,false));rim();g.fillStyle=`rgba(14,6,24,${.42*u})`;g.fill();
  for(const n of SIDES){if(n[0]*d[0]+n[1]*d[1]>=-.001)continue;const t=[-n[1],n[0]],c=(s,z)=>at(n[0]+t[0]*s,n[1]+t[1]*s,z),lit=Math.max(0,Math.min(1,((-n[0]*r[0]-n[1]*r[1])/.7071+1)/2));poly([c(-1,0),c(1,0),c(1,-h),c(-1,-h)],mix(three(F[2])[2],'#140a1e',.62-.3*lit),1.3)}
  g.restore();rim();ink(1.3)}
// the hole only the coins sink into, z = the level of the tray round it; wellCut = what's drawn next is cut off at its front edge
function well(x,y,z,h){const m=.4,u=Math.min(1,h/DIP),at=(a,b,q)=>P(x+a*m,y+b*m,q),co=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(a,b,z)),rim=()=>{g.beginPath();co.forEach((p,k)=>g[k?'lineTo':'moveTo'](...p));g.closePath()};
  g.save();rim();g.clip();rim();g.fillStyle=`rgba(10,4,16,${u})`;g.fill();
  for(const n of SIDES){if(n[0]*d[0]+n[1]*d[1]>=-.001)continue;const t=[-n[1],n[0]],c=(s,q)=>at(n[0]+t[0]*s,n[1]+t[1]*s,q);poly([c(-1,z),c(1,z),c(1,z-h),c(-1,z-h)],IRON[1],1.3)}
  g.restore();rim();ink(1.3)}
function wellCut(x,y,z){const co=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(x+a*.4,y+b*.4,z)),l=co.sort((a,b)=>a[0]-b[0]),L=l[0],Q=l[3],mid=l[1][1]>l[2][1]?l[1]:l[2],w=S1*.2;
  g.beginPath();g.moveTo(L[0]-w,L[1]-S1*4);g.lineTo(L[0]-w,L[1]);g.lineTo(...L);g.lineTo(...mid);g.lineTo(...Q);g.lineTo(Q[0]+w,Q[1]);g.lineTo(Q[0]+w,L[1]-S1*4);g.closePath();g.clip()}
// a sunk tray is drawn apart first, so the shade falls on it, its coins and its obstacle alike and on nothing round it
let shadeC=null;
// ---- COINS IN THE AIR (Dec 30 2026, Matt picked them from sketches/juice.html): moved coins go over in one piece, dealt ones land tray after tray and the
// last one rattles flat, a merge into the run's highest number slams down so the other piles jump, and a finished level sends a wave round the room.
// No particles: only coins and piles move, and each movement ends exactly as the pile lies. None of it may take longer than play waits for.
// waves: a blow at tray i, t = when, a = how hard. leaps: one pile jumps. thumps: something lands on a pile, it gives a little. flips: the top n coins of a tray turn a somersault. fresh: coins fresh from a slam
// A MOVE: the stack goes over in one piece (Dec 31 2026, Matt; the flips were too much for something you do all the time), drawn like a pile, without lines between
// the coins. It climbs at once and comes down late, high enough to clear every pile on its way, so it never goes through one. carry = its path, foot = the height of its lowest coin
const CARRYMS=210,seenTop=i=>zOf(i)+sag(i)+Math.max(0,VW.slots[i].length-airOf(i))*T*hk,foot=(w,u)=>w.a+(w.b-w.a)*(w.b>w.a?1-(1-u)**3:u**3)+Math.sin(Math.PI*u)*w.arc;
function carry(f,t,n,A,a){const B=pos(t),top=i=>zOf(i)+sag(i)+(VW.slots[i].length-(i===t?n:0))*T*hk,w={f,t,a,b:top(t),arc:.4},way=cells().filter(i=>i!==f&&VW.open[i]).map(i=>[...pos(i),top(i)]);
  const clear=()=>{for(let u=.04;u<.97;u+=.04){const e=ease3(u),x=A[0]+(B[0]-A[0])*e,y=A[1]+(B[1]-A[1])*e,z=foot(w,u)+.02;if(way.some(p=>Math.hypot(p[0]-x,p[1]-y)<R*1.9&&p[2]>z))return false}return true};
  while(w.arc<2&&!clear())w.arc+=.1;return w}
// where it comes in the drawing order: in front of every pile it's above, also one nearer to you (by its place on the floor alone it went behind the pile it was
// landing on), but behind a nearer one that is taller
function inFront(w,u,x,y){const low=depth(x,y);let D=low;const z=foot(w,u)+.06,X=x*r[0]+y*r[1];
  for(const [q,i] of cells().map(i=>[depth(...pos(i)),i]).filter(c=>c[0]>D).sort((p,q)=>p[0]-q[0])){const [a,b]=pos(i);if(Math.abs(a*r[0]+b*r[1]-X)>R*1.95)continue;
    const h=VW.hz[i],top=i===w.t||i===w.f?seenTop(i):!VW.open[i]?zOf(i)+.6:h?.t==='mirror'?9:Math.max(seenTop(i),h&&!FLAT[h.t]?zOf(i)+.5:0);if((q-low)*KY-(top-z)*KZ>R*2.1*KY)continue; // too far below it on the screen to touch
    if(top>z)break;D=q}return D}
let waves=[],leaps=[],thumps=[],flips={},fresh={};
const SLAMMS=400,HOTMS=420,TOP3=3,rigid=i=>VW.ice[i]>0||!!tar?.[i]?.p||['sticky','low','decay'].includes(VW.hz[i]?.t); // rigid: what's stuck, frozen or carries something on its coins doesn't jump
const HOTK=['#fffdf0','#ffeab0','#ffc46a','#ffffff'];
const dressed1=raw=>!!DRESS[a.K(raw)]&&!a.hidden(raw), flipsAt=(i,now)=>!apart&&flips[i]&&now>=flips[i].t&&now<flips[i].t+flips[i].ms?flips[i]:null;
const airOf=i=>{const now=performance.now();return fly.filter(f=>f.b===i&&!(f.rest&&now>=f.t+f.ms)).length}; // coins still on their way; one that rattles is down
// how high coin j of pile i has been thrown. The higher coins fly a little higher, so the pile opens and claps shut
function hop(i,j,now){if(apart||!waves.length&&!leaps.length||rigid(i))return 0;let z=0;const [x,y]=pos(i),toss=(t,h)=>{if(t<=0||h<.004)return;h*=1+j*.07;const D=215*Math.sqrt(h/.16);if(t<D){const u=t/D;z+=4*u*(1-u)*h}else{const u=(t-D)/(D*.5);if(u<1)z+=4*u*(1-u)*h*.2}};
  for(const w of waves){if(w.i===i)continue;const [p,q]=pos(w.i),D=Math.hypot(x-p,y-q);toss(now-w.t-D*52,w.a/(1+D*.45))}
  for(const w of leaps)if(w.i===i)toss(now-w.t,w.a);return z}
function give(i,now){if(apart||!thumps.length||rigid(i))return 1;let q=1;for(const w of thumps)if(w.i===i&&now>w.t){const t=now-w.t;q-=w.a*Math.exp(-t/75)*Math.cos(t/30)}return Math.max(.6,q)}
// a slam: the pile crouches, springs open, hangs, and comes down as m coins. How far coin j is above the foot of the pile, e ms in
function slamZ(sl,e,j){const c=u=>Math.max(0,Math.min(1,u)),crouch=ease3(c(e/90)),o=1-(1-c((e-90)/200))**3,f=c((e-315)/(SLAMMS-315))**2.6,up=.24*o*Math.min(1,.4+j/10)+j*T*(1-.24*crouch*(1-o)+.35*o);return up+(Math.min(j,sl.m-1)*T-up)*f}
const dip1=q=>cv.animate?.([{transform:'none'},{transform:`translateY(${5*q}px)`,easing:'ease-out'},{transform:`translateY(${-1.6*q}px)`},{transform:'none'}],{duration:230}); // the room takes a blow: one short dip
// n coins on top of each other, really turned in space by th round the lying axis (ux, uy), so you see their edges and backs. zc = the height of their middle
function tumble(v,x,y,zc,ux,uy,th,n=1,q=1){
  const rot=(p,w)=>{const c=Math.cos(w),s=Math.sin(w),o=(ux*p[0]+uy*p[1])*(1-c);return [p[0]*c+uy*p[2]*s+ux*o,p[1]*c-ux*p[2]*s+uy*o,p[2]*c+(ux*p[1]-uy*p[0])*s]},dot=(p,b)=>p[0]*b[0]+p[1]*b[1]+p[2]*b[2],eye=[d[0]*KZ,d[1]*KZ,KY];
  const N=rot([0,0,1],th),up=dot(N,eye)>=0,m=R*q,K=gemOf(v),k=up?1:-1,w=up?th:th-Math.PI,E=Math.PI/4,out=OCT.map(t=>[Math.cos(t+E/2),Math.sin(t+E/2),0]),list=[...Array(n).keys()];if(!up)list.reverse();
  for(const j of list){const o=(j-(n-1)/2)*T,at=p=>P(x+N[0]*o+p[0],y+N[1]*o+p[1],zc+N[2]*o+p[2]),pt=(t,e,h)=>at(rot([Math.cos(t)*m*e,Math.sin(t)*m*e,h*T/2],th));
    OCT.forEach((t,c)=>{const f=rot(out[c],th);if(dot(f,eye)>.01)poly([pt(t,1,-1),pt(t+E,1,-1),pt(t+E,1,1),pt(t,1,1)],mix(K[2],K[1],Math.max(0,Math.min(1,(f[0]*r[0]+f[1]*r[1]+.8)/1.3+f[2]*.25))),1.2)});
    if(j!==list.at(-1))continue;
    poly(OCT.map(t=>pt(t,1,k)),K[0],1.4);
    OCT.forEach((t,c)=>{const f=rot(out[c],w),l=(f[0]*(r[0]-d[0])+f[1]*(r[1]-d[1]))*.5;poly([pt(t,.97,k),pt(t+E,.97,k),pt(t+E,.72,k),pt(t,.72,k)],l>0?mix(K[0],K[3],Math.min(1,l*1.1)):mix(K[0],K[1],Math.min(1,-l*1.5)),0)});
    poly(OCT.map(t=>pt(t,.72,k)),K[0],.7);
    const C0=at(rot([0,0,k*T/2],th)),O=P(0,0,0),X=P(...rot([r[0],r[1],0],w)),Y=P(...rot([d[0],d[1],0],w)); // the number lies on the coin; flat it's just as coin() writes it
    g.save();g.transform((X[0]-O[0])/S1,(X[1]-O[1])/S1,(Y[0]-O[0])/(S1*KY),(Y[1]-O[1])/(S1*KY),...C0);big(v.t??v,0,R*S1*.03,m*S1*(v>9?.7:.82),.84);g.restore()}}
// a coin on its way to a tray: moved ones stay as they are, dealt ones come down a little tilted (spinning ones were a mess) and the last rattles flat. Coins with a dress of their own stay level
function airborne(f,now,u,e,x,y,z,q){const flat=!temple||!u||dressed1(f.c)||!f.tilt;
  if(f.tilt&&u<1&&u>.4){g.globalAlpha=.18*u*u;shape(()=>{OCT.forEach(t=>g.lineTo(...P(x+Math.cos(t)*R*.98,y+Math.sin(t)*R*.98,f.q[2]+.01)));g.closePath()},'#10061a',0);g.globalAlpha=1}
  if(flat)return coinOf(f.c,x,y,z,q,...f.in||[]);const v=face(f.c);
  const t=now-f.t-f.ms;if(t<0)return tumble(v,x,y,z+T/2,Math.cos(f.tilt),Math.sin(f.tilt),-(1-u)*.5,1,q);
  const th=.36*Math.exp(-t/95)*Math.max(0,1-t/f.rest),w=f.tilt+t*t/2100+t/60;tumble(v,x,y,z+T/2+R*Math.sin(th)*.8,Math.cos(w),Math.sin(w),th)}
const settle=i=>{const now=performance.now();fly=fly.filter(f=>!(f.b===i&&f.rest&&now>=f.t+f.ms));delete flips[i]}; // that pile is needed: stop fooling around
const lively=now=>{waves=waves.filter(w=>now<w.t+800);leaps=leaps.filter(w=>now<w.t+600);thumps=thumps.filter(w=>now<w.t+400);for(const i in flips)if(now>=flips[i].t+flips[i].ms)delete flips[i];for(const i in fresh)if(now>fresh[i]+HOTMS)delete fresh[i];return waves.length||leaps.length||thumps.length||Object.keys(flips).length||Object.keys(fresh).length};
// ---- THE ROT CLIMBS (Dec 30 2026, Matt's pick from sketches/decay.html): on a Decay tray the colour goes out of the coins from the bottom up, a third of the pile with
// every move. The third move takes the top one too and the pile caves in. It lies there dark for a beat, then bursts out of the rot
// a number lower: it jumps, the rot blows off in a ring, the new numbers come in big and a −1 stands over it (Matt: it must be obvious that the numbers have dropped). It lies over the coins, so special ones rot as well, and under the numbers.
// rots[i] = how far up the pile it is (0–1), on its way to ROTTO[moves counted]; caves[i] = when the pile caved in
let rots={},caves={};
const ROTTO=[0,.36,.72,1],ROTMS=130,DARKMS=170,CAVEMS=1000,RIDMS=130; // ROTMS: the last stretch, once the moved coins are down; DARKMS: how long it lies there dark; CAVEMS: the burst and its −1; RIDMS: the dark is gone
const rotTo=i=>VW.hz[i]?.t==='decay'&&VW.slots[i]?.length?ROTTO[VW.hz[i].d||0]??1:0;
const rotK=()=>SG===16?['#4a5a1c','#323e10','#1f2909','#e4ff6a','#121805']:['#43324f','#2f2140','#1b1029','#d5c2ec','#0d0716']; // top, lit side, dark side, its edge and tufts, its deepest. The Mushroom Cellar has its own
function rotting(dt,now){let more=false;for(const i in caves)if(now>caves[i]+CAVEMS)delete caves[i];else more=true;
  for(const i of ALL){if(!VW.slots[i])continue;const w=rotTo(i),v=rots[i]??=w;if(v===w)continue;if(still.matches){rots[i]=w;continue}more=true;if(w>v&&fly.some(f=>now<f.t+f.ms))continue; // the coins land first
    const s=dt/(w===1?ROTMS/.28:w>v?680:420);rots[i]=w>v?Math.min(w,v+s):Math.max(w,v-s)}return more}
const cave=(i,now)=>{if(apart||VW.hz[i]?.t!=='decay')return 1;if(caves[i]){const t=now-caves[i];return 1+(t<70?-.5+.75*t/70:.25*Math.exp(-(t-70)/110)*Math.cos((t-70)/48))}return rotTo(i)===1?1-.5*ease3(Math.max(0,((rots[i]||0)-ROTTO[2])/(1-ROTTO[2]))):1};
// x, y = the pile's middle, z(j) = the foot of coin j, n = coins that are down, top = the top one's number shows
const caveT=(i,now)=>!apart&&caves[i]&&VW.hz[i]?.t==='decay'?now-caves[i]:-1;
const caveUp=(i,now)=>{const t=caveT(i,now);if(t<0||t>=430)return 0;const u=t/300;return u<1?4*u*(1-u)*.42:4*(t-300)/130*(1-(t-300)/130)*.06}; // the jump, and a small one after it
const popQ=(i,now)=>{const t=caveT(i,now);if(t<0||t>=560)return 1;return t<200?2.05-.15*Math.cos(t/32)*Math.exp(-t/60):t<440?2.05-1.15*ease3((t-200)/240):.9+.1*ease3((t-440)/120)}; // the new numbers: far too big, then their own size
// the rot blown off: a ragged ring that runs out over the floor
function blown(i,x,y,z,now){const t=caveT(i,now),u=t/480;if(t<0||u>=1)return;const K=rotK(),e=1-(1-u)**3,m0=R*(.7+1.15*e),w=R*.62*(1-u)**1.3,l=[],k=[];for(let s=0;s<32;s++){const a1=s*Math.PI/16,v=s%2?.1*rnd(s*5+i):-.03;l.push(P(x+Math.cos(a1)*(m0+v),y+Math.sin(a1)*(m0+v),z+.02));k.unshift(P(x+Math.cos(a1)*(m0-w),y+Math.sin(a1)*(m0-w),z+.02))}
  const A0=g.globalAlpha,line=q=>{q.forEach((p,s)=>s?g.lineTo(...p):g.moveTo(...p));g.closePath()};g.globalAlpha=A0*Math.min(1,(1-u)*2);shape(()=>{line(l);line(k)},K[1],0);shape(()=>line(l),0,S1*.045*(1-u*.6),K[3]);g.globalAlpha=A0}
// −1 over the pile, in front of everything
function minus(now){if(apart)return;for(const i in caves){const t=caveT(+i,now);if(t<40||VW.door!=null||!VW.slots[i]?.length)continue;const u=Math.min(1,(t-40)/200),q=1+2.7*(u-1)**3+1.7*(u-1)**2,[X,Y]=P(...pos(+i),topZ(+i)+sag(+i)+.95+.15*Math.min(1,t/CAVEMS)+caveUp(+i,now)*.5);
  g.globalAlpha=Math.min(1,(CAVEMS-t)/220);const s=R*S1*1.2*q;g.save();g.font=`700 ${s}px Skranji,"DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=s*.24;for(const k of [0,1])for(const [w,o] of [['−',-.27],['1',.23]]){g.fillStyle=rotK()[3];k?g.fillText(w,X+o*s,Y):g.strokeText(w,X+o*s,Y)}g.restore();g.globalAlpha=1}}
function rot(i,x,y,z,n,now,c){const gone=!apart&&caves[i]&&now-caves[i]<RIDMS?caves[i]:0,last=!apart&&VW.hz[i].d===2&&!gone&&!still.matches,a=gone?1-Math.min(1,(now-gone)/RIDMS):1; // one move left: its edge can't keep still
  const L=gone?n:Math.min(n,n*(apart?rotTo(i):rots[i]||0)+(last?.12*Math.sin(now/115)*Math.max(0,Math.sin(now/520)):0));if(L<.05||a<=0)return;
  const K=rotK(),full1=L>n-.02,F=OCT.filter(t=>seen1(t+Math.PI/8)>.01),at=(t,h)=>rimAt(x,y,t,1,h),A0=g.globalAlpha;
  g.globalAlpha=A0*a*.86;let end=0;for(let j=0;j<Math.min(n,Math.ceil(L));j++){const z0=z(j),h=j<n-1?Math.min(T*hk,Math.max(0,z(j+1)-z0)):T*hk,z1=z0+h*Math.min(1,L-j);end=z1;
    for(const t of F){const u=t+Math.PI/8;poly([at(t,z0),at(t+Math.PI/4,z0),at(t+Math.PI/4,z1),at(t,z1)],mix(K[2],K[1],Math.max(0,Math.min(1,(Math.cos(u)*r[0]+Math.sin(u)*r[1]+.8)/1.3))),0)}}
  if(full1){const zt=z(n-1)+T*hk,v=face(c[n-1]);cap(x,y,zt,R,[K[0],K[1],K[2],K[0]]);g.globalAlpha=A0;if(v.t!==''){const [X,Y]=P(x,y,zt);big(v.t??v,X,Y+R*S1*.03,R*S1*(v>9?.7:.82),.84)}}
  else{const N=26,up=[],dn=[],zt=z(n-1)+T*hk;for(let s=0;s<=N;s++){const t=ang-Math.PI/2+s*Math.PI/N,m=Math.round(t*26/Math.PI);up.push(at(t,Math.min(zt,end+(s%2?.03+.13*rnd(m*3+i):-.01)*hk)));dn.unshift(at(t,end-.035*hk))} // its edge: teeth of rot, eating upwards
    g.globalAlpha=A0*a;poly(up.concat(dn),K[1],0);shape(()=>up.forEach(p=>g.lineTo(...p)),0,S1*.028,K[3])}
  g.globalAlpha=A0*a;for(let s=0;s<34;s++){const t=s*Math.PI/17+.2*rnd(s),f=seen1(t);if(f<.25||f>.936)continue;const h=(.08+.84*rnd(s*7+i))*L,j=Math.min(n-1,Math.floor(h)),[X,Y]=at(t,Math.min(end,z(j)+(h-j)*T*hk)),w=S1*(.018+.03*rnd(s+3))*hk;shape(()=>g.ellipse(X,Y,w,w*.8,0,0,7),K[3],0)} // pale tufts, never where the number is
  g.globalAlpha=A0}
function pile(i,now){ac=working(i,now);try{pile0(i,now)}finally{ac=null}}
function pile0(i,now){const u=ease3(sink[i]);if(u<.01)return pile1(i,now);if(!stepOf(i)&&dip(i)>.01)BL.shade(...pos(i),dip(i),edgeSides(...pos(i)));
  const m=g.getTransform().a,[X,Y]=P(...pos(i),0),x0=Math.floor((X-S1*1.5)*m),y0=Math.floor((Y-(Math.max(1.6,topZ(i)+.7)*KZ+.6)*S1)*m),w=Math.ceil(S1*3*m),h=Math.ceil((Y+S1*1.3)*m)-y0,c=shadeC||=document.createElement('canvas'),to=g;
  if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}
  g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(m,0,0,m,-x0,-y0);g.lineJoin=g.lineCap='round';
  try{pile1(i,now);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(14,6,24,${SHADE*u*(1-.7*grows(i))})`;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}finally{g=to}
  g.drawImage(c,0,0,w,h,x0/m,y0/m,w/m,h/m)}
// the turning pile, drawn apart: it comes out over the trays beside it, so it goes on after them. It starts and ends just as the pile lies
const rollU=(i,now)=>{const q=roll[i];return q&&VW.slots[i]?.length>q.n&&now<q.t+ROLLMS?Math.max(.0001,(now-q.t)/ROLLMS):0};
function rolls(i,now){const u=rollU(i,now);if(!u)return;const {n,len}=roll[i],c=VW.slots[i],show=c.length-fly.filter(f=>f.b===i).length,[x,y]=pos(i),z0=zOf(i)+sag(i),TT=T*hk,at=(a,b)=>ease3(Math.max(0,Math.min(1,(u-a)/(b-a)))),o=(at(0,.32)-at(.7,1))*(R*2+.05),e=at(.28,.74);
  const part=(a,b,X,Y,zz)=>{for(let j=a;j<b;j++)coinOf(c[j],X,Y,zz(j),1,j<b-1,j>a&&same(c[j-1],c[j]),j<b-1&&same(c[j+1],c[j]))};
  const out=()=>part(0,Math.min(n,show),x+d[0]*o,y+d[1]*o,j=>z0+(j+(len-n)*(1-e))*TT), rest=()=>part(n,show,x,y,j=>z0+(j-n*(1-e))*TT);
  if(u>.7){out();rest()}else{rest();out()}}
function pile1(i,now){
  const s=VW,c=s.slots[i],oz=ooze[i],h=oz!=null?null:s.hz[i],[X,Y]=pos(i);let x=X,y=Y,sq=1,q=1,hp=0;
  if(shake[i]){const t=(now-shake[i])/320;if(t>=1)delete shake[i];else if(t>0){const w=Math.sin(t*18)*.05*(1-t);x+=r[0]*w;y+=r[1]*w}}
  const sl=squash[i]?.slam&&now>=squash[i].slam.t?squash[i].slam:null;
  if(squash[i]&&!squash[i].slam){const t=(now-squash[i].t)/squash[i].ms;if(t>0){const u=Math.min(1,t);sq=1-.8*u*u}}
  if(pop[i]){const t=(now-pop[i])/420;if(t<1)q=1+.22*Math.exp(-4*t)*Math.cos(t*12);else delete pop[i]}
  if(s.nudge===i&&!still.matches){const t=(now/1000)%3.2;if(t<.8)hp=Math.abs(Math.sin(t/.8*Math.PI*2))*.12}
  const fp=flipsAt(i,now),show=c.length-fly.filter(f=>f.b===i).length-(fp?fp.n:0),up=lifts[i]>0?Math.min(ups[i]||0,c.length):0,dz=PANS[h?.t]?0:step(i),down=Math.min(0,dz)-dip(i)*DIP,n=show;
  g.save();const st=stepOf(i);if(st)riser(i,X,Y,st);su=spk(h)?gt[i]??(h.n?1:0):0;if(!baseOf(i)){if(s.ench[i]&&st)skirt(s.ench[i],i,st);else if(spk(h)&&su>.02){g.globalAlpha=su;skirt('spikes',i,st);g.globalAlpha=1}}edge(i);
  const brim=lit?lit[i]||0:s.caps?.[i]&&n>=s.caps[i]?1:0;
  if(down<-.004){const wide=s.ench[i]||spk(h)||FLAT[h?.t]||s.rb[i]>0||brim;if(!baseOf(i))pit(i,X,Y,wide?ES:.48,-down);const m=wide?ES+.02:.48,co=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(X+a*m,Y+b*m,0)),hull=co.slice().sort((a,b)=>a[0]-b[0]),L=hull[0],Rr=hull[3],mid=[hull[1],hull[2]].sort((a,b)=>b[1]-a[1])[0];
    g.beginPath();g.moveTo(L[0]-S1*.2,L[1]-S1*4);g.lineTo(L[0]-S1*.2,L[1]);g.lineTo(...L);g.lineTo(...mid);g.lineTo(...Rr);g.lineTo(Rr[0]+S1*.2,Rr[1]);g.lineTo(Rr[0]+S1*.2,L[1]-S1*4);g.closePath();g.clip()}
  const foot=ebAt(i)+hbOf(h),tiled=s.ench[i]||spk(h);
  if(s.rb[i]>0)RAIN.forEach((c,k)=>floorPlane(x,y,down,f=>{const m=.565-k*.03;f.rect(-m,-m,m*2,m*2,0,S1*.036,c)}));
  if(h?.t==='low')A.sign(h,x,y,foot,zIn(i,n)+n*T*hk);
  if(brim&&!tiled)full(x,y,down+.01,.505,brim);
  if(baseOf(i)){movable(baseOf(i),x,y,down,rise(i)-st);g.translate(0,-(rise(i)-st)*S1*KZ)}
  gu=h?.t==='gate'?gt[i]??null:null;pu=PANS[h?.t]&&ft[i]!=null?Math.max(.03,ft[i]-ebAt(i)):null;hush=hs[i]??(loud(h)?0:1);const zs=A.stand(s.ench[i],h,x,y,down,n);gu=pu=null;hush=0;const inn=press(i)*DIP;if(tar?.[i]?.p&&h?.t!=='sticky'&&oz==null)BL.top(x,y,down,Math.min(1,tar[i].a));if(brim&&tiled)full(x,y,down+EB+.01,ES-.02,brim); // a special tray fills its tile: the light runs round its top
  if(worn()){if(h&&!spk(h)&&h.t!=='lode'&&!h.trap&&h.t!=='plinth'){const m=hbOf(h)?.46:ES-.02;BR.trim(SG,x,y,m,m,foot+down,.06,i+9)}}const z0=(oz!=null?pool(x,y,zs,oz):zs)+Math.max(0,dz)-inn,parts=A.around(i,h,x,y,foot+down,0),mine=depth(x,y);
  if(s.tt[i]>0)for(let k=0;k<s.tt[i];k++){const w=(k-(s.tt[i]-1)/2)*.15,[a1,b1]=P(x+d[0]*.68+r[0]*w,y+d[1]*.68+r[1]*w,0);g.beginPath();g.arc(a1,b1,S1*.042,0,7);g.fillStyle='#ffe27a';g.fill();ink(1.2)}
  if(inn>.004)well(x,y,zs,inn);g.save();parts.filter(p=>!p[3]&&depth(p[0],p[1])<mine-.01).forEach(p=>p[2]());if(inn>.004)wellCut(x,y,zs);
  let slide=0;if(feed[i]){const t=Math.max(0,(now-feed[i].t)/(feed[i].ms||320));if(t<1)slide=feed[i].k*T*hk*(1-t)**2;else delete feed[i]}
  const raw=j=>c[j], rolling=!!rollU(i,now);
  const gv=give(i,now)*cave(i,now),cu=caveUp(i,now),loft=!!(sl||cu||hop(i,0,now)>0),z=j=>sl?z0+slamZ(sl,Math.min(SLAMMS,now-sl.t),j):z0+hop(i,j,now)+cu*(1+j*.07)+j*T*hk*sq*gv-slide+(j>=c.length-up?lifts[i]*.32:0)+hp*(j>=c.length-(s.nudge===i?a.run(c):0)?1:0);
  const cut=j=>j===c.length-up-1; // coins above this one are lifted off it
  if(h?.t==='decay')blown(i,x,y,foot+down,now);
  if(brim&&show)behind(x,y,z0,z(show-1)+T*hk*sq,brim,q);
  if(!rolling)for(let j=0;j<show;j++)if(!slide||z(j)>z0-T*hk*.6)coinOf(raw(j),x,y,Math.max(z(j),slide?z0:-9),q,j<show-1&&hk===1&&!cut(j)&&sq===1&&!hp&&!loft,j>0&&same(raw(j-1),raw(j))&&!cut(j-1),j<show-1&&same(raw(j+1),raw(j))&&!cut(j));
  if(h?.t==='decay'&&show&&!rolling)rot(i,x,y,z,show,now,c);
  const tr=tar?tar[i]:stuck(h)&&n?{l:n,c:1,a:9}:null;if(tr&&n&&tr.l>.05){const u=ease3(Math.min(1,tr.a)),up1=Math.min(tr.l,n-up); // letting go: it closes back to the edge, then slides down the pile
    slime(x,y,z0-slide,z0-slide+up1*u*T*hk*sq,i,runs[i]??1,(up1>=n?tr.c:0)*Math.max(0,Math.min(1,(tr.a-1)/.3)),Math.min(1,tr.a*3),q)} // every coin lies on top of the tar, so a pile's height is its number of coins
  if(sq===1&&!sl&&!slide&&!rolling&&hk>.85)for(let p=0;p<show;){let b=p+1;while(b<show&&same(raw(b),raw(p))&&(b<c.length-up)===(p<c.length-up))b++;if(b<show){const pq=popQ(i,now);if(pq!==1){const [X,Y0]=P(x,y,z(p)+(b-p)*T/2),Y=Y0+R*S1*KY*.94;g.save();g.translate(X,Y);g.scale(pq,pq);g.translate(-X,-Y)}A.tag(face(raw(p)),b-p,x,y,z(p));if(pq!==1)g.restore()}p=b} // the top block has its number on top
  if(sq===1&&!rolling&&hk>.85)for(let j=0;j<show;j++)if(j===show-1||!same(raw(j+1),raw(j)))extras(c[j],x,y,z(j));
  {const pq=popQ(i,now);if(pq!==1&&show&&!rolling){const [X,Y]=P(x,y,z(show-1)+T*hk),v=face(raw(show-1));if(v.t!=='')big(v.t??v,X,Y+R*S1*.03,R*S1*(v>9?.7:.82)*pq,.84)}}
  if(fresh[i]&&!apart&&show){const u=now-fresh[i],m=Math.min(show,2);g.globalAlpha=Math.exp(-u/105)*Math.max(0,1-u/HOTMS);for(let j=show-m;j<show;j++){gem(x,y,z(j),z(j)+T,R*q,HOTK,true)}cap(x,y,z(show-1)+T,R*q,HOTK);g.globalAlpha=1;const [A1,B1]=P(x,y,z(show-1)+T),v=face(raw(show-1));if(!dressed1(raw(show-1)))big(v.t??v,A1,B1+R*S1*.03,R*S1*q*(v>9?.7:.82),.84)}
  const fr=s.fire[i];if(fr&&n>fr[0]&&sq===1)fires(x,y,z(fr[0]),z(Math.min(n,fr[1])-1)+T*hk);
  g.restore();parts.filter(p=>p[3]||depth(p[0],p[1])>=mine-.01).sort((a,b)=>(a[3]||0)-(b[3]||0)).forEach(p=>p[2]());
  if(h?.next)bolts(i,h,x,y,down+ebAt(i),now);
  if(s.ice[i]>0)A.iceBlock(x,y,down,Math.max(.8,zIn(i,n)+n*T*hk+.1)+down,s.ice[i]);
  g.restore();
  if(focus===i)floorPlane(x,y,st,f=>f.rect(-.53,-.53,1.06,1.06,0,3,temple?'#fff':INK));
  const ky=s.keys[keyAt(i)];if(ky){const [A1,B1]=P(x+d[0]*.7,y+d[1]*.7,st);g.globalAlpha=.6;g.fillStyle=temple?'#fdeecb':INK;g.font='700 11px "DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ky,A1,B1);g.globalAlpha=1}}
// Obstacles that break one at a time (the campaign): the next to go is held down by one bolt for each merge it still needs, and every merge
// makes one fly off. They sit in the two sides turned to you, out in front of the pile. Half on each side; bolt n goes last if n is low, and the low ones are where
// a pile in front hides them least. boltT[i] = when they came up, loose = the ones flying off
let boltT={},loose=[];
const BOLT=[.085,-.085,.255,-.255], BOLT2=[.28,-.28,.43,-.43]; // along the side; the second where there's a sign or an arrow in the middle
function boltAt(h,n,k){const x=n>>1,w=h.t==='wall'?k%2:h.t==='lane'?1-k%2:-1, wide=h.trap||h.t==='plinth'; // w: 1 = a fence stands on this side, 0 = coins go in and out here
  return {s:(wide?BOLT2:BOLT)[x],m:w===1?ES:FLAT[h.t]?ES-.06:spk(h)?ES-.035:.46,z:w===1?.065:h.trap?TB/2:FLAT[h.t]||spk(h)?.02:HB/2}}
const boltP=(x,y,z,h,n,k,o=0)=>{const b=boltAt(h,n,k),[a1,b1]=SIDES[k];return P(x+a1*(b.m+o)-b1*b.s,y+b1*(b.m+o)+a1*b.s,z+b.z)};
const oneBolt=(X,Y,q)=>{shape(()=>g.arc(X,Y,q*1.45,0,7),'#1a0c14',0);shape(()=>g.arc(X,Y,q,0,7),'#ffb02e',1);shape(()=>{g.moveTo(X-q*.5,Y+q*.35);g.lineTo(X+q*.5,Y-q*.35)},0,Math.max(1,q*.34),'#5a2a08')};
function bolts(i,h,x,y,z,now){const t=boltT[i]?(now-boltT[i])/260:1;if(t>=1)delete boltT[i];const q=S1*.052*(t<1?Math.max(0,1+2.7*(t-1)**3+1.7*(t-1)**2):1);
  for(const k of [0,1,2,3]){const f=SIDES[k][0]*d[0]+SIDES[k][1]*d[1];if(f<.08)continue;g.save();g.globalAlpha=Math.min(1,(f-.08)*3);for(let n=k%2;n<Math.min(8,h.next);n+=2)oneBolt(...boltP(x,y,z,h,n,k),q);g.restore()}}
function looseBolts(now){loose=loose.filter(b=>now-b.t<620);for(const b of loose){const u=(now-b.t)/620;if(u<0)continue;for(const k of [0,1,2,3])if(k%2===b.n%2&&SIDES[k][0]*d[0]+SIDES[k][1]*d[1]>.08){const [X,Y]=boltP(...pos(b.i),rise(b.i),b.h,b.n,k,.3*u);g.save();g.globalAlpha=Math.min(1,(1-u)*2.5);oneBolt(X,Y-S1*(1.5*u-1.7*u*u),S1*.052*(1+.5*u));g.restore()}}}
// custom levels: a tray that's locked or has a part in a lock. c = the colour its partners share, lock = closed, t = the coins or the number it's about
const SMALL=(X,Y,q)=>{shape(()=>{g.moveTo(X-q*.62,Y+q*.6);g.lineTo(X-q*.62,Y-q*.05);g.arc(X,Y-q*.05,q*.62,Math.PI,0);g.lineTo(X+q*.62,Y+q*.6);g.closePath()},INK,0);shape(()=>g.arc(X+q*.28,Y+q*.12,q*.13,0,7),'#ffcf4b',0)}; // a little door
function badge(i,m){const [x,y]=pos(i),st=stepOf(i);
  const [X,Y]=P(x-r[0]*GAP*.354+d[0]*.24,y-r[1]*GAP*.354+d[1]*.24,st+.06),q=S1*.17,L=m.lock!=null?q*1.1:0;g.font=`800 ${q*1.35}px "DM Sans",system-ui,sans-serif`;
  const tw=m.t?g.measureText(m.t).width:0,w=Math.max(q*2,L+tw+q*.9);shape(()=>g.roundRect(X-w/2,Y-q,w,q*2,q),m.on?m.c||'#fff':'#fffaf2',1.6,0);
  if(L){const a=X-w/2+(tw?q*.85:w/2),k=q*.42;shape(()=>{g.moveTo(a-k*.7,Y);g.lineTo(a-k*.7,Y-k*(m.lock?.6:.95));g.arc(a,Y-k*(m.lock?.6:.95),k*.7,Math.PI,0);if(m.lock)g.lineTo(a+k*.7,Y)},0,1.7);shape(()=>g.roundRect(a-k,Y-k*.1,k*2,k*1.6,k*.3),INK,0)}
  if(m.door)SMALL(X,Y,q);
  if(tw){g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(m.t,X+(L?q*.42:0),Y+q*.08)}}
// ---- what the puzzles need: steps, the plate, the scales, the door the key goes to, and arrows between trays
const hex=v=>v[0]==='#'?v:'#'+v.match(/\d+/g).map(n=>(+n).toString(16).padStart(2,'0')).join('');
const three=c=>[mix(c,'#ffffff',.3),c,mix(c,'#1c0d24',.35)].map(hex);
const floorOf=()=>temple?SG===1?HALL[0]:ST.F[0]:C[ROOMS[G.tierOf()[0]%ROOMS.length][0]];
function riser(i,x,y,z){const F=floorOf(),e=GAP/2;slab(x,y,e,e,0,z,F,(f,w,h)=>f.line(0,h*.72,w,h*.72,.8),f=>{f.rect(-.5,-.5,1,1,0,.8);if(!VW.slots[i].length)f.dot(0,0,.42,mix(F[1],F[2],.35),1)});g.translate(0,-z*S1*KZ)}
function movable(b,x,y,z,h){const K=three(b.c);
  if(b.k==='plate'){floorPlane(x,y,z,f=>f.rect(-.5,-.5,1,1,'#1a0f18',1.2));slab(x,y,.46,.46,z,z+Math.max(.03,h),K,null,f=>{f.rect(-.38,-.38,.76,.76,0,1.2);f.dot(0,0,.34,K[1],0)});return}
  slab(x,y,.13,.13,z,z+Math.max(.03,h-.07),K);const O=[...Array(12).keys()].map(k=>[.48*Math.cos(k*Math.PI/6+.26),.48*Math.sin(k*Math.PI/6+.26)]);solid(x,y,O,z+Math.max(0,h-.08),z+h,()=>K);poly(O.map(([a,b1])=>P(x+a,y+b1,z+h)),K[0]);floorPlane(x,y,z+h,f=>f.dot(0,0,.4,0,1))}
// the two pans of one pair of scales hang on one beam
function beams(){for(const [p,q,c] of VW.pairs||[]){const A0=pos(p),B0=pos(q),K=three(c),dx=(B0[0]-A0[0])/2,dy=(B0[1]-A0[1])/2;slab((A0[0]+B0[0])/2,(A0[1]+B0[1])/2,Math.abs(dx)+.06,Math.abs(dy)+.06,0,.035,K)}}
// VW.exit = {i, open, c}: a door in the wall behind tray i, on the edge of the room it lies at
function exitDoor(){const e=VW.exit;if(!e)return;const [x,y]=pos(e.i),c=e.i%STR,w0=(e.i/STR|0),k=w0===0?3:w0===NY-1?1:c===0?2:0;if(!doorBack(k))return;
  const [h,w]=half(k),s=SIDES[k],t=[-s[1],s[0]],m=w+x*t[0]+y*t[1],K=three(e.c),z0=stepOf(e.i),arc=(q,z)=>()=>{g.moveTo(m-q,z0);g.lineTo(m-q,z);g.arc(m,z,q,Math.PI,0,true);g.lineTo(m+q,z0);g.closePath()};
  ofWall(k,f=>{f.path(arc(.5,1.14),K[1],1.8);const [X,Y]=WP(m,z0+.8);
    if(e.open){const G2=g.createRadialGradient(X,Y,0,X,Y,S1);G2.addColorStop(0,'#fffbe8');G2.addColorStop(.45,'#ffd977');G2.addColorStop(1,'#d98a2e');f.path(arc(.39,1.14),G2,1.4);if(temple)wg(m,z0+.8,1.2,'255,214,120',.4)}
    else{f.path(arc(.39,1.14),mix(K[2],'#1c0d24',.35),1.4);for(const q of [-.13,.13])f.line(m+q,z0,m+q,z0+1.46-Math.abs(q)*.3,1);f.dot(m,z0+1.02,.075,'#ffcf4b',1.2);f.path(()=>{g.moveTo(m-.035,z0+1.02);g.lineTo(m-.06,z0+.84);g.lineTo(m+.06,z0+.84);g.lineTo(m+.035,z0+1.02);g.closePath()},'#ffcf4b',1);f.dot(m,z0+1.02,.035,INK,0)}})}
// VW.gly = the glyph on each wall (index.html, Wall glyphs), VW.glyHot = the limits holding a full pile back right now. A sign cut into the wall itself, where
// other rooms have their decoration (Matt, Dec 29 2026: no boards, and more like an old script than icons). Every sign is one line, as wide as a chisel:
// a line with a loose end helps, a line that closes on itself holds you back, a dot is a coin. Asleep it's only a groove; awake there's light in it
let glyT={}; // per wall: when its bonus was last used
const GLYH=.6, GLYMID=1.6, GLYL=.185; // half a sign, how high its middle is (over the piles), how wide its line is (in the sign's own box, -1 to 1)
const glyTop=(k,j,z)=>VW.gly?.[k]?Math.max(z,[0,2.02,2.32,2.32,2.02,0][j]):z; // a wall with a sign steps up in the middle, so the sign stands clear of the piles
const glyShow=k=>VW.gly?.[k]&&!(VW.door!=null&&doorWalls().includes(k)), glyFace=k=>Math.max(0,Math.min(1,(-(SIDES[k][0]*d[0]+SIDES[k][1]*d[1])-.01)/.12)), glyOn=k=>glyShow(k)&&VW.door==null&&VW.pick===null;
const LIMITS={even:1,odd:1,heavy:1,fog:1,low:1}, glyDeal={match:1}; // glyDeal: works at a deal, the other bonuses at a merge
const GLYART={ // L a line, C a line closed on itself, D a dot; x runs left to right on screen, y up
  gold:(L,C,D)=>{L([.9,-.9],[-.9,-.9],[-.9,.9],[.9,.9],[.9,-.5],[-.5,-.5],[-.5,.5],[.5,.5],[.5,0],[0,0]);D(0,0,.18)}, // coins, wound up in the middle
  more:(L,C,D)=>{L([-.9,-.9],[-.9,-.42],[-.52,-.42],[-.52,.08],[.52,.08],[.52,-.42],[.9,-.42],[.9,-.9]);D(0,-.45,.2);D(0,.58,.25)}, // a pile, and one more on top
  crack:(L,C,D)=>{L([-.9,.9],[.12,.9],[.12,.45],[-.45,.45],[-.45,0],[.45,0],[.45,-.45],[-.12,-.45],[-.12,-.9],[.9,-.9]);D(.66,.55,.18);D(-.66,-.55,.18)}, // lightning between two pieces
  quake:(L,C,D)=>{L([-.92,0],[-.56,0],[-.56,.5],[-.2,.5],[-.2,-.9],[.18,-.9],[.18,.9],[.56,.9],[.56,0],[.92,0]);D(-.56,-.5,.18);D(.62,-.55,.18)}, // the ground shaking, coins thrown off
  spot:(L,C,D)=>{L([-.8,-.6],[-.8,.06],[.8,.06],[.8,-.6]);L([0,-.6],[0,.46],[.4,.46],[.4,.92],[-.4,.92],[-.4,.46],[-.24,.46]);for(const x of [-.8,0,.8])D(x,-.72,.2)}, // one eye, three trays
  bat:(L,C,D,n)=>{L([-.93,-.9],[-.93,.9],[-.31,.9],[-.31,-.9],[.31,-.9],[.31,.9],[.93,.9],[.93,-.9]);for(const j of [0,1,2])D((j-1)*.62,0,j<n?.17:.06)}, // three rooms, filled one by one
  match:(L,C,D)=>{L([-.46,.2],[-.46,-.72],[-.92,-.72],[-.92,.9],[0,.9],[0,-.9],[.92,-.9],[.92,.72],[.46,.72],[.46,-.2]);D(-.46,.26,.18);D(.46,-.26,.18)}, // two the same on one line
  even:(L,C)=>C([-.92,-.9],[-.92,.9],[-.3,.9],[-.3,-.3],[.3,-.3],[.3,.9],[.92,.9],[.92,-.9]), // two posts
  odd:(L,C)=>C([-.92,-.9],[-.92,.9],[-.54,.9],[-.54,-.3],[-.19,-.3],[-.19,.9],[.19,.9],[.19,-.3],[.54,-.3],[.54,.9],[.92,.9],[.92,-.9]), // three posts
  heavy:(L,C,D)=>{C([-.92,.9],[.92,.9],[.92,.22],[.58,.22],[.58,-.34],[.24,-.34],[.24,-.92],[-.24,-.92],[-.24,-.34],[-.58,-.34],[-.58,.22],[-.92,.22]);D(0,.52,.18);D(0,-.02,.18)}, // two more, pressing down
  fog:(L,C)=>{C([-.95,.28],[-.58,.28],[-.58,.68],[.58,.68],[.58,.28],[.95,.28],[.95,-.28],[.58,-.28],[.58,-.68],[-.58,-.68],[-.58,-.28],[-.95,-.28]);L([-.52,0],[.52,0])}, // an eye that's shut
  low:(L,C,D)=>{C([-.92,-.92],[-.92,-.12],[0,-.12],[0,.52],[.92,.52],[.92,-.92]);D(-.46,-.52,.15);D(.46,-.5,.15);D(.46,0,.15)}}; // one and two: the two lowest numbers
const glyKept={}, glyPath=(e,n)=>glyKept[e+n]??=(()=>{const l=new Path2D,o=new Path2D,L=(...p)=>p.forEach((q,i)=>i?l.lineTo(...q):l.moveTo(...q));GLYART[e]?.(L,(...p)=>{L(...p);l.closePath()},(x,y,q)=>{o.moveTo(x+q,y);o.arc(x,y,q,0,7)},n);return {l,o}})();
const glyWk={}, glyIn={}, glyStone=()=>!temple?C.stone:ST?.F?.[1]||HALL[1]; // per wall: how far awake it's drawn (0–1); glyIn = {e, u}: the sign that's there and how far it has come in, so a new chapter's melts in
const glyBox=k=>{const n=SIDES[k],[far]=half(k),t=[-n[1],n[0]],q=t[0]*r[0]+t[1]*r[1]>0?1:-1,at=(u,v)=>P(n[0]*far+t[0]*q*u*GLYH,n[1]*far+t[1]*q*u*GLYH,GLYMID+v*GLYH),o=at(0,0),a1=at(1,0),b=at(0,1);return [a1[0]-o[0],a1[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]]}; // the sign's box on screen, as a transform
function glyphs(now){if(!VW.gly)return;for(const k of [0,1,2,3]){const al=glyphFade(k),e=glyIn[k]?.e??VW.gly[k];if(!al||!e||k===WSKIP)continue;
  const wk=glyWk[k]??=VW.glyUp?.[k]===false?0:1,lim=LIMITS[e],full3=e==='bat'&&VW.glyN>=3&&wk===1||VW.glyPick===k,hot=lim&&VW.glyHot?.[k],u=still.matches?.6:.5+.5*Math.sin(now/170),n=SIDES[k],t=[-n[1],n[0]],[far,m]=half(k),used=glyT[k]&&now-glyT[k]<600?1-(now-glyT[k])/600:0;
  g.save();g.globalAlpha=al;
  if(e==='spot'&&wk&&glyOn(k)){g.save();g.globalAlpha=al*wk;const at=(q,o)=>P(n[0]*(far-o)+t[0]*q*m,n[1]*(far-o)+t[1]*q*m,.01);poly([at(-.98,.03),at(.98,.03),at(.98,GAP-.03),at(-.98,GAP-.03)],`rgba(255,226,122,${.4+.25*used})`,0);g.strokeStyle='#ffe27a';g.lineWidth=2.5*LWS();g.stroke();g.restore()} // the trays it lights
  if(e==='crack'&&wk&&glyOn(k)&&VW.ruin){g.save();g.globalAlpha=al*wk;for(const i of VW.ruin){const [x,y]=pos(i);poly([[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]].map(([a,b])=>P(x+a,y+b,.01+rise(i))),`rgba(255,226,122,${.25+.25*used})`,0);g.strokeStyle='#ffe27a';g.lineWidth=2.5*LWS();g.stroke()}g.restore()} // the trays it clears
  const S0=glyStone(),pale=temple&&SG===7,{l,o}=glyPath(e,e==='bat'?Math.min(3,VW.glyN||0):0),a0=g.globalAlpha,go1=(c,w,y=0,al1=1)=>{g.save();g.translate(0,y);g.globalAlpha=a0*al1;g.strokeStyle=g.fillStyle=c;g.lineWidth=GLYL+w;g.stroke(l);if(w>0){g.lineWidth=w;g.stroke(o)}g.fill(o);g.restore()};
  g.transform(...glyBox(k));g.lineJoin='miter';g.lineCap='butt';
  if(walls&&!(temple&&(SG===4||SG===5))){go1(mix(S0[0],'#ffffff',.3),.03,-.05,.8);go1(INK,boss()?.15:.05);go1(mix(S0[2],INK,.45),-.05,-.012)} // a groove: light on its lower edge, dark inside
  else{go1(INK,.09);go1(walls?mix(S0[0],'#ffffff',.12):S0[1],0)} // no wall, or a black one: the line itself is the room's stone
  if(wk){const c=hot?'#ff4a3d':lim?(pale?'#7a3fe0':'#cdb8ff'):pale?'#ffc21f':'#ffd257',s=hot?.6+.8*u:full3?VW.glyArm||VW.glyPick===k?1.6:.7+.7*u:.6+used;
    for(const w of [.5,.4,.3,.2,.1])go1(c,w,0,Math.min(.25,.075*s)*wk);go1(c,-.03,0,wk);if(used||full3||hot)go1('#ffffff',-.1,0,wk*Math.max(.8*used,full3||hot?.45*u:0))}
  g.restore()}}
// a merge or a deal has used the bonuses you see: they light up
function glyphUsed(kind,add,now){if(!VW.gly)return;const l=Object.keys(add).map(Number);if(!l.length)return;
  VW.gly.forEach((e,k)=>{if(!e||VW.glyUp?.[k]===false||LIMITS[e]||(kind==='in')!==!!glyDeal[e])return;const [far]=half(k);if(e!=='spot'||l.some(i=>squash[i]&&SIDES[k][0]*pos(i)[0]+SIDES[k][1]*pos(i)[1]>far-GAP))glyT[k]=now})}
const glyphFade=k=>glyShow(k)?glyFace(k)*(glyIn[k]?.u??1):0;
// the sign at a place on the canvas; a pile in front of it comes first
const onPile=(px,py)=>cells().some(i=>{const n=VW.slots[i]?.length;if(!n&&!(VW.ice[i]>0))return false;const [X,Y]=P(...pos(i),0),q=(px-X)/(R*S1),c=Math.abs(q)<=1?R*S1*KY*Math.sqrt(1-q*q):-1;return c>=0&&py<=Y+c&&py>=Y-(topZ(i)+sag(i)+lifts[i]*.32)*S1*KZ-c});
const glyphAt=(px,py)=>{aim();if(onPile(px,py))return -1;return [0,1,2,3].find(k=>{if(!glyOn(k)||glyphFade(k)<.5)return false;const [a1,b,c,e,X,Y]=glyBox(k),D=a1*e-b*c,x=px-X,y=py-Y;return Math.abs(x*e-y*c)<=Math.abs(D)*1.1&&Math.abs(y*a1-x*b)<=Math.abs(D)*1.1})??-1};
// VW.aims = {f, t, n, c, up}: coins would go from f to t (n = how many); up: over the pile between them. VW.nos = trays whose coins have nowhere to go
function arrows(){for(const {f,t,n,c,up} of VW.aims||[]){const p=pos(f),q=pos(t),j=(f+t)/2,z=up?topZ(j)+.3:.1,[X,Y]=P((p[0]+q[0])/2,(p[1]+q[1])/2,z),A0=P(...p,0),B0=P(...q,0),w=Math.atan2(B0[1]-A0[1],B0[0]-A0[0]),k=S1*.17;
    shape(()=>g.arc(X,Y,k,0,7),c,1.6);g.save();g.translate(X,Y);g.rotate(w);g.strokeStyle=INK;g.lineWidth=k*.24;g.beginPath();g.moveTo(-k*.52,0);g.lineTo(k*.5,0);g.moveTo(k*.05,-k*.42);g.lineTo(k*.5,0);g.lineTo(k*.05,k*.42);g.stroke();g.restore();
    if(n>1){shape(()=>g.arc(X+k,Y-k,k*.68,0,7),INK,0);g.fillStyle='#fffaf2';g.font=`800 ${k*.95}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,X+k,Y-k*.93)}}
  for(const i of VW.nos||[]){const [x,y]=pos(i),[X,Y]=P(x+r[0]*GAP*.354+d[0]*.24,y+r[1]*GAP*.354+d[1]*.24,.06),k=S1*.15;shape(()=>g.arc(X,Y,k,0,7),'#e4ddd2',1.4);const m=k*.42;g.beginPath();g.moveTo(X-m,Y-m);g.lineTo(X+m,Y+m);g.moveTo(X+m,Y-m);g.lineTo(X-m,Y+m);g.strokeStyle=INK;g.lineWidth=k*.26;g.stroke()}}
// the builder: a place without a tray
function hole(i){const [x,y]=pos(i),c=temple?'#fff3d6':INK;g.globalAlpha=.55;g.setLineDash([4,6]);floorPlane(x,y,0,f=>f.path(()=>g.rect(-.4,-.4,.8,.8),0,.01,c));const o=[-.4,.4,.4,-.4].map((a,k)=>P(x+a,y+[-.4,-.4,.4,.4][k],0));g.beginPath();o.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath();g.strokeStyle=c;g.lineWidth=2;g.stroke();g.setLineDash([]);
  const [X,Y]=P(x,y,0),q=S1*.12;g.lineWidth=3;g.beginPath();g.moveTo(X-q,Y);g.lineTo(X+q,Y);g.moveTo(X,Y-q);g.lineTo(X,Y+q);g.stroke();g.globalAlpha=1}
// while an item plays (items.js), the board it shows stands in for the real one
function draw(now){const real=VW;CAVE.begin(now);VW=CAVE.view(IT?.view(real)||real);try{drawAll(now)}finally{VW=real}}
function askMark(now){if(!asked)return;const s=(now-asked.t)/1000,u=Math.min(1,Math.max(0,s)/.12,(3.2-s)/.4);if(u<0||VW.door!=null){asked=null;return}BL.mark(...pos(asked.i),u,rise(asked.i));go()}
function drawAll(now){
  const dpr=Math.min(3,devicePixelRatio||1);g.setTransform(dpr,0,0,dpr,0,0);g.lineJoin=g.lineCap='round';if(!still.matches)tm=now/1000;aim();setRoom(VW.set,VW.paper,VW.base);TC.honey.splice(0,4,...GOO().slice(0,4));A.back();SCN.begin(now);if(!nextDoor(now)){CAVE.sky(now);if(CAVE.down())CAVE.room(now);else A.room();if(!walls&&temple&&SCN.on())keep('stumps',1e9,[ang,BD,NX,NY,SCN.key()].join(';'),SCN.stumps)}duoClock(now);dressedSides(now);askMark(now);exitDoor();if(!WK&&!(CAVE.down()&&walls))glyphs(now);beams();doorway();if(bees()){swarm(now);if(!(CAVE.down()&&walls))hive()}else{if(!WK)hum=[];ooze={};runs={}}CAVE.back(now);const items=[];
  if(VW.door==null)for(const i of cells())items.push([depth(...pos(i)),()=>VW.gone?.[i]?VW.edit&&hole(i):WK&&!VW.open[i]?0:VW.open[i]?pile(i,now):VW.pick!==null?choose(i,now):(edge(i),A.lock(i,now))]);
  if(VW.door==null)for(const i in roll)items.push([depth(...pos(+i))+GAP*Q0+.01,()=>rolls(+i,now)]);
  fenceRun(items);boulder(items,now);CAVE.items(items,now);
  for(const f of fly){const t=(now-f.t)/f.ms;if(t<0&&f.wait)continue;const u=Math.max(0,Math.min(1,t)),e=f.drop?u*u:u*u*(3-2*u),m=k=>f.p[k]+(f.q[k]-f.p[k])*e,x=m(0),y=m(1);
    if(f.w){items.push([inFront(f.w,u,x,y)+.01+f.k*.001,()=>airborne(f,now,u,e,x,y,foot(f.w,u)+f.k*T*hk+e*(zOf(f.b)+sag(f.b)-(f.z??=zOf(f.b)+sag(f.b))),1)]);continue}
    items.push([Math.max(depth(x,y),t<.5?depth(f.p[0],f.p[1]):-9)+.01+f.k*.001,()=>{if(f.b>=0)f.z??=zOf(f.b);const z=m(2)+(f.b>=0?e*(zOf(f.b)+sag(f.b)-f.z):0)+(f.drop?0:Math.sin(Math.PI*u)*.9); // the tray may be filling with honey under it
      airborne(f,now,u,e,x,y,z,f.out?1-u*u:f.drop?.5+.5*Math.min(1,u*3.5):1);}])}
  for(const i in flips){const f=flipsAt(+i,now);if(!f)continue;const [x,y]=pos(+i),u=(now-f.t)/f.ms,z=zOf(+i)+sag(+i)+(VW.slots[i].length-f.n)*T;items.push([depth(x,y)+.03,()=>tumble(f.v,x,y,z+f.n*T/2+4*u*(1-u)*1.05,r[0],r[1],-2*Math.PI*(u+.06*Math.sin(2*Math.PI*u)),f.n)])} // dealt coins grow out of the air instead of being there at once
  prizes(items,now);IT?.extra(items,now);items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());if(bees()&&buzz(now))go();if(WK&&hum.length&&!bees())fadeBees(now);looseBolts(now);minus(now);if(VW.marks)for(const i of cells())if(VW.marks[i])badge(i,VW.marks[i]);arrows();CAVE.front(now);if(VW.edit)for(const [i,c] of [[VW.edit.pick,'#ffe27a'],[VW.edit.drop,'#5fe08f']])if(i>=0)floorPlane(...pos(i),0,f=>f.rect(-.54,-.54,1.08,1.08,0,4,c));A.front(now);
  if(creep){creeping(now);go()}
  bits=bits.filter(b=>now-b.t<650);for(const b of bits){const u=(now-b.t)/650;if(u<0)continue;const [X,Y]=P(...pos(b.i),b.z);g.globalAlpha=1-u*u;for(let k=0;k<11;k++){const w=k*.571+b.i,m=S1*(.3+.75*Math.sqrt(u)),q=S1*(.05+.02*(k%3));g.save();g.translate(X+Math.cos(w)*m,Y+Math.sin(w)*m*.6-S1*1.1*u*(1-u)+S1*.35*u*u);g.rotate(w+u*4);g.beginPath();g.rect(-q,-q*.7,q*2,q*1.4);g.fillStyle=b.c[k%b.c.length];g.fill();ink(1);g.restore()}g.globalAlpha=1}}
function tick(now){
  raf=0;if(cv.offsetParent===null||!VW.slots.length){last=0;return}
  if(!W||!H){last=0;size();return} // just back on screen, not measured yet: size() measures and draws; if there's still no room, the ResizeObserver calls it later
  const dt=Math.max(0,Math.min(50,now-(last||now)));last=now;let more=false;const ease=(a,b,k,e)=>{const v=a+(b-a)*(still.matches?1:1-Math.exp(-dt/k));return Math.abs(v-b)<e?b:v};
  if(turnTo!==null){ang=ease(ang,turnTo,75,.002);if(ang===turnTo)turnTo=null;else more=true}
  for(const i of ALL){const w=VW.held===i?1:0;if(w)ups[i]=VW.up;if(lifts[i]!==w){lifts[i]=ease(lifts[i],w,45,.02);if(lifts[i]!==w)more=true}} // each pile by itself: one goes down while the next comes up
  for(const i of ALL){const w=VW.down[i]?1:0;if(sink[i]!==w){const v=still.matches?1:dt/(grows(i)>.5?BRISTLEMS:SINKMS);sink[i]=w?Math.min(1,sink[i]+v):Math.max(0,sink[i]-v);more=true}}
  {const real=VW;VW=IT?.view(real)||real;for(const i of ALL){if(!VW.slots[i])continue;const w=footOf(i);if(ooze[i]!=null||swapping(i))ft[i]=w;else if((ft[i]??=w)!==w){ft[i]=ease(ft[i],w,65,.004);if(ft[i]!==w)more=true}}if(tars(dt,ease))more=true;VW=real} // an obstacle comes up out of the floor, and coins come down when it goes
  for(const i of ALL){if(!VW.slots[i])continue;const w=loud(VW.hz[i])?0:1;if((hs[i]??=w)!==w){hs[i]=ease(hs[i],w,80,.02);if(hs[i]!==w)more=true}}
  for(const i of ALL){const h=VW.hz[i];if(!turns(h)){delete gt[i];continue}const w=gtTo(h);if((gt[i]??=w)!==w){gt[i]=ease(gt[i],w,130,.01);if(gt[i]!==w)more=true}}
  for(const i of ALL){if(!VW.slots[i])continue;const w=VW.open[i]&&VW.caps?.[i]&&landed(i)>=VW.caps[i]?1:0;if((lit[i]||0)!==w){lit[i]=ease(lit[i]||0,w,90,.02);if(lit[i]!==w)more=true}}
  for(const i of ALL){const on=VW.run===i,f=reach[i];if(!on&&!f)continue;const v=still.matches?1:dt/RUNMS;if(on)reach[i]={a:VW.hz[i]?.t==='wall',u:Math.min(1,(f?.u||0)+v)};else if((f.u-=v*1.3)<=0){delete reach[i];more=true}if(reach[i]&&(!on||reach[i].u<1))more=true}
  if(VW.base2)VW.base2.forEach((b,i)=>{if(!b)return;rz[i]=ease(rz[i]??b.h,b.h,90,.004);if(rz[i]!==b.h)more=true});else rz.length=0;
  if(fly.length){fly=fly.filter(f=>now<f.t+f.ms+(f.rest||0));more=true}
  if(VW.gly)for(const k of [0,1,2,3]){const w=VW.glyUp?.[k]===false?0:1;glyWk[k]??=w;if(glyWk[k]!==w){if(w&&!glyWk[k])glyT[k]=now;glyWk[k]=still.matches?w:ease(glyWk[k],w,150,.02);if(glyWk[k]!==w)more=true}
    const e=VW.gly[k],q=glyIn[k]??={e,u:1};if(q.e!==e){q.u=still.matches||!q.e?0:ease(q.u,0,90,.03);if(!q.u)q.e=e;more=true}else if(q.u<1){q.u=still.matches?1:ease(q.u,1,150,.02);if(q.u<1)more=true}}
  if(lively(now))more=true;if(rotting(dt,now))more=true;
  for(const i in works)if(now>works[i].t+works[i].ms)delete works[i];
  for(const i in roll)if(now>roll[i].t+ROLLMS)delete roll[i];
  draw(now);
  if(more||IT?.busy()||[pop,shake,feed,squash].some(o=>Object.keys(o).length)||burst.length||bits.length||loose.length||Object.keys(boltT).length||Object.keys(works).length||Object.keys(roll).length||VW.gly&&Object.values(glyT).some(t=>now-t<600)||(VW.glyHot||VW.glyPick>=0||VW.glyN>=3&&VW.gly)&&!still.matches)go();
  else{last=0;if(!still.matches&&!nap&&a.wake()&&(temple||VW.pick!==null||VW.nudge>=0||VW.door!=null||VW.boss==='bees'||VW.hz.some(h=>h?.t==='gate'&&h.n)||VW.fire.some(Boolean)))nap=setTimeout(()=>{nap=0;go()},33)}} // flames and eyes keep moving in the temple
const clear=()=>a.clear&&(g.canvas===cv||g.canvas.id==='thero'||VW.clear);
const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
function size(){const dr=VW.low?DUOROOM:0,top=walls?HIGH:1.85; // without walls: just room for a full pile at the back
  W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;const dpr=Math.min(3,devicePixelRatio||1),px=Math.round(W*dpr),py=Math.round(H*dpr);if(cv.width!==px||cv.height!==py){cv.width=px;cv.height=py}
  const w=(NX+NY)*GAP/Math.SQRT2,low0=w*KY+top*KZ;S1=Math.min((W-12)/w,(H-14)/(low0+(VW.low?FULL+.02+dr:.72)*KZ),130);BD=Math.min(FULL,((H-14)/S1-low0)/KZ-dr);const all=low0+(BD+dr)*KZ;ox=W/2;oy=(H-all*S1)/2+(top*KZ+w*KY/2)*S1;if(!raf)tick(performance.now());else go()}
function turn(k){if(VW.two||VW.prizes)return;const q=Math.PI/2;turnTo=(Math.round((turnTo??ang)/q-.5)+k+.5)*q;tellView();go()}
const tellView=()=>a.seen?.(((Math.round((turnTo??ang)/(Math.PI/2)-.5)%4)+4)%4); // which way you look, 0–3: you see walls v+2 and v+3
// what's under your finger: the frontmost pile there, else the nearest spot. Also which coin, counted from the bottom
function pick(px,py){
  aim();const order=cells().slice().sort((a,b)=>depth(...pos(b))-depth(...pos(a)));let nearest=-1,best=S1*.55;
  for(const i of order){const [X,Y]=P(...pos(i),0),n=VW.slots[i].length,wide=VW.ice[i]>0,t=(wide?Math.max(.8,topZ(i)+.1):topZ(i)+sag(i)+lifts[i]*.32)*S1*KZ,a=(wide?.6:R)*S1,b=a*KY,u=(px-X)/a;
    if((wide||n)&&Math.abs(u)<=1){const c=b*Math.sqrt(1-u*u);if(py<=Y+c&&py>=Y-t-c){const j=Math.floor(((Y+c-py)/(S1*KZ)-zOf(i))/(T*hk));return [i,Math.max(0,Math.min(n-1,j))]}}
    const q=Math.hypot(px-X,(py-Y+(n?0:zOf(i)*S1*KZ/2))/KY);if(q<best){best=q;nearest=i}}
  return [nearest,nearest<0?0:VW.slots[nearest].length-1]}
// The whole room shakes for a moment, by strength 0–1. It only moves the picture, so it never holds up play. A merge does it by itself (shock):
// when it makes the highest number on the board, or when several piles merge at once
function quake(s=.5){if(still.matches||!(s>0)||!cv.animate)return;s=Math.min(1,s);const m=1.5+4.5*s,n=5,at=k=>`translate(${(Math.sin(k*2.4+1)*m*.7*(1-k/n)).toFixed(1)}px,${((k%2?-1:1)*m*(1-k/n)).toFixed(1)}px)`;
  cv.animate([{transform:'none'},...[...Array(n).keys()].map(k=>({transform:at(k)})),{transform:'none'}],{duration:180+160*s})}
function shock(old,v,add,keep){const l=ALL.filter(i=>squash[i]&&add[i]&&!keep.includes(i));if(!l.length)return;a.merged?.();const num=c=>a.key(c)||a.hidden(c)?0:a.V(c),most=(s,f)=>Math.max(0,...s.flatMap((c,i)=>f(i)?c.map(num):[]));
  const made=Math.max(...l.map(i=>num(v.slots[i].at(-1)))),high=most(old.slots,i=>old.open[i]);const s1=l.filter(i=>squash[i].slam),now=performance.now();for(const i of s1){fresh[i]=now;waves.push({i,t:now,a:.24})}
  quake((l.length-1)*.35+(s1.length?.85:made>high?.5:made===high&&made>2?.25:0))}
// a tap on the side of the board asks what that tray does
let asked=null;
const sideAt=(px,py)=>{aim();return VW.door!=null?-1:cells().slice().sort((a,b)=>depth(...pos(b))-depth(...pos(a))).find(i=>BL.hit(...pos(i),px,py,rise(i)))??-1};
let pt=null;
cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,a:turnTo??ang,on:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pt||VW.two||VW.prizes)return;const dx=e.clientX-pt.x;if(!pt.on&&Math.abs(dx)>10)pt.on=true;if(pt.on){turnTo=null;ang=pt.a-dx/(S1*Math.min(4,(NX+NY)/2))*1.25;go()}});
const up=e=>{if(!pt)return;const p=pt;pt=null;if(!p.on){if(e.type==='pointerup'&&VW.prizes){const b=cv.getBoundingClientRect(),j=prizeUnder(e.clientX-b.left,e.clientY-b.top);if(j>=0)a.prize(j);return}if(e.type==='pointerup'&&VW.door!=null){const b=cv.getBoundingClientRect(),l=doorWalls().map((_,j)=>[doorAt(j),j]).filter(q=>q[0]).map(([q,j])=>[Math.hypot((e.clientX-b.left-q[0])/.8,e.clientY-b.top-q[1]),j]).sort((x,y)=>x[0]-y[0]);if(!l.length)faceDoor();else if(l[0][0]<S1*1.1)a.door(l[0][1])}
    else if(e.type==='pointerup'){const b=cv.getBoundingClientRect();const X=e.clientX-b.left,Y=e.clientY-b.top,i=sideAt(X,Y),w=glyphAt(X,Y);if(w>=0&&a.glyph(w))return;if(i>=0&&a.ask(i)){asked={i,t:performance.now()};go()}else a.tap(pick(X,Y)[0])}return}
  const q=Math.PI/2,b=p.a/q-.5,m=ang/q-.5-b;turnTo=(Math.round(b)+(Math.abs(m)>.18?Math.sign(m)*Math.max(1,Math.round(Math.abs(m))):0)+.5)*q;tellView();go()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
new ResizeObserver(size).observe(cv);
document.fonts?.load('700 20px Skranji').then(go).catch(()=>{});
// draw something else with the same code: fn gets a clean set-up, then everything goes back
function aside(ctx,fn){const ap=apart,sc=SCN.hold([null,1]);apart=true;tone(null);const re=reach,ro=roll;reach=[];roll={};const oz=[ooze,runs,tar,lit];const h0=hs.splice(0),g0=gt.splice(0);ooze={};runs={};tar=lit=null;const bd=BD;BD=.62;const old=[g,W,H,S1,ox,oy,ang,hk,VW,fly,sink,walls,tm,lifts,ft,pop,shake,squash,feed,bits,burst,CAP],gr=[NX,NY,STR];g=ctx;hk=1;fly=[];bits=[];burst=[];sink=Array(64).fill(0);pop={};shake={};squash={};feed={};lifts=Array(64).fill(0);ft=[];g.lineJoin=g.lineCap='round';
  try{fn()}finally{apart=ap;SCN.hold(sc);reach=re;roll=ro;hs.splice(0,99,...h0);gt.splice(0,99,...g0);BD=bd;[ooze,runs,tar,lit]=oz;[g,W,H,S1,ox,oy,ang,hk,VW,fly,sink,walls,tm,lifts,ft,pop,shake,squash,feed,bits,burst,CAP]=old;grid(...gr);aim()}}
// the picture melts into the page at the top and bottom; a merge bursts into light
// a boss's room takes over (or lets go) from the far corner outwards: outside the growing circle you still see the old picture
let creep=null;
const CREEP=1300;
function creeping(now){if(!creep)return;const u=(now-creep.t)/CREEP;if(u>=1||creep.c.width!==cv.width||creep.c.height!==cv.height){creep=null;return}
  const [X,Y]=[ox,oy-S1*2.2],R1=Math.max(0,u*u*(3-2*u)*Math.hypot(W,H)),edge=()=>{for(let k=0;k<=48;k++){const w=k*Math.PI/24,m=R1*(1+(k%2?.05:0)+.05*rnd(k%48));g.lineTo(X+m*Math.cos(w),Y+m*Math.sin(w))}g.closePath()};
  g.save();g.beginPath();g.rect(0,0,W,H);edge();g.clip('evenodd');g.clearRect(0,0,W,H);g.drawImage(creep.c,0,0,W,H);g.restore();if(!creep.out)for(const [w,c] of [[14,`rgba(${creep.line},.28)`],[4,`rgba(${creep.line},.85)`]])shape(edge,0,w,c)}
// at its own edges the picture fades away, so a glow isn't cut off: see-through where the page's background is behind it, else to the page's colour
function edges(){const see=clear(),c=see?'#000000':BG,m=see?16:26,q=see?14:40,side=(x0,y0,x1,y1,x,y,w,h)=>{const G2=g.createLinearGradient(x0,y0,x1,y1);G2.addColorStop(0,c);G2.addColorStop(1,c+'00');g.fillStyle=G2;g.fillRect(x,y,w,h)};
  g.save();if(see)g.globalCompositeOperation='destination-out';side(0,0,0,m,0,0,W,m);side(0,H,0,H-m,0,H-m,W,m);if(W<innerWidth-20){side(0,0,q,0,0,0,q,H);side(W,0,W-q,0,W-q,0,q,H)}g.restore()}
function bursts(now){burst=burst.filter(b=>now-b.t<700);for(const b of burst){const u=(now-b.t)/700;if(u<0)continue;const [X,Y]=P(...pos(b.i),b.z);glow(X,Y,S1*1.5,'255,225,140',.95*(1-u));g.globalAlpha=1-u;shape(()=>g.ellipse(X,Y,S1*(.35+.75*u),S1*(.35+.75*u)*.57,0,0,7),0,4,'#ffe98a');for(let k=0;k<10;k++){const a=k*.628+b.i,m=S1*(.25+1.05*Math.sqrt(u));star(X+Math.cos(a)*m,Y+Math.sin(a)*m*.7-S1*.4*u*(1-u)*2,S1*.13*(1-u*.6),k%2?gemOf(b.v)[0]:'#fff6c9')}g.globalAlpha=1}}
// ==== THE WAY DOWN (Dec 26 2026): in the temple look the campaign goes through six rooms, drawn over the same floor, piles and trays.
// SG = the room being drawn (VW.set, from the page's ROOMAT): 0 Ruins, 1 Temple (the original, drawn by TEMPLE itself), 2 Deep, 3 Machine, 4 Core, 5 Other Side.
// Each has its own stone, sky, underside, closed spots and three wall pieces: idol, door, painting. The sketch: sketches/descent.html.
let HUNG=1, SG=1, ST=null, WP=null, BG='#120a20'; // ST: the room's colours (SETS); BG: the page's colour, which the room melts into; WP: the wall being drawn, for light on it
// ln: a line without the ink outline; wg: light at a point of the wall being drawn
const ln=(f,p,w,c)=>{f.path(p,0,0);g.strokeStyle=f.stone?f.stone(c):c;g.lineWidth=w*LWS();g.stroke()}, LWS=()=>Math.max(.55,Math.min(1.25,S1/85));
const wg=(x,y,R2,c,al=1)=>{if(!WP)return;const [X,Y]=WP(x,y);glow(X,Y,R2*S1,c,al)};
const T0=()=>still.matches?0:tm, pulse=(q=1,s=0)=>.5+.5*Math.sin(tm*q+s);
const arch=(m,w,h,o=0)=>()=>{g.moveTo(m-w,o);g.lineTo(m-w,h);g.arc(m,h,w,Math.PI,0,true);g.lineTo(m+w,o);g.closePath()};
const pathOf=l=>()=>l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)), shut=l=>()=>{pathOf(l)();g.closePath()};
// a crystal standing on (x,y) in a plane, leaning by e
const shard=(f,x,y,w,h,e,c)=>{f.path(shut([[x-w,y],[x-w*.8+e*.7,y+h*.72],[x+e,y+h],[x+w*.8+e*.7,y+h*.66],[x+w,y]]),c[1],1.2);f.path(shut([[x-w,y],[x-w*.8+e*.7,y+h*.72],[x+e,y+h],[x-w*.05+e*.6,y+h*.6],[x-w*.1,y]]),c[0],0)};
const cog=(f,x,y,q,n,a0,c,hole)=>{f.path(()=>{for(let i=0;i<n*4;i++){const w=a0+i/(n*4)*Math.PI*2,m=i%4<2?q:q*.8;g.lineTo(x+m*Math.cos(w),y+m*Math.sin(w))}g.closePath()},c[1],1.3);f.dot(x,y,q*.58,c[0],1);f.dot(x,y,q*.2,hole||INK,0);for(let i=0;i<4;i++){const w=a0+i*Math.PI/2;f.dot(x+q*.38*Math.cos(w),y+q*.38*Math.sin(w),q*.08,hole||INK,0)}};
const CY=[['#b9fff6','#39c9cf'],['#e3c4ff','#8f56e0']];

const OLD=i=>{const q=MURAL[i];return (f,m)=>q(f,m*2)}; // the temple's own pieces, as they are in the game
// ---- the idol: the same face all the way down
const FACE=m=>[[m-.62,.42],[m-.7,1.3],[m-.45,1.82],[m+.45,1.82],[m+.7,1.3],[m+.62,.42]], BROW=m=>[[m-.6,1.42],[m-.08,1.28],[m+.08,1.28],[m+.6,1.42],[m+.5,1.6],[m-.5,1.6]];
function face0(f,m,c){f.path(shut(FACE(m)),c.s,2);f.path(shut(BROW(m)),c.b,1.4);
  for(const e of [-.32,.32]){f.dot(m+e,1.16,.14,c.k,1.4);if(c.e)f.dot(m+e,1.16,c.q||.06,c.e,0);f.dot(m+e*2.35,.95,.09,c.g,1.4);f.dot(m+e*2.35,.95,.04,c.k,0)}
  f.path(()=>{g.moveTo(m-.1,1.2);g.lineTo(m-.16,.86);g.lineTo(m+.16,.86);g.lineTo(m+.1,1.2)},c.b,1.4);f.rect(m-.42,.5,.84,.26,c.k,1.4);for(let i=0;i<5;i++)if(i!==c.gap)f.rect(m-.38+i*.157,i%2?.5:.6,.13,.16,c.t,1);f.dot(m,1.7,.07,c.j,1.2)}
const IDOL=[
 (f,m)=>{face0(f,m,{s:'#a58a6d',b:'#c2a684',k:'#3a2a2a',g:'#b9843a',t:'#dccaa6',j:'#7c6a58',gap:3});
   f.path(pathOf([[m+.45,1.82],[m+.28,1.6],[m+.38,1.42],[m+.2,1.3]]),0,2);f.path(pathOf([[m-.65,.8],[m-.48,.72],[m-.42,.55]]),0,1.6);
   for(const [x,y,w] of [[-.62,1.3,.3],[-.5,1.82,.42],[.2,.42,.38]])f.path(()=>{g.moveTo(m+x,y);for(let i=0;i<=5;i++)g.lineTo(m+x+w*i/5,y-(i%2?.05:.14));g.lineTo(m+x+w,y);g.closePath()},'#6f9a3f',1)},
 OLD(0),
 (f,m)=>{for(const [x,h,e,w] of [[-.4,.5,-.16,.09],[-.2,.62,-.05,.1],[.12,.5,.08,.09],[.36,.4,.18,.08]])shard(f,m+x,1.72,w,h*.72,e,CY[x>0?1:0]);
   wg(m,1.16,.9,'60,230,230',.35);face0(f,m,{s:'#3f7480',b:'#66a3a8',k:'#0c2430',g:'#8f56e0',t:'#d6fff8',j:'#b9fff6',e:'#7dfff0',q:.06+.03*pulse(2)});
   shard(f,m-.6,.36,.13,.62,-.1,CY[1]);shard(f,m-.42,.36,.09,.36,.04,CY[0]);shard(f,m+.56,.36,.12,.52,.12,CY[0]);for(const e of [-.32,.32])wg(m+e,1.16,.34,'90,255,240',.7)},
 (f,m)=>{face0(f,m,{s:'#8b8292',b:'#a9a0b0',k:'#1b2230',g:'#d99a35',t:'#e4dccb',j:'#ffb43a',e:'#ffb43a',q:.05});
   // the right half of the stone has come off
   g.save();f.path(()=>g.rect(m+.04,.3,.9,1.7),0,0);g.clip();f.path(shut(FACE(m)),'#31404f',2);cog(f,m+.42,1.52,.24,9,T0()*.5,['#e8b45a','#b97a2c']);cog(f,m+.2,.92,.2,8,-T0()*.6,['#d9d2c4','#8f8a86']);cog(f,m+.52,.7,.21,8,T0()*.55,['#e8b45a','#b97a2c']);
   f.dot(m+.34,1.16,.21,'#c98a33',1.6);f.dot(m+.34,1.16,.15,'#14202c',1.2);f.dot(m+.34+.03*Math.sin(tm*.9),1.16,.085,'#ffb43a',0);f.dot(m+.37,1.2,.03,'#fff3c9',0);g.restore();
   f.path(pathOf([[m+.04,1.82],[m-.02,1.6],[m+.1,1.42],[m+.02,1.22],[m+.1,1.0],[m,.8],[m+.06,.6],[m+.02,.42]]),0,2.6);f.path(shut(FACE(m)),0,2);wg(m+.34,1.16,.55,'255,170,50',.7)},
 (f,m)=>{const c='#7df6ff';f.path(shut(FACE(m)),'#101a30',2);f.path(shut(BROW(m)),'#18284a',1);ln(f,shut(FACE(m)),2,c);ln(f,shut(BROW(m)),1.3,'#a78bff');
   for(const e of [-.32,.32]){wg(m+e,1.16,.5,'120,240,255',.8);f.dot(m+e,1.16,.14,'#0a1020',0);ln(f,()=>g.arc(m+e,1.16,.14,0,7),1.6,c);const w=T0()*1.4*Math.sign(e);ln(f,()=>g.arc(m+e,1.16,.1,w,w+4),1.4,'#fff');f.dot(m+e,1.16,.045,'#fff',0);f.dot(m+e*2.35,.95,.09,'#18284a',0);ln(f,()=>g.arc(m+e*2.35,.95,.09,0,7),1.4,'#a78bff')}
   ln(f,pathOf([[m-.1,1.2],[m-.16,.86],[m+.16,.86],[m+.1,1.2]]),1.3,c);for(let i=0;i<13;i++){const h=.03+.1*Math.abs(Math.sin(tm*2.6+i*.9)*Math.cos(tm*1.1+i*.5));f.rect(m-.4+i*.0625,.63-h,.036,h*2,i%3?c:'#a78bff',0)}f.dot(m,1.7,.05,'#fff',0);wg(m,1.7,.35,'255,255,255',.6)},
 (f,m)=>{const L=[FACE(m),BROW(m)],c='rgba(190,215,255,.75)';for(const l of L)ln(f,shut(l),1.2,c);ln(f,pathOf([[m-.1,1.2],[m-.16,.86],[m+.16,.86],[m+.1,1.2]]),1.1,c);ln(f,shut([[m-.42,.5],[m+.42,.5],[m+.42,.76],[m-.42,.76]]),1.1,c);
   [...L.flat(),[m-.16,.86],[m+.16,.86],[m-.42,.5],[m+.42,.5],[m-.42,.76],[m+.42,.76]].forEach(([x,y],i)=>{f.dot(x,y,.026+.012*pulse(2,i),'#fff',0);if(i%3===0)wg(x,y,.18,'170,200,255',.6)});
   for(const e of [-.32,.32]){wg(m+e,1.16,.6,e<0?'255,190,120':'130,190,255',.95);f.dot(m+e,1.16,.075,'#fff',0)}}];

// ---- the door: the way down
const DOOR=[
 (f,m)=>{f.path(arch(m,.62,1),'#bfa685',2);for(let i=1;i<8;i++){const w=i*Math.PI/8;f.path(pathOf([[m+.45*Math.cos(w),1+.45*Math.sin(w)],[m+.62*Math.cos(w),1+.62*Math.sin(w)]]),0,1)}for(let y=.25;y<1;y+=.25)for(const s of [-1,1])f.path(pathOf([[m+s*.45,y],[m+s*.62,y]]),0,1);
   f.path(arch(m,.45,1),'#2a1c20',1.8);g.save();f.path(arch(m,.45,1),0,0);g.clip();f.rect(m-.2,0,.7,1.5,'#9c8468',1.6);f.dot(m+.13,.86,.2,'#b39a7a',1.3);f.dot(m+.13,.86,.09,'#7c6650',1.1);for(const y of [.2,.42,1.16])f.path(pathOf([[m-.2,y],[m+.5,y]]),0,1);g.restore(); // rolled half open
   f.path(()=>{g.moveTo(m-.66,1.3);for(let i=0;i<=8;i++)g.lineTo(m-.6+i*.12,1.42+.16*Math.sin(i/8*Math.PI)-(i%2?.02:.14));g.lineTo(m+.4,1.55);g.quadraticCurveTo(m-.1,1.78,m-.66,1.3)},'#6f9a3f',1.1)},
 OLD(1),
 (f,m)=>{wg(m,.7,1.1,'60,230,230',.4);for(const [x,h,e,w] of [[-.62,1.15,.1,.13],[-.5,1.5,.24,.13],[-.24,1.72,.12,.12],[.05,1.8,-.02,.12],[.3,1.66,-.14,.12],[.52,1.42,-.22,.13],[.64,1.0,-.08,.12]])shard(f,m+x,0,w,h,e,CY[Math.abs(x)<.3||x>.55?1:0]);
   const p=()=>{g.moveTo(m-.4,0);g.lineTo(m-.42,.8);g.lineTo(m-.2,1.22);g.lineTo(m+.12,1.3);g.lineTo(m+.36,1.0);g.lineTo(m+.42,0);g.closePath()};f.path(p,'#06222f',2);g.save();f.path(p,0,0);g.clip();for(let i=0;i<7;i++){const x=m-.36+i*.12;ln(f,()=>{g.moveTo(x,1.4);for(let y=1.3;y>-.1;y-=.1)g.lineTo(x+.03*Math.sin(y*9+tm*3+i),y)},i%2?2.4:1.4,i%2?'rgba(120,255,240,.55)':'rgba(200,170,255,.6)')}g.restore()},
 (f,m)=>{const z=.72;f.path(arch(m,.7,.72),'#4d5a68',2);f.dot(m,z,.62,'#c98a33',1.8);f.dot(m,z,.52,'#8a5a24',1.3);for(let i=0;i<12;i++){const w=i*Math.PI/6;f.dot(m+.57*Math.cos(w),z+.57*Math.sin(w),.024,i/12<(T0()*.3)%1?'#fff0b0':'#5d3a14',.8)}
   g.save();f.path(()=>g.arc(m,z,.5,0,7),'#0b1420',0);g.clip();wg(m,z,.6,'255,170,60',.8);const o=.1+.12*pulse(.7),n=8;for(let i=0;i<n;i++){const w=i*Math.PI*2/n+o*1.6,w2=w+Math.PI*2/n;f.path(shut([[m+o*Math.cos(w),z+o*Math.sin(w)],[m+.75*Math.cos(w-.15),z+.75*Math.sin(w-.15)],[m+.75*Math.cos(w2+.35),z+.75*Math.sin(w2+.35)],[m+o*Math.cos(w2),z+o*Math.sin(w2)]]),i%2?'#77879a':'#92a3b5',1.2)}g.restore();f.path(()=>g.arc(m,z,.5,0,7),0,2)},
 (f,m)=>{const z=.78,q=.62;wg(m,z,1.2,'110,170,255',.5);f.dot(m,z,q+.08,'#0d1428',2);g.save();f.path(()=>g.arc(m,z,q-.08,0,7),'#050811',0);g.clip();for(let i=0;i<26;i++){const u=(rnd(i)+T0()*.12)%1,w=rnd(i+30)*6.3;f.dot(m+u*.6*Math.cos(w),z+u*.6*Math.sin(w),.006+.016*u,i%4?'#dff4ff':'#b79bff',0)}wg(m,z,.35,'200,230,255',.8);g.restore();
   for(let i=0;i<9;i++){const w=i*Math.PI*2/9+T0()*.18;ln(f,()=>g.arc(m,z,q,w,w+.5),5,i===Math.floor(tm*2)%9?'#ffffff':'#3b6fd8');ln(f,()=>g.arc(m,z,q,w+.06,w+.44),1.6,'#9deaff')}},
 (f,m)=>{const z=.86;wg(m,z,1.5,'255,150,70',.42);for(const [q,c,w] of [[.86,'#7a2f6e',2],[.76,'#c4502f',3],[.66,'#ff9a3d',4],[.57,'#ffe0a0',3.4]])ln(f,()=>g.ellipse(m,z,q,q*.3,-.22,0,7),w,c);f.dot(m,z,.44,'#000',0);ln(f,()=>g.arc(m,z,.45,0,7),2.4,'#fff2cf');g.save();f.path(()=>g.rect(m-1,z-1,2,.96),0,0);g.clip();for(const [q,c,w] of [[.86,'#7a2f6e',2],[.76,'#c4502f',3],[.66,'#ff9a3d',4],[.57,'#ffe0a0',3.4]])ln(f,()=>g.ellipse(m,z,q,q*.3,-.22,0,7),w,c);g.restore()}];

// ---- the painting: an eye, a crown and water, which turn out to be a star chart, then a blueprint
const EYE=m=>()=>{g.moveTo(m-.6,1.35);g.quadraticCurveTo(m-.35,1.6,m-.1,1.35);g.quadraticCurveTo(m-.35,1.15,m-.6,1.35);g.moveTo(m-.35,1.2);g.lineTo(m-.35,1.02);g.quadraticCurveTo(m-.2,.98,m-.17,1.08)}, CROWN=m=>[[m+.1,1.12],[m+.2,1.5],[m+.3,1.25],[m+.4,1.5],[m+.5,1.25],[m+.6,1.12]], WAVE=m=>[...Array(9).keys()].map(i=>[m-.62+i*.155,i%2?.84:.72]);
const PAINT=[
 (f,m)=>{const c='#8d3f2c';f.path(shut([[m-.72,.5],[m-.74,1.62],[m-.2,1.7],[m+.05,1.6],[m+.4,1.68],[m+.52,1.42],[m+.74,1.36],[m+.7,.92],[m+.5,.78],[m+.56,.5]]),'#d8c19a',1.8);g.globalAlpha*=.8;ln(f,EYE(m),2.6,c);ln(f,()=>pathOf(CROWN(m).slice(0,5))(),2.6,c);ln(f,()=>pathOf(WAVE(m).slice(0,7))(),2.4,'#3d7f86');f.dot(m-.35,1.36,.05,c,0);g.globalAlpha/=.8;f.path(pathOf([[m+.05,1.6],[m-.02,1.36],[m+.08,1.1],[m-.02,.9]]),0,1.2)},
 OLD(2),
 (f,m)=>{f.path(shut([[m-.74,.5],[m-.7,1.62],[m-.1,1.72],[m+.6,1.64],[m+.76,1.1],[m+.68,.48]]),'#0c2a3a',1.8);wg(m,1.1,.9,'50,220,220',.32);const c='#7dfff0';for(const [w,k] of [[5,'rgba(60,230,220,.35)'],[2,c]]){ln(f,EYE(m),w,k);ln(f,pathOf(CROWN(m)),w,k);ln(f,pathOf(WAVE(m)),w,w>3?'rgba(170,110,255,.35)':'#d2a8ff')}
   [[-.6,1.35],[-.35,1.47],[-.1,1.35],[-.35,1.02],...CROWN(0)].forEach(([x,y],i)=>f.dot(m+x,y,.03+.01*pulse(3,i),'#fff',0));for(let i=0;i<12;i++)f.dot(m-.6+1.2*rnd(i+9),.6+rnd(i+60),.012,'#d7fffa',0)},
 (f,m)=>{f.rect(m-.76,.48,1.52,1.2,'#6b4a22',2);f.rect(m-.68,.56,1.36,1.04,'#0f1c24',1.3);const c='#ffb43a';for(let i=0;i<11;i++)for(let j=0;j<8;j++)f.dot(m-.6+i*.12,.66+j*.12,.012,'#3e4a45',0);ln(f,EYE(m),1.8,c);ln(f,pathOf(CROWN(m)),1.8,c);[[-.6,1.35],[-.1,1.35],...CROWN(0)].forEach(([x,y])=>f.rect(m+x-.03,y-.03,.06,.06,'#ffe0a0',0));
   ln(f,()=>{const u=(T0()*.25)%1;g.moveTo(m-.66+1.32*u,.58);g.lineTo(m-.66+1.32*u,1.58)},2,'rgba(255,200,100,.8)');cog(f,m-.38,.72,.12,8,T0(),['#ffb43a','#8a5a1c'],'#0f1c24');ln(f,pathOf([[m-.24,.72],[m+.2,.72],[m+.2,.86],[m+.55,.86]]),1.6,c);wg(m,1.1,.8,'255,170,50',.28)},
 (f,m)=>{f.rect(m-.78,.46,1.56,1.26,'#080d1c',1.6);ln(f,()=>g.rect(m-.78,.46,1.56,1.26),1.5,'#3b6fd8');for(let i=0;i<13;i++)for(let j=0;j<9;j++){const v=rnd(i*17+j+Math.floor(tm*2.4+rnd(i)*9)*3);if(v>.45)f.rect(m-.72+i*.113,.52+j*.13,.06,v>.8?.09:.04,v>.92?'#fff':v>.7?'#5fe6ff':'#2b4fa8',0)}
   for(const [w,k] of [[6,'rgba(8,13,28,.85)'],[2.2,'#ffffff']]){ln(f,EYE(m),w,k);ln(f,pathOf(CROWN(m)),w,k)}wg(m,1.1,1,'90,170,255',.35)},
 (f,m)=>{f.rect(m-.78,.46,1.56,1.26,'#fff',0);g.save();f.path(()=>g.rect(m-.74,.5,1.48,1.18),'#f6cf8c',0);g.clip();f.dot(m+.4,1.4,.14,'#fff6d8',0);f.path(()=>{g.moveTo(m-.8,.95);g.quadraticCurveTo(m-.3,1.2,m+.1,.96);g.quadraticCurveTo(m+.4,.85,m+.8,1.05);g.lineTo(m+.8,.4);g.lineTo(m-.8,.4)},'#dca062',0);
   f.path(shut([[m-.5,.72],[m-.22,1.16],[m+.06,.72]]),'#fff3d6',1.4);f.path(shut([[m-.3,.72],[m-.22,1.0],[m-.12,.72]]),'#7c5030',1);f.path(shut([[m+.2,.56],[m+.62,.56],[m+.56,.76],[m+.26,.76]]),'#7c5030',1.2);f.path(pathOf([[m-.22,1.16],[m-.22,1.32],[m-.06,1.27],[m-.22,1.22]]),'#c9302c',1.2);g.restore();f.path(()=>g.rect(m-.74,.5,1.48,1.18),0,1.8);wg(m,1.1,1.2,'255,220,150',.45)}];

const WALLS=[IDOL,DOOR,PAINT]; // the fourth wall is bare (Matt: the sun stood out)

// ==== THE BOSSES' ROOMS (Dec 26 2026, Matt: the room is the boss): while you fight a boss, its room takes over the one you're in. SG 7 and up; the page's
// MOOD says which boss has which, and the rooms themselves are in bossrooms.js. The coins' colours and numbers never change
const TC0=Object.fromEntries(Object.entries(TC).filter(([k])=>k!=='honey').map(([k,v])=>[k,v.slice()])),JADE0=JADE.slice(),FIRE0=FIRE;let toned;
const icy=()=>temple&&SG===7, boss=()=>temple&&SG>6, worn=()=>boss()&&ST.wear; // worn: this room gets on the trays too
// a tray in ice: more solid than elsewhere, or it would be lost in a white room
function coldBlock(x,y,z,H,left){const m=.485,K=['#f4feff','#8fd6f2','#3f97c9'];g.globalAlpha=.5;slab(x,y,m,m,z,H,K);g.globalAlpha=.95;
  slab(x,y,m,m,z,H,null,(f,w,h)=>{for(const u of [.1,.24])ln(f,pathOf([[u,h*.5],[u+.22,h*.86]]),2.2,'rgba(255,255,255,.75)');ln(f,pathOf([[w-.3,.12],[w-.12,h*.3]]),2,'rgba(255,255,255,.6)');
    for(let q=left;q<3;q++){const u=q===2?.35:.75;f.path(()=>{g.moveTo(u,h);g.lineTo(u-.08,h*.7);g.lineTo(u+.07,h*.5);g.lineTo(u-.05,h*.22);g.moveTo(u+.07,h*.5);g.lineTo(u+.2,h*.38)},0,2.2)}},
    f=>{f.rect(-m+.05,-m+.05,m*2-.1,m*2-.1,0,1.6,'#ffffff')});g.globalAlpha=1;BR.trim(7,x,y,m,m,H,.09,x*3+y)}
// ---- the six rooms: stone, sky, what's under the floor, what floats about
const SETS=[ // 6 is the page's number for the plain room
 {F:[['#c9b08c','#9c8061','#635043'],['#b59a78','#957a5d','#5f4a42']],veil:'rgba(50,24,50,.24)',H:.98,dust:['#ffd9a0','#a9c96a'],fall:1},
 null,
 {F:[['#4c7d86','#2f5763','#1a3743'],['#3a6a75','#285059','#16323d']],veil:'rgba(4,20,34,.30)',H:.98,dust:['#8dfff0','#cfa6ff'],glow:'60,230,230'},
 {F:[['#8291a0','#53616f','#303b48'],['#5a6775','#414d5a','#29323e']],veil:'rgba(8,12,20,.30)',H:1,dust:['#ffc45e','#ff8a3a'],glow:'255,170,60'},
 {F:[['#2a3558','#18203c','#0d1226'],['#1c2544','#141b34','#0b1022']],veil:'rgba(4,6,14,.18)',H:1.08,dust:['#8feaff','#b79bff'],glow:'110,170,255'},
 {F:[['#3b3a6e','#25244c','#141330'],['#25244c','#1a1938','#100f26']],veil:'',H:0,dust:['#ffffff','#9ecbff'],glow:'200,190,255'},null];
// wall skins: what covers the wall before the piece hangs on it
const SKIN={
 0:(f,n,k)=>bricks(f,n,k,'#cdb28c','#6f584a'),
 2:(f,n,k)=>{for(let i=0;i<n*2;i++)for(let j=0;j<4;j++){const e=(a1,b1)=>[Math.min(n,Math.max(0,(a1+(b1%2?.5:0))*.57+(rnd(a1*7+b1*13+k*31)-.5)*.24)),b1*.52+(rnd(a1*3+b1*29+k*17)-.5)*.2-(b1?0:.2)],v=rnd(i*5+j*11+k*3);f.path(shut([e(i-1,j),e(i,j),e(i,j+1),e(i-1,j+1)]),['#2d5660','#356470','#28505a','#3d707a'][Math.floor(v*4)],.5);f.path(shut([e(i-1,j),e(i,j),e(i-1,j+1)]),v>.5?'rgba(255,255,255,.05)':'rgba(0,10,20,.12)',0)}},
 3:(f,n,k)=>{const w=n/6;for(let i=0;i<6;i++)for(let j=0;j<3;j++){const v=rnd(i*3+j*7+k*11);f.rect(i*w,j*.66,w,.66,v>.6?'#5f6d7b':v>.25?'#51606d':'#6f5a44',1.1);for(const [x,y] of [[.06,.06],[w-.06,.06],[.06,.6],[w-.06,.6]])f.dot(i*w+x,j*.66+y,.016,'#252f3a',0);if(v<.12)for(let q=0;q<4;q++)f.path(pathOf([[i*w+.12,j*.66+.18+q*.1],[i*w+w-.12,j*.66+.18+q*.1]]),0,1.6)}
   for(const y of [.12,.22]){f.path(pathOf([[0,y],[n,y]]),0,3.6,y>.2?'#b97a2c':'#8f9aa5')}cog(f,.32,1.3,.26,10,T0()*.35+k,['#c98a33','#8a5a24']);cog(f,n-.3,.62,.22,9,-T0()*.4+k,['#a5b0ba','#6c7884'])},
 4:(f,n,k)=>{const w=n/6;for(let i=0;i<6;i++)f.rect(i*w,0,w,2.4,i%2?'#18203c':'#131a32',.7);for(let i=0;i<10;i++){const x=(i+.5)*n/10,u=(T0()*.28+rnd(i+k*9))%1,b=.5+rnd(i+k*5)*.9,e=(rnd(i+k)-.5)*.4,p=[[x,0],[x,b*.5],[Math.max(.1,Math.min(n-.1,x+e)),b*.5+Math.abs(e)],[Math.max(.1,Math.min(n-.1,x+e)),b+.3]];ln(f,pathOf(p),1.2,'#33509a');f.dot(...p[3],.028,'#5f8bff',0);const s=u*3,j=Math.min(2,Math.floor(s)),q=s-j,A1=p[j],B1=p[j+1];f.dot(A1[0]+(B1[0]-A1[0])*q,A1[1]+(B1[1]-A1[1])*q,.026,'#bff6ff',0)}}};
function bricks(f,n,k,hi,lo){for(let row=0;row<7;row++){const z=row*.33,o=row%2*.25;for(let j=0;j<n*2+1;j++){const a1=Math.max(0,j*.5-o),b=Math.min(n,j*.5+.5-o),v=rnd(k*50+row*7+j);if(b<=a1)continue;f.rect(a1,z,b-a1,.33,v>.72?hi:v<.16?lo:0,.7)}}}
const BR=window.makeBossRooms?.({P,SIDES,half,poly,shape,plane,floorPlane,ln,pathOf,shut,rnd,glow,wg,cog,mix,bricks,pulse,nx:()=>NX,vars:()=>({g,s:S1,ox,oy,W,H,tm,t:T0(),BG,d})})||{ROOMS:{}};
for(const k in BR.ROOMS){SETS[k]=BR.ROOMS[k];SKIN[k]=BR.ROOMS[k].skin}
// the wall tops of the ruined, rough and smooth rooms, six heights along each wall
const tops=k=>[2.3,[2.12,2.3,1.96,2.2][k],[2.3,2.02,2.14,2.3][k],[2.2,2.3,2.3,2.2][k],[2.16,2.06,2.3,1.92][k],2.3].map((z,j)=>{const w=z-.35;return SCN.level(k,j,glyTop(k,j,ST.top||(SG===4?1.98:SG===3?1.92:w*ST.H)))});
// what hangs on wall k
const hang=(k,f,n)=>{if(n>1.8&&!VW.gly?.[k])WALLS[artOf(k)]?.[HUNG](f,n/2)};
const ofWall=(k,fn)=>{const [h,w]=half(k),n=w*2,s=SIDES[k],t=[-s[1],s[0]];WP=(u,z)=>P(s[0]*h+t[0]*(u-w),s[1]*h+t[1]*(u-w),z);plane([s[0]*h-t[0]*w,s[1]*h-t[1]*w,0],[t[0],t[1],0],[0,0,1],f=>fn(f,n));WP=null};
// one square of the floor
function tile(i,f,mir){const e=GAP/2,[F]=ST.F,v=rnd(i+3),on=G.isOpen(i),full=sits(i),c=['#ffcf6b','','#7dfff0','#ffb43a','#7df6ff','#ffffff'][SG]||ST.tick;
  if(SG===5)g.globalAlpha=.86;f.rect(-e,-e,GAP,GAP,mix(F[0],F[1],v*.4),1);g.globalAlpha=1;
  if(SG===0){if(i%3===1)f.path(pathOf([[-e,.2],[-.41,.1],[-.43,-.05],[-.3,-.24],[-.34,-e]]),0,1.4);if(i%4===0)f.path(pathOf([[e,-.32],[.38,-.38],[.32,-e]]),0,1.4);if(i%2)for(let k=0;k<4;k++)f.path(()=>{const u=-e+.06+k*.06;g.moveTo(u,-e);g.lineTo(u-.03,-e+.14);g.lineTo(u+.04,-e)},'#6f9a3f',.7)}
  if(SG===2){ln(f,pathOf([[-e,.3-.2*v],[-.3,.45],[.1,.5],[.36,e]]),2,'rgba(110,255,240,.5)');if(i%2)ln(f,pathOf([[e,-.1],[.46,-.3],[.5,-e]]),1.6,'rgba(200,150,255,.5)')}
  if(SG===3){f.rect(-e+.05,-e+.05,GAP-.1,GAP-.1,0,.7);for(const x of [-1,1])for(const y of [-1,1])f.dot(x*(e-.1),y*(e-.1),.02,'#252f3a',0);for(const s of [-1,1])ln(f,pathOf([[s*e,-e],[s*e,e]]),2.2,`rgba(255,180,60,${.25+.5*pulse(1.6,i+s)})`)}
  if(SG===4){const u=.3+.5*pulse(1.8,-i*.8);ln(f,()=>g.rect(-e+.03,-e+.03,GAP-.06,GAP-.06),1.2,`rgba(95,230,255,${u})`);for(const [x,y] of [[1,1],[-1,-1]])ln(f,pathOf([[x*e,y*.2],[x*.46,y*.2],[x*.46,y*.46],[x*.2,y*.46],[x*.2,y*e]]),1.3,'#4a68c8')}
  if(SG===5){ln(f,()=>g.rect(-e,-e,GAP,GAP),1.2,'rgba(190,215,255,.7)');for(const x of [-e,e])for(const y of [-e,e])f.dot(x,y,.03,'#fff',0)}
  if(SG>6)ST.tile(i,f,e,v,F);
  if(on&&full&&ST.drift)ST.drift(i,f);else if(on&&full)f.dot(0,0,.47,mix(F[1],F[2],.7),0);
  else if(on){f.dot(0,0,.45,mix(F[1],F[2],.35),1);for(let k=0;k<12;k++){const w=k*Math.PI/6;ln(f,pathOf([[.375*Math.cos(w),.375*Math.sin(w)],[.43*Math.cos(w),.43*Math.sin(w)]]),1.6,c)}f.dot(0,0,.34,F[1],1)}
  if(mir){f.rect(-.47,-.47,.94,.94,0,6);f.rect(-.47,-.47,.94,.94,0,3,'#6ff5ea')}}
function room2(){
  const [F,Wl]=ST.F,low1=-.2,lights=[];
  plainSides();
  if(SG>6)BR.trim(SG,0,0,half(0)[0],half(1)[0],0,.1);
  if(SG===4){const [X,Y]=P(0,0,0);glow(X,Y,S1*2.2,'70,120,255',.22)}
  SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001||k===WSKIP)return;const t=[-s[1],s[0]],[h,w]=half(k),n=w*2,lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),at=(u,z,o=0)=>P(s[0]*(h+o)+t[0]*(u-w),s[1]*(h+o)+t[1]*(u-w),z);
    if(SG===5){ // no wall any more: only its corners, and whatever hung on it
      ofWall(k,f=>{const c1='rgba(170,195,255,.5)';ln(f,()=>{g.moveTo(0,.5);g.lineTo(0,0);g.lineTo(.5,0);g.moveTo(n-.5,0);g.lineTo(n,0);g.lineTo(n,.5);g.moveTo(0,1.5);g.lineTo(0,1.95);g.lineTo(.4,1.95);g.moveTo(n-.4,1.95);g.lineTo(n,1.95);g.lineTo(n,1.5)},1.4,c1);for(const [x,y] of [[0,0],[n,0],[0,1.95],[n,1.95]]){f.dot(x,y,.035,'#fff',0);wg(x,y,.2,'170,200,255',.7)}g.globalAlpha=Math.min(1,-c*2.2);hang(k,f,n);g.globalAlpha=1});return}
    const HH=tops(k),sg=n/6,rough=SG===2,e=[];
    HH.forEach((z,j)=>{if(rough)e.push([(j+.5)*sg,z]);else e.push([j*sg,z],[(j+1)*sg,z])});if(rough){e.unshift([0,HH[0]]);e.push([n,HH[5]])}
    const topc=mix(Wl[1],Wl[0],.6+.4*lit);for(let j=0;j<e.length-1;j++)if(e[j][0]!==e[j+1][0]){const [A1,B1]=[e[j],e[j+1]];poly([at(...A1),at(...B1),at(...B1,.16),at(...A1,.16)],topc)}
    const Q=[at(0,0),at(n,0),...e.slice().reverse().map(q=>at(...q))];poly(Q,mix(Wl[2],Wl[1],lit),0);
    g.save();g.beginPath();Q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();
    ofWall(k,f=>{SKIN[SG](f,n,k)});SCN.wall(k,n,lit,HH,Q);poly(Q,`rgba(10,6,20,${(1-lit)*.26})`,0);g.restore();
    poly(Q);if(!ST.bare)ofWall(k,f=>hang(k,f,n));if(SG>6){g.save();g.beginPath();Q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();ofWall(k,f=>ST.over(f,n,k));g.restore()}if(ST.veil)poly(Q,ST.veil,0);SCN.edge(k,n,lit,HH);if(SG>6)ofWall(k,f=>ST.eaves(f,n,k,HH));
    if(SG===0||SG>6){const u=k%2?n-.36:.36;const z=HH[Math.floor(u/sg)];if(SG===0&&!SCN.on())vine([at(u,z),at(u-.1,z-.3),at(u+.08,z-.55),at(u-.04,z-.8),at(u+.04,z-1.1)]);if(k%2===0&&!ST.dim)lights.push(()=>{const v=n-.42,[X,Y]=P(s[0]*(h-.12)+t[0]*(v-w),s[1]*(h-.12)+t[1]*(v-w),1.3),[A1,B1]=at(v,1.06);shape(()=>{g.moveTo(A1,B1);g.lineTo(X,Y)},0,6);shape(()=>{g.moveTo(X-S1*.1,Y-S1*.05);g.lineTo(X+S1*.1,Y-S1*.05);g.lineTo(X+S1*.045,Y+S1*.07);g.lineTo(X-S1*.045,Y+S1*.07);g.closePath()},'#a5752f');flame(X,Y-S1*.04,S1*.09,k*3)})}
    if(SG===2){ofWall(k,f=>{for(const [x,q,e1] of [[.2,.55,.05],[.4,.32,.1],[n-.2,.62,-.06],[n-.42,.36,-.1]]){shard(f,x,0,.09,q,e1,CY[(k+(x<1?0:1))%2]);wg(x,q*.5,.4,(k+(x<1?0:1))%2?'170,110,255':'60,230,230',.35)}for(const [x,y] of [[.34,1.12],[n-.4,1.3]]){f.path(()=>{g.moveTo(x-.12,y);g.quadraticCurveTo(x,y+.16,x+.12,y);g.closePath()},'#ff86c8',1.2);wg(x,y,.3,'255,120,200',.45)}})}
    if(SG===3)ofWall(k,f=>{for(const x of [.62,n-.62]){f.rect(x-.05,.5,.1,.9,'#ffe0a0',1.6);wg(x,.95,.55,'255,175,60',.4+.12*pulse(3,x+k));for(const y of [.46,1.36])f.rect(x-.08,y,.16,.08,'#8a5a24',1.2)}});
    if(SG===4)ofWall(k,f=>{for(const x of [.06,n-.06]){f.rect(x-.03,.05,.06,1.85,'#dff8ff',0);wg(x,1,.7,'90,190,255',.3)}ln(f,pathOf(e.map(([u,z])=>[u,z-.02])),2.4,'#5fe6ff')})});
  lights.forEach(l=>l());
  const mir=new Set;S().hz.forEach((q,i)=>{if(q?.t==='mirror'&&G.opp(i)>=0)mir.add(G.opp(i))});
  for(const i of cells()){const [x,y]=pos(i);floorPlane(x,y,0,f=>tile(i,f,mir.has(i)))}
}
function front2(){
  if(still.matches)return;if(SG>6)return ST.air();for(let k=0;k<(SG===5?10:7);k++){const u=(tm*(.05+.05*rnd(k))+rnd(k+20))%1,x=(rnd(k+40)-.5)*NX*1.1+.14*Math.sin(tm+k),y=(rnd(k+60)-.5)*NY*1.1,[X,Y]=P(x,y,.1+(ST.fall?1-u:u)*2.4);g.globalAlpha=Math.sin(u*Math.PI);if(SG===4)shape(()=>g.rect(X-1,Y-4,2,8),ST.dust[k%2],0);else shape(()=>g.arc(X,Y,SG===0&&k%3===0?2.4:1.7,0,7),ST.dust[k%2],0)}g.globalAlpha=1}
// the temple draws itself; every other room stands in for its floor, walls and sky (one picture, scene()) and air
const T1={room:TEMPLE.room,tile:TEMPLE.tile,front:TEMPLE.front};
// drawing a whole room every frame is slow, and little in it moves. So it's kept as pictures: the sky is drawn again about six times
// a second, walls and floor twelve times, and at once when the room turns or a tray changes (that's what the keys are for)
const kept={};
function keep(id,every,key,draw){const m=g.getTransform().a,k=kept[id]||={c:document.createElement('canvas')},w=Math.round(W*m),h=Math.round(H*m);key=[SG,W,H,ox,oy,S1,m,key].join();
  if(key!==k.key||tm<k.t||tm-k.t>every){if(k.c.width!==w||k.c.height!==h){k.c.width=w;k.c.height=h}const to=g;g=k.c.getContext('2d');g.setTransform(m,0,0,m,0,0);g.lineJoin=g.lineCap='round';g.clearRect(0,0,W,H);try{draw()}finally{g=to}k.key=key;k.t=tm}
  g.drawImage(k.c,0,0,W,H)}
const scene=()=>keep('room',.08,[ang,walls,WL,WSKIP,NX,NY,VW.gone,VW.open,VW.slots.map((_,i)=>sits(i)),VW.hz.map(h=>h?.t==='mirror'),!!VW.two,[0,1,2,3].map(k=>VW.gly?.[k]?1:0),BD,SCN.key()].join(';'),room2);
// base: the room a boss's room was before (its walls keep what hung on them)
const setRoom=(k,paper,base)=>{BG=paper;SG=SETS[k]===undefined?1:k;ST=SETS[SG];HUNG=SG>6?base||0:SG;tone(SG>6?ST:undefined)};
const tone=m=>{if(m===toned)return;toned=m;for(const k in TC0)TC[k].splice(0,9,...(m?.tc?.[k]||TC0[k]));JADE.splice(0,9,...(m?.jade||JADE0));FIRE=m?.fire||FIRE0};
Object.assign(TEMPLE,{room:()=>{SG===1?T1.room.call(T1):scene()},tile:(...q)=>SG===1?T1.tile(...q):tile(...q),lock:(i,now)=>padlock(...pos(i),jolt(i,now)),
  front(now){edges();SG===1?T1.front():front2();bursts(now)}});
// ---- the way out after a boss (VW.door = the room behind it, 0–5): the door on wall 1 stands open and light from the next room falls in.
// VW.two: two doors, the second on wall 2, each {b, w} = pictures of its boss and its prize; VW.on = the one picked. The room can't turn then, so
// left stays left. Drawn over the room every frame, in both looks; with the walls hidden the doors stand there by themselves
const BEYOND=['255,178,104','178,124,255','84,236,226','255,190,84','120,190,255','255,170,130'], doorWalls=()=>VW.two?[2,1]:[1]; // left, right
const HOLE=[m=>arch(m,.45,1),m=>arch(m,.45,1),m=>shut([[m-.4,0],[m-.42,.8],[m-.2,1.22],[m+.12,1.3],[m+.36,1],[m+.42,0]]),m=>()=>g.arc(m,.72,.5,0,7),m=>()=>g.arc(m,.78,.54,0,7),m=>()=>g.arc(m,.86,.44,0,7)];
const doorBack=(k,a=ang)=>SIDES[k][0]*Math.cos(a)+SIDES[k][1]*Math.sin(a)<-.05; // is that wall one you can see?
const imgs={}, image=u=>{let i=imgs[u];if(!i){i=imgs[u]=new Image;i.onload=()=>go();i.src=u}return i.complete&&i.naturalWidth?i:null};
function put(u,X,Y,q){const i=u&&image(u);if(!i)return;const m=q/Math.max(i.naturalWidth,i.naturalHeight),w=i.naturalWidth*m,h=i.naturalHeight*m;g.drawImage(i,X-w/2,Y-h/2,w,h)}
function doorway(){if(VW.door==null)return;doorWalls().forEach((k,j)=>{if(doorBack(k))oneDoor(k,VW.two?.[j],VW.on===j,VW.two&&VW.on>=0&&VW.on!==j)})}
// ---- after a boss, before the doors: three prizes on trays of its empty room (VW.prizes = their pictures, VW.pon = the one picked). They're pictures of solid
// things and the room can't turn meanwhile, so they stand as solid as the rest. They drop in one by one, the picked one hangs higher, the one you take
// goes up and away while the others sink into their trays
let prT=0,prAt=null,prGone=null,prUp=[0,0,0];
// the open trays they stand on, left to right as you see the room: as far apart and as level as it goes
function prizeSpots(n){
  const a0=turnTo??ang,c=Math.cos(a0),s=Math.sin(a0),l=cells().filter(i=>VW.open[i]).map(i=>{const [x,y]=pos(i);return {i,x:x*s-y*c,y:x*c+y*s}}),sx=Math.sign((P(...pos(l[0].i),0)[0]-P(...pos(l.at(-1).i),0)[0])*(l[0].x-l.at(-1).x))||1;
  l.forEach(q=>{q.x*=sx});l.sort((p,q)=>p.x-q.x);let best=null,top=-1e9;
  const go2=(k,had)=>{if(had.length===n){let v=9;for(let j=1;j<n;j++)v=Math.min(v,had[j].x-had[j-1].x);v=(n>1?v:0)*2-Math.max(...had.map(q=>q.y))+Math.min(...had.map(q=>q.y))-Math.abs(had.reduce((m,q)=>m+q.x,0))*.1;if(v>top){top=v;best=had.map(q=>q.i)}return}
    for(let j=k;j<l.length;j++)go2(j+1,[...had,l[j]])};go2(0,[]);return best||[]}
const prizeZ=(j,now)=>{const u=still.matches?1:Math.max(0,Math.min(1,(now-prT-120-j*140)/320));return {u,z:.42+(1-u*u)*2.2+prUp[j]*.3+(still.matches?0:.03*Math.sin(now/520+j*2))}};
function prizes(items,now){
  if(!VW.prizes){prAt=null;prGone=null;return}
  if(!prAt){prT=now;prUp=[0,0,0];prAt=prizeSpots(VW.prizes.length)}
  VW.prizes.forEach((u,j)=>{const i=prAt[j];if(i==null)return;const w=VW.pon===j?1:0;prUp[j]+=(w-prUp[j])*(still.matches?1:.25);
    const [x,y]=pos(i),q=prizeZ(j,now),e=prGone?Math.min(1,(now-prGone.t)/prGone.ms):0,me=prGone?.j===j;if(!q.u)return;
    items.push([depth(x,y)+.02,()=>{const z0=zOf(i),[X,Y]=P(x,y,z0),k=me?1+.35*Math.sin(Math.PI*Math.min(1,e*1.3)):1-e,al=me?1-Math.max(0,e-.6)/.4:1;
      if(w&&!prGone)glow(X,Y,S1*.75,'255,214,110',.55);
      g.globalAlpha=.4*q.u*(1-e);g.beginPath();g.ellipse(X,Y,S1*.3,S1*.3*KY,0,0,7);g.fillStyle='#140822';g.fill();
      g.globalAlpha=al*(VW.pon>=0&&!w&&!prGone?.75:1);const [X1,Y1]=P(x,y,z0+q.z*(me?1:1-e)+(me?e*e*1.6:0));put(u,X1,Y1,S1*(.86+.12*prUp[j])*Math.max(.01,k));g.globalAlpha=1}])});
  go()}
function prizeUnder(px,py){aim();if(!prAt)return -1;const l=prAt.map((i,j)=>{const [X,Y]=P(...pos(i),zOf(i)+.35);return [Math.hypot(px-X,(py-Y)*.8),j]}).sort((p,q)=>p[0]-q[0]);return l[0]?.[0]<S1*.75?l[0][1]:-1}
const prizeTaken=j=>{prGone={j,t:performance.now(),ms:520};go();return 520};
function oneDoor(k,sign,on,off){
  const [h,m]=half(k),n=m*2,c=temple?BEYOND[VW.door]:'255,206,84',s=SIDES[k],t=[-s[1],s[0]],flat=temple&&SG>2,z=on?1.35:off?.45:1;
  if(!walls)ofWall(k,f=>temple?hang(k,f,n):DECOR[artOf(k)](f,n));
  ofWall(k,f=>{const [X,Y]=WP(m,.62),G2=g.createRadialGradient(X,Y,0,X,Y,S1*.95);G2.addColorStop(0,off?`rgb(${c})`:'#fffbe8');G2.addColorStop(.3,`rgb(${c.split(',').map(v=>Math.round(v*(off?.7:1)))})`);G2.addColorStop(1,`rgb(${c.split(',').map(v=>Math.round(v*(off?.35:.5)))})`);
    const hole=temple?HOLE[SG](m):arch(m,.4,1);f.path(hole,G2,1.8);
    if(!flat)for(let i=0;i<3;i++){const w=(temple?.4:.36)-i*.07;f.rect(m-w,i*.1,w*2,.1,`rgba(40,20,50,${.34-i*.09})`,.8)} // steps, going down
    if(temple)wg(m,.7,1.5,c,(.34+(still.matches?.1:.14*pulse(2.4)))*z)});
  // the light on the floor, pointing at it
  const at=(u,v)=>P(s[0]*(h-v)+t[0]*u,s[1]*(h-v)+t[1]*u,0),A1=at(0,0),B1=at(0,1.5),G3=g.createLinearGradient(...A1,...B1);G3.addColorStop(0,`rgba(${c},${Math.min(.8,.6*z)})`);G3.addColorStop(1,`rgba(${c},0)`);
  shape(()=>{g.moveTo(...at(-.4,0));g.lineTo(...at(.4,0));g.lineTo(...at(.8,1.5));g.lineTo(...at(-.8,1.5));g.closePath()},G3,0);
  if(!sign)return;
  // its boss on a sign over the door, its prize on the floor in front
  const [X,Y]=P(s[0]*h,s[1]*h,1.82),q=S1*.33;shape(()=>g.arc(X,Y,q,0,7),on?'#ffcf4b':'#241833',2);if(!on)shape(()=>g.arc(X,Y,q*.88,0,7),0,1.2,'#fff3d6');put(sign.b,X,Y,q*1.36);
  if(sign.w){const [X1,Y1]=at(0,.62);g.beginPath();g.ellipse(X1,Y1,S1*.26,S1*.26*KY,0,0,7);g.fillStyle='rgba(20,8,34,.35)';g.fill();put(sign.w,X1,Y1-S1*.2,S1*.62)}}
const doorAt=(j=0)=>{aim();const k=doorWalls()[j];return VW.door!=null&&k!=null&&doorBack(k)?P(...SIDES[k].map(v=>v*half(k)[0]),.7):null};
function faceDoor(){const q=Math.PI/2,b=Math.round((turnTo??ang)/q-.5);for(const k of [0,1,-1,2])if(doorWalls().every(w=>doorBack(w,(b+k+.5)*q))){turnTo=(b+k+.5)*q;tellView();go();return}}
// ==== END OF THE WAY DOWN
// ==== THE WALLS WEAR (Dec 29 2026; the sketch: sketches/scenery-wear.html). Every level its own vines, cracks, missing and loose bricks, broken top, rubble, moss and boards.
// Every obstacle brings its own mix (MIXES), the level its own dice. VW.scn = {l: the kinds of obstacle the level began with, n: the dice}; without it (level 1, other
// modes) the walls keep their few old vines, a boss's room brings its own and the Other Side has no walls. The middle of a wall stays free for the painting or the sign.
// On a level change the wear slides along with the room next door; anywhere else the old mends and the new grows (state)
const MUCH=1.35; // how much of it: Matt picked "Some" (0.55 a little, 2.1 a lot)
const SCN=(()=>{
  const PI=Math.PI, mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
  // v vines · c cracks · h holes · l loose bricks · t broken top · r rubble · m moss and damp · b boards; 0–3 of each
  const MIXES={ice:{c:3,l:1,t:1},wall:{b:2,h:1,r:1},sticky:{m:3,v:1},narrow:{l:3,c:1},gate:{h:3,t:1},mirror:{c:2,v:1},decay:{t:3,r:3,h:1,c:1},disp:{h:2,r:2},even:{l:2,m:1},odd:{l:2,v:1,r:1},low:{t:3,r:2},fd:{v:3,m:1},spikes:{c:2,h:2,t:1},seesaw:{t:2,l:1,r:2},cuffs:{v:2,b:1},dead:{r:3,c:2,b:1}}, PLAINMIX={c:1,l:1,v:1};
  const dice=s=>{let i=0;return ()=>rnd(s*3.17+i++*1.93+.5)};
  // how a room's walls are built, and what grows on them
  const KIND=()=>SG===3?'plate':SG===4?'panel':SG===2?'rock':'brick';
  const PLANT={0:['#3f8a3a','#6dbb45','#4d9a3c'],1:['#3a7d3c','#5aa548','#3f8a3a'],2:['#2b8a86','#55cfc0','#c77bd6'],3:['#a5672c',null,'#c98a33'],4:['#35539c',null,'#8feaff']};
  const plant=()=>PLANT[SG]||PLANT[1], stone=()=>temple&&SG!==1?ST.F[1]:HALL[1];
  let from=null,to=null,t0=-9e9,cur=[null,1];const MS=900;
  const same=(a,b)=>(a?.l||[]).join()+a?.n===(b?.l||[]).join()+b?.n, it=()=>SG<5&&VW.door==null&&VW.scn?.l?.length?VW.scn:null;
  function state(now){const s=it();if(!same(s,to)){from=to;to=s;t0=still.matches?-9e9:now}
    const u=Math.min(1,(now-t0)/MS),e=q=>q*q*(3-2*q);return u<.35?[from,1-e(u/.35)]:[to,e((u-.35)/.65)]} // the old wear mends, then the new comes: vines grow, stones drop
  const plans={};
  // what's on wall k in this level. Uneven on purpose: one wall can be full and the next nearly bare
  function plan(s,k,n){const id=[s.l,s.n,k,n,SG,!!VW.gly?.[k]].join();if(plans[id])return plans[id];
    const D=dice(s.n*37+k*11+s.l.join('').length),sum={};for(const t of s.l)for(const q in MIXES[t]||PLAINMIX)sum[q]=Math.min(3,(sum[q]||0)+(MIXES[t]||PLAINMIX)[q]);
    const bias=[.8,1.5,.95,1.35][(k+Math.floor(s.n))%4],cnt=q=>{const a=(sum[q]||0)*MUCH*bias*(.7+.7*D());return Math.max(sum[q]>1&&MUCH>.9?1:0,Math.round(a))},used=[[n*.32,.98,n*.68,2.4]];
    const torch=[...(SG===1?[.42]:[]),...(SG===1||SG===0&&k%2===0?[n-.42]:[])];if(SG===0&&k%2===0||SG===1)used.push([n-.54,1.1,n-.3,1.7]);if(SG===1)used.push([.3,1.1,.54,1.7]);
    const free=(a,b,c,d2)=>!used.some(q=>a<q[2]&&c>q[0]&&b<q[3]&&d2>q[1]), take=(...q)=>{used.push(q);return q}, side=()=>D()<.5?D()*n*.3:n-D()*n*.3;
    const p={v:[],c:[],h:[],l:[],r:[],m:[],b:[],t:[]}, cw=KIND()==='plate'||KIND()==='panel'?n/6:.5, cell=(row,j)=>[j*cw-(cw===.5?row%2*.25:0),row*.33];
    const T=Math.min(3.4,cnt('t')),big=D()<.5; // the break is deepest at one end
    p.t=[0,1,2,3,4,5].map(j=>{if(j===2||j===3)return 0;const out=big===(j<2),edge=j===0||j===5;return -T*(out?edge?.36:.24:.05)*(.7+.5*D())+.1*(D()-.4)});
    for(let i=cnt('h');i>0;i--)for(let go=0;go<60;go++){const row=D()<.7?3+Math.floor(D()*1.6):1+Math.floor(D()*2),j=Math.floor(side()/cw),l=[cell(row,j)];if(D()<.8)l.push(cell(row,j+1));const up=D()<.5?1:-1;if(D()<.85)l.push(cell(row+up,j+(cw===.5&&row%2?0:D()<.5?1:0)));if(D()<.5)l.push(cell(row-up,j));
      const x0=Math.min(...l.map(c=>c[0])),x1=Math.max(...l.map(c=>c[0]))+cw,y0=Math.min(...l.map(c=>c[1])),y1=Math.max(...l.map(c=>c[1]))+.33;if(x0<.04||x1>n-.04||!free(x0,y0,x1,y1))continue;take(x0-.05,y0-.05,x1+.05,y1+.05);p.h.push({l,w:cw,box:[x0,y0,x1,y1],s:D()*99});break}
    for(const h of p.h)if((sum.b||0)>0&&p.b.length<cnt('b')+1)p.b.push({box:h.box,a:(D()-.5)*.5,s:D()});
    for(let i=cnt('l')*2;i>0;i--)for(let go=0;go<8;go++){const [x,y]=cell(1+Math.floor(D()*4),Math.floor(side()/cw));if(x<.02||x+cw>n-.02||!free(x,y,x+cw,y+.33))continue;take(x,y,x+cw,y+.33);p.l.push({x,y,w:cw,o:.05+.11*D(),a:(D()-.5)*.22,q:D()});break}
    for(let i=cnt('c');i>0;i--){let x=side(),y=D()<.75?1.95:.1;const dn=y>1?-1:1,l=[[x,y]],br=[],m=5+Math.floor(D()*4);let dx=(D()-.5)*.16;for(let j=0;j<m;j++){dx=dx*.4+(D()-.5)*.26;x=Math.max(.05,Math.min(n-.05,x+dx));if(x>n*.3&&x<n*.5)x=n*.3;if(x<n*.7&&x>=n*.5)x=n*.7;y+=dn*(.1+.14*D());l.push([x,y]);if(j&&D()<.5){const e=D()<.5?-1:1;br.push([j+1,[x+e*(.08+.1*D()),y+dn*.07],[x+e*(.14+.16*D()),y+dn*(.12+.12*D())]])}}p.c.push({l,br,w:.035+.04*D()})}
    for(let i=cnt('v');i>0;i--){const x=Math.max(.12,Math.min(n-.12,side())),m=2+Math.floor(D()*2.6);for(let j=0;j<m;j++){const len=(.3+1.2*D()*D()+.35*D())*(j?.8:1.15),l=[];let X=x+(j?(D()-.5)*.7:0);X=Math.max(.05,Math.min(n-.05,X));for(const q of torch)if(Math.abs(X-q)<.2)X=q+(X<q?-.2:.2);const st=Math.max(4,Math.ceil(len/.15));for(let q=0;q<=st;q++)l.push([X+Math.sin(q*1.1+D()*2)*.045+(D()-.5)*.03,q/st*len]);p.v.push({l,w:.7+.6*D(),s:D()*50})}}
    for(let i=cnt('m')*2;i>0;i--)p.m.push({x:side(),w:.12+.32*D(),h:.25+.75*D(),s:D()*99});
    const heaps=cnt('r');for(let i=0;i<heaps;i++){const x=side(),m=2+Math.floor(D()*4.5),low=D()<.2;for(let j=0;j<m;j++){const big=j?.05+.08*D()*D():.12+.09*D();p.r.push({x:x+(j?(D()-.5)*(.35+.5*D()):0),low,q:big,o:.01+.09*D(),brick:D()<.35,a:(D()-.5)*1.5,up:j>1&&D()<.3?.1:0,s:D()*99,d:D()})}}
    p.r.sort((a,b)=>b.o-a.o||a.up-b.up);return plans[id]=p}
  const planOf=(k,n)=>{const [s,u]=cur;return s?.l?.length?[plan(s,k,n),u]:[null,0]};
  const quad=(x,y,w,h)=>()=>g.rect(x,y,w,h), poly2=l=>()=>{l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  const on=(k,o,fn)=>{const s=SIDES[k],t=[-s[1],s[0]],[h,w]=half(k);plane([s[0]*(h+o)-t[0]*w,s[1]*(h+o)-t[1]*w,0],[t[0],t[1],0],[0,0,1],fn)};
  // a flat shape made solid, from o1 (far) to o0 (near)
  const solid2=(k,path,o0,o1,front,top,lw=1.2)=>{const N=Math.max(2,Math.ceil((o1-o0)/.018));for(let j=N;j>=0;j--)on(k,o0+(o1-o0)*j/N,f=>f.path(path,INK,lw*2));for(let j=N;j>0;j--)on(k,o0+(o1-o0)*j/N,f=>f.path(path,top,0));on(k,o0,f=>f.path(path,front,lw*.7))};
  const cols=lit=>{const [a1,b1,c1]=stone();return {front:mix(c1,b1,.3+.6*lit),top:mix(b1,a1,.55+.4*lit),lo:mix(c1,INK,.55),hi:mix(b1,a1,.7)}};
  // an odd lump: never round, never the same
  const lump=(x,y,q,a,s)=>{const m=5+Math.floor(rnd(s)*2),fl=.55+.35*rnd(s+1);const l=[];for(let j=0;j<m;j++){const w=a+j/m*PI*2+(rnd(s+j*3)-.5)*.55,R2=q*(.72+.45*rnd(s+j*7+2));l.push([x+Math.cos(w)*R2*1.15,Math.max(0,q*fl*.75+Math.sin(w)*R2*fl)])}return l.map(([p,z])=>[p,y+z])};
  const tilted=(x,y,w,h,a)=>{const c=Math.cos(a),s=Math.sin(a),l=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([p,q])=>[x+p*c-q*s,p*s+q*c]),m=Math.min(...l.map(p=>p[1]));return l.map(([p,z])=>[p,y+z-m])};
  function stones(k,l,zAt,u,C){for(const r of l){const drop=(1-u)*(1-u)*.9,q=r.q,z=zAt(r)+r.up+drop,f=mix(C.front,r.d<.5?C.lo:C.hi,.22*r.d+.04),L1=r.brick?tilted(r.x,z,q*1.15,q*.55,r.a*.55):lump(r.x,z,q,r.a,r.s);g.save();g.globalAlpha*=Math.min(1,u*3);solid2(k,poly2(L1),r.o,r.o+q*(r.brick?.7:.95),f,C.top,1.1);g.restore()}}
  // on the wall, behind the shade that sets it back: called from inside the wall's own drawing
  function wall(k,n,lit,HH,Q){const [p,u]=planOf(k,n);if(!p||u<.02)return;const C=cols(lit),kind=KIND();g.save();g.beginPath();Q.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.clip();const a0=g.globalAlpha;
    for(const m of p.m)on(k,0,f=>{const z=HH[Math.max(0,Math.min(5,Math.floor(m.x/(n/6))))]+.02,h=m.h*u,w=m.w;g.globalAlpha=a0*.5;f.path(()=>{g.moveTo(m.x-w,z);for(let j=0;j<5;j++){const x=m.x-w+w*2*j/5,d1=h*(.35+.65*rnd(m.s+j)),q=w*2/5;g.lineTo(x+q*.12,z-d1*.85);g.quadraticCurveTo(x+q*.4,z-d1*1.1,x+q*.62,z-d1*.8);g.lineTo(x+q,z-h*.15)}g.closePath()},SG===3?'#5e3620':SG===4?'#0a0f20':SG===2?'#123c40':'#33452e',0);g.globalAlpha=a0});
    for(const h of p.h){g.save();g.globalAlpha=a0*u;const pts=h.l.map(([x,y])=>kind==='rock'?poly2([[x+.02,y+.08],[x+h.w*.3,y-.04],[x+h.w*.8,y+.03],[x+h.w+.03,y+.2],[x+h.w*.65,y+.37],[x+.1,y+.32]].map(([a,b],j)=>[a+(rnd(h.s+j)-.5)*.08,b])):quad(x,y,h.w,.33)),all=()=>pts.forEach(q=>q());
      on(k,0,f=>{for(const q of pts)f.path(q,INK,3.2);for(const q of pts)f.path(q,C.hi,0);f.path(all,0,0);g.clip()});on(k,.15,f=>{f.path(all,mix(C.lo,INK,.6),1);if(kind==='plate')for(const y of [.12,.24])f.path(()=>{g.moveTo(h.box[0],h.box[1]+y);g.lineTo(h.box[2],h.box[1]+y+.05)},0,2.6,'#a5672c');if(kind==='panel')for(let j=0;j<3;j++)f.path(()=>{const x=h.box[0]+.12+j*.2;g.moveTo(x,h.box[1]);g.quadraticCurveTo(x+.12,h.box[1]+.2,x-.02,h.box[3])},0,1.6,j%2?'#5f8bff':'#35539c')});g.restore()}
    for(const l of p.l){const c=l.w/2,pts=[[-c,-.165],[c,-.165],[c,.165],[-c,.165]].map(([x,y])=>[l.x+c+x*Math.cos(l.a)-y*Math.sin(l.a),l.y+.165+x*Math.sin(l.a)+y*Math.cos(l.a)]);solid2(k,poly2(pts),-l.o*u-.002,0,mix(C.front,l.q<.5?C.lo:C.hi,.1+.22*l.q),C.top,1)}
    for(const c of p.c)on(k,0,f=>{const m=c.l.length-1,L1=c.l.map((q,j)=>[q,c.w*(1-j/m)*u]).slice(0,Math.max(2,Math.ceil(u*m)+1)),wedge=(a,b)=>()=>{L1.forEach(([q,w],j)=>g[j?'lineTo':'moveTo'](q[0]-w*a,q[1]));L1.slice().reverse().forEach(([q,w])=>g.lineTo(q[0]+w*b,q[1]));g.closePath()};
      g.globalAlpha=a0*.7;f.path(wedge(.4,1.7),C.hi,0);g.globalAlpha=a0;f.path(wedge(1,1),INK,1.1);for(const [j,...q] of c.br)if(j<L1.length)f.path(()=>{g.moveTo(...c.l[j]);q.forEach(e=>g.lineTo(...e))},0,1.1)});
    for(const b of p.b){const [x0,y0,x1,y1]=b.box,cx=(x0+x1)/2,wd=(x1-x0)/2+.13;for(const e of [0,1]){const cy=y0+(y1-y0)*(e?.74:.26),a=(e?-.6:1)*b.a+(e?.05:-.04),c=Math.cos(a),s=Math.sin(a),W2=wd*u*(e?.92:1.05),pts=[[-W2,-.07],[W2,-.055],[W2,.065],[W2-.05,.075],[-W2+.03,.07]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]);solid2(k,poly2(pts),-.05,-.005,kind==='brick'||kind==='rock'?mix('#80604a',C.front,.3):mix(C.front,C.hi,.5),kind==='brick'||kind==='rock'?mix('#b08a66',C.top,.3):C.top,1);on(k,-.05,f=>{for(const x of [-W2+.09,W2-.09])f.dot(cx+x*c,cy+x*s,.016,INK,0)})}}
    g.restore()}
  // over the wall's edge: rubble on top, moss, and what hangs down
  function edge2(k,n,lit,HH){const [p,u]=planOf(k,n);if(!p||u<.02)return;const C=cols(lit),z=x=>HH[Math.max(0,Math.min(5,Math.floor(x/(n/6))))];
    stones(k,p.r.filter(r=>!r.low),r=>z(r.x),u,C);stones(k,p.r.filter(r=>r.low).map(r=>({...r,o:-.02-r.q*.95,q:r.q*.8})),()=>0,u,C);
    tufts(k,p.m,z,u);strands(k,p.v,z,u)}
  function tufts(k,l,z,u){if(SG<3)for(const m of l){const x=m.x,c=plant();for(let j=0;j<4;j++){const X=x+(j-1.5)*m.w*.45,Z=z(X);on(k,.06,f=>f.path(()=>{const q=(.05+.05*rnd(m.s+j))*u;g.moveTo(X-q*1.5,Z);g.quadraticCurveTo(X-q*1.2,Z+q,X,Z+q*.9);g.quadraticCurveTo(X+q*1.3,Z+q,X+q*1.5,Z);g.quadraticCurveTo(X+q,Z-q*1.4,X,Z-q*.6);g.quadraticCurveTo(X-q,Z-q*1.5,X-q*1.5,Z);g.closePath()},j%2?c[0]:mix(c[0],INK,.2),1))}}}
  function strands(k,l,z,u,max=9){const s=SIDES[k],t=[-s[1],s[0]],[h,w]=half(k),at=(x,Z,o=-.02)=>P(s[0]*(h+o)+t[0]*(x-w),s[1]*(h+o)+t[1]*(x-w),Z),c=plant(),q=S1*.034;
    for(const v of l){const z0=z(v.l[0][0]),f=Math.min(1,max/(v.l.at(-1)[1]||1)),pts=[at(v.l[0][0],z0,.13),at(v.l[0][0],z0+.03,.02),...v.l.slice(1,Math.max(2,Math.ceil(u*v.l.length))).map(([x,y])=>at(x,z0-y*f))];
      for(const [m,col] of [[q*v.w+2.4*LWS(),INK],[q*v.w,v.s%2<1?c[0]:mix(c[0],INK,.22)]])shape(()=>{g.moveTo(...pts[0]);for(let j=1;j<pts.length-1;j++)g.quadraticCurveTo(...pts[j],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);g.lineTo(...pts.at(-1))},0,m,col);
      if(c[1])pts.forEach((p1,j)=>{if(j<1)return;const e=S1*(.085+.05*rnd(v.s+j)),d1=j%2?.55:2.6;leaf(p1[0],p1[1],e,d1+(rnd(v.s+j*3)-.5)*.8,rnd(v.s+j*5)<.5?c[1]:c[2]);if(rnd(v.s+j*9)<.3)leaf(p1[0],p1[1],e*.8,PI-d1+(rnd(v.s+j)-.5),c[2])});
      else{const [X,Y]=pts.at(-1);if(SG===4){glow(X,Y,S1*.18,'120,220,255',.6);shape(()=>g.arc(X,Y,S1*.025,0,7),c[2],.8)}else shape(()=>g.rect(X-S1*.03,Y-S1*.02,S1*.06,S1*.08),c[2],1)}}}
  // the walls hidden: what's left of them, a few low courses, stones and green along the back edge
  function stumps(){for(const k of [0,1,2,3]){const s=SIDES[k],c=s[0]*d[0]+s[1]*d[1];if(c>=-.001)continue;const n=half(k)[1]*2,[p,u]=planOf(k,n);if(!p||u<.02)continue;const lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),C=cols(lit),q=cur[0].n*7+k*5,H=j=>Math.max(0,Math.min(3,Math.round([1.3,1,.4,-.3,-.3,.4,1,1.3][j]+rnd(q+(j>>1))*2-.6+(rnd(q+j*3)-.5)*.8)));
    g.save();g.globalAlpha=Math.min(1,-c*4)*u;const m=8,bw=n/m,hs2=[];for(let j=0;j<m;j++)hs2.push(H(j));
    for(let row=0;row<3;row++)for(let j=0;j<m;j++){if(hs2[j]<=row)continue;const x=j*bw+(row%2?.05:0),v=rnd(q+row*9+j);solid2(k,quad(x,row*.19,bw-(row%2&&j===m-1?.05:0),.19),.02,.17,mix(C.front,v<.3?C.lo:C.hi,.2*v),C.top,1)}
    const z=x=>hs2[Math.max(0,Math.min(m-1,Math.floor(x/bw)))]*.19;stones(k,p.r,r=>z(r.x),u,C);tufts(k,p.m.filter(m=>z(m.x)>.1),z,u);strands(k,p.v.filter(v=>z(v.l[0][0])>.1),z,u,.5);g.restore()}}
  const on2=()=>!!cur[0]?.l?.length;
  // first in every frame: which wear is there, and how far along. hold(c) = draw with another one for a while (a small picture, the room next door), gives back what was there
  function begin(now){if(WK)return;cur=state(now);if(now-t0<MS+60)go()}
  const hold=c=>{const was=cur;cur=c;return was}, jump=()=>{from=to=it();t0=-9e9;cur=[to,1]};
  const level=(k,j,z)=>{const [p,u]=planOf(k,half(k)[1]*2);return p?z+(Math.max(.92,(j===2||j===3?z:Math.min(z,2.02))+p.t[j])-z)*u:z};
  const key=()=>on2()?[cur[0].l,cur[0].n,Math.round(cur[1]*30)].join():'';
  return {begin,hold,jump,on:on2,wall,edge:edge2,stumps,level,key}})();
// ==== END OF THE WALLS WEAR
// ==== THE ROOM NEXT DOOR: from one level into the next (Dec 29 2026; the sketch: sketches/level-walk.html). The wall on the right sinks and the next level's room slides in
// under the coins, which hop up and come down again on the same trays. WK = {t, ms, k, a, b}: k = that wall, a, b = the state before and after, both without obstacles. Any show() ends it
const soft=(u,a,b)=>{u=Math.max(0,Math.min(1,(u-a)/(b-a)));return u*u*(3-2*u)}, NONE=v=>({...v,hz:v.hz.map(()=>null),ice:v.ice.map(()=>0),fire:v.fire.map(()=>null),down:v.down.map(()=>false),held:-1,run:-1});
// a kept picture of one part of a room: its walls (without wall skip) with what's on them, only the signs (hidden walls), or its floor with special trays, padlocks and pools of honey
function layer(id,v,part,skip=-1){
  const o=[VW,walls,WL,WSKIP],sc=SCN.hold([v.scn,1]),dress=()=>{setRoom(VW.set,VW.paper,VW.base);TC.honey.splice(0,4,...GOO().slice(0,4))};VW=v;WL=part==='walls';WSKIP=skip;walls=WL;dress();
  try{keep('next'+id,id==='cave'?.6:1e9,[ang,BD,id==='cave'?CAVE.step():0,part,skip,v.set,v.ench,duoKey()].join(';'),()=>{if(part!=='signs')A.room();else if(v.set<5)SCN.stumps();if(part!=='floor'){if(v.gly)glyphs(performance.now());if(WL&&bees())hive();if(id==='cave')CAVE.cracked();return}
    dressedNow();for(const i of cells().slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b)))){if(!v.open[i])A.lock(i,performance.now());else if(v.ench[i])A.stand(v.ench[i],null,...pos(i),0,0);if(v.pool?.[i])BL.top(...pos(i),0,1)}})}
  finally{[VW,walls,WL,WSKIP]=o;SCN.hold(sc);dress()}}
// everything above the two back edges of the board: what's lower is behind the board
function behindBoard(){const l=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(a*NX*GAP/2,b*NY*GAP/2,0)),L=l.reduce((a,b)=>b[0]<a[0]?b:a),R1=l.reduce((a,b)=>b[0]>a[0]?b:a),B=l.reduce((a,b)=>b[1]<a[1]?b:a);
  g.beginPath();for(const p of [[-W,-H*2],[W*2,-H*2],[W*2,R1[1]],R1,B,L,[-W,L[1]]])g.lineTo(...p);g.closePath();g.clip()}
const backRight=()=>[0,1,2,3].find(k=>depth(...SIDES[k])<-.001&&SIDES[k][0]*r[0]+SIDES[k][1]*r[1]>0)??-1;
function nextDoor(now){ // draws floors and walls while it lasts
  if(!WK)return false;const u=Math.min(1,Math.max(0,(now-WK.t)/WK.ms)),{a:from,b:to,k}=WK,len=(k%2?NY:NX)*GAP+.3,[X0,Y0]=P(0,0,0),[X1,Y1]=P(SIDES[k][0]*len,SIDES[k][1]*len,0),X=X1-X0,Y=Y1-Y0,e=soft(u,.12,.92),other=[0,1,2,3].find(q=>q!==k&&depth(...SIDES[q])<0),at=(x,y,f)=>{g.save();g.translate(x,y);f();g.restore()};go();
  g.globalAlpha=soft(u,.1,.4);at(X*(1-e),Y*(1-e),()=>{layer('b',to,walls?'walls':'signs');layer('d',to,'floor')});
  g.globalAlpha=1-soft(u,.5,.85);at(-X*e,-Y*e,()=>{if(walls){layer('a',from,'walls',k);g.save();behindBoard();g.translate(0,soft(u,0,.35)*2.4*S1*KZ);layer('w',from,'walls',other);g.restore()}else layer('a',from,'signs');layer('c',from,'floor')});g.globalAlpha=1;
  for(const i of cells())if(VW.slots[i]?.length){const w=.05*(depth(...pos(i))/2+.7);ft[i]=footOf(i)+.5*soft(u,w,.2+w)*(1-soft(u,.8+w,.93+w))} // the coins in the back hop first
  if(u>.5&&!WK.half){WK.half=1;for(const q of ['set','base','paper','hall'])VW[q]=to[q]} // what's in the air belongs to the next room now
  if(u>.96&&!WK.down){WK.down=1;quake(.2)}
  return true}
// the Beekeeper's bees stay behind
function fadeBees(now){const u=1-soft((now-WK.t)/WK.ms,0,.25);if(u<=0){hum=[];return}g.save();g.globalAlpha=u;buzz(now);g.restore()}
// it's over, or you play on: the new room stands there at once. Its obstacles come with the show() that follows
function nextEnd(){if(!WK)return;VW={...WK.b,slots:VW.slots};WK=null;calm=true;SG=VW.set;SCN.jump();for(const k in kept)if(k.startsWith('next'))delete kept[k];if(W&&H)draw(performance.now())}
// ==== END OF THE ROOM NEXT DOOR
// ==== THE ROOM COMES DOWN (Dec 31 2026, Matt: a cavern collapse shows that you're losing, and that you've lost). VW.jam = how near the end is: 1 = two blocks left
// that take a coin, 2 = one, 3 = none. Cracks grow over the walls, rubble gathers at their foot and stones drop, all behind the board, so no number is ever covered.
// VW.fell = lost: the walls come down in slabs, a rock lands on every tray and knocks coins off, dust rolls over it. The card waits for `falling`.
// A new board or a revive mends it: the walls come up again and the rocks crumble. Reduced motion: cracks, rubble and the ruin, nothing that moves
const CAVE=(()=>{
  const CARDMS=1300,MEND=480,SLABS=5,clamp=u=>Math.max(0,Math.min(1,u)),back=k=>SIDES[k][0]*d[0]+SIDES[k][1]*d[1]<-.03,stone=()=>temple&&SG!==1?ST.F[1]:HALL[1],dusty=()=>rgb(stone()[0]).map(v=>Math.round(v+(225-v)*.3)).join();
  let pend=null,jam=0,lv=0,next=0,rum=0,far=[],nextFar=0,drops=[],puffs=[],loose=[],fall=null,mend=null,seen=false;
  // an odd stone with flat faces, lit from above; roll turns it
  function stoneAt(X,Y,q,s,roll=0,al=1){const [a,b,c]=stone(),n=6+Math.floor(rnd(s)*2),l=[...Array(n).keys()].map(j=>{const w=roll+(j+.35*(rnd(s+j*3)-.5))/n*6.283,m=q*(.82+.3*rnd(s+j*7+2));return [X+Math.cos(w)*m,Y+Math.sin(w)*m*.86]}),C0=[X+q*.12,Y-q*.2];
    g.save();g.globalAlpha*=al;poly(l,mix(b,c,.2),Math.min(5,1.6+q*.09));l.forEach((p,j)=>{const e=l[(j+1)%n],w=Math.atan2((p[1]+e[1])/2-Y,(p[0]+e[0])/2-X),u=.5-.42*Math.sin(w)+.12*Math.cos(w);poly([p,e,C0],u>.5?mix(b,a,clamp((u-.5)*2.6)):mix(c,b,clamp(u*1.7)),0)});poly(l,0,q>9?1.5:1);g.restore()}
  // where along wall k something lies: u from 0 to 1, o = how far into the room
  const foot=(k,u,o)=>{const s=SIDES[k],[h,w]=half(k);return [s[0]*(h-o)-s[1]*w*(u*2-1),s[1]*(h-o)+s[0]*w*(u*2-1)]};
  const CR=[.07,.93,.2,.82,.32,.7]; // the middle of a wall stays free, for its sign
  function cracks(k,much){if(SG===5||much<=0)return;const n=half(k)[1]*2,HH=temple&&SG!==1?tops(k):null;ofWall(k,f=>CR.forEach((c,j)=>{const u=clamp(much*2.6-j*.8);if(!u)return;const s=k*31+j*7,x0=c*n,z0=(HH?HH[Math.min(5,Math.floor(c*6))]:HIGH)-.02,len=(.75+.9*rnd(s))*u,m=7,l=[];
    let x=x0;for(let i=0;i<=m;i++){l.push([x,z0-len*i/m]);x=Math.max(.04,Math.min(n-.04,x+(rnd(s+i)-.5)*.24));if(c<.5?x>n*.36:x<n*.64)x=c<.5?n*.36:n*.64}
    const w=S1*(.04+.025*rnd(s+9));ln(f,pathOf(l.map(([p,z])=>[p+.028,z-.008])),1.6/LWS(),mix(stone()[1],stone()[0],.8));l.slice(1).forEach((p,i)=>ln(f,pathOf([l[i],p]),(w*(1-i/m*.75)+1)/LWS(),INK));if(u>.5)for(const i of [2,4]){const e=rnd(s+i)<.5?-1:1;ln(f,pathOf([l[i],[l[i][0]+e*.1,l[i][1]-.09],[l[i][0]+e*.14,l[i][1]-.2]]),(w*.45+.6)/LWS(),INK)}}))}
  function heap(k,much){for(let j=0;j<16;j++){const u=clamp(much*8-j*.5);if(!u)continue;const s=k*19+j*5,e=rnd(s)<.5?rnd(s+1)*.42:1-rnd(s+1)*.42,q=(.07+.13*rnd(s+2)*(j%3?.7:1.2))*u,[x,y]=foot(k,e,.05+.07*rnd(s+3)),[X,Y]=P(x,y,q*.6);stoneAt(X,Y,q*S1,s)}}
  const puff=(x,y,z,q,ms=700,wait=0)=>puffs.push({x,y,z,q,t:performance.now()+wait,ms});
  function dust(now){puffs=puffs.filter(p=>now<p.t+p.ms);const c=dusty();for(const p of puffs){const u=(now-p.t)/p.ms;if(u<0)continue;for(let j=0;j<4;j++){const w=j*1.6+p.x*3+p.y,m=p.q*(.25+.5*Math.sqrt(u)),[X,Y]=P(p.x,p.y,p.z+.3*u*p.q),A1=X+Math.cos(w)*m*S1,B1=Y+Math.sin(w)*m*S1*.5,R2=S1*p.q*(.4+.6*Math.sqrt(u)),G2=g.createRadialGradient(A1,B1,0,A1,B1,R2),al=.42*(1-u)**1.4*Math.min(1,u*8);
    G2.addColorStop(0,`rgba(${c},${al})`);G2.addColorStop(.55,`rgba(${c},${al*.6})`);G2.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G2;g.fillRect(A1-R2,B1-R2,R2*2,R2*2)}}}
  // while you're losing: a stone comes loose now and then
  function stones(now){const vis=[0,1,2,3].filter(back);
    if(jam&&!fall&&!still.matches&&vis.length&&a.wake()){if(now>next){next=now+[0,1500,800,380][jam]*(.6+.8*Math.random());const k=vis[Math.floor(Math.random()*vis.length)],u=Math.random();
        drops.push({k,u:u<.5?u*.8:1-(1-u)*.8,q:(.05+.035*jam)*(.7+.7*Math.random()),s:Math.random()*99,t:now,e:Math.random()<.5?-1:1,o:.05+.08*Math.random()})}
      if(jam>1&&now>rum){if(rum){quake(jam>2?.2:.08);rum0=now}rum=now+(jam>2?2600:5200)*(.8+.4*Math.random())}}
    drops=drops.filter(p=>now<p.t+2300);
    for(const p of drops){const t=now-p.t,F=430;if(t>=F&&!p.hit){p.hit=1;const [x,y]=foot(p.k,p.u,p.o);puff(x,y,.05,.16+p.q*1.4,520)}
      const b=clamp((t-F)/260),b2=clamp((t-F-260)/150),z=t<F?3.3*(1-(t/F)**2):b<1?.28*4*b*(1-b):.07*4*b2*(1-b2),go1=.055*(b+b2*.35)*p.e,[x,y]=foot(p.k,Math.max(.02,Math.min(.98,p.u+go1)),p.o),[X,Y]=P(x,y,z+p.q*.6);stoneAt(X,Y,p.q*S1*(1-clamp((t-1900)/400)),p.s,t/F*2.4*p.e*(t<F?1:0)+(t<F?0:(2.4+(b+b2*.4)*2.2)*p.e),clamp(t/90))}
    if(lv>1.2&&!still.matches&&!fall)for(const k of vis)for(const [j,c] of [CR[2],CR[5]].entries()){const c1=dusty();for(let i=0;i<9;i++){const u=(tm*1.15+i/9+rnd(i+k))%1,[x,y]=foot(k,c+(rnd(i*3+j)-.5)*.02*(1+u*2),.05),[X,Y]=P(x,y,1.75*(1-u*u));g.fillStyle=`rgba(${c1},${.75*clamp(lv-1.2)*(1-u*.6)})`;const q=S1*.017*(1+rnd(i));g.fillRect(X-q,Y-q,q*2,q*2.6)}}}
  // big rocks falling through the dark behind the whole room, the only place that stays open when every pile is high. Drawn before the room, so it covers them
  function sky(now){if(VW.door!=null||VW.prizes||WK||still.matches)return;const lost=fall&&now<fall.t+1000&&now>fall.t;
    if((jam&&!fall||lost)&&a.wake()&&now>nextFar){nextFar=now+(lost?55:[0,650,300,150][jam]*(.6+.8*Math.random()));const near=Math.random();far.push({x:Math.random(),q:(.09+.17*near)*(lost?1.5:.75+.2*jam),n:near,s:Math.random()*99,t:now,ms:1250-450*near,w:(Math.random()-.5)*7})}
    far=far.filter(p=>now<p.t+p.ms);if(far.length)go();const deep=mix(stone()[1],stone()[2],.3);
    for(const p of far.sort((a,b)=>a.n-b.n)){const u=(now-p.t)/p.ms,Y=-S1*.4+(H+S1*.8)*(u*u*.75+u*.25),X=p.x*W,q=p.q*S1,G2=g.createLinearGradient(0,Y-q*7,0,Y),c=dusty();G2.addColorStop(0,`rgba(${c},0)`);G2.addColorStop(1,`rgba(${c},.2)`);g.fillStyle=G2;g.beginPath();g.moveTo(X-q*.25,Y-q*7);g.lineTo(X+q*.25,Y-q*7);g.lineTo(X+q*.85,Y);g.lineTo(X-q*.85,Y);g.closePath();g.fill();stoneAt(X,Y,q,p.s,p.w*u,.75+.25*p.n)}}
  // ---- the end
  function start(now,quiet){const l=cells().filter(i=>!VW.gone?.[i]).sort((p,q)=>rnd(p*7+3)-rnd(q*7+3)),lead=Math.max(0,...fly.map(f=>f.t+f.ms-now))+120,t=quiet?-9e9:now+lead;drops=[];if(quiet)puffs=[];loose=[];mend=null;
    fall={t,hits:l.map((i,j)=>{const n=VW.slots[i]?.length||0;return {i,t:t+330+j*560/Math.max(1,l.length-1),q:.24+.2*rnd(i+4),s:i*13+5,keep:Math.min(n,Math.floor(n*(.25+.35*rnd(i+8)))),dx:(rnd(i+20)-.5)*.2,dy:(rnd(i+30)-.5)*.2}}),
      small:[...Array(NX*NY+5).keys()].map(j=>({x:(rnd(j+50)-.5)*NX*GAP,y:(rnd(j+70)-.5)*NY*GAP,t:t+420+rnd(j+90)*620,q:.09+.1*rnd(j+11),s:j*9+2}))};
    if(!quiet){for(const [w,q] of [[0,1],[420,1],[820,.8]])setTimeout(()=>fall?.t===t&&quake(q),lead+w);
      for(let j=0;j<7;j++)puff((rnd(j+1)-.5)*NX*GAP,(rnd(j+5)-.5)*NY*GAP,.3,1.5,1500,lead+560+j*70)}}
  // the board as it lies now: what a rock has hit has fewer coins
  const view=v=>{if(!fall)return v;const now=performance.now(),s=v.slots.slice();for(const h of fall.hits)if(now>=h.t&&s[h.i])s[h.i]=s[h.i].slice(0,h.keep);return {...v,slots:s,caps:null,held:-1,run:-1}};
  function hit(h){h.done=1;const [x,y]=pos(h.i),c=(VW.slots[h.i]||[]),z=zOf(h.i),was=fall.cs?.[h.i]||c;puff(x,y,z+.3,.75,800);
    was.slice(h.keep).slice(-3).forEach((v,j)=>{if(a.hidden(v)||a.key(v))return;const w=Math.atan2(y,x)+(rnd(h.i*5+j)-.5)*2.4,m=1.7+1.6*rnd(h.i+j*3);loose.push({v:face(v),x,y,z:z+(h.keep+j)*T+.2,vx:Math.cos(w)*m,vy:Math.sin(w)*m,vz:2.4+1.8*rnd(h.i*3+j),w:(6+5*rnd(j+h.i))*(j%2?1:-1),th:0,ax:w+1.571})})}
  function coins(dt){const X=NX*GAP/2+.05,Y=NY*GAP/2+.05;for(const c of loose){c.vz-=16*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;c.th+=c.w*dt;if(c.z<.1&&c.vz<0&&Math.abs(c.x)<X&&Math.abs(c.y)<Y){c.z=.1;c.vz*=-.42}}loose=loose.filter(c=>c.z>-3.2)}
  const coin1=c=>{g.save();g.globalAlpha*=clamp((c.z+3)/1.4);tumble(c.v,c.x,c.y,c.z,Math.cos(c.ax),Math.sin(c.ax),c.th);g.restore()};
  // the two back walls, each in slabs with torn edges that sink behind the board, one after another; a stump of each stays
  let rum0=-9e9;const sagTo=()=>.2*clamp((lv-1)/2)**1.3;
  function wallsDown(now,u0,SAG=sagTo()){for(const k of [0,1,2,3])if(back(k)){const s=SIDES[k],[h,w]=half(k),n=w*2,pt=(x,z)=>P(s[0]*h-s[1]*(x-w),s[1]*h+s[0]*(x-w),z),edge=(j,i)=>j<=0?-.4:j>=SLABS?n+.4:j*n/SLABS+(rnd(k*9+j*5+i*3)-.5)*.3;
    const HH=temple&&SG!==1?tops(k):null,top=x=>HH?HH[Math.max(0,Math.min(5,Math.floor(x/n*6)))]:HIGH,tilt=still.matches?0:clamp((rum0+420-now)/420)*Math.sin(now/22)*.012;
    for(let j=0;j<SLABS;j++){const v=fall?clamp((now-fall.t-90-rnd(k*3+j)*430)/460):0,sg=SAG*(.35+1.1*rnd(k*5+j*3+1)),e=v*v*u0,down=sg*u0+e*(1.85-.55*rnd(k*7+j*3)-sg),[X,Y]=pt((j+.5)*n/SLABS,0),l=[],side=q=>[...Array(6).keys()].map(i=>[edge(q,i),i*.55-.02]),A1=side(j),B1=side(j+1);l.push(...A1,...B1.slice().reverse());
      g.save();behindBoard();g.translate(X,Y+down*S1*KZ);g.rotate((rnd(k+j*7)-.5)*(.3*e+sg*.55*u0)+tilt*(j%2?1:-1));g.translate(-X,-Y);g.beginPath();l.forEach((p,i)=>i?g.lineTo(...pt(...p)):g.moveTo(...pt(...p)));g.closePath();g.clip();layer('cave',VW,'walls');
      for(const [q,L] of [[j,A1],[j+1,B1]])if(q>0&&q<SLABS){g.beginPath();for(const [x,z] of L){const h1=top(q===j?x+.01:x-.01);g.lineTo(...pt(x,Math.min(z,h1)));if(z>h1)break}g.strokeStyle=INK;g.lineWidth=1.5+S1*.035*clamp(sg*5+e);g.stroke()}g.restore()}}}
  let lastT=0;
  const much=()=>fall||mend?1:Math.pow(Math.round(lv*8)/24,.8);
  return {step:()=>fall||mend?99:Math.round(lv*8),cracked(){for(const k of [0,1,2,3])if(back(k))cracks(k,much())}, // the cracks are in the kept picture of the walls: ten slabs are cut from it every frame
    show(v,jump){const now=performance.now(),j=v.fell?3:v.jam||0;if(v.fell)v.caps=null; // no light round what lies in ruins
      if(v.fell&&!fall){const q=jump||still.matches;if(!q&&!VW.fell)seen=false;else seen=true;pend={quiet:q,cs:VW.slots.map(s=>s.slice())}}
      else if(!v.fell&&(fall||pend)){pend=null;if(fall&&!still.matches){mend={t:now,f:fall};far=[];for(const h of fall.hits)puff(...pos(h.i),.35,.6,650)}fall=null;loose=[];lv=0}
      if(j>jam&&!jump&&!v.fell){quake([0,.25,.4,.6][j]);rum=now+3500;next=now+80}if(jump&&!v.fell){drops=[];lv=j}jam=j},
    view,
    down:()=>!!(fall||mend||lv>1&&VW.door==null&&!VW.prizes),sky,
    // ms until the card may come; skip() = now
    get falling(){return seen||still.matches?0:pend?CARDMS:fall?Math.max(0,fall.t+CARDMS-performance.now()):0},skip(){seen=true},
    // floor and walls while they're down
    room(now){const w=walls;walls=false;try{A.room()}finally{walls=w}if(!w)return;const f=fall;if(mend)fall??=mend.f;try{wallsDown(now,mend?1-ease3(clamp((now-mend.t)/MEND)):1,mend?.2:sagTo())}finally{fall=f}},
    begin(now){const dt=Math.min(.25,Math.max(0,(now-lastT)/1000));lastT=now;if(pend){const p=pend;pend=null;start(now,p.quiet);fall.cs=p.cs}
      if(mend&&now>mend.t+MEND)mend=null;const to=fall?3:jam;if(lv!==to){lv=still.matches?to:lv<to?Math.min(to,lv+dt*2.2):Math.max(to,lv-dt*3);go()}
      if(fall){for(const h of fall.hits)if(!h.done&&now>=h.t){if(now-h.t>500)h.done=1;else hit(h)}for(let q=dt;q>0;q-=.03)coins(Math.min(q,.03));if(now<fall.t+2200||loose.length)go()}
      if(mend||puffs.length||drops.length)go()},
    // behind the board
    back(now){if(VW.door!=null||VW.prizes||WK||VW.pick!==null)return;const m=Math.pow(lv/3,.8);if(m>0)for(const k of [0,1,2,3])if(back(k)){if(walls&&!fall&&!mend&&lv<=1)cracks(k,m);heap(k,m)}
      stones(now);for(const c of loose)if(c.z<0&&depth(c.x,c.y)<0){g.save();behindBoard();coin1(c);g.restore()}},
    items(items,now){for(const c of loose)if(c.z>=0||depth(c.x,c.y)>=0)items.push([depth(c.x,c.y)+(c.z<0?2:.3),()=>coin1(c)]);const f=fall||mend?.f;if(!f)return;const e=mend?1-clamp((now-mend.t)/(MEND*.7)):1;if(e<=0)return;
      for(const h of f.hits){const t=now-h.t,[x,y]=pos(h.i),L=230;if(t<-L)continue;const u=clamp((t+L)/L),b=clamp(t/200);items.push([depth(x,y)+.5,()=>{const z=fall?topZ(h.i):zOf(h.i)+h.keep*T,q=h.q*e,[X,Y]=P(x+h.dx,y+h.dy,z+q*.62+(1-u*u)*3.4+.09*4*b*(1-b));stoneAt(X,Y,q*S1,h.s,h.s+(u-1)*2+b*.35)}])}
      for(const p of f.small){const t=now-p.t,L=230;if(t<-L)continue;const u=clamp((t+L)/L),b=clamp(t/180),i=cells().find(i=>{const [x,y]=pos(i);return Math.abs(x-p.x)<=GAP/2&&Math.abs(y-p.y)<=GAP/2});items.push([depth(p.x,p.y)+.35,()=>{const [X,Y]=P(p.x,p.y,p.q*.6*e+(1-u*u)*3.4+.14*4*b*(1-b));if(i!=null)stoneAt(X,Y,p.q*S1*e,p.s,p.s+(u-1)*3+b*.6)}])}},
    front:now=>dust(now)}})();
// ==== END OF THE ROOM COMES DOWN
const pics={};
// the items as solid objects and what they do in the room: items.js. It draws with what's handed over here
const IT=window.makeItems?.({P,KY,KZ,T,ALL,pos,zOf,topZ,depth,glow,shape,star,flame,skull,big,rnd,gemOf,GEMS,TC,PAL,RAIN,face,same,coin:coinOf,floorPlane,cv,go:()=>go(),run:a.run,bits:(i,c)=>bits.push({i,t:performance.now(),z:.3,c}),A:()=>A,still:()=>still.matches,
  vars:()=>({g,S1,ox,oy,d,r,ang,VW,tm,hk,temple,INK,burst,pop}),aside:(ctx,o,fn)=>aside(ctx,()=>{W=H=o.w;S1=o.s;ox=oy=o.w/2;ang=Math.PI/4;tm=.4;aim();fn()})});
// a picture of one coin, cut to the coin; COINPIC = which coin stands for its kind in the shop and the Guide
const COINPIC={lucky:1002,twin:2005,bomb:4003,seed:5001,lead:6002,mimic:7000,copper:8006,wild:9000,ghost:13002};
function coinPic(raw){const id='c'+raw;if(pics[id])return pics[id];const c=document.createElement('canvas');c.width=c.height=144;aside(c.getContext('2d'),()=>{S1=164;ox=72;oy=86;ang=Math.PI/4;aim();coinOf(raw,0,0,0)});return pics[id]=c.toDataURL()}
// a sign by itself, for the box that explains it: lit, or the dull carving (n = the Storm's filled rooms)
function signPic(e,up,n){const id=['g',e,up?1:0,n].join();if(pics[id])return pics[id];const c=document.createElement('canvas');c.width=c.height=144;const x=c.getContext('2d'),{l,o}=glyPath(e,e==='bat'?Math.min(3,n):0),col=up?LIMITS[e]?'#cdb8ff':'#ffd257':'#8a7db0';
  x.fillStyle='rgba(255,255,255,.09)';x.beginPath();x.roundRect(0,0,144,144,22);x.fill();x.translate(72,72);x.scale(54,-54);x.strokeStyle=x.fillStyle=col;x.lineWidth=GLYL;x.stroke(l);x.fill(o);return pics[id]=c.toDataURL()}
const tint=v=>temple?[gemOf(v)[0],'#1c0d24',gemOf(v)[2]]:[PAL[(v-1)%PAL.length][0],'#4a0f16',PAL[(v-1)%PAL.length][2]];
return {
  coin:coinPic,sign:signPic,object:k=>COINPIC[k]?coinPic(COINPIC[k]):IT?.has(k)?IT.object(k):'',act:(k,i,j)=>IT?.act(k,i,j)||0,itemAt:t=>{IT?.at(t);go()},
  tint,turn,size,go,
  // the Maw on tray i bites coin c off its pile, in `wait` ms, and the boulder: from trap a to tray b. Both return when it hits, in ms from now
  bite(i,c,wait=0){if(still.matches)return 0;bitK[i]=gemOf(face(c));work(i,wait);go();return wait+WORKMS.maw*.33},
  boulder(a,b){if(still.matches)return 0;const t=performance.now()+110;sunkT={[a]:t-110};bld={t,a,b,top:topZ(b)};wreck={t:t+DROP+ROLL,i:b,z:topZ(b)};setTimeout(()=>bld&&quake(.6),110+DROP);go();return 110+DROP+ROLL},
  setLook(t,paper){temple=t;A=t?TEMPLE:PLAIN;Object.assign(C,t?TC:MC);INK=t?'#1c0d24':'#4a0f16';LW=t?LINE_W:1;PAPER=paper;for(const k in pics)delete pics[k];go()},
  // a new picture of the board. v: the state; keep: trays still playing their last merge; add: new coins per tray, and how they arrive
  show(v,keep,add,kind){nextEnd();warned(v.warn);if(bld){bld=null;if(wreck)wreck.t=Math.min(wreck.t,performance.now())} // you're ahead of the boulder: it has hit
    if(IT?.shown(VW,v)){keep=[];add={}}
    const now=performance.now(),old=VW,jump=!old.slots.length||old.bare!==v.bare||kind==='in'&&v.slots.every((s,i)=>(add[i]||0)>=s.length);
    if(!old.slots.length)keep=[];for(const i of keep)for(const k of ['slots','ench','hz','ice','fire','rb','tt'])v[k][i]=old[k][i];
    v.low=!!v.duo?.some(Boolean); // the switches need room under the board; the blocks keep their full depth, so on a short screen the room is drawn smaller
    if(v.door!=null){v.ench=v.ench.map(()=>'');v.hz=v.hz.map(()=>null);v.open=v.open.map(()=>false)} // at the door the room is empty, so nothing stands in front of it
    if(v.prizes){v.ench=v.ench.map(()=>'');v.hz=v.hz.map(()=>null)} // plain trays under the prizes
    if(temple&&!still.matches&&old.slots.length&&old.set!==v.set&&(old.set>6||v.set>6)&&cv.width&&a.wake()){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);creep={c,t:now,out:v.set<7,line:SETS[v.set]?.line}}
    if(v.hz.some(h=>h?.t==='plinth')&&(jump||!old.hz.some(h=>h?.trap||h?.t==='plinth')))tback=backs();
    if(jump||still.matches){boltT={};loose=[]}else for(const i of ALL){const p=old.hz[i],n=v.hz[i],m=n&&p&&n.t===p.t?n.next||0:0;if(m&&!p.next||n?.next&&p?.t!==n.t)boltT[i]=now;if(p?.next>m&&(kind==='mg'||v.wear))for(let k=m;k<Math.min(8,p.next);k++)loose.push({i,n:k,h:p,t:now})}
    if(jump){rots={};caves={}}else if(!still.matches)for(const i of ALL)if(old.hz[i]?.t==='decay'&&old.hz[i].d>2&&v.hz[i]?.t==='decay'&&!v.hz[i].d){caves[i]=now;rots[i]=0;quake(.3)} // the third move: it comes back a number lower
    if(kind==='mg'&&!jump)shock(old,v,add,keep);
    CAVE.show(v,jump);VW=v;if(v.door!=null&&old.door==null)faceDoor();for(const i of ALL)if(i===v.held||old.slots[i]?.length!==v.slots[i]?.length)settle(i);if(jump){fly=[];waves=[];leaps=[];thumps=[];flips={};fresh={};ft.length=0;lifts.fill(0);tar={};tarNew=true}for(const i of ALL)if(i!==v.held&&old.slots[i]?.length!==v.slots[i]?.length)lifts[i]=0;CAP=v.cap||10;if(v.bare?grid(2,2,3):grid(v.cols||3,v.rows||3,v.cols||3)){fly=[];pop={};shake={};squash={};feed={};works={};roll={};burst=[];bits=[];rz.length=0;size()} // another board: nothing of the old one plays on
    if(!!old.low!==v.low&&W)size();
    if(bees())swarm(now);
    for(const i in roll)if(jump||v.slots[i].length<=roll[i].n||v.slots[i].slice(0,roll[i].len).some((x,j)=>x!==old.slots[i][j]))delete roll[i]; // the pile has become another one
    if(!jump&&!still.matches)for(const k in v.rolled)if(!keep.includes(+k)&&v.slots[k].length>v.rolled[k]){roll[k]={n:v.rolled[k],len:v.slots[k].length-(add[k]||0),t:now};work(+k)}
    if(!jump&&(kind==='mg'||kind==='in'))glyphUsed(kind,add,now);
    if(!jump)for(const i of ALL){const e=v.ench[i],n=add[i];if(!n||keep.includes(i))continue; // Mint and Forge at a merge, the Magnet when a deal matches its top coin
      if(kind==='mg'?squash[i]&&(e==='gold'||e==='forge'):kind==='in'&&e==='magnet'&&old.slots[i]?.length&&same(v.slots[i].at(-1),old.slots[i].at(-1)))work(i)}
    for(const i of ALL)if(squash[i]&&!keep.includes(i))delete squash[i];
    const across=i=>{const [x,y]=pos(i);return x*r[0]+y*r[1]+(x*d[0]+y*d[1])*.3},sweep=kind==='in'?Object.keys(add).map(Number).filter(i=>add[i]&&!keep.includes(i)).sort((p,q)=>across(p)-across(q)):[]; // a deal lands across the room, left to right
    if(!still.matches)for(const k in add){const i=+k,c=v.slots[i],n=add[i];if(keep.includes(i)||!n)continue;
      if(kind==='in'&&v.ench[i]==='under'&&!jump&&old.slots[i]?.length&&c.length===old.slots[i].length+n){feed[i]={k:n,t:now+150,ms:420};work(i);continue} // Underneath: they come up from below and lift the pile
      if(kind==='in'){const z=zOf(i),w=sweep.length>1?sweep.indexOf(i)/(sweep.length-1)*150:0,late=roll[i]?ROLLMS-120:0,rest=temple&&!rigid(i)&&!dressed1(c.at(-1))&&!late?300:0;for(let j=0;j<n;j++){const p=c.length-n+j,q=z+p*T*hk;fly.push({c:c[p],k:j,b:i,p:[...pos(i),q+2.6],q:[...pos(i),q],t:now+w+j*42+late,ms:250,drop:1,wait:1,tilt:1+(i*2.4+j*1.7)%6,...(rest&&j===n-1?{rest}:{})});if(!late)thumps.push({i,a:.13,t:now+w+j*42+250})}}
      else{pop[i]=now;if(kind==='mg'&&temple&&fresh[i]!==now)burst.push({i,t:now,v:face(c.at(-1)),z:topZ(i)})}}
    go()},
  moved(f,t,n,h){if(still.matches||!ALL.includes(t))return;for(const b of hum)if(b.i===t)b.t=-9e9; // you're ahead of the bee: that tray is full at once
    const now=performance.now(),c=VW.slots[t],z=zOf(t),A0=!ALL.includes(f)?[d[0]*2.4,d[1]*2.4]:pos(f),h0=!ALL.includes(f)?0:topZ(f)+n*T*hk,[qx,qy]=pos(t);
    const w=carry(f,t,n,A0,h0-n*T*hk+.32);for(let j=0;j<n;j++){const p=c.length-n+j;fly.push({c:c[p],k:j,b:t,p:[...A0,0],q:[qx,qy,0],t:now,ms:CARRYMS,w,in:[j<n-1,j>0&&same(c[p-1],c[p]),j<n-1&&same(c[p+1],c[p])]})}thumps.push({i:t,a:.1,t:now+CARRYMS});if(ALL.includes(f))lifts[f]=0;go()},
  // a finished level's coins are handed in: [tray, place in the pile, coin]. They rise out of the room and are gone
  left(list){if(still.matches)return;const now=performance.now();list.forEach(([i,k,c],n)=>{const z=zOf(i)+k*T*hk;fly.push({c,k,b:-1,out:1,p:[...pos(i),z],q:[...pos(i),z+2.4],t:now+300+Math.min(n,12)*45,ms:620})});go()},
  // Echo's free coin and Spring's throw: [from, to, coins]
  thrown(list){if(still.matches)return;const now=performance.now(),used={};for(const [f,t,n] of list){const c=VW.slots[t],z=zOf(t),k0=used[t]||0;used[t]=k0+n;for(let j=0;j<n;j++){const p=c.length-1-k0-j;if(p<0)continue;fly.push({c:c[p],k:j,b:t,p:[...pos(f),topZ(f)],q:[...pos(t),z+p*T*hk],t:now+120+j*70,ms:480})}}go()},
  rotMs:ROTMS+DARKMS, // how long a Decay tray needs from the last coin landing until its pile bursts out a number lower
  landing(i){const now=performance.now();return Math.max(0,...fly.filter(f=>f.b===i).map(f=>f.t+f.ms-now))}, // ms until the last coin on its way to tray i is down
  quake,
  squash(i,lead,ms){if(!still.matches){squash[i]={t:performance.now()+lead+Math.max(0,ms-lead-260),ms:260};go()}},
  // a merge into the run's highest number: the pile slams down into m coins instead of sinking. Returns how long until it hits (then show() must follow), 0 = not here
  slam(i,lead,m){if(still.matches||!temple||m<1||rigid(i))return 0;settle(i);const now=performance.now();squash[i]={t:now+lead+SLAMMS,ms:1,slam:{t:now+lead,m}};go();return SLAMMS},
  // the level is done: the piles jump one after another round the room, and the coins that met the goal ([tray, how many lie on top]) turn a somersault in their turn. Then all jump at once. Returns ms until that
  done(goals){if(still.matches||!temple)return 0;const now=performance.now(),G=Object.fromEntries(goals),round=i=>{const [x,y]=pos(i);return Math.hypot(x,y)<.1?9:(Math.atan2(x*d[0]+y*d[1],x*r[0]+y*r[1])+Math.PI*2.01)%(Math.PI*2)};let end=0;
    const l=cells().filter(i=>VW.open[i]&&VW.slots[i].length&&!rigid(i)).sort((p,q)=>round(p)-round(q));
    l.forEach((i,k)=>{const t=now+k*28,c=VW.slots[i],n=Math.min(TOP3,G[i]||0),ok=n&&!c.slice(-n).some(dressed1);settle(i);if(ok){flips[i]={t,ms:420,n,v:face(c.at(-1))};thumps.push({i,a:.13,t:t+420})}else leaps.push({i,t,a:i in G?.42:.26});end=Math.max(end,k*28+(ok?420:300))});
    for(const i of l)leaps.push({i,t:now+end,a:.15});if(l.length)setTimeout(()=>dip1(1.4),end);go();return end},
  feed(f){const now=performance.now();for(const i in f)if(f[i])feed[i]={k:f[i],t:now};go()},
  shake(i,wait=0){if(ALL.includes(i)&&!still.matches){shake[i]=performance.now()+wait;go()}},
  work(i,wait){if(ALL.includes(i)){work(i,wait);go()}}, // a special tray does its thing (the Safe, when a deal passes it by)
  bits(i,c){if(!still.matches){bits.push({i,t:performance.now(),z:topZ(i)*.5+.2,c});go()}},
  focus(i){focus=i;go()},
  trayAt:k=>cells().find(i=>keyAt(i)===k)??-1, // the tray that lies where key k is
  hit(cx,cy){const b=cv.getBoundingClientRect();return pick(cx-b.left,cy-b.top)[0]}, // the tray at a place on the page (the builder)
  // one coin, and a small picture of a whole room (the builder's list). v.only = trays without room or background, that much space above the floor (sketches/inventory.html); v.ang = turned
  coinPic,
  snap(v,w,h,look){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const was=[temple,A,INK,{...C}];
    aside(c.getContext('2d'),()=>{g.scale(2,2);W=w;H=h;VW=v;CAP=v.cap;grid(v.cols,v.rows,v.cols);walls=!v.only;ang=v.ang??Math.PI/4;tm=.4;if(v.only||v.full)BD=FULL;const up=v.only||HIGH,m=(NX+NY)*GAP/Math.SQRT2,all=m*KY+(up+BD+.12)*KZ;S1=Math.min((w-4)/m,(h-4)/all);ox=w/2;oy=(h-all*S1)/2+(up*KZ+m*KY/2)*S1;aim();
      temple=look;A=look?TEMPLE:PLAIN;Object.assign(C,look?TC:MC);INK=look?'#1c0d24':'#4a0f16';setRoom(v.set,v.paper,v.base);const D=kept.room;delete kept.room;
      TC.honey.splice(0,4,...GOO().slice(0,4));try{if(v.only)plainSides(),cells().forEach(i=>floorPlane(...pos(i),0,f=>A.tile(i,f,false)));else A.back(),A.room();dressedNow();cells().slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>v.gone[i]?0:v.open[i]?pile(i,0):A.lock(i,0))}finally{kept.room=D;if(!D)delete kept.room}});
    [temple,A,INK]=was;Object.assign(C,was[3]);setRoom(VW.set,VW.paper,VW.base);return c.toDataURL()},
  prizeTaken,get moving(){return !!WK},
  // lost: ms until the ruin is down and the card may come; fallen() = don't wait for it
  get falling(){return temple&&W&&H?CAVE.falling:0},fallen:()=>CAVE.skip(),
  // from the board as it is (a) to the next level (b), both as show() gets them. True = it plays; the next show() ends it
  next(a,b,ms){aim();const k=backRight();if(k<0||still.matches||!temple||!W||a.bare!==b.bare||(a.cols||3)!==(b.cols||3)||(a.rows||3)!==(b.rows||3))return false;const old=VW.hz;a={...NONE(a),pool:old.map((h,i)=>h?.t==='sticky'&&!!tar?.[i]?.p)};for(const i in tar)tar[i].p=false;b=NONE({...b,open:a.open,slots:a.slots});creep=null;
    WK={t:performance.now(),ms,k,a,b};VW={...a,ench:a.ench.map(()=>''),boss:'',caps:null,keys:[]};old.forEach((h,i)=>{if(h&&h.t!=='plinth'&&!h.trap)bits.push({i,t:performance.now(),z:.3,c:['#1c0d24','#4a3a5c']})});go();return true},
  doorAt,faceDoor, // where the open door is on the canvas (null = on a wall you can't see), and turn to it
  get walls(){return walls},set walls(v){walls=v;size()},
  
  // where tray i's pile is on the page
  rect(i){aim();const b=cv.getBoundingClientRect(),[X,Y]=P(...pos(i),topZ(i));return {left:b.left+X-S1*R,top:b.top+Y-S1*R*KY,width:S1*R*2}},
  // one special tray or obstacle, for the Guide, the shop and the item slots (the Seesaw is always both its trays). One coin on top, no pile: the block is what it's about, and a pile made it small
  picture(k,ench,lv=0){const id=k+(ench?'!':'')+(lv||'');if(pics[id])return pics[id];const c=document.createElement('canvas'),q=2;c.width=110*q;c.height=210*q;
    aside(c.getContext('2d'),()=>{g.scale(q,q);S1=52;BD=FULL;ox=55;oy=ench?72:82; // the whole block, a cube, like in the room
      ang=Math.PI/4;aim();tm=.4;if(temple)setRoom(0,VW.paper);const was=VW.trup;VW.trup=lv?{[k]:lv}:null;if(k==='two')duoPic=['gold','forge'];const e=k==='two'?'gold':ench?k:'',h=ench||k==='ice'?null:{t:k==='spikesB'?'spikes':k,b:1,lv:0,d:0,n:k==='shrink'?2:k==='spikesB'?0:1,v:3,...(k==='cuffs'?{k:0,to:[-1,0]}:k==='lift'||k==='plate'?{k:k==='lift'?6:3,of:6,to:k==='lift'?[-1,0]:[1,0]}:{}),...(a.traps(k)?{trap:1}:{}),...(k==='dead'?{trap:1,w:1}:{})};lookK=e==='maw'?gemOf(2):null;
      if(k==='mirror'){S1=40;oy=88}su=h?.n?1:0;if(k==='seesaw'){S1=40;oy=84;for(const [X,n,to] of [[-GAP/2,3,1],[GAP/2,1,-1]].sort((p,q)=>depth(p[0],0)-depth(q[0],0))){const o={...h,k:to,to:[to,0]};BL.side(X,0,'',o,[0,1]);A.stand('',o,X,0,0,n);for(let j=0;j<n;j++)A.coin(2,X,0,SEEUP(o)+j*T,1,j<n-1,j>0,j<n-1)}return}if(!h?.trap||k==='dead')BL.side(0,0,e,h,[0,1]);if(k==='spikesB'){const F=floorOf();slate(0,0,0,F[0],f=>f.dot(0,0,.47,F[1],0))}
      const n=h?.trap&&k!=='dead'?0:1,foot=hbOf(h),z=ebOf(e)+foot+(h?lift0(h,n):0);
      if(h?.t==='low')A.sign(h,0,0,foot,z+n*T);hush=loud(h)?0:1;A.stand(e,h,0,0,0,n);hush=0;const p=A.around(-1,h,0,0,foot);p.filter(a=>!a[3]&&depth(a[0],a[1])<-.01).forEach(a=>a[2]());
      for(let j=0;j<n;j++)A.coin(2,0,0,z+j*T,1,j<n-1,j>0,j<n-1);p.filter(a=>a[3]||depth(a[0],a[1])>=-.01).forEach(a=>a[2]());if(k==='ice')A.iceBlock(0,0,0,.8,3);VW.trup=was;duoPic=null});lookK=undefined;
    setRoom(VW.set,VW.paper,VW.base);
    // cut to what was drawn, so it fills the little picture it's shown in
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<=x0)return pics[id]=c.toDataURL();const o=document.createElement('canvas');o.width=x1-x0+5;o.height=y1-y0+5;o.getContext('2d').drawImage(c,2-x0,2-y0);
    return pics[id]=o.toDataURL()},
  // the title screen: a small room of its own that turns slowly, in the look of the room you're in
  hero(c,alive,set,paper,base){const ctx=c.getContext('2d'),none=()=>Array(9).fill(null),V0={slots:[[3,3,3,3,1,1],[2,2,2],[],[4,4,4,4,4],[],[1,1,1,1,1,1,1],[2,2],[],[5,5,5,3]],ench:['','spring','','','','','forge','',''],hz:none(),ice:[],fire:none(),rb:[],tt:[],open:Array(9).fill(true),down:[],held:-1,up:0,pick:null,hall:0,set,paper,base,bare:false,nudge:-1,keys:[]};
    const step=now=>{if(!alive())return;const q=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(w&&h){if(c.width!==w*q){c.width=w*q;c.height=h*q}
      aside(ctx,()=>{g.setTransform(q,0,0,q,0,0);W=w;H=h;BD=FULL;VW=V0;CAP=10;grid(3,3,3);walls=true;const m=3*GAP*Math.SQRT2,all=m*KY+(HIGH+BD+.12)*KZ;S1=Math.min((w-8)/m,(h-4)/all);ox=w/2;oy=(h-all*S1)/2+(HIGH*KZ+m*KY/2)*S1;ang=Math.PI/4+(still.matches?0:now/9000);tm=now/1000;aim();setRoom(VW.set,VW.paper,VW.base);A.back();A.room();dressedNow();ALL.slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>pile(i,now));A.front(now)})}
      if(!still.matches)setTimeout(()=>requestAnimationFrame(step),33)};requestAnimationFrame(step)}
};};
