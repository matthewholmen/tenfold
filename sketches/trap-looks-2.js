// Round two of the Seesaw, Shackles, Deadfall and Gate (Jan 1 2027), put into the game's own dev/room.js as it loads, after gate-looks.js. Not part of the game.
// window.LOOK = {seesaw, cuffs, dead, gate: 1–3, col: 'black' | 'red' | 'own'}
window.TRAPPATCH=src=>{
  const put=(a,b)=>{if(src.split(a).length!==2)throw Error('room.js changed, not found once: '+a);src=src.replace(a,()=>b)};
  put("function plank(",`const LOOKS=()=>window.LOOK||{},TRAPINK={black:{iron:IRON,lip:['#8a74ac','#5d4a78']},red:{iron:['#ee4f50','#c9303d','#7c1a2c'],lip:['#ff9a90','#cf5258']},
    wood:{iron:['#d9955c','#b06c40','#74422f'],lip:['#f0b47c','#c07c4c']},steel:{iron:['#a497b4','#8a7c9c','#54486a'],lip:['#e6dcf0','#a497b4']},rust:{iron:['#8a5a44','#6e4232','#40241f'],lip:['#c08a68','#8f5d46']}},
  trapInk=t=>TRAPINK[LOOKS().col==='own'?{seesaw:'wood',cuffs:'steel',dead:'rust',gate:'red'}[t]:LOOKS().col||'black'];
// a round steel chain lying on the floor of the block, from the foot of one pile to the other
function floorChain(h,x,y,z){const [a,b]=h.to||[1,0],T1=trapInk('cuffs');const L=[[.57,1],[.44,0]].reverse();for(const [u,flat] of L)for(const [v,w,cc] of [[0,3.4,INK],[0,0,T1.iron[2]],[.02,0,T1.iron[2]],[.04,0,T1.iron[2]],[.06,2,INK],[.06,0,T1.lip[0]]])
  floorPlane(x,y,z+v+(flat?0:.03),f=>{g.save();f.path(()=>g.rect(-ES,-ES,ES*2,ES*2),0,0);f.path(()=>flat?g.ellipse(a*u,b*u,a?.13:.085,a?.085:.13,0,0,7):(g.moveTo(a*(u-.07),b*(u-.07)),g.lineTo(a*(u+.07),b*(u+.07))),0,S1*.06+w,cc);g.restore()})}
function thinRing(h,x,y,z){const K=h.k?STEEL:trapInk('cuffs').iron;for(const [v,w,cc] of [[0,2.6,INK],[0,0,K[2]],[.02,0,K[2]],[.035,1.8,INK],[.035,0,K[0]]])floorPlane(x,y,z+v,f=>f.path(()=>g.arc(0,0,.425,0,7),0,S1*.042+w,cc))}
function plank(`);
  // the plank: in the trap's color; 2 and 3: the wedge is as wide as the block and runs on over its edge
  {const i=src.indexOf('function plank('),j=src.indexOf('let pu=null;const PLATEUP',i);let b=src.slice(i,j);
    b=b.replace('I=PIVOT','BM=trapInk("seesaw").iron,I=LOOKS().col==="own"?TRAPINK.red.iron:LOOKS().seesaw>1?trapInk("seesaw").iron:PIVOT').replace('tw=hw+.04','tw=LOOKS().seesaw>1?ES:hw+.04');
    const c=b.indexOf('const PIVOT');b=b.slice(0,c).replaceAll('BEAM','BM')+b.slice(c);src=src.slice(0,i)+b+src.slice(j)}
  put("if(h.t==='cuffs')shackle(h,x,y,z);","if(h.t==='cuffs'){if(LOOKS().cuffs===1)thinRing(h,x,y,z);floorChain(h,x,y,z)}");
  {const i=src.indexOf('function deadBlock('),j=src.indexOf('// the boulder: a plain cracked stone',i);src=src.slice(0,i)+src.slice(i,j).replaceAll('IRON','trapInk("dead").iron')+src.slice(j)}
  put("&&!VW.hz[i].trap&&VW.hz[i].t!=='plinth'));","&&(!VW.hz[i].trap||VW.hz[i].t==='dead')&&VW.hz[i].t!=='plinth'));");
  put("if(ob&&!spk(ob)&&!ob.trap&&ob.t!=='plinth'){","if(ob&&!spk(ob)&&(!ob.trap||ob.t==='dead')&&ob.t!=='plinth'){");
  put("  const mix2=v=>v[0]",`  {const way=(k,h0)=>{const t=nt(k)[1];return h0.to?Math.round(h0.to[0]*t[0]+h0.to[1]*t[1]):0},D=t=>c(trapInk(t).iron[2],mix2(trapInk(t).iron[2])),M1=t=>c(trapInk(t).iron[0],trapInk(t).iron[1]),LP=t=>c(...trapInk(t).lip);
   OB.seesaw=(k,M,h0,e)=>{const to=way(k,h0),t='seesaw',W1=LOOKS().col==='own'?TRAPINK.red:trapInk(t),wd=()=>c(W1.iron[2],mix2(W1.iron[2])),wm=()=>c(W1.iron[0],W1.iron[1]);M.side(k);
     if(LOOKS().seesaw===1){const py=.7,out=py-(h0.k||0)*.2,hh=.15;if(to){const J=to>0?w:0,s=-to,y=u=>py+(out-py)*Math.abs(u-J)/w,fr=to>0?.06:0,en=to>0?w:w-.06;raise(k,pg([[J,.1],[J+s*.42,.1],[J,py]]),.07,wd(),wm(),1.9);raise(k,pg([[fr,y(fr)],[en,y(en)],[en,y(en)+hh],[fr,y(fr)+hh]]),.12,D(t),LP(t),1.9)}else raise(k,()=>g.roundRect(m-.34,out-.05,.68,hh+.1,.04),.12,D(t),LP(t),1.9);return}
     // the foot of the wedge: it hooks over the edge of both blocks
     if(to){const J=to>0?w:0,s=-to;raise(k,pg([[J,h],[J+s*.28,h],[J+s*.28,h-.2],[J+s*.2,h-.34],[J,h-.34]]),.06,wd(),wm(),1.9);F(k,-.06,f=>f.dot(J+s*.15,h-.17,.035,'#1c0d24',0))}
     // 3: an arrow where the plank's end points
     if(LOOKS().seesaw===3&&h0.k){const o=-h0.k,y=h-.2,x=to?m-(-to)*-.1:m;raise(k,pg([[x-.09,y-o*.15],[x-.09,y],[x-.21,y],[x,y+o*.17],[x+.21,y],[x+.09,y],[x+.09,y-o*.15]]),.05,D(t),LP(t),1.8)}};
   OB.cuffs=(k,M,h0,e)=>{const t='cuffs',on=h0.k;LOOKS().cuffs===3?M.side(k):bare(k,M,e);
     clip(k,whole,()=>{for(const s of [-1,1]){const p=u=>[m+u*w/2,h/2+s*u*h/2],A=Math.atan2(s*h,w);for(const od of [0,1])for(let j=0;j<7;j++)if(j%2===od){const u=-1+(j+.5)*2/7,[x,y]=p(u),path=od?()=>{g.moveTo(x-.12*Math.cos(A),y-.12*Math.sin(A));g.lineTo(x+.12*Math.cos(A),y+.12*Math.sin(A))}:()=>g.ellipse(x,y,.17,.095,A,0,7);
       F(k,0,f=>f.path(path,0,S1*.07+3.4,INK));for(let i=0;i<=3;i++)F(k,-.015*i,f=>f.path(path,0,S1*.07,D(t)));F(k,-.05,f=>{f.path(path,0,S1*.07+1.8,INK);f.path(path,0,S1*.07,LP(t))})}}});
     raise(k,circ(m,h/2,.23),.1,D(t),M1(t),1.9);F(k,-.1,f=>f.dot(m,h/2,.13,on?tip():'#120a1a',1.5))};
   // Deadfall: openings that go into the block, and a real ball in there, the same one from every side
   const N3=k=>SIDES[k],ball=(k,q,dep,z,roll)=>{const n=N3(k);rock(X0+n[0]*(E-dep),Y0+n[1]*(E-dep),z,q,[n[0],n[1]],roll)};
   const tunnel=(k,A,dep,n=12)=>{F(k,0,f=>f.path(A,c('#5f4c68','#43344e'),0));clip(k,A,()=>{for(let j=1;j<=n;j++)F(k,dep*j/n,f=>f.path(A,mix('#54425e','#0c0612',Math.min(1,j/n*1.9)),0));})},
     lipOf=(k,A,on)=>F(k,0,f=>{f.path(A,0,S1*.1+2);f.path(A,0,S1*.065,trapInk('dead').iron[0]);f.path(A,0,1.3)});
   OB.dead=(k,M,h0,e)=>{const v=LOOKS().dead||1,on=h0.w;bare(k,M,e);
     if(v===1){const A=()=>g.roundRect(.09,.09,w-.18,h-.2,.16);tunnel(k,A,1.1);if(on)clip(k,A,()=>ball(k,.42,.5,-1.16,.5));lipOf(k,A);return}
     if(v===2){const A=arch(.43,.12,.74);tunnel(k,A,1);if(on)clip(k,A,()=>{ball(k,.36,.27,-1.15,.5);F(k,0,f=>{const a=pt(k,m,h),b=pt(k,m,0),G2=g.createLinearGradient(0,a[1],0,b[1]);G2.addColorStop(.1,'rgba(12,6,18,.7)');G2.addColorStop(.6,'rgba(12,6,18,0)');f.path(A,G2,0)})});lipOf(k,A);return}
     // two drawings: the ball at the mouth of its tunnel, and round the corner a long slot where you see it from the side on its ramp
     if(k%2){const A=arch(.43,.12,.74);tunnel(k,A,1);if(on)clip(k,A,()=>ball(k,.36,.25,-1.15,.5));lipOf(k,A)}
     else{const A=()=>g.roundRect(.1,.2,w-.2,.86,.1),t=nt(k)[1],s=t[1]>0?1:-1,R1=pg(s>0?[[.1,.2],[w-.1,.2],[.1,.52]]:[[.1,.2],[w-.1,.2],[w-.1,.52]]);tunnel(k,A,.5);clip(k,A,()=>{F(k,.06,f=>f.path(R1,trapInk('dead').lip[1],1.6));if(on){const n=N3(k),u=-s*.16;rock(X0+n[0]*(E-.24)+t[0]*u,Y0+n[1]*(E-.24)+t[1]*u,-.9,.27,[t[0]*s,t[1]*s],.5)}});lipOf(k,A)}};
   // Gate: 1 = the arch with the bars down, then pulled up and the picture is free. 2 = the same over the whole side: it drops over the picture. 3 = always up, teeth out while it waits
   const old=OB.gate;OB.gate=(k,M,h0,e)=>{const v=LOOKS().gate||1,on=h0.n,RD=c(...[TRAPINK.red.iron[0],TRAPINK.red.iron[1]]),DK=c('#4a3866','#2c203c'),bar=(xs,lo,q=.05)=>{for(const x of xs){raise(k,bx(m+x-.032,lo+.12,.064,h),q,c('#7c1a2c','#4c1020'),on?RD:DK,1.5);raise(k,pg([[m+x-.07,lo+.15],[m+x,lo],[m+x+.07,lo+.15]]),q,c('#7c1a2c','#4c1020'),tip(),1.4)}};
     if(v===1&&on){const was=window.GATEV;window.GATEV=2;try{old(k,M,h0,e)}finally{window.GATEV=was}return}
     M.side(k);const XS=[-.42,-.14,.14,.42];clip(k,bx(0,0,w,1.2),()=>bar(XS,v===2&&on?.06:v===3&&on?.66:.96));
     if(v===2&&on)raise(k,bx(0,.5,w,.1),.06,c('#7c1a2c','#4c1020'),RD,1.6);
     raise(k,bx(0,1.1,w,.22),.07,on?c('#7c1a2c','#4c1020'):su('deep','#241833','#140d1d'),on?RD:c('#6a5488','#43335a'),1.8);F(k,-.07,f=>{for(const u of [.1,w/2,w-.1])f.dot(u,1.21,.03,'#241833',0)})}}
  const mix2=v=>v[0]`);
  return src};
