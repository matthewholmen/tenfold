// The scenery kit (Dec 29 2026, a sketch): one shape per obstacle, cut from the room's own stone. scenery-kit.html puts this text inside dev/room.js, so it draws with
// the room's own tools (P, plane, SIDES, half, mix, tops…). VW.scn = {l: the kinds of obstacle in this level}
// A piece is a list of parts [outline, how far back it starts, how far back it ends], in a box from -.5 to .5 wide and 0 to 1 high. The first part is the furthest back
const SCN=(()=>{
  const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')}; // like the room's own, but gives a colour you can mix again
  const pg=(...l)=>()=>{l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()}, box=(x,y,w,h)=>pg([x,y],[x+w,y],[x+w,y+h],[x,y+h]);
  const disc=(x,y,q)=>()=>{g.moveTo(x+q,y);g.arc(x,y,q,0,7)}, ring=(x,y,q,w)=>()=>{g.moveTo(x+q,y);g.arc(x,y,q,0,Math.PI*2);g.closePath();g.moveTo(x+q-w,y);g.arc(x,y,q-w,Math.PI*2,0,true);g.closePath()};
  const all=(...l)=>()=>l.forEach(f=>f()), turned=(x,y,w,h,a)=>{const c=Math.cos(a),s=Math.sin(a);return pg(...[[-w,-h],[w,-h],[w,h],[-w,h]].map(([p,q])=>[x+p*c-q*s,y+p*s+q*c]))};
  const PART={
    ice:[[pg([-.46,0],[-.44,.36],[-.32,.58],[-.14,.3],[-.1,0]),.3,1],[pg([.1,0],[.12,.4],[.34,.68],[.45,.3],[.46,0]),.3,1],[pg([-.22,0],[-.2,.62],[.02,.98],[.18,.6],[.2,0]),0,.8]],
    wall:[...[-.35,0,.35].map(x=>[pg([x-.13,0],[x-.13,.68],[x,.9],[x+.13,.68],[x+.13,0]),.2,.7]),[box(-.5,.3,1,.15),0,.2]],
    sticky:[[()=>{g.moveTo(-.5,0);g.bezierCurveTo(-.5,.5,-.2,.5,-.16,.36);g.bezierCurveTo(-.12,.98,.3,.98,.3,.36);g.bezierCurveTo(.36,.4,.5,.3,.5,0);g.closePath()},0,1]],
    narrow:[[pg([-.36,0],[.36,0],[.36,.24],[.1,.38],[.1,.58],[.36,.72],[.36,.96],[-.36,.96],[-.36,.72],[-.1,.58],[-.1,.38],[-.36,.24]),0,1]],
    gate:[[all(box(-.17,0,.09,.7),box(.08,0,.09,.7)),.5,.7],[pg([-.46,0],[-.27,0],[-.27,.62],[.27,.62],[.27,0],[.46,0],[.46,.9],[-.46,.9]),0,1]],
    mirror:[[box(-.26,0,.52,.14),0,1],[ring(0,.6,.42,.13),.2,.8]],
    decay:[[pg([-.42,0],[.12,0],[.12,.34],[-.02,.42],[-.1,.66],[-.24,.56],[-.42,.8]),0,1],[turned(.32,.12,.13,.11,.3),0,.7]],
    disp:[[box(-.13,0,.26,.4),.15,.85],[pg([-.13,.34],[.13,.34],[.42,.74],[.42,.9],[-.42,.9],[-.42,.74]),0,1]],
    even:[[box(-.46,0,.92,.16),0,1],[all(disc(-.23,.38,.21),disc(.23,.38,.21)),.2,.8]],
    odd:[[box(-.46,0,.92,.16),0,1],[all(disc(-.23,.36,.2),disc(.23,.36,.2)),.2,.8],[disc(0,.72,.2),.2,.8]],
    low:[[pg([-.46,0],[.46,0],[.46,.22],[.16,.22],[.16,.48],[-.15,.48],[-.15,.76],[-.46,.76]),0,1]],
    fd:[[()=>{g.moveTo(-.44,0);g.lineTo(.44,0);g.lineTo(.44,.2);g.arc(0,.2,.44,0,Math.PI);g.closePath()},0,1],[box(-.3,.16,.6,.09),-.12,0]],
    spikes:[-.33,0,.33].map((x,j)=>[pg([x-.165,0],[x+.165,0],[x,j===1?1:.78]),.1,.7]),
    seesaw:[[pg([-.2,0],[.2,0],[0,.4]),.1,.9],[turned(0,.46,.5,.075,.34),0,1]],
    cuffs:[[ring(-.2,.34,.3,.12),.45,.85],[ring(.2,.34,.3,.12),0,.4]]};
  PART.lane=PART.wall;
  const stone=()=>temple&&SG!==1?ST.F[1]:HALL[1];
  // one piece on wall k: its middle u, its foot z, how big, how far back (o) and how thick it is; up = how far it has risen (0–1)
  function piece(e,k,n,u,z,m,o,th,front,top,up=1,lw=1.3){const P0=PART[e];if(!P0||up<=.01)return;const s=SIDES[k],t=[-s[1],s[0]],[h,w]=half(k),at=(off,fn)=>plane([s[0]*(h+off)+t[0]*(u-w),s[1]*(h+off)+t[1]*(u-w),z],[t[0]*m,t[1]*m,0],[0,0,m*up],fn);
    for(const [path,a0,b0] of P0){const N=Math.max(3,Math.ceil((b0-a0)*th/.02));for(let j=N;j>=0;j--)at(o+(a0+(b0-a0)*j/N)*th,f=>f.path(path,INK,lw*2));for(let j=N;j>0;j--)at(o+(a0+(b0-a0)*j/N)*th,f=>f.path(path,top,0));at(o+a0*th,f=>f.path(path,front,lw*.7))}}
  // which piece stands where: they take turns along the walls, so every view has them all
  const mixed=(l,j,m,k)=>l[(j+k*m)%l.length];
  let from=[],to=[],t0=-9e9,seen=0; // what stood there, what stands there now, and since when
  const RISE=420;
  function state(now){const l=VW.scn?.l||[];if(l.join()!==to.join()){from=to;to=l;t0=still.matches||!seen?-9e9:now}seen=1;return now-t0}
  const upAt=(ms,j)=>{const q=(ms-j*45)/RISE;return q<.5?[from,Math.max(0,1-Math.max(0,q)*2)]:[to,Math.min(1,(q-.5)*2)]}; // the old one goes into the stone, the new one comes out of it
  const show=(now,j)=>VW.snap?[VW.scn.l,1]:upAt(state(now),j), busy=now=>!VW.snap&&now-t0<RISE+400;
  // One piece per bay: a third of a wall. The middle bay is higher and belongs to the wall glyph, or to what hangs on the wall. The wall is level under the pieces (SCN.level, in place of its broken top), so their outline is all you see
  const LEVEL=1.5, SIZE=.82, GROUND=-.12;
  const on=()=>VW.scn&&VW.door==null, level=(k,j,z)=>!on()?z:j===2||j===3?VW.gly?.[k]?2.32:2.05:LEVEL;
  function crown(now){if(!on())return;
    const [F1,F2,F3]=stone();for(const k of [0,1,2,3]){const s=SIDES[k],c=s[0]*d[0]+s[1]*d[1];if(c>=-.001)continue;const n=half(k)[1]*2,lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),bays=walls||SG===5?[0,2]:[0,1,2];
      const front=mix(mix(F3,F2,.2+.7*lit),INK,.08),top=mix(mix(F2,F1,.7+.3*lit),'#ffffff',.06);g.save();g.globalAlpha=Math.min(1,-c*4);
      for(const q of bays){const [ks,up]=show(now,q+k);if(ks.length)piece(mixed(ks,q===2?1:q*2,2,k%2),k,n,(q+.5)*n/3,walls&&SG!==5?LEVEL:GROUND,SIZE,.0,.2,front,top,up*up*(3-2*up))}
      g.restore()}if(busy(now))go()}
  // one piece by itself, for the kit
  function pic(e,set){const c=document.createElement('canvas');c.width=c.height=220;aside(c.getContext('2d'),()=>{const was=[temple,INK];temple=true;INK='#1c0d24';ST=SETS[set];const s1=SG;SG=set;W=H=220;S1=170;ox=0;oy=0;ang=.42;NX=NY=1;aim();const [F1,F2,F3]=set===1?HALL[1]:ST.F[1],[X,Y]=P(-half(0)[0],0,0);ox=104-X;oy=182-Y;
      piece(e,2,GAP,GAP/2,0,.92,.01,.24,mix(F2,F1,.1),mix(F1,'#ffffff',.1));[temple,INK]=was;SG=s1;ST=SETS[SG]});return c.toDataURL()}
  return {crown,level,pic}})();
