// Other drawings of the Gate (Jan 1 2027), put into the game's own dev/room.js as it loads. window.GATEV = which one (1 = as it is). Not part of the game.
window.GATEPATCH=src=>{
  const put=(a,b)=>{if(src.split(a).length!==2)throw Error('room.js changed, not found once: '+a);src=src.replace(a,()=>b)};
  put("h.t==='mirror'||PAIR[h.t];","h.t==='mirror'||PAIR[h.t]||h.t==='gate'&&window.GATEV>1;");
  put("if(h.t==='gate')beat(","if(h.t==='gate')(window.GATEV>1?beat2:beat)(");
  put("function beat(x,y,z,m,u){",`// the block keeps its whole top; the red is a band round its edge
function beat2(x,y,z,m,u){const a=ES,b=ES-.085;floorPlane(x,y,z,f=>f.path(()=>{g.rect(-a,-a,a*2,a*2);g.moveTo(-b,-b);g.lineTo(-b,b);g.lineTo(b,b);g.lineTo(b,-b);g.closePath()},mix('#6a5488','#ff3b3b',u),1.5));if(u>.02){const [X,Y]=P(x,y,z);glow(X,Y,S1*.95,'255,50,50',.3*u)}}
function beat(x,y,z,m,u){`);
  put("  OB.shrink=OB.narrow;",`  OB.shrink=OB.narrow;
  {const now=OB.gate,RED=()=>c('#ff4a44','#d22a36');
   // bars with pale tips: at = where, lo = where the tips end, cross = the bars across
   const bars=(k,at,lo,cross,t=.03,q=.03)=>{const D=su('deep','#241833','#140d1d'),I=SUI?.bar||c('#4a3866','#33254a');for(const y of cross)raise(k,bx(-.1,y-t,w+.2,t*2),q*.6,D,I,1.4);
     for(const x of at){raise(k,bx(m+x-t,lo+.12,t*2,h),q,D,I,1.4);raise(k,pg([[m+x-t*2.1,lo+.14],[m+x,lo],[m+x+t*2.1,lo+.14]]),q,D,tip(),1.4)}};
   // one big thing for behind the gate, a kind each, in the block's own colours. It sits in the lower half, v up to about .75
   const fire=f=>{for(const [cl,z,l] of [['#ff5a1f',1,1.4],['#ffb02e',.74,0],['#fff0a8',.42,0]])f.path(()=>{g.moveTo(m-.5,0);for(const [x,y] of [[-.38,.5],[-.25,.3],[-.05,.8],[.09,.38],[.25,.62],[.32,.3],[.42,.44]])g.lineTo(m+x,.1+y*z);g.lineTo(m+.5,0);g.closePath()},cl,l)};
   const coin=(f,x,y,q,K)=>{f.path(oct(x,y-.05,q),K[2],1.4);f.path(oct(x,y,q),K[0],1.5);f.path(oct(x,y,q*.7),K[1],1)};
   const ONE={
     gold:['#c98a14','#ffe07a',f=>{gem4(m,.43,.25,.3,f);f.path(pg([[m-.1,.47],[m-.02,.47],[m-.02,.6]]),'#ffd0d4',0)}],
     forge:['#a02a10','#ff8a1f',fire],
     safe:['#24365e','#4a6ca6',f=>{const y=.43,L=(l,cl)=>{for(let j=0;j<3;j++){const a=j*Math.PI/3+.5;f.path(()=>{g.moveTo(m-.3*Math.cos(a),y-.3*Math.sin(a));g.lineTo(m+.3*Math.cos(a),y+.3*Math.sin(a))},0,l,cl)}};L(S1*.115,INK);L(S1*.075,'#59f0ff');for(let j=0;j<6;j++)f.dot(m+.3*Math.cos(j*Math.PI/3+.5),y+.3*Math.sin(j*Math.PI/3+.5),.065,'#59f0ff',1.3);f.dot(m,y,.12,'#f4ecff',1.5)}],
     under:['#0c3f42','#1f9a82',f=>f.path(pg([[m-.11,.12],[m-.11,.42],[m-.28,.42],[m,.74],[m+.28,.42],[m+.11,.42],[m+.11,.12]]),'#ffffff',1.7)],
     magnet:['#401027','#8a2a48',f=>{const U=()=>{g.arc(m,.42,.32,Math.PI,Math.PI*2);g.lineTo(m+.32,.78);g.lineTo(m+.12,.78);g.lineTo(m+.12,.42);g.arc(m,.42,.12,0,Math.PI,true);g.lineTo(m-.12,.78);g.lineTo(m-.32,.78);g.closePath()};f.path(U,'#ff5a5f',1.8);for(const a of [-.32,.12])f.rect(m+a,.6,.2,.18,'#ffffff',1.5)}],
     maw:['#3a0826','#8c1a4a',f=>{const K=mawK(X0,Y0,1)||['#5f9dff','#3f7fe0','#2a5cb8'];coin(f,m,.46,.25,K);for(let j=-2;j<=2;j++)f.path(pg([[m+j*.2-.1,.08],[m+j*.2+.1,.08],[m+j*.2,.38]]),'#fff3dc',1.4)}],
     ped:['#9c4322','#e2703a',f=>{for(let j=0;j<3;j++)f.rect(m-.26,.3+j*.15,.52,.13,j?'#a8452a':'#fff6e6',1.4);f.rect(m-.34,.1,.68,.18,'#fff6e6',1.5)}]};
   OB.gate=(k,M,h0,e)=>{const v=window.GATEV||1,on=h0.n;if(v===1)return now(k,M,h0,e);
     // A: the gate as it is, all the way down, with one big thing from the block behind it. B: the same, but half up
     if(v<4){const a=.45,A=arch(a,.1,.74),[b0,b1,fn]=ONE[e]||[];bare(k,M,e);
       recess(k,A,.1,su('deep','#241833','#160e20'),su('lip','#7b688f','#4a3b5c'),[m-a,m+a,.1],()=>F(k,.1,f=>{f.rect(-.2,-.2,w+.4,h+.4,b0||(on?'#d41f2c':su('mid','#4a3a5c','#30243f')),0);if(fn)f.dot(m,.45,.5,b1,0);else if(on){f.dot(m,.62,.42,'#ff4a3f',0);f.dot(m,.58,.24,'#ff8a5c',0)}}));
       clip(k,A,()=>{if(fn)F(k,.06,f=>fn(f));v===2?bars(k,[-.225,0,.225],.15,[.86],.022,.02):bars(k,[-.27,0,.27],.56,[.92],.04,.03)});
       F(k,0,f=>{f.path(A,0,5.4);f.path(A,0,3.2,on?'#ff3b3b':SUI?.lip[0]||'#8a6f9c')});return}
     // C: the gate is pulled up: a beam along the top with its teeth out, the picture is free
     if(v===4){M.side(k);clip(k,bx(0,0,w,1.2),()=>bars(k,[-.44,-.22,0,.22,.44],on?.72:.98,[],.04,.05));
       raise(k,bx(0,1.1,w,.22),.07,su('deep','#241833','#140d1d'),on?RED():su('mid','#5d4a78','#43335a'),1.8);F(k,-.07,f=>{for(const u of [.1,w/2,w-.1])f.dot(u,1.21,.03,'#241833',0)});return}}}`);
  return src};
