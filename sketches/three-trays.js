// Three new trays, sketch only (Matt, Dec 30 2026): the Maw, the Pedestal and a trap, the Deadfall.
// The text goes into a copy of the room's own code (three-trays-room.js, the room as it was that day): NEW_MAT inside BL's MAT, NEW_BASE next to BASE, DEAD next to block().
// Maw: the pile stands in a mouth, and in the mouth lies the coin it eats next: the bottom one, in its own colour. At a deal the jaws open wide, slam shut, tear it in two and
// crush what's left (JAW: -1 wide open, 0 at rest, 1 shut). No eyes: a tray isn't a friend.
// Pedestal: a stone coin is already lying there, as thick as a real one, so nine coins on it are as tall as a full pile.
// Deadfall (Matt, Dec 30: the boulder in Indiana Jones): built like the other traps, a black iron platform with a yellow sign on its sides, so it goes on any tray and a special tray
// keeps its colour, marks and side. Only the trap has a platform (Matt). Take its last coin and the plate sinks, a boulder drops in, rolls next door and breaks into a pile of the
// two lowest numbers. A used one is a sunken, cracked plate without a sign.
const NEW_MAT=`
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
`;
const NEW_BASE=`
WORKMS.maw=760;
// how far the jaws are: opens, slams, holds, slams again
const JAWS=[[0,0],[.22,-1],[.29,-1],[.33,1],[.5,1],[.59,-.55],[.62,-.55],[.67,1],[.8,1],[1,0]];
function jawAt(t){const k=JAWS.findIndex(j=>j[0]>=t);if(k<1)return 0;const [a,u]=JAWS[k-1],[b,v]=JAWS[k],q=(t-a)/(b-a);return u+(v-u)*(v===1?q*q:q*q*(3-2*q))}
// the colours of the coin in the mouth at x, y; bitK = the one it's biting, lookK = for the pictures
let bitK=null,lookK;
function mawK(x,y,t){if(lookK!==undefined)return lookK;if(ac!==null&&t<.82&&bitK)return bitK;const i=ALL.find(j=>{const p=pos(j);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01}),v=VW.slots[i]?.[0];return v===undefined?null:gemOf(v)}
const PEDK=['#fff6e6','#e2d0bd','#a48d99','#ffffff'];
Object.assign(BASE,{
  maw(x,y,z){const u=ac===null?0:jawAt(ac),bone=['#fff3dc','#e2cdd0','#b79db0'];slate(x,y,z,'#9a63e6',f=>{f.rect(-.52,-.52,1.04,1.04,'#c79bff',1.2);f.dot(0,0,.5,'#8c1a4a',1.5);f.dot(0,0,.455,'#3a0826',0)});
    // teeth all round the hole; they close on the pile
    marks(()=>nearest([...Array(12).keys()].map(j=>{const a=j*Math.PI/6;return [Math.cos(a),Math.sin(a)]})).forEach(([a,b])=>{const big=Math.abs(Math.abs(a)-Math.abs(b))<.1,o=big?.68:.55,i0=(big?.5:.44)-(u>0?.08:.05)*u,s=big?.1:.085;bump(x,y,z,.045,[[a*o-b*s,b*o+a*s],[a*o+b*s,b*o-a*s],[a*i0,b*i0]],bone,1.2)}))},
  // the stone under the pile is one coin thick (PEDUP), a bit wider than a coin
  ped(x,y,z){slate(x,y,z,'#fff6e6',f=>{f.rect(-.49,-.49,.98,.98,'#e2703a',1.3)});marks(()=>FOUR().forEach(([a,b])=>stud(x+a*.45,y+b*.45,z,.06,.03,['#e6d6c2','#a892a0'])));
    gem(x,y,z,z+T,R*1.13,PEDK,false);cap(x,y,z+T,R*1.13,PEDK)}
});
`;
const DEAD=`
const ROCK=['#c9ad8c','#a0825f','#5f4738'],SUNK=.07;let sunkT={};
// its last coins are in your hand: the plate trembles inside a red line, and the tray the boulder will hit gets its shadow. warn = {a: the trap, b: that tray, t}
let warn=null;const warnU=now=>warn?Math.min(1,(now-warn.t)/160):0;
function shadowOn(i,x,y,z){if(warn?.b!==i)return;const now=performance.now(),u=warnU(now),q=(.5+.035*(still.matches?0:Math.sin((now-warn.t)/170)))*(1.25-.25*u);
  g.save();g.globalAlpha*=u;floorPlane(x,y,z+.015,f=>{f.dot(0,0,q,'rgba(14,6,20,.62)',0);f.path(()=>g.arc(0,0,q,0,7),0,S1*.04,'#ff4338')});
  if(!still.matches)for(let k=0;k<5;k++){const t=((now-warn.t)/520+k*.37)%1,w=k*2.4,[X,Y]=P(x+.46*Math.cos(w),y+.46*Math.sin(w),1.5*(1-t*t));g.globalAlpha=u*(1-t*.5);g.fillStyle=ROCK[k%2];const m=S1*.03;g.fillRect(X-m,Y-m,m*2,m*2)} // grit comes down
  g.restore()}
// h.w = waiting: the plate in its iron platform is up. Without it the plate has sunk, cracked, no sign
function deadBlock(x,y,z,h){const st=floorOf().map(c=>mix(c[0]==='#'?c:'#8a7a68','#1d1025',.12)),plateAt=(v,cracked,red=0,jx=0,jy=0)=>floorPlane(x+jx,y+jy,v,f=>{f.rect(-.37-jx,-.37-jy,.74,.74,'#120a1a',1.2);if(red){g.save();g.globalAlpha*=red;f.path(()=>g.rect(-.365-jx,-.365-jy,.73,.73),0,S1*.05,'#ff4338');g.restore()}f.rect(-.33,-.33,.66,.66,st[0],1.2);
    if(cracked)for(const l of [[-.33,.1,-.16,.04,-.06,-.1,.08,-.08,.18,-.33],[-.06,-.1,-.13,-.24,-.08,-.33],[.08,-.08,.18,.1,.33,.16],[.18,.1,.12,.24,.16,.33]])f.path(()=>{for(let j=0;j<l.length;j+=2)g[j?'lineTo':'moveTo'](l[j],l[j+1])},0,1.7)});
  const i=ALL.find(j=>{const p=pos(j);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01}),u=h.w?0:sunkT[i]&&!still.matches?Math.max(0,Math.min(1,(performance.now()-sunkT[i])/130)):1;
  slab(x,y,.46,.46,z,z+TB+(SUNK-TB)*u*u,IRON,u?null:(f,w,q)=>{const Y='#ffb02e'; // a boulder on a slope
    f.path(()=>{g.moveTo(w*.2,q*.5);g.lineTo(w*.8,q*.13);g.lineTo(w*.2,q*.13);g.closePath()},Y,0);f.dot(w*.52,q*.63,.078,Y,1.6)});
  const now=performance.now(),red=h.w&&warn?.a===i?warnU(now):0,j=red&&!still.matches?.014:0;plateAt(z+TB+(SUNK-TB)*u*u,u===1,red,j*Math.sin(now/17),j*Math.cos(now/13))}
// the boulder: a plain cracked stone (coins stuck in it looked like eyes). DROP, ROLL = ms for falling in and for rolling next door
const DROP=300,ROLL=430,BR0=.6,onBall=(a,c)=>{const q=Math.sqrt(1-c*c);return [q*Math.cos(a),q*Math.sin(a),c]},
  // cracks that wander over the stone, and chips
  CRACKS=[[.2,.9],[1.6,.1],[3,.75],[4.2,-.35],[5.3,.45],[.6,-.7],[2.4,-.55]].map(([a,c],j)=>[...Array(6).keys()].map(k=>onBall(a+k*.2*(j%2?1:-1)+(k%2?.1:-.06),Math.max(-.97,Math.min(.97,c-k*.17+(k%2?.07:-.04)))))),CHIPS=[...Array(15).keys()].map(j=>onBall(j*2.4+.5,1-2*(j+.5)/15));
let bld=null,wreck=null,bldAt=null; // bldAt: stopped at so many ms, for checking
function rock(x,y,z,q,way,roll){const [X,Y]=P(x,y,z+q),a=q*S1;shape(()=>g.arc(X,Y,a,0,7),ROCK[1],0);g.save();g.beginPath();g.arc(X,Y,a,0,7);g.clip();
  shape(()=>g.arc(X+a*.22,Y-a*.26,a*.84,0,7),ROCK[0],0);shape(()=>{g.arc(X,Y,a*1.02,0,7);g.arc(X+a*.24,Y-a*.24,a*1.04,0,7,true)},ROCK[2],0);
  const C1=Math.cos(roll),S2=Math.sin(roll),at=([u,v,w])=>{const f=u*way[0]+v*way[1],e=-u*way[1]+v*way[0],f1=f*C1+w*S2,w1=-f*S2+w*C1,A1=f1*way[0]-e*way[1],B1=f1*way[1]+e*way[0];return [X+(A1*r[0]+B1*r[1])*a,Y+((A1*d[0]+B1*d[1])*KY-w1*KZ)*a,(A1*d[0]+B1*d[1])*KZ+w1*KY]};
  CHIPS.forEach((n,j)=>{const [x1,y1,see]=at(n);if(see<.15)return;const t=Math.atan2(y1-Y,x1-X),b=a*(.05+.025*(j%3));g.save();g.translate(x1,y1);g.rotate(t);g.beginPath();for(const [u,v] of [[0,-1.5],[.9,-.2],[.3,1.4],[-.8,.4]])g.lineTo(u*b*see,v*b);g.closePath();g.restore();g.fillStyle=ROCK[2];g.fill()});
  g.strokeStyle='#3a2620';g.lineWidth=Math.max(1.4,a*.05);for(const l of CRACKS){const q=l.map(at);g.beginPath();let on=false;for(const [x1,y1,see] of q){if(see<.05){on=false;continue}g[on?'lineTo':'moveTo'](x1,y1);on=true}g.stroke()}
  g.restore();shape(()=>g.arc(X,Y,a,0,7),0,2.2)}
function boulder(items,now){if(warn)go();
  if(bld){const t=bldAt??now-bld.t,[a,b]=[pos(bld.a),pos(bld.b)],way=[(b[0]-a[0])/GAP,(b[1]-a[1])/GAP];if(t>DROP+ROLL)bld=null;else if(t>0){
    const s0=.3,u=Math.min(1,t/DROP),v=Math.max(0,(t-DROP)/ROLL),e=v*v*.45+v*.55,go1=-s0+(t<DROP?0:(GAP+s0)*e),x=a[0]+way[0]*go1,y=a[1]+way[1]*go1,end=bld.top,z=t<DROP?SUNK+3.1*(1-u*u):SUNK+(end-SUNK)*e+Math.sin(Math.PI*Math.min(1,v*1.02))*.42*(1-.3*v);
    items.push([Math.max(depth(x,y),depth(...(v<.5?a:b)))+.02,()=>{const [X,Y]=P(x,y,.02+(end-.02)*e);g.save();g.globalAlpha=.45*(t<DROP?u:1);shape(()=>g.ellipse(X,Y,BR0*S1*.9,BR0*S1*.9*KY,0,0,7),'#120816',0);g.restore();
      rock(x,y,z,BR0,way,go1/BR0*1.5)}])}go()}
  if(wreck){const t=bldAt!==null?bldAt-DROP-ROLL:now-wreck.t,u=t/620;if(u>=1)wreck=null;else if(u>0){const [x,y]=pos(wreck.i);items.push([depth(x,y)+.6,()=>{
    for(let j=0;j<8;j++){const w=j*.785+.3,m=.3+.55*Math.sqrt(u),[X,Y]=P(x+Math.cos(w)*m,y+Math.sin(w)*m,.25+.2*u);g.save();g.globalAlpha=.75*(1-u)**1.5;shape(()=>g.arc(X,Y,S1*(.13+.2*u),0,7),'#d8c4ac',0);g.restore()}
    for(let j=0;j<13;j++){const w=j*2.4,m=(.45+.75*rnd(j*3))*u,[X,Y]=P(x+Math.cos(w)*(.25+m),y+Math.sin(w)*(.25+m),Math.max(.05,wreck.z+.35+2.3*u*(.5+rnd(j))-3.6*u*u)),q=S1*(.09+.12*rnd(j*7))*(1-.35*u),n=5+j%2;g.save();g.globalAlpha=Math.min(1,(1-u)*3);
      const pts=[...Array(n).keys()].map(k=>{const a=k/n*6.283+j+u*(j%2?7:-7),l=q*(.75+.4*rnd(j*5+k));return [X+l*Math.cos(a),Y+l*Math.sin(a)]});poly(pts,ROCK[j%3?1:0],1.7);g.beginPath();g.moveTo(...pts[0]);g.lineTo(X,Y);g.lineTo(...pts[2]);ink(1.1);g.restore()}}])}go()}}
`;
const NEW_HOOKS=[
 ['  const MAT={\n','  const MAT={\n'+NEW_MAT],
 ['ebOf=e=>e?EB:0;',"ebOf=e=>e==='ped'?T:e?EB:0;"],
 ['function block(x,y,z,h){\n',DEAD+"function block(x,y,z,h){\n  if(h.t==='dead')return deadBlock(x,y,z,h);\n"],
 ['// the Forge at work: a tongue of fire',NEW_BASE+'// the Forge at work: a tongue of fire'],
 ['  fenceRun(items);\n','  fenceRun(items);boulder(items,now);\n'],
 ['const lift0=(h,n)=>h.trap?',"const lift0=(h,n)=>h.t==='dead'&&!h.w?SUNK-HB:h.trap?"],
 ['const zs=A.stand(s.ench[i],h,x,y,down,n);','const zs=A.stand(s.ench[i],h,x,y,down,n);shadowOn(i,x,y,down);'],
 // both looks have this line: the plate has sunk, so its coins lie lower
 ["block(x,y,z,h);return z+TB}","block(x,y,z,h);return z+(h.t==='dead'&&!h.w?SUNK:TB)}",1],
 ['what=l.map(i=>[i,VW.ench[i],',"what=l.map(i=>[i,VW.ench[i],VW.ench[i]==='maw'?VW.slots[i][0]:'',"],
 // one block by itself: e = its tray, h = its trap, c = its coins, u = how far along it is in what it does, a = turned, ball = with the boulder over it
 ['  tint,turn,size,go,',`  tint,turn,size,go,
  // the Maw on tray i takes its bite, and the boulder: from trap a to tray b. Both return when it hits, in ms
  bite(i){if(still.matches)return 0;bitK=gemOf(VW.slots[i][0]);work(i);go();return WORKMS.maw*.33},
  boulder(a,b){if(still.matches)return 0;const t=performance.now()+110;sunkT={[a]:t-110};bld={t,a,b,top:topZ(b)};wreck={t:t+DROP+ROLL,i:b,z:topZ(b)};go();return {land:110+DROP,hit:110+DROP+ROLL}},
  warn(a,b){warn=a<0?null:{a,b,t:performance.now()};go()},
  stopAt(ms){bldAt=ms;go()},
  look(e,h,c,u=null,a=0,q=3,ball=0){const up=c.length*8+ball*80;lookK=c.length?gemOf(c[0]):null;const cv1=document.createElement('canvas');cv1.width=150*q;cv1.height=(172+up)*q;
    aside(cv1.getContext('2d'),()=>{g.scale(q,q);S1=74;BD=FULL;ox=75;oy=58+up;ang=Math.PI/4+a*Math.PI/2;aim();tm=.4;setRoom(VW.set,VW.paper,VW.base);BL.side(0,0,e,null,[0,1,2,3]);ac=u;if(u!==null)BL.side(0,0,e,null,[0,1,2,3]);
      if(!e)floorPlane(0,0,0,f=>A.tile(0,f,false));hush=0;const z=A.stand(e,h,0,0,0,c.length);hush=0;ac=null;c.forEach((v,j)=>A.coin(v,0,0,z+j*T,1,j<c.length-1,j>0&&c[j-1]===v,c[j+1]===v));if(ball)rock(-.1,0,.75,BR0,[0,1],.6)});lookK=undefined;
    setRoom(VW.set,VW.paper,VW.base);return cv1.toDataURL()},`]];
