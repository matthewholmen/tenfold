// Scenery, second look (Dec 29 2026, a sketch): the walls themselves wear. Vines, cracks, missing and loose bricks, a broken top, rubble, moss, boards. Every obstacle
// brings its own mix (MIXES), every level its own dice (VW.scn.seed), so no two look alike. scenery-wear.html puts this text inside dev/room.js, before drawAll().
// VW.scn = {l: the level's kinds of obstacle, seed, much: 0.5–1.7 how much of it}
const SCN=(()=>{
  const PI=Math.PI, mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
  // v vines · c cracks · h holes · l loose bricks · t broken top · r rubble · m moss and damp · b boards; 0–3 of each
  const MIXES={ice:{c:3,l:1,t:1},wall:{b:2,h:1,r:1},sticky:{m:3,v:1},narrow:{l:3,c:1},gate:{h:3,t:1},mirror:{c:2,v:1},decay:{t:3,r:3,h:1,c:1},disp:{h:2,r:2},even:{l:2,m:1},odd:{l:2,v:1,r:1},low:{t:3,r:2},fd:{v:3,m:1},spikes:{c:2,h:2,t:1},seesaw:{t:2,l:1,r:2},cuffs:{v:2,b:1}};
  const dice=s=>{let i=0;return ()=>rnd(s*3.17+i++*1.93+.5)};
  // how a room's walls are built, and what grows on them
  const KIND=()=>SG===3?'plate':SG===4?'panel':SG===2?'rock':'brick';
  const PLANT={0:['#3f8a3a','#6dbb45','#4d9a3c'],1:['#3a7d3c','#5aa548','#3f8a3a'],2:['#2b8a86','#55cfc0','#c77bd6'],3:['#a5672c',null,'#c98a33'],4:['#35539c',null,'#8feaff']};
  const plant=()=>PLANT[SG]||PLANT[1], stone=()=>temple&&SG!==1?ST.F[1]:HALL[1];
  let from=null,to=null,t0=-9e9,seen=0;const MS=900;
  const same=(a,b)=>(a?.l||[]).join()+a?.seed+a?.much===(b?.l||[]).join()+b?.seed+b?.much;
  function state(now){if(VW.snap)return [VW.scn,1];if(!same(VW.scn,to)){from=to;to=VW.scn;t0=still.matches||!seen?-9e9:now;seen=1}
    const u=Math.min(1,(now-t0)/MS),e=q=>q*q*(3-2*q);return u<.35?[from,1-e(u/.35)]:[to,e((u-.35)/.65)]} // the old wear mends, then the new comes: vines grow, stones drop
  let cur=[null,1];
  const plans={};
  // what's on wall k in this level. Uneven on purpose: one wall can be full and the next nearly bare
  function plan(s,k,n){const id=[s.l,s.seed,s.much,k,n,SG,!!VW.gly?.[k]].join();if(plans[id])return plans[id];
    const D=dice(s.seed*37+k*11+s.l.join('').length),sum={};for(const t of s.l)for(const q in MIXES[t]||{})sum[q]=Math.min(3,(sum[q]||0)+MIXES[t][q]);
    const bias=[.8,1.5,.95,1.35][(k+Math.floor(s.seed))%4],cnt=q=>{const a=(sum[q]||0)*s.much*bias*(.7+.7*D());return Math.max(sum[q]>1&&s.much>.9?1:0,Math.round(a))},used=[[n*.32,.98,n*.68,2.4]];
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
    const heaps=cnt('r');for(let i=0;i<heaps;i++){const x=side(),m=2+Math.floor(D()*4.5),low=D()<.2;for(let j=0;j<m;j++){const big=j?.055+.09*D()*D():.15+.12*D();p.r.push({x:x+(j?(D()-.5)*(.35+.5*D()):0),low,q:big,o:.01+.09*D(),brick:D()<.35,a:(D()-.5)*1.5,up:j>1&&D()<.3?.1:0,s:D()*99,d:D()})}}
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
    if(SG<3)for(const m of p.m){const x=m.x,c=plant();for(let j=0;j<4;j++){const X=x+(j-1.5)*m.w*.45,Z=z(X);on(k,.06,f=>f.path(()=>{const q=(.05+.05*rnd(m.s+j))*u;g.moveTo(X-q*1.5,Z);g.quadraticCurveTo(X-q*1.2,Z+q,X,Z+q*.9);g.quadraticCurveTo(X+q*1.3,Z+q,X+q*1.5,Z);g.quadraticCurveTo(X+q,Z-q*1.4,X,Z-q*.6);g.quadraticCurveTo(X-q,Z-q*1.5,X-q*1.5,Z);g.closePath()},j%2?c[0]:mix(c[0],INK,.2),1))}}
    strands(k,p.v,z,u)}
  function strands(k,l,z,u,max=9){const s=SIDES[k],t=[-s[1],s[0]],[h,w]=half(k),at=(x,Z,o=-.02)=>P(s[0]*(h+o)+t[0]*(x-w),s[1]*(h+o)+t[1]*(x-w),Z),c=plant(),q=S1*.034;
    for(const v of l){const z0=z(v.l[0][0]),f=Math.min(1,max/(v.l.at(-1)[1]||1)),pts=[at(v.l[0][0],z0,.13),at(v.l[0][0],z0+.03,.02),...v.l.slice(1,Math.max(2,Math.ceil(u*v.l.length))).map(([x,y])=>at(x,z0-y*f))];
      for(const [m,col] of [[q*v.w+2.4*LWS(),INK],[q*v.w,v.s%2<1?c[0]:mix(c[0],INK,.22)]])shape(()=>{g.moveTo(...pts[0]);for(let j=1;j<pts.length-1;j++)g.quadraticCurveTo(...pts[j],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);g.lineTo(...pts.at(-1))},0,m,col);
      if(c[1])pts.forEach((p1,j)=>{if(j<1)return;const e=S1*(.085+.05*rnd(v.s+j)),d1=j%2?.55:2.6;leaf(p1[0],p1[1],e,d1+(rnd(v.s+j*3)-.5)*.8,rnd(v.s+j*5)<.5?c[1]:c[2]);if(rnd(v.s+j*9)<.3)leaf(p1[0],p1[1],e*.8,PI-d1+(rnd(v.s+j)-.5),c[2])});
      else{const [X,Y]=pts.at(-1);if(SG===4){glow(X,Y,S1*.18,'120,220,255',.6);shape(()=>g.arc(X,Y,S1*.025,0,7),c[2],.8)}else shape(()=>g.rect(X-S1*.03,Y-S1*.02,S1*.06,S1*.08),c[2],1)}}}
  // the walls hidden: what's left of them, a few low courses, stones and green along the back edge
  function stumps(){for(const k of [0,1,2,3]){const s=SIDES[k],c=s[0]*d[0]+s[1]*d[1];if(c>=-.001)continue;const n=half(k)[1]*2,[p,u]=planOf(k,n);if(!p||u<.02)continue;const lit=Math.max(0,Math.min(1,((s[0]*-r[0]+s[1]*-r[1])/.7071+1)/2)),C=cols(lit),q=cur[0].seed*7+k*5,H=j=>Math.max(0,Math.round(rnd(q+Math.floor(j/2))*3.1-1.1+(rnd(q+j*3)-.5)));
    g.save();g.globalAlpha=Math.min(1,-c*4)*u;const m=8,bw=n/m,hs2=[];for(let j=0;j<m;j++)hs2.push(H(j));
    for(let row=0;row<3;row++)for(let j=0;j<m;j++){if(hs2[j]<=row)continue;const x=j*bw+(row%2?.05:0),v=rnd(q+row*9+j);solid2(k,quad(x,row*.19,bw-(row%2&&j===m-1?.05:0),.19),.02,.17,mix(C.front,v<.3?C.lo:C.hi,.2*v),C.top,1)}
    const z=x=>hs2[Math.max(0,Math.min(m-1,Math.floor(x/bw)))]*.19;stones(k,p.r,r=>z(r.x),u,C);strands(k,p.v.filter((v,j)=>j%2===0&&z(v.l[0][0])>.1),z,u,.4);g.restore()}}
  // called first in every frame: which wear is there, and how far along
  function begin(now){cur=VW.scn&&VW.door==null?state(now):[null,1];if(!VW.snap&&VW.scn&&now-t0<MS+60)go()}
  const level=(k,j,z)=>{if(!VW.scn)return z;const [p,u]=planOf(k,half(k)[1]*2);return Math.max(.92,(j===2||j===3?(VW.gly?.[k]?2.32:z):Math.min(z,2.02))+(p?p.t[j]*u:0))};
  const key=()=>VW.scn?[...(cur[0]?.l||[]),cur[0]?.seed,cur[0]?.much,Math.round(cur[1]*30)].join():'';
  // one kind of wear on a piece of wall, for the kit
  function pic(e,set){const c=document.createElement('canvas');c.width=c.height=300;const M0=MIXES.pic;aside(c.getContext('2d'),()=>{const was=[temple,INK,VW,cur,walls];temple=true;INK='#1c0d24';ST=SETS[set];const s1=SG;SG=set;W=H=300;S1=165;ang=PI/4;NX=NY=3;aim();MIXES.pic=e==='b'?{b:3,h:3}:{[e]:3};VW={...VW,snap:1,gly:null,scn:{l:['pic'],seed:PICSEED[e]||3,much:e==='h'?1.2:1.7}};cur=[VW.scn,1];walls=true;ox=0;oy=0;const n=half(3)[1]*2,s=SIDES[3],t=[-s[1],s[0]],[X,Y]=P(s[0]*half(3)[0]+t[0]*(n*.17-n/2),s[1]*half(3)[0]+t[1]*(n*.17-n/2),1.3);ox=150-X;oy=165-Y;
      g.beginPath();g.rect(0,0,300,300);g.clip();for(const q in plans)if(q.startsWith('pic'))delete plans[q];oneWall(3);[temple,INK,VW,cur,walls]=was;SG=s1;ST=SETS[SG]});MIXES.pic=M0;return c.toDataURL()}
  const PICSEED={v:4,c:6,h:2,l:3,t:5,r:8,m:3,b:2};
  function oneWall(k){const s=SIDES[k],t=[-s[1],s[0]],[h,w]=half(k),n=w*2,lit=.8,Wl=stone(),at=(u,z,o=0)=>P(s[0]*(h+o)+t[0]*(u-w),s[1]*(h+o)+t[1]*(u-w),z),HH=[0,1,2,3,4,5].map(j=>level(k,j,1.85)),e=[],b=n/6;HH.forEach((z,j)=>e.push([j*b,z],[(j+1)*b,z]));
    HH.forEach((z,j)=>poly([at(j*b,z),at((j+1)*b,z),at((j+1)*b,z,.16),at(j*b,z,.16)],mix(Wl[1],Wl[0],.9)));const Q=[at(0,0),at(n,0),...e.reverse().map(q=>at(...q))];poly(Q,mix(Wl[2],Wl[1],lit),0);g.save();g.beginPath();Q.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.clip();on(k,0,f=>(SKIN[SG]||SKIN[0])(f,n,k));g.restore();wall(k,n,lit,HH,Q);poly(Q);edge2(k,n,lit,HH)}
  return {begin,wall,edge2,stumps,level,key,pic}})();
