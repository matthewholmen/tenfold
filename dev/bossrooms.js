// The room is the boss (Dec 26 2026): while you fight a boss, its room takes over the one you're in. Looks only; the rules are in index.html,
// the drawing of the room itself in room.js. a = what room.js lends. Rooms are numbered from 7 (0–5 are the six rooms, 6 is the plain one);
// the page's MOOD says which boss has which. The coins never change, and a tray keeps its shape: that's what you read.
// A room is one row in ROOMS:
//   F: stone of floor and walls, [top, right, left] each · sky: the glow behind the room · veil, H (wall height), top (a level wall) · tick: marks of an empty spot
//   tc, fire, jade: what obstacles, stone trays, flames and the snake are made of · lock: a closed spot · line: the edge of the change as it creeps in
//   wear: the trim also goes on trays, obstacles and padlocks · bare: nothing hangs on the walls
//   skin(f,n,k): the wall itself · over: on top of what hangs there · eaves(f,n,k,HH): along the top · tile(i,f,e,v,F): one square of floor
//   drift(i,f): under a pile · trim: the near edges of trays and floor · under: the block below · back(): the pattern behind it all · air: what floats by
// Backgrounds are patterns, not scenes (Matt): a few large shapes, cut off by the edge, close to the page's colour, turning slowly. The gears in the Machine are the measure
window.makeBossRooms=a=>{
const {P,SIDES,half,poly,shape,plane,floorPlane,ln,pathOf,shut,rnd,glow,wg,cog,mix,bricks,pulse}=a,pi=Math.PI,cos=Math.cos,sin=Math.sin;
let g,s,ox,oy,W,H,tm,t,BG,d; // t = seconds, still with reduced motion
const sync=()=>{({g,s,ox,oy,W,H,tm,t,BG,d}=a.vars())};
// ---- pieces the rooms share
// bands along the near edges of a block: draw(f,w,l,v,k) hangs from 0 down; top = a rim on the upper side
const trimOf=(T,x,y,hx,hy,z,l,seed)=>{if(T.top){const b=.05;floorPlane(x,y,z,f=>f.path(()=>{g.rect(-hx,-hy,hx*2,hy*2);[[-1,-1],[-1,1],[1,1],[1,-1]].forEach(([u,v],j)=>{const X=u*(hx-b),Y=v*(hy-b);j?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath()},T.top,0))}
  SIDES.forEach((n,k)=>{if(n[0]*d[0]+n[1]*d[1]<=.001)return;const u=[-n[1],n[0]],hn=k%2?hy:hx,ht=k%2?hx:hy;plane([x+n[0]*hn-u[0]*ht,y+n[1]*hn-u[1]*ht,z],[u[0],u[1],0],[0,0,1],f=>T.draw(f,ht*2,l,j=>rnd(seed*13+k*31+j),k))})};
const spikes=c=>(f,w,l,v)=>f.path(()=>{const m=Math.max(5,Math.round(w*9)),q=w/m,e=.028+l*.2;g.moveTo(0,0);g.lineTo(w,0);for(let j=m;j>0;j--){const b=j*q,h=l*(v(j)>.55?.8+.9*v(j+50):.25);g.lineTo(b,-e);g.lineTo(b-q*.2,-e*1.2);g.lineTo(b-q*.5,-e-h);g.lineTo(b-q*.8,-e*1.2);g.lineTo(b-q,-e)}g.closePath()},c,.6);
const drips=(c,p=7)=>(f,w,l,v)=>f.path(()=>{const m=Math.max(4,Math.round(w*p)),q=w/m,e=.02+l*.15;g.moveTo(0,0);g.lineTo(w,0);for(let j=m;j>0;j--){const b=j*q,h=l*(v(j)>.5?.6+1.1*v(j+50):.15);g.lineTo(b,-e);g.bezierCurveTo(b-q*.3,-e,b-q*.12,-e-h,b-q*.5,-e-h);g.bezierCurveTo(b-q*.88,-e-h,b-q*.7,-e,b-q,-e)}g.closePath()},c,.7);
const blocks=(c1,c2,skew=0,p=8)=>(f,w,l)=>{const h=.03+l*.3,m=Math.max(4,Math.round(w*p)),q=w/m;f.rect(0,-h,w,h,c1,0);for(let j=0;j<m;j+=2)f.path(shut([[j*q,-h],[(j+1)*q,-h],[Math.min(w,(j+1)*q+skew*h),0],[Math.min(w,j*q+skew*h),0]]),c2,0);f.rect(0,-h,w,h,0,.8)};
const beads=(cs,p=6)=>(f,w,l)=>{const m=Math.max(3,Math.round(w*p)),h=.022+l*.12;f.rect(0,-h*2,w,h*2,'rgba(20,10,20,.55)',0);for(let j=0;j<m;j++)f.dot((j+.5)*w/m,-h,h*.95,cs[j%cs.length],.7)};
const scallops=(c,w1=1)=>(f,w,l)=>{const m=Math.max(3,Math.round(w*5)),q=w/m,h=.05+l*.5;for(let j=0;j<m;j++)ln(f,()=>{g.moveTo(j*q,0);g.quadraticCurveTo((j+.5)*q,-h*1.4,(j+1)*q,0)},w1*1.3,c);ln(f,pathOf([[0,0],[w,0]]),w1*1.8,c)};
// along the wall's broken top: fn(from, to, height, which)
const along=(n,HH,fn)=>HH.forEach((z,j)=>fn(j*n/6,(j+1)*n/6,z,j));
// the same drips and spikes, on a wall
const wallDrips=(f,n,k,HH,c,l,p=4)=>along(n,HH,(x0,x1,z,j)=>f.path(()=>{const q=(x1-x0)/p;g.moveTo(x0,z+.03);g.quadraticCurveTo(x0+(x1-x0)*.5,z+.1,x1,z+.03);for(let i=p;i>0;i--){const b=x0+i*q,v=rnd(k*40+j*7+i),h=v>.35?l*(.3+.9*rnd(k*17+j*5+i)):.03;g.lineTo(b,z-.05);g.bezierCurveTo(b-q*.3,z-.05,b-q*.15,z-.06-h,b-q*.5,z-.06-h);g.bezierCurveTo(b-q*.85,z-.06-h,b-q*.7,z-.05,b-q,z-.05)}g.closePath()},c,1.1));
const row=(n,m,fn)=>{for(let j=0;j<m;j++)fn((j+.5)*n/m,j,n/m)};
// under the floor: things hanging from its edge. q(u,z) = a place on that side
const hangers=(m,fn)=>(k,q,w,n,z)=>{for(let j=0;j<m;j++)fn(u=>q((j+.5)/m*n-w+u,z),(u,l)=>q((j+.5)/m*n-w+u,z-l),rnd(j*3+k*8),j)};
const cloth=(c1,c2,m,l)=>(k,q,w,n,z)=>{for(let j=0;j<m;j++){const u0=j/m*n-w,u1=(j+1)/m*n-w,A=q(u0,z),B=q(u1,z),C=q(u1,z-l),D1=q((u0+u1)/2,z-l*1.55),E=q(u0,z-l);shape(()=>{g.moveTo(...A);g.lineTo(...B);g.lineTo(...C);g.quadraticCurveTo(...D1,...E);g.closePath()},j%2?c1:c2,1.1)}};
// ---- backgrounds
const base=c=>{g.fillStyle=BG;g.fillRect(0,0,W,H);const G2=g.createRadialGradient(ox,oy-s*.7,s*.4,ox,oy-s*.4,Math.max(W,H)*.6);G2.addColorStop(0,c);G2.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G2;g.fillRect(0,0,W,H)};
// big shapes at the edges: [x of the width, y from the middle in tiles, size, turning speed]
const SPOTS=[[.07,-1.75,1.5,.08],[.96,-2.15,1.25,-.1],[.94,1.3,1.6,.06],[.03,1.65,1.15,-.1]];
const big=(fn,l=SPOTS)=>l.forEach(([x,y,q,v],i)=>{g.save();g.translate(W*x,oy+y*s);g.rotate(t*v+i);g.scale(q*s,q*s);fn(i);g.restore()});
const line=(p,w,c)=>{g.beginPath();p();g.strokeStyle=c;g.lineWidth=w;g.stroke()}, fill=(p,c)=>{g.beginPath();p();g.fillStyle=c;g.fill()};
const ring=(n,r,o=0)=>()=>{for(let k=0;k<n;k++){const w=o+k*2*pi/n;g[k?'lineTo':'moveTo'](r*cos(w),r*sin(w))}g.closePath()};
// what floats through the air: n of them, colours c, up or down, shape
const drift=o=>()=>{for(let k=0;k<o.n;k++){const v=(o.v||.05)*(1+rnd(k)),u0=(tm*v+rnd(k+20))%1,u=o.up?1-u0:u0,X=((rnd(k+40)+.05*sin(tm*.8+k)+1)%1)*W,Y=u*H,q=(o.q||1.4)*(.7+rnd(k+5));g.globalAlpha=(o.al||.8)*sin(u*pi);g.fillStyle=o.c[k%o.c.length];g.save();g.translate(X,Y);if(o.kind==='flake'){g.rotate(tm*2+k);g.scale(1,cos(tm*3+k));g.fillRect(-q,-q*.6,q*2,q*1.2)}else if(o.kind==='puff'){g.beginPath();g.arc(0,0,q*(1+2*u0),0,7);g.fill()}else{g.beginPath();g.arc(0,0,q,0,7);g.fill()}g.restore()}g.globalAlpha=1};
const tint=(f,n,c)=>f.rect(0,0,n,2.4,c,0);
const crack=(f,l,w=1.4,c='rgba(20,10,20,.4)')=>ln(f,pathOf(l),w,c);
const hexAt=(f,x,y,r,c,w=1,col)=>f.path(ring6(x,y,r),c,w,col), ring6=(x,y,r)=>()=>{for(let k=0;k<6;k++)g[k?'lineTo':'moveTo'](x+r*cos(k*pi/3),y+r*sin(k*pi/3));g.closePath()};
// a fern of frost growing from (x,y)
const fern=(f,x,y,w,l,c='rgba(240,252,255,.75)')=>ln(f,()=>{const X=cos(w),Y=sin(w);g.moveTo(x,y);g.lineTo(x+X*l,y+Y*l);for(let k=1;k<5;k++){const u=k*l*.2,b=(1-k*.18)*l*.36;for(const e of [-1,1]){g.moveTo(x+X*u,y+Y*u);g.lineTo(x+X*u+cos(w+e*.95)*b,y+Y*u+sin(w+e*.95)*b)}}},1.3,c);
const mushroom=(f,x,y,q,c)=>{f.path(()=>{g.moveTo(x-q*.25,y);g.lineTo(x-q*.16,y+q*.8);g.lineTo(x+q*.16,y+q*.8);g.lineTo(x+q*.25,y);g.closePath()},'#e4d8b8',1);f.path(()=>{g.moveTo(x-q*.7,y+q*.7);g.bezierCurveTo(x-q*.7,y+q*1.7,x+q*.7,y+q*1.7,x+q*.7,y+q*.7);g.closePath()},c,1.1);f.dot(x-q*.2,y+q*1.1,q*.12,'#f5ecd0',0);f.dot(x+q*.25,y+q*.95,q*.09,'#f5ecd0',0)};
const web=(f,x,y,w0,w1,R,c,n=5,m=5)=>{const at=(j,q)=>[x+q*cos(w0+(w1-w0)*j/n),y+q*sin(w0+(w1-w0)*j/n)];ln(f,()=>{for(let j=0;j<=n;j++){g.moveTo(x,y);g.lineTo(...at(j,R))}for(let k=1;k<=m;k++)for(let j=0;j<n;j++){const q=R*k/m*.95;g.moveTo(...at(j,q));g.quadraticCurveTo(...at(j+.5,q*.84),...at(j+1,q))}},1.2,c)};

const ROOMS={
// ==== 7 the Frost
7:{wear:1,F:[['#b4d6ea','#76a5c4','#3a6488'],['#92cbec','#558fb8','#27557f']],veil:'rgba(10,40,80,.12)',H:.98,tick:'#ffffff',line:'255,255,255',lock:['#5f86a6','#3d6080','#23405c','#d4efff'],
  fire:['#1f5fc4','#54bdf5','#e6fbff','90,180,255'],jade:['#a8ecd0','#62bba0','#2f7a78','#eafff8'],tc:{dark:['#44668a','#294463','#14253c'],steel:['#d5e6f5','#a5c0da','#6b89a8'],red:['#ff9a9a','#d6475c','#8a2742'],stone:['#dbe8f2','#aac1d3','#6f8a9e'],
  yellow:['#fff1b8','#f0c456','#a67a35'],orange:['#58789a','#365474','#1d3350'],white:['#ffffff','#d8e8f5','#93adc6'],beige:['#d9e6ef','#a9bfd0','#6e889c'],rock:['#c3d6e6','#8aa7bf','#537089'],glass:['#eafcff','#a8e6f5','#5cb0d0']},
  skin:(f,n,k)=>bricks(f,n,k,'#9cc3da','#3a5f7e'),
  over(f,n,k){tint(f,n,'rgba(120,205,245,.34)');for(const [u,w] of [[n*.12,.12],[n*.2,.05],[n*.66,.16],[n*.76,.06]])f.path(shut([[u,0],[u+w,0],[u+w+.75,2.4],[u+.75,2.4]]),'rgba(255,255,255,.13)',0);
    for(const [x,z,w,l] of [[0,.1,.95,.75],[n,.1,2.2,.75],[0,1.05,.35,.5],[n,1.15,2.8,.5],[n*.5,.06,1.6,.34]])fern(f,x,z,w,l,'rgba(245,253,255,.7)');
    f.path(()=>{g.moveTo(0,0);for(let j=0;j<=18;j++){const u=j/18,c=Math.abs(u-.5)*2;g.lineTo(u*n,.07+.24*c**4+.05*rnd(j+k*9))}g.lineTo(n,0);g.closePath()},'#eaf6ff',1.1)},
  eaves(f,n,k,HH){along(n,HH,(a1,b1,z,j)=>{const w=b1-a1,m=4,q=w/m;f.path(()=>{g.moveTo(a1,z+.03);g.quadraticCurveTo(a1+w*.25,z+.1,a1+w*.5,z+.07);g.quadraticCurveTo(a1+w*.8,z+.11,b1,z+.03);for(let i=m;i>0;i--){const b=a1+i*q,v=rnd(k*40+j*7+i),h=v>.35?.1+.34*rnd(k*17+j*5+i):.04;g.lineTo(b,z-.05);g.lineTo(b-q*.5,z-.06-h);g.lineTo(b-q*.9,z-.06)}g.closePath()},'#f4fbff',1.1)})},
  tile(i,f,e,v){fern(f,(i%2?1:-1)*e,-e,i%2?2.2:.9,.42);if(v>.35)fern(f,(i%3?-1:1)*e,e,i%3?-.75:-2.4,.34);crack(f,[[-e,.35-.5*v],[-.38,.3-.4*v],[-.3,.42],[-.05,e]],1.4,'rgba(35,75,110,.5)')},
  drift(i,f){f.path(()=>{for(let k=0;k<18;k++){const w=k*pi/9,q=.5+.045*rnd(i*7+k);g.lineTo(q*cos(w),q*sin(w))}g.closePath()},'#eef8ff',0);f.dot(0,0,.435,'#5f8199',0)},
  trim:{top:'#f4fbff',draw:spikes('#f4fbff')},col:['#1f4a6b','#8cc3dd'],under:hangers(11,(p,q,v,j)=>poly([p(-.07),p(.07),q(0,.18+.5*v)],j%2?'#d9f3ff':'#a9dbf0',1)),
  back(){base('#2f7a9e');g.save();g.globalCompositeOperation='lighter';for(let k=0;k<2;k++){const n=60,c=['70,255,190','130,120,255'][k];for(let j=0;j<n;j++){const u=j/n,y=oy-s*(2.5-.35*k)+sin(u*7+t*.35+k*2)*s*.3,h=s*(1.2+.45*sin(u*11+t*.5+k)),G3=g.createLinearGradient(0,y-h,0,y);G3.addColorStop(0,`rgba(${c},0)`);G3.addColorStop(.8,`rgba(${c},.26)`);G3.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G3;const x0=Math.round(u*W);g.fillRect(x0,y-h,Math.round((j+1)/n*W)-x0,h)}}g.restore();
    big(()=>{const c='rgba(150,215,245,.17)';for(let k=0;k<6;k++){g.save();g.rotate(k*pi/3);line(()=>{g.moveTo(0,0);g.lineTo(1,0);for(const [x,l] of [[.42,.24],[.68,.3]])for(const e of [-1,1]){g.moveTo(x,0);g.lineTo(x+l*.6,e*l)}},.085,c);g.restore()}line(ring(6,.24,pi/6),.07,c)})},
  air:drift({n:22,c:['#fff'],q:1.5,al:.85})},
// ==== 8 the Miser: a vault
8:{F:[['#b08a4e','#86632f','#533a1c'],['#c89a45','#8f6527','#573813']],veil:'rgba(60,24,0,.08)',top:1.9,tick:'#ffe9a0',line:'255,214,110',lock:['#5d4420','#432f14','#2a1c0a','#e9b94e'],tc:{dark:['#54381f','#3a2412','#221308'],rock:['#c0a77e','#94794f','#614b2c']},
  skin(f,n,k){for(let r1=0;r1<8;r1++)for(let j=-1;j<n/.55;j++){const x=Math.max(0,j*.55+(r1%2)*.27),x1=Math.min(n,(j+1)*.55+(r1%2)*.27),z=r1*.25,v=rnd(r1*9+j*4+k*5);if(x1<=x)continue;f.rect(x,z,x1-x,.25,['#d9a53d','#c48f2f','#e8b850','#b37f28'][v*4|0],.8);f.rect(x+.03,z+.18,x1-x-.06,.035,'rgba(255,236,170,.35)',0)}},
  over(f,n){tint(f,n,'rgba(120,70,10,.05)');for(const x of [.12,n-.12]){f.rect(x-.09,0,.18,2,'#6b4c22',1.4);for(let z=.15;z<1.9;z+=.29)f.dot(x,z,.035,'#f0c860',.9)}f.rect(0,0,n,.16,'#6b4c22',1.3)},
  eaves(f,n,k,HH){const z=HH[0];row(n,15,(x,j,w)=>{const h=1+(rnd(j+k*9)*3|0);for(let i=0;i<h;i++)f.path(()=>g.ellipse(x+(rnd(j*3+i)-.5)*.04,z+.03+i*.05,w*.56,.045,0,0,7),i===h-1?'#ffd95e':'#e0a52f',.9)})},
  tile(i,f,e){ln(f,()=>g.rect(-e+.05,-e+.05,e*2-.1,e*2-.1),1.3,'rgba(255,226,140,.45)');for(const x of [-1,1])for(const y of [-1,1])f.dot(x*(e-.13),y*(e-.13),.05,'#e0a93a',.8)},
  trim:{draw:beads(['#ffd257'],7)},col:['#3f2a12','#8d6a34'],under:hangers(7,(p,q,v,j)=>{const l=.25+.45*v;for(let i=0;i<4;i++){const [X,Y]=q(0,l*i/4+.06);shape(()=>g.ellipse(X,Y,s*(i%2?.022:.04),s*.045,0,0,7),0,2,'#d9a53d')}const [X,Y]=q(0,l+.12);shape(()=>g.ellipse(X,Y,s*.09,s*.09,0,0,7),'#f5c04a',1.2);shape(()=>g.rect(X-s*.025,Y-s*.025,s*.05,s*.05),'#5b3c14',0)}),
  back(){base('#7a4f18');const q=s*.42;for(let y=-1,r1=0;y*q*.62<H+q;y++,r1++)for(let x=0;x*q*2<W+q*2;x++)line(()=>g.arc(x*q*2+(r1%2)*q,y*q*.62,q,0,pi),1.6,'rgba(255,205,110,.10)');
    big(()=>{fill(()=>g.arc(0,0,1,0,7),'#4a3112');for(let k=0;k<40;k++){g.save();g.rotate(k*pi/20);line(()=>{g.moveTo(.9,0);g.lineTo(1,0)},.035,'rgba(255,205,110,.22)');g.restore()}line(()=>g.arc(0,0,.82,0,7),.04,'rgba(255,205,110,.2)');line(ring(8,.55,pi/8),.07,'rgba(255,205,110,.2)')})},
  air:drift({n:12,c:['#ffe08a','#fff6cf'],q:1.4,up:1,v:.03})},
// ==== 9 the Beekeeper: inside the hive
9:{F:[['#cf9a4c','#a26f2b','#6b4316'],['#dfa544','#a5701f','#6a420f']],veil:'rgba(60,24,0,.2)',H:.98,tick:'#fff0b0',line:'255,196,70',lock:['#6d471c','#4e3012','#321d0a','#ffcf6a'],tc:{dark:['#5e3a1e','#422510','#271407'],rock:['#c7a877','#9b7a4a','#664b28']},
  skin(f,n,k){tint(f,n,'#8a5716');for(let i=0;i<n/.3+1;i++)for(let j=0;j<7;j++){const x=i*.3,y=j*.346+(i%2)*.173,v=rnd(i*5+j*13+k*3);hexAt(f,x,y,.185,v>.8?'#ffc63e':v>.55?'#e29a28':v>.2?'#b9771d':'#6b400d',1.1);if(v>.8)hexAt(f,x-.02,y+.03,.1,'#ffe07a',0)}},
  over(f,n){tint(f,n,'rgba(255,170,40,.12)');wg(n*.3,.8,1,'255,180,60',.25)},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#ffb92e',.42),
  tile(i,f,e){for(const [x,y] of [[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]])hexAt(f,x,y,.15,(i+(x>0))%2?'rgba(255,205,90,.5)':'rgba(90,50,10,.28)',.7)},
  trim:{top:'#f2b640',draw:drips('#ffbe38')},col:['#4a2c0c','#9a6a22'],under:hangers(8,(p,q,v,j)=>{const l=.2+.55*v,A=p(-.09),B=p(.09),C=q(0,l),w=s*.055;shape(()=>{g.moveTo(...A);g.lineTo(...B);g.bezierCurveTo(B[0]-w,B[1]+w,C[0]+w,C[1]-w*3,C[0]+w,C[1]);g.arc(C[0],C[1],w,0,pi);g.bezierCurveTo(C[0]-w,C[1]-w*3,A[0]+w,A[1]+w,...A);g.closePath()},j%2?'#ffbe38':'#e8961f',1)}),
  back(){base('#84500f');const q=s*.82;for(let i=-1;i*q*1.5<W+q;i++)for(let j=-1;j*q*1.732<H+q;j++){const x=i*q*1.5,y=j*q*1.732+(i&1)*q*.866,v=rnd(i*7+j*3+50);g.save();g.translate(x,y);fill(ring(6,q*.92),`rgba(255,185,60,${(.04+.13*v*(.5+.5*sin(t*.5+v*20))).toFixed(3)})`);line(ring(6,q*.92),2,'rgba(255,205,110,.13)');g.restore()}},
  air:drift({n:14,c:['#ffe08a','#ffc24d'],q:1.6,up:1,v:.03})},
// ==== 10 the Mason: a wall that isn't finished
10:{F:[['#b9aba0','#8d7e76','#574a47'],['#c9775a','#9a4f3b','#612d25']],veil:'rgba(40,12,14,.2)',H:.98,tick:'#ffe0b0',line:'240,150,110',lock:['#6b4038','#4d2b26','#301916','#e8a183'],tc:{dark:['#5a3631','#40231f','#271311'],rock:['#c4b6aa','#978880','#625450']},
  skin(f,n,k){tint(f,n,'#d6c7b6');for(let r1=0;r1<8;r1++)for(let j=-1;j<n/.5;j++){const o=(r1%2)*.25,x=Math.max(0,j*.5+o+.02),x1=Math.min(n,(j+1)*.5+o-.02),v=rnd(r1*11+j*5+k*3);if(x1<=x+.03)continue;f.rect(x,r1*.27+.02,x1-x,.23,v<.08?'#4a211b':['#c26a4c','#b55c42','#cf7a59','#a9523b'][v*4|0],.8)}},
  over(f,n){for(const x of [.24,n-.24])f.rect(x-.03,0,.06,2.1,'#d9a550',1.2);for(const z of [.62,1.34]){f.rect(.02,z,n-.04,.07,'#b98138',1.2);for(const x of [.24,n-.24])f.path(shut([[x-.07,z-.05],[x+.07,z+.12]]),0,2.4)}ln(f,pathOf([[.24,.62],[.95,1.34]]),2.4,'rgba(217,165,80,.75)')},
  eaves:(f,n,k,HH)=>along(n,HH,(x0,x1,z,j)=>{const w=(x1-x0)/2;for(let i=0;i<2;i++)if(rnd(j*4+i+k*7)>.35){f.rect(x0+i*w+.02,z+.02,w-.04,.15,i?'#c9704f':'#b55c42',1);f.rect(x0+i*w,z,w,.035,'#e2d5c6',0)}}),
  tile(i,f,e,v){for(let j=-1;j<2;j++)crack(f,[[-e,j*.38],[e,j*.38]],1.3,'rgba(70,45,42,.35)');for(let j=-1;j<3;j++)for(const x of [-.28,.28])crack(f,[[x+(j%2?.28:0),j*.38-.38],[x+(j%2?.28:0),j*.38]],1.3,'rgba(70,45,42,.35)')},
  trim:{top:'#d8cbbd',draw:drips('#e2d5c6',6)},col:['#4b2620','#9c5a46'],under(k,q,w,n,z){for(let r1=0;r1<4;r1++)for(let j=0;j<7;j++){const u0=j/7*n-w+(r1%2)*n/14,u1=u0+n/7,h=.14;if(u1>w+.01||rnd(j*5+r1*3+k)<r1*.24)continue;poly([q(u0,z-r1*h),q(u1,z-r1*h),q(u1,z-(r1+1)*h),q(u0,z-(r1+1)*h)],['#b55c42','#a04b37','#c26a4c'][(j+r1)%3],1)}},
  back(){base('#6f3226');const w=s*1.7,h=s*.78;for(let y=0,r1=0;y<H;y+=h,r1++){const o=((t*.03*(r1%2?1:-1)+(r1%2)*.5)%1+1)%1*w;for(let x=-2;x*w<W+w;x++)fill(()=>g.rect(x*w+o+s*.05,y+s*.05,w-s*.1,h-s*.1),`rgba(255,165,125,${(.06+.1*rnd(x*3+r1*7+40)).toFixed(3)})`)}},
  air:drift({n:10,c:['#e8cdb4'],q:1.2,al:.5})},
// ==== 11 the Vise: an iron press
11:{F:[['#8d98a8','#626d7e','#3a4351'],['#77849a','#4c586c','#2b3442']],veil:'rgba(10,12,24,.2)',top:1.9,tick:'#ffc94a',line:'255,190,70',lock:['#3d4756','#2a323f','#191f29','#ffb83d'],tc:{dark:['#3f4754','#292f3a','#161a22'],rock:['#a9b4c2','#7c8898','#4f5968']},
  skin(f,n,k){const w=n/5;for(let i=0;i<5;i++)for(let j=0;j<2;j++){const z=j*.95;f.rect(i*w,z,w,.95,(i+j+k)%2?'#5f6c82':'#546176',1.3);for(const x of [.07,w-.07])for(const y of [.08,.87])f.dot(i*w+x,z+y,.028,'#a3afc2',.7)}},
  over(f,n){f.rect(0,0,n,.24,'#ffbd3a',1.4);for(let x=-.2;x<n;x+=.32)f.path(shut([[Math.max(0,x),0],[Math.min(n,x+.16),0],[Math.min(n,x+.36),.24],[Math.max(0,Math.min(n,x+.2)),.24]]),'#20242e',0)},
  eaves(f,n,k,HH){const z=HH[0],o=.05*pulse(1.1);row(n,6,(x,j,w)=>{f.rect(x-w*.36,z-.42-o,w*.72,.34+o,j%2?'#76849a':'#8c9ab0',1.3);f.rect(x-w*.36,z-.42-o,w*.72,.07,'#c3cedd',.8)});f.rect(0,z-.12,n,.2,'#9aa7ba',1.4);row(n,12,x=>f.dot(x,z-.02,.028,'#dbe4f0',.7))},
  tile(i,f,e){for(let x=-3;x<4;x++)for(let y=-3;y<4;y++)if((x+y)%2===0){const X=x*.17,Y=y*.17,u=(x+30)%4<2?1:-1;crack(f,[[X-.04,Y-.04*u],[X+.04,Y+.04*u]],1.8,'rgba(220,230,245,.30)')}},
  trim:{draw:blocks('#ffbd3a','#20242e',1,7)},col:['#252c38','#5c687a'],under(k,q,w,n,z){for(let i=0;i<6;i++){const m=.5-i*.055,z0=z-.02-i*.13;poly([q(-w*m*1.1,z0),q(w*m*1.1,z0+.05),q(w*m*1.1,z0-.05),q(-w*m*1.1,z0-.1)],i%2?'#76849a':'#a5b1c3',1.1)}},
  back(){base('#3f4a62');const o=s*.16*sin(t*.5),p=s*.85;for(const [dx,c] of [[.55,'rgba(150,175,215,.11)'],[0,'rgba(150,175,215,.17)']])for(const e of [-1,1]){const x0=e<0?-s*.1:W+s*.1,x=x0-e*(s*(.95+dx)+o);fill(()=>{g.moveTo(x0,-p);for(let y=-1;y*p<H+p;y++){g.lineTo(x,y*p+dx*p);g.lineTo(x-e*s*.55,(y+.5)*p+dx*p);}g.lineTo(x,H+p);g.lineTo(x0,H+p);g.closePath()},c)}},
  air:drift({n:9,c:['#ffd27a','#ff9a4a'],q:1.1,v:.08})},
// ==== 12 the Trickster: a stage
12:{bare:1,F:[['#8a5f7a','#643f5b','#3b2238'],['#a3264f','#74163a','#430a23']],veil:'rgba(30,4,30,.16)',top:1.92,tick:'#ffe08a',line:'255,120,190',lock:['#4d2145','#371631','#200b1d','#ffcf5a'],tc:{dark:['#4c2345','#331530','#1c0a1b'],rock:['#b9a0b4','#8b7088','#57415a']},
  skin(f,n,k){const m=13,w=n/m;for(let j=0;j<m;j++){const o=.03*sin(t*.6+j);f.rect(j*w,0,w,2.1,['#a3264f','#8d1c43','#b83460'][j%3],0);f.path(()=>{g.moveTo(j*w+w*.62,0);g.quadraticCurveTo(j*w+w*.62+o,1,j*w+w*.62,2.1);g.lineTo((j+1)*w,2.1);g.lineTo((j+1)*w,0);g.closePath()},'rgba(40,0,24,.35)',0);ln(f,pathOf([[j*w+w*.24,0],[j*w+w*.24,2.1]]),1.6,'rgba(255,150,180,.25)')}},
  over(f,n){f.rect(0,0,n,.07,'#ffc94a',1.1);wg(n/2,1.1,1.1,'255,220,160',.22)},
  eaves(f,n,k,HH){const z=HH[0];row(n,5,(x,j,w)=>{f.path(()=>{g.moveTo(x-w/2,z+.04);g.lineTo(x+w/2,z+.04);g.lineTo(x+w/2,z-.1);g.quadraticCurveTo(x,z-.62,x-w/2,z-.1);g.closePath()},j%2?'#8d1c43':'#b0305a',1.4);ln(f,()=>{g.moveTo(x+w/2,z-.1);g.quadraticCurveTo(x,z-.62,x-w/2,z-.1)},3.2,'#ffc94a')});for(let j=0;j<=5;j++)f.dot(j*n/5,z-.08,.05,'#ffe08a',1)},
  tile(i,f,e,v){for(let j=1;j<4;j++)crack(f,[[-e+j*e/2,-e],[-e+j*e/2,e]],1.3,'rgba(35,12,35,.45)');crack(f,[[-e+(v*3|0)*e/2,v-.4],[-e+(v*3|0)*e/2+e/2,v-.4]],1.3,'rgba(35,12,35,.45)')},
  trim:{draw(f,w,l){const h=.035+l*.6;f.rect(0,-.028,w,.028,'#ffc94a',.7);for(let x=.03;x<w;x+=.055)ln(f,pathOf([[x,-.028],[x,-.028-h]]),1.5,'#e8a52e')}},col:['#2e1030','#6a3560'],under:cloth('#8d1c43','#a3264f',7,.3),
  back(){base('#6a1f5e');const q=s*.95;for(let i=-1;i*q<W+q;i++)for(let j=-1;j*q*.8<H+q;j++){const X=i*q+(j&1)*q/2,Y=j*q*.8;if((i+j)&1)continue;fill(()=>{g.moveTo(X,Y-q*.8);g.lineTo(X+q/2,Y);g.lineTo(X,Y+q*.8);g.lineTo(X-q/2,Y);g.closePath()},'rgba(255,130,200,.07)')}
    g.save();g.globalCompositeOperation='lighter';for(const e of [-1,1]){const X=ox+e*W*.48,Y=-s*.2,w=(e>0?pi*.72:pi*.28)+.22*sin(t*.4+e),G2=g.createRadialGradient(X,Y,0,X,Y,H);G2.addColorStop(0,'rgba(255,225,170,.36)');G2.addColorStop(1,'rgba(255,190,220,0)');fill(()=>{g.moveTo(X,Y);g.lineTo(X+H*1.2*cos(w-.13),Y+H*1.2*sin(w-.13));g.lineTo(X+H*1.2*cos(w+.13),Y+H*1.2*sin(w+.13));g.closePath()},G2)}g.restore()},
  air:drift({n:12,c:['#ffe6b0','#ffb0dc'],q:1.2,up:1,v:.03,al:.6})},
// ==== 13 the Conductor: a station, and the map of its lines behind it
13:{bare:1,F:[['#a7a294','#7b7669','#4a463f'],['#d9d2be','#a49d8a','#625d52']],veil:'rgba(14,26,34,.28)',top:1.9,tick:'#ffd15c',line:'255,214,120',lock:['#3e4a4a','#2b3535','#192020','#f0c65a'],tc:{dark:['#3b4646','#262f30','#141a1b'],rock:['#b4b5ab','#888a80','#575950']},
  skin(f,n,k){for(let r1=0;r1<9;r1++)for(let j=-1;j<n/.36;j++){const x=Math.max(0,j*.36+(r1%2)*.18),x1=Math.min(n,(j+1)*.36+(r1%2)*.18),v=rnd(r1*7+j*3+k);if(x1<=x)continue;f.rect(x,r1*.22,x1-x,.22,v>.85?'#c5bda6':v<.1?'#eee8d6':'#dcd5c1',.6)}},
  over(f,n){f.rect(0,.44,n,.2,'#c23a3a',1.2);f.rect(0,.5,n,.08,'#fff3d8',0);const u=(t*.25)%1;for(let j=0;j<4;j++){const x=((j+u)/4)*n;f.dot(x,.54,.035,'#c23a3a',0)}},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.09,n,.13,'#38484a',1.3);row(n,4,(x,j)=>{f.rect(x-.015,z-.24,.03,.16,'#38484a',.8);const on=(Math.floor(t*.8)+j+k)%3===0;f.dot(x,z-.28,.065,on?'#ffcf5a':'#7d3a34',1.1);if(on)wg(x,z-.28,.45,'255,200,90',.55)})},
  tile(i,f,e){for(const y of [-e+.09,e-.09])for(let x=-.45;x<.5;x+=.18)f.dot(x,y,.028,'rgba(255,205,90,.55)',0)},
  trim:{draw:blocks('#ffd15c','#38484a',0,5)},col:['#232c2e','#5b6564'],under(k,q,w,n,z){for(let j=0;j<6;j++){const u0=j/6*n-w,u1=(j+1)/6*n-w,A=q(u0,z),B=q(u1,z),C=q(u1,z-.55),D1=q(u0,z-.55);for(const [p1,p2] of [[A,C],[B,D1],[A,D1],[D1,C]])for(const [lw,c] of [[4.5,'#1c0d24'],[2.2,'#a97c50']]){g.beginPath();g.moveTo(...p1);g.lineTo(...p2);g.strokeStyle=c;g.lineWidth=lw;g.stroke()}}},
  back(){base('#2f4a50');const L=[['226,84,74',[[-.1,.12],[.3,.12],[.62,.46],[.62,1.1]]],['255,200,80',[[-.1,.72],[.2,.72],[.5,.3],[1.1,.3]]],['90,170,220',[[.14,-.1],[.14,.4],[.44,.86],[1.1,.86]]],['120,200,140',[[.88,-.1],[.88,.5],[.6,1.1]]]];g.lineJoin='round';
    L.forEach(([c,p],k)=>{const Q=p.map(([x,y])=>[x*W,y*H]);line(()=>Q.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v)),s*.17,`rgba(${c},.24)`);let T1=0;const len=Q.slice(1).map((v,i)=>{const l=Math.hypot(v[0]-Q[i][0],v[1]-Q[i][1]);T1+=l;return l});
      for(let m=0;m<6;m++){let u=((m+.5)/6*T1),i=0;while(u>len[i]&&i<len.length-1)u-=len[i++];const x=Q[i][0]+(Q[i+1][0]-Q[i][0])*u/len[i],y=Q[i][1]+(Q[i+1][1]-Q[i][1])*u/len[i];fill(()=>g.arc(x,y,s*.11,0,7),BG);line(()=>g.arc(x,y,s*.11,0,7),s*.045,`rgba(${c},.45)`)}
      let u=((t*.05+k*.3)%1)*T1,i=0;while(u>len[i]&&i<len.length-1)u-=len[i++];fill(()=>g.arc(Q[i][0]+(Q[i+1][0]-Q[i][0])*u/len[i],Q[i][1]+(Q[i+1][1]-Q[i][1])*u/len[i],s*.075,0,7),`rgba(${c},.95)`)})},
  air:drift({n:6,c:['rgba(240,240,250,.5)'],q:4,kind:'puff',up:1,al:.4})},
// ==== 14 the Tollkeeper: a border
14:{F:[['#9a93a5','#6f6880','#423c52'],['#7d768c','#544d66','#302a40']],veil:'rgba(20,8,30,.2)',H:.98,tick:'#ffd9c0',line:'255,120,100',lock:['#4b3a52','#35283c','#1e1624','#ff9a86'],tc:{dark:['#4a3448','#321f33','#1b101d'],rock:['#b3acbc','#878092','#565063']},
  skin:(f,n,k)=>bricks(f,n,k,'#8b849b','#423b55'),
  over(f,n,k){f.rect(0,.34,n,.24,'#fff4e6',1.4);for(let x=-.3;x<n;x+=.44)f.path(shut([[Math.max(0,x),.34],[Math.max(0,Math.min(n,x+.22)),.34],[Math.min(n,x+.4),.58],[Math.max(0,Math.min(n,x+.18)),.58]]),'#d63a3a',0);f.rect(0,.34,n,.24,0,1.4);for(const x of [.3,n-.3])f.rect(x-.05,0,.1,.72,'#4a4460',1.3)},
  eaves(f,n,k,HH){const w=n/6;for(const j of [0,2,3,5]){const x=(j+.5)*w,z=HH[j],on=Math.sin(t*2.6+(j%2)*pi+k)>0;f.rect(x-.07,z,.14,.06,'#4a4460',1);f.path(()=>{g.moveTo(x-.075,z+.06);g.lineTo(x-.075,z+.12);g.arc(x,z+.12,.075,pi,0,true);g.lineTo(x+.075,z+.06);g.closePath()},on?'#ff5a4a':'#7d2430',1.1);if(on)wg(x,z+.13,.5,'255,70,50',.6)}},
  tile(i,f,e){crack(f,[[-e+.06,-e+.06],[e-.06,-e+.06],[e-.06,e-.06],[-e+.06,e-.06],[-e+.06,-e+.06]],1,'rgba(30,18,44,.35)');for(const x of [-.3,0,.3])f.rect(x-.08,-e+.05,.16,.05,'rgba(255,244,230,.6)',0)},
  trim:{draw:blocks('#fff4e6','#d63a3a',1,6)},col:['#2b2239','#65597a'],under:hangers(9,(p,q,v,j)=>{const l=.55,A=p(-.03),B=p(.03),C=q(.03,l),D1=q(-.03,l),E=q(0,l+.14);poly([A,B,C,E,D1],'#8d86a0',1.1);if(j%1===0){const [X,Y]=q(-.19,.26),[X1,Y1]=q(.19,.26);line(()=>{g.moveTo(X,Y);g.lineTo(X1,Y1)},3,'#6a6280')}}),
  back(){base('#54305a');const w=s*.85,o=(t*.06%1)*w*2;g.save();g.translate(W/2,H/2);g.rotate(-.72);const R1=Math.hypot(W,H)*.6;for(let x=-R1-w*2,k=0;x<R1+w*2;x+=w,k++)fill(()=>g.rect(x+o,-R1,w,R1*2),k%2?'rgba(235,75,85,.2)':'rgba(255,235,220,.07)');g.restore()},
  air:drift({n:8,c:['#ffc9b8'],q:1.1,al:.5})},
// ==== 15 the Twins: a hall of mirrors
15:{bare:1,F:[['#aaa3cf','#7b74a6','#474071'],['#9b93c9','#665e9a','#393264']],veil:'rgba(16,10,50,.14)',top:1.92,tick:'#fff0b8',line:'200,240,255',lock:['#4a4478','#342f58','#1f1b38','#ffd76a'],tc:{dark:['#443b6a','#2e274b','#19142c'],rock:['#bcb7d6','#8c86ab','#58527a']},
  skin(f,n,k){tint(f,n,'#4b437e');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,'#8fb9d8',0);f.path(shut([[x-w*.42,.1],[x+w*.1,.1],[x+w*.42,1.2],[x+w*.42,1.76],[x-w*.05,1.76],[x-w*.42,.6]]),'#b9dcef',0);f.path(shut([[x-w*.42,.95],[x-w*.42,1.25],[x-w*.1,1.76],[x+w*.06,1.76]]),'rgba(255,255,255,.55)',0)})},
  over(f,n){tint(f,n,'rgba(140,120,230,.18)');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,0,4.4);f.rect(x-w*.42,.1,w*.84,1.66,0,2.4,'#ffce57')})},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.05,n,.08,'#e9b645',1.2);row(n,8,(x,j)=>f.path(shut([[x-.07,z+.03],[x,z+.2],[x+.07,z+.03]]),j%2?'#ffe08a':'#cfe9ff',1))},
  tile(i,f,e){f.path(shut([[-e,-e],[0,0],[-e,e]]),'rgba(255,255,255,.15)',0);f.path(shut([[e,-e],[0,0],[e,e]]),'rgba(255,255,255,.15)',0);f.path(shut([[-e,-e],[0,0],[e,-e]]),'rgba(40,20,100,.13)',0);f.path(shut([[-e,e],[0,0],[e,e]]),'rgba(40,20,100,.13)',0)},
  trim:{draw(f,w,l){const h=.03+l*.25;f.rect(0,-h,w,h,'#f3c14e',.8);const m=Math.round(w*4);for(let j=0;j<m;j++){const x=(j+.5)*w/m;f.path(shut([[x-h*.7,-h/2],[x,-h*.08],[x+h*.7,-h/2],[x,-h*.92]]),'#d9f1ff',0)}}},col:['#2a2452','#6a62a0'],under:hangers(9,(p,q,v,j)=>{const l=.25+.45*v,A=p(-.12),B=p(.12),C=q(.05,l),D1=q(-.03,l*.8);poly([A,B,C,D1],'#9cc7e2',1);poly([A,p(0),C,D1],'#d6eefa',0)}),
  back(){base('#4b3f94');g.save();g.translate(ox,oy-s*.7);const n=12,w=pi*2/n,o=.35*sin(t*.12);for(let k=0;k<n;k++){g.save();g.rotate(k*w);if(k%2)g.scale(1,-1),g.rotate(-w);for(let j=0;j<5;j++){const R1=s*(1.2+j*.95),e=w*(.18+.2*sin(j*2+t*.2)+o*.3);fill(()=>{g.moveTo(R1*cos(e),R1*sin(e));g.lineTo((R1+s*.9)*cos(e+w*.42),(R1+s*.9)*sin(e+w*.42));g.lineTo((R1+s*.25)*cos(w*.98),(R1+s*.25)*sin(w*.98));g.closePath()},j%2?'rgba(190,170,255,.18)':'rgba(140,215,255,.18)')}g.restore()}g.restore()},
  air:drift({n:9,c:['#fff','#cfe9ff'],q:1.2,up:1,v:.03})},
// ==== 16 the Rot: everything overgrown
16:{wear:1,F:[['#8f9468','#666b46','#3a3f2a'],['#6e7550','#484e36','#282d20']],veil:'rgba(16,22,8,.2)',H:.95,tick:'#e2f08a',line:'170,210,90',lock:['#454a2e','#30341f','#1b1e11','#c8dc6a'],tc:{dark:['#46402c','#2f2a1b','#1a170e'],rock:['#a9ab8a','#7d8062','#4e503a']},
  skin:(f,n,k)=>bricks(f,n,k,'#7a8159','#363c28'),
  over(f,n,k){tint(f,n,'rgba(90,110,40,.18)');for(let j=0;j<6;j++){const x=rnd(j+k*7)*n,z=rnd(j+k*3+20)*1.5,q=.12+.2*rnd(j+9);f.path(()=>{for(let i=0;i<9;i++){const w=i*pi*2/9;g.lineTo(x+q*cos(w)*(.75+.5*rnd(i+j*5)),z+q*sin(w)*(.75+.5*rnd(i*3+j)))}g.closePath()},'rgba(110,145,55,.75)',0)}
    for(const [x,z,q,c] of [[.32,.0,.2,'#b5558f'],[.62,.0,.13,'#d9793f'],[n-.35,.0,.24,'#c4513f'],[n-.72,.0,.12,'#b5558f'],[.2,1.05,.1,'#d9793f'],[n-.22,1.15,.12,'#b5558f']])mushroom(f,x,z,q,c)},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#7f9a3c',.5,5),
  tile(i,f,e,v){for(let j=0;j<3;j++){const w=rnd(i*3+j)*6.3,x=.45*cos(w),y=.45*sin(w),q=.08+.09*rnd(i+j*5);f.dot(x,y,q,'rgba(105,135,50,.6)',0);f.dot(x+.02,y-.02,q*.4,'rgba(200,225,120,.5)',0)}ln(f,()=>{g.moveTo(-e,v-.5);g.quadraticCurveTo(-.2,.6-v,.1,.5);g.quadraticCurveTo(.3,.42,e,.52)},3,'rgba(66,48,34,.6)')},
  drift(i,f){f.dot(0,0,.49,'rgba(74,62,34,.75)',0);f.dot(0,0,.44,'#2f321f',0)},
  trim:{top:'#8dab45',draw:drips('#8dab45',10)},col:['#2a2a18','#5f6340'],under:hangers(10,(p,q,v,j)=>{const l=.3+.6*v,A=p(0),B=q(.1*(j%2?1:-1),l*.5),C=q(.04,l);for(const [w,c] of [[s*.055+2,'#1c0d24'],[s*.055,'#7a5a3c']])line(()=>{g.moveTo(...A);g.quadraticCurveTo(...B,...C)},w,c)}),
  back(){base('#4c5524');big(i=>{for(let k=1;k<8;k++)line(()=>{for(let j=0;j<=40;j++){const w=j*pi/20,r1=k*.16*(1+.13*sin(w*3+i+k*.35)+.08*sin(w*5-k*.5+t*.25));g[j?'lineTo':'moveTo'](r1*cos(w),r1*sin(w))}g.closePath()},.045,`rgba(190,215,100,${.15-.008*k})`)},[[.05,-1.7,1.8,.03],[.98,-1.9,1.5,-.04],[.92,1.4,1.9,.03],[.06,1.7,1.4,-.03]])},
  air:drift({n:18,c:['#d6ee7a','#b9d95a'],q:1.7,up:1,v:.03})},
// ==== 17 the Turnstile: a belt that rolls on, with slime on it
17:{F:[['#7f8c86','#58645f','#323b38'],['#5e6d68','#3f4b47','#242c2a']],veil:'rgba(6,20,16,.2)',top:1.9,tick:'#c9f76a',line:'160,240,80',lock:['#35433e','#25302c','#151c1a','#a8e84a'],tc:{dark:['#35423d','#222c28','#111715'],rock:['#a3b0aa','#76837d','#4a5551']},
  skin(f,n,k){const w=n/7;for(let i=0;i<7;i++){f.rect(i*w,0,w,2,(i+k)%2?'#55645f':'#4c5a55',1.2);f.rect(i*w+w*.3,.3,w*.4,1.25,'#36423e',1);for(let z=.4;z<1.5;z+=.16)crack(f,[[i*w+w*.34,z],[i*w+w*.66,z]],1.6,'rgba(140,160,150,.45)')}},
  over(f,n,k){const u=(t*.22)%1;f.rect(0,.04,n,.22,'#26302d',1.3);for(let j=-1;j<9;j++){const x=(j+u)*n/8;f.path(()=>{for(const [a1,b] of [[0,.07],[.09,.15],[0,.23],[.08,.23],[.17,.15],[.08,.07]])g.lineTo(Math.max(0,Math.min(n,x+a1)),b);g.closePath()},'#a8e84a',0)}},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#9ee23f',.45,3),
  // the arrows point the way the sticky line goes
  tile(i,f,e){const u=(t*.35)%1;f.path(()=>g.rect(-e+.04,-e+.04,e*2-.08,e*2-.08),0,.8);g.save();f.path(()=>g.rect(-e,-e,e*2,e*2),0,0);g.clip();for(let j=-1;j<3;j++){const y=-e+(j+u)*e;for(const x of [-.46,.46])ln(f,pathOf([[x-.07,y],[x,y+.08],[x+.07,y]]),2.6,'rgba(190,250,100,.7)')}g.restore()},
  trim:{draw:drips('#9ee23f',6),top:'#86c738'},col:['#1c2623','#4e5d58'],under(k,q,w,n,z){for(let j=0;j<7;j++){const u=(j+.5)/7*n-w,[X,Y]=q(u,z-.17),R1=s*.15;shape(()=>g.arc(X,Y,R1,0,7),'#7d8c86',1.3);const o=t*1.2;shape(()=>{g.moveTo(X+R1*.8*cos(o),Y+R1*.8*sin(o));g.lineTo(X-R1*.8*cos(o),Y-R1*.8*sin(o));g.moveTo(X-R1*.8*sin(o),Y+R1*.8*cos(o));g.lineTo(X+R1*.8*sin(o),Y-R1*.8*cos(o))},0,1.6);shape(()=>g.arc(X,Y,R1*.25,0,7),'#9ee23f',1)}},
  back(){base('#2f4f42');big(()=>{for(let k=0;k<3;k++){const w=k*pi*2/3;line(()=>g.arc(0,0,.78,w,w+1.35),.26,'rgba(170,235,120,.12)');fill(()=>{const A=w+1.35,p=(r1,o)=>[r1*cos(A+o),r1*sin(A+o)];g.moveTo(...p(.48,0));g.lineTo(...p(.8,.5));g.lineTo(...p(1.08,0));g.closePath()},'rgba(170,235,120,.12)')}line(()=>g.arc(0,0,.36,0,7),.08,'rgba(170,235,120,.12)')})},
  air:drift({n:9,c:['#c9f76a'],q:1.6,up:1,v:.04,al:.6})},
// ==== 18 the Checkerboard. Dark squares have the odd signs, light ones the even
18:{F:[['#a99cae','#7b6d84','#473c52'],['#8f7f9a','#5f5070','#352a45']],veil:'rgba(20,8,34,.16)',top:1.86,tick:'#ffdf8a',line:'255,240,214',lock:['#5b3340','#40212c','#261118','#f3d9b8'],tc:{dark:['#43304a','#2c1c33','#170d1c'],rock:['#c3b7bd','#94868f','#5e5060']},
  skin(f,n,k){const m=10,w=n/m;for(let i=0;i<m;i++)for(let j=0;j<6;j++)f.rect(i*w,j*w,w,w,(i+j)%2?'#6d5a80':'#a898ae',.6)},
  over(f,n){f.rect(0,0,n,.1,'#a8354a',1.2);f.rect(0,.1,n,.05,'#f0c55c',.8)},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.06,n,.09,'#f3e6d2',1.2);row(n,9,(x,j,w)=>j%2||f.rect(x-w*.5,z+.03,w,.17,'#f3e6d2',1.2))},
  tile(i,f,e){const lt=(i%a.nx()+(i/a.nx()|0))%2;f.rect(-e,-e,e*2,e*2,lt?'#d9cbb8':'#6a5878',1);f.rect(-e+.06,-e+.06,e*2-.12,e*2-.12,0,1,lt?'rgba(120,90,100,.5)':'rgba(230,215,240,.35)')},
  trim:{draw:blocks('#f3e6d2','#3b2947',0,8)},col:['#2d1f3a','#6d5a80'],under(k,q,w,n,z){for(let r1=0;r1<4;r1++)for(let j=0;j<9;j++){const m=1-r1*.09,u0=(j/9*n-w)*m,u1=((j+1)/9*n-w)*m,h=.16;poly([q(u0,z-r1*h),q(u1,z-r1*h),q(u1,z-(r1+1)*h),q(u0,z-(r1+1)*h)],(j+r1)%2?'#e4d6c4':'#46334f',.8)}},
  back(){base('#533864');g.save();g.translate(ox,oy-s*.6);g.rotate(.32+.06*sin(t*.15));const q=s*1.05*(1+.05*sin(t*.22));for(let i=-6;i<6;i++)for(let j=-6;j<6;j++)if((i+j)&1)fill(()=>g.rect(i*q,j*q,q,q),'rgba(255,235,220,.11)');g.restore()},
  air:drift({n:7,c:['#ffe9c4'],q:1.1,al:.5,up:1,v:.03})},
// ==== 19 the Weaver: everything spun in
19:{wear:1,F:[['#8f86a8','#645b7d','#393150'],['#6f6590','#4a4168','#292240']],veil:'rgba(14,8,34,.2)',H:.98,tick:'#f3ecff',line:'235,225,255',lock:['#463b62','#312847','#1b152b','#d9ccff'],tc:{dark:['#41345a','#2b213f','#171024'],rock:['#b3abc6','#857c9b','#544c6b']},
  skin:(f,n,k)=>bricks(f,n,k,'#7c7299','#342b4d'),
  over(f,n,k){tint(f,n,'rgba(190,170,240,.10)');const c='rgba(245,238,255,.7)';web(f,0,1.95,-pi/2,0,1.15,c,5,6);web(f,n,1.95,pi,pi*1.5,1.15,c,5,6);web(f,k%2?0:n,0,k%2?0:pi/2,k%2?pi/2:pi,.7,c,4,4)},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{ln(f,()=>{g.moveTo(x0,z+.02);g.quadraticCurveTo((x0+x1)/2,z-.22,x1,z+.02)},2,'#f3ecff');if((j+k)%2){const x=(x0+x1)/2,l=.25+.3*rnd(j+k*4),o=.03*sin(t+j);ln(f,pathOf([[x,z-.1],[x+o,z-.1-l]]),1.3,'#f3ecff');f.dot(x+o,z-.13-l,.055,'#e9ddff',1)}})},
  tile(i,f,e,v){const c='rgba(245,238,255,.42)';web(f,(i%2?-1:1)*e,(i%3?-1:1)*e,(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi)),(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi))+pi/2,.5,c,3,3)},
  trim:{draw:scallops('#f6f0ff')},col:['#241a38','#5a4e78'],under:hangers(10,(p,q,v,j)=>{const l=.25+.65*v,o=.02*sin(t+j),A=p(0),C=q(o,l);line(()=>{g.moveTo(...A);g.lineTo(...C)},1.5,'rgba(240,230,255,.8)');shape(()=>g.arc(...C,s*.04,0,7),j%3?'#e4d8ff':'#b58cff',1)}),
  back(){base('#43306e');for(const [x,y,R1,n,o] of [[.93,-2.1,4.6,16,.1],[.02,2.0,3.4,13,.5]]){const X=W*x,Y=oy+s*y,c='rgba(215,195,255,.15)',at=(j,r1)=>{const w=o+j*pi*2/n;return [X+r1*s*cos(w),Y+r1*s*sin(w)]};line(()=>{for(let j=0;j<n;j++){g.moveTo(X,Y);g.lineTo(...at(j,R1))}},2.4,c);for(let k=1;k<9;k++){const r1=R1*k/9*(1+.02*sin(t*.6+k));line(()=>{for(let j=0;j<n;j++){g.moveTo(...at(j,r1));g.quadraticCurveTo(...at(j+.5,r1*.86),...at(j+1,r1))}},2.2,c)}}},
  air:drift({n:9,c:['#efe6ff','#c9a8ff'],q:1.4,v:.03,al:.7})},
// ==== 20 the Jester: a fair
20:{bare:1,F:[['#b79a86','#87695f','#513a3d'],['#d9524f','#a02f3b','#5e1626']],veil:'rgba(40,6,30,.18)',top:1.9,tick:'#ffe27a',line:'255,210,90',lock:['#54305a','#3b2042','#221127','#ffd45c'],tc:{dark:['#4d2c4d','#341a35','#1c0d1d'],rock:['#c4b0ae','#957f80','#5f4c52']},
  skin(f,n){const m=12,w=n/m;for(let j=0;j<m;j++){f.rect(j*w,0,w,2.1,j%2?'#f0dcc0':'#cf4048',.8);f.rect(j*w+w*.75,0,w*.25,2.1,'rgba(60,0,30,.16)',0)}},
  over(f,n){f.rect(0,0,n,.16,'#5b2f74',1.2);row(n,9,(x,j,w)=>f.path(shut([[x-w*.4,.08],[x,.15],[x+w*.4,.08],[x,.01]]),j%2?'#ffcf4a':'#4fb8d0',.6))},
  eaves(f,n,k,HH){const z=HH[0],c=['#ffcf4a','#4fb8d0','#7ac255','#e2558f'];row(n,9,(x,j,w)=>f.path(shut([[x-w/2,z+.02],[x+w/2,z+.02],[x,z-.32]]),c[(j+k)%4],1.2));row(n,14,(x,j)=>{const on=(j+Math.floor(t*4))%3===0;f.dot(x,z+.05,.05,on?'#fff6cf':'#c98a2a',.9);if(on)wg(x,z+.05,.3,'255,220,120',.55)})},
  tile(i,f,e){for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if((x+y+i)%2===0)f.path(shut([[x*.38-.19,y*.38],[x*.38,y*.38+.19],[x*.38+.19,y*.38],[x*.38,y*.38-.19]]),(x+i)%2?'rgba(207,64,72,.34)':'rgba(91,47,116,.32)',0)},
  trim:{draw:beads(['#ffcf4a','#e2558f','#4fb8d0','#7ac255'],7)},col:['#3a1838','#7d4468'],under:cloth('#cf4048','#f0dcc0',9,.26),
  back(){base('#74264f');g.save();g.translate(ox,oy-s*.7);g.rotate(t*.05);const R1=Math.hypot(W,H),n=18;for(let k=0;k<n;k++)fill(()=>{g.moveTo(0,0);g.lineTo(R1*cos(k*2*pi/n),R1*sin(k*2*pi/n));g.lineTo(R1*cos((k+.5)*2*pi/n),R1*sin((k+.5)*2*pi/n));g.closePath()},k%3===0?'rgba(255,205,80,.12)':k%3===1?'rgba(226,85,143,.15)':'rgba(90,180,220,.10)');g.restore()},
  air:drift({n:16,c:['#ffcf4a','#e2558f','#4fb8d0','#7ac255'],q:2.4,kind:'flake',al:.8})}
};
// every function starts with the room as it's drawn now (its size, its angle, the time)
for(const R of Object.values(ROOMS))for(const k of ['skin','over','eaves','tile','drift','under','back','air'])if(R[k]){const f=R[k];R[k]=(...l)=>{sync();return f(...l)}}
return {ROOMS,trim(k,x,y,hx,hy,z,l,seed=0){sync();trimOf(ROOMS[k].trim,x,y,hx,hy,z,l,seed)}}};
