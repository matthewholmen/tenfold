// Silly Mon and Insane Mon, a sketch (Dec 30 2026, notes/mons.md). Not in the game. One stone head with two faces that looks over the back wall: he stands behind the room, so he stays
// put when it turns, and it works with the walls hidden too. Over him a crown of ten stones: gray, gold (he's pleased) or violet (he's angry). Every deal draws one.
// The head is made of the same solids as the items: mons.html loads a copy of items.js (mons-items.js) and hands over its tools (k) through a hook.
window.MONS=(()=>{
const SAND=['#ffe3a6','#e2aa5a','#8f5e2e'],VIO=['#c39bff','#7f4fd0','#3d2176'],DK=['#33203f','#1b0e26','#0b0510'],WH=['#ffffff','#fbf3ff','#c9bce0'],GOLD=['#fff0a0','#ffc02e','#b36c12'],MO=['#8c1a4a','#5c0f38','#30061e'],IRIS=['#ff7a5a','#f4352e','#8a1212'],TEAL=['#7df5dc','#1fc7a8','#0b7a6c'];
const PI=Math.PI,F=.62,LINE='#1c0d24';let k=null;
const arc=(x,y,a,b,t0,t1,n=16)=>[...Array(n+1).keys()].map(i=>{const t=t0+(t1-t0)*i/n;return [x+a*Math.cos(t),y+b*Math.sin(t)]}),oval=(x,y,a,b=a,n=28)=>arc(x,y,a,b,0,2*PI*(n-1)/n,n-1);
const sof=(a,b,q,x=0,y=0,n=5)=>[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].flatMap(([u,v,i])=>arc(x+u*(a-q),y+v*(b-q),q,q,i*PI/2,(i+1)*PI/2,n));
const rt=(l,w,x=0,y=0)=>l.map(([X,Y])=>[x+(X-x)*Math.cos(w)-(Y-y)*Math.sin(w),y+(X-x)*Math.sin(w)+(Y-y)*Math.cos(w)]);
const on=(q,z,h,c)=>k.ext(q,F+z,h,c);
// both faces share the block, its stepped top and its ears; the stone changes color when he's edge-on
const block=c=>[k.ext(sof(.92,.8,.16),0,F,c),k.bx(0,.86,0,.62,.1,.5,c),k.bx(0,1.03,0,.34,.1,.32,c),...[-1,1].flatMap(s=>[k.bx(s*1,-.02,0,.13,.3,.24,c),k.ext(oval(s*1.02,-.46,.13,.15,14),0,.07,GOLD)])];
const cool=()=>[ // shades, a crooked smile, a gold stud
  ...[-1,1].flatMap(s=>[on(sof(.39,.27,.13,s*.43,.17),.05,.08,DK),on(rt([[s*.43-.2,.32],[s*.43-.07,.32],[s*.43-.17,.04],[s*.43-.3,.04]],0),.14,.02,WH)]),
  on(sof(.86,.07,.05,0,.36),.05,.08,DK),on(oval(0,.6,.1,.1,14),.02,.05,GOLD),
  on([...arc(.05,-.2,.5,.46,PI*1.04,PI*1.96,20),...arc(.05,-.2,.5,.1,PI*1.96,PI*1.04,20)].map(([x,y])=>[x,y+x*.16]),.02,.05,WH),...[-.16,.05,.26].map(x=>on([[x-.012,-.32+x*.16],[x+.012,-.32+x*.16],[x+.012,-.62+x*.16],[x-.012,-.62+x*.16]],.075,.01,DK)),
  on(oval(.155,-.44,.07,.09,12),.08,.02,GOLD)];
const eye=(x,y,R,c,l,q)=>[on(oval(x,y,R),.04,.07,WH),on(oval(x+l[0]*R*(1-q)*.92,y+l[1]*R*(1-q)*.92,R*q),.12,.03,c),on(oval(x+l[0]*R*(1-q)*1.05,y+l[1]*R*(1-q)*1.05,R*q*.5),.16,.02,DK)];
const mad=l=>{const top=arc(0,-.02,.78,.56,PI*1.1,PI*1.9,18),low=arc(0,.0,.78,.74,PI*1.9,PI*1.1,18),n=6,T=[];
  for(let j=0;j<n;j++){const x=-.6+j*.24,yt=-.02-.56*Math.sqrt(Math.max(0,1-(x/.78)**2)),yb=-.74*Math.sqrt(Math.max(0,1-(x/.78)**2));T.push(on(j%2?[[x-.11,yb+.03],[x+.11,yb+.03],[x,yb+.2]]:[[x-.12,yt-.0],[x+.12,yt-.0],[x+.01,yt-.17]],.05,.05,WH))}
  return [...eye(-.38,.24,.42,IRIS,l,.46),...eye(.44,.2,.27,TEAL,l,.5),on(rt(sof(.36,.08,.06,-.42,.68),-.28,-.42,.68),.1,.09,DK),on(rt(sof(.24,.07,.06,.46,.56),.42,.46,.56),.1,.09,DK),on([...top,...low],.0,.05,MO),...T]};
const back=l=>l.map(p=>k.tw(p,PI));
// the head as a picture: turn = 0 Silly, PI Insane; look = where the eyes go, -1..1 each way
function head(px,turn,look=[0,0],tilt=0){const c=document.createElement('canvas');c.width=c.height=px;if(!k)return c;const vio=Math.cos(turn)<0;
  k.R.aside(c.getContext('2d',{willReadFrequently:true}),{s:px*.36,w:px},()=>{k.sync();const old=k.ew(px*.017);try{k.things(k.rz(k.ry(k.rx(k.flatF([0,0,-.02]),.16),turn+(vio?.2:-.2)),tilt),[...block(vio?VIO:SAND),...(vio?back(mad(look)):cool())],{ss:2})}finally{k.ew(old)}});k.sync();return c}

// ---- him behind the wall: his own small canvas, redrawn only when something changes
const S={stones:Array(10).fill(0),turn:0,look:[0,0],up:0,run:-1,hit:-1,nod:0};let cv,g,kept=null,want={turn:0,up:0},last=0,raf=0,runner=null,WD=210,HT=160;
const gem=(x,y,q,c,sharp)=>{const n=sharp?4:8,p=e=>{g.beginPath();for(let i=0;i<n;i++){const a=(i+(sharp?0:.5))/n*2*PI;g[i?'lineTo':'moveTo'](x+q*e*(sharp?1.22:1)*Math.sin(a),y-q*e*(sharp?1.22:1)*Math.cos(a))}g.closePath()};
  g.lineJoin='round';p(1);g.fillStyle=c[2];g.fill();g.strokeStyle=LINE;g.lineWidth=2.4;g.stroke();g.save();g.clip();g.translate(0,-q*.22);p(.92);g.fillStyle=c[1];g.fill();g.restore();g.save();g.translate(0,-q*.16);p(.5);g.fillStyle=c[0];g.fill();g.restore()};
const GRAY=['#a79bab','#7f7386','#4d4356'];
function paint(){const q=Math.min(3,devicePixelRatio||1);if(cv.width!==WD*q){cv.width=WD*q;cv.height=HT*q}g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,WD,HT);const X=WD/2,Y=HT-58;
  for(let i=0;i<10;i++){const a=PI*(1.13-i/9*1.26),x=X+72*Math.cos(a),y=Y-70*Math.sin(a),s=S.stones[i],lit=S.run===i,hit=S.hit===i;
    if(lit||hit){const G=g.createRadialGradient(x,y,2,x,y,hit?30:20);G.addColorStop(0,s<0?'rgba(190,130,255,.95)':'rgba(255,240,190,.95)');G.addColorStop(1,'rgba(255,220,140,0)');g.fillStyle=G;g.fillRect(x-32,y-32,64,64)}
    gem(x,y,(lit?10:8.2)+(hit?3:0),s>0?['#fffbe0','#ffc93c','#c07a14']:s<0?['#efdcff','#a25cf5','#5a249c']:lit?['#f5ecf5','#c2b6c8','#7c7086']:GRAY,s<0)}
  const id=[S.turn.toFixed(2),S.look.map(v=>v.toFixed(1))].join();if(kept?.id!==id)kept={id,c:head(Math.round(108*Math.min(2,q)),S.turn,S.look)};
  g.drawImage(kept.c,X-54,Y-54+S.nod,108,108)}
function step(now){raf=0;const dt=Math.min(50,now-last||16);last=now;let more=false;const to=(o,key,v,ms)=>{const d=v-o[key];if(Math.abs(d)<.02){o[key]=v;return}o[key]+=d*(1-Math.exp(-dt/ms));more=true};
  to(S,'turn',want.turn,90);to(S,'up',want.up,80);
  if(runner){const u=Math.min(1,(now-runner.t)/runner.ms),n=runner.n*(1-(1-u)**2);S.run=Math.floor(n)%10;more=true;if(u===1){S.run=-1;S.hit=runner.to;const f=runner.f;runner=null;setTimeout(()=>{S.hit=-1;go()},420);f()}}
  cv.style.setProperty('--up',S.up);paint();if(more)go()}
const go=()=>{raf||=requestAnimationFrame(step)};
return {S,head,go,parts(o){k=o},
  mount(c){cv=c;g=c.getContext('2d');cv.style.width=WD+'px';cv.style.height=HT+'px';go()},
  // a light runs round the crown and stops at stone `to`, while the coins of the deal are falling
  draw(to,still,f){if(still){S.hit=to;go();setTimeout(()=>{S.hit=-1;go()},420);return f()}const from=0;runner={t:performance.now(),ms:640,n:10+to+.5-from,to,f};go()},
  face(who,up,still){want={turn:who<0?PI:0,up};if(still){S.turn=want.turn;S.up=up}go()},
  look(x,y){S.look=[x,y];go()}};
})();
