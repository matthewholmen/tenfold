// Livelier moments, a mock-up (Dec 29 2026). It draws inside the game's own room: juice.html loads dev/room.js, puts a few hooks in the copy and hands
// over the drawing tools (k). No particles: only the coins, the trays' piles and the light move. Everything ends exactly as the room itself draws it.
window.makeJuice=k=>{
const {P,KY,KZ,T,R,pos,zOf,depth,shape,big,gemOf,gem,cap,OCT,glow,cv}=k;
const ease=u=>u*u*(3-2*u),cl=u=>Math.max(0,Math.min(1,u)),seg=(e,a,b)=>cl((e-a)/(b-a)),PI=Math.PI;
const hex=(a,b,t)=>'#'+[1,3,5].map(i=>{const p=parseInt(a.substr(i,2),16),q=parseInt(b.substr(i,2),16);return Math.round(p+(q-p)*t).toString(16).padStart(2,'0')}).join('');
const heat=(v,h)=>{const K=gemOf(v);return h>.02?K.map((c,i)=>hex(c,['#fffdf0','#ffeab0','#ffc46a','#ffffff'][i],h)):K};
let acts=[],waves=[],leaps=[],thumps=[],todo=[],now=0;
const S={
  begin(t){now=t;const l=todo.filter(a=>a.t<=t);todo=todo.filter(a=>a.t>t);l.forEach(a=>a.f());acts=acts.filter(a=>t<a.t+a.ms);waves=waves.filter(w=>t<w.t+1500);leaps=leaps.filter(w=>t<w.t+1200);thumps=thumps.filter(w=>t<w.t+500)},
  busy:()=>!!(acts.length||waves.length||leaps.length||thumps.length||todo.length),
  clear(){acts=[];waves=[];leaps=[];thumps=[];todo=[];dimPage(0)},
  at(ms,f){todo.push({t:k.clock()+ms,f});k.go()},
  own:i=>acts.some(a=>now>=a.t&&a.own?.includes(i)),
  flying:i=>acts.reduce((n,a)=>n+(a.to===i&&now<a.t+a.down?1:0),0),
  gap:i=>waves.length+leaps.length>0,
  // how far coin j of pile i is off its place: thrown up by a blow somewhere on the board. The higher coins fly a little higher, so the pile opens and claps shut
  hop(i,j){let z=0;const [x,y]=pos(i);
    const toss=(t,h)=>{if(t<=0||h<.004)return;h*=1+j*.07;const D=215*Math.sqrt(h/.16);if(t<D){const u=t/D;z+=4*u*(1-u)*h}else{const u=(t-D)/(D*.5);if(u<1)z+=4*u*(1-u)*h*.2}};
    for(const w of waves){if(w.i===i)continue;const [a,b]=pos(w.i),D=Math.hypot(x-a,y-b);toss(now-w.t-D*52,w.a/(1+D*.45))}
    for(const w of leaps)if(w.i===i)toss(now-w.t,w.a);return z},
  // a pile gives a little when something lands on it
  sq(i){let s=1;for(const w of thumps)if(w.i===i&&now>w.t){const t=now-w.t;s-=w.a*Math.exp(-t/75)*Math.cos(t/30)}return Math.max(.6,s)},
  items(l){for(const a of acts)if(now>=a.t&&a.draw)l.push([depth(...a.p)+(a.o||.01),()=>a.draw(now-a.t)])},
  over(){let d=0;for(const a of acts)if(now>=a.t&&a.over){d=1;a.over(now-a.t)}if(!d)dimPage(0)}
};
const dimPage=v=>{const b=document.getElementById('backdrop');if(b)b.style.opacity=1-v;document.documentElement.style.setProperty('--dim',v)};
const wave=(i,a,ms=0)=>waves.push({i,a,t:k.clock()+ms}),thump=(i,a,ms=0)=>thumps.push({i,a,t:k.clock()+ms});
// the whole room takes the blow: one short dip, no rattle
const dip=a=>cv.animate?.([{transform:'none'},{transform:`translateY(${(5*a).toFixed(1)}px)`,easing:'ease-out'},{transform:`translateY(${(-1.6*a).toFixed(1)}px)`},{transform:'none'}],{duration:230/k.speed()});

// ---- a coin lying flat, as the room draws it, but it can glow with heat (h 0–1)
const flat=(v,x,y,z,q=1,covered,below,h=0)=>{const {S1}=k.vars(),K=heat(v,h);gem(x,y,z,z+T,R*q,K,below);if(covered)return;cap(x,y,z+T,R*q,K);const [X,Y]=P(x,y,z+T);big(v,X,Y+R*S1*.03,R*S1*q*(v>9?.7:.82),.84)};
// ---- a coin (or a few on top of each other) turning over in the air: really turned in space round the lying axis ax, so it shows its edge and its back.
// zc = the height of its middle, back = the number underneath (a coin can turn into another one)
function tumble(v,x,y,zc,ax,th,{q=1,h=0,n=1,back=v}={}){const {g,S1,d,r}=k.vars(),[ux,uy]=ax;
  const rot=(p,w)=>{const c=Math.cos(w),s=Math.sin(w),o=(ux*p[0]+uy*p[1])*(1-c);return [p[0]*c+uy*p[2]*s+ux*o,p[1]*c-ux*p[2]*s+uy*o,p[2]*c+(ux*p[1]-uy*p[0])*s]};
  const eye=[d[0]*KZ,d[1]*KZ,KY],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],N=rot([0,0,1],th),up=dot(N,eye)>=0,m=R*q;
  const at=(c,p)=>P(x+c[0]+p[0],y+c[1]+p[1],zc+c[2]+p[2]),list=[...Array(n).keys()];if(!up)list.reverse();
  const val=Math.cos(th)>=0?v:back;
  for(const j of list){const o=(j-(n-1)/2)*T,C=N.map(a=>a*o),K=heat(val,h),pt=(a,e,s)=>at(C,rot([Math.cos(a)*m*e,Math.sin(a)*m*e,s*T/2],th));
    for(const a of OCT){const f=rot([Math.cos(a+PI/8),Math.sin(a+PI/8),0],th);if(dot(f,eye)<=.01)continue;const l=cl((dot(f,[r[0],r[1],0])+.8)/1.3+f[2]*.25),b=a+PI/4;
      shape(()=>{[pt(a,1,-1),pt(b,1,-1),pt(b,1,1),pt(a,1,1)].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()},hex(K[2],K[1],l),1.2)}
    if(j!==list.at(-1))continue;
    const s=up?1:-1,vv=up?v:back,F=heat(vv,h),w=up?th:th-PI,ring=e=>OCT.map(a=>pt(a,e,s)),line=l=>()=>{l.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
    shape(line(ring(1)),F[0],1.4);
    for(const a of OCT){const b=a+PI/4,f=rot([Math.cos(a+PI/8),Math.sin(a+PI/8),0],w),l=dot(f,[r[0]-d[0],r[1]-d[1],0])*.5;shape(line([pt(a,.97,s),pt(b,.97,s),pt(b,.72,s),pt(a,.72,s)]),l>0?hex(F[0],F[3],Math.min(1,l*1.1)):hex(F[0],F[1],Math.min(1,-l*1.5)),0)}
    shape(line(ring(.72)),F[0],.7);
    const c0=at(C,rot([0,0,s*T/2],th)),A=rot([r[0],r[1],0],w),B=rot([d[0],d[1],0],w),X=P(A[0],A[1],A[2]),Y=P(B[0],B[1],B[2]),O=P(0,0,0);
    g.save();g.transform((X[0]-O[0])/S1,(X[1]-O[1])/S1,(Y[0]-O[0])/(S1*KY),(Y[1]-O[1])/(S1*KY),c0[0],c0[1]);big(vv,0,R*S1*.03,m*S1*(vv>9?.7:.82),.84);g.restore()}}
// a soft shadow where something is about to land
const shadow=(x,y,z,a)=>{const {g}=k.vars();if(a<.02)return;g.globalAlpha=a;shape(()=>{OCT.forEach((t,i)=>{const p=P(x+Math.cos(t)*R*.98,y+Math.sin(t)*R*.98,z);i?g.lineTo(...p):g.moveTo(...p)});g.closePath()},'#10061a',0);g.globalAlpha=1};
const cross=(dx,dy)=>{const l=Math.hypot(dx,dy)||1;return [-dy/l,dx/l]},len=i=>k.vars().VW.slots[i].length;

// ==== MOVE: the coins go over one after another, each turning over on the way, like a Slinky
function move(f,t,n,h0){const VW=k.vars().VW,c=VW.slots[t],A=pos(f),B=pos(t),z=zOf(t),base=c.length-n,ax=cross(B[0]-A[0],B[1]-A[1]),t0=k.clock();k.unlift(f);
  for(let j=0;j<n;j++){const v=c[base+j],s0=j*52,ms=330,za=h0+(n-1-j)*T+.32,zb=z+(base+j)*T,H=.62+Math.max(0,za-zb)*.05;
    acts.push({t:t0,ms:s0+ms,down:s0+ms,to:t,p:j?A:B,o:.02+(n-j)*.001,draw(e){const u=cl((e-s0)/ms),w=u<.5?u*(1-.1*Math.sin(u*2*PI)):u,x=A[0]+(B[0]-A[0])*ease(w),y=A[1]+(B[1]-A[1])*ease(w);this.p=u>.35?B:A;
      if(!u)return flat(v,...A,za,1,j>0,j<n-1);tumble(v,x,y,za+(zb-za)*u+T/2+4*u*(1-u)*H,ax,PI*ease(u))}});
    thump(t,.1,s0+ms)}
  k.go()}

// ==== DEAL: coins fall a little tilted, tray after tray across the room, and only the last one on each pile rattles flat like a dropped coin.
// They don't spin: a dozen spinning coins at once was a mess, and you couldn't read the numbers
function deal(add){const {VW,r,d}=k.vars(),t0=k.clock();Object.keys(add).map(Number).sort((a,b)=>{const q=i=>{const [x,y]=pos(i);return x*r[0]+y*r[1]+(x*d[0]+y*d[1])*.3};return q(a)-q(b)}).forEach((i,m)=>{const c=VW.slots[i],n=add[i],B=pos(i),z=zOf(i);
    for(let j=0;j<n;j++){const v=c[c.length-n+j],zb=z+(c.length-n+j)*T,s0=m*62+j*70,ms=290,last=j===n-1,w0=(i*2.4+j*1.7)%6,ax=[Math.cos(w0),Math.sin(w0)],rest=last?330:0;
      acts.push({t:t0+s0,ms:ms+rest,down:ms+rest,to:i,p:B,o:.01+j*.001,draw(e){const u=cl(e/ms);if(u<1){shadow(...B,zb+.01,.18*u*u);return tumble(v,...B,zb+T/2+2.5*(1-u*u),ax,-(1-u)*.5,{q:Math.min(1,.55+u*2.2)})}
        const b=e-ms,th=.36*Math.exp(-b/95)*(1-b/rest),a=w0+b*b/2100+b/60;tumble(v,...B,zb+T/2+R*Math.sin(th)*.8,[Math.cos(a),Math.sin(a)],th)}});
      thump(i,.13,s0+ms)}});k.go()}

// what every merge ends with: m new coins, white-hot for a moment, wide and then their own size, and the blow goes through the room
const hit=(i,v,m,pw)=>e=>{const B=pos(i),z=zOf(i),t=e/420,q=1+(.2+.07*pw)*Math.exp(-4*t)*Math.cos(t*12),h=Math.exp(-e/(80+25*pw));for(let j=0;j<m;j++)flat(v,...B,z+j*T,q,j<m-1,j>0,h)};
const blow=(i,pw,ms)=>{S.at(ms,()=>{wave(i,.2*pw);dip(pw);k.ring?.(pw)})};

// ==== MERGE, one: the pile crouches, springs open, hangs, and slams down into two. The other piles jump, near ones first
function slam(i,v,to,{n=10,m=2,wait=0,pw=1}={}){const B=pos(i),z=zOf(i),I=400,end=hit(i,to,m,pw);
  acts.push({t:k.clock(),ms:wait+I+440,own:[i],p:B,draw(e){e-=wait;if(e>=I)return end(e-I);
    const a=ease(seg(e,0,90)),b=seg(e,90,290),o=1-(1-b)**3,f=seg(e,315,I)**2.6;if(e>90)shadow(...B,z+.01,.35);
    for(let j=0;j<n;j++){const sp=T*(1-.24*a*(1-o)+(.3+.05*pw)*o),za=z+(.16+.08*pw)*o*Math.min(1,.4+j/n)+j*sp,zz=za+(z+Math.min(j,m-1)*T-za)*f;flat(v,...B,zz,1,b===0&&j<n-1,j>0,.55*f)}}});
  blow(i,pw,wait+I);k.go();return wait+I}

// ==== MERGE, two: the coins turn over one by one from the bottom up, each showing its new number, and then fold into two
function flip(i,v,to,{n=10,m=2,pw=1}={}){const B=pos(i),z=zOf(i),ST=44,D=190,E=(n-1)*ST+D,I=E+130,end=hit(i,to,m,pw);
  acts.push({t:k.clock(),ms:I+440,own:[i],p:B,draw(e){if(e>=I)return end(e-I);const f=seg(e,E+30,I)**2.6,{r}=k.vars();let up=0;
    for(let j=0;j<n;j++){const u=ease(seg(e,j*ST,j*ST+D)),th=PI*u,c=R*.62*Math.sin(th),zz=z+j*T+up+c/2,z1=zz+(z+Math.min(j,m-1)*T-zz)*f;up+=c;
      const nx=seg(e,(j+1)*ST,(j+1)*ST+D);if(u>0&&u<1)tumble(v,...B,z1+T/2,r,th,{back:to});else flat(u?to:v,...B,z1,1,j<n-1&&!(nx>0&&nx<1)&&!f&&(j===n-1||nx===u),j>0,.55*f)}}});
  blow(i,pw,I);k.go();return I}

// ==== A NEW HIGHEST NUMBER: the lights go down, the new coins rise into one beam and turn over once, drop, and the light comes back out from where they land
function star(i,v,to,{n=10,m=2}={}){const B=pos(i),z=zOf(i),I=1230,END=700,end=hit(i,to,m,2.4);
  acts.push({t:k.clock(),ms:I+END,own:[i],p:B,over(e){const {g,W,H,S1,ox,oy,r}=k.vars(),dk=.72*ease(seg(e,0,300)),back=seg(e,I,I+430),[X,Y]=P(...B,z);
    dimPage(dk*(1-ease(back)));
    if(back<1){g.save();g.globalCompositeOperation='source-atop';if(back>0){const q=Math.hypot(W,H)*ease(back)*1.1,G=g.createRadialGradient(X,Y,q*.55,X,Y,q+1);G.addColorStop(0,'rgba(9,4,18,0)');G.addColorStop(1,`rgba(9,4,18,${dk})`);g.fillStyle=G}else g.fillStyle=`rgba(9,4,18,${dk})`;g.fillRect(0,0,W,H);g.restore()}
    const beam=ease(seg(e,200,520))*(1-seg(e,I,I+260));
    if(beam>0){g.save();g.globalCompositeOperation='lighter';for(const w of [1,.8,.6]){const G=g.createLinearGradient(0,0,0,Y);G.addColorStop(0,'rgba(255,226,160,0)');G.addColorStop(.3,`rgba(255,226,160,${.07*beam})`);G.addColorStop(1,`rgba(255,226,160,${.12*beam})`);g.fillStyle=G;g.beginPath();g.moveTo(X-S1*.2*w,0);g.lineTo(X+S1*.2*w,0);g.lineTo(X+S1*.62*w,Y);g.ellipse(X,Y,S1*.62*w,S1*.62*w*KY,0,0,PI);g.closePath();g.fill()}g.restore()}
    if(e>=I)return end(e-I);
    const J=330;
    if(e<J){const a=ease(seg(e,0,90)),o=1-(1-seg(e,90,240))**3,f=seg(e,250,J)**2;for(let j=0;j<n;j++){const za=z+.2*o+j*T*(1-.24*a*(1-o)+.3*o);flat(v,...B,za+(z+.75+Math.min(j,m-1)*T-za)*f,1,e<90&&j<n-1,j>0,f)}return}
    const u=ease(seg(e,J,1010)),f=seg(e,1110,I)**2.4,zc=(z+.75+T+.5*Math.sin(seg(e,J,760)*PI/2))*(1-f)+(z+m*T/2)*f;
    shadow(...B,z+.01,.45);tumble(to,...B,zc,r,-2*PI*u,{n:m,h:Math.exp(-(e-J)/110)})}});
  blow(i,2.4,I);k.go();return I}

// ==== LEVEL DONE: the piles jump one after another round the room, the coins you made turn a somersault, then everything lands at once
function done(goals){const {VW,r,d}=k.vars(),t0=k.clock(),R1=VW.slots.map((_,i)=>i).filter(i=>VW.slots[i].length),an=i=>{const [x,y]=pos(i);return Math.hypot(x,y)<.1?9:(Math.atan2(x*d[0]+y*d[1],x*r[0]+y*r[1])+PI*2.01)%(PI*2)};
  R1.sort((a,b)=>an(a)-an(b)).forEach((i,m)=>leaps.push({i,a:.3,t:t0+m*70}));const G=R1.length*70+60;
  goals.forEach(([i,n],m)=>{const c=VW.slots[i],B=pos(i),z=zOf(i)+(c.length-n)*T,v=c.at(-1),D=620,s0=G+m*90;
    acts.push({t:t0,ms:s0+D,down:s0+D,to:i,p:B,o:.03,draw(e){const u=cl((e-s0)/D);if(!u){for(let j=0;j<n;j++)flat(v,...B,z+j*T+S.hop(i,c.length-n+j),1,j<n-1,j>0);return}shadow(...B,z+.01,.18);tumble(v,...B,z+n*T/2+4*u*(1-u)*1.05,r,-2*PI*(u+.06*Math.sin(2*PI*u)),{n})}});
    for(let j=1;j<n;j++)acts.push({t:t0,ms:s0+D,down:s0+D,to:i,p:B})});
  const L=G+(goals.length-1)*90+620;S.at(L,()=>{for(const i of R1)leaps.push({i,a:goals.some(q=>q[0]===i)?.05:.2,t:k.clock()});dip(1.5)});k.go();return L}
return Object.assign(S,{move,deal,slam,flip,star,done})};
