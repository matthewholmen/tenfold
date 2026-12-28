#!/usr/bin/env python3
# Makes sketches/objects-room.js: the game's room.js with Fences and the number trays as objects, switched by window.OPT = {f:1-3, n:1-3}
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../dev/room.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("text:(s,x,y,h)=>{","text:(s,x,y,h,col=INK,edge)=>{")
r("g.fillStyle=INK;g.font=(temple?'700 20px Skranji,':'800 20px ')+'\"DM Sans\",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,0,1)","g.fillStyle=col;g.font=(temple?'700 20px Skranji,':'800 20px ')+'\"DM Sans\",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';if(edge){g.strokeStyle=INK;g.lineWidth=edge;g.lineJoin='round';g.strokeText(s,0,1)}g.fillText(s,0,1)")
r("const FLAT={","""const OPT=window.OPT||{},NUM=h=>OPT.n&&['even','odd','low'].includes(h?.t);
const CC={1:['#f0525a','#a82436'],2:['#4f9bff','#2459b0'],3:['#ffb52e','#c0700f'],4:['#4cd07a','#1c8048'],5:['#a86cf0','#6230a8'],6:['#3cc4c4','#157880']};
const trio=h=>h.t==='even'?[2,4,6]:h.t==='odd'?[1,3,5]:[1,2,3];
const FLAT={...(OPT.n?{even:1,odd:1,low:1}:{}),""")
r("function lies(h,e,x,y,z){","""// two eyes, one eye or two sleepy ones, on any surface f; (u,v) = the middle, q = size, up = which way they look
const peek=(f,t,u,v,q,lx=0,ly=0)=>{const l=t==='odd'?[[0,1.45]]:[[-1.08,1],[1.08,1]];for(const [a,k] of l){const X=u+a*q,R=q*k;f.dot(X,v,R,'#fff6e6',1.7);f.dot(X+lx*R*.34,v+ly*R*.34,R*.56,t==='odd'?'#ff9a2e':t==='low'?'#ff6a78':'#3cc48c',1.2);f.dot(X+lx*R*.42,v+ly*R*.42,R*.28,'#1b1026',0);f.dot(X+lx*R*.42-R*.16,v+ly*R*.42+R*.18,R*.13,'#fff',0);
  if(t==='low')f.path(()=>{g.arc(X,v,R,0,Math.PI);g.closePath()},'#5a4579',1.6)}};
function lies(h,e,x,y,z){
  const way=h.t==='wall'?0:h.t==='lane'?1:-1,U=way?[0,1,0]:[1,0,0],V=way?[1,0,0]:[0,1,0]; // U = the way coins go
  if(way>=0&&OPT.f===1)plane([x,y,z],U,V,f=>{for(let j=-2;j<=2;j++)f.rect(j*.23-.065,-.42,.13,.84,'#5a4579',1.4);for(const q of [-.27,.27]){f.rect(-ES,q-.045,ES*2,.09,PALE,1.5)}});
  if(way>=0&&OPT.f===2)plane([x,y,z],U,V,f=>{f.rect(-ES,-.44,ES*2,.88,IRON[1],1.7);for(const s of [-1,1])for(const a of [.16,.36])f.path(()=>{for(const [p,q] of [[a,-.4],[a+.13,0],[a,.4],[a-.09,.4],[a+.04,0],[a-.09,-.4]])g.lineTo(s*p,q);g.closePath()},PALE,0);f.line(-ES,-.44,ES,-.44,2);f.line(-ES,.44,ES,.44,2)});
  if(way>=0&&OPT.f===3)plane([x,y,z],U,V,f=>{for(const [q,cl] of [[.42,'#6a5488'],[.35,'#43335a'],[.27,'#2a1e3a'],[.17,'#1a1126']])f.rect(-ES,-q,ES*2,q*2,cl,q===.42?1.7:0);for(const s of [-1,1])for(const [q,cl] of [[.5,'#8a74ac'],[.35,'#43335a'],[.27,'#2a1e3a'],[.17,'#1a1126']])f.rect(s>0?ES-.13:-ES,-q,.13,q*2,cl,q===.5?1.6:0)});
  if(NUM(h)){floorPlane(x,y,z,f=>f.rect(-.5,-.5,1,1,IRON[1],1.6));
    if(OPT.n===1){for(const s of [1]){lying(x+d[0]*.57*s,y+d[1]*.57*s,z,f=>peek(f,h.t,0,0,.088,0,1))}}
    else trio(h).forEach((v,j)=>{const [a,b]=[[-r[0],-r[1]],[d[0],d[1]],[r[0],r[1]]][j];lying(x+a*.565,y+b*.565,z,f=>{if(OPT.n===2)f.path(()=>{for(let k=0;k<8;k++){const w=(k+.5)*Math.PI/4;g[k?'lineTo':'moveTo'](.125*Math.cos(w),.125*Math.sin(w))}g.closePath()},CC[v][0],1.6);else f.dot(0,0,.12,CC[v][0],1.6);f.text(String(v),0,0,.2,'#fff',4)})})}
""")
r("l.push([X,Y,()=>BL.rail(X,Y,a,z)])","if(!OPT.f)l.push([X,Y,()=>BL.rail(X,Y,a,z)])",2)
r("const pickets=(k,M,e)=>{","""const tray0=(k,M,e)=>(e?M.dark||M.plate||M.side:M.side).call(M,k);
  const ways=(k,M,e)=>{tray0(k,M,e);
    if(OPT.f===1){const A=arch(.45,.0,.66);recess(k,A,.16,c('#2a1e3a','#160e20'),c('#5a4579','#38294c'),[m-.45,m+.45,0],()=>{F(k,.16,f=>f.rect(-.2,-.2,w+.4,h+.4,c('#1c1228','#120a1a'),0));
        F(k,.09,f=>{f.rect(m-.3,.1,.6,.5,c('#2f8fb4','#1b5078'),1.7);f.dot(m,.63,.33,c('#5fd0ea','#2f86b4'),1.8);f.path(pg([[m-.36,.06],[m+.36,.06],[m+.27,.3],[m-.27,.3]]),c('#ff5a5f','#c23442'),1.7);for(const x of [-.14,0,.14])f.line(m+x*1.15,.07,m+x*.85,.29,1.5);f.dot(m,.65,.185,'#ffe08a',1.7);f.dot(m,.65,.11,'#ffffff',0)})});
      F(k,0,f=>{f.path(A,0,7);f.path(A,0,4,c('#8a74ac','#5d4a78'));for(const x of [-.27,.27])f.rect(m+x-.045,0,.09,.09,TIP,1.3)});return}
    if(OPT.f===2){raise(k,()=>g.roundRect(m-.44,.42,.88,h-.42,[.0]),.05,c('#241833','#140d1d'),c(IRON[1],'#211730'),1.7);F(k,-.05,f=>{for(const y of [.98,.7])f.path(pg([[m-.4,y+.2],[m,y],[m+.4,y+.2],[m+.4,y+.08],[m,y-.13],[m-.4,y+.08]]),TIP,0);f.line(m-.44,h,m+.44,h,2)});F(k,0,f=>f.rect(m-.44,.36,.88,.08,c('#120a1a','#0c0712'),0));return}
    const R=.44,y0=.66;raise(k,circ(m,y0,R),.13,c('#5a4579','#38294c'),c('#8a74ac','#5d4a78'),1.9);F(k,-.13,f=>{f.dot(m,y0,R*.76,c('#241833','#160e20'),1.7);g.save();f.path(circ(m,y0,R*.76),0,0);g.clip();const sd=nt(k)[1],q=(sd[0]*d[0]+sd[1]*d[1]>0?1:-1)*.05;f.dot(m-q,y0+.05,R*.58,c('#1a1126','#100918'),0);f.dot(m-q*2,y0+.09,R*.3,c('#8fe6ff','#5cb8e0'),0);f.dot(m-q*2,y0+.09,R*.17,'#eafcff',0);g.restore();f.dot(m,y0,R*.76,0,1.7);f.path(()=>g.arc(m,y0,R*.88,.9,2.2),0,2.6,'#c4b2e0')})};
  const flank=(k,M,e)=>{if(OPT.f!==2){M.side(k);return}
    tray0(k,M,e);const y=.86,q=.3,S=(a)=>()=>{g.moveTo(m-.24,y-a);g.lineTo(m+.24,y-a);g.arc(m+.24,y,a,-Math.PI/2,Math.PI/2);g.lineTo(m-.24,y+a);g.arc(m-.24,y,a,Math.PI/2,Math.PI*1.5);g.closePath()};
    raise(k,S(q),.05,c('#241833','#140d1d'),c(IRON[1],'#211730'),1.8);F(k,-.05,f=>{f.path(S(q-.075),c('#6a5488','#43335a'),1.4);for(const x of [-.24,.24]){f.dot(m+x,y,.18,TIP,1.6);f.dot(m+x,y,.07,c(IRON[1],'#211730'),1.3);for(let j=0;j<3;j++){const a=.5+j*Math.PI*2/3;f.dot(m+x+.12*Math.cos(a),y+.12*Math.sin(a),.026,'#43335a',0)}}for(let j=-3;j<=3;j++){f.line(m+j*.085,y+q-.07,m+j*.085,y+q,1.6);f.line(m+j*.085,y-q+.07,m+j*.085,y-q,1.6)}})};
  const pickets=(k,M,e)=>{if(OPT.f){flank(k,M,e);return}""")
r("k%2?pickets(k,M,e):M.side(k)}","k%2?pickets(k,M,e):OPT.f?ways(k,M,e):M.side(k)}");r("k%2?M.side(k):pickets(k,M,e)}","k%2?OPT.f?ways(k,M,e):M.side(k):pickets(k,M,e)}")
r("  OB.shrink=OB.narrow;","""  OB.shrink=OB.narrow;
  if(OPT.n)for(const t of ['even','odd','low'])OB[t]=(k,M,h0,e)=>{bare(k,M,e);const l=trio(h0),rr=(a,b,p,q,o)=>()=>g.roundRect(a,b,p,q,o);
    if(OPT.n===1){raise(k,rr(.1,.14,w-.2,h-.28,.12),.06,c('#241833','#140d1d'),c('#43335a','#271b36'),1.8);const [,tt]=nt(k),L=(tt[0]*d[0]+tt[1]*d[1]>0?1:-1)*.7;
      F(k,-.06,f=>{peek(f,t,m,t==='low'?.62:.77,t==='odd'?.225:.2,L*.5,t==='low'?-.7:.9);
        if(t==='low')f.path(()=>{g.moveTo(m-.12,.3);g.quadraticCurveTo(m,.37,m+.12,.3)},0,3,TIP);else{f.path(()=>{g.moveTo(m-.22,.4);g.quadraticCurveTo(m,.1,m+.22,.4);g.closePath()},'#e8505a',1.7);f.path(pg(t==='odd'?[[m-.07,.395],[m+.07,.395],[m+.055,.3],[m-.055,.3]]:[[m-.13,.395],[m-.03,.395],[m-.04,.325],[m-.12,.33]]),'#fff6e6',1);if(t==='even')f.path(pg([[m+.03,.395],[m+.13,.395],[m+.12,.33],[m+.04,.325]]),'#fff6e6',1)}})}
    else if(OPT.n===2){raise(k,rr(.07,.1,w-.14,h-.2,.13),.06,c('#241833','#140d1d'),c('#43335a','#271b36'),1.8);
      F(k,-.06,f=>{const a=.12,W1=w-.24,b=.42,H1=.6,p=W1/3;f.rect(a-.03,b-.04,W1+.06,H1+.08,c('#8a74ac','#5d4a78'),1.6);l.forEach((v,j)=>{const x=a+j*p,[A,B]=CC[v];f.rect(x,b,p,H1,c(A,B),0);f.rect(x,b,p,.1,c(B,B),0);f.rect(x,b+H1-.1,p,.1,c(B,B),0);f.rect(x,b+H1*.62,p,.05,'rgba(255,255,255,.35)',0);f.rect(x,b,p,H1,0,1.6);f.text(String(v),x+p/2,b+H1/2,.3,'#fff',4)});
        for(let j=0;j<5;j++)f.dot(m+(j-2)*.17,1.12,.036,j%2?'#ffe9b8':TIP,1);f.path(rr(m-.2,.22,.4,.11,.05),c('#120a1a','#0c0712'),1.5);f.rect(m-.1,.255,.2,.035,TIP,0)})}
    else{raise(k,rr(m-.25,.06,.5,h-.12,.16),.09,c('#241833','#140d1d'),c('#43335a','#271b36'),1.8);
      F(k,-.09,f=>l.forEach((v,j)=>{const y=1.045-j*.385,[A,B]=CC[v];f.dot(m,y,.178,'#160e20',1.4);f.dot(m,y,.15,c(A,B),1.3);f.text(String(v),m,y,.24,'#fff',4);f.path(()=>{g.arc(m,y,.185,.15,Math.PI-.15);g.arc(m,y+.05,.2,Math.PI-.3,.3,true);g.closePath()},c('#8a74ac','#5d4a78'),1.2)}))}};""")
r("A.sign(h,x,y,foot,zIn(i,n)+n*T*hk);","NUM(h)||A.sign(h,x,y,foot,zIn(i,n)+n*T*hk);")
open('objects-room.js','w').write(s)
