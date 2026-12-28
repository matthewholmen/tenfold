#!/usr/bin/env python3
# Makes sketches/fence-room.js: the game's room.js with other Fences that have to work alone on a board, switched by window.OPT = {f:1-3}
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../dev/room.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("const FLAT={","const OPT=window.OPT||{};\nconst FLAT={")
r("  const pickets=(k,M,e)=>{","""  const tray0=(k,M,e)=>(e?M.dark||M.plate||M.side:M.side).call(M,k), WD=[['#a98bd0','#6f5494'],['#c4abe4','#87689f']];
  const nail=(f,x,y)=>f.dot(x,y,.022,'#241833',0);
  const ways=(k,M,e)=>{
    if(OPT.f===1){tray0(k,M,e);const a=.33,y0=.24,y1=1.04,D=bx(m-a,y0,a*2,y1-y0);
      recess(k,D,.16,c('#c26a1c','#8f4410'),'#ffd36a',[m-a,m+a,y0],()=>F(k,.16,f=>{f.rect(-.2,-.2,w+.4,h+.4,'#ffb43a',0);f.dot(m,.5,.36,'#ffd766',0);f.dot(m,.46,.2,'#fff3c0',0)}));
      F(k,0,f=>{f.path(D,0,6.5);f.path(D,0,3.6,c('#8a74ac','#5d4a78'))});
      const L=[-1,1].map(s=>{const U=m+s*a,q=.2,V=U+s*.17;return [s,[[U,y0+.02,0],[V,y0+.02,-q],[V,y1-.02,-q],[U,y1-.02,0]]]}),[,t]=nt(k),far=t[0]*d[0]+t[1]*d[1]>0?-1:1;
      L.sort((p,q)=>p[0]===far?-1:1).forEach(([s,l])=>{const n=l.map(([u,v,q])=>pt(k,u,v,q)),mid=(i,j,x)=>[n[i][0]+(n[j][0]-n[i][0])*x,n[i][1]+(n[j][1]-n[i][1])*x];poly(n,s===far?c(...WD[0]):c('#7d62a6','#54407a'),1.7);for(const x of [.36,.68]){const A=mid(0,1,x),B=mid(3,2,x);g.beginPath();g.moveTo(...A);g.lineTo(...B);ink(1.1)}const K=mid(0,1,.8),K2=mid(3,2,.8);shape(()=>g.arc((K[0]+K2[0])/2,(K[1]+K2[1])/2,S1*.03,0,7),'#ffe08a',1.1)});return}
    if(OPT.f===2){tray0(k,M,e);const A=arch(.44,.04,.6);recess(k,A,.2,c('#33254a','#1c1228'),c('#6b5688','#43335a'),[m-.44,m+.44,.04],()=>F(k,.2,f=>{f.rect(-.2,-.2,w+.4,h+.4,c('#1c1228','#120a1a'),0);f.dot(m,.62,.36,c('#33254a','#22172f'),0)}));
      clip(k,A,()=>F(k,.04,f=>{const H=[[-.2,.66,2],[.19,.67,0],[0,.76,3],[-.1,.6,1],[.1,.6,4]];for(const [x,y,j] of H){f.path(oct(m+x,y,.15),c(GEMS[j][0],GEMS[j][1]),1.5);f.path(oct(m+x,y,.095),0,.9)}
        f.path(pg([[m-.35,.6],[m+.35,.6],[m+.26,.2],[m-.26,.2]]),c('#a98bd0','#6f5494'),1.8);f.rect(m-.38,.56,.76,.09,c('#d3bdf0','#957ab8'),1.6);for(const x of [-.13,.13])f.line(m+x*1.1,.56,m+x*.85,.21,1.2);
        for(const x of [-.19,.19]){f.dot(m+x,.17,.105,c('#43335a','#2a1e3a'),1.7);f.dot(m+x,.17,.04,TIP,0)}}));
      F(k,0,f=>{f.path(A,0,7);f.path(A,0,4,c('#8a74ac','#5d4a78'))});return}
    M.side(k)};
  const pickets=(k,M,e)=>{
    if(OPT.f===1){tray0(k,M,e);const D=bx(m-.33,.24,.66,.8);F(k,0,f=>{f.path(D,c('#241833','#140d1d'),6.5);f.path(D,0,3.6,c('#8a74ac','#5d4a78'))});
      const brd=(x,y,l,b,t)=>{const C=Math.cos(t),S=Math.sin(t);return pg([[-l,-b],[l,-b],[l,b],[-l,b]].map(([p,q])=>[x+p*C-q*S,y+p*S+q*C]))};
      for(const [y,t,j] of [[.4,.13,0],[.89,-.11,0],[.645,.04,1]]){raise(k,brd(m,y,.47,.095,t),.05,c('#4a3866','#33254a'),c(...WD[j]),1.7);F(k,-.05,f=>{for(const s of [-1,1])nail(f,m+s*.39*Math.cos(t),y+s*.39*Math.sin(t));f.line(m-.2,y-.01,m+.16,y+.01+.2*Math.sin(t)*.5,.8)})}return}
    if(OPT.f===2){M.side(k);return}
    if(OPT.f===3){tray0(k,M,e);F(k,0,f=>f.rect(0,0,w,h,'rgba(20,10,32,.55)',0));for(const [y] of [[.3],[.84]])raise(k,bx(.02,y,w-.04,.13),.03,c('#2c203c','#1d1429'),c('#5d4a78','#43335a'),1.5);
      for(let j=0;j<3;j++){const x=.2+j*.37;raise(k,pg([[x-.135,.08],[x+.135,.08],[x+.135,1.02],[x,1.2],[x-.135,1.02]]),.09,c('#4a3866','#33254a'),c(...WD[j%2]),1.9);F(k,-.09,f=>{nail(f,x,.365);nail(f,x,.905)})}return}""")
r("k%2?pickets(k,M,e):M.side(k)}","k%2?pickets(k,M,e):OPT.f?ways(k,M,e):M.side(k)}");r("k%2?M.side(k):pickets(k,M,e)}","k%2?OPT.f?ways(k,M,e):M.side(k):pickets(k,M,e)}")
open('fence-room.js','w').write(s)
