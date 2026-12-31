// The room is the boss (Dec 26 2026): while you fight a boss, its room takes over the one you're in. Looks only; the rules are in index.html,
// the drawing of the room itself in room.js. a = what room.js lends. Rooms are numbered from 7 (0–5 are the six rooms, 6 is the plain one);
// the page's MOOD says which boss has which. The coins never change, and a tray keeps its shape: that's what you read.
// A room is one row in ROOMS:
//   F: stone of floor and walls, [top, right, left] each · veil, H (wall height), top (a level wall) · tick: marks of an empty spot
//   tc, fire, jade: what obstacles, stone trays, flames and the snake are made of · lock: a closed spot · line: the edge of the change as it creeps in
//   wear: the trim also goes on trays, obstacles and padlocks · bare: nothing hangs on the walls
//   side(f,w,h,k,c,v,at): the side of a plain block (at = column + row), only the room's material, never a picture · goo: its slime · hid: its face-down coins · dim: no torch
//   wallSide, wallTop: its fences, on the side and on top, or plank: two colours for the usual ones
//   suit: the colours of its obstacles, by kind ('*' = all): deep, mid, lip, pale = [light side, dark side], iron = the solid parts, deco = what's drawn on the block's side as well
//   skin(f,n,k): the wall itself · over: on top of what hangs there · eaves(f,n,k,HH): along the top · tile(i,f,e,v,F): one square of floor
//   drift(i,f): under a pile · trim: the near edges of trays and floor · under: the block below · air: what floats by
// What's behind it all is the page's own (backdrop.js)
window.makeBossRooms=a=>{
const {P,SIDES,poly,shape,plane,floorPlane,ln,pathOf,shut,rnd,wg,mix,bricks,pulse}=a,pi=Math.PI,cos=Math.cos,sin=Math.sin;
let g,s,W,H,tm,t,d,clk; // t = seconds, still with reduced motion
const sync=()=>{({g,s,W,H,tm,t,d,clk}=a.vars())};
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
const line=(p,w,c)=>{g.beginPath();p();g.strokeStyle=c;g.lineWidth=w;g.stroke()};
// what floats through the air: n of them, colours c, up or down, shape
const drift=o=>()=>{for(let k=0;k<o.n;k++){const v=(o.v||.05)*(1+rnd(k)),u0=(tm*v+rnd(k+20))%1,u=o.up?1-u0:u0,X=((rnd(k+40)+.05*sin(tm*.8+k)+1)%1)*W,Y=u*H,q=(o.q||1.4)*(.7+rnd(k+5));g.globalAlpha=(o.al||.8)*sin(u*pi);g.fillStyle=o.c[k%o.c.length];g.save();g.translate(X,Y);g.beginPath();g.arc(0,0,q,0,7);g.fill();g.restore()}g.globalAlpha=1};
const tint=(f,n,c)=>f.rect(0,0,n,2.4,c,0);
const crack=(f,l,w=1.4,c='rgba(20,10,20,.4)')=>ln(f,pathOf(l),w,c);
const hexAt=(f,x,y,r,c,w=1,col)=>f.path(ring6(x,y,r),c,w,col), ring6=(x,y,r)=>()=>{for(let k=0;k<6;k++)g[k?'lineTo':'moveTo'](x+r*cos(k*pi/3),y+r*sin(k*pi/3));g.closePath()};
// a fern of frost growing from (x,y)
const fern=(f,x,y,w,l,c='rgba(240,252,255,.75)')=>ln(f,()=>{const X=cos(w),Y=sin(w);g.moveTo(x,y);g.lineTo(x+X*l,y+Y*l);for(let k=1;k<5;k++){const u=k*l*.2,b=(1-k*.18)*l*.36;for(const e of [-1,1]){g.moveTo(x+X*u,y+Y*u);g.lineTo(x+X*u+cos(w+e*.95)*b,y+Y*u+sin(w+e*.95)*b)}}},1.3,c);
const mushroom=(f,x,y,q,c)=>{f.path(()=>{g.moveTo(x-q*.25,y);g.lineTo(x-q*.16,y+q*.8);g.lineTo(x+q*.16,y+q*.8);g.lineTo(x+q*.25,y);g.closePath()},'#e4d8b8',1);f.path(()=>{g.moveTo(x-q*.7,y+q*.7);g.bezierCurveTo(x-q*.7,y+q*1.7,x+q*.7,y+q*1.7,x+q*.7,y+q*.7);g.closePath()},c,1.1);f.dot(x-q*.2,y+q*1.1,q*.12,'#f5ecd0',0);f.dot(x+q*.25,y+q*.95,q*.09,'#f5ecd0',0)};
const web=(f,x,y,w0,w1,R,c,n=5,m=5)=>{const at=(j,q)=>[x+q*cos(w0+(w1-w0)*j/n),y+q*sin(w0+(w1-w0)*j/n)];ln(f,()=>{for(let j=0;j<=n;j++){g.moveTo(x,y);g.lineTo(...at(j,R))}for(let k=1;k<=m;k++)for(let j=0;j<n;j++){const q=R*k/m*.95;g.moveTo(...at(j,q));g.quadraticCurveTo(...at(j+.5,q*.84),...at(j+1,q))}},1.2,c)};

// an upright copper pipe, or a green one
const pipe=(f,x,z0,z1,w,old)=>{f.rect(x-w,z0,w*2,z1-z0,old?'#4f786e':'#a9663f',1.1);f.rect(x-w*.62,z0,w*.5,z1-z0,old?'#83ab9f':'#dc9a6c',0);f.rect(x+w*.5,z0,w*.42,z1-z0,'rgba(20,10,20,.24)',0)};
const GEM=['#c93f66','#2f96a0','#8250c8','#d29a40','#a83355','#277a84'];

// a thorny stem along at(u), u from 0 to 1: m thorns, w = half its thickness
const stem=(f,at,m,w,seed)=>{const go=()=>{for(let j=0;j<=30;j++)g[j?'lineTo':'moveTo'](...at(j/30))};for(let j=0;j<m;j++){const u=(j+.5)/m,[x,y]=at(u),[X,Y]=at(u+.01),o=Math.atan2(Y-y,X-x)+(j%2?1:-1)*(pi/2-.35),q=.06,l=.15+.07*rnd(j+seed*9),c=Math.cos(o),e=Math.sin(o);f.path(()=>{g.moveTo(x-e*q,y+c*q);g.lineTo(x+c*l,y+e*l);g.lineTo(x+e*q,y-c*q);g.closePath()},j%3?'#d9657f':'#f08a9c',1)}
  ln(f,go,s*w*2+3,'#1c0d24');ln(f,go,s*w*2,'#4f8a54');ln(f,go,s*w*.6,'#9ccf86')};

// bricks on a side or a square w × h: m courses, every joint lines up with the block next to it. pick(row, brick) = its colour
const courses=(f,x0,y0,w,h,m,pick,mortar,lw=1.6)=>{const q=h/m;f.rect(x0,y0,w,h,mortar,0);for(let r1=0;r1<m;r1++){const l=r1%2?[0,.25,.75,1]:[0,.5,1];for(let j=0;j<l.length-1;j++){const o=w*.018;f.rect(x0+l[j]*w+(l[j]?o:0),y0+r1*q+o,(l[j+1]-l[j])*w-(l[j]?o:0)-(l[j+1]<1?o:0),q-o*2,pick(r1,j),lw*.5)}}};
// layers across a side, one over the other from the top one down: [height, how wavy, colour]. They meet the ones next door
const strata=(f,w,l)=>{for(const [y,o,c] of l)f.path(()=>{g.moveTo(0,0);g.lineTo(0,y);g.quadraticCurveTo(w*.25,y+o*2,w*.5,y);g.quadraticCurveTo(w*.75,y-o*2,w,y);g.lineTo(w,0);g.closePath()},c,0)};
// draws inside w × h only
const boxed=(f,w,h,fn)=>{g.save();f.path(()=>g.rect(0,0,w,h),0,0);g.clip();fn();g.restore()};
// iron that has cracked with the heat: a dark edge, orange, and white-hot inside
const hot=(f,l,q=1)=>{const u=.75+.25*sin(t*1.3+l[0][0]*5);ln(f,pathOf(l),7*q,'rgba(20,6,10,.8)');ln(f,pathOf(l),4.4*q,mix('#c2331a','#ff6a24',u));ln(f,pathOf(l),1.7*q,'#ffd873')};
// a crater: a dark bowl with a light far edge
const crater=(f,x,y,q,sq,dk,lt)=>{f.path(()=>g.ellipse(x,y,q,q*sq,0,0,7),lt,0);f.path(()=>g.ellipse(x+q*.07,y+q*sq*.1,q*.86,q*sq*.84,0,0,7),dk,0)};
// a big moon in the night, u = how far through its phases (0 = new, .5 = full)
const fullMoon=(f,x,y,q,u)=>{u=((u%1)+1)%1;wg(x,y,q*2.6,'250,236,190',.1+.4*(1-Math.abs(u-.5)*2));f.dot(x,y,q*1.06,'#11122e',1.2);const c=cos(u*2*pi),e=u<.5?1:-1;if(u>.03&&u<.97){g.save();f.path(()=>{g.ellipse(x,y,q,q,0,-pi/2*e,pi/2*e,e<0);g.ellipse(x,y,Math.abs(c)*q,q,0,pi/2*e,-pi/2*e,(c>0)===(e>0));g.closePath()},'#fbf0cd',0);g.clip();
  for(const [a1,b,r1] of [[-.35,.3,.24],[.3,.42,.16],[.12,-.3,.3],[-.5,-.35,.14],[.62,-.02,.15]])f.dot(x+a1*q,y+b*q,r1*q,'rgba(196,172,140,.55)',0);g.restore()}};

// a brass wheel cut flat: teeth, a lighter rim and a hub. a0 = how far it has turned
const cut=(f,x,y,q,n,a0,c1,c2,hole)=>{f.path(()=>{for(let i=0;i<n*4;i++){const o=a0+i/(n*4)*pi*2,m=i%4<2?q:q*.8;g[i?'lineTo':'moveTo'](x+m*cos(o),y+m*sin(o))}g.closePath()},c1,1.3);f.dot(x,y,q*.6,c2,.8);f.dot(x,y,q*.38,hole,.8);f.dot(x,y,q*.15,c2,.6);for(let i=0;i<4;i++){const o=a0+i*pi/2;ln(f,pathOf([[x+q*.12*cos(o),y+q*.12*sin(o)],[x+q*.46*cos(o),y+q*.46*sin(o)]]),3.2,c2)}};
const wheel=(f,x,y,q,n,a0,b)=>cut(f,x,y,q,n,a0,b?'#b07c32':'#7280bd',b?'#d9a348':'#93a1dc','#222a54');
// the tower's dial: gold is the time that's left, and the hand comes back to the top at the next deal
const dial=(f,x,y,q)=>{const o=pi/2-clk*pi*2,hot1=clk>.7;f.dot(x,y,q*1.16,'#b07c32',1.8);f.dot(x,y,q,'#f7edd2',1.2);
  if(clk<.995)f.path(()=>{g.moveTo(x,y);g.arc(x,y,q*.8,pi/2,o+pi*2,false);g.closePath()},hot1?'#ef8a72':'#f2c866',0);
  for(let j=0;j<12;j++){const w=j*pi/6,l=j%3?.86:.76;ln(f,pathOf([[x+q*l*cos(w),y+q*l*sin(w)],[x+q*.95*cos(w),y+q*.95*sin(w)]]),j%3?2:3.6,'#2a3360')}
  ln(f,pathOf([[x-q*.14*cos(o),y-q*.14*sin(o)],[x+q*.72*cos(o),y+q*.72*sin(o)]]),6,'#232b58');f.dot(x,y,q*.1,'#b07c32',1.2)};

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
  air:drift({n:22,c:['#fff'],q:1.5,al:.85}),
  bare:1,
  side(f,w,h,k,c,v){strata(f,w,[[h*.7,.05,c('#8fcbe8','#4f8fb8')],[h*.4,.06,c('#68aeda','#37749f')],[h*.16,.04,c('#4a8fc0','#275c86')]]);
    for(const [x,y,l] of [[.2,h*.62,.5],[.62,h*.86,.42],[.44,h*.34,.4]]){const X=(v+k)%2?w-x:x,q=(v+k)%2?-1:1;f.path(shut([[X,y],[X+.09*q,y],[X+(.09+l*.42)*q,y-l],[X+l*.42*q,y-l]]),'rgba(255,255,255,.32)',0)}
    const X=(v+k)%2?w*.72:w*.3;crack(f,[[X,h],[X-.07,h*.8],[X+.05,h*.64],[X-.04,h*.46]],1.6,c('#f4fdff','#bfe4f5'));crack(f,[[X+.05,h*.64],[X+.19,h*.54]],1.3,c('#f4fdff','#bfe4f5'))}},
// ==== 8 the Miser: a vault
8:{F:[['#c59a48','#956c2a','#573b17'],['#c89a45','#8f6527','#573813']],veil:'rgba(60,24,0,.08)',top:1.9,tick:'#ffe9a0',line:'255,214,110',lock:['#5d4420','#432f14','#2a1c0a','#e9b94e'],tc:{dark:['#54381f','#3a2412','#221308'],rock:['#c0a77e','#94794f','#614b2c']},
  skin(f,n,k){const h=.4;f.rect(0,0,n,2.4,'#6b4715',0);for(let r1=0;r1<5;r1++)for(let j=-1;j<n/.8;j++){const x=Math.max(0,j*.8+(r1%2)*.4),x1=Math.min(n,(j+1)*.8+(r1%2)*.4),z=r1*h,v=rnd(r1*9+j*4+k*5);if(x1<=x+.1)continue;const o=.026;f.path(shut([[x+.01,z+.02],[x1-.01,z+.02],[x1-o,z+h*.7],[x+o,z+h*.7]]),['#d9a53d','#c48f2f','#e0ae48','#b9842a'][v*4|0],1.2);f.path(shut([[x+o,z+h*.7],[x1-o,z+h*.7],[x1-o*1.5,z+h*.95],[x+o*1.5,z+h*.95]]),'#ffe093',1);if(v>.6)f.path(shut([[x+.12,z+.05],[x+.2,z+.05],[x+.26,z+h*.66],[x+.18,z+h*.66]]),'rgba(255,246,205,.8)',0)}},
  over(f,n){tint(f,n,'rgba(120,70,10,.05)');for(const x of [.12,n-.12]){f.rect(x-.09,0,.18,2,'#6b4c22',1.4);for(let z=.15;z<1.9;z+=.29)f.dot(x,z,.035,'#f0c860',.9)}f.rect(0,0,n,.16,'#6b4c22',1.3)},
  eaves(f,n,k,HH){const z=HH[0];row(n,15,(x,j,w)=>{const h=1+(rnd(j+k*9)*3|0);for(let i=0;i<h;i++)f.path(()=>g.ellipse(x+(rnd(j*3+i)-.5)*.04,z+.03+i*.05,w*.56,.045,0,0,7),i===h-1?'#ffd95e':'#e0a52f',.9)})},
  tile(i,f,e){const a1=i%2;for(let j=0;j<3;j++){const y=-e+j*e*2/3,q=e*2/3;for(const [x0,x1] of (j+a1)%2?[[-e,-e*.5],[-e*.5,e*.5],[e*.5,e]]:[[-e,0],[0,e]]){f.rect(x0,y,x1-x0,q,['#c99d4a','#c0923f','#d2a856'][(j+i+(x0>0))%3],1);f.rect(x0+.05,y+q-.07,x1-x0-.1,.025,'rgba(255,232,160,.6)',0)}}},
  trim:{draw:beads(['#ffd257'],7)},col:['#3f2a12','#8d6a34'],under:hangers(7,(p,q,v,j)=>{const l=.25+.45*v;for(let i=0;i<4;i++){const [X,Y]=q(0,l*i/4+.06);shape(()=>g.ellipse(X,Y,s*(i%2?.022:.04),s*.045,0,0,7),0,2,'#d9a53d')}const [X,Y]=q(0,l+.12);shape(()=>g.ellipse(X,Y,s*.09,s*.09,0,0,7),'#f5c04a',1.2);shape(()=>g.rect(X-s*.025,Y-s*.025,s*.05,s*.05),'#5b3c14',0)}),
  air:drift({n:12,c:['#ffe08a','#fff6cf'],q:1.4,up:1,v:.03}),
  bare:1,
  side(f,w,h,k,c,v){const m=3,q=h/m;f.rect(0,0,w,h,c('#7a5218','#472f10'),0);for(let r1=0;r1<m;r1++)for(const [x0,x1] of r1%2?[[0,.5],[.5,1]]:[[0,1]]){const a1=x0*w+.015,b=x1*w-.015,y=r1*q+.02,t1=y+q-.03,o=.028,z=(r1+(x0>0)+v)%2,m1=y+(t1-y)*.72;
    f.path(shut([[a1,y],[b,y],[b-o,m1],[a1+o,m1]]),z?c('#e2ab40','#976a22'):c('#cd9632','#855a1c'),1.3);f.path(shut([[a1+o,m1],[b-o,m1],[b-o*1.5,t1],[a1+o*1.5,t1]]),c('#ffe496','#c99a44'),1.1);const e=(b-a1)*.24,X=(a1+b)/2;f.rect(X-e,y+q*.2,e*2,q*.26,c('#b98328','#704b14'),.9);f.path(shut([[a1+.1,y+.03],[a1+.16,y+.03],[a1+.2,m1-.03],[a1+.14,m1-.03]]),c('#ffe7a0','#d2a24a'),0)}}},
// ==== 9 the Beekeeper: inside the hive
9:{F:[['#cf9a4c','#a26f2b','#6b4316'],['#dfa544','#a5701f','#6a420f']],veil:'rgba(60,24,0,.2)',H:.98,tick:'#fff0b0',line:'255,196,70',lock:['#6d471c','#4e3012','#321d0a','#ffcf6a'],tc:{dark:['#5e3a1e','#422510','#271407'],rock:['#c7a877','#9b7a4a','#664b28']},
  skin(f,n,k){tint(f,n,'#8a5716');for(let i=0;i<n/.3+1;i++)for(let j=0;j<7;j++){const x=i*.3,y=j*.346+(i%2)*.173,v=rnd(i*5+j*13+k*3);hexAt(f,x,y,.185,v>.8?'#ffc63e':v>.55?'#e29a28':v>.2?'#b9771d':'#6b400d',1.1);if(v>.8)hexAt(f,x-.02,y+.03,.1,'#ffe07a',0)}},
  over(f,n){tint(f,n,'rgba(255,170,40,.12)');wg(n*.3,.8,1,'255,180,60',.25)},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#ffb92e',.42),
  tile(i,f,e){for(const [x,y] of [[-.38,-.38],[.38,-.38],[-.38,.38],[.38,.38]])hexAt(f,x,y,.15,(i+(x>0))%2?'rgba(255,205,90,.5)':'rgba(90,50,10,.28)',.7)},
  trim:{top:'#f2b640',draw:drips('#ffbe38')},col:['#4a2c0c','#9a6a22'],under:hangers(8,(p,q,v,j)=>{const l=.2+.55*v,A=p(-.09),B=p(.09),C=q(0,l),w=s*.055;shape(()=>{g.moveTo(...A);g.lineTo(...B);g.bezierCurveTo(B[0]-w,B[1]+w,C[0]+w,C[1]-w*3,C[0]+w,C[1]);g.arc(C[0],C[1],w,0,pi);g.bezierCurveTo(C[0]-w,C[1]-w*3,A[0]+w,A[1]+w,...A);g.closePath()},j%2?'#ffbe38':'#e8961f',1)}),
  air:drift({n:14,c:['#ffe08a','#ffc24d'],q:1.6,up:1,v:.03}),
  bare:1,
  side(f,w,h,k,c,v){boxed(f,w,h,()=>{f.rect(0,0,w,h,c('#7d4d12','#4a2b0a'),0);const q=.19;for(let i=0;i<5;i++)for(let j=-1;j<5;j++){const x=i*q*1.5,y=j*q*1.732+(i%2)*q*.866,z=rnd(v+i*5+j*11+k*3);hexAt(f,x,y,q*.93,z>.72?c('#ffc244','#c27f1e'):z>.3?c('#d08c26','#865212'):c('#a4681a','#64390c'),1.1);if(z>.72)hexAt(f,x-.02,y+.03,q*.5,c('#ffdf82','#e0a13c'),0)}})}},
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
        H=.19*u,C=.105*u,z1=z+H,z2=z1+C,box=(b,h1,v0,v1,col,top,end)=>{poly([at(q-h1,b,v0),at(q+h1,b,v0),at(q+h1,b,v1),at(q-h1,b,v1)],col,1.3);const e=q+h1*near1;poly([at(e,b,v0),at(e,-b,v0),at(e,-b,v1),at(e,b,v1)],end,1.3);if(top)poly([at(q-h1,b,v1),at(q+h1,b,v1),at(q+h1,-b,v1),at(q-h1,-b,v1)],top,1.3)};
      box(to,hw,z,z1,'#a5413f','','#74272c');const m=z+H*.5;line(()=>{g.moveTo(...at(q-hw,to,m));g.lineTo(...at(q+hw,to,m));g.moveTo(...at(q,to,z));g.lineTo(...at(q,to,m))},1.4,'#f3d6b6');box(to*1.5,hw+.004,z1,z2,'#f1d9bf','#fffaf0','#cdb0a4')}},
  trim:{draw:blocks('#f6dfc4','#c4603f',0,8)},col:['#4b2620','#9c5a46'],
  air:drift({n:10,c:['#e8cdb4'],q:1.2,al:.5})},
// ==== 11 the Vise: an iron press
11:{F:[['#8fa8d0','#5d759f','#324566'],['#77849a','#4c586c','#2b3442']],veil:'rgba(10,12,24,.2)',top:1.9,tick:'#ffc94a',line:'255,190,70',lock:['#3d4756','#2a323f','#191f29','#ffb83d'],tc:{dark:['#3f4754','#292f3a','#161a22'],rock:['#a9b4c2','#7c8898','#4f5968']},
  skin(f,n,k){const w=n/5;for(let i=0;i<5;i++)for(let j=0;j<2;j++){const z=j*.95;f.rect(i*w,z,w,.95,(i+j+k)%2?'#5f6c82':'#546176',1.3);for(const x of [.07,w-.07])for(const y of [.08,.87])f.dot(i*w+x,z+y,.028,'#a3afc2',.7)}},
  over(f,n){for(const z of [1.02])boxed(f,n,3,()=>{f.rect(0,z,n,.34,'#ffbd3a',1.6);for(let x=-.4;x<n;x+=.44)f.path(shut([[x,z],[x+.22,z],[x+.5,z+.34],[x+.28,z+.34]]),'#20242e',0);f.rect(0,z,n,.34,0,1.6)})},
  eaves(f,n,k,HH){const z=HH[0],o=.09*pulse(1.1);row(n,4,(x,j,w)=>{f.rect(x-w*.1,z-.16,w*.2,.12,'#c3cedd',1);f.path(shut([[x-w*.4,z-.14-o],[x+w*.4,z-.14-o],[x+w*.4,z-.38-o],[x+w*.28,z-.48-o],[x-w*.28,z-.48-o],[x-w*.4,z-.38-o]]),j%2?'#7f93b8':'#94a9cf',1.6);f.rect(x-w*.4,z-.22-o,w*.8,.08,'#cfdcf2',.9)});f.rect(0,z-.12,n,.22,'#a3b5d6',1.6);row(n,12,x=>f.dot(x,z-.01,.03,'#eef4ff',.8))},
  tile(i,f,e){for(let x=-3;x<4;x++)for(let y=-3;y<4;y++)if((x+y)%2===0){const X=x*.17,Y=y*.17,u=(x+30)%4<2?1:-1;crack(f,[[X-.04,Y-.04*u],[X+.04,Y+.04*u]],1.8,'rgba(220,230,245,.30)')}},
  trim:{draw:blocks('#ffbd3a','#20242e',1,7)},col:['#252c38','#5c687a'],under(k,q,w,n,z){for(let i=0;i<6;i++){const m=.5-i*.055,z0=z-.02-i*.13;poly([q(-w*m*1.1,z0),q(w*m*1.1,z0+.05),q(w*m*1.1,z0-.05),q(-w*m*1.1,z0-.1)],i%2?'#76849a':'#a5b1c3',1.1)}},
  air:drift({n:9,c:['#ffd27a','#ff9a4a'],q:1.1,v:.08}),
  bare:1,
  suit:{narrow:{deep:['#8a3212','#54200f'],mid:['#ff8038','#c44f1f'],lip:['#ffc79a','#e08a58'],pale:['#fff3df','#cdb0a4'],coin:[['#5d7396','#415779','#24324c','#9db4d8'],['#5d7396','#7089af','#3d5071','#9db4d8']]}},
  side(f,w,h,k,c,v){f.rect(0,h*.3,w,h*.7,c('#7d95be','#435676'),1.2);f.rect(.09,h*.4,w-.18,h*.49,c('#90a9d2','#50658a'),1.1);for(const x of [.05,w-.05])for(const y of [.36,.52,.68,.84])f.dot(x,h*y+.02,.024,c('#d5e2f7','#8da2c6'),.8);
    boxed(f,w,h*.3,()=>{f.rect(0,0,w,h*.3,c('#ffb63a','#b8761f'),0);for(let j=-2;j<5;j++)f.path(shut([[j*w/4,0],[(j+.5)*w/4,0],[(j+.5)*w/4+.3,h*.3],[j*w/4+.3,h*.3]]),c('#2a3247','#171c2b'),0)});f.rect(0,0,w,h*.3,0,1.4)}},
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
13:{bare:1,F:[['#74b8a6','#478a7c','#204a42'],['#4e7068','#37534e','#1f3331']],veil:'rgba(6,20,20,.12)',top:1.86,tick:'#ffc79a',line:'240,165,110',lock:['#3b5650','#283d39','#162523','#e8a06a'],tc:{dark:['#36504b','#233733','#111e1c'],rock:['#a9bbb2','#7a8f86','#48605a']},
  skin(f,n,k){tint(f,n,'#2c4541');row(n,9,(x,j,w)=>{pipe(f,x,0,2,w*.4,j%3===1);const z=((t*.16+rnd(j+k*9))%1)*2.4-.2;if(j%3!==1)f.path(()=>g.ellipse(x,z,w*.16,.2,0,0,7),'rgba(255,225,185,.35)',0)})},
  over(f,n){for(const z of [.34,1.4]){f.rect(0,z,n,.1,'#35524c',1.2);row(n,9,x=>f.dot(x,z+.05,.022,'#e8a06a',.7))}},
  // the pipes end at different heights, like an organ's
  eaves(f,n,k,HH){const z=HH[0];row(n,9,(x,j,w)=>{const h=.05+.16*Math.abs(((j+k)%6)-3)/3*1.6;pipe(f,x,z-.1,z+h,w*.4,j%3===1);f.path(()=>g.ellipse(x,z+h,w*.4,.035,0,0,7),'#1b2b29',1)})},
  tile(i,f,e){for(const x of [-.5,.5]){ln(f,pathOf([[x,-e],[x,e]]),4.4,'#20332f');ln(f,pathOf([[x,-e],[x,e]]),2.4,'#d18a58')}},
  trim:{draw(f,w,l){const y=-.05-l*.3;ln(f,pathOf([[0,y],[w,y]]),4.6,'#1c0d24');ln(f,pathOf([[0,y],[w,y]]),2.8,'#d18a58')}},col:['#1c2f2c','#4a6b63'],
  under:hangers(12,(p,q,v,j)=>{const l=.25+.17*(j%4),A=p(-.055),B=p(.055),C=q(.055,l),D1=q(-.055,l);poly([A,B,C,D1],j%3?'#b9744a':'#5f8a7e',1.1);poly([A,p(-.02),q(-.02,l),D1],j%3?'#e3a377':'#8fb5a9',0);const [X,Y]=q(0,l);shape(()=>g.ellipse(X,Y,s*.055,s*.025,0,0,7),'#1b2b29',.9)}),
  // wide bands side by side that bend together
  air:drift({n:8,c:['#ffd0a4','#a9d8cc'],q:1.2,up:1,v:.03,al:.55}),
  side(f,w,h,k,c,v){const m=4,q=w/m;f.rect(0,0,w,h,c('#2b5a52','#17332f'),0);for(let j=0;j<m;j++){const x=(j+.5)*q;f.rect(x-q*.43,0,q*.86,h,c('#5aa392','#2d5f55'),1.2);f.rect(x-q*.27,0,q*.2,h,c('#a5dccb','#5b9486'),0);f.rect(x+q*.2,0,q*.2,h,c('#3f8071','#204a42'),0)}for(const y of [.2,h-.34]){f.rect(0,y,w,.12,c('#3c7a6d','#1f4640'),1.3);for(let j=0;j<m;j++)f.dot((j+.5)*q,y+.06,.024,c('#cdeee2','#7fb5a6'),.7)}},
  wallSide({k,w,h,c,raise,F,bx}){for(const y of [.2,.76]){const H=.27;raise(k,bx(.02,y,w-.04,H),.07,c('#8a4726','#54281a'),c('#e08a54','#a4552f'),1.8);F(k,-.07,f=>{f.rect(.02,y+H*.62,w-.04,H*.2,c('#ffd0a4','#d98a5c'),0);f.rect(.02,y,w-.04,H*.2,c('#b05f36','#743620'),0)});for(const x of [.12,w-.24])raise(k,bx(x,y-.035,.12,H+.07),.1,c('#8a4726','#54281a'),c('#f7ae78','#bf6d42'),1.5)}},
  wallTop(x,y,s1,along1,z,l,ends){const o=s1*.47,at=(q,v)=>along1?P(x+q,y+o,v):P(x+o,y+q,v),up=l.filter(q=>q[1]>.04).sort((p,q)=>p[0]-q[0]);if(!up.length)return;const top=up.map(([q,u])=>at(q,z+.25*u));
    if(ends[0])top.unshift(at(up[0][0]-.095,z+.25*up[0][1]));if(ends[1]){const e=up[up.length-1];top.push(at(e[0]+.095,z+.25*e[1]))}
    const legs=up.filter((q,j)=>j%3===0||j===up.length-1),go=()=>top.forEach((p,j)=>g[j?'lineTo':'moveTo'](...p));for(const [w,c1] of [[.15,'#1c0d24'],[.105,'#b5653a']])for(const [q,u] of legs)line(()=>{g.moveTo(...at(q,z));g.lineTo(...at(q,z+.25*u))},s*w,c1);
    g.lineCap='round';line(go,s*.2,'#1c0d24');line(go,s*.15,'#d17c48');g.save();g.translate(0,-s*.03);line(go,s*.045,'#ffd0a4');g.restore()}},
// ==== 14 the Tollkeeper: a border
14:{F:[['#8b90bd','#5b6090','#2f3158'],['#7d768c','#544d66','#302a40']],veil:'rgba(20,8,30,.2)',H:.98,tick:'#ffd9c0',line:'255,120,100',lock:['#4b3a52','#35283c','#1e1624','#ff9a86'],tc:{dark:['#4a3448','#321f33','#1b101d'],rock:['#b3acbc','#878092','#565063']},
  skin:(f,n,k)=>bricks(f,n,k,'#8b849b','#423b55'),
  over(f,n,k){for(const x of [n*.2,n*.8])f.rect(x-.06,0,.12,1.6,'#4a4460',1.4);boxed(f,n,3,()=>{const z=1.02,q=.42;f.rect(0,z,n,q,'#fff4e6',1.8);for(let x=-.6;x<n;x+=.68)f.path(shut([[x,z],[x+.34,z],[x+.34+q*.8,z+q],[x+q*.8,z+q]]),'#e8434a',1);f.rect(0,z,n,q,0,1.8);f.rect(0,.4,n,.16,'#fff4e6',1.5);for(let x=-.6;x<n;x+=.68)f.path(shut([[x,.4],[x+.34,.4],[x+.46,.56],[x+.12,.56]]),'#e8434a',0);f.rect(0,.4,n,.16,0,1.5)})},
  eaves(f,n,k,HH){const w=n/6;for(const j of [0,2,3,5]){const x=(j+.5)*w,z=HH[j],on=Math.sin(t*2.6+(j%2)*pi+k)>0;f.rect(x-.07,z,.14,.06,'#4a4460',1);f.path(()=>{g.moveTo(x-.075,z+.06);g.lineTo(x-.075,z+.12);g.arc(x,z+.12,.075,pi,0,true);g.lineTo(x+.075,z+.06);g.closePath()},on?'#ff5a4a':'#7d2430',1.1);if(on)wg(x,z+.13,.5,'255,70,50',.6)}},
  tile(i,f,e){for(let j=0;j<6;j++)f.dot((rnd(i*7+j)-.5)*e*1.9,(rnd(i*5+j*3)-.5)*e*1.9,.016,j%2?'#5b6090':'#b3b7da',0);for(const y of [-e+.07,e-.07])for(const x of [-.36,0,.36])f.rect(x-.1,y-.03,.2,.06,'#fff4e6',.7)},
  trim:{draw:blocks('#fff4e6','#d63a3a',1,6)},col:['#2b2239','#65597a'],under:hangers(9,(p,q,v,j)=>{const l=.55,A=p(-.03),B=p(.03),C=q(.03,l),D1=q(-.03,l),E=q(0,l+.14);poly([A,B,C,E,D1],'#8d86a0',1.1);if(j%1===0){const [X,Y]=q(-.19,.26),[X1,Y1]=q(.19,.26);line(()=>{g.moveTo(X,Y);g.lineTo(X1,Y1)},3,'#6a6280')}}),
  air:drift({n:8,c:['#ffc9b8'],q:1.1,al:.5}),
  bare:1,
  goo:['#7f9cff','#4f6cf0','#26348f','#e4ebff','#2b3a9c'],
  suit:{gate:{deep:['#5a2036','#35121f'],mid:['#4a5080','#2b2f52'],lip:['#fff4e6','#cdbfd0'],pale:['#fff4e6','#cdbfd0'],bar:'#fff4e6',iron:['#8b90bd','#5b6090','#2f3158'],deco({k,m,c,F}){F(k,0,f=>{const a1=.4,b=.54,y=.76;for(let j=0;j<7;j++){const u=pi*j/7,v=pi*(j+1)/7;f.path(()=>{g.arc(m,y,b,u,v);g.arc(m,y,a1,v,u,true);g.closePath()},j%2?c('#fff4e6','#cdbfd0'):c('#f04a4a','#a82636'),1.2)}for(const x of [-1,1])for(let j=0;j<3;j++)f.rect(m+(x<0?-b:a1),.13+j*.21,b-a1,.21,j%2?c('#f04a4a','#a82636'):c('#fff4e6','#cdbfd0'),1.2)})}}},
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#666b9c','#33365f'),0);for(let j=0;j<9;j++){const x=.08+rnd(v+j*3+k)*(w-.16),y=.08+rnd(v*2+j*7+k)*(h*.6);f.dot(x,y,.018+.014*rnd(j),j%3?c('#4c5182','#25284a'):c('#9ba0cc','#555a8a'),0)}const q=h*.24,m=3;for(let j=0;j<m;j++){f.rect(j*w/m,h-q,w/m,q,j%2?c('#ef5050','#a52c3c'):c('#fff4e6','#c7b8c8'),1.4);f.rect(j*w/m+.03,h-.075,w/m-.06,.035,j%2?c('#ff9a92','#d2545c'):c('#ffffff','#e2d8e4'),0)}}},
// ==== 15 the Twins: a hall of mirrors
15:{bare:1,F:[['#b9adf0','#8073c4','#463b84'],['#9b93c9','#665e9a','#393264']],veil:'rgba(16,10,50,.14)',top:1.92,tick:'#fff0b8',line:'200,240,255',lock:['#4a4478','#342f58','#1f1b38','#ffd76a'],tc:{dark:['#443b6a','#2e274b','#19142c'],rock:['#bcb7d6','#8c86ab','#58527a']},
  skin(f,n,k){tint(f,n,'#4b437e');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,'#8fb9d8',0);f.path(shut([[x-w*.42,.1],[x+w*.1,.1],[x+w*.42,1.2],[x+w*.42,1.76],[x-w*.05,1.76],[x-w*.42,.6]]),'#b9dcef',0);f.path(shut([[x-w*.42,.95],[x-w*.42,1.25],[x-w*.1,1.76],[x+w*.06,1.76]]),'rgba(255,255,255,.55)',0)})},
  over(f,n){tint(f,n,'rgba(140,120,230,.18)');row(n,4,(x,j,w)=>{f.rect(x-w*.42,.1,w*.84,1.66,0,4.4);f.rect(x-w*.42,.1,w*.84,1.66,0,2.4,'#ffce57')})},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.05,n,.08,'#e9b645',1.2);row(n,8,(x,j)=>f.path(shut([[x-.07,z+.03],[x,z+.2],[x+.07,z+.03]]),j%2?'#ffe08a':'#cfe9ff',1))},
  tile(i,f,e){const q=['rgba(255,255,255,.30)','rgba(40,20,110,.16)','rgba(205,235,255,.34)','rgba(40,20,110,.08)'],l=[[-e,-e],[e,-e],[e,e],[-e,e]];l.forEach((p,j)=>f.path(shut([p,l[(j+1)%4],[0,0]]),q[(j+i)%4],0));ln(f,()=>g.rect(-e+.04,-e+.04,e*2-.08,e*2-.08),1.5,'#f3c14e')},
  trim:{draw(f,w,l){const h=.03+l*.25;f.rect(0,-h,w,h,'#f3c14e',.8);const m=Math.round(w*4);for(let j=0;j<m;j++){const x=(j+.5)*w/m;f.path(shut([[x-h*.7,-h/2],[x,-h*.08],[x+h*.7,-h/2],[x,-h*.92]]),'#d9f1ff',0)}}},col:['#2a2452','#6a62a0'],under:hangers(9,(p,q,v,j)=>{const l=.25+.45*v,A=p(-.12),B=p(.12),C=q(.05,l),D1=q(-.03,l*.8);poly([A,B,C,D1],'#9cc7e2',1);poly([A,p(0),C,D1],'#d6eefa',0)}),
  air:drift({n:9,c:['#fff','#cfe9ff'],q:1.2,up:1,v:.03}),
  suit:{mirror:{deep:['#8f3f6a','#5c2646'],mid:['#ff9cc4','#b85c88'],lip:['#ffb3d0','#c8709a'],pale:['#fff0f6','#d8b4c8'],iron:['#ffb8d4','#d9739f','#833c62']}},
  side(f,w,h,k,c,v){const X=(v+k)%2?w*.4:w*.62,Y=h*.55,l=[[0,.1],[w*.5,.1],[w,.1],[w,h*.6],[w,h],[w*.45,h],[0,h],[0,h*.45]],q=[['#8f83d6','#4a4090'],['#a99ee8','#584da2'],['#cfe4f7','#8198c4'],['#b9b0f2','#655aae'],['#e6f4ff','#9fb6da'],['#a99ee8','#584da2'],['#c6d6f6','#7888bc'],['#978bdc','#4e4496']];l.forEach((p,j)=>f.path(shut([p,l[(j+1)%8],[X,Y]]),c(...q[(j+v)%8]),.9));f.rect(0,0,w,.1,c('#f0be4a','#a8782a'),1.2)}},
// ==== 16 the Rot: everything overgrown
16:{wear:1,F:[['#9ab45c','#6a8038','#3a491d'],['#6e7550','#484e36','#282d20']],veil:'rgba(16,22,8,.2)',H:.95,tick:'#e2f08a',line:'170,210,90',lock:['#454a2e','#30341f','#1b1e11','#c8dc6a'],tc:{dark:['#46402c','#2f2a1b','#1a170e'],rock:['#a9ab8a','#7d8062','#4e503a']},
  skin:(f,n,k)=>bricks(f,n,k,'#7a8159','#363c28'),
  over(f,n,k){tint(f,n,'rgba(90,110,40,.20)');for(const [u,z,q,j] of [[.13,.98,.34,0],[.36,1.2,.2,1],[.62,1.12,.24,2],[.87,.92,.38,3],[.27,.35,.18,2],[.75,.3,.2,0]]){const x=(k%2?1-u:u)*n,C=['#c95fa8','#f08a45','#e25a4a','#b06ad0'][(j+k)%4];mushroom(f,x,z-.1,q*1.45,C)}},
  eaves:(f,n,k,HH)=>wallDrips(f,n,k,HH,'#7f9a3c',.5,5),
  tile(i,f,e,v){for(let j=0;j<3;j++){const w=rnd(i*3+j)*6.3,x=.45*cos(w),y=.45*sin(w),q=.08+.09*rnd(i+j*5);f.dot(x,y,q,'rgba(105,135,50,.6)',0);f.dot(x+.02,y-.02,q*.4,'rgba(200,225,120,.5)',0)}ln(f,()=>{g.moveTo(-e,v-.5);g.quadraticCurveTo(-.2,.6-v,.1,.5);g.quadraticCurveTo(.3,.42,e,.52)},3,'rgba(66,48,34,.6)')},
  drift(i,f){f.dot(0,0,.49,'rgba(74,62,34,.75)',0);f.dot(0,0,.44,'#2f321f',0)},
  trim:{top:'#8dab45',draw:drips('#8dab45',10)},col:['#2a2a18','#5f6340'],under:hangers(10,(p,q,v,j)=>{const l=.3+.6*v,A=p(0),B=q(.1*(j%2?1:-1),l*.5),C=q(.04,l);for(const [w,c] of [[s*.055+2,'#1c0d24'],[s*.055,'#7a5a3c']])line(()=>{g.moveTo(...A);g.quadraticCurveTo(...B,...C)},w,c)}),
  air:drift({n:18,c:['#d6ee7a','#b9d95a'],q:1.7,up:1,v:.03}),
  bare:1,
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#7a5534','#432c1d'),0);strata(f,w,[[h*.5,.05,c('#674529','#372316')],[h*.2,.05,c('#523520','#2a1a11')]]);for(let j=0;j<5;j++){const x=.1+rnd(v+j*3+k*5)*(w-.2),y=.1+rnd(v*3+j*5+k)*(h*.62);f.path(()=>g.ellipse(x,y,.05+.04*rnd(j+v),.04,0,0,7),c('#a98a68','#69503a'),.8)}
    for(const [x,l] of [[.3,.62],[.8,.46]]){const X=(v+k)%2?w-x:x;ln(f,()=>{g.moveTo(X,h);g.quadraticCurveTo(X-.1,h-l*.5,X+.05,h-l);g.moveTo(X-.03,h-l*.55);g.lineTo(X-.16,h-l*.8)},3,c('#c9a878','#806243'))}
    f.path(()=>{const m=7,q=w/m;g.moveTo(0,h);g.lineTo(w,h);for(let j=m;j>0;j--){const b=j*q,d1=.13+.12*rnd(j+v+k*3);g.lineTo(b,h-.09);g.quadraticCurveTo(b-q*.1,h-d1-.06,b-q*.5,h-d1-.06);g.quadraticCurveTo(b-q*.9,h-d1-.06,b-q,h-.09)}g.closePath()},c('#a3c455','#5f7c2e'),1.4)}},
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
18:{F:[['#c9b3a4','#8d6f78','#4c3350'],['#8f7f9a','#5f5070','#352a45']],veil:'rgba(20,8,34,.16)',top:1.86,tick:'#ffdf8a',line:'255,240,214',lock:['#5b3340','#40212c','#261118','#f3d9b8'],tc:{dark:['#43304a','#2c1c33','#170d1c'],rock:['#c3b7bd','#94868f','#5e5060']},
  skin(f,n,k){const m=6,w=n/m;for(let i=0;i<m;i++)for(let j=0;j<4;j++)f.rect(i*w,j*w,w,w,(i+j+k)%2?'#57407a':'#e3d1bb',1.1)},
  over(f,n){f.rect(0,0,n,.1,'#a8354a',1.2);f.rect(0,.1,n,.05,'#f0c55c',.8)},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.06,n,.09,'#f3e6d2',1.2);row(n,9,(x,j,w)=>j%2||f.rect(x-w*.5,z+.03,w,.17,'#f3e6d2',1.2))},
  tile(i,f,e){const lt=(i%a.nx()+(i/a.nx()|0))%2===0;f.rect(-e,-e,e*2,e*2,lt?'#ecdcc4':'#624a86',1.2);f.rect(-e+.06,-e+.06,e*2-.12,e*2-.12,0,1.2,lt?'rgba(150,115,95,.6)':'rgba(190,165,225,.5)')},
  trim:{draw:blocks('#f3e6d2','#3b2947',0,8)},col:['#2d1f3a','#6d5a80'],under(k,q,w,n,z){for(let r1=0;r1<4;r1++)for(let j=0;j<9;j++){const m=1-r1*.09,u0=(j/9*n-w)*m,u1=((j+1)/9*n-w)*m,h=.16;poly([q(u0,z-r1*h),q(u1,z-r1*h),q(u1,z-(r1+1)*h),q(u0,z-(r1+1)*h)],(j+r1)%2?'#e4d6c4':'#46334f',.8)}},
  air:drift({n:7,c:['#ffe9c4'],q:1.1,al:.5,up:1,v:.03}),
  bare:1,
  suit:{'*':{deep:['#7a1f34','#4c1222'],mid:['#c23c54','#832639'],lip:['#ffd98a','#c99a4a'],pale:['#fff0d0','#d8bf9a'],iron:['#d04a60','#a02f45','#571827']}},
  side(f,w,h,k,c,v,at){const lt=at%2===0,A=lt?['#ecdcc4','#a8937f']:['#6d5490','#36274e'],B=lt?['#d2bda4','#8f7a6a']:['#564077','#291c3d'];f.rect(0,0,w,h,c(...A),0);for(let j=0;j<3;j++){const y=h*(.2+j*.27);ln(f,()=>{g.moveTo(0,y);g.bezierCurveTo(w*.3,y+.16*(rnd(v+j)-.3),w*.6,y-.16*(rnd(v+j+5)-.3),w,y+.08*(rnd(j+k)-.5))},3,c(...B))}f.rect(0,0,w,.13,c(...B),1.2);f.rect(0,h-.1,w,.1,c(...B),1.2)}},
// ==== 19 the Weaver: everything spun in
19:{wear:1,F:[['#9179d6','#5f49a6','#33256a'],['#6f6590','#4a4168','#292240']],veil:'rgba(14,8,34,.2)',H:.98,tick:'#f3ecff',line:'235,225,255',lock:['#463b62','#312847','#1b152b','#d9ccff'],tc:{dark:['#41345a','#2b213f','#171024'],rock:['#b3abc6','#857c9b','#544c6b']},
  skin:(f,n,k)=>bricks(f,n,k,'#7c7299','#342b4d'),
  over(f,n,k){tint(f,n,'rgba(130,100,230,.22)');const c='rgba(250,244,255,.95)';web(f,0,1.98,-pi/2,0,1.5,c,5,6);web(f,n,1.98,pi,pi*1.5,1.5,c,5,6);web(f,n/2,1.35,0,pi*2,.52,c,8,4);f.dot(n/2,1.35,.07,'#ff8fd0',1.3)},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{ln(f,()=>{g.moveTo(x0,z+.02);g.quadraticCurveTo((x0+x1)/2,z-.22,x1,z+.02)},2,'#f3ecff');if((j+k)%2){const x=(x0+x1)/2,l=.25+.3*rnd(j+k*4),o=.03*sin(t+j);ln(f,pathOf([[x,z-.1],[x+o,z-.1-l]]),1.3,'#f3ecff');f.dot(x+o,z-.13-l,.055,'#e9ddff',1)}})},
  tile(i,f,e,v){const c='rgba(248,242,255,.72)';web(f,(i%2?-1:1)*e,(i%3?-1:1)*e,(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi)),(i%3?(i%2?0:pi/2):(i%2?-pi/2:pi))+pi/2,.62,c,4,4)},
  trim:{draw:scallops('#f6f0ff')},col:['#241a38','#5a4e78'],under:hangers(10,(p,q,v,j)=>{const l=.25+.65*v,o=.02*sin(t+j),A=p(0),C=q(o,l);line(()=>{g.moveTo(...A);g.lineTo(...C)},1.5,'rgba(240,230,255,.8)');shape(()=>g.arc(...C,s*.04,0,7),j%3?'#e4d8ff':'#b58cff',1)}),
  air:drift({n:9,c:['#efe6ff','#c9a8ff'],q:1.4,v:.03,al:.7}),
  bare:1,
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#6a53b4','#332663'),0);strata(f,w,[[h*.34,.05,c('#57429c','#291e52')]]);const L=(v+k)%2;boxed(f,w,h,()=>{web(f,L?0:w,h,L?-pi/2:pi,L?0:pi*1.5,.92,c('#efe4ff','#a593d6'),4,4)})},
  wallSide({k,w,h,c,F}){F(k,0,f=>{f.rect(0,0,w,h,c('#33236a','#1c1240'),0);const X=w/2,Y=h*.52,R1=(a1,q)=>[X+cos(a1)*q*w*.56,Y+sin(a1)*q*h*.56];boxed(f,w,h,()=>{for(const [lw,c1] of [[4.4,'#140a2c'],[2.6,c('#fff6ff','#cdbbe8')]]){ln(f,()=>{for(let j=0;j<8;j++){g.moveTo(X,Y);g.lineTo(...R1(j*pi/4+.39,1.5))}for(const q of [.3,.6,.9])for(let j=0;j<8;j++){g.moveTo(...R1(j*pi/4+.39,q));g.quadraticCurveTo(...R1((j+.5)*pi/4+.39,q*.78),...R1((j+1)*pi/4+.39,q))}},lw,c1)}for(const [j,q] of [[1,.6],[4,.9],[6,.6]])f.dot(...R1(j*pi/4+.39,q),.05,c('#ff8fd0','#c45a9e'),1.2)})})},
  wallTop(x,y,s1,along1,z,l,ends){const o=s1*.47,at=(q,v)=>along1?P(x+q,y+o,v):P(x+o,y+q,v),up=l.filter(q=>q[1]>.04).sort((p,q)=>p[0]-q[0]),H=.36;if(!up.length)return;const n=up.map(p=>p.slice());if(ends[0])n.unshift([n[0][0]-.095,n[0][1]]);if(ends[1])n.push([n[n.length-1][0]+.095,n[n.length-1][1]]);
    const silk=()=>{for(const v of [.95,.55,.18])for(let j=0;j<n.length-1;j++){const [p,u]=n[j],[q,w]=n[j+1];g.moveTo(...at(p,z+H*v*u));g.quadraticCurveTo(...at((p+q)/2,z+H*(v-.16)*(u+w)/2),...at(q,z+H*v*w))}for(let j=0;j<n.length-1;j++){const [p,u]=n[j],[q,w]=n[j+1];g.moveTo(...at(p,z+H*(j%2?.95:.18)*u));g.lineTo(...at(q,z+H*(j%2?.18:.95)*w))}};line(silk,4.2,'#1c0d24');line(silk,2.2,'#fdf6ff');
    for(const [q,u] of up){const A=at(q,z),B=at(q,z+H*u);line(()=>{g.moveTo(...A);g.lineTo(...B)},s*.07,'#1c0d24');line(()=>{g.moveTo(...A);g.lineTo(...B)},s*.035,'#e9d8ff');shape(()=>g.arc(B[0],B[1],s*.045*u,0,7),'#ff8fd0',1.2)}}},
// ==== 20 the Jester: nothing stays where it was. Diamonds in dark stone, thrown about, no two walls alike
20:{bare:1,F:[['#a8597c','#75385c','#3d1c38'],['#6a4a55','#4b323d','#2b1b24']],veil:'rgba(26,6,18,.12)',H:.98,tick:'#f0c98a',line:'240,190,130',lock:['#4f3340','#37222d','#1e1118','#e0b070'],tc:{dark:['#4a3040','#321e2b','#1a0e16'],rock:['#b9a9ab','#8b797d','#584a50']},
  skin(f,n,k){tint(f,n,'#3a2530');const m=4,w=n/m,h=.56;for(let y=0;y<9;y++)for(let x=-1;x<=m;x++){const X=(x+(y%2?.5:0)+.5)*w,Z=y*h/2,v=rnd(x*7+y*13+k*5),L=[[X-w/2,Z],[X,Z+h/2],[X+w/2,Z],[X,Z-h/2]].map(([a1,b])=>[Math.max(0,Math.min(n,a1)),b]);f.path(shut(L),GEM[v*GEM.length|0],1.2);
    if(v>.8){const c=.5;f.path(shut([[X-w/2*c,Z],[X,Z+h/2*c],[X+w/2*c,Z],[X,Z-h/2*c]].map(([a1,b])=>[Math.max(0,Math.min(n,a1)),b])),0,1.4,'#d9a868')}}},
  over(f,n){tint(f,n,'rgba(40,14,34,.05)')},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z)=>ln(f,pathOf([[x0,z],[x1,z]]),2.6,'#d9a868'))},
  // one diamond in each square, every one turned its own way
  tile(i,f,e){const l=['#a03457','#28767d','#6841a0','#a87a33'],o=(i*3+(i/3|0))%4;f.rect(-e,-e,e*2,e*2,l[o],1.1);f.path(shut([[0,-e],[e,0],[0,e],[-e,0]]),l[(o+2)%4],1.4);ln(f,shut([[0,-e+.09],[e-.09,0],[0,e-.09],[-e+.09,0]]),1.3,'rgba(255,227,164,.8)')},
  trim:{draw(f,w,l){const m=Math.max(3,Math.round(w*5)),q=w/m,h=.03+l*.4;for(let j=0;j<m;j++)f.path(shut([[j*q,-h],[(j+.5)*q,-h*.15],[(j+1)*q,-h],[(j+.5)*q,-h*1.85]]),GEM[(j*2)%GEM.length],.7)}},col:['#281621','#5c3f4b'],
  under:hangers(9,(p,q,v,j)=>{const l=.3+.5*v;poly([q(-.1,l*.35),q(0,0),q(.1,l*.35),q(0,l)],GEM[(j*2+1)%GEM.length],1.1);poly([q(-.1,l*.35),q(0,0),q(0,l)],'rgba(255,225,190,.16)',0)}),
  air:drift({n:9,c:['#f0c98a','#e6a0ac'],q:1.2,up:1,v:.03,al:.55}),
  goo:['#ff9fd6','#f562b4','#94276c','#fff0fa','#9c2f74'],
  plank:[['#ff6f9c','#b8406e'],['#fff1c9','#cdb48e']],
  suit:{gate:{deep:['#6a1f4a','#42122e'],mid:['#8a3a6a','#571f42'],lip:['#ffd98a','#c99a4a'],pale:['#fff1c9','#cdb48e'],bar:'#ffd98a'},narrow:{deep:['#8a3212','#54200f'],mid:['#ff8038','#c44f1f'],lip:['#ffe09a','#d8a050'],pale:['#fff1c9','#cdb48e'],coin:[['#8a4a68','#6b3252','#3a1830','#c78aa8'],['#8a4a68','#9c5a7a','#54284a','#c78aa8']]},
   lode:{deep:['#1d4f86','#123256'],mid:['#4aa8f0','#2666ac'],lip:['#d5efff','#8cb8dc'],pale:['#ffffff','#c3d2e6'],iron:['#6abcf7','#3585cc','#1c4a7c']},decay:{deep:['#5a2f8c','#371c58'],mid:['#9a62dc','#623a98'],lip:['#d5b0ff','#9470c4'],iron:['#b483ee','#7d4cc0','#452572']},
   mirror:{deep:['#8f3f6a','#5c2646'],mid:['#ff9cc4','#b85c88'],lip:['#ffb3d0','#c8709a'],pale:['#fff0f6','#d8b4c8'],iron:['#ffb8d4','#d9739f','#833c62']},'*':{deep:['#0f5f66','#093c44'],mid:['#2fb5b0','#1b7078'],lip:['#c8fff4','#7ec4be'],pale:['#fff1c9','#cdb48e'],iron:['#45cbc4','#26908f','#124f55']}},
  side(f,w,h,k,c,v){const l=[['#d8436c','#83263f'],['#2fa0a6','#1a5c62'],['#8a55d0','#4d2c7c'],['#eab04a','#96682a']],p=v+k;boxed(f,w,h,()=>{f.rect(0,0,w,h,c(...l[p%4]),0);f.path(shut([[0,0],[w/2,h/2],[0,h]]),c(...l[(p+1)%4]),1.3);f.path(shut([[w,0],[w/2,h/2],[w,h]]),c(...l[(p+2)%4]),1.3);f.path(shut([[w/2,0],[w,h/2],[w/2,h],[0,h/2]]),c(...l[(p+3)%4]),1.6);ln(f,shut([[w/2,.16],[w-.14,h/2],[w/2,h-.16],[.14,h/2]]),1.6,c('#ffe3a4','#c49a5a'))})}},
// ==== 21 the Thorn: dark stems grown through rose stone, every one of them pointed
21:{bare:1,F:[['#cb7288','#964058','#521b2f'],['#7c4453','#582d3c','#331823']],veil:'rgba(36,4,16,.14)',H:.98,tick:'#ffd0d8',line:'255,130,150',lock:['#552a38','#3b1b27','#210d15','#ff9cb0'],fire:['#a8204a','#ff6d84','#ffe6e4','255,90,120'],tc:{dark:['#47293a','#2f1826','#180a13'],rock:['#c4a5ab','#94747d','#5e4450']},
  skin:(f,n,k)=>bricks(f,n,k,'#8a4c5c','#431f2d'),
  over(f,n,k){tint(f,n,'rgba(60,8,28,.12)');for(let j=0;j<3;j++)stem(f,u=>[u*n,.3+j*.62+.2*sin(u*7+j*2.1+k)],14,.085,j+k*3)},
  eaves(f,n,k,HH){along(n,HH,(x0,x1,z,j)=>{for(let i=0;i<3;i++){const w=(x1-x0)/3,x=x0+(i+.5)*w,h=.13+.15*rnd(j*3+i+k*5);f.path(()=>{g.moveTo(x-w*.42,z);g.quadraticCurveTo(x-w*.05,z+h*.4,x+w*.12,z+h);g.quadraticCurveTo(x+w*.22,z+h*.35,x+w*.42,z);g.closePath()},i%2?'#d9657f':'#b8405f',1.1)}})},
  // a ring of thorns cut into each square, pointing outwards
  tile(i,f,e,v){for(let j=0;j<4;j++){const w=j*pi/2+pi/4,p=(r1,o)=>[r1*cos(w+o),r1*sin(w+o)];f.path(()=>{g.moveTo(...p(e*.9,-.2));g.quadraticCurveTo(...p(e*1.02,-.02),...p(e*1.3,.03));g.quadraticCurveTo(...p(e*1.04,.12),...p(e*.9,.2));g.closePath()},'rgba(70,18,40,.42)',0)}},
  trim:{top:'#d9657f',draw:(f,w,l)=>{const m=Math.max(4,Math.round(w*6)),q=w/m,e=.03+l*.15;f.path(()=>{g.moveTo(0,0);g.lineTo(w,0);for(let j=m;j>0;j--){const b=j*q;g.lineTo(b,-e);g.quadraticCurveTo(b-q*.4,-e*1.2,b-q*.6,-e-l*1.1);g.quadraticCurveTo(b-q*.75,-e*1.2,b-q,-e)}g.closePath()},'#c14a68',.8)}},col:['#2a0f1b','#6d3446'],
  under:hangers(9,(p,q,v,j)=>{const l=.3+.55*v,A=p(-.09),B=p(.09),C=q(.07*(j%2?1:-1),l),M=q(0,l*.45);shape(()=>{g.moveTo(...A);g.quadraticCurveTo(M[0]-s*.05,M[1],...C);g.quadraticCurveTo(M[0]+s*.06,M[1],...B);g.closePath()},j%3?'#5a2438':'#b8405f',1.1)}),
  // a few huge thorns that come in from the edges, slowly up and down in turns, like the ones on the board
  air:drift({n:9,c:['#ff9cb0','#ffd0d8'],q:1.4,v:.03,al:.6}),
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#8f3f58','#4b1a2d'),0);strata(f,w,[[h*.3,.04,c('#74304a','#3a1323')]]);const o=(v+k)%2?1:-1;boxed(f,w,h,()=>{for(const [y,e] of [[h*.68,o],[h*.3,-o]]){const at=u=>[u*w,y+e*.15*sin(u*pi*2)],go=()=>{for(let j=0;j<=16;j++)g[j?'lineTo':'moveTo'](...at(j/16))};for(let j=0;j<4;j++){const [x,z]=at((j+.5)/4),b=j%2?1:-1;f.path(()=>{g.moveTo(x-.075,z);g.quadraticCurveTo(x+.02,z+b*.1,x+.06,z+b*.23);g.quadraticCurveTo(x+.09,z+b*.1,x+.075,z);g.closePath()},c('#ffb3bf','#c46a80'),1.2)}ln(f,go,s*.15+3,'#1c0d24');ln(f,go,s*.15,c('#5f9a5c','#335c3c'));ln(f,go,s*.045,c('#a5d68a','#5f9464'))}})}},
// ==== 22 the Fire (Dec 28 2026; until then it had no room of its own): black iron plates, cracked with the heat. The cracks stay in the corners, so the burning piles lead
22:{bare:1,F:[['#7a5f64','#4b373e','#21161c'],['#5a4449','#3b2a30','#1d1318']],veil:'',top:1.9,tick:'#ffb45a',line:'255,130,50',lock:['#4d3a40','#33252b','#170f14','#ff8a3a'],tc:{dark:['#4a363c','#30222a','#160e14'],rock:['#a58f92','#74605f','#463639']},
  skin(f,n,k){const w=n/4;for(let i=0;i<4;i++)for(let j=0;j<2;j++){f.rect(i*w,j,w,1,(i+j+k)%2?'#4d383e':'#432f36',1.6);for(const x of [.08,w-.08])for(const y of [.09,.91])f.dot(i*w+x,j+y,.034,'#8d6f70',.9)}},
  over(f,n,k){row(n,2,(x,j)=>{const z=1.0+.1*((j+k)%2);wg(x,z+.3,1,'255,110,40',.35+.1*sin(t*2+j));f.path(()=>{g.moveTo(x-.36,z);g.lineTo(x-.36,z+.4);g.arc(x,z+.4,.36,pi,0,true);g.lineTo(x+.36,z);g.closePath()},'#ff7a2a',2.2);f.path(()=>{g.moveTo(x-.24,z);g.quadraticCurveTo(x-.22,z+.34,x-.05+.03*sin(t*4+j),z+.56);g.quadraticCurveTo(x+.1,z+.3,x+.24,z);g.closePath()},'#ffd45a',0);for(const o of [-.18,0,.18])f.rect(x+o-.028,z,.056,.74,'#2a1b21',.6);f.rect(x-.44,z-.1,.88,.12,'#7d6064',1.4)});
    hot(f,[[0,1.5],[n*.07,1.32],[n*.04,1.05],[n*.12,.8]]);hot(f,[[n,1.62],[n*.94,1.4],[n*.97,1.16],[n*.88,.9]]);hot(f,[[n*.5,1.9],[n*.53,1.6],[n*.48,1.36],[n*.52,1.0]])},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.1,n,.2,'#6d5257',1.6);row(n,10,x=>f.dot(x,z,.03,'#b59694',.8))},
  tile(i,f,e,v){f.rect(-e+.05,-e+.05,e*2-.1,e*2-.1,0,1,'rgba(20,8,14,.5)');for(const [x,y] of [[-1,-1],[1,1]])f.dot(x*(e-.1),y*(e-.1),.03,'#a58a8a',.8);const q=i%2?1:-1;hot(f,[[-q*e,e*(.9-.3*v)],[-q*.42,.44],[-q*.3,e]],.62);hot(f,[[q*e,-e*(.5+.3*v)],[q*.44,-.46],[q*.2,-e]],.62)},
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#5c454b','#2c1e25'),0);f.rect(0,h-.2,w,.2,c('#775c61','#3b2a31'),1.3);for(const x of [.08,w-.08])for(const y of [.1,h-.1])f.dot(x,y,.03,c('#b59694','#6d5257'),.8);const X=u=>(v+k)%2?w-u:u;boxed(f,w,h-.2,()=>{hot(f,[[X(.24),h],[X(.34),h*.68],[X(.2),h*.46],[X(.4),h*.2],[X(.34),0]]);hot(f,[[X(.2),h*.46],[X(0),h*.36]],.8);hot(f,[[X(.34),h*.68],[X(.62),h*.56],[X(.8),h*.66],[X(w),h*.5]],.9)})},
  trim:{draw:beads(['#ff8a3a','#ffc45a'],7)},col:['#1a1014','#4b373e'],
  air:drift({n:16,c:['#ff9a4a','#ffd27a'],q:1.4,up:1,v:.06,al:.8})},
// ==== 23 the Clock Tower (Dec 31 2026): blue stone with brass wheels in it. The big dial on each wall is the clock itself: its hand is back at the top when it deals
23:{bare:1,F:[['#8a9adf','#5667a8','#2a3568'],['#5a6699','#3f4a78','#222a4c']],veil:'',top:1.96,tick:'#ffd98a',line:'255,214,130',lock:['#3a4678','#2a3360','#161c38','#f0c46a'],tc:{dark:['#38426e','#242c50','#12172e'],rock:['#aab2d4','#7a84ac','#4a5278']},
  skin(f,n,k){bricks(f,n,k,'#46528a','#2a3364');wheel(f,.3,.5,.36,12,t*.3+k,1);wheel(f,n-.3,.42,.3,10,-t*.36+k,0)},
  over(f,n,k){dial(f,n/2,1.24,.56)},
  eaves(f,n,k,HH){const z=HH[0];f.rect(0,z-.09,n,.17,'#6f7fc4',1.5);row(n,14,(x,j,w)=>f.rect(x-w*.27,z+.08,w*.54,.08,'#d9a348',1))},
  tile(i,f,e,v){f.rect(-e+.05,-e+.05,e*2-.1,e*2-.1,0,1,'rgba(12,16,44,.45)');for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])f.dot(x*(e-.02),y*(e-.02),.1,'#c08c3c',1.1),f.dot(x*(e-.02),y*(e-.02),.04,'#2a3360',0)},
  side(f,w,h,k,c,v){f.rect(0,0,w,h,c('#5a6cb4','#2a3468'),0);boxed(f,w,h,()=>{const q=w*.36,o=(v+k)%2;cut(f,w/2,h*.56,q,12,.13,c('#d9a348','#8a6228'),c('#f3cf82','#ab7f3a'),c('#33407c','#1a2148'));cut(f,o?0:w,h*.1,w*.27,10,.1,c('#8796d8','#46538f'),c('#a5b2ec','#5a68a8'),c('#33407c','#1a2148'))})},
  trim:{draw:blocks('#7a5522','#e0ad54',0,9)},col:['#161c38','#4a568e'],
  under:hangers(5,(p,q,v,j)=>{const l=.35+.4*v,A=p(0),B=q(0,l);line(()=>{g.moveTo(...A);g.lineTo(...B)},s*.05+2.4,'#12172e');line(()=>{g.moveTo(...A);g.lineTo(...B)},s*.05,'#c08c3c');shape(()=>g.arc(...B,s*.09,0,7),'#e0ad54',1.2)}),
  air:drift({n:8,c:['#ffe2a0','#aab8f4'],q:1.2,v:.03,al:.5})}
};
// every function starts with the room as it's drawn now (its size, its angle, the time)
for(const R of Object.values(ROOMS))for(const k of ['skin','over','eaves','tile','drift','under','air','side','wallSide','wallTop'])if(R[k]){const f=R[k];R[k]=(...l)=>{sync();return f(...l)}}
return {ROOMS,trim(k,x,y,hx,hy,z,l,seed=0){sync();trimOf(ROOMS[k].trim,x,y,hx,hy,z,l,seed)}}};
