// Four abstract backgrounds behind the real game (sketch, Dec 28 2026). Runs inside the game's page; backdrops.html puts it there.
// One full-page picture behind everything, drawn by a small shader, so it runs on behind the goals and the buttons too.
// Second round: quiet ones (Matt: the first four, bold shapes, were much too loud; they are in git, 'four abstract backgrounds'). Every boss gives its colours, Lines its shape too.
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
float shp(vec2 p){float r=length(p);if(K.x<.5)return r*wob(p);
  float q=PI/K.x,a=abs(mod(atan(p.y,p.x)+PI*.5+q,2.*q)-q);
  if(K.y<0.)return r*(1.-K.y*(1.-pow(abs(a/q-.0),1.)) )*wob(p);
  if(K.y>0.){vec2 v=r*vec2(cos(a),sin(a)),u=vec2(1.,0.),w=cos(q)/(1.+K.y)*vec2(1.,tan(q));vec2 e=w-u,n=normalize(vec2(e.y,-e.x));return dot(v,n)/dot(u,n);}
  return r*cos(a-(q))/cos(q)*wob(p);}
float aa(float v,float w){return smoothstep(-w,w,v);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
// slow rolling hills, 0-1
float roll(vec2 p){vec2 q=p*.42+vec2(T*.018,-T*.026);q+=.6*vec2(vn(q*1.3+T*.02),vn(q*1.3+7.-T*.017));return smoothstep(.2,.8,.68*vn(q)+.32*vn(q*2.1+3.));}
float bay(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=(f-O)/S,e=f/D;float far=length(p*vec2(1.,.8)),out1=smoothstep(1.,3.2,far),n=roll(p);
  float hit=exp(-pow((length(p)-H*6.)*1.1,2.))*E;vec3 c=mix(P,A,.55);
  if(M<1.5){ // 1 Twinkle: small square lights on a dark page, slowly on and off
    c=mix(c,B,.16*n);float G=13.;vec2 k=floor(e/G),l=e-k*G;float v=hash(k),w=hash(k+31.);
    if(v>.8){vec2 o=floor(vec2(hash(k+5.),hash(k+9.))*(G-5.))+2.;vec2 z=abs(l-o-1.);float tw=pow(.5+.5*sin(T*(.35+.7*w)+w*40.),4.),big=step(.975,v);
      float on=max(step(max(z.x,z.y),1.),big*step(min(z.x,z.y),.5)*step(max(z.x,z.y),3.));c=mix(c,mix(C,L,.45),on*(.14+.6*tw+.4*hit)*(.5+.5*n)*mix(.45,1.,out1));}
  }else if(M<2.5){ // 2 Lines: the boss's shape in hairlines, with a smaller one on every corner, and so on
    c=mix(c,B,.18*n);vec2 q=rot(T*.012)*p/3.3;q.y/=K.z;float s=3.3,N=K.x<.5?6.:K.x,h=PI/N;
    for(int i=0;i<5;i++){float d=abs(shp(q)-1.)*s*S/D/(1.+.9*max(K.y,0.)),j=float(i),br=.62+.38*sin(T*.22-j*1.3);
      c=mix(c,mix(C,L,.22),(1.-smoothstep(.25,1.15,d))*(.62-.12*j)*br*mix(.5,1.,out1)*mix(1.,.25+.9*n,min(j*.4,1.))*(1.+hit));
      float r=length(q),o=mod(atan(q.y,q.x)+PI*.5+h,2.*h)-h;vec2 v=(r*vec2(cos(o),sin(o))-vec2(1.,0.))*2.05;q=vec2(v.y,-v.x);s/=2.05;}
  }else if(M<3.5){ // 3 Haze: only soft light, rolling past
    float m=roll(p*.7+11.);c=mix(c,B,.62*n*mix(.5,1.,out1));c=mix(c,C,.2*m*m*out1+.08*hit);
  }else{ // 4 Grain: the same haze in coarse dots, like an old screen
    vec2 g=floor(e/3.),z=(g*3.*D+1.5*D-O)/S;float o=smoothstep(1.,3.2,length(z*vec2(1.,.8))),v=roll(z)*mix(.5,1.,o)+.12*hit,t=bay(g*.5)*.25+bay(g);
    float x=v*2.6,i=floor(x)+step(t,fract(x));c=mix(c,mix(B,C,.12),min(i,3.)*.19);
  }
  c=mix(P,c,smoothstep(6.,46.,e.y)); // the phone's top strip has the page's colour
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
