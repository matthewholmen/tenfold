#!/usr/bin/env python3
# Makes sketches/restrict-room.js: the game's room.js with other looks for Fences and the number trays, switched by window.OPT = {f:1-3, n:1-3}
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../dev/room.js').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("text:(s,x,y,h)=>{","text:(s,x,y,h,col=INK)=>{");r("g.fillStyle=INK;g.font=(temple?'700 20px Skranji,'","g.fillStyle=col;g.font=(temple?'700 20px Skranji,'")
r("const FLAT={","const OPT=window.OPT||{},NUM=h=>OPT.n&&['even','odd','low'].includes(h?.t);\nconst digits=h=>h.t==='even'?['2','4','6','8']:h.t==='odd'?['1','3','5','7']:[1,2,3,4].map(v=>v<=h.v?String(v):'');\nconst FLAT={...(OPT.n?{even:1,odd:1,low:1}:{}),")
# ---- tops
r("function lies(h,e,x,y,z){","""function lies(h,e,x,y,z){
  const way=h.t==='wall'?0:h.t==='lane'?1:-1,U=way?[0,1,0]:[1,0,0],V=way?[1,0,0]:[0,1,0]; // U = the way coins go
  if(way>=0&&OPT.f===1)plane([x,y,z],U,V,f=>{for(let j=-2;j<=2;j++)f.rect(j*.225-.05,-.55,.1,1.1,IRON[1],1.2);f.dot(0,0,.44,IRON[2],1.3)});
  if(way>=0&&OPT.f===2)plane([x,y,z],U,V,f=>{f.rect(-ES,-.44,ES*2,.88,IRON[1],1.6);for(const q of [-1,1])f.path(()=>{for(const [a,b] of [[.38,-.3],[.55,0],[.38,.3],[.27,.3],[.44,0],[.27,-.3]])g.lineTo(q*a,b);g.closePath()},PALE,0)});
  if(way>=0&&OPT.f===3)plane([x,y,z],U,V,f=>{f.rect(-ES,-.42,ES*2,.84,IRON[2],1.4)});
  if(NUM(h)){const iv=OPT.n===2&&h.t!=='odd',B=iv?'#efe3cf':IRON[1],T1=iv?'#2a1838':PALE,m=.5;floorPlane(x,y,z,f=>{f.rect(-m,-m,m*2,m*2,B,1.6);});
    if(OPT.n===3){const P2=(a,b,on=1)=>floorPlane(x,y,z,f=>f.dot(a,b,.05,on?PALE:'#5a4970',1.1));
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],k)=>{if(h.t==='even'){P2(a*.43,b*.3);P2(a*.3,b*.43)}else if(h.t==='odd')P2(a*.4,b*.4);else P2(a*.4,b*.4,k<h.v)})}
    else [[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([a,b],k)=>{const [X,Y]=P(x+a*.41,y+b*.41,z);g.save();g.translate(X,Y);g.scale(1,.8);g.font=`700 ${S1*.23}px Skranji,"DM Sans",system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=T1;g.fillText(digits(h)[k],0,S1*.01);g.restore()})}""")
# ---- parts that stand up
old="l.push([X,Y,()=>BL.rail(X,Y,a,z)])"
assert s.count(old)==2
s=s.replace(old,"if(OPT.f!==2)l.push([X,Y,()=>BL.rail(X,Y,a,z)])")
r("    rail(X,Y,along,z){","""    rail(X,Y,along,z){if(OPT.f===1){const o=along?[X,Y-Math.sign(Y-Math.round(Y/GAP)*GAP)*.0]:[X,Y];slab(o[0],o[1],along?E:.032,along?.032:E,z,z+.07,['#d9cfe6','#9a8bb0','#6b5c85']);return}
      if(OPT.f===3){slab(X,Y,along?E:.085,along?.085:E,z,z+.2,IRON);return}
      """)
# ---- sides
r("const pickets=(k,M,e)=>{","""const ways=(k,M,e)=>{if(OPT.f===1){M.side(k);F(k,0,f=>{f.rect(.04,h-.2,w-.08,.2,c(IRON[1],IRON[2]),1.6);for(const x of [E-.485,E+.485])f.rect(x-.045,h-.14,.09,.14,c('#d9cfe6','#a99bbd'),1.2)})}
    else if(OPT.f===2){(e?M.dark||M.plate||M.side:M.side).call(M,k);F(k,0,f=>{f.path(pg([[m-.44,h],[m+.44,h],[m+.44,.42],[m,.14],[m-.44,.42]]),c(IRON[1],IRON[2]),1.7);f.path(pg([[m-.3,.98],[m,.7],[m+.3,.98],[m+.3,.76],[m,.48],[m-.3,.76]]),TIP,0)})}
    else{(e?M.dark||M.plate||M.side:M.side).call(M,k);recess(k,pg([[m-.36,h],[m-.36,.16],[m+.36,.16],[m+.36,h]]),.16,c('#241833','#160e20'),c('#7b688f','#4a3b5c'),[m-.36,m+.36,.16],()=>F(k,.16,f=>f.rect(-.2,-.2,w+.4,h+.4,c('#33254a','#20162f'),0)))}};
  const pickets=(k,M,e)=>{if(OPT.f===1||OPT.f===2){M.side(k);return}if(OPT.f===3){(e?M.dark||M.plate||M.side:M.side).call(M,k);F(k,0,f=>f.rect(.13,.16,w-.26,h-.16,c(IRON[1],IRON[2]),1.7));return}
    """)
r("k%2?pickets(k,M,e):M.side(k)}","k%2?pickets(k,M,e):OPT.f?ways(k,M,e):M.side(k)}");r("k%2?M.side(k):pickets(k,M,e)}","k%2?OPT.f?ways(k,M,e):M.side(k):pickets(k,M,e)}")
r("  OB.shrink=OB.narrow;","""  OB.shrink=OB.narrow;
  if(OPT.n)for(const t of ['even','odd','low'])OB[t]=(k,M,h0,e)=>{const iv=OPT.n===2&&t!=='odd',T1=iv?'#2a1838':TIP;bare(k,M,e);raise(k,bx(.13,.16,w-.26,h-.32),.05,iv?c('#a08c78','#6f5f58'):c('#241833','#140d1d'),iv?c('#f6ecd9','#cdbfae'):c(IRON[1],'#211730'),1.7);
    F(k,-.05,f=>{if(OPT.n===3){const D=(a,b,on=1)=>f.dot(m+a,h/2+b,.115,on?TIP:'#5a4970',1.2);if(t==='even'){for(const a of [-.2,.2])for(const b of [-.17,.17])D(a,b)}else if(t==='odd'){D(-.24,-.2);D(0,0);D(.24,.2)}else for(let j=0;j<4;j++)D(-.27+j*.18*1,0,j<h0.v)}
      else{const l=t==='low'?['1','–',String(h0.v)]:digits(h0).slice(0,3);l.forEach((v,j)=>f.text(v,m+(j-1)*.25,h/2,.46,T1))}})};""")
r("A.sign(h,x,y,foot,zIn(i,n)+n*T*hk);","NUM(h)||A.sign(h,x,y,foot,zIn(i,n)+n*T*hk);")
open('restrict-room.js','w').write(s)
