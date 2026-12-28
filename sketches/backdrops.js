// Four abstract backgrounds behind the real game (sketch, Dec 28 2026). Runs inside the game's page; backdrops.html puts it there.
// One full-page picture behind everything, drawn by a small shader, so it runs on behind the goals and the buttons too.
// Every boss gives it a shape and four colours; the four options are four things to do with that shape.
(()=>{
const FACES={ // [name, set, paper, deep, low, mid, accent, sides (0 = round), spike, squash, wobble]
 '0':['Ruins','#3c2745','#2b1a35','#5a3450','#8f4a55','#f0935c',4,0,1,.0],
 '2':['Deep','#071a24','#04121a','#0e3442','#17586a','#5fe6dc',6,.0,1,.25],
 '3':['Machine','#0e151c','#0a0f15','#1d2833','#4a3c2a','#ffb04a',8,0,1,0],
 frost:['Frost','#10263d','#0b1a30','#174460','#2a6f86','#bff2ff',6,.55,1,0],
 miser:['Miser','#25180b','#1a1007','#4d3312','#7d5318','#ffcf62',0,0,1,0],
 bees:['Beekeeper','#2c1a08','#1e1105','#5a3509','#8f540c','#ffc24d',6,0,1,0],
 mason:['Mason','#2c1515','#1f0d0f','#56271f','#86402e','#f2a07c',4,0,.6,0],
 vise:['Vise','#141a26','#0d121c','#2a3448','#465672','#ffbd3a',3,0,1,0],
 trick:['Trickster','#15101f','#0c0813','#2e2445','#54437c','#dccdf6',0,0,1,0],
 conductor:['Conductor','#0f1f1d','#081412','#1f403b','#2f6a5e','#f0a468',4,-.35,1,0],
 toll:['Tollkeeper','#1f1228','#150b1c','#42234f','#74345c','#ff7a62',4,0,1.7,0],
 twins:['Twins','#181338','#0f0b28','#30286b','#5a49a8','#b9e0ff',3,.35,1,0],
 rot:['Rot','#1a1f0d','#10140a','#36411a','#5b6a24','#d6e07a',0,0,1,.55],
 turnstile:['Turnstile','#0f1d18','#08130f','#1d4236','#2f6d53','#9af0b4',4,.7,1,0],
 checker:['Checkerboard','#1f1229','#130a1b','#3c2650','#654484','#eccbff',4,0,1,0],
 weaver:['Weaver','#170f2b','#0e081d','#30215a','#513a8c','#d3bcff',9,-.3,1,0],
 jester:['Jester','#210f1b','#160911','#54203a','#23525c','#f0b878',4,0,.62,0],
 thorn:['Thorn','#2b0b17','#1c060e','#5c1830','#96304c','#ff9cb0',7,.95,1,0]};
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R,O;uniform float S,T,M,D,H,E;uniform vec3 P,A,B,C,L;uniform vec4 K;
const float PI=3.14159265;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float wob(vec2 p){float a=atan(p.y,p.x);return 1.+K.w*.24*(sin(a*3.+T*.2)+.6*sin(a*5.-T*.13)+.3*sin(a*2.+1.));}
// how far out p is, measured in the boss's own shape: 1 = on its edge
float shp(vec2 p){p.y/=K.z;float r=length(p);if(K.x<.5)return r*wob(p);
  float q=PI/K.x,a=abs(mod(atan(p.y,p.x)+PI*.5+q,2.*q)-q);
  if(K.y<0.)return r*(1.-K.y*(1.-pow(abs(a/q-.0),1.)) )*wob(p);
  if(K.y>0.){vec2 v=r*vec2(cos(a),sin(a)),u=vec2(1.,0.),w=cos(q)/(1.+K.y)*vec2(1.,tan(q));vec2 e=w-u,n=normalize(vec2(e.y,-e.x));return dot(v,n)/dot(u,n);}
  return r*cos(a-(q))/cos(q)*wob(p);}
float aa(float v,float w){return smoothstep(-w,w,v);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=(f-O)/S;float px=1.3/S,far=length(p*vec2(1.,.8));vec3 c=A;
  if(M<1.5){ // 1 Echo: two sets of rings slide over each other; where they cross, a third pattern appears
    vec2 a=vec2(-1.25+.35*sin(T*.11),-2.5+.3*cos(T*.09)),b=vec2(1.3+.35*cos(T*.08),2.3+.3*sin(T*.1));
    float F=1.35/(1.+.45*max(K.y,0.)),u=shp(rot(T*.02)*(p-a))*F-T*.16,v=shp(rot(-T*.017+.12)*(p-b))*F-T*.16;
    float w=px*F*(1.+max(K.y,0.)*1.2),x=aa(.25-abs(fract(u)-.5),w),y=aa(.25-abs(fract(v)-.5),w);
    float X=x+y-2.*x*y;c=mix(A,B,X);c=mix(c,C,x*y*.7);
    float hit=exp(-pow((length(p)-H*7.)*1.4,2.))*E;c=mix(c,L,X*hit*.45);
  }else if(M<2.5){ // 2 Agate: the shape melted into flowing bands of stone
    vec2 q=p*.52;float n=K.x>.5&&K.w<.1?.55:1.;
    q+=n*.34*vec2(sin(q.y*1.7+T*.07),cos(q.x*1.9-T*.06));q+=n*.22*vec2(sin(q.y*3.1-T*.09+1.),cos(q.x*2.7+T*.08+2.));q+=n*.1*vec2(sin(q.y*6.3+T*.1),sin(q.x*5.7+q.y*2.-T*.11));
    float v=shp(rot(.35+.05*sin(T*.07))*(q-vec2(.75,-1.05)))*3.6-T*.09-E*.35*exp(-H*3.),g=fract(v/6.)*6.,i=floor(g),h=fract(g),w=px*2.6*(1.+max(K.y,0.));
    vec3 t0=i<1.?A:i<2.?B:i<3.?mix(B,C,.55):i<4.?C:i<5.?mix(A,B,.5):P*.75;
    vec3 t1=i<1.?P*.75:i<2.?A:i<3.?B:i<4.?mix(B,C,.55):i<5.?C:mix(A,B,.5);
    c=mix(t1,t0,aa(h,w));if(i>3.5&&i<4.5)c=mix(c,L,.62*(1.-aa(h-.09,w)));c*=.93+.07*smoothstep(0.,.8,h);
  }else if(M<3.5){ // 3 Dots: a field of dots that swell into solid colour and shrink to nothing, in waves of the boss's shape
    float Z=.36;vec2 g=rot(.26)*p/Z;c=A;float row=floor(g.y/.866),sd=K.x<.5?0.:K.x==4.?4.:K.x==3.?3.:6.;
    for(int j=-1;j<=1;j++){float r0=row+float(j);vec2 k;k.y=(r0+.5)*.866;k.x=floor(g.x-mod(r0,2.)*.5)+.5+mod(r0,2.)*.5;
      for(int m=-1;m<=1;m++){vec2 z=k+vec2(float(m),0.),l=g-z,wp=rot(-.26)*z*Z;float d=shp(rot(.1*sin(T*.1))*(wp-vec2(.9,-1.3)));
        float s=.5+.5*sin(d*1.5-T*.4),hit=exp(-pow((length(wp)-H*7.)*1.2,2.))*E;s=pow(s,1.3);
        float q=.04+.6*s+.18*hit,r=length(l);if(sd>.5){float h=PI/sd,o=mod(atan(l.y,l.x)+PI*.5+h,2.*h)-h;r*=mix(1.,cos(o)/cos(h*.6),.85);}
        c=mix(c,mix(mix(B,C,s*s),L,.4*hit),aa(1.-r/q,px/Z/q));}}
  }else{ // 4 Descent: the shape again and again, one below the other. You keep falling
    float N=.42,t=T*.085+E*.0;float ft=fract(t),id=floor(t);c=P;
    for(int j=0;j<13;j++){float i=float(j)-ft,q=6.4*exp(-i*N);float n=float(j)+id;
      vec2 o=vec2(.22*sin(T*.13),.16*cos(T*.11))*(1.-exp(-i*.3))*2.2;
      float e=shp(rot((n-T*.085)*.0+ (float(j)-ft)*.2+T*.03)*(p-o-vec2(0.,-.1)))/q;float w=px/q*1.5,on=aa(1.-e,w);
      float dk=clamp(i/9.,0.,1.);vec3 a=mod(n,2.)<.5?B:A,b=mod(n,4.)<.5?C:a;vec3 k=mix(b,P*.35,pow(dk,.8));
      float rim=on*aa(e-.955,w);float hit=exp(-pow((i-7.+H*8.)*.9,2.))*E;
      k*=.72+.28*smoothstep(.45,1.,e);c=mix(c,k,on);c=mix(c,mix(C,L,.35+.4*hit),rim*(1.-dk*.8)*(.6+.4*hit));}
  }
  float y=f.y/D;c=mix(c,P,.42*(1.-smoothstep(60.,150.,y)));c=mix(c,P,.45*smoothstep(R.y/D-150.,R.y/D-60.,y)); // calmer behind the words
  c=mix(P,c,smoothstep(6.,46.,y)); // the phone's top strip has the page's colour
  c+=(hash(f)-.5)/255.;gl_FragColor=vec4(c,1.);}`;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
let cv,gl,U,mode=0,face='',t0=0,hitAt=-9e9,last=0,cur=null;const still=matchMedia('(prefers-reduced-motion:reduce)');
function init(){cv=document.createElement('canvas');cv.id='backs';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl)return;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},p=gl.createProgram();
  gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U=n=>gl.getUniformLocation(p,n);const names='R O S T M D H E P A B C L K'.split(' '),loc=Object.fromEntries(names.map(n=>[n,U(n)]));U=loc;requestAnimationFrame(frame)}
function frame(now){requestAnimationFrame(frame);if(!mode||document.hidden||now-last<30&&!cv.dirty)return;last=now;cv.dirty=0;
  const w=innerWidth,h=innerHeight,q=Math.min(2,devicePixelRatio||1),W=Math.round(w*q),H=Math.round(h*q);if(!w||!h)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
  const f=FACES[face]||FACES.frost,b=document.getElementById('room').getBoundingClientRect(),t=still.matches?20:now/1000+20,s=Math.min(b.width/4.1,b.height/5.2)||80,hit=(now-hitAt)/1000;
  // colours glide when the boss changes
  const to=f.slice(1,6).map(hex);cur=cur&&!still.matches?cur.map((c,i)=>c.map((v,j)=>v+(to[i][j]-v)*.12)):to;
  gl.uniform2f(U.R,W,H);gl.uniform2f(U.O,(b.left+b.width/2)*q,(b.top+b.height*.53)*q);gl.uniform1f(U.S,s*q);gl.uniform1f(U.T,t);gl.uniform1f(U.M,mode);gl.uniform1f(U.D,q);
  gl.uniform1f(U.H,Math.min(hit,9));gl.uniform1f(U.E,hit<1.4&&!still.matches?1-hit/1.4:0);['P','A','B','C','L'].forEach((k,i)=>gl.uniform3fv(U[k],cur[i]));gl.uniform4f(U.K,...f.slice(6));gl.drawArrays(gl.TRIANGLES,0,3)}
window.FACES=FACES;window.BACKHIT=()=>{hitAt=performance.now()};
window.setBack=(m,f)=>{if(!cv)init();mode=gl?m:0;face=f;window.BACKS=mode>0;window.BFACE=f;cv.style.display=mode?'':'none';document.documentElement.classList.toggle('backs',!!mode);cv.dirty=1;window.backRender?.()};
})();
