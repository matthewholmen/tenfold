// The turning room (Dec 26 2026): draws the campaign's board as a small room you turn, on a canvas over the flat board.
// It only draws and reports taps. The rules, saves, animation timing and every other screen stay in index.html, which calls
// show() at every render and hands over the moves to animate; the flat SVG board stays underneath, invisible, for screen readers
// and the keyboard. Two looks: temple and plain. The drawing code came from sketches/room.html, which is no longer the source.
// a = what the page lends: {tap, V, K, run, hidden, opp, still, wake}
window.makeRoom=(cv,a)=>{
let g=cv.getContext('2d');const still={matches:a.still};
// what's on screen: a copy of the game's state from its last render, so a merge or a boss sweep can play out before the new board shows
let VW={slots:[],ench:[],hz:[],ice:[],fire:[],rb:[],tt:[],open:[],down:[],held:-1,up:0,pick:null,peek:null,hall:0,bare:false,nudge:-1,keys:[]};
const S=()=>VW, G={opp:a.opp,isOpen:i=>VW.open[i],tierOf:()=>[VW.hall]};
let walls=true,low=false,hk=1; // hk: how tall piles are drawn (1, or much less while they're lowered)
let fly=[],pop={},shake={},feed={},squash={},bits=[],burst=[],sink=Array(9).fill(0),lift=0,turnTo=null,raf=0,last=0,nap=0,temple=false,focus=-1;
let INK='#4a0f16',LW=1; // outline colour and weight, set by the look
let PAPER='#f4efe3',SIZE=3; // SIZE: spots along each side (the first level's room is 2 × 2)
const CAP=10,T=.15,R=.4,HIGH=1.95;
// The camera looks down at 50° and spots are 1.14 apart: then a column of piles never covers the column next to it,
// and a full pile covers only the lower part of the one straight behind. Measured with tools/sim/room-see.js.
const KY=.766,KZ=.643,GAP=1.14;
const pos=i=>[(i%3-(SIZE-1)/2)*GAP,((i/3|0)-(SIZE-1)/2)*GAP], ALL=[0,1,2,3,4,5,6,7,8], cells=()=>SIZE<3?[0,1,3,4]:ALL;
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
const ink=(w=1.5)=>{g.strokeStyle=INK;g.lineWidth=w*LW;g.stroke()};
const poly=(pts,fill,w=1.5)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(w)ink(w)};
// draw in the plane through o with axes u and v, in tiles; lines keep their width
function plane(o,u,v,draw){
  const a=P(...o),b=P(o[0]+u[0],o[1]+u[1],o[2]+u[2]),c=P(o[0]+v[0],o[1]+v[1],o[2]+v[2]);
  const put=(path,fill,w=1.3,col)=>{g.save();g.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);g.beginPath();path();g.restore();if(fill){g.fillStyle=fill;g.fill()}if(w){ink(w);if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}}};
  draw({text:(s,x,y,h)=>{g.save();g.transform(b[0]-a[0],b[1]-a[1],c[0]-a[0],c[1]-a[1],a[0],a[1]);g.translate(x,y);g.scale(h/20,-h/20);g.fillStyle=INK;g.font=(temple?'700 20px Skranji,':'800 20px ')+'"DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,1);g.restore()},rect:(x,y,w,h,f,l,q)=>put(()=>g.rect(x,y,w,h),f,l,q),dot:(x,y,q,f,l)=>put(()=>g.arc(x,y,q,0,7),f,l),
    line:(x,y,X,Y,l)=>put(()=>{g.moveTo(x,y);g.lineTo(X,Y)},0,l),path:put})}
const floorPlane=(x,y,z,f)=>plane([x,y,z],[1,0,0],[0,1,0],f);
// upright box: side(k,face,tone) decorates each side you can see; u and v run 0–1
const SIDES=[[1,0],[0,1],[-1,0],[0,-1]];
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
  const X=typeof v==='object'?v:0,k=X?0:(v-1)%PAL.length,K=X?(X.k==='hid'?C.stone:C.white):PAL[k],[cx,y1]=P(x,y,z),y0=y1-T*S1*KZ,a=R*S1*q,b=a*KY;
  const side=()=>{g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.ellipse(cx,y1,a,b,0,Math.PI,0,true);g.lineTo(cx+a,y0);g.closePath()};
  side();g.fillStyle=K[1];g.fill();g.save();g.clip();g.fillStyle=K[2];g.fillRect(cx-a,y0-b,a*.5,y1-y0+b*3);
  g.beginPath();for(let i=0,n=TICKS[k];i<n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);if(c*d[0]+s*d[1]<0)continue;const X=cx+(c*r[0]+s*r[1])*a,Y=(c*d[0]+s*d[1])*b;g.moveTo(X,y0+Y);g.lineTo(X,y1+Y)}
  g.globalAlpha=.55;ink(.8);g.globalAlpha=1;g.restore();g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.moveTo(cx+a,y0);g.lineTo(cx+a,y1);ink(1.3);g.beginPath();g.ellipse(cx,y1,a,b,0,Math.PI,0,true);soft(below,1.5);
  g.beginPath();g.ellipse(cx,y0,a,b,0,0,7);g.fillStyle=K[0];g.fill();soft(above,1.3);if(covered)return;
  if(!X&&v>PAL.length){g.beginPath();g.ellipse(cx,y0,a*.84,b*.84,0,0,7);ink(1)}
  g.save();g.translate(cx,y0);g.scale(.95,.8);g.fillStyle=INK;g.font=`800 ${a*(v>9?.74:.86)}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(X?X.t:v,0,a*.07);g.restore()}
// the number on the edge of a block of matching coins, always on the side facing you
function tag(v,n,x,y,z){const [X0,Y]=P(x,y,z+n*T/2),h=n*T*S1*KZ,s=Math.min(R*S1*.46,h*1.15),yy=Y+R*S1*KY;
  g.font=`800 ${s}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const X=typeof v==='object'?v:0,tx=X?X.t:v,w=g.measureText(tx).width/2+s*.22,q=X?(X.k==='hid'?C.stone:C.white):PAL[(v-1)%PAL.length];
  g.fillStyle=q[1];g.beginPath();g.rect(X0-w,yy-Math.min(h*.5,s*.42),w*2,Math.min(h,s*.84));g.fill();g.fillStyle=INK;g.fillText(tx,X0,yy+s*.06)}


// ---- What a pile stands on. A coloured base = a special tray, a dark base = an obstacle; a tray with both stacks them.
// EB, HB = their heights. Everything is drawn at (x,y) from height z up.
const EB=.24,HB=.14;
const bar3=(x,y,z,h,mid,end)=>near([[x-.35,y,()=>slab(x-.35,y,.11,.44,z,z+h,end)],[x,y,()=>slab(x,y,.24,.44,z,z+h,mid)],[x+.35,y,()=>slab(x+.35,y,.11,.44,z,z+h,end)]]);
const BASE={
  gold:(x,y,z)=>slab(x,y,.46,.46,z,z+EB,C.yellow,(f,w,h)=>{f.rect(.05,.045,w-.1,h-.09,0,.9);f.text('+$2',w/2,h/2,.19)}),
  magnet:(x,y,z)=>bar3(x,y,z,EB,C.red,C.white),
  spring:(x,y,z)=>{slab(x,y,.44,.44,z,z+.05,C.teal);for(const q of [.07,.105,.14,.175]){const [X,Y]=P(x,y,z+q);g.beginPath();g.ellipse(X,Y,S1*.36,S1*.36*KY,0,0,7);ink(4.5);g.strokeStyle='#d3ecec';g.lineWidth=2;g.stroke()}slab(x,y,.44,.44,z+.19,z+EB,C.teal)},
  forge:(x,y,z)=>slab(x,y,.46,.46,z,z+EB,C.orange,(f,w,h)=>{f.line(0,h/2,w,h/2,.8);for(const q of [.12,.8])f.line(q,0,q,h/2,.8);for(const q of [.05,.87])f.line(q,h/2,q,h,.8);f.path(()=>{g.moveTo(w/2-.2,0);g.lineTo(w/2-.2,.06);g.quadraticCurveTo(w/2-.18,.2,w/2,.2);g.quadraticCurveTo(w/2+.18,.2,w/2+.2,.06);g.lineTo(w/2+.2,0);g.closePath()},INK);f.path(()=>{g.moveTo(w/2-.12,0);g.lineTo(w/2-.07,.11);g.lineTo(w/2-.02,.05);g.lineTo(w/2+.04,.14);g.lineTo(w/2+.12,0);g.closePath()},'#fbc40f',0)}),
  safe:(x,y,z)=>slab(x,y,.46,.46,z,z+EB,C.steel,(f,w,h)=>{f.rect(.05,.04,w-.1,h-.08,0,.9);f.dot(w/2,h/2,.075,'#fff');f.line(w/2-.05,h/2,w/2+.05,h/2);f.line(w/2,h/2-.05,w/2,h/2+.05);f.dot(.14,h/2,.018,INK,0);f.dot(w-.14,h/2,.018,INK,0)}),
  echo:(x,y,z)=>slab(x,y,.46,.46,z,z+EB,C.lilac,(f,w,h)=>{for(const q of [.24,w-.24]){f.dot(q,h/2,.095,'#fff');f.dot(q,h/2,.055,'#c6ade8');f.dot(q,h/2,.02,INK,0)}})};
BASE.bank=(x,y,z)=>slab(x,y,.46,.46,z,z+EB,C.green,(f,w,h)=>f.text('$',w/2,h/2,.2));
const pips=n=>(f,w,h)=>{for(let q=0;q<n;q++)f.dot(w/2+(q-(n-1)/2)*.15,h/2,.034,'#f4efe3',0)};
const drum=(x,y,z,h)=>{const [cx,y1]=P(x,y,z),y0=y1-h*S1*KZ,a=R*S1,b=a*KY;g.beginPath();g.moveTo(cx-a,y0);g.lineTo(cx-a,y1);g.ellipse(cx,y1,a,b,0,Math.PI,0,true);g.lineTo(cx+a,y0);g.closePath();g.fillStyle=C.dark[1];g.fill();g.save();g.clip();g.fillStyle=C.dark[2];g.fillRect(cx-a,y0-b,a*.5,h*S1+b*3);g.restore();ink();g.beginPath();g.ellipse(cx,y0,a,b,0,0,7);g.fillStyle=C.dark[0];g.fill();ink()};
const arrow2=(f,w,h)=>f.path(()=>{const a=.13,m=w/2,y=h/2;g.moveTo(m-.3,y);g.lineTo(m-.17,y+a);g.lineTo(m-.17,y+.045);g.lineTo(m+.17,y+.045);g.lineTo(m+.17,y+a);g.lineTo(m+.3,y);g.lineTo(m+.17,y-a);g.lineTo(m+.17,y-.045);g.lineTo(m-.17,y-.045);g.lineTo(m-.17,y-a);g.closePath()},'#f4efe3',0);
// extra height an obstacle puts under the coins, above its dark base
const lift0=(h,n)=>({narrow:(CAP-6)*T,shrink:h.n*T,sticky:.3-(h.n&&n?Math.min(2,n-1)*T:0),lode:.14,decay:.16,disp:.36})[h.t]||0;
// draws the base; returns how high the coins start
function stand(e,h,x,y,z,n){
  if(e){(BASE[e]||BASE.bank)(x,y,z);z+=EB}
  if(!h)return z;
  slab(x,y,.46,.46,z,z+HB,C.dark,h.b||h.next!==undefined?null:pips(h.lv));z+=HB;const up=lift0(h,n);
  if(h.t==='narrow'||h.t==='shrink')drum(x,y,z,up);
  if(h.t==='sticky')slab(x,y,.45,.45,z,z+.3,C.honey,(f,w,q,tone)=>f.path(()=>{g.moveTo(0,q);g.lineTo(0,.17);g.bezierCurveTo(.05,.08,.13,.08,.17,.18);g.bezierCurveTo(.22,.24,.28,.22,.32,.12);g.bezierCurveTo(.36,.02,.46,.02,.5,.13);g.bezierCurveTo(.54,.25,.62,.22,.67,.17);g.bezierCurveTo(.73,.1,.82,.1,w,.19);g.lineTo(w,q)},tone(['','#ffd968','#e0a020']),.9));
  if(h.t==='lode')bar3(x,y,z,.14,C.dark,h.n?C.red:C.white);
  if(h.t==='decay')slab(x,y,.42,.42,z,z+.16,C.stone,(f,w,q,t,k)=>{for(const [a,b] of [[.16,.05],[.42,-.06],[.66,.04]]){f.path(()=>{g.moveTo(a,q);g.lineTo(a+b,q*.6);g.lineTo(a-b*.4,q*.35);g.lineTo(a+b*.6,0)},0,1.4)}});
  if(h.t==='disp')slab(x,y,.45,.45,z,z+.36,C.dark,(f,w,q)=>{f.rect(.08,.06,w-.16,q-.12,0,1);f.path(()=>{const m=w/2;g.moveTo(m,.29);g.lineTo(m+.12,.18);g.lineTo(m+.045,.18);g.lineTo(m+.045,.08);g.lineTo(m-.045,.08);g.lineTo(m-.045,.18);g.lineTo(m-.12,.18);g.closePath()},'#f4efe3',0)},f=>f.dot(0,0,.42,INK));
  return z+up}
// Special trays that would be hidden behind the front piles get a tall part. It stays at the back left of the pile
// as you see it, whichever way the room is turned: there it misses the numbers of its own pile and of the ones behind.
const TALL=()=>.4+1.3*hk, tallAt=(x,y)=>[x-r[0]*.34-d[0]*.28,y-r[1]*.34-d[1]*.28];
const STAND={
  safe:(x,y,z,H)=>{const [X,Y]=P(x,y,z+H-.12),q=S1*.14;slab(x,y,.03,.03,z,z+H-.2,C.steel);
    g.lineCap='round';for(let k=0;k<3;k++){const a=k*Math.PI/3+Math.PI/6,c=Math.cos(a)*q*1.3,s=Math.sin(a)*q*1.3;g.beginPath();g.moveTo(X-c,Y-s);g.lineTo(X+c,Y+s);ink(4)}
    for(const [m,c] of [[1,C.steel[0]],[.62,'#fff'],[.24,INK]]){g.beginPath();g.arc(X,Y,q*m,0,7);g.fillStyle=c;g.fill();ink()}},
  spring:(x,y,z,H)=>{const n=Math.max(4,Math.round(H*8));for(let k=0;k<n;k++){const [X,Y]=P(x,y,z+.03+k*(H-.1)/n);g.beginPath();g.ellipse(X,Y,S1*.12,S1*.075,-.25,0,7);ink(4.2);g.strokeStyle='#d3ecec';g.lineWidth=1.8;g.stroke()}slab(x,y,.12,.12,z+H-.08,z+H,C.teal)},
  forge:(x,y,z,H)=>{slab(x,y,.1,.1,z,z+H-.12,C.orange,(f,w,h)=>{for(let q=.1,k=0;q<h;q+=.1,k++){f.line(0,q,w,q,.8);f.line(k%2?w*.35:w*.65,q-.1,k%2?w*.35:w*.65,q,.8)}});slab(x,y,.125,.125,z+H-.12,z+H-.04,C.dark);
    const [X,Y]=P(x,y,z+H-.04),q=S1*.1;g.beginPath();g.moveTo(X-q,Y);g.bezierCurveTo(X-q*1.3,Y-q*1.3,X-q*.2,Y-q*1.4,X,Y-q*2.7);g.bezierCurveTo(X+q*.3,Y-q*1.6,X+q*1.3,Y-q*1.2,X+q,Y);g.quadraticCurveTo(X,Y+q*.6,X-q,Y);g.fillStyle='#fbc40f';g.fill();ink()},
  echo:(x,y,z,H)=>slab(x,y,.1,.1,z,z+H,C.lilac,(f,w,h)=>{const n=Math.max(1,Math.floor(h/.27));for(let k=0;k<n;k++){const q=h-.14-k*.27;f.dot(w/2,q,.075,'#fff');f.dot(w/2,q,.04,'#c6ade8');f.dot(w/2,q,.018,INK,0)}})};
// the parts that stand round the pile: list of [x, y, draw]; those behind the pile are drawn before it, the rest after
function around(i,h,x,y,z,top){
  const l=[];if(!h)return l;const t=h.t;
  if(t==='wall'||t==='lane')for(const s of [-1,1]){const a=t==='wall',X=a?x:x+s*.45,Y=a?y+s*.45:y;l.push([X,Y,()=>slab(X,Y,a?.46:.035,a?.035:.46,z,z+.42,C.dark,(f,w,q)=>{if(w>.5)arrow2(f,w,q)})])}
  if(t==='mirror'){const o=i<0?-1:G.opp(i),[ox2,oy2]=o<0?[x+1,y]:pos(o),a=Math.abs(ox2-x)>.5,s=Math.sign(a?ox2-x:oy2-y)||1,X=a?x+s*.45:x,Y=a?y:y+s*.45;
    l.push([X,Y,()=>{g.globalAlpha=.62;slab(X,Y,a?.03:.46,a?.46:.03,z,z+1.45,C.glass,(f,w,q)=>{if(w>.5){f.line(.18,q-.5,.42,q-.16,2);f.line(.3,q-.52,.5,q-.24,2)}});g.globalAlpha=1}])}
  if(t==='gate'){const c=h.n?C.red:C.beige,H=z+.5+1.65*hk;for(const s of [-1,1])l.push([x+s*.43,y,()=>slab(x+s*.43,y,.035,.09,z,H,c)]);l.push([x,y,()=>slab(x,y,.465,.09,H,H+.13,c),1])}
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
  const s=S(),n=SIZE*GAP,h=n/2,[fl,wa]=ROOMS[G.tierOf(s.level)[0]%ROOMS.length];
  box({x:0,y:0,hx:h,hy:h},-.16,0,C[fl]);
  SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001)return;
    const t=[-s[1],s[0]],lit=((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2,o=[s[0]*h-t[0]*h,s[1]*h-t[1]*h,0],e=[s[0]*h+t[0]*h,s[1]*h+t[1]*h],Q=[P(...o),P(...e,0),P(...e,HIGH),P(o[0],o[1],HIGH)];
    poly(Q,mix(C[wa][2],C[wa][1],Math.max(0,Math.min(1,lit))),0);plane(o,[t[0],t[1],0],[0,0,1],f=>{f.line(0,.12,n,.12);DECOR[k](f,n)});poly(Q)});
  const mir=new Set;s.hz.forEach((h,i)=>{if(h?.t==='mirror'&&G.opp(i)>=0)mir.add(G.opp(i))});
  for(const i of cells()){const [x,y]=pos(i);floorPlane(x,y,0,f=>{f.rect(-GAP/2,-GAP/2,GAP,GAP,0,.7);if(sink[i]>.01)f.rect(-.47,-.47,.94,.94,C.dark[2]);else if(G.isOpen(i))f.dot(0,0,R,C[fl][1],.9);if(mir.has(i)){f.rect(-.48,-.48,.96,.96,0,5);f.rect(-.48,-.48,.96,.96,0,2.5,'#c5e4ed')}})}}
// a spot that isn't open yet: bare floor with a small padlock
function lock(i,now){let [X,Y]=P(...pos(i),0);const q=S1*.1;if(shake[i]){const t=(now-shake[i])/320;if(t<1)X+=Math.sin(t*18)*.05*(1-t)*S1;else delete shake[i]}
  g.beginPath();g.arc(X,Y-q*.5,q*.62,Math.PI,0);g.lineTo(X+q*.62,Y);g.moveTo(X-q*.62,Y-q*.5);g.lineTo(X-q*.62,Y);ink(2.2);g.beginPath();g.roundRect(X-q,Y-q*.1,q*2,q*1.5,q*.3);g.fillStyle=PAPER;g.fill();ink();g.beginPath();g.arc(X,Y+q*.6,q*.2,0,7);g.fillStyle=INK;g.fill()}
// ---- The temple look: the same board and rules, drawn as a ruined temple at night. Every function here stands in for
// the plain one of the same name and keeps its measurements, so taps, heights and dips work the same in both looks.
const LINE_W=1.45; // outlines are heavier than in the plain look
const TC={dark:['#5d2b45','#421a33','#2a0f22'],honey:['#c9f76a','#8ad836','#4b9a22'],steel:['#a9b7cf','#7f8fae','#55627f'],lilac:['#c79bff','#9a62e8','#6535ac'],red:['#ff6a5c','#d8303a','#8f1730'],stone:['#cfc3b4','#a89a8c','#776a66'],glass:['#c8fff6','#5fe6dc','#2aa7b4'],
  yellow:['#ffe27a','#f7b52c','#b4701a'],orange:['#6d4c58','#4d3040','#33192b'],teal:['#a5e07a','#5fb64c','#2f7a3c'],white:['#eee6ff','#c3b3e6','#8573ad'],beige:['#b9adbd','#8d8197','#61566f'],rock:['#b7a9ad','#8f8089','#645663']};
// gems by number: [flat top, lit side, dark side, shine]
const GEMS=[['#ff5a5f','#e3263f','#8c1034','#ffc2b8'],['#4fb0ff','#1f78ea','#1a3f9e','#cdeaff'],['#ffc93c','#f39a16','#a95a0c','#fff0b0'],['#46dd7c','#15a957','#0b6a42','#c9ffd8'],['#c078ff','#8f3ee6','#55209c','#ecd3ff'],['#3fe4dc','#12b0b4','#0b6b7c','#d2fffa'],['#ff86c8','#ec4a9f','#9a1f6b','#ffd9ee'],['#f4f3ff','#c9c8ea','#8483b4','#ffffff'],['#ff9a4d','#ef6a1c','#9c380f','#ffdcb8'],['#c6ee4a','#8fc41c','#55800f','#f2ffc0'],['#7f86ff','#4d50d8','#2c2b8c','#d6d9ff'],['#d9a27a','#ae7148','#6c3f28','#ffe0c4']];
// stone of the floor and of the walls, one pair for each new number
const HALLS=[[['#8a7ea6','#5f5480','#3d3459'],['#6d6090','#4b4069','#32294c']],[['#7f9a90','#547067','#324a45'],['#5d7f78','#3e5b57','#283f3f']],[['#a88478','#7c5a55','#50363b'],['#8a625f','#623f44','#41272f']],[['#7d93b8','#546a92','#344667'],['#5f77a3','#41557d','#2a3957']]];
const hall=()=>HALLS[G.tierOf(S().level)[0]%HALLS.length];
const rnd=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)};
let tm=0; // seconds, for flames, eyes and sparks; stands still with reduced motion
const glow=(X,Y,R2,c,a=1)=>{const G2=g.createRadialGradient(X,Y,0,X,Y,R2);G2.addColorStop(0,`rgba(${c},${a})`);G2.addColorStop(.4,`rgba(${c},${a*.36})`);G2.addColorStop(1,`rgba(${c},0)`);g.save();g.globalCompositeOperation='lighter';g.fillStyle=G2;g.fillRect(X-R2,Y-R2,R2*2,R2*2);g.restore()};
const shape=(f,fill,w=1.4,col)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(w){if(col){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else ink(w)}};
const star=(X,Y,q,c='#fff6c9')=>shape(()=>{for(let k=0;k<8;k++){const a=k*Math.PI/4,m=k%2?q*.22:q;g.lineTo(X+Math.cos(a)*m,Y+Math.sin(a)*m)}g.closePath()},c,0);
function flame(X,Y,q,s=0,cols=['#e2401c','#ff9a2e','#ffe98a']){
  glow(X,Y-q,q*4.6,'255,140,50',.42+.07*Math.sin(tm*9+s));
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
const gemOf=v=>typeof v==='object'?(v.k==='hid'?['#8f86a3','#675d7d','#3f3654','#c9c0dc']:GEMS[7]):GEMS[(v-1)%GEMS.length];
const eyes=(X,Y,w,q,c)=>{for(const s of [-1,1]){glow(X+s*w,Y,q*4,c==='#ffd34a'?'255,200,60':c==='#ff3b2f'?'255,60,40':'70,240,255',.5);shape(()=>g.ellipse(X+s*w,Y,q,q*.75,s*.25,0,7),c,1)}};
const blink=(s=0)=>still.matches||(tm*.35+s)%1>.06;

const TEMPLE={
  coin(v,x,y,z,q=1,covered,below){const K=gemOf(v);gem(x,y,z,z+T,R*q,K,below);if(covered)return;cap(x,y,z+T,R*q,K);
    const [X,Y]=P(x,y,z+T);if(typeof v!=='object'&&v>GEMS.length)shape(()=>g.ellipse(X,Y,R*S1*.62*q,R*S1*.36*q,0,0,7),0,2,'#ffe27a');big(v.t??v,X,Y+R*S1*.03,R*S1*q*(v>9?.7:.82),.84)},
  tag(v,n,x,y,z){const [X,Y]=P(x,y,z+n*T/2),h=n*T*S1*KZ;big(v.t??v,X,Y+R*S1*KY*.94,Math.min(R*S1*.46,h*1.15))},
  room(){
    const n=SIZE*GAP,h=n/2,[F,Wl]=hall(),low1=-.2;
    // the rock the temple stands on
    SIDES.forEach((s,k)=>{if(s[0]*d[0]+s[1]*d[1]<=.001)return;const t=[-s[1],s[0]],lit=((s[0]*r[0]+s[1]*r[1])/.7071+1)/2,up=[],dn=[];
      for(let j=0;j<=8;j++){const u=(j/8-.5)*n,e=(j===0||j===8),a=e?.62:.22+.62*rnd(k*9+j)+.35*Math.sin(j/8*Math.PI),m=1-a*.24;up.push(P(s[0]*h+t[0]*u,s[1]*h+t[1]*u,low1));dn.push(P((s[0]*h+t[0]*u)*m,(s[1]*h+t[1]*u)*m,low1-a*.9))}
      poly([...up,...dn.reverse()],mix('#2b1c3d','#4a3560',lit),1.4);
      for(let j=1;j<8;j+=2){shape(()=>{const a=up[j],b=dn[8-j];g.moveTo(a[0],a[1]);g.lineTo(a[0]+(b[0]-a[0])*.6+3,a[1]+(b[1]-a[1])*.6)},0,1)}
      const a=up[2+k%2*3];vine([[a[0],a[1]-2],[a[0]-4,a[1]+S1*.16],[a[0]+4,a[1]+S1*.3],[a[0],a[1]+S1*.46]])});
    box({x:0,y:0,hx:h,hy:h},low1,0,F,(k,f)=>{for(let j=1;j<6;j++)f.line(j/6,0,j/6,1,.8);for(let j=0;j<6;j++)f.path(()=>{const a=(j+.5)/6;j%2?g.arc(a,.5,.022,0,7):(g.moveTo(a-.03,.3),g.lineTo(a,.7),g.lineTo(a+.03,.3))},0,1)});
    // walls: broken along the top, with torches
    const fires=[];
    SIDES.forEach((s,k)=>{const c=s[0]*d[0]+s[1]*d[1];if(!walls||c>=-.001)return;
      const t=[-s[1],s[0]],lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),at=(u,z,o=0)=>P(s[0]*(h+o)+t[0]*(u-h),s[1]*(h+o)+t[1]*(u-h),z),
        H=[2.3,[2.12,2.3,1.96,2.2][k],[2.3,2.02,2.14,2.3][k],[2.2,2.3,2.3,2.2][k],[2.16,2.06,2.3,1.92][k],2.3].map(z=>z-.35),sg=n/6,e=[];
      H.forEach((z,j)=>{e.push([j*sg,z],[(j+1)*sg,z])});
      H.forEach((z,j)=>poly([at(j*sg,z),at((j+1)*sg,z),at((j+1)*sg,z,.16),at(j*sg,z,.16)],mix(Wl[1],Wl[0],.6+.4*lit)));
      const Q=[at(0,0),at(n,0),...e.reverse().map(a=>at(...a))];poly(Q,mix(Wl[2],Wl[1],lit),0);
      plane([s[0]*h-t[0]*h,s[1]*h-t[1]*h,0],[t[0],t[1],0],[0,0,1],f=>{
        for(let row=0;row<7;row++){const z=row*.33,o=row%2*.25;for(let j=0;j<7;j++){const a=Math.max(0,j*.5-o),b=Math.min(n,j*.5+.5-o),v=rnd(k*50+row*7+j);if(b<=a||z+.33>H[Math.min(5,Math.floor((a+b)/2/sg))])continue;
          if(v>.72)f.rect(a,z,b-a,.33,mix(Wl[2],Wl[1],Math.min(1,lit+.25)),.6);else if(v<.16)f.rect(a,z,b-a,.33,mix(Wl[2],INK,.25),.6);else f.rect(a,z,b-a,.33,0,.6)}}
        MURAL[k](f,n)});
      poly(Q,'rgba(20,10,38,.42)'); // the walls step back so the gems stand out
      if(k===1||k===2){const a=k===1?n-.3:.3;vine([at(a,H[Math.floor(a/sg)]),at(a-.08,1.45),at(a+.07,1.25),at(a-.05,1.1),at(a+.03,.85)])}
      for(const u of [.42,n-.42]){const m=Math.max(0,Math.min(1,.5+3*(t[0]*d[0]+t[1]*d[1])*Math.sign(u-h)));if(m>.05)fires.push(()=>{ // only the torch nearer you, none behind the back pile
        const [X,Y]=P(s[0]*(h-.12)+t[0]*(u-h),s[1]*(h-.12)+t[1]*(u-h),1.42),[A,B]=at(u,1.18);shape(()=>{g.moveTo(A,B);g.lineTo(X,Y)},0,6);shape(()=>{g.moveTo(X-S1*.1,Y-S1*.05);g.lineTo(X+S1*.1,Y-S1*.05);g.lineTo(X+S1*.045,Y+S1*.07);g.lineTo(X-S1*.045,Y+S1*.07);g.closePath()},'#e9a32a');flame(X,Y-S1*.04,S1*.1*m,k*3+u)})}});
    fires.forEach(f=>f());
    const mir=new Set;S().hz.forEach((q,i)=>{if(q?.t==='mirror'&&G.opp(i)>=0)mir.add(G.opp(i))});
    for(const i of cells()){const [x,y]=pos(i),v=rnd(i+3);floorPlane(x,y,0,f=>{
      const e=GAP/2;f.rect(-e,-e,GAP,GAP,mix(F[0],F[1],v*.4),1);
      if(i%3===1)f.path(()=>{g.moveTo(-e,.2);g.lineTo(-.41,.1);g.lineTo(-.43,-.05);g.lineTo(-.34,-.2)},0,1);if(i%4===0)f.path(()=>{g.moveTo(e,-.32);g.lineTo(.38,-.38);g.lineTo(.32,-e)},0,1);
      if(sink[i]>.01)f.rect(-.47,-.47,.94,.94,'#1a0f28');
      else if(G.isOpen(i)&&S().slots[i].length)f.dot(0,0,.47,mix(F[1],F[2],.75),0);
      else if(G.isOpen(i)){f.dot(0,0,.45,mix(F[1],F[2],.35),1);for(let k=0;k<12;k++){const a=k*Math.PI/6;f.path(()=>{g.moveTo(.375*Math.cos(a),.375*Math.sin(a));g.lineTo(.43*Math.cos(a),.43*Math.sin(a))},0,1.6,'#ffcf6b')}f.dot(0,0,.34,F[1],1)}
      if(mir.has(i)){f.rect(-.47,-.47,.94,.94,0,6);f.rect(-.47,-.47,.94,.94,0,3,'#6ff5ea')}});
      if(i%4===2){const [X,Y]=P(x+.5,y+.5,0);for(const a of [-2.3,-1.6,-.9])leaf(X,Y,S1*.07,a,'#5a9c44')}}
    },
  // a spot that isn't open yet: a pit with something in it
  lock(i,now){const [x,y]=pos(i);let o=0;if(shake[i]){const t=(now-shake[i])/320;if(t<1)o=Math.sin(t*18)*.05*(1-t)*S1;else delete shake[i]}
    const w=.36,co=z=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(x+a*w,y+b*w,z)),A2=co(0);g.save();poly(A2,'#0d0616',0);g.beginPath();A2.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();
    SIDES.forEach(s=>{if(s[0]*d[0]+s[1]*d[1]>=0)return;const t=[-s[1],s[0]],q=(u,z)=>P(x+s[0]*w+t[0]*u,y+s[1]*w+t[1]*u,z);poly([q(-w,0),q(w,0),q(w,-.17),q(-w,-.17)],hall()[0][2],1);poly([q(-w,-.17),q(w,-.17),q(w,-.3),q(-w,-.3)],'#241634',0)});
    const [X,Y]=P(x+d[0]*.1,y+d[1]*.1,0);if(blink(i*.13))eyes(X+o,Y,S1*.09,S1*.042,'#ffd34a');g.restore();poly(A2,0,2)},
  tall:{
    // the guardian: a stone idol that keeps deals away
    safe(x,y,z,H){slab(x,y,.1,.1,z,z+H-.08,TC.rock,(f,w,h)=>{const m=Math.max(1,Math.floor((h+.02)/.42));for(let k=0;k<m;k++){const t=h-.4-k*.42;f.line(0,t,w,t,1);for(const e of [.055,.145])f.dot(e,t+.27,.03,k?'#2a1a35':'#59f0ff',1);f.rect(.04,t+.07,.12,.08,'#2a1a35',.8);f.line(.08,t+.07,.08,t+.15,.8);f.line(.12,t+.07,.12,t+.15,.8);f.line(.1,t+.17,.1,t+.25,1)}});slab(x,y,.13,.13,z+H-.08,z+H,TC.yellow);const [X,Y]=P(x,y,z+H-.22);glow(X,Y+S1*.07,S1*.3,'70,240,255',.4+.12*Math.sin(tm*2.4))},
    // the serpent: its neck is the spring
    spring(x,y,z,H){const [X,Y0]=P(x,y,z),Y=Y0-(H-.1)*S1*KZ,h=Y0-Y,sw=Math.sin(tm*1.8)*S1*.03,q=S1*.085,p=()=>{g.moveTo(X+q,Y0+2);g.bezierCurveTo(X-q*3,Y0-h*.3,X+q*3+sw,Y0-h*.6,X+sw,Y)};
      g.lineCap='round';shape(p,0,q*2+3.4,INK);shape(p,0,q*2,'#5fb64c');shape(p,0,q*.9,'#f3e08a');g.setLineDash([2,5]);shape(p,0,q*.9,'#c79a3c');g.setLineDash([]);
      const A=X+sw,B=Y;if((tm*.6)%1<.3)shape(()=>{g.moveTo(A,B+q*1.4);g.lineTo(A,B+q*2.6);g.lineTo(A-q*.4,B+q*3.1);g.moveTo(A,B+q*2.6);g.lineTo(A+q*.4,B+q*3.1)},0,2,'#ff4d5a');
      shape(()=>{g.moveTo(A-q*1.1,B-q*1.5);g.quadraticCurveTo(A-q*2.3,B-q*.2,A-q*.8,B+q*1.3);g.quadraticCurveTo(A,B+q*1.8,A+q*.8,B+q*1.3);g.quadraticCurveTo(A+q*2.3,B-q*.2,A+q*1.1,B-q*1.5);g.quadraticCurveTo(A,B-q*2,A-q*1.1,B-q*1.5)},'#76cf5c',1.5);
      for(const s of [-1,1]){shape(()=>g.ellipse(A+s*q*.85,B-q*.35,q*.45,q*.55,s*.3,0,7),'#ffe14d',1);shape(()=>g.ellipse(A+s*q*.85,B-q*.3,q*.1,q*.42,0,0,7),INK,0)}},
    forge(x,y,z,H){slab(x,y,.075,.075,z,z+H-.36,TC.rock,(f,w,h)=>{for(let q=.16;q<h;q+=.2)f.line(0,q,w,q,1)});const [X,Y]=P(x,y,z+H-.3),q=S1*.15;
      shape(()=>{g.moveTo(X-q,Y-q*.5);g.quadraticCurveTo(X-q*.7,Y+q*.55,X,Y+q*.6);g.quadraticCurveTo(X+q*.7,Y+q*.55,X+q,Y-q*.5);g.closePath()},'#f2ab2c');shape(()=>g.ellipse(X,Y-q*.5,q,q*.42,0,0,7),'#7a2a16');flame(X,Y-q*.4,q*.72,x*3+y)},
    echo(x,y,z,H){const [X,Y0]=P(x,y,z),Y=Y0-(H-.22)*S1*KZ+Math.sin(tm*2)*S1*.025,q=S1*.12;
      const G2=g.createLinearGradient(0,Y0,0,Y);G2.addColorStop(0,'rgba(190,120,255,.75)');G2.addColorStop(1,'rgba(190,120,255,.12)');shape(()=>{g.moveTo(X-q*.9,Y0);g.lineTo(X-q*.35,Y);g.lineTo(X+q*.35,Y);g.lineTo(X+q*.9,Y0);g.closePath()},G2,0);
      for(let k=0;k<3;k++){const u=still.matches?(k+.5)/3:(tm*.4+k/3)%1;shape(()=>g.ellipse(X,Y0+(Y-Y0)*u,q*(1.25-.5*u),q*.5*(1.25-.5*u),0,0,7),0,2.2,`rgba(236,205,255,${.95*(1-u*.7)})`)}
      glow(X,Y,S1*.42,'190,110,255',.6);shape(()=>{g.moveTo(X,Y-q*1.9);g.lineTo(X+q,Y-q*.6);g.lineTo(X+q*.75,Y+q*.8);g.lineTo(X,Y+q*1.8);g.lineTo(X-q*.75,Y+q*.8);g.lineTo(X-q,Y-q*.6);g.closePath()},'#a45cf5',1.6);
      shape(()=>{g.moveTo(X,Y-q*1.9);g.lineTo(X+q,Y-q*.6);g.lineTo(X+q*.2,Y-q*.35);g.closePath()},'#f0dcff',0);shape(()=>{g.moveTo(X-q,Y-q*.6);g.lineTo(X+q*.2,Y-q*.35);g.lineTo(X+q,Y-q*.6);g.moveTo(X+q*.2,Y-q*.35);g.lineTo(X,Y+q*1.8);g.moveTo(X+q*.2,Y-q*.35);g.lineTo(X,Y-q*1.9)},0,1)}},
  base:{
    gold(x,y,z){slab(x,y,.46,.46,z,z+EB,TC.yellow,(f,w,h)=>{f.rect(.04,.035,w-.08,h-.07,0,1);for(const q of [.17,w-.17]){f.path(()=>{g.moveTo(q-.07,h/2);g.lineTo(q,h/2+.065);g.lineTo(q+.07,h/2);g.lineTo(q,h/2-.065);g.closePath()},'#e3263f',1)}f.text('×2',w/2,h/2,.2)});
      for(let k=0;k<3;k++){const u=still.matches?.5:(tm*.5+k/3+x*.2)%1,[X,Y]=P(x+r[0]*(k-1)*.42+d[0]*.3,y+r[1]*(k-1)*.42+d[1]*.3,z+EB);star(X,Y,S1*.11*Math.sin(u*Math.PI))}},
    magnet(x,y,z){bar3(x,y,z,EB,TC.red,TC.white);const [a,b]=P(x+d[0]*.55-r[0]*.42,y+d[1]*.55-r[1]*.42,z+.12),[A]=P(x+r[0]*.42,y+r[1]*.42,0),j=Math.floor(tm*9);if(still.matches||j%7<4){for(const [w,c] of [[4,'rgba(80,200,255,.45)'],[1.6,'#e8fbff']])shape(()=>{g.moveTo(a,b);for(let k=1;k<=7;k++)g.lineTo(a+(A-a)*k/7,b+(k<7?(rnd(j+k)-.5)*S1*.2:0))},0,w,c)}},
    spring(x,y,z){slab(x,y,.46,.46,z,z+.05,TC.rock);for(const [q,R2] of [[.085,.4],[.165,.37]]){const [X,Y]=P(x,y,z+q),e=()=>g.ellipse(X,Y,S1*R2,S1*R2*KY,0,0,7);shape(e,'#2f7a3c',S1*.12+3.2,INK);shape(e,0,S1*.12,'#5fb64c');g.setLineDash([S1*.07,S1*.09]);shape(e,0,S1*.05,'#f3e08a');g.setLineDash([])}},
    forge(x,y,z){slab(x,y,.46,.46,z,z+EB,TC.orange,(f,w,h)=>{const c=()=>{g.moveTo(0,h*.6);g.lineTo(w*.14,h*.35);g.lineTo(w*.3,h*.7);g.lineTo(w*.46,h*.3);g.lineTo(w*.62,h*.62);g.lineTo(w*.8,h*.3);g.lineTo(w,h*.55);g.moveTo(w*.3,h*.7);g.lineTo(w*.36,h);g.moveTo(w*.62,h*.62);g.lineTo(w*.56,h);g.moveTo(w*.46,h*.3);g.lineTo(w*.5,0)};f.path(c,0,5.5,'#e2401c');f.path(c,0,2.4,'#ffd34a')});const [X,Y]=P(x+d[0]*.5,y+d[1]*.5,z+.1);glow(X,Y,S1*.75,'255,110,30',.3+.07*Math.sin(tm*3))},
    safe(x,y,z){slab(x,y,.46,.46,z,z+EB,TC.rock,(f,w,h)=>{f.rect(.05,.04,w-.1,h-.08,0,1);f.path(()=>{g.moveTo(w/2-.2,h/2);g.quadraticCurveTo(w/2,h/2+.15,w/2+.2,h/2);g.quadraticCurveTo(w/2,h/2-.15,w/2-.2,h/2)},'#f4ecff',1);f.dot(w/2,h/2,.055,'#23cfe0',1);f.dot(w/2,h/2,.02,INK,0)})},
    echo(x,y,z){slab(x,y,.46,.46,z,z+EB,TC.lilac,(f,w,h)=>{for(const q of [.22,w-.22])for(const [m,c] of [[.09,'#f0dcff'],[.055,'#9a62e8'],[.02,'#fff']])f.dot(q,h/2,m,c,m>.03?1:0);f.path(()=>{g.moveTo(w/2,h*.85);g.lineTo(w/2+.06,h/2);g.lineTo(w/2,h*.15);g.lineTo(w/2-.06,h/2);g.closePath()},'#f0dcff',1)})}},
  stand(e,h,x,y,z,n){
    if(e){(TEMPLE.base[e]||BASE.bank)(x,y,z);z+=EB}
    if(!h)return z;
    slab(x,y,.46,.46,z,z+HB,TC.dark,h.b||h.next!==undefined?null:(f,w,q)=>{for(let k=0;k<h.lv;k++){const a=w/2+(k-(h.lv-1)/2)*.17;f.dot(a,q/2,.042,'#ffb02e',1);f.dot(a,q/2,.018,'#fff3b8',0)}});z+=HB;const up=lift0(h,n);
    if(h.t==='narrow'||h.t==='shrink'){prism(x,y,z,z+up,R,['#5a4a66','#43344f','#271b33','#7d6b8c']);const [X,Y]=P(x,y,z+up/2),q=Math.min(up*S1*.3,S1*.15),yy=Y+R*S1*KY;if(q>S1*.07)skull(X,yy,q)}
    if(h.t==='sticky'){slab(x,y,.45,.45,z,z+.3,TC.honey,(f,w,q,tone)=>{f.path(()=>{g.moveTo(0,q);g.lineTo(0,.15);g.bezierCurveTo(.05,.03,.13,.03,.17,.16);g.bezierCurveTo(.22,.24,.28,.22,.32,.1);g.bezierCurveTo(.36,.0,.46,.0,.5,.12);g.bezierCurveTo(.54,.25,.62,.22,.67,.15);g.bezierCurveTo(.73,.05,.82,.05,w,.19);g.lineTo(w,q)},tone(['','#c9f76a','#74c02e']),1.1);f.dot(.4,.17,.03,'#f1ffc4',1);f.dot(.75,.21,.022,'#f1ffc4',1)});
      for(let k=0;k<3;k++){const u=still.matches?.6:(tm*.45+k*.37)%1,a=k*2.1+.6,[X,Y]=P(x+.41*Math.cos(a),y+.41*Math.sin(a),z+.3);shape(()=>g.arc(X,Y-u*S1*.03,S1*.05*u,0,7),'#dcff8f',1)}const [X,Y]=P(x+d[0]*.4,y+d[1]*.4,z+.15);glow(X,Y,S1*.7,'120,240,40',.18)}
    if(h.t==='lode'){bar3(x,y,z,.14,TC.dark,h.n?TC.red:TC.white);if(h.n){const [X,Y]=P(x,y,z+.1);glow(X,Y,S1*.8,'255,40,50',.32+.12*Math.sin(tm*4))}}
    if(h.t==='decay'){slab(x,y,.42,.42,z,z+.16,TC.stone,(f,w,q)=>{for(const [a,b] of [[.14,.06],[.42,-.07],[.68,.05]])f.path(()=>{g.moveTo(a,q);g.lineTo(a+b,q*.6);g.lineTo(a-b*.4,q*.35);g.lineTo(a+b*.6,0)},0,2.2)});for(let k=0;k<5;k++){const a=k*1.3+.4,u=still.matches?.4:(tm*.7+k*.23)%1,[X,Y]=P(x+.45*Math.cos(a),y+.45*Math.sin(a),z+.1-u*.12);shape(()=>g.rect(X,Y,3,3),`rgba(232,215,190,${1-u})`,0)}}
    if(h.t==='disp')slab(x,y,.45,.45,z,z+.36,['#a8683a','#854a28','#57291b'],(f,w,q)=>{f.line(0,q*.5,w,q*.5,1);for(const a of [.05,w-.17])f.rect(a,0,.12,q,'#f7b52c',1);f.path(()=>{const m=w/2;g.moveTo(m,.32);g.lineTo(m+.14,.18);g.lineTo(m+.05,.18);g.lineTo(m+.05,.06);g.lineTo(m-.05,.06);g.lineTo(m-.05,.18);g.lineTo(m-.14,.18);g.closePath()},'#ffe98a',1.2)},f=>{f.dot(0,0,.43,'#1a0c14')});
    return z+up},
  around(i,h,x,y,z){
    const l=[];if(!h)return l;const t=h.t,W1=['#8f7f98','#6b5b76','#43354f'];
    if(t==='wall'||t==='lane')for(const s of [-1,1]){const a=t==='wall',X=a?x:x+s*.45,Y=a?y+s*.45:y;l.push([X,Y,()=>{
      for(let k=0;k<4;k++){const u=(k-1.5)*.23,[A,B]=P(a?X+u:X,a?Y:Y+u,z+.35),q=S1*.06;shape(()=>{g.moveTo(A-q,B);g.lineTo(A,B-S1*.19);g.lineTo(A+q,B);g.closePath()},'#e9e3f2',1.2)}
      slab(X,Y,a?.46:.04,a?.04:.46,z,z+.35,W1,(f,w,q)=>{if(w<.5)return;f.rect(.05,.04,w-.1,q-.08,'#2a1a35',1);g.save();f.path(()=>{const b=.12,m=w/2,yy=q/2;g.moveTo(m-.33,yy);g.lineTo(m-.18,yy+b);g.lineTo(m-.18,yy+.045);g.lineTo(m+.18,yy+.045);g.lineTo(m+.18,yy+b);g.lineTo(m+.33,yy);g.lineTo(m+.18,yy-b);g.lineTo(m+.18,yy-.045);g.lineTo(m-.18,yy-.045);g.lineTo(m-.18,yy-b);g.closePath()},'#ffc93c',0);g.restore()})}])}
    if(t==='mirror'){const o=i<0?-1:G.opp(i),[ox2,oy2]=o<0?[x+1,y]:pos(o),a=Math.abs(ox2-x)>.5,s=Math.sign(a?ox2-x:oy2-y)||1,X=a?x+s*.45:x,Y=a?y:y+s*.45;
      l.push([X,Y,()=>{g.globalAlpha=.42;slab(X,Y,a?.03:.46,a?.46:.03,z,z+1.35,TC.glass);g.globalAlpha=1;slab(X,Y,a?.03:.46,a?.46:.03,z,z+1.35,null,(f,w,q)=>{if(w<.5)return;f.rect(.04,.04,w-.08,q-.08,0,5.5);f.rect(.04,.04,w-.08,q-.08,0,3,'#ffc93c');for(let k=0;k<2;k++){const u=still.matches?.4+k*.3:(tm*.25+k*.5)%1;f.path(()=>g.ellipse(w/2,q/2,.36*u,.58*u,0,0,7),0,1.8,`rgba(225,255,250,${1-u})`)}})}])}
    if(t==='gate'){const c=h.n?TC.red:W1,H=z+.5+1.65*hk;for(const s of [-1,1])l.push([x+s*.43,y,()=>slab(x+s*.43,y,.04,.09,z,H,c,(f,w,q)=>{for(let k=.2;k<q;k+=.24)f.line(0,k,w,k,1)})]);
      l.push([x,y,()=>{slab(x,y,.5,.11,H,H+.15,h.n?TC.yellow:W1);const [X,Y]=P(x,y,H+.1);skull(X,Y,S1*.17,h.n?'#ff3b2f':'')},1])}
    return l},
  sign(h,x,y,z,top){const s=h.t==='even'?'2 4 6':h.t==='odd'?'1 3 5':`1–${h.v}`,bx=x-d[0]*.62,by=y-d[1]*.62,Z=Math.max(z+.4,top-.08),[X,Y]=P(bx,by,Z),[,Y0]=P(bx,by,z-HB),w=S1*(s.length>3?.74:.5),q=S1*.29,dk=h.t==='odd',lo=h.t==='low';
    g.lineCap='butt';shape(()=>{g.moveTo(X,Y0);g.lineTo(X,Y)},0,8,INK);shape(()=>{g.moveTo(X,Y0);g.lineTo(X,Y)},0,4.5,'#a8683a');g.lineCap='round';
    shape(()=>{const a=w/2,k=S1*.035;g.moveTo(X-a,Y-q+k);g.lineTo(X-a*.6,Y-q);g.lineTo(X+a*.7,Y-q+k*.4);g.lineTo(X+a,Y-q+k);g.lineTo(X+a*.95,Y-k);g.lineTo(X+a*.4,Y);g.lineTo(X-a*.8,Y-k*.3);g.lineTo(X-a,Y-k*1.4);g.closePath()},dk?'#3a2348':lo?'#a9c0a0':'#f3e3b8',1.7);
    g.fillStyle=dk?'#ffd56b':'#3a1a2c';g.font=`700 ${S1*.22}px Skranji,"DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,X,Y-q/2)},
  iceBlock(x,y,z,H,left){iceBlock(x,y,z,H,left);const [X,Y]=P(x,y,z+H*.5);glow(X,Y,S1*.85,'70,170,255',.3);for(let k=0;k<3;k++){const [A,B]=P(x+r[0]*(k-1)*.36,y+r[1]*(k-1)*.36,z+H*(.4+.25*(k%2))),u=still.matches?.6:.5+.5*Math.sin(tm*2+k*2);star(A,B+S1*.15,S1*.09*u,'#fff')}},
  back(){const c=[['#4b2a80'],['#1c625c'],['#7a3046'],['#2b4f96']][G.tierOf(S().level)[0]%HALLS.length];g.fillStyle='#120a20';g.fillRect(0,0,W,H);const G2=g.createRadialGradient(ox,oy-S1*.7,S1*.4,ox,oy-S1*.4,Math.max(W,H)*.56);G2.addColorStop(0,c[0]);G2.addColorStop(1,'rgba(18,10,32,0)');g.fillStyle=G2;g.fillRect(0,0,W,H);
    const mx=ox+S1*1.25,my=oy-S1*2.55;glow(mx,my,S1*1.5,'255,235,190',.3);shape(()=>g.arc(mx,my,S1*.42,0,7),'#fdeec4',0);shape(()=>g.arc(mx-S1*.12,my-S1*.05,S1*.08,0,7),'#ead5a0',0);shape(()=>g.arc(mx+S1*.14,my-S1*.18,S1*.05,0,7),'#ead5a0',0);
    for(let k=0;k<60;k++){const X=rnd(k)*W,Y=rnd(k+99)*H;g.globalAlpha=.35+.35*Math.sin(tm*1.3+k);shape(()=>g.arc(X,Y,rnd(k+7)*1.3+.4,0,7),'#fff',0)}g.globalAlpha=1},
  front(now){
    for(const [y0,y1] of [[0,26],[H,H-26]]){const G2=g.createLinearGradient(0,y0,0,y1);G2.addColorStop(0,'#120a20');G2.addColorStop(1,'rgba(18,10,32,0)');g.fillStyle=G2;g.fillRect(0,Math.min(y0,y1),W,26)} // melt into the page
    if(!still.matches)for(let k=0;k<7;k++){const u=(tm*(.07+.05*rnd(k))+rnd(k+20))%1,x=(rnd(k+40)-.5)*3.1+.12*Math.sin(tm+k),y=(rnd(k+60)-.5)*3.1,[X,Y]=P(x,y,.1+u*2.5);g.globalAlpha=Math.sin(u*Math.PI);shape(()=>g.arc(X,Y,1.7,0,7),k%3?'#ffd98a':'#9df7ff',0)}g.globalAlpha=1;
    burst=burst.filter(b=>now-b.t<700);for(const b of burst){const u=(now-b.t)/700;if(u<0)continue;const [X,Y]=P(...pos(b.i),b.z);glow(X,Y,S1*1.5,'255,225,140',.95*(1-u));g.globalAlpha=1-u;shape(()=>g.ellipse(X,Y,S1*(.35+.75*u),S1*(.35+.75*u)*.57,0,0,7),0,4,'#ffe98a');for(let k=0;k<10;k++){const a=k*.628+b.i,m=S1*(.25+1.05*Math.sqrt(u));star(X+Math.cos(a)*m,Y+Math.sin(a)*m*.7-S1*.4*u*(1-u)*2,S1*.13*(1-u*.6),k%2?gemOf(b.v)[0]:'#fff6c9')}g.globalAlpha=1}}
};
function skull(X,Y,q,eye='#2a1a35'){shape(()=>{g.moveTo(X-q*.5,Y+q*.95);g.lineTo(X-q*.55,Y+q*.45);g.bezierCurveTo(X-q*1.4,Y+q*.2,X-q*1.15,Y-q,X,Y-q);g.bezierCurveTo(X+q*1.15,Y-q,X+q*1.4,Y+q*.2,X+q*.55,Y+q*.45);g.lineTo(X+q*.5,Y+q*.95);g.closePath()},eye?'#f3e8d6':'#a79bab',1.5);
  for(const s of [-1,1])shape(()=>g.ellipse(X+s*q*.42,Y-q*.05,q*.27,q*.3,0,0,7),'#2a1a35',0);if(eye==='#ff3b2f')eyes(X,Y-q*.05,q*.42,q*.16,eye);shape(()=>{g.moveTo(X,Y+q*.22);g.lineTo(X-q*.1,Y+q*.42);g.lineTo(X+q*.1,Y+q*.42);g.closePath()},'#2a1a35',0);shape(()=>{for(const s of [-.2,0,.2]){g.moveTo(X+s*q,Y+q*.62);g.lineTo(X+s*q,Y+q*.92)}},0,1)}
// what's on the four walls: idol, magic door, painting, sun
const MURAL=[
 (f,n)=>{const m=n/2,s='#8d7fa8',k='#241634';f.path(()=>{g.moveTo(m-.62,.42);g.lineTo(m-.7,1.3);g.lineTo(m-.45,1.82);g.lineTo(m+.45,1.82);g.lineTo(m+.7,1.3);g.lineTo(m+.62,.42);g.closePath()},s,2);f.path(()=>{g.moveTo(m-.6,1.42);g.lineTo(m-.08,1.28);g.lineTo(m+.08,1.28);g.lineTo(m+.6,1.42);g.lineTo(m+.5,1.6);g.lineTo(m-.5,1.6);g.closePath()},'#b3a6c9',1.4);
  for(const e of [-.32,.32]){f.dot(m+e,1.16,.14,k,1.4);f.dot(m+e,1.16,.055+.035*(.5+.5*Math.sin(tm*2)),'#ff3b2f',0);f.dot(m+e*2.35,.95,.09,'#f7b52c',1.4);f.dot(m+e*2.35,.95,.04,k,0)}f.path(()=>{g.moveTo(m-.1,1.2);g.lineTo(m-.16,.86);g.lineTo(m+.16,.86);g.lineTo(m+.1,1.2)},'#b3a6c9',1.4);f.rect(m-.42,.5,.84,.26,k,1.4);for(let i=0;i<5;i++)f.rect(m-.38+i*.157,i%2?.5:.6,.13,.16,'#efe4cf',1);f.dot(m,1.7,.07,'#c078ff',1.2)},
 (f,n)=>{const m=n/2,arch=(w,h)=>()=>{g.moveTo(m-w,0);g.lineTo(m-w,h);g.arc(m,h,w,Math.PI,0,true);g.lineTo(m+w,0);g.closePath()};f.path(arch(.62,1),'#a597bf',2);for(let i=1;i<8;i++){const a=i*Math.PI/8;f.path(()=>{g.moveTo(m+.45*Math.cos(a),1+.45*Math.sin(a));g.lineTo(m+.62*Math.cos(a),1+.62*Math.sin(a))},0,1)}f.path(arch(.45,1),'#0f2f56',1.8);
  for(let i=0;i<4;i++){const u=((still.matches?.2:tm*.18)+i/4)%1,q=1-u;f.path(()=>g.ellipse(m,.8,.4*q,.6*q,.3+u,0,7),['#1b6fa8','#22b5c4','#5ff0df','#d5fff6'][Math.min(3,Math.floor(u*4))],0)}f.dot(m,1.52,.07,'#ffc93c',1.2)},
 (f,n)=>{const m=n/2,c='#f3cf86';f.rect(m-.72,.5,1.44,1.15,'#3b2748',1.8);f.path(()=>{g.moveTo(m-.6,1.35);g.quadraticCurveTo(m-.35,1.6,m-.1,1.35);g.quadraticCurveTo(m-.35,1.15,m-.6,1.35);g.moveTo(m-.35,1.2);g.lineTo(m-.35,1.02);g.quadraticCurveTo(m-.2,.98,m-.17,1.08)},0,2.4,c);f.dot(m-.35,1.36,.06,c,0);
  f.path(()=>{g.moveTo(m+.1,1.12);for(const [a,b] of [[.2,1.5],[.3,1.25],[.4,1.5],[.5,1.25],[.6,1.12]])g.lineTo(m+a,b);g.closePath()},0,2.4,c);f.path(()=>{g.moveTo(m-.62,.72);for(let i=0;i<8;i++)g.lineTo(m-.62+(i+1)*.155,i%2?.72:.84)},0,2.2,'#4fd3c4');f.dot(m+.35,.98,.055,'#e3263f',0)},
 (f,n)=>{const m=n/2,z=1.15;f.path(()=>{for(let i=0;i<24;i++){const a=i*Math.PI/12,q=i%2?.42:.62;g.lineTo(m+q*Math.cos(a),z+q*Math.sin(a))}g.closePath()},'#d98a1f',1.8);f.dot(m,z,.42,'#f7b52c',1.6);f.dot(m,z,.34,'#ffd65a',1);for(const s of [-.13,.13])f.path(()=>{g.moveTo(m+s-.06,z+.06);g.quadraticCurveTo(m+s,z+.12,m+s+.06,z+.06)},0,2);f.path(()=>{g.moveTo(m-.13,z-.1);g.quadraticCurveTo(m,z-.22,m+.13,z-.1)},0,2);f.dot(m,z+.22,.05,'#e3263f',1)}];
// ---- which look is on
const PLAIN={coin,tag,stand,around,tall:STAND,sign,iceBlock,room,lock,back(){g.fillStyle=PAPER;g.fillRect(0,0,W,H)},front(){}};
let A=PLAIN;const MC={...C};
// ---- what the campaign has and the sketch didn't
const RAIN=['#e2404a','#f7b52c','#46c46c','#3b8be0','#9a62e8'], BADGE={1:'$',2:'+',3:'K',4:'✱',5:'↑',6:'2',8:'¢'};
const face=raw=>a.hidden(raw)?{k:'hid',t:'?'}:a.V(raw)||(a.K(raw)===7?{k:'mimic',t:'?'}:{k:'wild',t:'★'});
const same=(p,q)=>{p=face(p);q=face(q);return p===q||p.t!==undefined&&p.t===q.t};
const fontOf=s=>`800 ${s}px ${temple?'Skranji,':''}"DM Sans",system-ui,sans-serif`;
// a special coin's mark, on its edge, right of the number; a Ghost shows the deals it has left
function mark(raw,x,y,z){const k=a.K(raw),t=BADGE[k]||(k>=11&&k<=13?k-10:'');if(!t||a.hidden(raw))return;
  const [X,Y]=P(x,y,z+T/2),q=S1*.085,B=X+R*S1*.62,D=Y+R*S1*KY*.72;g.beginPath();g.arc(B,D,q,0,7);g.fillStyle=k===4?'#ff8a72':'#ffe27a';g.fill();ink(1.2);g.fillStyle='#2a1420';g.font=`800 ${q*1.5}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,B,D+q*.08)}
const zOf=(i,n=VW.slots[i].length)=>{const h=VW.hz[i];return (VW.ench[i]?EB:0)+(h?HB+lift0(h,n):0)};
const topZ=i=>zOf(i)+VW.slots[i].length*T*hk;
function fires(x,y,z0,z1){const n=3;for(let k=0;k<n;k++){const s=(k-1)*.3,[X,Y]=P(x+r[0]*s+d[0]*.3,y+r[1]*s+d[1]*.3,z0+(z1-z0)*.15);flame(X,Y,S1*(k===1?.13:.1),k*2+x)}const [X,Y]=P(x,y,z1);flame(X,Y,S1*.1,x+4)}
// a spot you can open now: the tray you won, waiting
function choose(i,now){const [x,y]=pos(i),e=VW.pick,u=still.matches?.5:.5+.5*Math.sin(now/260+i);g.globalAlpha=.55;const z=A.stand(e,null,x,y,0,0);g.globalAlpha=1;
  floorPlane(x,y,0,f=>{f.rect(-.52,-.52,1.04,1.04,0,5);f.rect(-.52,-.52,1.04,1.04,0,2.5+u*1.5,temple?'#ffe27a':'#fbc40f')});
  const [X,Y]=P(x,y,z),q=S1*(.17+.02*u);g.beginPath();g.arc(X,Y,q,0,7);g.fillStyle=temple?'#ffe27a':'#fbc40f';g.fill();ink();g.strokeStyle='#2a1420';g.lineWidth=3;g.beginPath();g.moveTo(X-q*.5,Y);g.lineTo(X+q*.5,Y);g.moveTo(X,Y-q*.5);g.lineTo(X,Y+q*.5);g.stroke()}
function pile(i,now){
  const s=VW,c=s.slots[i],h=s.hz[i],[X,Y]=pos(i);let x=X,y=Y,sq=1,q=1,hop=0;
  if(shake[i]){const t=(now-shake[i])/320;if(t>=1)delete shake[i];else if(t>0){const w=Math.sin(t*18)*.05*(1-t);x+=r[0]*w;y+=r[1]*w}}
  if(squash[i]){const t=(now-squash[i].t)/squash[i].ms;if(t>0){const u=Math.min(1,t);sq=1-.8*u*u}}
  if(pop[i]){const t=(now-pop[i])/420;if(t<1)q=1+.22*Math.exp(-4*t)*Math.cos(t*12);else delete pop[i]}
  if(s.nudge===i&&!still.matches){const t=(now/1000)%3.2;if(t<.8)hop=Math.abs(Math.sin(t/.8*Math.PI*2))*.12}
  const show=c.length-fly.filter(f=>f.b===i).length,up=s.held===i?s.up:0,down=-sink[i]*.13,n=show;
  g.save();
  if(down<0){const m=.48,co=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(X+a*m,Y+b*m,0)),hull=co.slice().sort((a,b)=>a[0]-b[0]),L=hull[0],Rr=hull[3],mid=[hull[1],hull[2]].sort((a,b)=>b[1]-a[1])[0];
    g.beginPath();g.moveTo(L[0]-S1*.2,L[1]-S1*4);g.lineTo(L[0]-S1*.2,L[1]);g.lineTo(...L);g.lineTo(...mid);g.lineTo(...Rr);g.lineTo(Rr[0]+S1*.2,Rr[1]);g.lineTo(Rr[0]+S1*.2,L[1]-S1*4);g.closePath();g.clip()}
  const foot=(s.ench[i]?EB:0)+(h?HB:0);
  if(s.rb[i]>0)RAIN.forEach((c,k)=>floorPlane(x,y,0,f=>{const m=.565-k*.03;f.rect(-m,-m,m*2,m*2,0,S1*.036,c)}));
  if(h&&['even','odd','low'].includes(h.t))A.sign(h,x,y,foot,zOf(i,n)+n*T*hk);
  const z0=A.stand(s.ench[i],h,x,y,down,n),parts=A.around(i,h,x,y,foot+down,0),mine=depth(x,y);
  if(s.tt[i]>0)for(let k=0;k<s.tt[i];k++){const w=(k-(s.tt[i]-1)/2)*.15,[a1,b1]=P(x+d[0]*.68+r[0]*w,y+d[1]*.68+r[1]*w,0);g.beginPath();g.arc(a1,b1,S1*.042,0,7);g.fillStyle='#ffe27a';g.fill();ink(1.2)}
  const tall=A.tall[s.ench[i]];if(tall)tall(...tallAt(x,y),foot+down,TALL());
  parts.filter(p=>!p[3]&&depth(p[0],p[1])<mine-.01).forEach(p=>p[2]());
  let slide=0;if(feed[i]){const t=(now-feed[i].t)/320;if(t<1)slide=feed[i].k*T*hk*(1-t)**2;else delete feed[i]}
  const pk=s.peek&&s.peek.i===i?s.peek.j:-1, raw=j=>j===pk?s.peek.c:c[j];
  const dunk=h?.t==='sticky'&&h.n&&n?Math.min(2,n-1):0,z=j=>z0+j*T*hk*sq-slide+(j>=c.length-up?lift*.32:0)+hop*(j>=c.length-(s.nudge===i?a.run(c):0)?1:0)+(pk>=0&&j>=pk?.12:0);
  const cut=j=>j===c.length-up-1||j===pk-1; // coins above this one are lifted off it
  for(let j=dunk;j<show;j++)if(!slide||z(j)>z0-T*hk*.6)A.coin(face(raw(j)),x,y,Math.max(z(j),slide?z0:-9),q,j<show-1&&hk===1&&!cut(j)&&sq===1&&!hop,j>dunk&&same(raw(j-1),raw(j))&&!cut(j-1),j<show-1&&same(raw(j+1),raw(j))&&!cut(j));
  if(sq===1&&!slide&&hk>.85)for(let p=dunk;p<show;){let b=p+1;while(b<show&&same(raw(b),raw(p))&&(b<c.length-up)===(p<c.length-up)&&b!==pk&&p!==pk)b++;A.tag(face(raw(p)),b-p,x,y,z(p));p=b}
  if(sq===1&&hk>.85)for(let j=dunk;j<show;j++)mark(c[j],x,y,z(j));
  const fr=s.fire[i];if(fr&&n>fr[0]&&sq===1)fires(x,y,z(fr[0]),z(Math.min(n,fr[1])-1)+T*hk);
  if(h?.t==='decay'&&h.d&&n){const [cx,cy]=P(x+d[0]*R,y+d[1]*R,z0+n*T*hk),H=n*T*hk*S1*KZ;for(let k=0;k<h.d;k++){const o=(k?.5:-.5)*R*S1;g.beginPath();g.moveTo(cx+o,cy-3);g.lineTo(cx+o+5,cy+H*.3);g.lineTo(cx+o-4,cy+H*.55);g.lineTo(cx+o+3,cy+H*.85);ink(2.6)}}
  parts.filter(p=>p[3]||depth(p[0],p[1])>=mine-.01).sort((a,b)=>(a[3]||0)-(b[3]||0)).forEach(p=>p[2]());
  if(s.ice[i]>0)A.iceBlock(x,y,down,Math.max(.8,zOf(i,n)+n*T*hk+.1)+down,s.ice[i]);
  g.restore();
  if(focus===i)floorPlane(x,y,0,f=>f.rect(-.53,-.53,1.06,1.06,0,3,temple?'#fff':INK));
  if(s.keys[i]){const [A1,B1]=P(x+d[0]*.7,y+d[1]*.7,0);g.globalAlpha=.6;g.fillStyle=temple?'#fdeecb':INK;g.font='700 11px "DM Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s.keys[i],A1,B1);g.globalAlpha=1}}
// obstacles that break one at a time (the campaign): the next to go carries the number of merges it still needs, on the near edge
// where two piles meet on screen: it's drawn over the piles in front and never covers a number. There's never more than one such mark
function count(i,n){const [x,y]=pos(i),[X,Y]=P(x+r[0]*GAP*.354+d[0]*.24,y+r[1]*GAP*.354+d[1]*.24,.06),q=S1*.17;shape(()=>g.arc(X,Y,q,0,7),temple?'#ffb02e':C.dark[1],1.6);
  g.fillStyle=temple?'#1c0d24':'#f4efe3';g.font=`800 ${q*1.45}px "DM Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,X,Y+q*.08)}
function draw(now){
  const dpr=Math.min(3,devicePixelRatio||1);g.setTransform(dpr,0,0,dpr,0,0);g.lineJoin=g.lineCap='round';if(!still.matches)tm=now/1000;aim();A.back();A.room();const items=[];
  for(const i of cells())items.push([depth(...pos(i)),()=>VW.open[i]?pile(i,now):VW.pick!==null?choose(i,now):A.lock(i,now)]);
  for(const f of fly){const t=(now-f.t)/f.ms;if(t<0&&f.wait)continue;const u=Math.max(0,Math.min(1,t)),e=f.drop?u*u:u*u*(3-2*u),m=k=>f.p[k]+(f.q[k]-f.p[k])*e,x=m(0),y=m(1);
    items.push([Math.max(depth(x,y),t<.5?depth(f.p[0],f.p[1]):-9)+.01+f.k*.001,()=>{const z=m(2)+(f.drop?0:Math.sin(Math.PI*u)*.9);A.coin(face(f.c),x,y,z);A.tag(face(f.c),1,x,y,z)}])}
  items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());for(const i of cells())if(VW.open[i]&&VW.hz[i]?.next)count(i,VW.hz[i].next);A.front(now);
  bits=bits.filter(b=>now-b.t<650);for(const b of bits){const u=(now-b.t)/650;if(u<0)continue;const [X,Y]=P(...pos(b.i),b.z);g.globalAlpha=1-u*u;for(let k=0;k<11;k++){const w=k*.571+b.i,m=S1*(.3+.75*Math.sqrt(u)),q=S1*(.05+.02*(k%3));g.save();g.translate(X+Math.cos(w)*m,Y+Math.sin(w)*m*.6-S1*1.1*u*(1-u)+S1*.35*u*u);g.rotate(w+u*4);g.beginPath();g.rect(-q,-q*.7,q*2,q*1.4);g.fillStyle=b.c[k%b.c.length];g.fill();ink(1);g.restore()}g.globalAlpha=1}}
function tick(now){
  raf=0;if(cv.offsetParent===null||!VW.slots.length){last=0;return}
  const dt=Math.min(50,now-(last||now));last=now;let more=false;const ease=(a,b,k,e)=>{const v=a+(b-a)*(still.matches?1:1-Math.exp(-dt/k));return Math.abs(v-b)<e?b:v};
  if(turnTo!==null){ang=ease(ang,turnTo,75,.002);if(ang===turnTo)turnTo=null;else more=true}
  const want=VW.held>=0?1:0;if(lift!==want){lift=ease(lift,want,45,.02);if(lift!==want)more=true}
  const wk=low?.22:1;if(hk!==wk){hk=ease(hk,wk,70,.004);if(hk!==wk)more=true}
  for(const i of ALL){const w=VW.down[i]?1:0;if(sink[i]!==w){sink[i]=ease(sink[i],w,60,.02);if(sink[i]!==w)more=true}}
  if(fly.length){fly=fly.filter(f=>now<f.t+f.ms);more=true}
  draw(now);
  if(more||[pop,shake,feed,squash].some(o=>Object.keys(o).length)||burst.length||bits.length)go();
  else{last=0;if(!still.matches&&!nap&&a.wake()&&(temple||VW.pick!==null||VW.nudge>=0||VW.fire.some(Boolean)))nap=setTimeout(()=>{nap=0;go()},33)}} // flames and eyes keep moving in the temple
const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
function size(){const top=walls?HIGH:1.85; // without walls: just room for a gate at the back
  W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;const dpr=Math.min(3,devicePixelRatio||1),px=Math.round(W*dpr),py=Math.round(H*dpr);if(cv.width!==px||cv.height!==py){cv.width=px;cv.height=py}
  const w=SIZE*GAP*Math.SQRT2,all=w*KY+(top+.2)*KZ;S1=Math.min((W-12)/w,(H-8)/all,130);ox=W/2;oy=(H-all*S1)/2+(top*KZ+w*KY/2)*S1;if(!raf)tick(performance.now());else go()}
function turn(k){const q=Math.PI/2;turnTo=(Math.round((turnTo??ang)/q-.5)+k+.5)*q;go()}
// what's under your finger: the frontmost pile there, else the nearest spot. Also which coin, counted from the bottom
function pick(px,py){
  aim();const order=cells().slice().sort((a,b)=>depth(...pos(b))-depth(...pos(a)));let nearest=-1,best=S1*.55;
  for(const i of order){const [X,Y]=P(...pos(i),0),n=VW.slots[i].length,wide=VW.ice[i]>0,t=(wide?Math.max(.8,topZ(i)+.1):topZ(i)+(i===VW.held?lift*.32:0))*S1*KZ,a=(wide?.6:R)*S1,b=a*KY,u=(px-X)/a;
    if((wide||n)&&Math.abs(u)<=1){const c=b*Math.sqrt(1-u*u);if(py<=Y+c&&py>=Y-t-c){const j=Math.floor(((Y+c-py)/(S1*KZ)-zOf(i))/(T*hk));return [i,Math.max(0,Math.min(n-1,j))]}}
    if(STAND[VW.ench[i]]){const [A,B]=P(...tallAt(...pos(i)),EB+(VW.hz[i]?HB:0)+TALL()-.12);if(Math.hypot(px-A,py-B)<S1*.2)return [i,n-1]}
    const q=Math.hypot(px-X,(py-Y+(n?0:zOf(i)*S1*KZ/2))/KY);if(q<best){best=q;nearest=i}}
  return [nearest,nearest<0?0:VW.slots[nearest].length-1]}
let pt=null;
cv.addEventListener('pointerdown',e=>{pt={x:e.clientX,y:e.clientY,a:turnTo??ang,on:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pt)return;const dx=e.clientX-pt.x;if(!pt.on&&Math.abs(dx)>10)pt.on=true;if(pt.on){turnTo=null;ang=pt.a-dx/(S1*SIZE)*1.25;go()}});
const up=e=>{if(!pt)return;const p=pt;pt=null;if(!p.on){if(e.type==='pointerup'){const b=cv.getBoundingClientRect(),[i,j]=pick(e.clientX-b.left,e.clientY-b.top);a.tap(i,i>=0&&VW.open[i]&&VW.slots[i].length&&a.hidden(VW.slots[i][j])?j:null)}return}
  const q=Math.PI/2,b=p.a/q-.5,m=ang/q-.5-b;turnTo=(Math.round(b)+(Math.abs(m)>.18?Math.sign(m)*Math.max(1,Math.round(Math.abs(m))):0)+.5)*q;go()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
new ResizeObserver(size).observe(cv);
document.fonts?.load('700 20px Skranji').then(go).catch(()=>{});
// draw something else with the same code: fn gets a clean set-up, then everything goes back
function aside(ctx,fn){const old=[g,W,H,S1,ox,oy,ang,hk,VW,SIZE,fly,sink,walls,tm,lift,pop,shake,squash,feed,bits,burst];g=ctx;hk=1;fly=[];bits=[];burst=[];sink=Array(9).fill(0);pop={};shake={};squash={};feed={};lift=0;g.lineJoin=g.lineCap='round';
  try{fn()}finally{[g,W,H,S1,ox,oy,ang,hk,VW,SIZE,fly,sink,walls,tm,lift,pop,shake,squash,feed,bits,burst]=old;aim()}}
const pics={};
const tint=v=>temple?[gemOf(v)[0],'#1c0d24',gemOf(v)[2]]:[PAL[(v-1)%PAL.length][0],'#4a0f16',PAL[(v-1)%PAL.length][2]];
return {
  tint,turn,size,go,
  setLook(t,paper){temple=t;A=t?TEMPLE:PLAIN;Object.assign(C,t?TC:MC);INK=t?'#1c0d24':'#4a0f16';LW=t?LINE_W:1;PAPER=paper;for(const k in pics)delete pics[k];go()},
  // a new picture of the board. v: the state; keep: trays still playing their last merge; add: new coins per tray, and how they arrive
  show(v,keep,add,kind){
    const now=performance.now(),old=VW,jump=!old.slots.length||old.bare!==v.bare||kind==='in'&&v.slots.every((s,i)=>(add[i]||0)>=s.length);
    if(!old.slots.length)keep=[];for(const i of keep)for(const k of ['slots','ench','hz','ice','fire','rb','tt'])v[k][i]=old[k][i];
    VW=v;if(jump)fly=[];if(SIZE!==(v.bare?2:3)){SIZE=v.bare?2:3;size()}
    for(const i of ALL)if(squash[i]&&!keep.includes(i))delete squash[i];
    if(!still.matches)for(const k in add){const i=+k,c=v.slots[i],n=add[i];if(keep.includes(i)||!n)continue;
      if(kind==='in'){const z=zOf(i),w=Math.random()*110;for(let j=0;j<n;j++){const p=c.length-n+j,q=z+p*T*hk;fly.push({c:c[p],k:j,b:i,p:[...pos(i),q+2.6],q:[...pos(i),q],t:now+w+j*42,ms:250,drop:1,wait:1})}}
      else{pop[i]=now;if(kind==='mg'&&temple)burst.push({i,t:now,v:face(c.at(-1)),z:topZ(i)})}}
    go()},
  moved(f,t,n,h){if(still.matches||t>8)return;const now=performance.now(),c=VW.slots[t],z=zOf(t),A0=f>8?[d[0]*2.4,d[1]*2.4]:pos(f),h0=f>8?0:topZ(f)+n*T*hk;
    for(let j=0;j<n;j++){const p=c.length-n+j;fly.push({c:c[p],k:n-j,b:t,p:[...A0,h0-(j+1)*T*hk+.32],q:[...pos(t),z+p*T*hk],t:now+j*35,ms:260})}lift=0;go()},
  // Echo's free coin and Spring's throw: [from, to, coins]
  thrown(list){if(still.matches)return;const now=performance.now(),used={};for(const [f,t,n] of list){const c=VW.slots[t],z=zOf(t),k0=used[t]||0;used[t]=k0+n;for(let j=0;j<n;j++){const p=c.length-1-k0-j;if(p<0)continue;fly.push({c:c[p],k:j,b:t,p:[...pos(f),topZ(f)],q:[...pos(t),z+p*T*hk],t:now+120+j*70,ms:480})}}go()},
  squash(i,lead,ms){if(!still.matches){squash[i]={t:performance.now()+lead+Math.max(0,ms-lead-260),ms:260};go()}},
  feed(f){const now=performance.now();for(const i in f)if(f[i])feed[i]={k:f[i],t:now};go()},
  shake(i,wait=0){if(i<9&&!still.matches){shake[i]=performance.now()+wait;go()}},
  bits(i,c){if(!still.matches){bits.push({i,t:performance.now(),z:topZ(i)*.5+.2,c});go()}},
  focus(i){focus=i;go()},
  get walls(){return walls},set walls(v){walls=v;size()},
  get low(){return low},set low(v){low=v;go()},
  // where tray i's pile is on the page
  rect(i){aim();const b=cv.getBoundingClientRect(),[X,Y]=P(...pos(i),topZ(i));return {left:b.left+X-S1*R,top:b.top+Y-S1*R*KY,width:S1*R*2}},
  // one special tray or obstacle, for the Guide, the shop and the item slots
  picture(k,ench){const id=k+(ench?'!':'');if(pics[id])return pics[id];const c=document.createElement('canvas'),q=2;c.width=110*q;c.height=104*q;
    aside(c.getContext('2d'),()=>{g.scale(q,q);S1=52;ox=55;oy=78;ang=Math.PI/4;aim();tm=.4;const e=ench?k:'',h=ench||k==='ice'?null:{t:k,b:1,lv:0,d:0,n:k==='shrink'?2:1,v:3};
      if(k==='gate'||k==='mirror'||STAND[k]){S1=40;oy=88}
      const n=k==='narrow'||k==='shrink'||k==='disp'?2:k==='sticky'?5:3,foot=h?HB:0,z=(e?EB:0)+foot+(h?lift0(h,n):0);
      if(h&&['even','odd','low'].includes(k))A.sign(h,0,0,foot,z+n*T);A.stand(e,h,0,0,0,n);if(STAND[k])A.tall[k](...tallAt(0,0),EB,TALL());const p=A.around(-1,h,0,0,foot);p.filter(a=>!a[3]&&depth(a[0],a[1])<-.01).forEach(a=>a[2]());
      for(let j=k==='sticky'?2:0;j<n;j++)A.coin(2,0,0,z+j*T,1,j<n-1,j>0,j<n-1);p.filter(a=>a[3]||depth(a[0],a[1])>=-.01).forEach(a=>a[2]());if(k==='ice')A.iceBlock(0,0,0,.8,3)});
    // cut to what was drawn, so it fills the little picture it's shown in
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<=x0)return pics[id]=c.toDataURL();const o=document.createElement('canvas');o.width=x1-x0+5;o.height=y1-y0+5;o.getContext('2d').drawImage(c,2-x0,2-y0);
    return pics[id]=o.toDataURL()},
  // the title screen: a small room of its own that turns slowly
  hero(c,alive){const ctx=c.getContext('2d'),none=()=>Array(9).fill(null),V0={slots:[[3,3,3,3,1,1],[2,2,2],[],[4,4,4,4,4],[],[1,1,1,1,1,1,1],[2,2],[],[5,5,5,3]],ench:['','spring','','','','','forge','',''],hz:none(),ice:[],fire:none(),rb:[],tt:[],open:Array(9).fill(true),down:[],held:-1,up:0,pick:null,peek:null,hall:0,bare:false,nudge:-1,keys:[]};
    const step=now=>{if(!alive())return;const q=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(w&&h){if(c.width!==w*q){c.width=w*q;c.height=h*q}
      aside(ctx,()=>{g.setTransform(q,0,0,q,0,0);W=w;H=h;VW=V0;SIZE=3;walls=true;const m=SIZE*GAP*Math.SQRT2,all=m*KY+(HIGH+.2)*KZ;S1=Math.min((w-8)/m,(h-4)/all);ox=w/2;oy=(h-all*S1)/2+(HIGH*KZ+m*KY/2)*S1;ang=Math.PI/4+(still.matches?0:now/9000);tm=now/1000;aim();A.back();A.room();ALL.slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>pile(i,now));A.front(now)})}
      if(!still.matches)setTimeout(()=>requestAnimationFrame(step),33)};requestAnimationFrame(step)}
};};
