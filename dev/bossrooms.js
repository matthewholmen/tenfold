// The room is the boss (Dec 26 2026): while you fight a boss, its room takes over the one you're in. Looks only; the rules are in index.html,
// the drawing of the room itself in room.js. a = what room.js lends. Rooms are numbered from 7 (0–5 are the six rooms, 6 is the plain one);
// the page's MOOD says which boss has which. The coins never change, and a tray keeps its shape: that's what you read.
// A room is one row in ROOMS:
//   F: stone of floor and walls, [top, right, left] each · veil, H (wall height), top (a level wall) · tick: marks of an empty spot
//   tc, fire, jade: what obstacles, stone trays, flames and the snake are made of · lock: a closed spot · line: the edge of the change as it creeps in
//   wear: the trim also goes on trays, obstacles and padlocks · bare: nothing hangs on the walls
//   side(f,w,h,k,c,v): the side of a plain block, only the room's material, never a picture · goo: its slime · hid: its face-down coins · dim: no torch
//   wallSide, wallTop: its fences, on the side and on top
//   skin(f,n,k): the wall itself · over: on top of what hangs there · eaves(f,n,k,HH): along the top · tile(i,f,e,v,F): one square of floor
//   drift(i,f): under a pile · trim: the near edges of trays and floor · under: the block below · air: what floats by
// What's behind it all is the page's own (backdrop.js)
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
const line=(p,w,c)=>{g.beginPath();p();g.strokeStyle=c;g.lineWidth=w;g.stroke()}, fill=(p,c)=>{g.beginPath();p();g.fillStyle=c;g.fill()};
// what floats through the air: n of them, colours c, up or down, shape
const drift=o=>()=>{for(let k=0;k<o.n;k++){const v=(o.v||.05)*(1+rnd(k)),u0=(tm*v+rnd(k+20))%1,u=o.up?1-u0:u0,X=((rnd(k+40)+.05*sin(tm*.8+k)+1)%1)*W,Y=u*H,q=(o.q||1.4)*(.7+rnd(k+5));g.globalAlpha=(o.al||.8)*sin(u*pi);g.fillStyle=o.c[k%o.c.length];g.save();g.translate(X,Y);g.beginPath();g.arc(0,0,q,0,7);g.fill();g.restore()}g.globalAlpha=1};
const tint=(f,n,c)=>f.rect(0,0,n,2.4,c,0);
const crack=(f,l,w=1.4,c='rgba(20,10,20,.4)')=>ln(f,pathOf(l),w,c);
const hexAt=(f,x,y,r,c,w=1,col)=>f.path(ring6(x,y,r),c,w,col), ring6=(x,y,r)=>()=>{for(let k=0;k<6;k++)g[k?'lineTo':'moveTo'](x+r*cos(k*pi/3),y+r*sin(k*pi/3));g.closePath()};
// a fern of frost growing from (x,y)
const fern=(f,x,y,w,l,c='rgba(240,252,255,.75)')=>ln(f,()=>{const X=cos(w),Y=sin(w);g.moveTo(x,y);g.lineTo(x+X*l,y+Y*l);for(let k=1;k<5;k++){const u=k*l*.2,b=(1-k*.18)*l*.36;for(const e of [-1,1]){g.moveTo(x+X*u,y+Y*u);g.lineTo(x+X*u+cos(w+e*.95)*b,y+Y*u+sin(w+e*.95)*b)}}},1.3,c);
const mushroom=(f,x,y,q,c)=>{f.path(()=>{g.moveTo(x-q*.25,y);g.lineTo(x-q*.16,y+q*.8);g.lineTo(x+q*.16,y+q*.8);g.lineTo(x+q*.25,y);g.closePath()},'#e4d8b8',1);f.path(()=>{g.moveTo(x-q*.7,y+q*.7);g.bezierCurveTo(x-q*.7,y+q*1.7,x+q*.7,y+q*1.7,x+q*.7,y+q*.7);g.closePath()},c,1.1);f.dot(x-q*.2,y+q*1.1,q*.12,'#f5ecd0',0);f.dot(x+q*.25,y+q*.95,q*.09,'#f5ecd0',0)};
const web=(f,x,y,w0,w1,R,c,n=5,m=5)=>{const at=(j,q)=>[x+q*cos(w0+(w1-w0)*j/n),y+q*sin(w0+(w1-w0)*j/n)];ln(f,()=>{for(let j=0;j<=n;j++){g.moveTo(x,y);g.lineTo(...at(j,R))}for(let k=1;k<=m;k++)for(let j=0;j<n;j++){const q=R*k/m*.95;g.moveTo(...at(j,q));g.quadraticCurveTo(...at(j+.5,q*.84),...at(j+1,q))}},1.2,c)};

// a moon carved in the wall; u = how far through its phases (0 = new, .5 = full)
const moon=(f,x,y,q,u)=>{f.dot(x,y,q,'#1d1729',1.2);const c=cos(u*2*pi),e=u<.5?1:-1;if(u%1>.02)f.path(()=>{g.ellipse(x,y,q*.9,q*.9,0,-pi/2*e,pi/2*e);g.ellipse(x,y,Math.abs(c)*q*.9,q*.9,0,pi/2*e,-pi/2*e,c>0);g.closePath()},'#d9d0ea',0)};
// an upright copper pipe, or a green one
const pipe=(f,x,z0,z1,w,old)=>{f.rect(x-w,z0,w*2,z1-z0,old?'#4f786e':'#a9663f',1.1);f.rect(x-w*.62,z0,w*.5,z1-z0,old?'#83ab9f':'#dc9a6c',0);f.rect(x+w*.5,z0,w*.42,z1-z0,'rgba(20,10,20,.24)',0)};
const GEM=['#7a2940','#2b5c66','#4f3364','#46303b','#5d2136','#24464f'];

// a thorny stem along at(u), u from 0 to 1: m thorns, w = half its thickness
const stem=(f,at,m,w,seed)=>{const go=()=>{for(let j=0;j<=30;j++)g[j?'lineTo':'moveTo'](...at(j/30))};for(let j=0;j<m;j++){const u=(j+.5)/m,[x,y]=at(u),[X,Y]=at(u+.01),o=Math.atan2(Y-y,X-x)+(j%2?1:-1)*(pi/2-.35),q=.06,l=.15+.07*rnd(j+seed*9),c=Math.cos(o),e=Math.sin(o);f.path(()=>{g.moveTo(x-e*q,y+c*q);g.lineTo(x+c*l,y+e*l);g.lineTo(x+e*q,y-c*q);g.closePath()},j%3?'#d9657f':'#f08a9c',1)}
  ln(f,go,s*w*2+3,'#1c0d24');ln(f,go,s*w*2,'#3f1c2c');ln(f,go,s*w*.6,'#7a3a50')};

// bricks on a side or a square w × h: m courses, every joint lines up with the block next to it. pick(row, brick) = its colour
const courses=(f,x0,y0,w,h,m,pick,mortar,lw=1.6)=>{const q=h/m;f.rect(x0,y0,w,h,mortar,0);for(let r1=0;r1<m;r1++){const l=r1%2?[0,.25,.75,1]:[0,.5,1];for(let j=0;j<l.length-1;j++){const o=w*.018;f.rect(x0+l[j]*w+(l[j]?o:0),y0+r1*q+o,(l[j+1]-l[j])*w-(l[j]?o:0)-(l[j+1]<1?o:0),q-o*2,pick(r1,j),lw*.5)}}};
// a crater: a dark bowl with a light far edge
const crater=(f,x,y,q,sq,dk,lt)=>{f.path(()=>g.ellipse(x,y,q,q*sq,0,0,7),lt,0);f.path(()=>g.ellipse(x+q*.07,y+q*sq*.1,q*.86,q*sq*.84,0,0,7),dk,0)};
// a big moon in the night, u = how far through its phases (0 = new, .5 = full)
const fullMoon=(f,x,y,q,u)=>{u=((u%1)+1)%1;wg(x,y,q*2.6,'250,236,190',.1+.4*(1-Math.abs(u-.5)*2));f.dot(x,y,q*1.06,'#11122e',1.2);const c=cos(u*2*pi),e=u<.5?1:-1;if(u>.03&&u<.97){g.save();f.path(()=>{g.ellipse(x,y,q,q,0,-pi/2*e,pi/2*e,e<0);g.ellipse(x,y,Math.abs(c)*q,q,0,pi/2*e,-pi/2*e,(c>0)===(e>0));g.closePath()},'#fbf0cd',0);g.clip();
  for(const [a1,b,r1] of [[-.35,.3,.24],[.3,.42,.16],[.12,-.3,.3],[-.5,-.35,.14],[.62,-.02,.15]])f.dot(x+a1*q,y+b*q,r1*q,'rgba(196,172,140,.55)',0);g.restore()}};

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
  air:drift({n:22,c:['#fff'],q:1.5,al:.85})},
// ==== 8 the Miser: a vault
8:{F:[['#b08a4e','#86632f','#533a1c'],['#c89a45','#8f6527','#573813']],veil:'rgba(60,24,0,.08)',top:1.9,tick:'#ffe9a0',line:'255,214,110',lock:['#5d4420','#432f14','#2a1c0a','#e9b94e'],tc:{dark:['#54381f','#3a2412','#221308'],rock:['#c0a77e','#94794f','#614b2c']},
  skin(f,n,k){for(let r1=0;r1<8;r1++)for(let j=-1;j<n/.55;j++){const x=Math.max(0,j*.55+(r1%2)*.27),x1=Math.min(n,(j+1)*.55+(r1%2)*.27),z=r1*.25,v=rnd(r1*9+j*4+k*5);if(x1<=x)continue;f.rect(x,z,x1-x,.25,['#d9a53d','#c48f2f','#e8b850','#b37f28'][v*4|0],.8);f.rect(x+.03,z+.18,x1-x-.06,.035,'rgba(255,236,170,.35)',0)}},
  over(f,n){tint(f,n,'rgba(120,70,10,.05)');for(const x of [.12,n-.12]){f.rect(x-.09,0,.18,2,'#6b4c22',1.4);for(let z=.15;z<1.9;z+=.29)f.dot(x,z,.035,'#f0c860',.9)}f.rect(0,0,n,.16,'#6b4c22',1.3)},
  eaves(f,n,k,HH){const z=HH[0];row(n,15,(x,j,w)=>{const h=1+(rnd(j+k*9)*3|0);for(let i=0;i<h;i++)f.path(()=>g.ellipse(x+(rnd(j*3+i)-.5)*.04,z+.03+i*.05,w*.56,.045,0,0,7),i===h-1?'#ffd95e':'#e0a52f',.9)})},
  tile(i,f,e){ln(f,()=>g.rect(-e+.05,-e+.05,e*2-.1,e*2-.1),1.3,'rgba(255,226,140,.45)');for(const x of [-1,1])for(const y of [-1,1])f.dot(x*(e-.13),y*(e-.13),.05,'#e0a93a',.8)},
  trim:{draw:beads(['#ffd257'],7)},col:['#3f2a12','#8d6a34'],under:hangers(7,(p,q,v,j)=>{const l=.25+.45*v;for(let i=0;i<4;i++){const [X,Y]=q(0,l*i/4+.06);shape(()=>g.ellipse(X,Y,s*(i%2?.022:.04),s*.045,0,0,7),0,2,'#d9a53d')}const [X,Y]=q(0,l+.12);shape(()=>g.ellipse(X,Y,s*.09,s*.09,0,0,7),'#f5c04a',1.2);shape(()=>g.rect(X-s*.025,Y-s*.025,s*.05,s*.05),'#5b3c14',0)}),
  air:drift({n:12,c:['#ffe08a','#fff6cf'],q:1.4,up:1,v:.03})},
// ==== 9 the Beekeeper: inside the hive
9:{F:[['#cf9a4c','#a26f2b','#6b4316'],['#dfa544','#a5701f','#6a420f']],veil:'rgba(60,24,0,.2)',H:.98,tick:'#fff0b0',line:'255,196,70',lock:['#6d471c','#4e3012','#321d0a','#ffcf6a'],tc:{dark:['#5e3a1e','#422510','#271407'],rock:['#c7a877','#9b7a4a','#664b28']},
  skin(f,n,k){tint(f,n,'#8a5716');for(let i=0;i<n/.3+1;i++)for(let j=0;j<7;j++){const x=i*.3,y=j*.346+(i%2)*.173,v=rnd(i*5+j*13+k*3);hexAt(f,x,y,.185,v>.8?'#ffc63e':v>.55?'#e29a28':v>.2?'#b9771d':'#6b400d',1.1);if(v>.8)hexAt(f,x-.02,y+.03,.1,'#ffe07a',0)}},
  over(f,n){tint(f,n,'rgba(255,170,40,.12)');wg(n*.3,.8,1,'255,180,60',.25)},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#ffb92e',.42),
  tile(i,f,e){for(const [x,y] of [[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]])hexAt(f,x,y,.15,(i+(x>0))%2?'rgba(255,205,90,.5)':'rgba(90,50,10,.28)',.7)},
  trim:{top:'#f2b640',draw:drips('#ffbe38')},col:['#4a2c0c','#9a6a22'],under:hangers(8,(p,q,v,j)=>{const l=.2+.55*v,A=p(-.09),B=p(.09),C=q(0,l),w=s*.055;shape(()=>{g.moveTo(...A);g.lineTo(...B);g.bezierCurveTo(B[0]-w,B[1]+w,C[0]+w,C[1]-w*3,C[0]+w,C[1]);g.arc(C[0],C[1],w,0,pi);g.bezierCurveTo(C[0]-w,C[1]-w*3,A[0]+w,A[1]+w,...A);g.closePath()},j%2?'#ffbe38':'#e8961f',1)}),
  air:drift({n:14,c:['#ffe08a','#ffc24d'],q:1.6,up:1,v:.03})},
// ==== 10 the Mason: brick, all of it. Its fences are little walls of darker brick with a pale cap
10:{bare:1,F:[['#e2a67f','#bd7152','#743a2b'],['#e08a62','#b5583c','#6a2c22']],veil:'rgba(50,14,16,.08)',H:.98,tick:'#fff0d6',line:'240,150,110',lock:['#7d3a34','#592625','#361517','#ffc9a0'],tc:{dark:['#5a3631','#40231f','#271311'],rock:['#c4b6aa','#978880','#625450']},
  skin(f,n,k){const L=.57,h=.29;f.rect(0,0,n,2.4,'#e9c7a4',0);for(let r1=0;r1<8;r1++)for(let j=-1;j<n/L;j++){const u=j+(r1%2)*.5,x=Math.max(0,u*L+.018),x1=Math.min(n,(u+1)*L-.018),v=rnd(r1*11+j*5+k*3),q=Math.round(u*2+k*3);if(x1<=x+.03)continue;
      f.rect(x,r1*h+.018,x1-x,h-.036,((q+r1)%6+6)%6===0||((q-r1)%6+6)%6===0?['#6b2528','#742b2b'][v*2|0]:['#d4714d','#c4603f','#e08560','#cb6a49'][v*4|0],.8)}},
  over(f,n){f.path(shut([[0,0],[n,0],[n,.12],[0,.12]]),'#f3dcc0',1.3)},
  // bricks still to be laid: the top is stepped, with a few loose ones on it
  eaves:(f,n,k,HH)=>along(n,HH,(x0,x1,z,j)=>{const w=(x1-x0)/2;f.rect(x0,z-.05,x1-x0,.09,'#f3dcc0',1.2);for(let i=0;i<2;i++)if(rnd(j*4+i+k*7)>.45)f.rect(x0+i*w+.03,z+.04,w-.05,.17,i?'#e08560':'#c4603f',1.3)}),
  tile(i,f,e){courses(f,-e,-e,e*2,e*2,4,(r1,j)=>['#e2a67f','#dc9c74','#e9b38d','#d6946c'][rnd(i*7+r1*3+j)*4|0],'#f6dfc4',0);f.path(()=>g.rect(-e,-e,e*2,e*2),0,1)},
  side(f,w,h,k,c,v){courses(f,0,0,w,h,5,(r1,j)=>{const q=rnd(v+k*9+r1*5+j*2)*4|0;return c(['#cf7a57','#c26a48','#da8a66','#b95f40'][q],['#8e4432','#803a2a','#994d39','#773425'][q])},c('#f3d6b6','#a87a66'),1.6)},
  wallSide({k,w,h,c,raise,F,bx}){raise(k,bx(.03,.03,w-.06,h-.2),.05,c('#5e1f24','#3d1218'),c('#8f3234','#5f1f26'),1.5);F(k,-.05,f=>{courses(f,.03,.03,w-.06,h-.2,4,(r1,j)=>{const q=rnd(r1*5+j*3+k)*2|0;return c(['#93353a','#a5413f'][q],['#602029','#6e2a2e'][q])},c('#f3d6b6','#a87a66'),1.6)});raise(k,bx(.01,h-.25,w-.02,.22),.09,c('#d9b594','#8d6a60'),c('#fff3df','#cdb0a4'),1.8)},
  wallTop(x,y,s1,along1,z,l,ends){const o=s1*.47,to=Math.sign(along1?d[1]:d[0])*.035,at=(q,b,v)=>along1?P(x+q,y+o+b,v):P(x+o+b,y+q,v),up=l.filter(q=>q[1]>.04).sort((p,q)=>(p[0]-q[0])*(along1?d[0]:d[1])),near1=Math.sign(along1?d[0]:d[1])||1;
    for(const [q0,u] of up){const end1=l.length<5&&Math.abs(q0)>.2,q=end1?q0*.9:q0,hw=end1?.058:.086, // the end ones are short, or they hide a pile's lowest number
        H=.19*u,C=.105*u,z1=z+H,z2=z1+C,p=q+hw*near1,box=(b,h1,v0,v1,col,top,end)=>{poly([at(q-h1,b,v0),at(q+h1,b,v0),at(q+h1,b,v1),at(q-h1,b,v1)],col,1.3);const e=q+h1*near1;poly([at(e,b,v0),at(e,-b,v0),at(e,-b,v1),at(e,b,v1)],end,1.3);if(top)poly([at(q-h1,b,v1),at(q+h1,b,v1),at(q+h1,-b,v1),at(q-h1,-b,v1)],top,1.3)};
      box(to,hw,z,z1,'#a5413f','','#74272c');const m=z+H*.5;line(()=>{g.moveTo(...at(q-hw,to,m));g.lineTo(...at(q+hw,to,m));g.moveTo(...at(q,to,z));g.lineTo(...at(q,to,m))},1.4,'#f3d6b6');box(to*1.5,hw+.004,z1,z2,'#f1d9bf','#fffaf0','#cdb0a4')}},
  trim:{draw:blocks('#f6dfc4','#c4603f',0,8)},col:['#4b2620','#9c5a46'],
  air:drift({n:10,c:['#e8cdb4'],q:1.2,al:.5})},
// ==== 11 the Vise: an iron press
11:{F:[['#8d98a8','#626d7e','#3a4351'],['#77849a','#4c586c','#2b3442']],veil:'rgba(10,12,24,.2)',top:1.9,tick:'#ffc94a',line:'255,190,70',lock:['#3d4756','#2a323f','#191f29','#ffb83d'],tc:{dark:['#3f4754','#292f3a','#161a22'],rock:['#a9b4c2','#7c8898','#4f5968']},
  skin(f,n,k){const w=n/5;for(let i=0;i<5;i++)for(let j=0;j<2;j++){const z=j*.95;f.rect(i*w,z,w,.95,(i+j+k)%2?'#5f6c82':'#546176',1.3);for(const x of [.07,w-.07])for(const y of [.08,.87])f.dot(i*w+x,z+y,.028,'#a3afc2',.7)}},
  over(f,n){f.rect(0,0,n,.24,'#ffbd3a',1.4);for(let x=-.2;x<n;x+=.32)f.path(shut([[Math.max(0,x),0],[Math.min(n,x+.16),0],[Math.min(n,x+.36),.24],[Math.max(0,Math.min(n,x+.2)),.24]]),'#20242e',0)},
  eaves(f,n,k,HH){const z=HH[0],o=.05*pulse(1.1);row(n,6,(x,j,w)=>{f.rect(x-w*.36,z-.42-o,w*.72,.34+o,j%2?'#76849a':'#8c9ab0',1.3);f.rect(x-w*.36,z-.42-o,w*.72,.07,'#c3cedd',.8)});f.rect(0,z-.12,n,.2,'#9aa7ba',1.4);row(n,12,x=>f.dot(x,z-.02,.028,'#dbe4f0',.7))},
  tile(i,f,e){for(let x=-3;x<4;x++)for(let y=-3;y<4;y++)if((x+y)%2===0){const X=x*.17,Y=y*.17,u=(x+30)%4<2?1:-1;crack(f,[[X-.04,Y-.04*u],[X+.04,Y+.04*u]],1.8,'rgba(220,230,245,.30)')}},
  trim:{draw:blocks('#ffbd3a','#20242e',1,7)},col:['#252c38','#5c687a'],under(k,q,w,n,z){for(let i=0;i<6;i++){const m=.5-i*.055,z0=z-.02-i*.13;poly([q(-w*m*1.1,z0),q(w*m*1.1,z0+.05),q(w*m*1.1,z0-.05),q(-w*m*1.1,z0-.1)],i%2?'#76849a':'#a5b1c3',1.1)}},
  air:drift({n:9,c:['#ffd27a','#ff9a4a'],q:1.1,v:.08})},
// ==== 12 the Trickster: what's hidden and what isn't. The board is moon rock, the walls are the night, with a moon that slowly waxes and wanes
12:{bare:1,dim:1,F:[['#e4dcf2','#aa9ed2','#5d5390'],['#34356e','#272858','#17183a']],veil:'',H:.98,tick:'#6a5fa0',line:'225,215,245',lock:['#3b3c78','#292a5a','#17183a','#fbf0cd'],fire:['#6a55a8','#b9a5ee','#f7f2ff','190,170,240'],hid:['#5a5cae','#42438c','#282a60','#a3a8ee'],tc:{dark:['#3b3448','#272131','#14101b'],rock:['#b0abb9','#827c8e','#504b5c']},
  skin(f,n,k){f.rect(0,0,n,2.4,'#262758',0);f.rect(0,0,n,.75,'#30326c',0);for(let j=0;j<34;j++){const x=rnd(j+k*41)*n,z=.1+rnd(j*3+k*17)*1.9,q=.008+.014*rnd(j*7);f.dot(x,z,q*(.75+.35*sin(t*1.4+j*2)),j%5?'#cfd0ff':'#fbf0cd',0)}},
  over(f,n,k){row(n,4,(x,j)=>fullMoon(f,x,1.32,.29,(j+k*4)/8+t*.006))},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{f.rect(x0,z-.06,x1-x0,.12,j%2?'#d3c9ea':'#c3b8e0',1.4);crater(f,(x0+x1)/2+(rnd(j+k*3)-.5)*.2,z,.05,.6,'#8d81b8','#efe9fb')})},
  tile(i,f,e,v){const D='#a99dcc',L='#f6f2ff';for(let j=0;j<4;j++){const a1=j%2?1:-1,b=j<2?-1:1,q=.05+.085*rnd(i*5+j*3);crater(f,a1*(e-.13-.05*rnd(i+j)),b*(e-.13-.05*rnd(i*3+j)),q,1,D,L)}for(let j=0;j<5;j++){const w=rnd(i*9+j)*6.3;f.dot(.52*cos(w),.52*sin(w),.018,D,0)}},
  side(f,w,h,k,c,v){f.path(()=>{g.moveTo(0,0);g.lineTo(0,h*.42);g.quadraticCurveTo(w*.25,h*.54,w*.5,h*.42);g.quadraticCurveTo(w*.75,h*.3,w,h*.42);g.lineTo(w,0);g.closePath()},c('#8d80ba','#4a417a'),0);f.path(()=>{g.moveTo(0,0);g.lineTo(0,h*.16);g.quadraticCurveTo(w*.25,h*.08,w*.5,h*.16);g.quadraticCurveTo(w*.75,h*.24,w,h*.16);g.lineTo(w,0);g.closePath()},c('#6d619e','#383063'),0);
    for(const [x,y,q] of [[.26,.98,.13],[.84,.8,.17],[.5,.56,.09],[.22,.38,.12],[.9,.3,.08],[.62,1.13,.06]]){const X=(v+k)%2?w-x:x;crater(f,X,y,q*(.8+.4*rnd(v+x*9)),.8,c('#7b6eab','#3d356c'),c('#cfc4ec','#7f74b4'))}},
  trim:{draw(f,w,l){f.rect(0,-.05,w,.05,'#f6f2ff',1)}},col:['#1d1828','#4a4359'],
  air:drift({n:9,c:['#e6def5'],q:1.1,up:1,v:.03,al:.5})},
// ==== 13 the Conductor: copper pipes, all running one way, with green copper between them
13:{bare:1,F:[['#86a79c','#5c7d74','#334b47'],['#4e7068','#37534e','#1f3331']],veil:'rgba(6,20,20,.12)',top:1.86,tick:'#ffc79a',line:'240,165,110',lock:['#3b5650','#283d39','#162523','#e8a06a'],tc:{dark:['#36504b','#233733','#111e1c'],rock:['#a9bbb2','#7a8f86','#48605a']},
  skin(f,n,k){tint(f,n,'#2c4541');row(n,9,(x,j,w)=>{pipe(f,x,0,2,w*.4,j%3===1);const z=((t*.16+rnd(j+k*9))%1)*2.4-.2;if(j%3!==1)f.path(()=>g.ellipse(x,z,w*.16,.2,0,0,7),'rgba(255,225,185,.35)',0)})},
  over(f,n){for(const z of [.34,1.4]){f.rect(0,z,n,.1,'#35524c',1.2);row(n,9,x=>f.dot(x,z+.05,.022,'#e8a06a',.7))}},
  // the pipes end at different heights, like an organ's
  eaves(f,n,k,HH){const z=HH[0];row(n,9,(x,j,w)=>{const h=.05+.16*Math.abs(((j+k)%6)-3)/3*1.6;pipe(f,x,z-.1,z+h,w*.4,j%3===1);f.path(()=>g.ellipse(x,z+h,w*.4,.035,0,0,7),'#1b2b29',1)})},
  tile(i,f,e){for(const x of [-.5,.5]){ln(f,pathOf([[x,-e],[x,e]]),4.4,'#20332f');ln(f,pathOf([[x,-e],[x,e]]),2.4,'#d18a58')}},
  trim:{draw(f,w,l){const y=-.05-l*.3;ln(f,pathOf([[0,y],[w,y]]),4.6,'#1c0d24');ln(f,pathOf([[0,y],[w,y]]),2.8,'#d18a58')}},col:['#1c2f2c','#4a6b63'],
  under:hangers(12,(p,q,v,j)=>{const l=.25+.17*(j%4),A=p(-.055),B=p(.055),C=q(.055,l),D1=q(-.055,l);poly([A,B,C,D1],j%3?'#b9744a':'#5f8a7e',1.1);poly([A,p(-.02),q(-.02,l),D1],j%3?'#e3a377':'#8fb5a9',0);const [X,Y]=q(0,l);shape(()=>g.ellipse(X,Y,s*.055,s*.025,0,0,7),'#1b2b29',.9)}),
  // wide bands side by side that bend together
  air:drift({n:8,c:['#ffd0a4','#a9d8cc'],q:1.2,up:1,v:.03,al:.55})},
// ==== 14 the Tollkeeper: a border
14:{F:[['#9a93a5','#6f6880','#423c52'],['#7d768c','#544d66','#302a40']],veil:'rgba(20,8,30,.2)',H:.98,tick:'#ffd9c0',line:'255,120,100',lock:['#4b3a52','#35283c','#1e1624','#ff9a86'],tc:{dark:['#4a3448','#321f33','#1b101d'],rock:['#b3acbc','#878092','#565063']},
  skin:(f,n,k)=>bricks(f,n,k,'#8b849b','#423b55'),
  over(f,n,k){f.rect(0,.34,n,.24,'#fff4e6',1.4);for(let x=-.3;x<n;x+=.44)f.path(shut([[Math.max(0,x),.34],[Math.max(0,Math.min(n,x+.22)),.34],[Math.min(n,x+.4),.58],[Math.max(0,Math.min(n,x+.18)),.58]]),'#d63a3a',0);f.rect(0,.34,n,.24,0,1.4);for(const x of [.3,n-.3])f.rect(x-.05,0,.1,.72,'#4a4460',1.3)},
  eaves(f,n,k,HH){const w=n/6;for(const j of [0,2,3,5]){const x=(j+.5)*w,z=HH[j],on=Math.sin(t*2.6+(j%2)*pi+k)>0;f.rect(x-.07,z,.14,.06,'#4a4460',1);f.path(()=>{g.moveTo(x-.075,z+.06);g.lineTo(x-.075,z+.12);g.arc(x,z+.12,.075,pi,0,true);g.lineTo(x+.075,z+.06);g.closePath()},on?'#ff5a4a':'#7d2430',1.1);if(on)wg(x,z+.13,.5,'255,70,50',.6)}},
  tile(i,f,e){crack(f,[[-e+.06,-e+.06],[e-.06,-e+.06],[e-.06,e-.06],[-e+.06,e-.06],[-e+.06,-e+.06]],1,'rgba(30,18,44,.35)');for(const x of [-.3,0,.3])f.rect(x-.08,-e+.05,.16,.05,'rgba(255,244,230,.6)',0)},
  trim:{draw:blocks('#fff4e6','#d63a3a',1,6)},col:['#2b2239','#65597a'],under:hangers(9,(p,q,v,j)=>{const l=.55,A=p(-.03),B=p(.03),C=q(.03,l),D1=q(-.03,l),E=q(0,l+.14);poly([A,B,C,E,D1],'#8d86a0',1.1);if(j%1===0){const [X,Y]=q(-.19,.26),[X1,Y1]=q(.19,.26);line(()=>{g.moveTo(X,Y);g.lineTo(X1,Y1)},3,'#6a6280')}}),
  air:drift({n:8,c:['#ffc9b8'],q:1.1,al:.5})},
// ==== 15 the Twins: a hall of mirrors
15:{bare:1,F:[['#aaa3cf','#7b74a6','#474071'],['#9b93c9','#665e9a','#393264']],veil:'rgba(16,10,50,.14)',top:1.92,tick:'#fff0b8',line:'200,240,255',lock:['#4a4478','#342f58','#1f1b38','#ffd76a'],tc:{dark:['#443b6a','#2e274b','#19142c'],rock:['#bcb7d6','#8c86ab','#58527a']},
  skin(f,n,k){tint(f,n,'#4b437e');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,'#8fb9d8',0);f.path(shut([[x-w*.42,.1],[x+w*.1,.1],[x+w*.42,1.2],[x+w*.42,1.76],[x-w*.05,1.76],[x-w*.42,.6]]),'#b9dcef',0);f.path(shut([[x-w*.42,.95],[x-w*.42,1.25],[x-w*.1,1.76],[x+w*.06,1.76]]),'rgba(255,255,255,.55)',0)})},
  over(f,n){tint(f,n,'rgba(140,120,230,.18)');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,0,4.4);f.rect(x-w*.42,.1,w*.84,1.66,0,2.4,'#ffce57')})},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.05,n,.08,'#e9b645',1.2);row(n,8,(x,j)=>f.path(shut([[x-.07,z+.03],[x,z+.2],[x+.07,z+.03]]),j%2?'#ffe08a':'#cfe9ff',1))},
  tile(i,f,e){f.path(shut([[-e,-e],[0,0],[-e,e]]),'rgba(255,255,255,.15)',0);f.path(shut([[e,-e],[0,0],[e,e]]),'rgba(255,255,255,.15)',0);f.path(shut([[-e,-e],[0,0],[e,-e]]),'rgba(40,20,100,.13)',0);f.path(shut([[-e,e],[0,0],[e,e]]),'rgba(40,20,100,.13)',0)},
  trim:{draw(f,w,l){const h=.03+l*.25;f.rect(0,-h,w,h,'#f3c14e',.8);const m=Math.round(w*4);for(let j=0;j<m;j++){const x=(j+.5)*w/m;f.path(shut([[x-h*.7,-h/2],[x,-h*.08],[x+h*.7,-h/2],[x,-h*.92]]),'#d9f1ff',0)}}},col:['#2a2452','#6a62a0'],under:hangers(9,(p,q,v,j)=>{const l=.25+.45*v,A=p(-.12),B=p(.12),C=q(.05,l),D1=q(-.03,l*.8);poly([A,B,C,D1],'#9cc7e2',1);poly([A,p(0),C,D1],'#d6eefa',0)}),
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
  air:drift({n:18,c:['#d6ee7a','#b9d95a'],q:1.7,up:1,v:.03})},
// ==== 17 the Turnstile: a machine that makes slime. The board is its belt, clean on purpose: bright slime is only on the walls and on the trays that stick
17:{bare:1,F:[['#7ab0ab','#4c8583','#234c50'],['#4a8a8a','#33696b','#1a3f44']],veil:'',top:1.9,tick:'#dff7f0',line:'160,240,80',lock:['#2f5558','#203e42','#11262a','#a8e84a'],fire:['#2f7d1a','#9ee23f','#f2ffc4','150,230,70'],goo:['#cdf460','#9bdf2f','#4c8615','#f6ffd2','#3f7212'],tc:{dark:['#35423d','#222c28','#111715'],rock:['#a3b0aa','#76837d','#4a5551']},
  skin(f,n,k){const w=n/6;for(let i=0;i<6;i++)for(let j=0;j<2;j++){f.rect(i*w,j,w,1,(i+j+k)%2?'#3d7678':'#35696c',1.3);for(const x of [.07,w-.07])for(const y of [.08,.92])f.dot(i*w+x,j+y,.026,'#9cc9c4',.7)}},
  // three pipes on every wall, and what comes out of them
  over(f,n,k){row(n,3,(x,j)=>{const z=1.28+.12*((j+k)%2),q=.2,u=w=>.02*sin(t*1.5+w+j*2);f.path(()=>{g.moveTo(x-q*.8,z);for(const y of [.9,.5,.2])g.lineTo(x-q*.62+u(y*9),y);g.quadraticCurveTo(x-q*.7,.1,x-q*2,0);g.lineTo(x+q*2,0);g.quadraticCurveTo(x+q*.7,.1,x+q*.62+u(2),.2);for(const y of [.5,.9])g.lineTo(x+q*.62+u(y*7),y);g.lineTo(x+q*.8,z);g.closePath()},'#93d62c',1.6);
      for(let i=0;i<3;i++){const y=z-((t*.22+i/3+j*.2)%1)*z;f.path(()=>g.ellipse(x-q*.22,y,.035,.12,0,0,7),'rgba(240,255,190,.75)',0)}
      f.dot(x,z,q*1.45,'#1c3f44',1.5);f.dot(x,z,q*1.35,'#8fbdb9',1.2);f.dot(x,z,q,'#17343a',1.4);f.path(()=>{g.arc(x,z,q*.96,pi*1.0,pi*2);g.closePath()},'#b4ec48',0);for(let i=0;i<6;i++)f.dot(x+q*1.18*cos(i*pi/3+.5),z+q*1.18*sin(i*pi/3+.5),.02,'#e4f6f2',.6)})},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#9bdf2f',.34,3),
  // the arrows roll the way the sticky line goes
  tile(i,f,e){const u=(t*.35)%1;f.path(()=>g.rect(-e,-e,e*2,e*2),'#6fa5a1',0);g.save();f.path(()=>g.rect(-e,-e,e*2,e*2),0,0);g.clip();for(let j=-2;j<5;j++)f.rect(-e,-e+(j+u)*e/2,e*2,.035,'rgba(28,72,76,.38)',0);for(let j=-1;j<3;j++){const y=-e+(j+u)*e;for(const x of [-.45,.45])f.path(shut([[x-.09,y],[x,y+.1],[x+.09,y],[x+.09,y+.07],[x,y+.17],[x-.09,y+.07]]),'#e6fff4',.7)}g.restore();f.path(()=>g.rect(-e,-e,e*2,e*2),0,1.2)},
  side(f,w,h,k,c,v){f.rect(0,h-.3,w,.3,c('#234449','#142c32'),1.4);const m=6;for(let j=0;j<m;j++)f.rect((j+.2)*w/m,h-.23,w/m*.6,.13,c('#6fa5a1','#3f6e6f'),.9);
    f.rect(0,0,w,h-.3,c('#5b9693','#2f5f62'),0);for(const y of [.2,.54]){f.path(()=>g.roundRect(.14,y,w-.28,.22,.11),c('#3f7577','#1f474c'),1.3);f.path(()=>g.roundRect(.18,y+.11,w-.36,.07,.035),c('#8fc4be','#4c8583'),0)}for(const x of [.07,w-.07])for(const y of [.09,h-.4])f.dot(x,y,.032,c('#c6e8e2','#6fa5a1'),.9)},
  trim:{draw:blocks('#1d3b40','#6fa5a1',0,9)},col:['#1c2623','#4e5d58'],
  air:drift({n:9,c:['#c9f76a'],q:1.6,up:1,v:.04,al:.6})},
// ==== 18 the Checkerboard. Dark squares have the odd signs, light ones the even
18:{F:[['#a99cae','#7b6d84','#473c52'],['#8f7f9a','#5f5070','#352a45']],veil:'rgba(20,8,34,.16)',top:1.86,tick:'#ffdf8a',line:'255,240,214',lock:['#5b3340','#40212c','#261118','#f3d9b8'],tc:{dark:['#43304a','#2c1c33','#170d1c'],rock:['#c3b7bd','#94868f','#5e5060']},
  skin(f,n,k){const m=10,w=n/m;for(let i=0;i<m;i++)for(let j=0;j<6;j++)f.rect(i*w,j*w,w,w,(i+j)%2?'#6d5a80':'#a898ae',.6)},
  over(f,n){f.rect(0,0,n,.1,'#a8354a',1.2);f.rect(0,.1,n,.05,'#f0c55c',.8)},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.06,n,.09,'#f3e6d2',1.2);row(n,9,(x,j,w)=>j%2||f.rect(x-w*.5,z+.03,w,.17,'#f3e6d2',1.2))},
  tile(i,f,e){const lt=(i%a.nx()+(i/a.nx()|0))%2;f.rect(-e,-e,e*2,e*2,lt?'#d9cbb8':'#6a5878',1);f.rect(-e+.06,-e+.06,e*2-.12,e*2-.12,0,1,lt?'rgba(120,90,100,.5)':'rgba(230,215,240,.35)')},
  trim:{draw:blocks('#f3e6d2','#3b2947',0,8)},col:['#2d1f3a','#6d5a80'],under(k,q,w,n,z){for(let r1=0;r1<4;r1++)for(let j=0;j<9;j++){const m=1-r1*.09,u0=(j/9*n-w)*m,u1=((j+1)/9*n-w)*m,h=.16;poly([q(u0,z-r1*h),q(u1,z-r1*h),q(u1,z-(r1+1)*h),q(u0,z-(r1+1)*h)],(j+r1)%2?'#e4d6c4':'#46334f',.8)}},
  air:drift({n:7,c:['#ffe9c4'],q:1.1,al:.5,up:1,v:.03})},
// ==== 19 the Weaver: everything spun in
19:{wear:1,F:[['#8f86a8','#645b7d','#393150'],['#6f6590','#4a4168','#292240']],veil:'rgba(14,8,34,.2)',H:.98,tick:'#f3ecff',line:'235,225,255',lock:['#463b62','#312847','#1b152b','#d9ccff'],tc:{dark:['#41345a','#2b213f','#171024'],rock:['#b3abc6','#857c9b','#544c6b']},
  skin:(f,n,k)=>bricks(f,n,k,'#7c7299','#342b4d'),
  over(f,n,k){tint(f,n,'rgba(190,170,240,.10)');const c='rgba(245,238,255,.7)';web(f,0,1.95,-pi/2,0,1.15,c,5,6);web(f,n,1.95,pi,pi*1.5,1.15,c,5,6);web(f,k%2?0:n,0,k%2?0:pi/2,k%2?pi/2:pi,.7,c,4,4)},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{ln(f,()=>{g.moveTo(x0,z+.02);g.quadraticCurveTo((x0+x1)/2,z-.22,x1,z+.02)},2,'#f3ecff');if((j+k)%2){const x=(x0+x1)/2,l=.25+.3*rnd(j+k*4),o=.03*sin(t+j);ln(f,pathOf([[x,z-.1],[x+o,z-.1-l]]),1.3,'#f3ecff');f.dot(x+o,z-.13-l,.055,'#e9ddff',1)}})},
  tile(i,f,e,v){const c='rgba(245,238,255,.42)';web(f,(i%2?-1:1)*e,(i%3?-1:1)*e,(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi)),(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi))+pi/2,.5,c,3,3)},
  trim:{draw:scallops('#f6f0ff')},col:['#241a38','#5a4e78'],under:hangers(10,(p,q,v,j)=>{const l=.25+.65*v,o=.02*sin(t+j),A=p(0),C=q(o,l);line(()=>{g.moveTo(...A);g.lineTo(...C)},1.5,'rgba(240,230,255,.8)');shape(()=>g.arc(...C,s*.04,0,7),j%3?'#e4d8ff':'#b58cff',1)}),
  air:drift({n:9,c:['#efe6ff','#c9a8ff'],q:1.4,v:.03,al:.7})},
// ==== 20 the Jester: nothing stays where it was. Diamonds in dark stone, thrown about, no two walls alike
20:{bare:1,F:[['#9b8389','#6e5961','#3f3038'],['#6a4a55','#4b323d','#2b1b24']],veil:'rgba(26,6,18,.12)',H:.98,tick:'#f0c98a',line:'240,190,130',lock:['#4f3340','#37222d','#1e1118','#e0b070'],tc:{dark:['#4a3040','#321e2b','#1a0e16'],rock:['#b9a9ab','#8b797d','#584a50']},
  skin(f,n,k){tint(f,n,'#3a2530');const m=4,w=n/m,h=.56;for(let y=0;y<9;y++)for(let x=-1;x<=m;x++){const X=(x+(y%2?.5:0)+.5)*w,Z=y*h/2,v=rnd(x*7+y*13+k*5),L=[[X-w/2,Z],[X,Z+h/2],[X+w/2,Z],[X,Z-h/2]].map(([a1,b])=>[Math.max(0,Math.min(n,a1)),b]);f.path(shut(L),GEM[v*GEM.length|0],1.2);
    if(v>.8){const c=.5;f.path(shut([[X-w/2*c,Z],[X,Z+h/2*c],[X+w/2*c,Z],[X,Z-h/2*c]].map(([a1,b])=>[Math.max(0,Math.min(n,a1)),b])),0,1.4,'#d9a868')}}},
  over(f,n){tint(f,n,'rgba(40,14,34,.12)')},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z)=>ln(f,pathOf([[x0,z],[x1,z]]),2.6,'#d9a868'))},
  // one diamond in each square, every one turned its own way
  tile(i,f,e,v){const w=(v-.5)*1.6,p=(r1,o)=>[r1*cos(w+o),r1*sin(w+o)];f.path(shut([p(e*.94,0),p(e*.62,pi/2),p(e*.94,pi),p(e*.62,-pi/2)]),['rgba(130,38,62,.4)','rgba(36,88,98,.4)','rgba(84,48,104,.4)'][i%3],0);ln(f,shut([p(e*.94,0),p(e*.62,pi/2),p(e*.94,pi),p(e*.62,-pi/2)]),1.2,'rgba(240,200,140,.4)')},
  trim:{draw(f,w,l){const m=Math.max(3,Math.round(w*5)),q=w/m,h=.03+l*.4;for(let j=0;j<m;j++)f.path(shut([[j*q,-h],[(j+.5)*q,-h*.15],[(j+1)*q,-h],[(j+.5)*q,-h*1.85]]),GEM[(j*2)%GEM.length],.7)}},col:['#281621','#5c3f4b'],
  under:hangers(9,(p,q,v,j)=>{const l=.3+.5*v;poly([q(-.1,l*.35),q(0,0),q(.1,l*.35),q(0,l)],GEM[(j*2+1)%GEM.length],1.1);poly([q(-.1,l*.35),q(0,0),q(0,l)],'rgba(255,225,190,.16)',0)}),
  air:drift({n:9,c:['#f0c98a','#e6a0ac'],q:1.2,up:1,v:.03,al:.55})},
// ==== 21 the Thorn: dark stems grown through rose stone, every one of them pointed
21:{bare:1,F:[['#b98a92','#8a5c68','#4d2c3a'],['#7c4453','#582d3c','#331823']],veil:'rgba(36,4,16,.14)',H:.98,tick:'#ffd0d8',line:'255,130,150',lock:['#552a38','#3b1b27','#210d15','#ff9cb0'],fire:['#a8204a','#ff6d84','#ffe6e4','255,90,120'],tc:{dark:['#47293a','#2f1826','#180a13'],rock:['#c4a5ab','#94747d','#5e4450']},
  skin:(f,n,k)=>bricks(f,n,k,'#8a4c5c','#431f2d'),
  over(f,n,k){tint(f,n,'rgba(60,8,28,.22)');for(let j=0;j<3;j++)stem(f,u=>[u*n,.28+j*.58+.2*sin(u*7+j*2.1+k)],22,.05,j+k*3)},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{for(let i=0;i<3;i++){const w=(x1-x0)/3,x=x0+(i+.5)*w,h=.13+.15*rnd(j*3+i+k*5);f.path(()=>{g.moveTo(x-w*.42,z);g.quadraticCurveTo(x-w*.05,z+h*.4,x+w*.12,z+h);g.quadraticCurveTo(x+w*.22,z+h*.35,x+w*.42,z);g.closePath()},i%2?'#d9657f':'#b8405f',1.1)}})},
  // a ring of thorns cut into each square, pointing outwards
  tile(i,f,e,v){for(let j=0;j<4;j++){const w=j*pi/2+pi/4,p=(r1,o)=>[r1*cos(w+o),r1*sin(w+o)];f.path(()=>{g.moveTo(...p(e*.9,-.2));g.quadraticCurveTo(...p(e*1.02,-.02),...p(e*1.3,.03));g.quadraticCurveTo(...p(e*1.04,.12),...p(e*.9,.2));g.closePath()},'rgba(70,18,40,.42)',0)}},
  trim:{top:'#d9657f',draw:(f,w,l)=>{const m=Math.max(4,Math.round(w*6)),q=w/m,e=.03+l*.15;f.path(()=>{g.moveTo(0,0);g.lineTo(w,0);for(let j=m;j>0;j--){const b=j*q;g.lineTo(b,-e);g.quadraticCurveTo(b-q*.4,-e*1.2,b-q*.6,-e-l*1.1);g.quadraticCurveTo(b-q*.75,-e*1.2,b-q,-e)}g.closePath()},'#c14a68',.8)}},col:['#2a0f1b','#6d3446'],
  under:hangers(9,(p,q,v,j)=>{const l=.3+.55*v,A=p(-.09),B=p(.09),C=q(.07*(j%2?1:-1),l),M=q(0,l*.45);shape(()=>{g.moveTo(...A);g.quadraticCurveTo(M[0]-s*.05,M[1],...C);g.quadraticCurveTo(M[0]+s*.06,M[1],...B);g.closePath()},j%3?'#5a2438':'#b8405f',1.1)}),
  // a few huge thorns that come in from the edges, slowly up and down in turns, like the ones on the board
  air:drift({n:9,c:['#ff9cb0','#ffd0d8'],q:1.4,v:.03,al:.6})}
};
// every function starts with the room as it's drawn now (its size, its angle, the time)
for(const R of Object.values(ROOMS))for(const k of ['skin','over','eaves','tile','drift','under','air','side','wallSide','wallTop'])if(R[k]){const f=R[k];R[k]=(...l)=>{sync();return f(...l)}}
return {ROOMS,trim(k,x,y,hx,hy,z,l,seed=0){sync();trimOf(ROOMS[k].trim,x,y,hx,hy,z,l,seed)}}};
