// Three new trays, sketch only (Matt, Dec 30 2026): the Maw, the Pedestal and a trap, the Deadfall.
// The text goes into a copy of the room's own code (two-way-room.js, the room as it was that day): NEW_MAT inside BL's MAT, NEW_BASE next to BASE, DEAD next to block().
// Maw: the pile stands in a mouth. At a deal the jaws shut on the bottom coin. No eyes: a tray isn't a friend.
// Pedestal: a stone coin is already lying there, as thick as a real one, so nine coins on it are as tall as a full pile.
// Deadfall: a plain tray with its sign on the back, like every trap. Empty it and the plate springs up, and a pile comes down next door.
const NEW_MAT=`
    maw:{plate:plate(['#9a63e6','#5a2f9c'],['#ae7cf2','#6a3bb0']),side(k){const u=hump(),x0=.13,x1=w-.13,y0=.17,y1=1.12,mouth=()=>g.roundRect(x0,y0,x1-x0,y1-y0,.2),bone=c('#fff3dc','#cdb6c4'),N=4,p=(x1-x0)/N,cy=.62;
      F(k,0,f=>{f.rect(0,0,w,h,c('#9a63e6','#5a2f9c'),0);f.path(()=>g.roundRect(x0-.07,y0-.07,x1-x0+.14,y1-y0+.14,.26),c('#c79bff','#7d4cc4'),1.4)});
      recess(k,mouth,.16,c('#8c1a4a','#5c0f38'),c('#ff7aa0','#c2406e'),[x0,x1,y0],()=>F(k,.16,f=>{f.rect(-.3,-.3,w+.6,h+.6,c('#5c0f38','#3a0826'),0);f.dot(m,.5,.3,c('#3a0826','#260418'),0)}));
      clip(k,mouth,()=>{
        // the coin it's eating, with a bite out of it once the jaws have shut
        F(k,.09,f=>{const q=.33,y=cy+.02;f.path(oct(m,y-.05,q),c('#8c1034','#5c0a26'),1.4);f.path(oct(m,y,q),c('#ff5a5f','#c4283c'),1.5);f.path(oct(m,y,q*.72),c('#e3263f','#a31a34'),1);
          if(u>.3)f.path(()=>{g.moveTo(m-.1,y+q);g.lineTo(m+.04,y+.12);g.lineTo(m-.07,y-.04);g.lineTo(m+.08,y-q)},0,3)});
        const jaw=(q,top,s)=>F(k,q,f=>{for(let j=0;j<N;j++){const a=x0+j*p,l=(j===0||j===N-1?.3:.36)+.1*u,b=top?y1+.02:y0-.02,e=top?b-l:b+l;f.path(()=>{g.moveTo(a+.008,b);g.lineTo(a+p-.008,b);g.quadraticCurveTo(a+p*.9,b+(e-b)*.55,a+p/2,e);g.quadraticCurveTo(a+p*.1,b+(e-b)*.55,a+.008,b);g.closePath()},bone,1.5)}});
        jaw(.02,true);jaw(.02,false)});
      F(k,0,f=>f.path(mouth,0,2))}},
    ped:{plate:plate(['#f1e4cf','#b9a2ae'],['#fff6e6','#cbb6bd']),side(k){const I=['#fff6e6','#c9b4bc'],D=['#d8c4b4','#97818f'];
      F(k,0,f=>{f.rect(0,0,w,h,c('#e6d6c2','#a892a0'),0)});
      // the shaft, with its grooves; a foot and a head that stick out
      F(k,0,f=>{for(const x of [.09,w-.17])f.path(()=>g.roundRect(x,.3,.08,h-.6,.04),c(...D),1)});
      raise(k,bx(0,0,w,.2),.07,c(...D),c(...I),1.6);raise(k,bx(0,h-.2,w,.2),.07,c(...D),c(...I),1.6);
      // the first coin is there, the places above it are still empty
      const cw=.5,ch=.18,yy=.25,X=q=>m+q*cw/2;F(k,0,f=>f.rect(m-.33,.2,.66,h-.4,c('#e2703a','#9c4322'),1.5));
      for(let j=3;j>=1;j--)F(k,0,f=>f.rect(X(-1),yy+j*(ch+.02),cw,ch,c('#a8452a','#6e2a20'),1.1));
      raise(k,bx(X(-1),yy-.05,cw,ch+.05),.08,c(...D),c(...I),1.8);F(k,-.08,f=>{f.rect(X(.42),yy-.05,cw*.29,ch+.05,c('#e6d6c2','#a892a0'),0);f.rect(X(-1),yy-.05,cw,ch+.05,0,1.8);for(const q of [-.42,.42])f.line(X(q),yy-.05,X(q),yy+ch,1)})}},
`;
const NEW_BASE=`
WORKMS.maw=760;
const PEDK=['#fff6e6','#e2d0bd','#a48d99','#ffffff'];
Object.assign(BASE,{
  maw(x,y,z){const u=hump(),bone=['#fff3dc','#e2cdd0','#b79db0'];slate(x,y,z,'#9a63e6',f=>{f.rect(-.52,-.52,1.04,1.04,'#c79bff',1.2);f.dot(0,0,.5,'#8c1a4a',1.5);f.dot(0,0,.455,'#3a0826',0)});
    // teeth all round the hole; they close on the pile
    marks(()=>nearest([...Array(12).keys()].map(j=>{const a=j*Math.PI/6;return [Math.cos(a),Math.sin(a)]})).forEach(([a,b])=>{const big=Math.abs(Math.abs(a)-Math.abs(b))<.1,o=big?.68:.55,i0=(big?.5:.44)-.05*u,s=big?.1:.085;bump(x,y,z,.045,[[a*o-b*s,b*o+a*s],[a*o+b*s,b*o-a*s],[a*i0,b*i0]],bone,1.2)}))},
  // the stone under the pile is one coin thick (PEDUP), a bit wider than a coin
  ped(x,y,z){slate(x,y,z,'#fff6e6',f=>{f.rect(-.49,-.49,.98,.98,'#e2703a',1.3)});marks(()=>FOUR().forEach(([a,b])=>stud(x+a*.45,y+b*.45,z,.06,.03,['#e6d6c2','#a892a0'])));
    gem(x,y,z,z+T,R*1.13,PEDK,false);cap(x,y,z+T,R*1.13,PEDK)}
});
`;
const DEAD=`
// set off: the plate you emptied has sprung up, red light under it. h.t = 'dead'
function deadBlock(x,y,z,h){slab(x,y,.46,.46,z,z+.09,IRON);const [X,Y]=P(x,y,z+.12);glow(X,Y,S1*.95,'255,60,40',.45);slab(x,y,.4,.4,z+.09,z+.3,['#ffb02e','#ff5a3c','#b3202f']);
  slab(x,y,.47,.47,z+.3,z+.42,floorOf());lying(x,y,z+.42,f=>{f.rect(-.33,-.33,.66,.66,'#2a1420',1.2);trapSign(f,'dead',0,0,.54,'#ffb02e',S1*.05)})}
`;
const DEADSIGN=[[[2,20,10,20],[2,12,10,12],[6,12,6,20],[14,4,22,4],[14,9,22,9],[14,14,22,14],[15,17,18,20.5,21,17]]];
const NEW_HOOKS=[
 ['  const MAT={\n','  const MAT={\n'+NEW_MAT],
 ['ebOf=e=>e?EB:0;',"ebOf=e=>e==='ped'?T:e?EB:0;"],
 ['function block(x,y,z,h){\n',DEAD+"function block(x,y,z,h){\n  if(h.t==='dead')return deadBlock(x,y,z,h);\n"],
 ['// the Forge at work: a tongue of fire',NEW_BASE+'// the Forge at work: a tongue of fire'],
 // one block by itself: e = its tray, h = its trap, c = its coins, u = how far along it is in what it does, a = turned
 ['  tint,turn,size,go,',`  tint,turn,size,go,
  look(e,h,c,u=null,a=0,q=3){const cv1=document.createElement('canvas');cv1.width=150*q;cv1.height=(172+c.length*8)*q;
    aside(cv1.getContext('2d'),()=>{g.scale(q,q);S1=74;BD=FULL;ox=75;oy=58+c.length*8;ang=Math.PI/4+a*Math.PI/2;aim();tm=.4;setRoom(VW.set,VW.paper,VW.base);BL.side(0,0,e,null,[0,1,2,3]);ac=u;if(u!==null)BL.side(0,0,e,null,[0,1,2,3]);
      if(!e)floorPlane(0,0,0,f=>A.tile(0,f,false));if(h?.c)tback=[2,3];hush=0;const z=A.stand(e,h,0,0,0,c.length);hush=0;ac=null;c.forEach((v,j)=>A.coin(v,0,0,z+j*T,1,j<c.length-1,j>0&&c[j-1]===v,c[j+1]===v))});
    setRoom(VW.set,VW.paper,VW.base);return cv1.toDataURL()},`]];
