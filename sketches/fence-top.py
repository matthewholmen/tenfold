#!/usr/bin/env python3
# Makes sketches/fence-top-room.js: the game's room.js with other tops for Fences, for a tray whose sides you can't see. Switched by window.OPT = {f:1-3}
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../dev/room.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
r("const FLAT={","const OPT=window.OPT||{};\nconst FLAT={")
r("wall:1,lane:1,narrow:1,shrink:1};","...(OPT.f===3?{}:{wall:1,lane:1}),narrow:1,shrink:1};")
# what lies under the planks
r("function lies(h,e,x,y,z){","""const isF=h=>h?.t==='wall'||h?.t==='lane';
const LILAC=['#c4abe4','#8a6db0','#5d4683'];
const fenceTop=(h,x,y,z)=>{const a=h.t==='wall';
  if(OPT.f===1){slab(x,y,.52,.52,z,z+.02,IRON)}
  if(OPT.f===3){slab(x,y,a?ES-.01:.47,a?.47:ES-.01,z,z+HB,IRON)}};
function lies(h,e,x,y,z){if(OPT.f&&isF(h))fenceTop(h,x,y,z);""")
r("z,z+HB,IRON,h.b||h.next!==undefined?null:(f,w,q)=>{for(let k=0;k<h.lv;k++)","z,z+(OPT.f===3&&isF(h)?.001:HB),IRON,h.b||h.next!==undefined||isF(h)?null:(f,w,q)=>{for(let k=0;k<h.lv;k++)")
r("z+=HB}const up=lift0(h,n);\n    if(h.t==='narrow'","if(OPT.f===3&&isF(h))fenceTop(h,x,y,z);z+=HB}const up=lift0(h,n);\n    if(h.t==='narrow'")
r("for(const s of [-1,1]){const a=t==='wall',X=a?x:x+s*(ES-.09),Y=a?y+s*(ES-.09):y;l.push([X,Y,()=>BL.rail(X,Y,a,z)])}",
"""for(const s of [-1,1]){const a=t==='wall',o=OPT.f===3?.43:OPT.f?.47:ES-.09,X=a?x:x+s*o,Y=a?y+s*o:y;l.push([X,Y,()=>{if(!OPT.f)return BL.rail(X,Y,a,z);
      const L=OPT.f===3?ES-.01:.52,B=(u,v,hu,hv,z0,z1,K)=>slab(a?x+u:x+v,a?y+v:y+u,a?hu:hv,a?hv:hu,z0,z1,K),far=(p,q)=>(a?p*d[0]+0:p*d[1])-(a?q*d[0]:q*d[1]);
      const ht=OPT.f===3?.2:.27,n=4,pw=L*2/n,front=s*(a?d[1]:d[0])>0,wood=(k,T0)=>{const u=-L+pw*(k+.5),hw=pw*.42,pt=(q,o1,zz)=>a?P(x+q,y+s*o+o1,zz):P(x+s*o+o1,y+q,zz),
          F0=o1=>[pt(u-hw,o1,z),pt(u+hw,o1,z),pt(u+hw,o1,z+ht*.72),pt(u,o1,z+ht),pt(u-hw,o1,z+ht*.72)],v=a?Math.sign(d[1]):Math.sign(d[0]),A=F0(v*.03),Bk=F0(-v*.03);
          poly(Bk,LILAC[2],1.3);for(const [p1,q1] of [[1,2],[2,3],[3,4],[4,0]])poly([A[p1],A[q1],Bk[q1],Bk[p1]],p1===2||p1===3?'#e6d8f6':LILAC[2],1.1);poly(A,k%2?'#c4abe4':'#a98bd0',1.4)};
      const beam=()=>B(0,s*o,L,.022,z+ht*.2,z+ht*.38,IRON),t0=[...Array(n).keys()].sort((p,q)=>(p-q)*Math.sign(a?d[0]:d[1]));
      t0.forEach(wood)}])}""",2)
open('fence-top-room.js','w').write(s)
