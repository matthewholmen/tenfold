// The two-way tray, sketch only (Matt, Dec 30 2026): a tray at the edge that is one special tray from this side and another after a quarter turn.
// Its side is folded like a fan. The room always shows a block's side at 45°, first from one direction, then from the other, so one flank of every fold has the one picture and
// the other flank the other one: nothing is swapped, the turn itself brings it out. A thin strip of the other one stays in sight in the folds: that's the sign.
// The top is three slats that flip over one after another as you turn, on the same lines as the folds.
// This text goes into the room's own code: FOLD_BL inside BL, FOLD_TOP next to BASE. VW.duo[i] = [the one from views 0 and 2, the one from views 1 and 3]
// three looks: big = the first try, fine = more and deeper folds, so less of the other one shows and the steps in the picture are small,
// slats = flat, the picture whole, and only the turn flips it, slat by slat, like the top. n = how many, out = how far a fold stands out (in fold widths; .5 = the other one is out of sight)
const FOLDS={big:{n:3,out:.29,top:3},fine:{n:5,out:.38,top:3},slats:{n:3,top:3},
// Matt, Dec 30: those are hard to read standing still, and the button's turn is too fast to see them change. So these two change by themselves, just after the turn (swaps()):
// next = the other one hangs under this one as a small block; it pushes up and the two change places. knob = a switch with both colours; it clicks over and the new picture comes in from below
// Matt: the switch squeezed the picture, so it hangs under the block and the picture keeps the whole side. pics = the same with the two small pictures on it, the lit one is on
next:{n:7,swap:1,mini:1,room:.62},knob:{n:8,swap:1,bar:.36,room:.42},pics:{n:9,swap:1,pics0:1,bar:.54,room:.58}};
let FOLD=FOLDS.next;
const FOLD_COL={gold:'#ffd548',forge:'#e2401c',safe:'#7ea4d6',magnet:'#e0454f',under:'#1fb58f'};
const FOLD_BL=`
  const folds={};
  // the picture of e on face k, as you see it from the direction it's meant for. Kept, because a turn draws it at every frame
  const foldPic=(e,k,A1)=>{const m0=g.getTransform().a,id=[e,k,S1,BD,SG,m0,temple].join();if(ac===null&&folds[id])return folds[id];
    const real=[g,ang,X0,Y0,LT],[n,t]=nt(k),s=[-1,1].find(v=>((n[0]+t[0]*v)*(n[1]+t[1]*v)>0)===A1);ang=Math.atan2(n[1]+t[1]*s,n[0]+t[0]*s);aim();X0=Y0=0;LT=Math.max(0,Math.min(1,((n[0]*r[0]+n[1]*r[1])/.7071+1)/2));
    const q=[pt(k,0,0),pt(k,w,0),pt(k,0,h),pt(k,w,h)],x0=Math.min(...q.map(p=>p[0]))-4,y0=Math.min(...q.map(p=>p[1]))-4,x1=Math.max(...q.map(p=>p[0]))+4,y1=Math.max(...q.map(p=>p[1]))+4,c1=document.createElement('canvas');
    c1.width=Math.ceil((x1-x0)*m0);c1.height=Math.ceil((y1-y0)*m0);g=c1.getContext('2d');g.setTransform(m0,0,0,m0,-x0*m0,-y0*m0);g.lineJoin=g.lineCap='round';
    try{matOf(e).side(k)}finally{[g,ang,X0,Y0,LT]=real;aim()}
    const o={c:c1,x0,y0,w:x1-x0,h:y1-y0,q};if(ac===null)folds[id]=o;return o};
  // slice j of N of a flat picture, put where b0 (bottom left), b1 (bottom right) and b2 (top left) are
  const slice=(T0,j,N,b0,b1,b2)=>{const [a0,a1,a2]=T0.q,v=[(a1[0]-a0[0])/N,(a1[1]-a0[1])/N],y=[a2[0]-a0[0],a2[1]-a0[1]],o=[a0[0]+v[0]*j,a0[1]+v[1]*j],D=v[0]*y[1]-v[1]*y[0],V=[b1[0]-b0[0],b1[1]-b0[1]],Y=[b2[0]-b0[0],b2[1]-b0[1]];
    const a=(V[0]*y[1]-Y[0]*v[1])/D,b=(V[1]*y[1]-Y[1]*v[1])/D,c2=(Y[0]*v[0]-V[0]*y[0])/D,d2=(Y[1]*v[0]-V[1]*y[0])/D;
    g.save();g.transform(a,b,c2,d2,b0[0]-a*o[0]-c2*o[1],b0[1]-b*o[0]-d2*o[1]);g.drawImage(T0.c,T0.x0,T0.y0,T0.w,T0.h);g.restore()};
  // flat slats, each turning round its own middle. At rest: the whole picture, with a thin line for a seam and the other one's colour only at its ends, so no bars run over the picture. Three, so the middle stays free
  const slatSide=(k,duo)=>{const [n,t]=nt(k),N=FOLD.n,p=w/N,tt=duoTurn();F(k,0,f=>f.rect(0,0,w,h,'#1d1025',0));
    const l=[...Array(N).keys()].sort((a,b)=>depth(t[0]*(a-b),t[1]*(a-b)));
    for(const j of l){const u=slatAt(j,N,tt),e=u<.5?0:1,s=Math.cos(Math.PI*u),q=p/2*Math.abs(s),o=p/2*Math.sin(Math.PI*u)*(u<.5?1:-1),m=(j+.5)*p;if(q<.01)continue;
      const b0=pt(k,m-q,0,-o),b1=pt(k,m+q,0,-o*-1),b2=pt(k,m-q,h,-o),b3=pt(k,m+q,h,o);
      g.save();g.beginPath();for(const v of [b0,b1,b3,b2])g.lineTo(...v);g.closePath();g.clip();slice(foldPic(duo[e],k,!e),j,N,b0,b1,b2);const dk=.35*(1-Math.abs(s));if(dk>.01){g.fillStyle='rgba(20,8,30,'+dk.toFixed(3)+')';g.fillRect(-9999,-9999,19999,19999)}g.restore();
      if(u>0&&u<1)poly([b0,b1,b3,b2],0,1.2)}
    const e=tt<.02?1:tt>.98?0:-1;if(e>=0)for(let j=1;j<N;j++)F(k,0,f=>{f.line(j*p,0,j*p,h,1.1);for(const [y,s] of [[h,-1],[0,1]])f.path(pg([[j*p-.045,y],[j*p+.045,y],[j*p,y+s*.26]]),FOLD_COL[duo[e]],1)});F(k,0,f=>f.rect(0,0,w,h,0,1.9))};
  // picture e of face k on another flat piece of that face: u, v = its bottom left corner, a × b its size, q = how far out. Between two views it fades from the one's light to the other's
  const piece=(e,k,u,v,a,b,q=0)=>{const b0=pt(k,u,v,-q),b1=pt(k,u+a,v,-q),b2=pt(k,u,v+b,-q),t=duoTurn(),z=t*t*(3-2*t);if(Math.abs(b1[0]-b0[0])<.5)return;slice(foldPic(e,k,z<.999),0,1,b0,b1,b2);if(z>.001&&z<.999){g.save();g.globalAlpha*=z;slice(foldPic(e,k,false),0,1,b0,b1,b2);g.restore()}};
  const quad=(k,u,v,a,b,q=0)=>[pt(k,u,v,-q),pt(k,u+a,v,-q),pt(k,u+a,v+b,-q),pt(k,u,v+b,-q)];
  const swapSide=(k,duo)=>{const [n,t]=nt(k),{to,u}=swapOf(X0,Y0),eN=duo[to],eO=duo[1-to];
    if(FOLD.mini){const sm=.44,gap=.1,lo=-gap-h*sm,al=KS.includes((k+1)%4)?1:KS.includes((k+3)%4)?0:.5, // the small one hangs flush with the board's corner
      at=x=>{const s=sm+(1-sm)*x;return [al*(w-w*s),lo*(1-x),w*s,h*s]};
      F(k,0,f=>f.rect(0,0,w,h,'#1d1025',1.9));
      // a small block's other side, where no edge of the board is: only the part under the board's bottom shows
      const side2=(e,a,b,c1,d1,x)=>{if(x>.6)return;for(const [s,U] of [[1,a+c1],[-1,a]]){if((KS.includes((k+(s>0?1:3))%4))||depth(t[0]*s,t[1]*s)<.02)continue;const A0=pt(k,0,0),B0=pt(k,w,0),X=v=>A0[1]+(B0[1]-A0[1])*(v-A0[0])/(B0[0]-A0[0]);
        g.save();g.beginPath();g.moveTo(-999,X(-999));g.lineTo(9999,X(9999));g.lineTo(9999,9999);g.lineTo(-999,9999);g.closePath();g.clip();const lt=Math.max(0,Math.min(1,((t[0]*s*r[0]+t[1]*s*r[1])/.7071+1)/2));
        poly([pt(k,U,b),pt(k,U,b,c1),pt(k,U,b+d1,c1),pt(k,U,b+d1)],mix(mix(FOLD_COL[e],'#1d1025',.55).replace(/rgb[(](.*)[)]/,(_,q)=>'#'+q.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join('')),FOLD_COL[e],lt*.7),1.6);g.restore()}};
      const u1=Math.max(0,(u-.22)/.78),x=u1<1?1+2.2*(u1-1)**3+1.2*(u1-1)**2:1,put=(e,x,q)=>{const [a,b,c1,d1]=at(x);if(q>.005)for(const j of [0,.5]){const L=quad(k,a,b,c1,d1,q*j);poly(L,'#1c0d24',2)}side2(e,a,b,c1,d1,x);piece(e,k,a,b,c1,d1,q);poly(quad(k,a,b,c1,d1,q),0,x>.5?1.9:1.6)};
      // the old one shrinks on its way down, then the new one grows up in front of it. Both stay flush with the board, so at a corner it's one solid block
      const y=Math.min(1,u/.6);put(eO,1-y*y*(3-2*y),0);put(eN,x,0);
      return}
    // the picture: the new one comes in from below and pushes the old one out at the top
    const x=u*u*(3-2*u),kx=to?x:1-x;g.save();F(k,0,f=>f.path(whole,'#1d1025',0));g.clip();for(const [e,o] of [[eO,x*h],[eN,(x-1)*h]])if(Math.abs(o)<h){piece(e,k,0,o,w,h);poly(quad(k,0,o,w,h),0,1.6)}g.restore();F(k,0,f=>f.rect(0,0,w,h,0,1.9));
    // the switch: a bar under the block, round the corner where there is one; its free end has a side too
    const bh=FOLD.bar,b=-.07-bh,mid=b+bh/2;
    for(const [s,U] of [[1,w],[-1,0]]){if(KS.includes((k+(s>0?1:3))%4)||depth(t[0]*s,t[1]*s)<.02)continue;const A0=pt(k,0,0),B0=pt(k,w,0),X=v=>A0[1]+(B0[1]-A0[1])*(v-A0[0])/(B0[0]-A0[0]);
      g.save();g.beginPath();g.moveTo(-999,X(-999));g.lineTo(9999,X(9999));g.lineTo(9999,9999);g.lineTo(-999,9999);g.closePath();g.clip();poly([pt(k,U,b),pt(k,U,b,w),pt(k,U,b+bh,w),pt(k,U,b+bh)],'#2c203c',1.6);g.restore()}
    F(k,0,f=>f.rect(0,b,w,bh,c('#4a3866','#33254a'),1.7));
    if(FOLD.pics0){const H=bh-.1,A=H*w/h;for(const j of [0,1]){const U=m+(j?.27:-.27)-A/2,on=j?kx:1-kx;piece(duo[j],k,U,b+.05,A,H);if(on<1)poly(quad(k,U,b+.05,A,H),'rgba(20,8,30,'+(.42*(1-on)).toFixed(3)+')',0);F(k,0,f=>f.rect(U,b+.05,A,H,0,1.2))}
      const U=m-.27+.54*kx-A/2;F(k,0,f=>f.rect(U-.012,b+.038,A+.024,H+.024,0,3,'#ffc93c'));return}
    // one track in the colour of the tray that's on. The knob slides over first; only when it's there does the track change colour (Matt)
    const q=.13,C1=FOLD_COL[duo[u<1?1-to:to]];F(k,0,f=>f.path(()=>g.roundRect(.09,mid-q,w-.18,q*2,q),c(C1,mix(C1,'#1d1025',.25).replace(/rgb[(](.*)[)]/,(_,l)=>'#'+l.split(',').map(v=>(+v).toString(16).padStart(2,'0')).join(''))),1.7));
    raise(k,circ(.09+q+(w-.18-q*2)*kx,mid,.115),.07,c('#a996bd','#75648a'),c('#ffffff','#d8cfe2'),1.7)};
  const foldSide=(k,duo)=>{if(FOLD.swap)return swapSide(k,duo);if(!FOLD.out)return slatSide(k,duo);const [n,t]=nt(k),N=FOLD.n,p=w/N,out=p*FOLD.out,l=[];
    for(let j=0;j<N;j++)for(const s of [-1,1]){const u0=s<0?j*p:(j+.5)*p,u1=u0+p/2,o0=s<0?0:-out,o1=s<0?-out:0,m=[n[0]*(p/2)+t[0]*s*out,n[1]*(p/2)+t[1]*s*out],z=Math.hypot(...m),f=depth(m[0]/z,m[1]/z);
      if(f>.01)l.push({j,s,u0,u1,o0,o1,f,A1:(n[0]+t[0]*s)*(n[1]+t[1]*s)>0,at:depth(t[0]*(u0+u1)/2,t[1]*(u0+u1)/2)})}
    l.sort((a,b)=>a.at-b.at);
    for(const {j,u0,u1,o0,o1,f,A1} of l){const T0=foldPic(duo[A1?0:1],k,A1),b0=pt(k,u0,0,o0),b1=pt(k,u1,0,o1),b2=pt(k,u0,h,o0),b3=pt(k,u1,h,o1);
      g.save();g.beginPath();for(const q of [b0,b1,b3,b2])g.lineTo(...q);g.closePath();g.clip();slice(T0,j,N,b0,b1,b2);
      const fl=Math.max(0,Math.min(1,(.6-f)/.3));if(fl){g.save();g.globalAlpha*=fl;g.fillStyle=FOLD_COL[duo[A1?0:1]];g.fillRect(-9999,-9999,19999,19999);g.restore()} // seen edge-on, a picture is only noise: then it's one flat colour
      g.fillStyle='rgba(20,8,30,'+(.3*(1-f)).toFixed(3)+')';g.fillRect(-9999,-9999,19999,19999);g.restore();
      poly([b0,b1,b3,b2],0,f>.75?.9:.6)}
    for(let j=0;j<N;j++)for(const s of [-1,1]){const A1=(n[0]+t[0]*s)*(n[1]+t[1]*s)>0,e=duo[A1?0:1];poly([pt(k,(s<0?j:j+1)*p,h),pt(k,(j+.5)*p,h,-out),pt(k,(j+.5)*p,h)],FOLD_COL[e],0)}
    g.beginPath();for(let j=0;j<=N*2;j++)g.lineTo(...pt(k,j*p/2,h,j%2?-out:0));ink(1.7);g.beginPath();for(let j=0;j<=N*2;j++)g.lineTo(...pt(k,j*p/2,0,j%2?-out:0));ink(1.7)};
  const duoAt=(x,y)=>VW.duo?.[ALL.find(i=>{const p=pos(i);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01})];
`;
const FOLD_TOP=`
const duoOf=(x,y)=>VW.duo?.[ALL.find(i=>{const p=pos(i);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01})];
const duoTurn=()=>{const a=((ang/(Math.PI/2)-.5)%2+2)%2;return 1-Math.abs(a-1)}; // 0 = you see the first, 1 = the second
const slatAt=(j,N,t)=>{const u=Math.max(0,Math.min(1,(t-.12-.4*j/(N-1))/.34));return u*u*(3-2*u)};
// the change after a turn: each tray has a clock of its own, so it plays whole however fast you turn. It starts when the room has nearly landed; two trays never start together
const SWAPMS=460,SWAPLAG=230,swp={};let held=null;
const swapsAt=(x,y)=>ALL.find(i=>{const p=pos(i);return Math.abs(p[0]-x)+Math.abs(p[1]-y)<.01});
function swaps(now){if(!VW.duo||!FOLD.swap)return;const to=((Math.round((turnTo??ang)/(Math.PI/2)-.5)%2)+2)%2;let n=0;
  for(const i of ALL){if(!VW.duo[i])continue;const s=swp[i]??={to,t:-9e9,u:1};if(s.to!==to){s.to=to;s.t=still.matches?-9e9:now+(turnTo===null?0:SWAPLAG)+n*70;thumps.push({i,a:.3,t:s.t+SWAPMS*.5});s.u=0}n++;
    const u=held??Math.max(0,Math.min(1,(now-s.t)/SWAPMS));s.u=u;if(held!==null)continue;if(u<1)go()}}
const swapOf=(x,y)=>swp[swapsAt(x,y)]||{to:duoTurn()<.5?0:1,u:1};
const foldKey=()=>FOLD.n+Object.values(swp).map(s=>s.to+':'+s.u.toFixed(3)).join();
// the top: the old plate drops into the block, the new one comes up and stops with a small bump under the coins
function swapTop(x,y,z,duo){const {to,u}=swapOf(x,y),a=[[-ES,-ES],[ES,-ES],[ES,ES],[-ES,ES]].map(([p,q])=>P(x+p,y+q,z));if(u>=1){(BASE[duo[to]]||BASE.bank)(x,y,z);return}
  poly(a,'#1d1025',1.8);const old=u<.42,v=old?u/.42:(u-.42)/.58,D=old?v*v*.8:.8*(1-(1+2.4*(v-1)**3+1.4*(v-1)**2)),e=duo[old?1-to:to];
  g.save();if(D>0){g.beginPath();a.forEach(p=>g.lineTo(...p));g.closePath();g.clip()}(BASE[e]||BASE.bank)(x,y,z-D);if(D>0){g.fillStyle='rgba(20,8,30,'+Math.min(.75,D).toFixed(3)+')';g.fillRect(-9999,-9999,19999,19999)}g.restore();poly(a,0,1.8)}
function foldTop(x,y,z,duo){if(FOLD.swap)return swapTop(x,y,z,duo);const N=FOLD.top,t=duoTurn(),p=GAP/N,k=edgeSides(x,y)[0]??0,n=SIDES[k],c=[-n[1],n[0]],at=(u,v)=>P(x+c[0]*u+n[0]*v,y+c[1]*u+n[1]*v,z);
  poly([at(-ES,-ES),at(ES,-ES),at(ES,ES),at(-ES,ES)],'#1d1025',1.8);
  for(let j=0;j<N;j++){const u=slatAt(j,N,t);const e=duo[u<.5?0:1],o=duo[u<.5?1:0],s=Math.abs(Math.cos(Math.PI*u)),m=-ES+(j+.5)*p,q=p/2*s,g0=.016;if(s<.04)continue;
    const E0=at(m,0),ex=[at(m+1,0)[0]-E0[0],at(m+1,0)[1]-E0[1]],ey=[at(m,1)[0]-E0[0],at(m,1)[1]-E0[1]],D=ex[0]*ey[1]-ex[1]*ey[0];
    // squeezed towards its own middle line
    const f=s-1,a=1+f*ex[0]*ey[1]/D,b=f*ex[1]*ey[1]/D,c2=-f*ex[0]*ey[0]/D,d2=1-f*ex[1]*ey[0]/D,lift=Math.sin(Math.PI*u)*p*.5*S1*KZ;
    g.save();g.translate(0,-lift);g.beginPath();for(const [i1,i2] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.lineTo(...at(m+i1*q,i2*ES));g.closePath();g.save();g.clip();
    g.save();g.transform(a,b,c2,d2,E0[0]-a*E0[0]-c2*E0[1],E0[1]-b*E0[0]-d2*E0[1]);(BASE[e]||BASE.bank)(x,y,z);g.restore();
    if(s<1){g.fillStyle='rgba(20,8,30,'+(.35*(1-s)).toFixed(3)+')';g.fillRect(-9999,-9999,19999,19999)}g.restore();
    if(j<N-1&&s>.9)poly([at(m+q-.03,-ES),at(m+q+.03,-ES),at(m+q+.03,ES),at(m+q-.03,ES)],FOLD_COL[o],.8);
    if(s<1){g.beginPath();for(const [i1,i2] of [[-1,-1],[1,-1],[1,1],[-1,1]])g.lineTo(...at(m+i1*q,i2*ES));g.closePath();ink(1.2)}g.restore()}
  poly([at(-ES,-ES),at(ES,-ES),at(ES,ES),at(-ES,ES)],0,1.8)}
`;
const FOLD_HOOKS=[
 ['  const OB={\n',FOLD_BL+'  const OB={\n'],
 ['}else M.side(k);if((e||ob||SG!==5)','}else{const du=duoAt(x,y);if(du){foldSide(k,du);continue}M.side(k)}if((e||ob||SG!==5)'],
 ['ang,temple,bees()].join(),k=kept.sides','ang,temple,bees(),foldKey()].join(),k=kept.sides'],
 ['const BASE={};',FOLD_TOP+'const BASE={};'],
 ['  stand(e,h,x,y,z,n){\n    if(e){(BASE[e]||BASE.bank)(x,y,z)','  stand(e,h,x,y,z,n){\n    if(e){const du=duoOf(x,y);if(du)foldTop(x,y,z,du);else (BASE[e]||BASE.bank)(x,y,z)'],
 ['  tint,turn,size,go,','  tint,turn,size,go,at(u){ang=(u+.5)*Math.PI/2;turnTo=null;for(const i in swp)delete swp[i];go()},info:()=>({S1,BD,FULL}),hold(u=null){held=u;go()},'], // for checking: at = stop halfway a turn, hold = draw a swap at u
 ['dressedSides(now);askMark(now)','swaps(now);dressedSides(now);askMark(now)'],
 // the small blocks need room under the board
 ['(H-14)/(low0+.72*KZ)','(H-14)/(low0+(FOLD.room?FULL+.02+FOLD.room:.72)*KZ)'], // on a short screen the whole room gets smaller; every block keeps its full depth (Matt: the whole board looked too short)
 ['BD=Math.min(FULL,((H-14)/S1-low0)/KZ);const all=low0+BD*KZ','BD=Math.min(FULL,((H-14)/S1-low0)/KZ-(FOLD.room||0));const all=low0+(BD+(FOLD.room||0))*KZ']];
