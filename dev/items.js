// The items as solid objects, and what they do in the turning room (Dec 26 2026). Loaded before room.js, which hands over its camera,
// light and drawing tools as R; the pictures for item slots, shop and Guide come from the same objects. Tried out in sketches/items.html.
// A new item needs a row in OBJ (its parts), maybe a POSE, and an act in ACTS. MATS = what things are made of.
window.makeItems=R=>{
const {P,KY,KZ,T,ALL,pos,zOf,topZ,depth,glow,shape,star,flame,skull,rnd,gemOf,GEMS,PAL,RAIN,face,same,A}=R;
let g,S1,ox,oy,d,r,ang,VW,tm,hk,temple,INK,burst,pop;const sync=()=>{({g,S1,ox,oy,d,r,ang,VW,tm,hk,temple,INK,burst,pop}=R.vars())}; // the room's own variables, read again at every picture
const EV=()=>[d[0]*KZ,d[1]*KZ,KY]; // from the board to the camera
const h2=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), mh=(a,b,t)=>{a=h2(a);b=h2(b);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cb=(X,a,Y,b)=>[0,1,2].map(i=>X[i]*a+Y[i]*b);
// frames: x right, y up, z towards you. flatF faces the camera (icons), roomF stands on the floor
const flatF=(o,s=1)=>({o,s,X:[r[0],r[1],0],Y:[-d[0]*KY,-d[1]*KY,KZ],Z:EV()}), roomF=(o,s=1)=>({o,s,X:[r[0],r[1],0],Y:[0,0,1],Z:[d[0],d[1],0]});
const rz=(f,a)=>({...f,X:cb(f.X,Math.cos(a),f.Y,Math.sin(a)),Y:cb(f.X,-Math.sin(a),f.Y,Math.cos(a))}),
  rx=(f,a)=>({...f,Y:cb(f.Y,Math.cos(a),f.Z,Math.sin(a)),Z:cb(f.Y,-Math.sin(a),f.Z,Math.cos(a))}),
  ry=(f,a)=>({...f,X:cb(f.X,Math.cos(a),f.Z,-Math.sin(a)),Z:cb(f.X,Math.sin(a),f.Z,Math.cos(a))});
const pt3=(f,p)=>[0,1,2].map(i=>f.o[i]+f.s*(f.X[i]*p[0]+f.Y[i]*p[1]+f.Z[i]*p[2]));
// a flat outline with thickness; a shape turned round an axis; a box
function ext(q,z,h,c,o={}){let A0=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length];A0+=p[0]*n[1]-n[0]*p[1]});if(A0<0)q=q.slice().reverse();const n=q.length,v=[...q.map(p=>[p[0],p[1],z+h]),...q.map(p=>[p[0],p[1],z-h])],I=[...q.keys()];
  return {v,f:[I,I.map(i=>2*n-1-i),...I.map(i=>[i,i+n,(i+1)%n+n,(i+1)%n])],c,...o}}
function lat(pr,n,c,o={}){const [x,y,z]=o.at||[0,0,0],v=[],f=[],ph=o.ph||0;pr.forEach(([q,h])=>{for(let k=0;k<n;k++){const a=ph+k/n*Math.PI*2,p=[q*Math.sin(a),h,q*Math.cos(a)];v.push(o.ax==='x'?[x+p[1],y-p[0],z+p[2]]:o.ax==='z'?[x+p[0],y-p[2],z+p[1]]:[x+p[0],y+p[1],z+p[2]])}});
  for(let j=0;j<pr.length-1;j++)for(let k=0;k<n;k++){const m=(k+1)%n;f.push([j*n+k,j*n+m,(j+1)*n+m,(j+1)*n+k])}
  const L=pr.length-1;f.push([...Array(n).keys()].reverse());f.push([...Array(n).keys()].map(k=>L*n+k));return {v,f,c,...o}}
const bx=(x,y,z,a,b,h,c,o)=>ext([[x-a,y-b],[x+a,y-b],[x+a,y+b],[x-a,y+b]],z,h,c,o);
// what things are made of: a = the body, b = trim, h = the handle. The same in every room and both looks (Matt, Dec 27 2026: they changed from
// room to room and couldn't be recognised): bright steel, gold and warm wood, with the same dark line, so they show on any background
const MATS={a:['#f4f8fd','#b4c2d4','#627189'],b:['#ffe27a','#f7b52c','#b4701a'],h:['#d08a4c','#a1602f','#603517']}, LINE='#1c0d24', ICEC=['#c8fff6','#5fe6dc','#2aa7b4'];
let EW=1.5,GL=1; // line weight; how far glows reach (less in icons)
// Draws solids into a small picture of their own with a depth for every pixel, so nothing behind can ever show through, however
// parts sit inside or around each other. Lines go wherever two surfaces meet or one passes in front of another.
// l: solids and {at0,fn} extras (light, flames), which show only where nothing is in front. floor: cut off below the floor
const tmpC=document.createElement('canvas');let BZ=new Float32Array(0),BI=new Int32Array(0),BC=new Uint32Array(0),BO=new Uint32Array(0);
const u32=h=>{const n=parseInt(h.slice(1),16);return (255<<24|(n&255)<<16|n&0xff00|n>>16)>>>0};
const discs={},disc=q=>{const k=Math.round(q*4)/4;return discs[k]||=(()=>{const o=[],n=Math.ceil(k);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++)if(x*x+y*y<=k*k+.01)o.push([x,y]);return o})()};
function things(f,l,o={}){
  const X=[r[0],r[1],0],Y=[-d[0]*KY,-d[1]*KY,KZ],E=EV(),m=g.getTransform().a||1,ss=o.ss||(m>=2?1:2),q=S1*m*ss,u=f.s*q,px=EW*m*ss,pad=Math.ceil(px)+ss+1,cam=p=>{const a=pt3(f,p);return [dot3(a,X)*q,dot3(a,Y)*q,dot3(a,E)*q]};
  const FC=[],LC=[0];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,gid=0;
  for(const p of l){if(!p.v)continue;const c=typeof p.c==='string'?MATS[p.c]:p.c,w=p.v.map(cam),K=p.v.map(v=>v.map(n=>Math.round(n*1e3)).join()),fs=[],ed={};
    for(const a of w){x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,-a[1]);y1=Math.max(y1,-a[1])}
    for(const I of p.f){let a=0,b=0,e=0;for(let i=0;i<I.length;i++){const s=w[I[i]],t=w[I[(i+1)%I.length]];a+=(s[1]-t[1])*(s[2]+t[2]);b+=(s[2]-t[2])*(s[0]+t[0]);e+=(s[0]-t[0])*(s[1]+t[1])}
      const L=Math.hypot(a,b,e);if(L<1e-6)continue;const F={I,w,n:[a/L,b/L,e/L],id:-1,p};fs.push(F);for(let i=0;i<I.length;i++){const s=K[I[i]],t=K[I[(i+1)%I.length]];if(s!==t)(ed[s<t?s+'|'+t:t+'|'+s]||=[]).push(F)}}
    // faces that bend gently into each other are one surface: no line between them
    const up=F=>F.up?F.up=up(F.up):F;for(const k in ed){const e=ed[k];for(let i=1;i<e.length;i++)for(let j=0;j<i;j++)if(dot3(e[i].n,e[j].n)>.8){const a=up(e[i]),b=up(e[j]);if(a!==b)a.up=b}}
    for(const F of fs){const T0=up(F);if(T0.id<0){T0.id=++gid;LC[gid]=u32(LINE)}F.id=T0.id;if(F.n[2]<.004)continue;
      const [a,b,e]=F.n,t=Math.max(0,Math.min(1,((b*KZ+e*KY)*.62+a*.4+(e*KZ-b*KY)*.16+.32)/1.05));F.k=u32(t<.5?mh(c[2],c[1],t*2):mh(c[1],c[0],t*2-1));FC.push(F)}}
  const back=l.filter(p=>p.fn&&p.back),front=l.filter(p=>p.fn&&!p.back),draw=p=>p.fn(P(...pt3(f,p.at0)),S1*f.s);back.forEach(draw);
  if(!FC.length)return front.forEach(draw);
  x0=Math.floor((x0-pad)/ss)*ss;y0=Math.floor((y0-pad)/ss)*ss;const w=Math.ceil((x1+pad-x0)/ss)*ss,h=Math.ceil((y1+pad-y0)/ss)*ss,N=w*h;
  if(BZ.length<N){BZ=new Float32Array(N);BI=new Int32Array(N);BC=new Uint32Array(N);BO=new Uint32Array(N)}BZ.fill(-1e9,0,N);BI.fill(0,0,N);BC.fill(0,0,N);
  for(const F of FC){const I=F.I,v=F.w,[a,b,e]=F.n,o0=v[I[0]];let lo=1e9,hi=-1e9;for(const i of I){lo=Math.min(lo,-v[i][1]);hi=Math.max(hi,-v[i][1])}
    for(let y=Math.max(0,Math.ceil(lo-y0-.5)),ye=Math.min(h-1,Math.floor(hi-y0-.5));y<=ye;y++){const vy=-(y+y0+.5),xs=[];
      for(let i=0;i<I.length;i++){const s=v[I[i]],t=v[I[(i+1)%I.length]];if(s[1]<=vy!==t[1]<=vy)xs.push(s[0]+(vy-s[1])/(t[1]-s[1])*(t[0]-s[0]))}xs.sort((a,b)=>a-b);
      for(let k=0;k+1<xs.length;k+=2)for(let x=Math.max(0,Math.ceil(xs[k]-x0-.5)),xe=Math.min(w-1,Math.ceil(xs[k+1]-x0-.5)-1);x<=xe;x++){
        const z=o0[2]-(a*(x+x0+.5-o0[0])+b*(vy-o0[1]))/e,n=y*w+x;if(z>BZ[n]&&!(o.floor&&vy*KZ+z*KY<0)){BZ[n]=z;BI[n]=F.id;BC[n]=F.k}}}}
  // lines: thin where surfaces meet, heavier round the outside and where something stands in front
  const thin=[],bold=[],near2=.11*u,self=.24*u,look=(n,m2)=>{const a=BI[n],b=BI[m2];if(a===b&&(!a||Math.abs(BZ[n]-BZ[m2])<self))return;const D=Math.abs(BZ[n]-BZ[m2]),c=LC[BZ[n]>BZ[m2]?a:b];(D>near2?bold:thin).push(n,c)};
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const n=y*w+x;look(n,n+1);look(n,n+w)}
  for(const [L,q2] of [[thin,px*.4],[bold,px*.64]]){const D=disc(Math.max(.5,q2));for(let i=0;i<L.length;i+=2){const n=L[i],x=n%w,y=n/w|0;for(const [a,b] of D){const X2=x+a,Y2=y+b;if(X2>=0&&Y2>=0&&X2<w&&Y2<h)BC[Y2*w+X2]=L[i+1]}}}
  const W2=w/ss,H2=h/ss,im=new ImageData(W2,H2),out=new Uint32Array(im.data.buffer);
  if(ss===1)out.set(BC.subarray(0,N));else for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){let R0=0,G0=0,B0=0,A0=0;for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const c=BC[(y*ss+j)*w+x*ss+i];if(c){A0++;R0+=c&255;G0+=c>>8&255;B0+=c>>16&255}}if(A0)out[y*W2+x]=(Math.round(A0*255/ss/ss)<<24|Math.round(B0/A0)<<16|Math.round(G0/A0)<<8|Math.round(R0/A0))>>>0}
  if(tmpC.width<W2||tmpC.height<H2){tmpC.width=Math.max(tmpC.width,W2);tmpC.height=Math.max(tmpC.height,H2)}const tc=tmpC.getContext('2d');tc.clearRect(0,0,tmpC.width,tmpC.height);tc.putImageData(im,0,0);
  g.drawImage(tmpC,0,0,W2,H2,ox+x0/(m*ss),oy+y0/(m*ss),W2/m,H2/m);
  for(const p of front){const c=cam(p.at0),x=Math.round(c[0]-x0),y=Math.round(-c[1]-y0),n=y*w+x;if(x>=0&&y>=0&&x<w&&y<h&&BZ[n]>c[2]+.14*u)continue;if(o.floor&&c[1]*KZ+c[2]*KY<0)continue;draw(p)}}
const ball=(x,y,z,q,c)=>lat([...Array(9).keys()].map(k=>{const a=(k/8-.5)*Math.PI;return [Math.max(.001,q*Math.cos(a)),q*Math.sin(a)]}),16,c,{at:[x,y,z],lit:1});
const gm=(v,x,y,z,q,h)=>lat([[q,0],[q,h*.72],[q*.84,h]],8,GEMS[v-1].slice(0,3),{at:[x,y,z],ph:Math.PI/8});
const ring=(R1,R2,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([R2*Math.cos(a),R2*Math.sin(a)])}for(let i=n;i>=0;i--){const a=a0+(a1-a0)*i/n;o.push([R1*Math.cos(a),R1*Math.sin(a)])}return o};
const arrow=(x,y,L,q,h,hw)=>[[x-L/2,y-q],[x+L/2-h,y-q],[x+L/2-h,y-hw],[x+L/2,y],[x+L/2-h,y+hw],[x+L/2-h,y+q],[x-L/2,y+q]];
const FL=['#e2401c','#ff9a2e','#ffe98a'];
const RB=['#ff5a4f','#ffc93c','#46c86a','#4f9cff'], HEAD=.5; // HEAD: where the hammer's head sits on its handle
const spark=(x,y,z,q)=>({at0:[x,y,z],fn:([X,Y],s)=>{glow(X,Y,q*s*2.4*GL,'255,200,90',.9);star(X,Y,q*s*(1+.2*Math.sin(tm*20)),'#fff6c9')}});
const W3=['#ffffff','#e4dcf6','#9d8fc0'];
let lev=.62; // how far the Off switch's lever leans
// for the pictures below: the coins' colours, stone, iron, and a part moved, turned round the upright axis, or scaled
const Gc=k=>GEMS[k].slice(0,3), STONE=['#fff0cf','#dcbd8d','#8a6848'], IRONC=['#5d6478','#3b4054','#1f2130'], CREAM=['#fffdf2','#f3e8cd','#b3a183'], HONEY=['#ffdf78','#f0a52e','#a4601a'];
const mv=(p,x,y,z)=>({...p,v:p.v.map(q=>[q[0]+x,q[1]+y,q[2]+z])}), tw=(p,a)=>({...p,v:p.v.map(([x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)])}), sc=(l,k)=>l.map(p=>p.v?{...p,v:p.v.map(q=>q.map(n=>n*k))}:{...p,at0:p.at0.map(n=>n*k)});
const lay=p=>({...p,v:p.v.map(([x,y,z])=>[x,z,-y])}), stick=(a,b,w,c)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L*w,(b[0]-a[0])/L*w];return ext([[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]]],a[2]||0,w,c)}; // lay = flat on the ground
const OBJ={
  hammer:()=>[lat([[.1,-1.05],[.11,.3]],16,'h'),lat([[.155,-1.1],[.155,-.88]],16,'b'),bx(0,HEAD,0,.44,.33,.33,'a'),bx(-.52,HEAD,0,.12,.39,.39,'b'),bx(.52,HEAD,0,.12,.39,.39,'b'),ext([[0,HEAD-.17],[.17,HEAD],[0,HEAD+.17],[-.17,HEAD]],.34,.05,GEMS[0].slice(0,3))],
  off:()=>{const c=Math.cos(lev),n=Math.sin(lev),q=.1,b=-.58,l=1.12;return [bx(0,-.78,0,.82,.2,.5,'a'),bx(0,-.52,0,.34,.1,.26,'b'),ext([[-q*c,b+q*n],[q*c,b-q*n],[q*c+l*n,b-q*n+l*c],[-q*c+l*n,b+q*n+l*c]],0,.09,'h'),ball((l+.12)*n,b+(l+.12)*c,0,.25,GEMS[lev>0?0:3].slice(0,3))]},
  axe:()=>[lat([[.09,-1.1],[.11,.62]],16,'h'),lat([[.15,-1.12],[.15,-.9]],16,'b'),ext([[-1.02,.12],[-.62,.52],[-.2,.72],[.2,.72],[.62,.52],[1.02,.12],[.56,.3],[.2,.4],[-.2,.4],[-.56,.3]],0,.13,'a'),bx(0,.56,0,.2,.24,.2,'b')],
  dyna:()=>[...[[-.33,-.05],[.33,-.05],[0,.3]].map(([x,z])=>lat([[.26,-.95],[.3,-.88],[.3,.42],[.24,.5]],12,GEMS[0].slice(0,3),{at:[x,0,z]})),...[[-.33,-.05],[.33,-.05],[0,.3]].map(([x,z])=>lat([[.32,-.32],[.32,-.12]],12,'b',{at:[x,0,z]})),{at0:[0,.5,.3],fn:([X,Y],s)=>{g.lineCap='round';for(const [w,c] of [[EW*3.4,LINE],[EW*1.5,'#f3e3b8']])shape(()=>{g.moveTo(X,Y);g.quadraticCurveTo(X+s*.02,Y-s*.36,X+s*.32,Y-s*.4)},0,w,c)}},spark(.34,.92,.3,.27)],
  piggy:()=>{const c=['#ffb3c4','#f07f9c','#a84464'];return [lat([[.02,-.68],[.24,-.62],[.42,-.48],[.53,-.26],[.56,0],[.53,.24],[.44,.44],[.3,.58],[.12,.66]],20,c,{ax:'x',at:[0,0,0]}),lat([[.22,-.1],[.22,.24]],16,c,{ax:'x',at:[.58,-.02,0]}),...[[-.3,.28],[.3,.28],[-.3,-.28],[.3,-.28]].map(([x,z])=>bx(x,-.6,z,.12,.2,.12,c)),...[-.26,.26].map(z=>ext([[.12,.38],[.42,.34],[.34,.76]],z,.12,c)),lat([[.24,-.05],[.24,.05]],20,'b',{ax:'z',at:[-.12,.72,.05]}),{at0:[.4,.16,.4],fn:([X,Y],s)=>shape(()=>g.arc(X,Y,s*.075,0,7),LINE,0)}]},
  chain:()=>{const l=(x,c)=>ext(ring(.33,.6,0,Math.PI*2,24).map(([X,y])=>[X*1.12+x,y*.86]),0,.13,c),b=l(.36,'a');b.v=b.v.map(([x,y,z])=>[x,y*.5-z*.866,y*.866+z*.5]);return [l(-.36,'b'),b]},
  frost:()=>[lat([[.3,-.8],[.34,.4],[.02,1]],6,ICEC),lat([[.2,-.8],[.24,.0],[.02,.42]],6,ICEC,{at:[-.52,0,.12]}),lat([[.2,-.8],[.22,.12],[.02,.56]],6,ICEC,{at:[.5,0,.1]}),bx(0,-.86,.05,.9,.12,.5,'a')],
  // the pictures of the bar on Home: a room with a pile in it, a cup, the Guide, and the Map
  home:()=>{const W=['#f7dcaa','#cfa674','#7d5842'],F=['#fff0cf','#e6c894','#94704c'],k=.78,w=[[-.9,-.7],[.9,-.7],[.9,.5],[.6,.5],[.6,.24],[.2,.24],[.2,.5],[-.2,.5],[-.2,.24],[-.6,.24],[-.6,.5],[-.9,.5]],b=ext(w,0,.12,W),a=ext([[-.9,-.7],[.66,-.7],[.66,.24],...w.slice(4)],0,.12,W); // a stops at b, so the corner is clean
    return [bx(0,-.84,0,.95,.2,.95,F),{...b,v:b.v.map(([x,y,z])=>[x,y,z-.78])},{...a,v:a.v.map(([x,y,z])=>[z-.78,y,-x])},gm(1,-.05,-.64,-.1,.46,.36),gm(3,-.05,-.28,-.1,.46,.36),gm(2,.5,-.64,.5,.36,.34)].map(p=>({...p,v:p.v.map(q=>q.map(n=>n*k))}))},
  records:()=>[bx(0,-.92,0,.56,.16,.44,'h'),lat([[.4,-.76],[.34,-.64],[.13,-.52],[.13,-.26],[.3,-.16],[.54,.08],[.64,.4],[.66,.84],[.74,.86],[.74,.98]],20,'b'),lat([[.6,.97],[.6,1]],20,['#b4701a','#8a4d12','#5a2d0c']),
    ...[-1,1].map(q=>ext(ring(.2,.38,-Math.PI/2,Math.PI/2,14).map(([x,y])=>[q*(x*1.05+.56),y+.46]),0,.1,'b')),ext([[0,.14],[.24,.42],[0,.7],[-.24,.42]],.6,.12,GEMS[0].slice(0,3))],
  guide:()=>{const c=GEMS[4].slice(0,3),z=.4;return [bx(.04,0,0,.7,.88,.3,['#fffdf2','#f3e8cd','#b3a183']),...[-.34,.34].map(z=>bx(0,0,z,.78,.98,.06,c)),bx(-.76,0,0,.08,.98,.4,c),lat([[.44,.39],[.44,.5],[.36,.56]],8,'b',{ax:'z',at:[.04,0,0],ph:Math.PI/8}),
    ext([[.8,1],[.8,.62],[.42,1]],z,.05,'b'),ext([[.8,-1],[.8,-.62],[.42,-1]],z,.05,'b')]},
  dice:()=>{const P0=['#5b2140','#3a1230','#1c0d24'],q=.62,d=(ax,at)=>lat([[.13,-.02],[.13,.02]],14,P0,{ax,at});return [bx(0,0,0,q,q,q,['#ffffff','#f1e6f6','#a896bd']),d('z',[0,0,q]),d('z',[-.32,.32,q]),d('z',[.32,-.32,q]),d('x',[q,.28,.28]),d('x',[q,-.28,-.28]),lat([[.17,-.02],[.17,.02]],14,GEMS[0].slice(0,3),{at:[0,q,0]})]},
  map:()=>{const at=(k,p)=>{const a=k%2?.5:-.5,c=Math.cos(a),n=Math.sin(a);return {...p,v:p.v.map(([x,y,z])=>[(k-1)*.6+x*c+z*n,y,z*c-x*n])}},q=[['#fffdf0','#fff0c4','#a8865a'],['#e6f8b8','#a9d873','#5a8a3c']],R0=['#ff8a80','#f5333f','#8c1034'],x=[[0,.07],[.13,.2],[.2,.13],[.07,0],[.2,-.13],[.13,-.2],[0,-.07],[-.13,-.2],[-.2,-.13],[-.07,0],[-.2,.13],[-.13,.2]];
    return [0,1,2].map(k=>at(k,bx(0,0,0,.345,.78,.05,q[k%2]))).concat([[0,-.12,-.42],[0,.1,-.14],[1,-.12,.08],[1,.12,-.1]].map(([k,X,Y])=>at(k,bx(X,Y,.07,.08,.08,.03,GEMS[1].slice(0,3)))),at(2,ext(x.map(([X,Y])=>[X*1.35,Y*1.35+.2]),.08,.05,R0)))},
  // the Guide's basics
  merge:()=>[gm(1,-.72,-.8,0,.44,.3),gm(1,-.72,-.5,0,.44,.3),gm(1,-.72,-.2,0,.44,.3),gm(1,-.72,.1,0,.44,.3),ext(arrow(.05,-.2,.62,.12,.34,.32),.1,.12,'b'),gm(2,.82,-.8,0,.48,.34),gm(2,.82,-.46,0,.48,.34)],
  deal:()=>[bx(0,-.86,0,.78,.2,.78,STONE),gm(1,0,-.66,0,.52,.3),gm(3,-.1,.02,.05,.46,.28),gm(2,.12,.62,-.05,.46,.28)],
  boss:()=>[ext([[-.95,-1],[.95,-1],[.95,.95],[.6,.95],[.6,.68],[.2,.68],[.2,.95],[-.2,.95],[-.2,.68],[-.6,.68],[-.6,.95],[-.95,.95]],0,.3,STONE),...[-1,1].map(q=>ext([[0,-1],[q*.6,-1],[q*.6,-.1],[q*.44,.24],[0,.42]],.3,.06,'h')),bx(0,-.72,.36,.6,.07,.05,IRONC),{at0:[0,-.12,.42],fn:([X,Y],s)=>skull(X,Y,s*.36)}],
  turn:()=>{const a=(o)=>{const p=ring(.86,1.14,.35+o,2.45+o,14);return [lay(ext(p,-.62,.07,'b')),lay(ext([[.62,0],[1.38,0],[1,.42]].map(([x,y])=>{const t=2.4+o;return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]}),-.62,.07,'b'))]};
    return sc([...a(0),...a(Math.PI),bx(0,-.5,0,.44,.44,.44,STONE),gm(2,0,-.06,0,.36,.3),gm(1,0,.24,0,.36,.3)],.86)},
  look:()=>[lat([[.62,-.1],[.62,.1]],24,['#d6f4ff','#9fd8f2','#5a9cc0'],{ax:'z',at:[-.18,.2,0]}),ext(ring(.58,.78,0,Math.PI*2,28).map(([x,y])=>[x-.18,y+.2]),0,.17,'b'),stick([.36,-.36],[.96,-.98],.13,'h')],
  shop:()=>[bx(0,-.62,0,.85,.36,.5,'h'),bx(0,-.24,.04,.95,.07,.6,STONE),...[-.8,.8].map(x=>bx(x,.2,-.35,.06,.42,.06,'h')),...[0,1,2,3,4].map(k=>{const x=-.8+k*.4,c=k%2?CREAM:Gc(0),q=[[-.5,.86],[.62,.46],[.62,.3],[-.5,.7]];const e=ext(q,0,.2,c);return {...e,v:e.v.map(([a,b,z])=>[x+z,b,a])}}),gm(3,-.45,-.17,.2,.22,.2),gm(4,.05,-.17,.25,.22,.3),gm(5,.5,-.17,.2,.22,.2)],
  full:()=>sc([bx(0,-.95,0,1.05,.14,1.05,STONE),...[0,1,2].flatMap(x=>[0,1,2].flatMap(z=>{const c=[1,3,2,5,4,1,2,3,5][x*3+z],n=[3,2,3,2,3,2,2,1,2][x*3+z];return Array.from({length:n},(_,k)=>gm((c+k*2)%5+1,(x-1)*.68,-.81+k*.34,(z-1)*.68,.31,.34))}))],.9),
  lock:()=>[ext(ring(.3,.48,-.1,Math.PI+.1,14).map(([x,y])=>[x,y+.12]),0,.11,'a'),bx(0,-.42,0,.72,.52,.3,'b'),lat([[.17,.28],[.17,.34]],14,['#5b2140','#3a1230','#1c0d24'],{ax:'z',at:[0,-.32,0]}),ext([[-.07,-.36],[.07,-.36],[.12,-.7],[-.12,-.7]],.31,.03,['#5b2140','#3a1230','#1c0d24'])],
  // the boss rooms: one thing you'd find in each (the pictures on the doors and the map)
  miser:()=>[bx(0,0,-.1,.92,.92,.5,'a'),lat([[.68,.4],[.68,.5],[.6,.56]],20,IRONC,{ax:'z'}),...[0,1,2].map(k=>{const a=k*Math.PI/3;return stick([-.5*Math.cos(a),-.5*Math.sin(a),.62],[.5*Math.cos(a),.5*Math.sin(a),.62],.06,'b')}),lat([[.2,.6],[.2,.76]],14,'b',{ax:'z'})],
  trick:()=>[lat([[.95,-.12],[.95,.02]],28,['#5b4a86','#3c2f63','#211a3b'],{ax:'z'}),ext([...Array(17).keys()].map(k=>{const a=Math.PI*(.5+k/16);return [.88*Math.cos(a)+.1,.88*Math.sin(a)]}).concat([...Array(15).keys()].map(k=>{const a=Math.PI*(1.5-(k+1)/16);return [.42*Math.cos(a)+.1,.88*Math.sin(a)]})),.1,.1,['#fffbe0','#f2e3a4','#a8935a']),...[[.5,.36],[.62,-.2],[.3,-.5]].map(([x,y])=>lat([[.08,.02],[.08,.08]],8,CREAM,{ax:'z',at:[x,y,0]}))],
  mason:()=>{const c=['#f08a62','#c9553a','#7c2c22'];return [bx(-.5,-.72,0,.46,.24,.42,c),bx(.5,-.72,0,.46,.24,.42,c),bx(0,-.2,0,.46,.24,.42,c),tw(bx(.05,.32,0,.46,.24,.42,c),.5),bx(0,-.46,0,.4,.03,.36,CREAM)]},
  conductor:()=>{const c=['#ffb27a','#d9713a','#7f3a1c'],e=['#a5ecd0','#56b597','#28685a'];return [lat([[.27,-1],[.27,.3]],16,c,{at:[-.42,0,0]}),ball(-.42,.42,0,.3,c),lat([[.27,-.42],[.27,.9]],16,c,{ax:'x',at:[0,.42,0]}),lat([[.4,-1],[.4,-.8]],16,e,{at:[-.42,0,0]}),lat([[.4,.72],[.4,.92]],16,e,{ax:'x',at:[0,.42,0]}),lat([[.36,-.16],[.36,.0]],16,e,{at:[-.42,0,0]}),lat([[.17,.9],[.17,.94]],16,IRONC,{ax:'x',at:[0,.42,0]})]},
  weaver:()=>{const c=['#a58be0','#6b4fb0','#36256b'],l=[-1,1].flatMap(q=>[[.72,.5],[.92,.12],[.9,-.34],[.66,-.72]].flatMap(([x,y],k)=>[stick([q*.3,.1-k*.12,0],[q*x*.82,y*.5+.34,0],.05,['#8f7ad0','#5a4699','#2e2154']),stick([q*x*.82,y*.5+.34,0],[q*x*1.1,y*1.1-.12,0],.045,['#8f7ad0','#5a4699','#2e2154'])]));
    return [...l,ball(0,.18,-.05,.56,c),ball(0,-.38,.22,.34,c),...[-.13,.13].map(x=>ball(x,-.34,.52,.09,Gc(2))),ext([[0,.36],[.16,.2],[0,.04],[-.16,.2]],.52,.05,Gc(0))]},
  turnstile:()=>{const G=[];for(let k=0;k<10;k++){const a=k/10*Math.PI*2,w=.16;for(const [q,o] of [[.7,-w*1.3],[.98,-w*.8],[.98,w*.8],[.7,w*1.3]])G.push([q*Math.cos(a+o),q*Math.sin(a+o)])}const c=['#d8ff7a','#8fd437','#3f7d1a'];
    return [ext(G,-.1,.16,'a'),lat([[.26,.06],[.26,.14]],14,IRONC,{ax:'z'}),ext([[-.8,.62],[-.42,.94],[.1,1.04],[.6,.86],[.86,.5],[.78,.16],[.62,.2],[.58,.42],[.4,.42],[.34,-.02],[.2,-.12],[.08,.02],[.04,.4],[-.18,.42],[-.24,.2],[-.36,.14],[-.46,.24],[-.5,.46],[-.66,.46]],.12,.09,c)]},
  toll:()=>[bx(-.72,-.3,0,.22,.7,.22,IRONC),bx(-.72,.5,0,.28,.1,.28,'b'),ball(-.72,.72,0,.17,Gc(0)),...[0,1,2,3,4].map(k=>bx(-.36+k*.34,.12,.1,.17,.14,.12,k%2?CREAM:Gc(0))),bx(0,-.98,0,1,.08,.4,STONE)],
  twins:()=>{const o=(q,z,h,c)=>ext([...Array(28).keys()].map(k=>{const a=k/28*Math.PI*2;return [q*.66*Math.cos(a),q*Math.sin(a)+.18]}),z,h,c);return [o(.98,0,.1,'b'),o(.8,.1,.03,['#e4f6ff','#a9d6f2','#5f93bd']),stick([-.2,.42,.15],[.12,.8,.15],.035,CREAM),stick([-.28,.06,.15],[.24,.68,.15],.05,CREAM),bx(0,-.94,0,.5,.1,.3,'b'),bx(0,-.8,0,.1,.12,.08,'b')]},
  vise:()=>[bx(0,-.86,0,.9,.16,.5,'a'),bx(-.78,-.05,-.05,.12,.7,.2,IRONC),bx(.78,-.05,-.05,.12,.7,.2,IRONC),bx(0,.66,-.05,.95,.13,.28,IRONC),lat([[.12,.3],[.12,1.02]],12,'a'),bx(0,1.02,0,.42,.07,.09,'b'),bx(0,.16,0,.6,.14,.42,'a'),gm(1,0,-.7,.05,.46,.36),gm(1,0,-.34,.05,.46,.34)],
  rot:()=>[lat([[.3,-1],[.24,-.5],[.22,.1]],14,CREAM),lat([[.5,-.08],[.9,.0],[.94,.18],[.76,.56],[.42,.82],[.02,.92]],20,['#e78bd0','#b0489e','#5e2260']),...[[.5,.5,.55],[-.42,.62,.5],[.1,.3,.93],[-.62,.2,.68]].map(([x,y,z])=>ball(x,y-.05,z*.9,.13,CREAM)),lat([[.13,-1],[.1,-.6]],10,CREAM,{at:[.72,0,.2]}),lat([[.32,-.62],[.28,-.44],[.02,-.28]],14,['#c6ee4a','#8fc41c','#55800f'],{at:[.72,0,.2]})],
  bees:()=>[...[[.62,.78],[.8,.82],[.86,.86],[.76,.8],[.54,.6],[.3,.34]].map(([a,b],k)=>lat([[a*.92,-.98+k*.32],[a+.02,-.9+k*.32],[a+.02,-.74+k*.32],[a*.92,-.66+k*.32]],18,HONEY)),lat([[.24,.72],[.24,.9]],18,['#5b2f14','#3d1d0c','#1f0e06'],{ax:'z',at:[0,-.5,0]})],
  checker:()=>[...[0,1].flatMap(x=>[0,1].map(z=>bx(-.4+x*.8,-.9,-.4+z*.8,.4,.13,.4,(x+z)%2?['#7c5a94','#553a6b','#2d1d3d']:CREAM))),lat([[.44,-.77],[.44,-.62],[.3,-.5],[.18,-.2],[.16,.2],[.34,.3],[.34,.38]],18,'b'),ball(0,.62,0,.32,'b')],
  fire:()=>[bx(0,-.3,0,.8,.7,.6,IRONC),bx(0,.46,0,.9,.09,.7,'a'),lat([[.22,.5],[.22,1.05]],12,IRONC,{at:[.4,0,-.2]}),ext([[-.5,-.72],[.5,-.72],[.5,-.1],[.3,.2],[-.3,.2],[-.5,-.1]],.6,.04,['#7a1f12','#4c120c','#260806']),{at0:[0,-.6,.68],fn:([X,Y],s)=>{glow(X,Y-s*.25,s*.8*GL,'255,150,60',.6);flame(X,Y,.42*s,3,FL,GL**3)}}],
  jester:()=>[[0,.42,-.1,0],[-.52,-.34,.1,1],[.52,-.34,.1,4]].map(([x,y,z,c])=>lat([[.01,-.62],[.44,0],[.01,.62]],4,Gc(c),{at:[x,y,z]})),
  thorn:()=>[bx(0,-.86,0,.92,.16,.92,['#f0a8b4','#b9596c','#6a2537']),...[[-.48,-.48,1.15],[.48,-.48,1.3],[-.48,.48,.95],[.48,.48,1.1],[0,0,1.7]].map(([x,z,h])=>lat([[.27,-.7],[.2,-.7+h*.4],[.01,-.7+h]],6,Gc(0),{at:[x,0,z]}))],
  forecast:()=>[ball(0,.24,0,.78,['#ece0ff','#a583ea','#54359c']),lat([[.62,-1],[.62,-.86],[.4,-.74],[.46,-.5]],18,'b'),{at0:[-.2,.42,.74],fn:([X,Y],q)=>star(X,Y,q*.3,'#fff6c9')},{at0:[.28,.02,.74],fn:([X,Y],q)=>star(X,Y,q*.17,'#fff6c9')}]};
// the special coins' pictures are the coins themselves: coinPic in room.js
const POSE={home:[.62,-.785,0],records:[.3,-.32,0],guide:[.3,-.5,-.12],map:[.35,-.12,-.06],dice:[.55,-.6,.1],axe:[.25,-.5,-.55],hammer:[.32,-.6,-.62],dyna:[.42,-.45,-.16],merge:[.5,-.3,0],boss:[.28,-.45,0],turn:[.62,-.6,0],look:[.2,-.35,0],full:[.75,-.785,0],miser:[.3,-.5,0],trick:[.2,-.35,.25],conductor:[.35,-.5,0],weaver:[.3,-.3,0],turnstile:[.15,-.45,0],twins:[.2,-.45,0],toll:[.35,-.35,0],jester:[.3,-.5,0],thorn:[.45,-.6,0],checker:[.45,-.6,0],chain:[.45,-.55,.5],piggy:[.35,-.5,0],forecast:[.3,-.2,0]};
// ---- The pictures of Dec 30 2026 (sketches/new-pictures.html; Matt): an item is a tool or an object, a charm is a trinket, an idol or jewelry,
// an upgrade is the thing it changes with a gold plus. Coins lie down
{ const PI=Math.PI, RED=Gc(0), BLUE=Gc(1), GOLD=Gc(2), GREEN=Gc(3), VIO=Gc(4), TEAL=Gc(5), GLASSC=['#ffffff','#cfe9fb','#86aecb'], SAND=['#ffe9ad','#f2c264','#a8742a'], DARK=['#4a2348','#2d1233','#1c0d24'], WHITE=['#ffffff','#f6f0ff','#b9aacd'], JADE=['#8ff0bd','#35b57f','#12614a'];
  // a part turned in the picture's plane, round (x,y); tipped round the sideways axis
  const tz=(p,a,x=0,y=0)=>({...p,v:p.v.map(([X,Y,Z])=>[x+(X-x)*Math.cos(a)-(Y-y)*Math.sin(a),y+(X-x)*Math.sin(a)+(Y-y)*Math.cos(a),Z])});
  const tx=(p,a,y=0,z=0)=>({...p,v:p.v.map(([X,Y,Z])=>[X,y+(Y-y)*Math.cos(a)-(Z-z)*Math.sin(a),z+(Y-y)*Math.sin(a)+(Z-z)*Math.cos(a)])});
  const oval=(x,y,a,b=a,n=30)=>[...Array(n).keys()].map(k=>{const t=k/n*Math.PI*2;return [x+a*Math.cos(t),y+b*Math.sin(t)]});
  const hoop=(x,y,R=.26,w=.13,c='b')=>ext(ring(R-w,R,0,2*PI,22).map(([X,Y])=>[X+x,Y+y]),0,.09,c); // the ring a charm hangs from
  const plus=(x,y,z,q=.4)=>{const t=q*.36;return ext([[-t,-q],[t,-q],[t,-t],[q,-t],[q,t],[t,t],[t,q],[-t,q],[-t,t],[-q,t],[-q,-t],[-t,-t]].map(([X,Y])=>[X+x,Y+y]),z,.13,'b')};
  const slab=(a,b,q)=>[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].flatMap(([u,v,k])=>[...Array(6).keys()].map(j=>{const t=(k+j/5)*PI/2;return [u*(a-q)+q*Math.cos(t),v*(b-q)+q*Math.sin(t)]}));
  const one=(x,y,k,z,c,h=.08)=>ext([[-.32,.3],[-.02,.62],[.2,.62],[.2,-.62],[-.08,-.62],[-.08,.24],[-.2,.12]].map(([X,Y])=>[X*k+x,Y*k+y]),z,h,c);
  const cross=(x,y,q,t,z,c,h=.08)=>ext([[-t,-q],[t,-q],[t,-t],[q,-t],[q,t],[t,t],[t,q],[-t,q],[-t,t],[-q,t],[-q,-t],[-t,-t]].map(([X,Y])=>[X+x,Y+y]),z,h,c);
  const O8=q=>[...Array(8).keys()].map(k=>[q*Math.cos((k+.5)*PI/4),q*Math.sin((k+.5)*PI/4)]);
  const nine=(x,y,z,k,c)=>[ext(ring(.15*k,.36*k,0,2*PI,24).map(([X,Y])=>[X+x,Y+y+.2*k]),z,.07,c),stick([x+.27*k,y+.18*k,z],[x,y-.56*k],.1*k,c)];
  const bolt=(x,y,z,k,c,h=.05)=>ext([[.22,1.02],[-.56,-.14],[-.06,-.14],[-.24,-1.02],[.56,.2],[.06,.2]].map(([X,Y])=>[x+X*k,y+Y*k]),z,h,c);
  const bell=(y,k,c='b')=>lat([[.78,-.62],[.8,-.5],[.6,-.36],[.52,.1],[.44,.42],[.24,.6],[.001,.64]].map(([a,b])=>[a*k,b*k+y]),24,c);
  // the coins lie down, like on the board: their numbers and arrows are raised on top
  const flat=l=>l.map(lay), down=c=>lat([[1,-.5],[1,.12],[.88,.22]],8,c,{ax:'z',ph:PI/8}), LIE=[.92,-.2,0];
  OBJ.up=()=>flat([down(GREEN),cross(-.39,-.1,.29,.104,.3,WHITE,.09),one(.37,-.1,.99,.3,WHITE,.09)]);POSE.up=LIE;
  OBJ.down=()=>flat([down(BLUE),bx(-.39,-.1,.3,.29,.104,.09,WHITE),one(.37,-.1,.99,.3,WHITE,.09)]);POSE.down=LIE;
  OBJ.swap=()=>{const o=O8(1),e=o[0][0],arr=(y,q)=>ext([[-.6,-.11],[.1,-.11],[.1,-.31],[.64,0],[.1,.31],[.1,.11],[-.6,.11]].map(([X,Y])=>[X*q,Y+y]),.3,.08,WHITE);return flat([ext([[e,0],...o.slice(0,4),[-e,0]],-.14,.36,RED),ext([[-e,0],...o.slice(4),[e,0]],-.14,.36,BLUE),arr(.44,1),arr(-.44,-1)])};POSE.swap=LIE;
  OBJ.goal=()=>flat([lat([[1,-.5],[1,.18]],8,'b',{ax:'z',ph:PI/8}),lat([[.8,.18],[.8,.24]],8,GREEN,{ax:'z',ph:PI/8}),ext([[-.5,.02],[-.32,.22],[-.1,-.0],[.36,.46],[.54,.28],[-.1,-.38]],.32,.08,WHITE)]);POSE.goal=LIE;
  OBJ.short=()=>sc([...flat([down(VIO),...nine(-.06,-.06,.3,1.05,WHITE)]),tx(tw(plus(.78,-.3,1.02,.4),.2),-.92,-.3,1.02)],.92);POSE.short=LIE;
  // items: tools and objects
  OBJ.rainbow=()=>{const t=[[-.78,-.62],[.62,-.62],[-.08,.72]],o=[];
    RB.forEach((c,k)=>{const a=.52-k*.31,a2=a-.31,x=.06,y=.02,L=1.2;o.push(ext([[x,y+.02],[x+L*Math.cos(a),y+L*Math.sin(a)],[x+L*Math.cos(a2),y+L*Math.sin(a2)]],0,.13,[mh(c,'#ffffff',.3),c,mh(c,'#2a1035',.4)]))});
    return [...o,stick([-1.08,-.14,0],[-.3,.08],.07,WHITE),ext(t,0,.42,GLASSC)]};POSE.rainbow=[.2,-.42,0];
  OBJ.sort=()=>[lay(ext(ring(.86,1.02,0,2*PI,28),.12,.26,'h')),lat([[.88,-.06],[.88,.04]],28,'a'),
    ...[-2,-1,0,1,2].flatMap(x=>[-2,-1,0,1,2].filter(z=>x*x+z*z<6).map(z=>bx(x*.31,.045,z*.31,.085,.01,.085,DARK))),gm(1,.16,.05,-.16,.42,.34),...[[-.5,-.95],[.12,-1.2],[.66,-.9]].map(([x,y])=>gm(2,x,y,.25,.24,.26))];POSE.sort=[.8,-.35,0];
  OBJ.all=()=>[lat([[.1,-.1],[.1,1.25]],12,'h'),lat([[.15,1.1],[.15,1.32]],12,'b'),ext([[-.22,.0],[.22,.0],[.4,-.35],[.74,-1.1],[-.74,-1.1],[-.4,-.35]],0,.24,SAND),...[-.36,0,.36].map(x=>ext([[x*.8-.02,-.5],[x*.8+.02,-.5],[x*1.3+.02,-1.09],[x*1.3-.02,-1.09]],.24,.01,['#a8742a','#a8742a','#a8742a'])),ext([[-.38,-.26],[.38,-.26],[.45,-.46],[-.45,-.46]],0,.29,RED),lat([[.24,-.08],[.24,.16]],14,'b')];POSE.all=[.2,-.4,-.6];
  OBJ.fuse=()=>{const f=(q,c,z)=>ext([[0,0],[.3*q,.16*q],[.38*q,.42*q],[.0,1.1*q],[-.38*q,.42*q],[-.3*q,.16*q]].map(([x,y])=>[-.42-y,.66+x]),0,z,c);
    return [lat([[.44,-1.1],[.5,-1.02],[.5,-.12],[.42,.08],[.2,.2],[.2,.3]],20,RED,{at:[.42,0,0]}),lat([[.51,-.72],[.51,-.42]],20,CREAM,{at:[.42,0,0]}),lat([[.13,.3],[.13,.66]],12,'b',{at:[.42,0,0]}),ball(.42,.66,0,.17,'b'),lat([[.12,-.55],[.12,.0]],14,'b',{ax:'x',at:[.42,.66,0]}),lat([[.22,-.86],[.22,-.48]],16,'a',{ax:'x',at:[.42,.66,0]}),lat([[.16,.16],[.16,.24]],12,IRONC,{ax:'x',at:[.42,.66,0]}),f(.9,['#a8dcff','#3f9bff','#1a3f9e'],.1),f(.52,WHITE,.16)]};POSE.fuse=[.2,-.45,0];
  OBJ.rewind=()=>[lat([[.72,-1.08],[.72,-.92]],22,'b'),lat([[.72,.92],[.72,1.08]],22,'b'),...[0,1,2].map(k=>lat([[.06,-.94],[.06,.94]],10,'h',{at:[.62*Math.sin(k*2*PI/3+.5+PI/3),0,.62*Math.cos(k*2*PI/3+.5+PI/3)]})),
    lat([[.5,-.92],[.52,-.7],[.48,-.5]],20,SAND),lat([[.48,-.5],[.36,-.3],[.09,-.06],[.09,.06]],20,GLASSC),lat([[.09,.06],[.3,.26],[.42,.42]],20,SAND),lat([[.42,.42],[.52,.68],[.5,.92]],20,GLASSC)];POSE.rewind=[.25,-.4,.12];
  // charms: trinkets, idols and jewelry. They hang from a gold ring or stand on a foot
  OBJ.bell=()=>[bell(.36,1),hoop(0,1.14,.24,.12),bolt(0,-.55,0,.56,VIO,.12)].map(p=>sc([p],.93)[0]);POSE.bell=[.18,-.35,.0];
  OBJ.insure=()=>{const a0=-PI*.32,a1=PI*1.32,n=26,o=[],q=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;o.push([.82*Math.cos(a),-.88*Math.sin(a)])}for(let k=n;k>=0;k--){const a=a0+(a1-a0)*k/n;q.push([.46*Math.cos(a),-.54*Math.sin(a)])}
    return [ext([...o,...q],0,.14,'b'),...[-.18,.16,.5,.84,1.18].map(t=>{const a=t*PI;return ext(oval(.64*Math.cos(a),-.71*Math.sin(a),.075,.075,12),.15,.02,DARK)})]};POSE.insure=[.2,-.4,0];
  OBJ.lean=()=>{const side=q=>[[0,.55],[.2,.46],[.4,.22],[.5,-.08],[.3,-.02],[.52,-.26],[.5,-.52],[.36,-.8],[.0,-1.22]].map(([x,y])=>[q*x*(q>0?1:.9),y+(q<0&&x===.3?-.3:0)]);
    const L=[[0,.55],[-.2,.46],[-.38,.22],[-.48,-.1],[-.48,-.36],[-.27,-.33],[-.44,-.58],[-.32,-.84],[0,-1.22]], Q=side(1);
    return [ext([...L,...Q.slice(1,-1).reverse()],0,.07,WHITE),ext([[0,-1.23],[-.33,-.84],[-.44,-.58],[-.2,-.76],[0,-.6],[.2,-.76],[.49,-.55],[.37,-.8]],0,.085,TEAL),ext([[-.045,.6],[.045,.6],[.03,-1.0],[-.03,-1.0]],.08,.05,'b'),lat([[.14,.44],[.18,.58],[.13,.78]],14,'b'),hoop(0,.99,.24,.12)]};POSE.lean=[.12,-.35,-.42];
  const rod=(a,b,w,c)=>{const D=b.map((v,i)=>v-a[i]),L=Math.hypot(...D),d=D.map(v=>v/L),u=[d[1],-d[0],0],m=Math.hypot(...u),e=u.map(v=>v/m),f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],n=14,v=[a,b].flatMap(p=>[...Array(n).keys()].map(k=>{const t=k/n*2*PI;return p.map((q,i)=>q+w*(e[i]*Math.cos(t)+f[i]*Math.sin(t)))}));
    return {v,f:[[...Array(n).keys()],[...Array(n).keys()].map(k=>2*n-1-k),...[...Array(n).keys()].map(k=>[k,k+n,(k+1)%n+n,(k+1)%n])].map(q=>q.reverse()),c}};
  // Fuzzy dice (key gambler): a plush cube. e = how square, bumps in the pile of its fur: gentle enough that no lines show inside, only a woolly edge
  const plush=(x,y,z,e=3.7)=>{const n=(Math.abs(x)**e+Math.abs(y)**e+Math.abs(z)**e)**(-1/e),b=1+.026*(Math.sin(12*x+1)*Math.sin(12*y+2)+Math.sin(12*y+4)*Math.sin(12*z+1)+Math.sin(12*z+3)*Math.sin(12*x+5));return [x*n*b,y*n*b,z*n*b]};
  const fuzz=(q,c)=>{const N=20,v=[],f=[];for(const [a,b] of [[0,1],[1,2],[2,0]])for(const s of [1,-1]){const o=v.length,k=3-a-b;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const p=[0,0,0];p[a]=Math.tan((i/N*2-1)*PI/4);p[b]=Math.tan((j/N*2-1)*PI/4);p[k]=s;v.push(plush(...p).map(n=>n*q))}
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const A0=o+i*(N+1)+j,l=[A0,A0+N+1,A0+N+2,A0+1];f.push(s>0?l:l.reverse())}}return {v,f,c}};
  OBJ.gambler=()=>{const q=.52,die=(c,dot,a,b)=>{const d=(ax,at)=>lat([[.27*q,-.14],[.27*q,.05],[.2*q,.08]],18,dot,{ax,at:at.map(v=>v*q)});return [fuzz(q,c),d('z',[-.42,.42,.97]),d('z',[.42,-.42,.97]),d('x',[1,0,0])].map(p=>tz(tw(p,a),b))};
    // they lean on each other: the white one comes as close as it can before any of its fur would be inside the red one
    const aL=-.3,bL=.24,aR=-.62,bR=-.2,L=die(RED,WHITE,aL,bL),W=die(WHITE,DARK,aR,bR),dir=[.9,-.3,.32],un=(p,a,b)=>{const c=Math.cos(b),n=Math.sin(b),x=p[0]*c+p[1]*n,y=p[1]*c-p[0]*n,C=Math.cos(a),S2=Math.sin(a);return [x*C-p[2]*S2,y,x*S2+p[2]*C]},
      inn=(p,a,b)=>{const u=un(p,a,b).map(n=>n/q),m=Math.max(...u.map(Math.abs));return m<1.1&&(m<.05||Math.hypot(...u)<Math.hypot(...plush(...u.map(n=>n/m))))},hit=t=>W.some(o=>o.v.some(v=>inn(v.map((n,k)=>n+dir[k]*t),aL,bL)))||L.some(o=>o.v.some(v=>inn(v.map((n,k)=>n-dir[k]*t),aR,bR)));
    let lo=0,t=2;for(let k=0;k<12;k++){const m=(lo+t)/2;if(hit(m))lo=m;else t=m}
    const at=[-.48,-.34,-.16],to=at.map((v,k)=>v+dir[k]*t),top=(b,p)=>[p[0]-Math.sin(b)*q*.97,p[1]+Math.cos(b)*q*.97,p[2]];
    return [...L.map(p=>mv(p,...at)),...W.map(p=>mv(p,...to)),rod(top(bL,at),[-.06,.82,0],.075,'b'),rod(top(bR,to),[.06,.82,0],.075,'b'),hoop(0,1,.26,.13)]};POSE.gambler=[.24,-.12,0];
  // Good luck charm: a four-leaf clover on a gold ring
  OBJ.luck=()=>{const half=[[.13,.12],[.32,.38],[.46,.6],[.5,.76],[.45,.9],[.33,.98],[.2,.97],[.08,.88]],heart=[[0,0],...half,[0,.7],...half.map(([x,y])=>[-x,y]).reverse()].map(([x,y])=>[x*.86,y*.86]),y=-.12,LEAF=['#8df58f','#2fc45f','#0b6a42'];
    return [ext([[-.07,y],[.07,y],[.1,-.62],[.2,-.9],[.4,-1.08],[.3,-1.24],[.06,-1.04],[-.05,-.7]],-.06,.09,LEAF),...[1,3,5,7].map(n=>mv(tz(ext(heart,0,.15,LEAF),n*PI/4),0,y,0)),
      stick([0,y+.2,-.04],[0,.74],.08,'b'),hoop(0,.94,.27,.13)]};POSE.luck=[.12,-.42,0];
  OBJ.heavy=()=>{const q=.66,L=VIO,G2=GOLD,f=[[p=>mv(p,0,0,q+.02),0],[p=>mv(tw(p,PI/2),q+.02,0,0),1]];
    return [bx(0,-.98,0,.8,.14,.8,'a'),bx(-.0,-.05,0,q-.02,.8,q-.02,L),ext([[-q,-.84],[q,-.84],[q,.74],[-q,.74]],q-.02,.03,L),tw(ext([[-q,-.84],[q,-.84],[q,.74],[-q,.74]],q-.02,.03,G2),PI/2),bx(0,.84,0,.76,.1,.76,'a'),
      ...f.flatMap(([put,m])=>[...[-1,1].map(s=>put(ext(oval(s*.3,.28,.17,.19,16),.01,.03,DARK))),put(ext([[-.09,.22],[.09,.22],[.17,-.16],[-.17,-.16]],.08,.08,m?G2:L)),put(ext(m?[[-.4,-.36],[.4,-.36],[.22,-.66],[-.22,-.66]]:[[-.4,-.66],[-.22,-.36],[.22,-.36],[.4,-.66]],.01,.03,DARK))])]};POSE.heavy=[.22,-PI/4,0];
  const round=(a,b,q,x=0,y=0)=>slab(a,b,q).map(([X,Y])=>[X+x,Y+y]);
  OBJ.undertaker=()=>[bx(0,-1.04,0,.7,.1,.5,'b'),ext(round(.86,.86,.34,0,-.08),0,.44,JADE),ext(round(.92,.15,.12,0,.44),.12,.46,JADE),ext([[-.5,.76],[.5,.76],[.66,1.08],[.26,.96],[0,1.2],[-.26,.96],[-.66,1.08]],0,.3,'b'),
    ...[-1,1].flatMap(q=>[ext(oval(q*.42,.12,.19,.17,18),.44,.05,CREAM),ext(oval(q*.4,.1,.09,.09,12),.49,.03,DARK)]),ext([[-.1,.34],[.1,.34],[.2,-.14],[-.2,-.14]],.5,.12,JADE),
    ext(round(.56,.24,.18,0,-.52),.44,.03,DARK),...[-.3,.3].map(x=>bx(x,-.37,.48,.11,.09,.03,CREAM)),lat([[.17,-.06],[.17,.06]],16,'b',{ax:'z',at:[0,-.6,.52]})].map(p=>sc([p],.95)[0]);POSE.undertaker=[.2,-.38,0];
  // the Coin pouch (key tray): a purse on a ring with three coins peeking out
  const cn=(c,x,y,q,z=.12,h=.13)=>lat([[q,0],[q,h],[q*.84,h+.05]],8,c,{ax:'z',ph:PI/8,at:[x,y,z]});
  OBJ.tray=()=>{const LE=['#ff8f86','#d8444f','#7d1838'],back=ext(slab(.6,.2,.08).map(([x,y])=>[x,y+.1]),-.22,.05,DARK);
    return [ext([[-.56,.1],[.56,.1],[.84,-.34],[.88,-.74],[.66,-1.08],[.3,-1.2],[-.3,-1.2],[-.66,-1.08],[-.88,-.74],[-.84,-.34]],0,.3,LE),
      ext(slab(.66,.11,.08).map(([x,y])=>[x,y+.06]),0,.36,'b'),lat([[.17,.3],[.17,.42],[.1,.47]],16,'b',{ax:'z',at:[0,-.3,0]}),
      cn(BLUE,-.36,.3,.3,-.12),cn(GREEN,.36,.3,.3,-.12),cn(GOLD,0,.4,.32,.06),
      rod([-.6,.12,-.05],[-.08,.98,-.05],.085,'b'),rod([.6,.12,-.05],[.08,.98,-.05],.085,'b'),hoop(0,1.08,.24,.12)].map(p=>sc([p],.95)[0])};POSE.tray=[.16,-.35,0];
  // upgrades: the thing they change, with a gold plus
  OBJ.bare=()=>[bx(0,-.3,0,.9,.45,.9,STONE),bx(0,.18,0,.74,.03,.74,CREAM)];POSE.bare=[.5,-.62,0]; // an empty tray: a level's goal in the builder
  // Mine cart (key parx, one more deal each level): a cart heaped with coins
  OBJ.parx=()=>{const wh=(x,z)=>[lat([[.27,-.08],[.27,.08]],18,'a',{ax:'z',at:[x,-.78,z]}),lat([[.1,.08],[.1,.14]],12,'b',{ax:'z',at:[x,-.78,z]})];
    return [ext([[-.62,-.66],[.62,-.66],[.88,.1],[-.88,.1]],0,.56,'h'),ext([[-.94,.06],[.94,.06],[.94,.22],[-.94,.22]],0,.62,'a'),bx(0,.215,0,.8,.02,.5,DARK),...[-.36,.36].map(x=>ext([[x*.9-.07,-.66],[x*.9+.07,-.66],[x*1.1+.07,.08],[x*1.1-.07,.08]],.57,.03,'a')),
      ...[-.45,.45].flatMap(x=>[...wh(x,.6),...wh(x,-.6)]),gm(1,-.52,.14,.18,.36,.26),gm(4,.5,.14,.2,.36,.26),gm(5,-.44,.16,-.26,.34,.26),gm(2,.42,.18,-.28,.34,.28),gm(3,0,.24,.1,.4,.28),gm(2,-.34,.42,-.04,.36,.27),gm(1,.36,.44,-.02,.36,.27),gm(3,0,.7,-.02,.38,.27),
      tw(plus(.8,-.6,1.02,.42),.5)].map(p=>mv(sc([p],.9)[0],0,.02,0))};POSE.parx=[.38,-.5,0];
}
// ---- Friends (notes/meta-progression.md): a black block with a face on its front. k+'_' is the same one resting, eyes shut
const FRIEND=/^(sly|nibble|hop|fuss|peek|snooze)_?$/;
{  const F=.8, BODY=['#5d4a7e','#2c2040','#130b1d'], LID=['#a592d6','#7d68b0','#4e3c78'], WH=['#ffffff','#fbf5ff','#c9bce0'], DK=['#2b1a3a','#170c22','#0b0510'], MO=['#d02a4a','#a81838','#5e0c22'], PALE=['#fff4e2','#f1e2d0','#b9a690'];
  const BOW=['#ff6a5f','#e8323f','#8f1230'], LEA=['#e9a765','#bd763c','#6f3d1c'], TAN=['#ffd9a0','#dca365','#8d5a2c'];
  const IR={o:['#ffc25a','#ff9420','#b04e08'],t:['#5cf0d4','#1fc7a8','#0b7a6c'],g:['#b6f25e','#7fd32a','#3d8412'],b:['#7cc6ff','#2f8df0','#1a4fae'],r:['#ff8a6a','#f4452e','#96180f'],l:['#d9c4ff','#a987f0','#5f3fb0']};
  const oval=(x,y,a,b=a,n=30)=>[...Array(n).keys()].map(k=>{const t=k/n*Math.PI*2;return [x+a*Math.cos(t),y+b*Math.sin(t)]});
  const arc=(x,y,a,b,t0,t1,n=16)=>[...Array(n+1).keys()].map(k=>{const t=t0+(t1-t0)*k/n;return [x+a*Math.cos(t),y+b*Math.sin(t)]});
  const sof=(a,b,q,x=0,y=0,n=5)=>[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].flatMap(([u,v,k])=>arc(x+u*(a-q),y+v*(b-q),q,q,k*Math.PI/2,(k+1)*Math.PI/2,n));
  const rt=(l,w,x=0,y=0)=>l.map(([X,Y])=>[x+(X-x)*Math.cos(w)-(Y-y)*Math.sin(w),y+(X-x)*Math.sin(w)+(Y-y)*Math.cos(w)]);
  const on=(q,z,h,c)=>ext(q,F+z,h,c), P1=Math.PI;
  const body=()=>ext(sof(.86,.82,.2),0,F,BODY);
  // an eye: white, iris, pupil and a small light. l = where it looks, lid = how far the lid hangs (0–1), tilt = the lid's slope
  const eye=(x,y,R,c,{l=[0,0],q=.64,b=1,lid=0,tilt=0,low=0}={})=>{const o=[on(oval(x,y,R,R*b),.03,.05,WH),on(oval(x+l[0],y+l[1],R*q),.1,.03,IR[c]),on(oval(x+l[0],y+l[1],R*q*.54),.14,.02,DK),on(oval(x+l[0]-R*q*.34,y+l[1]+R*q*.4,R*q*.27,R*q*.27,14),.17,.02,WH)];
    if(lid){const a=Math.asin(1-2*lid);o.push(on(rt(arc(x,y,R*1.07,R*b*1.07,a,P1-a,20),tilt,x,y),.2,.04,LID))}
    if(low){const a=Math.asin(1-2*low);o.push(on(arc(x,y,R*1.07,R*b*1.07,P1+a,2*P1-a,20),.2,.04,LID))}return o};
  // the same eye shut: a lid with a line where it closes
  const band=(x,y,a,b,w,t0,t1)=>[...arc(x,y,a,b,t0,t1),...arc(x,y,a-w,b-w,t1,t0)];
  const shut=(x,y,R,b=1)=>[on(oval(x,y,R,R*b),.03,.05,LID),on(band(x,y+R*.12,R*.74,R*b*.62,R*.17,P1*1.06,P1*1.94),.1,.03,DK)];
  const D=(x,y,a,b)=>[[x-a,y],[x+a,y],...arc(x,y,a,b,2*P1,P1,18).slice(1,-1)]; // an open smile: flat on top
  const tooth=(x,y,w,h)=>[[x-w,y],[x+w,y],[x+w*.8,y-h],[x-w*.8,y-h]];
  const face={
    peek:s=>[...(s?shut(0,.15,.6):eye(0,.15,.6,'o',{l:[.03,-.02],q:.64})),
      ...(s?[on(band(0,-.56,.17,.1,.07,P1,2*P1),.03,.04,PALE)]:[on(D(0,-.52,.32,.22),.03,.03,MO),on(tooth(.12,-.52,.07,.12),.08,.03,WH)])],
    // the teeth are set into the mouth: their tops follow its edge, so nothing red shows above them
    nibble:s=>{const y=s?-.36:-.27, h=s?.2:.45, w=.74;return [...[-1,1].flatMap(k=>s?shut(k*.32,.46,.26):eye(k*.32,.5,.27,'t',{l:[-k*.03,-.04],q:.66})),on(sof(w,h,s?.14:.22,0,y),s?.03:-.03,.05,s?WH:MO),
      ...(s?[on([-3,-2,-1,0,1,2,3].map((k,n)=>[k*w/3.2,y+(n%2?.12:-.05)]).concat([3,2,1,0,-1,-2,-3].map((k,n)=>[k*w/3.2,y+(n%2?.05:-.12)])),.1,.03,DK)]
        :[...[-1.5,-.5,.5,1.5].map(k=>on([...[...Array(9).keys()].map(n=>{const x=k*.35-.17+n*.0425,e=Math.max(0,Math.abs(x)-(w-.22));return [x,y+h-.22+Math.sqrt(.0484-e*e)]}),[k*.35,y+h-.36]],0,.04,WH)),...[-1,0,1].map(k=>on([[k*.35-.16,y-h],[k*.35+.16,y-h],[k*.35,y-h+.28]],0,.04,WH))])]},
    hop:s=>[...[-1,1].flatMap(k=>[lat([[.44,.0],[.44,F+.02]],30,BODY,{ax:'z',at:[k*.5,.56,0]}),...(s?shut(k*.5,.56,.36):eye(k*.5,.56,.36,'g',{l:[k*.01,.1],q:.64}))]),
      ...(s?[on(band(0,-.28,.2,.13,.07,P1,2*P1),.03,.04,PALE)]:[on(oval(0,-.34,.19,.22),.03,.03,MO)])],
    fuss:s=>[...[-1,1].flatMap(k=>s?shut(k*.37,.12,.31):eye(k*.37,.12,.31,'b',{l:[.05,-.02],q:.62,lid:k<0?.36:0})),
      on(rt(sof(.32,.085,.08,-.4,.56),s?.1:-.1,-.4,.56),.03,.05,LID),on(rt(sof(.3,.085,.08,.42,s?.56:.66),s?-.1:-.34,.42,s?.56:.66),.03,.05,LID),
      ...[-1,1].map(k=>on([[k*.05,-.52],[k*.5,-.3],[k*.54,-.52],[k*.5,-.76]],.08,.09,BOW)),on(sof(.13,.15,.06,0,-.53),.14,.12,BOW)],
    sly:s=>[...[-1,1].flatMap(k=>s?shut(k*.36,.3,.32):eye(k*.36,.3,.32,'r',{l:[.08,-.06],b:1.1,q:.6,lid:.32,tilt:k*.42})),
      ...(s?[on(D(0,-.32,.24,.24),.03,.03,MO)]:(()=>{const q=[...arc(0,-.08,.72,.66,P1*1.07,P1*1.93,18),...arc(0,.0,.72,.34,P1*1.86,P1*1.14,18)];return [on(q,.03,.05,WH),...[-.36,-.12,.12,.36].map(x=>{const a=-.08-.66*Math.sqrt(1-x*x/.72/.72),b=-.34*Math.sqrt(1-x*x/.72/.72);return on([[x-.018,a],[x+.018,a],[x+.018,b],[x-.018,b]],.085,.01,DK)})]})())],
    snooze:s=>[...[-1,1].flatMap(k=>s?shut(k*.41,.18,.37):eye(k*.41,.18,.37,'l',{l:[0,-.12],q:.62,lid:.36})),
      ...(s?[on(oval(-.1,-.46,.15,.19),.03,.03,MO),lat([...Array(9).keys()].map(k=>{const a=(k/8-.5)*P1;return [Math.max(.001,.25*Math.cos(a)),.25*Math.sin(a)]}),18,['#ffffff','#a8def5','#4f9cc4'],{at:[.34,-.42,F+.16]})]:[on(band(0,-.42,.22,.13,.07,P1,2*P1),.03,.04,PALE)])]};
  for(const k in face){OBJ[k]=()=>[body(),...face[k](0)];OBJ[k+'_']=()=>[body(),...face[k](1)];POSE[k]=POSE[k+'_']=k==='sly'?[.24,-.34,-.13]:[.24,-.34,0]}
}
// the bag (what you bring on a run) and the heart of a second chance
{const LEA=['#e9a765','#bd763c','#6f3d1c'], TAN=['#ffd9a0','#dca365','#8d5a2c'], BOW=['#ff6a5f','#e8323f','#8f1230'], DK=['#2b1a3a','#170c22','#0b0510'], P1=Math.PI;
  const arc=(x,y,a,b,t0,t1,n=16)=>[...Array(n+1).keys()].map(k=>{const t=t0+(t1-t0)*k/n;return [x+a*Math.cos(t),y+b*Math.sin(t)]});
  const sof=(a,b,q,x=0,y=0,n=5)=>[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].flatMap(([u,v,k])=>arc(x+u*(a-q),y+v*(b-q),q,q,k*Math.PI/2,(k+1)*Math.PI/2,n)), band=(x,y,a,b,w,t0,t1)=>[...arc(x,y,a,b,t0,t1),...arc(x,y,a-w,b-w,t1,t0)];
  // the heart of a second chance
  OBJ.second=()=>[ext([...Array(40).keys()].map(k=>{const t=k/40*2*Math.PI;return [.062*16*Math.sin(t)**3,.062*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.12]}),-.24,.48,BOW)];POSE.second=[.2,-.42,0];
  // the bag
  OBJ.bag=()=>[ext(sof(.84,.66,.26,0,-.24),0,.4,LEA),ext([...arc(0,.02,.84,.4,0,P1,20),[-.84,-.18],...arc(0,-.18,.84,.36,P1,2*P1,20),[.84,-.18]],.05,.42,TAN),ext(band(0,.36,.36,.4,.12,-.1,P1+.1),0,.1,LEA),bx(0,-.5,.5,.15,.17,.05,'b'),bx(0,-.5,.56,.06,.07,.03,DK),...[-1,1].map(k=>bx(k*.52,.1,.48,.07,.2,.03,LEA))];POSE.bag=[.3,-.42,0];}
// gems (what you keep between runs): a cut stone, always pink and always pointed below, so it's never a coin. 'gems' = a little heap of them
{ const PINK=['#ffd3ec','#ff62b4','#b01f78'];
  const cut=(x,y,z,k)=>{const l=lat([[.001,-1],[.84,.2],[.84,.32],[.5,.7]],8,PINK,{ph:Math.PI/8});return {...l,v:l.v.map(p=>[p[0]*k+x,p[1]*k+y,p[2]*k+z])}};
  const lean=(p,w,x,y)=>({...p,v:p.v.map(([X,Y,Z])=>[x+(X-x)*Math.cos(w)-(Y-y)*Math.sin(w),y+(X-x)*Math.sin(w)+(Y-y)*Math.cos(w),Z])});
  OBJ.gem=()=>[cut(0,0,0,1)];POSE.gem=[.42,-.2,0];
  OBJ.gems=()=>[lean(cut(-.62,-.32,.1,.62),.7,-.62,-.32),lean(cut(.62,-.34,.05,.6),-.75,.62,-.34),cut(0,.12,-.15,.82),lean(cut(.02,-.52,.62,.46),1.5,.02,-.52)];POSE.gems=[.42,-.2,0]}
// friends are black, so they get a pale stroke round the whole figure or they'd vanish into a dark page
function rim(o){const n=o.width,w=n*.03,copy=c=>{const q=document.createElement('canvas');q.width=q.height=n;const t=q.getContext('2d');t.drawImage(o,w*1.4,w*1.4,n-w*2.8,n-w*2.8);if(c){t.globalCompositeOperation='source-in';t.fillStyle=c;t.fillRect(0,0,n,n)}return q},a=copy(),b=copy('#ffe9c9'),t=o.getContext('2d');
  t.clearRect(0,0,n,n);for(let q=0;q<32;q++)t.drawImage(b,w*Math.cos(q*Math.PI/16),w*Math.sin(q*Math.PI/16));t.drawImage(a,0,0)}
const pics={};
function object(k){const id=k;if(pics[id])return pics[id];const fine=FRIEND.test(k),n=fine?320:240,c=document.createElement('canvas');c.width=c.height=n;
  R.aside(c.getContext('2d',{willReadFrequently:true}),{s:n*.36,w:n},()=>{sync();const old=[EW,GL];EW=n*(fine?.018:.024);GL=.7;const [a,b,e]=POSE[k]||[.42,-.5,0];try{things(rz(ry(rx(flatF([0,0,0]),a),b),e),OBJ[k](),{ss:2})}finally{[EW,GL]=old}});sync();
  // cut to the object, so it fills the small square it's shown in
  const q=c.getContext('2d').getImageData(0,0,n,n).data;let x0=n,y0=n,x1=0,y1=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q[(y*n+x)*4+3]>150){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const w=Math.max(x1-x0,y1-y0)+6,o=document.createElement('canvas');o.width=o.height=fine?216:144;const t=o.getContext('2d');t.imageSmoothingQuality='high';t.drawImage(c,(x0+x1-w)/2,(y0+y1-w)/2,w,w,0,0,o.width,o.width);if(fine)rim(o);return pics[id]=o.toDataURL()}

// ---- What the items do in the room. The page calls act() just before it redraws the board, so an act knows both boards: b = before,
// v = after (its own copy, which it may change while it plays). push(depth, draw) puts something among the piles. When it's over, or as
// soon as the player does something that changes the board, the room simply shows the real board
let act=null,pend=null,frozenAt=null;
const eo=u=>1-(1-u)**3,ei=u=>u*u,io=u=>u*u*(3-2*u),seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),back=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
const TH=()=>T*hk, shine=v=>temple?gemOf(face(v)):PAL[((typeof face(v)==='object'?7:face(v))-1)%PAL.length], coin=(v,...q)=>R.coin(v,...q), tag=(v,...q)=>A().tag(face(v),...q);
function stack(l,x,y,z,q=1){l.forEach((v,j)=>coin(v,x,y,z+j*TH(),q,j<l.length-1,j>0&&same(l[j-1],v),j<l.length-1&&same(l[j+1],v)));for(let p=0;p<l.length;){let b=p+1;while(b<l.length&&same(l[b],l[p]))b++;if(b<l.length)tag(l[p],b-p,x,y,z+p*TH());p=b}}
const held=(f,k,w)=>{const old=EW;EW=w;try{things(f,OBJ[k]())}finally{EW=old}}; // an object in the room
const chip=(p,v,q,w)=>{const old=EW;EW=Math.max(1,S1/80);things(rx(rz(roomF(p,q),w),w*.7),[lat([[.5,-.5],[1,0],[.4,.8]],4,shine(v).slice(0,3))],{ss:1});EW=old};
const wave=(x,y,z,R2,al,c)=>{const [X,Y]=P(x,y,z);shape(()=>g.ellipse(X,Y,S1*R2,S1*R2*KY,0,0,7),0,Math.max(.5,5*al),`rgba(${temple?c:'90,20,30'},${al})`)};
const thud=n=>R.cv.animate?.([{transform:'none'},{transform:`translateY(${n}px)`,offset:.2},{transform:`translateY(${-n*.4}px)`,offset:.5},{transform:'none'}],{duration:260});
const spray=(i,v,n,z,sp=1)=>[...Array(n).keys()].map(k=>({v:v[k%v.length],a:k/n*Math.PI*2+rnd(k+i)*.7,q:(.7+rnd(k*3)*1.1)*sp,u:(1.6+rnd(k*7)*1.8)*Math.sqrt(sp),s:.05+.05*rnd(k*5),w:4+rnd(k)*8,z}));
const flyBits=(l,i,t,push)=>{const [x,y]=pos(i),s=t/1000;if(t<=720)for(const b of l){const X=x+Math.cos(b.a)*b.q*s,Y=y+Math.sin(b.a)*b.q*s,z=Math.max(.04,b.z+b.u*s-4.4*s*s);push(depth(X,Y),()=>{g.globalAlpha=1-seg(t,480,720);chip([X,Y,z],b.v,b.s,b.w*s);g.globalAlpha=1})}};
const once=(o,k,ok,f)=>{if(ok&&!o[k]){o[k]=1;f()}}, jump=(i,far)=>{for(const j of ALL)if(j!==i&&VW.open[j]&&Math.hypot(pos(j)[0]-pos(i)[0],pos(j)[1]-pos(i)[1])<far)pop[j]=act.now};
const ACTS={
  // the hammer swings in from the side, flattens the matching gems, and everything nearby jumps
  hammer(b,v,i){const s=b.slots[i],n=R.run(s),m=s.length-n,gone=s.slice(m),zb=zOf(i)+m*TH(),[x,y]=pos(i),dust=spray(i,[gone[0]],14,zb+.15),hit=430,o={};
    return {ms:1000,draw(t,push){const D=depth(x,y),c=seg(t,hit,hit+70),top=zb+n*TH()*(1-c)+.04*c,S0=.62;
      if(t<hit+70)push(D+.02,()=>{if(c<=0)stack(gone,x,y,zb);else gone.forEach((q,j)=>coin(q,x,y,zb+j*TH()*(1-c)-c*.1,1+.25*c,j<n-1,j>0,0))});
      const th=t<270?.35+eo(seg(t,0,270))*.95:t<hit?1.3*(1-ei(seg(t,270,hit))):t<hit+230?-.06*Math.sin(seg(t,hit,hit+230)*Math.PI):eo(seg(t,hit+230,hit+520))*.9,sz=S0*Math.min(back(seg(t,0,190)),1-ei(seg(t,hit+330,hit+520)));
      if(sz>.02)push(D+.35,()=>{const L=1.5*S0,f0=ry(roomF([0,0,0]),.55),pv=[0,1,2].map(q=>[x,y,top+.68*S0][q]+f0.X[q]*L),f=rz({...f0,s:sz},Math.PI/2-th);f.o=[0,1,2].map(q=>pv[q]+f.Y[q]*(L-HEAD*S0));held(f,'hammer',Math.max(1.3,S1/52))});
      if(t>hit){const u=t-hit;push(9,()=>{const k=seg(u,0,380);if(k<1){wave(x,y,.03,.45+.9*eo(k),.7*(1-k),'255,240,200');glow(...P(x,y,zb),S1*1.1*(1-k*.3),'255,235,170',.75*(1-k))}});flyBits(dust,i,u,push)}
      once(o,'a',t>hit,()=>{thud(6);jump(i,1.7)})}}},
  // a ring of light climbs the gems and each one turns into the next number as it passes
  // (−1 is the same from the top down)
  up(b,v,i,_,dn){const s=b.slots[i],n=R.run(s),m=s.length-n,nw=v.slots[i].slice(-n),z0=zOf(i)+m*TH(),[x,y]=pos(i);v.slots[i]=v.slots[i].slice(0,m);return {ms:850,draw(t,push){const u=io(seg(t,80,560)),k=u*n,D=depth(x,y);
      push(D+.02,()=>{for(let j=0;j<n;j++){const e=dn?n-1-j:j,w=k-e,p=w>0?Math.max(0,1-(t-80-480*(e/n))/260):0;coin(w>.5?nw[j]:s[m+j],x,y,z0+j*TH()+p*.05,1+.2*p,j<n-1,j>0,j<n-1)}});
      if(t<700)push(D+.04,()=>{const [X,Y]=P(x,y,z0+(dn?n-k:k)*TH()),R2=S1*.56,on=seg(t,0,140)*(1-seg(t,540,700));glow(X,Y,S1*1.1,'255,225,130',.6*on);g.globalAlpha=on;g.beginPath();g.ellipse(X,Y,R2,R2*KY,0,0,Math.PI);g.strokeStyle=temple?'#fff2b8':'#fbc40f';g.lineWidth=S1*.07;g.stroke();g.globalAlpha=1});
      if(t>520)push(8,()=>{const w=seg(t,520,850);for(let q=0;q<7;q++){const a=q*.9,[X,Y]=P(x+.45*Math.cos(a),y+.45*Math.sin(a),z0+n*TH()+w*.7+(q%3)*.1);star(X,Y,S1*.13*(1-w),dn?'#ffd8d0':'#e8ffd8')}})}}},
  down(b,v,i){return ACTS.up(b,v,i,0,1)},
  // two piles rise, circle each other and land in each other's place
  swap(b,v,i,j){const l0=[b.slots[i],b.slots[j]],p=pos(i),q=pos(j),z1=[zOf(i),zOf(j)],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,R0=Math.hypot(p[0]-mx,p[1]-my),w0=Math.atan2(p[1]-my,p[0]-mx),o={};v.slots[i]=[];v.slots[j]=[];return {ms:960,draw(t,push){const l=io(seg(t,0,220)),e=ei(seg(t,760,920)),u=io(seg(t,170,790)),lift=1.05*(l-e);
      l0.forEach((s,w)=>{if(!s.length)return;const c=w0+w*Math.PI+u*Math.PI,X=mx+R0*Math.cos(c),Y=my+R0*Math.sin(c),z=lift+z1[w]*(1-u)+z1[1-w]*u;if(lift>.05)push(-6,()=>{const [A1,B]=P(X,Y,0);g.globalAlpha=.3;shape(()=>g.ellipse(A1,B,S1*.36,S1*.27,0,0,7),'#000',0);g.globalAlpha=1});push(depth(X,Y)+(lift>.3?.9:0)+.02,()=>stack(s,X,Y,z));
        if(u>.02&&u<.98)push(depth(X,Y)-.2,()=>{for(let k=1;k<9;k++){const c2=c-k*.1,[A1,B]=P(mx+R0*Math.cos(c2),my+R0*Math.sin(c2),z+.2);g.globalAlpha=.5*(1-k/9);shape(()=>g.arc(A1,B,S1*.1*(1-k/11),0,7),shine(s.at(-1))[0],0);g.globalAlpha=1}})});
      once(o,'a',t>920,()=>thud(3))}}},
  // Sly: the two top coins spring up and cross, one high, one low, so they never meet. b.held = the tray whose coin is already up
  sly(b,v,i,j){const l=[[i,j],[j,i]].map(([f,t],k)=>({f,t,k,c:b.slots[f].at(-1),to:v.slots[t].at(-1),z:zOf(f)+(b.slots[f].length-1)*TH()+(b.held===f?.32:0),z2:zOf(t)+(v.slots[t].length-1)*TH()})),end=[v.slots[i],v.slots[j]],o={};
    v.slots[i]=end[0].slice(0,-1);v.slots[j]=end[1].slice(0,-1);return {ms:620,draw(t,push){const u=io(seg(t,50,500));
      if(t>=500){v.slots[i]=end[0];v.slots[j]=end[1]}else for(const q of l){const a=pos(q.f),c=pos(q.t),X=a[0]+(c[0]-a[0])*u,Y=a[1]+(c[1]-a[1])*u,h=q.k?.75:1.6,z=q.z*(1-u)+q.z2*u+Math.sin(u*Math.PI)*h;
        push(depth(X,Y)+.02+.9*Math.min(1,6*u*(1-u)),()=>coin(u>.5?q.to:q.c,X,Y,z,1+.14*Math.sin(u*Math.PI),0,0,0))}
      if(t>500)for(const q of l){const k=seg(t,500,620),[x,y]=pos(q.t);push(9,()=>wave(x,y,q.z2,.4+.4*k,.7*(1-k),'255,233,201'))}
      once(o,'a',t>=500,()=>thud(3))}}},
  // Nibble: the top coin lifts off and is gone in two bites, crumbs and all
  nibble(b,v,i){const s=b.slots[i],c=s.at(-1),z=zOf(i)+(s.length-1)*TH()+(b.held===i?.32:0),[x,y]=pos(i),bits=spray(i,[c],10,z+.6,.6),o={};return {ms:640,draw(t,push){const D=depth(x,y),up=z+.6*eo(seg(t,0,200)),q=t<230?1:t<330?.72:1-ei(seg(t,330,430))*1;
      if(t<430&&q>.04)push(D+.9,()=>coin(c,x,y,up,q,0,0,0));if(t>230)flyBits(bits,i,t-230,push);once(o,'a',t>=230,()=>thud(3))}}},
  // Hop: the top coin jumps, turns into the next number at the top of the jump, and lands
  hop(b,v,i){const end=v.slots[i],s=b.slots[i],c=s.at(-1),to=end.at(-1),z=zOf(i)+(s.length-1)*TH()+(b.held===i?.32:0),z2=zOf(i)+(end.length-1)*TH(),[x,y]=pos(i),o={};v.slots[i]=end.slice(0,-1);return {ms:640,draw(t,push){const u=seg(t,40,500),h=Math.sin(u*Math.PI)*1.15;
      if(t>=500)v.slots[i]=end;else push(depth(x,y)+.9,()=>coin(u>.5?to:c,x,y,z*(1-u)+z2*u+h,1+.16*Math.sin(u*Math.PI),0,0,0));
      if(t>500){const k=seg(t,500,640);push(9,()=>wave(x,y,z2,.4+.4*k,.7*(1-k),'214,255,190'))}
      once(o,'a',t>=500,()=>thud(3))}}},
  // the pile opens into a turning ring, then drops back one number at a time
  sort(b,v,i){const s=b.slots[i],rest=s.map((c,j)=>({v:c,j})),l=v.slots[i].map((c,k)=>{let q=rest.findIndex(r2=>r2.v===c);if(q<0)q=rest.findIndex(r2=>!r2.k&&same(r2.v,c));const [m]=rest.splice(Math.max(0,q),1);return m&&{...m,k,to:c}}).filter(Boolean),[x,y]=pos(i),z0=zOf(i),n=l.length,end=v.slots[i];v.slots[i]=[];return {ms:760+n*55,draw(t,push){const D=depth(x,y);
      v.slots[i]=end.slice(0,l.filter(q=>t>=740+q.k*55).length); // what has landed is an ordinary pile again
      for(const q of l){if(t>=740+q.k*55)continue;const o=eo(seg(t,q.j*18,320+q.j*18)),e=seg(t,520+q.k*55,740+q.k*55),w=ang+q.j/n*Math.PI*2+io(seg(t,0,1000))*4.4,m=.74*o*(1-io(Math.min(1,e*1.7))),X=x+m*Math.cos(w),Y=y+m*Math.sin(w),up=z0+.95+.05*Math.sin(t/90+q.j),z=e>0?up+(z0+q.k*TH()-up)*ei(e):z0+q.j*TH()+(up-z0-q.j*TH())*o,c=e>0?q.to:q.v;
        push(D+(m>.1?.5*(m*Math.cos(w-ang)>0?1:-.6):0)+q.k*.001+.01,()=>{coin(c,X,Y,z,1-.22*m,0,0,0)})}
      if(t<700)push(D-.5,()=>glow(...P(x,y,z0+.9),S1*1.2,'150,190,255',.4*seg(t,0,200)*(1-seg(t,500,700))))}}},
  // a rainbow springs over the tray and sinks into its rim
  rainbow(b,v,i){const [x,y]=pos(i);v.rb[i]=0;return {ms:1000,draw(t,push){const D=depth(x,y),a=io(seg(t,0,400))*Math.PI,e=ei(seg(t,560,840));
      if(a>.05&&e<1)push(D+.05,()=>{const f=ry(roomF([x,y,-e*.95]),.35),old=EW;EW=Math.max(1.2,S1/60);things(f,RB.map((c,k)=>ext(ring(.72-k*.105,.83-k*.105,Math.PI-a,Math.PI,24),0,.11,[mh(c,'#ffffff',.3),c,mh(c,'#2a1035',.4)])),{floor:1});EW=old;if(a<Math.PI)glow(...P(...pt3(f,[.65*Math.cos(Math.PI-a),.65*Math.sin(a),0])),S1*.6,'255,255,220',.9)});
      if(e>0)push(-5,()=>RAIN.forEach((c,k)=>R.floorPlane(x,y,0,f=>{const m=(.565-k*.03);g.globalAlpha=eo(seg(t,640+k*40,840+k*40));f.rect(-m,-m,m*2,m*2,0,S1*.036,c);g.globalAlpha=1})));if(t>800)push(9,()=>{const w=seg(t,800,1000);wave(x,y,.03,.6+.5*w,.7*(1-w),'255,255,255')})}}},
  // the blowtorch comes in from the side with the most room, the pile glows white hot and closes up into the next number
  fuse(b,v,i){const s=b.slots[i],n=R.run(s),m=s.length-n,run=s.slice(m),made=v.slots[i].slice(m),z0=zOf(i)+m*TH(),[x,y]=pos(i),o={};v.slots[i]=v.slots[i].slice(0,m);return {ms:950,draw(t,push){const D=depth(x,y),c=ei(seg(t,400,600)),hot=seg(t,100,560);
      if(t<610)push(D+.02,()=>{const j=t<400?Math.sin(t*.09)*.02*hot:0;run.forEach((q,k)=>coin(q,x+r[0]*j,y+r[1]*j,z0+k*TH()*(1-c*.8),1+.08*c,k<n-1,k>0,k<n-1));glow(...P(x,y,z0+n*TH()*.5),S1*(.7+.8*hot),'255,240,190',.75*hot)});
      else if(made.length)push(D+.02,()=>{const w=t-610,q=1+.35*Math.exp(-w/90)*Math.cos(w/45);made.forEach((c2,k)=>coin(c2,x,y,z0+k*TH(),q,k<made.length-1,k>0,k<made.length-1))});
      const sz=.5*Math.min(back(seg(t,0,150)),1-ei(seg(t,430,590)));if(sz>.02)push(99,()=>{const e=x*r[0]+y*r[1]>.1?-1:1,top=z0+n*TH(),z=Math.max(.3,top-n*TH()*(.15+.7*seg(t,120,430))),to=[x+e*r[0]*.36,y+e*r[1]*.36,z],f0=roomF([0,0,0],sz),f=e<0?ry(f0,Math.PI):f0,tip=[-1.41,.66,0];
        f.o=[0,1,2].map(q=>to[q]-f.s*(f.X[q]*tip[0]+f.Y[q]*tip[1]));held(f,'fuse',Math.max(1.2,S1/58));glow(...P(...to),S1*(.5+.12*Math.sin(t*.09)),'255,225,150',.9*hot)});
      once(o,'a',t>610,()=>{thud(4);if(temple&&made.length)burst.push({i,t:act.now,v:face(made[0]),z:z0+2*TH()})})}}},
  // it lands on the pile, the fuse burns down, and the tray is empty
  dyna(b,v,i){const s=b.slots[i],[x,y]=pos(i),z0=zOf(i),top=z0+s.length*TH(),o={},boom=860,dust=spray(i,s,18,.4,1.5);return {ms:1700,draw(t,push){const D=depth(x,y);
      if(t<boom){push(D+.02,()=>stack(s,x,y,z0));const u=seg(t,0,240),z=top+.4+1.7*(1-ei(u))+(t>240?.16*Math.abs(Math.sin(seg(t,240,480)*Math.PI))*(1-seg(t,240,480)):0),j=t>480?Math.sin(t*.12)*.025*seg(t,480,boom):0,sw=t>700?1+.18*seg(t,700,boom):1;push(D+.2,()=>held(rz(ry(roomF([x+r[0]*j,y+r[1]*j,z],.42*sw),-.4),.12),'dyna',Math.max(1.2,S1/58)))}
      once(o,'a',t>=boom,()=>{thud(10);jump(i,9)});
      if(t>=boom){const u=t-boom,k=seg(u,0,420);push(-6,()=>{g.globalAlpha=.6*(1-seg(u,400,820));const [X,Y]=P(x,y,.01);shape(()=>{for(let q=0;q<18;q++){const a=q/18*6.283,m=S1*(q%2?.62:.44);g.lineTo(X+m*Math.cos(a),Y+m*Math.sin(a)*KY)}g.closePath()},'#0d0616',0);g.globalAlpha=1});
        push(9,()=>{const [X,Y]=P(x,y,.45);if(k<1){glow(X,Y,S1*(1.4+1.4*eo(k)),'255,190,80',1-k);if(k<.35)shape(()=>{for(let q=0;q<20;q++){const a=q/20*6.283,m=S1*(q%2?.55:1.05)*(1+k*1.4);g.lineTo(X+m*Math.cos(a),Y+m*Math.sin(a)*.8)}g.closePath()},k<.17?'#fff6c9':'#ff9a2e',2);wave(x,y,.03,.4+1.5*eo(k),.8*(1-k),'255,220,150')}
          for(let q=0;q<7;q++){const w=seg(u,150+q*18,650+q*26);if(w<=0||w>=1)continue;const a=q*.9;g.globalAlpha=.75*(1-w);shape(()=>g.arc(X+Math.cos(a)*S1*.55*eo(w),Y+Math.sin(a)*S1*.35*eo(w)-S1*.7*w,S1*(.14+.2*w),0,7),q%2?'#8f8089':'#5d4a66',1);g.globalAlpha=1}});flyBits(dust,i,u,push)}}}},
  // the lever stands up over the tray and is thrown over; the obstacle goes at that moment
  off(b,v,i){const [x,y]=pos(i),hz1=v.hz[i],hit=520,o={};v.hz=v.hz.slice();v.hz[i]=b.hz[i]&&{...b.hz[i],next:0};v.ice[i]=b.ice[i];return {ms:980,draw(t,push){
      if(t>=hit){v.hz[i]=hz1;v.ice[i]=0}
      const z=topZ(i)+.5,sz=.5*Math.min(back(seg(t,0,220)),1-ei(seg(t,790,970))),D=depth(x,y);
      if(sz>.02)push(D+.4,()=>{const l0=lev;lev=-.62+1.24*ei(seg(t,320,hit));try{held(roomF([x,y,z],sz),'off',Math.max(1.2,S1/58))}finally{lev=l0}});
      if(t>hit)push(9,()=>{const k=seg(t,hit,hit+360);if(k<1)wave(x,y,.03,.4+.7*eo(k),.7*(1-k),'255,220,150')});
      once(o,'a',t>hit,()=>{thud(3);pop[i]=act.now})}}},
  // two blows of the pickaxe; at the second the obstacle flies to pieces
  axe(b,v,i){const [x,y]=pos(i),hz1=v.hz[i],hits=[330,680],o={},cols=b.ice[i]?['#bfe4f6','#8fcbe8','#e6f5fc']:[INK,'#5d2b45','#cfc3b4'];v.hz=v.hz.slice();v.hz[i]=b.hz[i]&&{...b.hz[i],next:0};v.ice[i]=b.ice[i];return {ms:1080,draw(t,push){
      if(t>=hits[1]){v.hz[i]=hz1;v.ice[i]=0}
      const D=depth(x,y),S0=.6,sz=S0*Math.min(back(seg(t,0,180)),1-ei(seg(t,860,1060))),h=t<=hits[0]?0:1,a0=h?hits[0]:0,z=.32,
        th=t<hits[1]?(u=>u<.55?.25+eo(u/.55)*.95:1.2*(1-ei((u-.55)/.45)))(seg(t,a0,hits[h])):eo(seg(t,hits[1]+80,1000))*.8;
      if(sz>.02)push(D+.6,()=>{const f0=ry(roomF([0,0,0]),.55),L=1.7*S0,pv=[0,1,2].map(q=>[x,y,z][q]+f0.X[q]*L),f=rz({...f0,s:sz},Math.PI/2-th);f.o=[0,1,2].map(q=>pv[q]+f.Y[q]*(L-.6*S0));held(f,'axe',Math.max(1.3,S1/52))});
      hits.forEach((w,k)=>{const u=seg(t,w,w+320);if(u>0&&u<1)push(9,()=>{wave(x,y,.05,.4+(k?.8:.35)*eo(u),.7*(1-u),'255,235,190');glow(...P(x,y,.3),S1*(k?1.1:.7)*(1-u*.3),'255,235,170',.6*(1-u))})});
      once(o,'a',t>hits[0],()=>thud(3));once(o,'b',t>hits[1],()=>{thud(6);R.bits(i,cols);jump(i,1.7)})}}},
  // revive: the piles of a few trays (i = a list) shoot up out of the room, one after the other
  revive(b,v,l){const o={};for(const i of l)v.slots[i]=b.slots[i];return {ms:460+l.length*170,draw(t,push){l.forEach((i,k)=>{const t0=60+k*170,u=seg(t,t0,t0+400),[x,y]=pos(i);if(!u)return;
      v.slots[i]=[];if(u<1)push(depth(x,y)+.02+u,()=>stack(b.slots[i],x,y,zOf(i)+9*ei(u)));
      push(9,()=>{const w=seg(t,t0,t0+340);if(w<1){wave(x,y,.03,.4+.8*eo(w),.7*(1-w),'255,225,130');glow(...P(x,y,.3),S1*1.1*(1-w*.3),'255,215,110',.7*(1-w))}});
      once(o,k,true,()=>thud(3))})}}},
  // every gem that isn't in its place yet flies to its own number's tray. They leave a pile from the top and land in one from the bottom,
  // and lie in the ordinary pile until they leave and from the moment they land: nothing jumps when the act is over
  all(b,v){const go=ALL.filter(i=>v.open[i]&&JSON.stringify(b.slots[i])!==JSON.stringify(v.slots[i])),end=v.slots.slice(),l=[],stay={},gap=Math.min(12,100/go.length);
    for(const i of go){let k=0;while(k<end[i].length&&b.slots[i][k]===end[i][k])k++;stay[i]=k}
    const src=go.flatMap((i,n)=>b.slots[i].map((c,j)=>({v:c,f:i,j,z:zOf(i)+j*TH(),w:(b.slots[i].length-1-j)*30+n*gap})).slice(stay[i])).sort((p,q)=>p.w-q.w),want=go.flatMap(i=>end[i].map((c,k)=>({c,t:i,k,z:zOf(i,end[i].length)+k*TH()})).slice(stay[i]));
    for(const ok of [(s,w)=>s.v===w.c,(s,w)=>same(s.v,w.c),()=>true])for(const w of want){if(w.d)continue;const q=src.findIndex(s=>ok(s,w));if(q<0)continue;const [s]=src.splice(q,1);w.d=1;l.push({...s,to:w.c,t:w.t,k:w.k,z2:w.z})}
    for(const i of go){let last=0;for(const q of l.filter(q=>q.t===i).sort((p,q)=>p.k-q.k))last=q.e=Math.max(q.w+580,last+34)}
    const all=Math.max(1,...l.map(q=>q.e)),fast=Math.max(1,all/1040);return {ms:all/fast+30,draw(t0,push){const t=t0*fast;
      for(const i of go){const down=l.filter(q=>q.t===i&&t>=q.e).length,left=l.filter(q=>q.f===i&&t<q.w).length;v.slots[i]=down?end[i].slice(0,stay[i]+down):b.slots[i].slice(0,stay[i]+left)}
      for(const q of l){if(t<q.w||t>=q.e)continue;const u=io((t-q.w)/(q.e-q.w)),a=pos(q.f),c=pos(q.t),X=a[0]+(c[0]-a[0])*u,Y=a[1]+(c[1]-a[1])*u,z=q.z*(1-u)+q.z2*u+Math.sin(u*Math.PI)*(q.f!==q.t?1.15:.35);
        push(depth(X,Y)+.02+.7*Math.min(1,6*u*(1-u))+q.k*.001*u+q.j*.001*(1-u),()=>coin(u>.5?q.to:q.v,X,Y,z,1,0,0,0))}}}}};
const copy=v=>({...v,slots:v.slots.map(s=>s.slice()),rb:v.rb.slice(),ice:v.ice.slice(),fire:v.fire.slice()});
const board=v=>JSON.stringify([v.slots,v.ice,v.rb,v.open,v.hz.map(h=>h&&h.t)]);
return {
  has:k=>k in OBJ,object,
  // an item is about to be used on tray i (and j). Returns how long it takes to play, 0 if there's nothing to see
  act(k,i,j){act=null;pend=ACTS[k]&&!R.still()?{k,i,j}:null;return pend?{hammer:950,up:800,down:800,swap:950,sort:1320,rainbow:950,fuse:900,dyna:1500,all:1100,off:980,axe:1080,revive:970,sly:620,nibble:640,hop:640}[k]:0},
  // a new board is about to be shown. True: an item's act plays it, so the room adds no moves of its own
  shown(b,v){if(pend){const {k,i,j}=pend;pend=null;sync();const w=copy(v);for(const q of [i,j])if(q>=0)w.fire[q]=null;act={...ACTS[k](b,w,i,j),v:w,is:board(v),p:0,l:0,now:performance.now()};return true}
    if(act){if(board(v)!==act.is)act=null;else for(const k of ['held','up','down','keys'])act.v[k]=v[k]}return false},
  view:v=>act?act.v:v,busy:()=>!!act,at(t){frozenAt=t},
  extra(items,now){if(!act)return;sync();act.now=now;act.p+=act.l?Math.min(60,now-act.l):0;act.l=now;const t=frozenAt??act.p;act.draw(Math.min(t,act.ms),(q,f)=>items.push([q,f]));if(t>=act.ms){act=null;R.go()}}} // the last picture is still the act's: without it the coins were gone for one frame
};
