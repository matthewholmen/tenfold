// Four made-up scripts for the wall glyphs (Dec 29 2026). Every sign is drawn in a box from -1 to 1, y up.
// s.L = line, s.C = closed line, s.A = arc, s.D = dot, s.O = ring, s.W = wedge, s.F = solid shape. n = how full the Battery is (0-3)
(()=>{
const PI=Math.PI, H=PI/2, flip=l=>l.slice().reverse().map(([x,y])=>[-x,y]), both=l=>[...l,...flip(l)];
// RINGS: a coin seen by whoever built this place. Open ring = helps, two closed rings = holds you back
const open=s=>s.A(0,0,.86,-H+.42,-H-.42+PI*2), closed=s=>{s.O(0,0,.94);s.O(0,0,.72)};
const rings={
 gold(s){open(s);s.O(0,.08,.4);s.D(0,.08,.15);for(const x of [-.3,0,.3])s.L([[x,-.62-(x?0:.08)],[x*1.35,-1]])},
 more(s){s.A(0,-.14,.72,H+.36,H-.36+PI*2);s.D(0,.82,.2);s.L([[0,.42],[0,-.14]]);s.D(0,-.14,.13);s.A(0,-.14,.36,PI*1.08,PI*1.92)},
 crack(s){s.A(-.08,0,.84,H+.12,PI*1.5-.12);s.A(.08,0,.84,-H+.12,H-.12);s.L([[.12,1],[-.16,.38],[.18,.08],[-.18,-.3],[.08,-1]]);s.D(-.5,0,.1);s.D(.5,0,.1)},
 spot(s){open(s);s.D(0,.42,.17);for(const a of [-.62,0,.62]){const x=Math.sin(a),y=-Math.cos(a);s.L([[x*.34,.42+y*.34],[x*.8,.42+y*.8]]);s.D(x*1.12,.42+y*1.12,.12)}},
 bat(s,n){s.O(0,0,.3);for(let j=0;j<3;j++){const a=H+j*PI*2/3,x=.66*Math.cos(a),y=.66*Math.sin(a);s.O(x,y,.26);if(j<n)s.D(x,y,.13);s.A(0,0,.8,a+.44,a+PI*2/3-.44)}},
 match(s){s.A(-.36,0,.58,.62,PI*2-.62);s.A(.36,0,.58,PI+.62,PI*3-.62);s.D(-.36,0,.15);s.D(.36,0,.15);s.L([[-.12,0],[.12,0]]);s.L([[0,.62],[0,.95]]);s.L([[0,-.62],[0,-.95]])},
 even(s){closed(s);s.L([[0,.72],[0,-.72]]);s.D(-.35,0,.15);s.D(.35,0,.15)},
 odd(s){closed(s);for(let j=0;j<3;j++){const a=H+j*PI*2/3;s.L([[0,0],[.72*Math.cos(a+PI/3),.72*Math.sin(a+PI/3)]]);s.D(.4*Math.cos(a),.4*Math.sin(a),.14)}},
 heavy(s){closed(s);s.F([[-.44,.3],[.44,.3],[0,-.5]]);for(const x of [-.17,.17])s.L([[x,.62],[x,.3]])},
 fog(s){closed(s);s.A(0,.3,.5,PI+.35,PI*2-.35);for(const a of [-.75,0,.75])s.L([[.5*Math.sin(a),.3-.5*Math.cos(a)],[.74*Math.sin(a),.3-.74*Math.cos(a)]])},
 low(s){closed(s);for(const [y,w] of [[.02,.7],[-.3,.62]])s.L([-1,-.5,0,.5,1].map((x,k)=>[x*w,y+(k%2?.13:0)]));s.D(0,.4,.12)}};
// WEDGES: pressed into the stone with one tool. Two long strokes above and below shut a sign in = holds you back
const shutIn=s=>{s.W(-.98,.84,0,1.96,1.1);s.W(.98,-.84,PI,1.96,1.1)};
const wedges={
 gold(s){for(let j=0;j<8;j++){const a=j*PI/4;s.W(.98*Math.cos(a),.98*Math.sin(a),a+PI,.84,j%2?.85:1.15)}},
 more(s){for(const x of [-.62,0,.62])s.W(x,.05,-H,.95,1);s.W(0,1,-H,.62,1.5)},
 crack(s){s.W(-.85,.85,-PI/4,2.3,1.6);s.W(.85,.85,PI*1.25,.95,1.1);s.W(-.75,-.85,PI/4,.8,1);s.W(.12,-.5,-.5,.75,.9)},
 spot(s){s.W(0,.98,-H,.7,1.7);s.W(-.3,.2,-H-.5,1.15,1);s.W(0,.12,-H,1.05,1);s.W(.3,.2,-H+.5,1.15,1)},
 bat(s,n){s.W(-.95,.82,0,1.9,1.2);for(let j=0;j<3;j++)s.W((j-1)*.62,.4,-H,1.3,1.4,j>=n)},
 match(s){s.W(-.98,0,0,.92,1.4);s.W(.98,0,PI,.92,1.4);for(const x of [-.4,.4]){s.W(x,.95,-H,.7,.9);s.W(x,-.95,H,.7,.9)}},
 even(s){shutIn(s);for(const x of [-.36,.36]){s.W(x,.52,-H,1.05,1.4)}},
 odd(s){shutIn(s);for(const x of [-.6,0,.6])s.W(x,.52,-H,1.05,1.2)},
 heavy(s){shutIn(s);s.W(0,.5,-H,1.15,2.5);for(const x of [-.7,.7])s.W(x,.45,-H,.6,1)},
 fog(s){shutIn(s);for(const [y,x] of [[.4,-.7],[0,-.45],[-.4,-.7]])s.W(x,y,0,1.35,1)},
 low(s){shutIn(s);s.W(-.8,.12,0,1.6,1);for(const x of [-.3,.3])s.W(x,-.12,-H,.55,1.1)}};
// FACES: blocks with a face, like the board. Eyes open = helps, eyes shut = holds you back
const head=(s,t=.92)=>s.C([[-.9,t-.2],[-.7,t],[.7,t],[.9,t-.2],[.9,-.72],[.7,-.92],[-.7,-.92],[-.9,-.72]]), eye=(s,x,y,q=.22)=>{s.O(x,y,q);s.D(x,y,q*.42)}, lid=(s,x,y,q=.24)=>s.A(x,y+.08,q,PI+.2,PI*2-.2), nose=s=>s.L([[-.08,.3],[-.08,-.08],[.14,-.08]]);
const faces={
 gold(s){head(s);eye(s,-.42,.36);eye(s,.42,.36);s.L([[-.55,-.22],[.55,-.22]]);s.D(0,-.5,.22)},
 more(s){head(s,.46);eye(s,-.4,.02,.2);eye(s,.4,.02,.2);s.L([[-.4,-.5],[.4,-.5]]);s.C([[-.36,.56],[-.36,1],[.36,1],[.36,.56]]);s.D(0,.78,.1)},
 crack(s){head(s);eye(s,-.45,.34);eye(s,.45,.34);s.L([[.1,.92],[-.12,.5],[.12,.2],[-.08,-.1]]);s.L([[-.6,-.36],[-.36,-.62],[-.12,-.36],[.12,-.62],[.36,-.36],[.6,-.62]])},
 spot(s){head(s);s.O(0,.4,.34);s.D(0,.4,.14);for(const x of [-.5,0,.5]){s.L([[x*.62,-.1+Math.abs(x)*.1],[x,-.42]]);s.D(x*1.08,-.64,.1)}},
 bat(s,n){head(s);eye(s,-.42,.42,.2);eye(s,.42,.42,.2);s.C([[-.66,-.02],[.66,-.02],[.66,-.62],[-.66,-.62]]);for(let j=0;j<3;j++)if(j<n)s.D((j-1)*.42,-.32,.14);else s.O((j-1)*.42,-.32,.1)},
 match(s){for(const e of [-1,1]){s.L([[e*.06,.92],[e*.7,.92],[e*.9,.7],[e*.9,-.72],[e*.7,-.92],[e*.2,-.92],[e*.2,-.5],[e*.38,-.4],[e*.2,-.26],[e*.06,-.1],[e*.24,.3],[e*.06,.92]]);eye(s,e*.56,.34,.17)}},
 even(s){head(s);lid(s,-.42,.34);lid(s,.42,.34);nose(s);s.L([[-.5,-.45],[.5,-.45]]);for(const x of [-.24,.24])s.L([[x,-.28],[x,-.62]])},
 odd(s){head(s);lid(s,-.52,.16,.2);lid(s,.52,.16,.2);lid(s,0,.56,.2);s.L([[-.5,-.45],[.5,-.45]]);for(const x of [-.36,0,.36])s.L([[x,-.28],[x,-.62]])},
 heavy(s){s.C([[-.9,.0],[.9,.0],[1,-.2],[1,-.72],[.8,-.92],[-.8,-.92],[-1,-.72],[-1,-.2]]);lid(s,-.45,-.36);lid(s,.45,-.36);s.L([[-.3,-.7],[.3,-.7]]);s.C([[-.7,.14],[.7,.14],[.7,.5],[-.7,.5]]);s.C([[-.5,.64],[.5,.64],[.5,.98],[-.5,.98]])},
 fog(s){head(s);for(const y of [.52,.24,-.04])s.L([[-.62,y],[.62,y]]);s.O(0,-.5,.17)},
 low(s){s.L([[-.9,-.1],[-.9,.72],[-.7,.92],[.7,.92],[.9,.72],[.9,-.1]]);lid(s,-.42,.42);lid(s,.42,.42);for(const y of [-.18,-.56])s.L([[-1,y],[-.75,y+.18],[-.5,y],[-.25,y+.18],[0,y],[.25,y+.18],[.5,y],[.75,y+.18],[1,y]]);s.D(-.25,-.86,.1);s.D(.25,-.86,.1)}};
// THREAD: one line that never lifts. A line with a loose end = helps, a line that closes on itself = holds you back. A dot is a coin
const thread={
 gold(s){s.L([[0,.02],[.4,.02],[.4,.42],[-.4,.42],[-.4,-.4],[.84,-.4],[.84,.86],[-.84,.86],[-.84,-.84],[.84,-.84]]);s.D(-.02,.02,.17)},
 more(s){s.L([[-.9,-.86],[-.45,-.86],[-.45,-.43],[0,-.43],[0,0],[.45,0],[.45,.43],[.9,.43],[.9,-.86],[.45,-.86],[.45,-.43]]);s.D(0,.62,.19);s.L([[-.9,-.43],[-.9,.0],[-.45,.0],[-.45,.62],[-.2,.62]])},
 crack(s){s.L([[-.86,.86],[.1,.86],[.1,.43],[-.45,.43],[-.45,0],[.45,0],[.45,-.43],[-.1,-.43],[-.1,-.86],[.86,-.86]]);s.D(.66,.5,.16);s.D(-.66,-.5,.16)},
 spot(s){s.L([[-.8,-.62],[-.8,.1],[.8,.1],[.8,-.62]]);s.L([[0,-.62],[0,.5],[.36,.5],[.36,.92],[-.36,.92],[-.36,.5],[-.2,.5]]);for(const x of [-.8,0,.8])s.D(x,-.76,.17)},
 bat(s,n){s.L([[-.92,-.86],[-.92,.8],[-.31,.8],[-.31,-.8],[.31,-.8],[.31,.8],[.92,.8],[.92,-.86]]);for(let j=0;j<3;j++)if(j<n)s.D((j-1)*.615,[-.1,.1,-.1][j],.16);else s.D((j-1)*.615,[-.1,.1,-.1][j],.055)},
 match(s){const l=[[-.52,.02],[-.27,.02],[-.27,-.4],[-.92,-.4],[-.92,.56],[0,.56]];s.L([...l,...l.slice().reverse().map(([x,y])=>[-x,-y])]);s.D(-.55,.02,.16);s.D(.55,-.02,.16)},
 even(s){s.C([[-.92,.62],[-.28,.62],[-.28,.18],[.28,.18],[.28,.62],[.92,.62],[.92,-.62],[.28,-.62],[.28,-.18],[-.28,-.18],[-.28,-.62],[-.92,-.62]]);s.D(-.6,0,.13);s.D(.6,0,.13)},
 odd(s){s.C([[-.92,-.8],[-.92,.35],[-.52,.35],[-.52,-.3],[-.22,-.3],[-.22,.86],[.22,.86],[.22,-.3],[.52,-.3],[.52,.35],[.92,.35],[.92,-.8]]);for(const x of [-.6,0,.6])s.D(x,-.55,.11)},
 heavy(s){s.C(both([[0,-.92],[-.24,-.92],[-.24,-.4],[-.58,-.4],[-.58,.1],[-.92,.1],[-.92,.86]]));s.D(0,.5,.16);s.D(0,.02,.16)},
 fog(s){s.C([[-.95,.24],[-.58,.24],[-.58,.62],[.58,.62],[.58,.24],[.95,.24],[.95,-.24],[.58,-.24],[.58,-.62],[-.58,-.62],[-.58,-.24],[-.95,-.24]]);s.L([[-.5,0],[.5,0]])},
 low(s){s.C([[-.92,-.86],[-.92,.3],[-.55,.3],[-.55,-.1],[-.18,-.1],[-.18,.3],[.18,.3],[.18,-.1],[.55,-.1],[.55,.3],[.92,.3],[.92,-.86]]);s.L([[-.55,-.48],[.55,-.48]])}};
// two riffs on Thread, four signs each: Seal fills its whole square, line and stone equally wide; Curl is the same line, but round
const G=l=>l.map(([i,j])=>[-.9+.36*i,-.9+.36*j]);
const seal={
 gold(s){s.L(G([[5,0],[0,0],[0,5],[5,5],[5,1],[1,1],[1,4],[4,4],[4,2],[2,2],[2,3],[3,3]]))},
 match(s){s.L(G([[1,1],[1,4],[2,4],[2,0],[0,0],[0,5],[5,5],[5,0],[3,0],[3,4],[4,4],[4,1]]))},
 odd(s){s.C(G([[0,0],[0,5],[1,5],[1,1],[2,1],[2,5],[3,5],[3,1],[4,1],[4,5],[5,5],[5,0]]))},
 heavy(s){s.C(G([[0,5],[5,5],[5,3],[4,3],[4,1],[3,1],[3,0],[2,0],[2,1],[1,1],[1,3],[0,3]]));s.L(G([[1,4],[4,4]]));s.C(G([[2,2],[2,3],[3,3],[3,2]]))}};
const run=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n)), coil=(x,y,r0,r1,a1,turns)=>run(90,u=>{const a=a1-(1-u)*turns*PI*2,q=r0+(r1-r0)*u;return [x+q*Math.cos(a),y+q*Math.sin(a)]});
const curl={
 gold(s){s.L([...coil(0,.04,.1,.86,-H,2.5),[.4,-.86],[.95,-.86]]);s.D(0,.04,.15)},
 match(s){const l=coil(-.48,0,.08,.48,0,1.75);s.L([...l,...l.slice(0,-1).reverse().map(([x,y])=>[-x,-y])]);s.D(-.48,0,.13);s.D(.48,0,.13)},
 odd(s){s.C(run(120,u=>{const a=H+u*PI*2,q=.62+.32*Math.cos(3*(a-H));return [q*Math.cos(a),q*Math.sin(a)-.1]}));for(let j=0;j<3;j++){const a=H+j*PI*2/3;s.D(.58*Math.cos(a),.58*Math.sin(a)-.1,.12)}},
 heavy(s){s.C(run(100,u=>{const t=u*PI*2;return [.72*Math.sin(t)*(1-Math.cos(t)),.92*Math.cos(t)]}));s.D(0,.08,.12);s.D(0,-.42,.2)}};
window.SCRIPTS={rings,wedges,faces,thread,seal,curl};window.LWOF={seal:.19,curl:.16};
// a line that runs on along the wall and into the next one, all round the room; in the sign's own measure, w = half the wall
window.runPath=w=>{const p=new Path2D;for(const e of [-1,1])[[w,-.42],[1.3,-.42],[1.3,.42],[w-.32,.42],[w-.32,0],[1.68,0]].forEach(([x,y],i)=>i?p.lineTo(e*x,y):p.moveTo(e*x,y));return p};
window.LIMIT={even:1,odd:1,heavy:1,fog:1,low:1};
// a sign as paths: strokes and solids apart, so the same drawing can be a groove, a light or a line on paper
window.signPaths=(lang,key,n=3)=>{const st=new Path2D,so=new Path2D,dim=new Path2D,s={
  L(l){l.forEach((p,i)=>i?st.lineTo(...p):st.moveTo(...p))},C(l){s.L(l);st.closePath()},
  A(x,y,q,a,b){st.moveTo(x+q*Math.cos(a),y+q*Math.sin(a));st.arc(x,y,q,a,b)},O(x,y,q){s.A(x,y,q,0,PI*2);st.closePath()},
  D(x,y,q){so.moveTo(x+q,y);so.arc(x,y,q,0,PI*2)},F(l){(typeof l==='function'?l():l).forEach((p,i)=>i?so.lineTo(...p):so.moveTo(...p));so.closePath()},
  W(x,y,a,len,m,off){const c=Math.cos(a),q=Math.sin(a),w=.17*m,h=.24*m,at=(u,v)=>[x+c*u-q*v,y+q*u+c*v],p=off?dim:so;[[0,-w],[0,w],[h,w*.28],[len,0],[h,-w*.28]].forEach((e,i)=>i?p.lineTo(...at(...e)):p.moveTo(...at(...e)));p.closePath()}};
  SCRIPTS[lang][key](s,n);return {st,so,dim}};
})();
