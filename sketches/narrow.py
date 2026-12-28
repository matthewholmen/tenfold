#!/usr/bin/env python3
# Makes sketches/narrow-room.js: the game's room.js with other looks for Narrow (only six coins fit), switched by window.OPT = {f:1-3}
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../dev/room.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("const FLAT={","const OPT=window.OPT||{};\nconst FLAT={")
r("if(h.t==='narrow'||h.t==='shrink')BL.iron(x,y,z);","if(h.t==='narrow'||h.t==='shrink'){if(OPT.f)floorPlane(x,y,z,f=>f.dot(0,0,.46,'#1f1530',1.6));else BL.iron(x,y,z)}")
# the lost places are black coins: four of them, with the skull on the front
r("prism(x,y,z,z+up,R,['#5a4a66','#43344f','#271b33','#7d6b8c'])","(()=>{const K=['#5a4a66','#43344f','#271b33','#7d6b8c'],n=Math.round(up/T);if(!OPT.f||OPT.f===2){prism(x,y,z,z+up,R,K);return}for(let j=0;j<n;j++)prism(x,y,z+j*T,z+(j+1)*T,R,K)})()")
r("    narrow(k,M,h0,e){","""    narrow(k,M,h0,e){
      if(OPT.f){M.side(k)}
      if(OPT.f===1)return;
      if(OPT.f===2){const y=.5,H=.26;raise(k,bx(0,y,w,H),.05,c('#241833','#140d1d'),c('#4a3866','#2c203c'),1.7);
        F(k,-.05,f=>{for(const u of [.12,.26,w-.26,w-.12])f.dot(u,y+H/2,.03,'#120a1a',.9)});raise(k,()=>g.roundRect(m-.2,y-.06,.4,H+.12,.06),.09,c('#8a74ac','#5d4a78'),c('#efe6f6','#b9a8cc'),1.7);
        F(k,-.09,f=>{f.path(()=>g.roundRect(m-.12,y+.02,.24,H-.04,.03),c('#4a3866','#2c203c'),1.3);f.rect(m-.03,y+H/2-.025,.2,.05,c('#efe6f6','#b9a8cc'),1.1)});return}
      if(OPT.f===3){raise(k,()=>g.roundRect(.07,.06,w-.14,.25,.1),.05,c('#241833','#140d1d'),c('#43335a','#271b36'),1.7);
        F(k,-.05,f=>{for(let j=0;j<6;j++){const u=m+(j-2.5)*.156,on=j<(h0.c||0);f.path(oct(u,.185,.07),on?c('#efe6f6','#c9b9d8'):'#120a1a',1.2)}});return}
""")
open('narrow-room.js','w').write(s)
