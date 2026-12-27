// node tools/sim/traps.js: each trap's rule, checked exactly
const {loadRules}=require('./load.js');const A=require('assert');
const G0=(trays,seed=1)=>{const G=loadRules({seed});G.C=G.lvlCfg(G.fixLevel({cols:3,rows:3,brk:4,mv:{o:1},deal:{lo:1,hi:5,first:0},goal:{t:'make',v:6,n:9},trays:Array.from({length:9},(_,i)=>trays[i]||{})}));G.shapeCfg();G.newState();return G};
const h=(t,c)=>({h:{t,k:4},c}), rep=(v,n)=>Array(n).fill(v), tot=G=>G.S.slots.flat().length;
const used=(G,i,k)=>{A.equal(G.S.hz[i].t,'used');A(G.S.clr[i])};
let G=G0({0:h('tdown',rep(4,7)),1:{c:rep(4,3)}});A(!G.S.hz[0].s);G.doMove(1,0,3);G.doMerge();A.deepEqual(G.S.slots[0],[3,3]);used(G,0);
G=G0({0:h('tdown',rep(1,10))});G.doMerge();A.deepEqual(G.S.slots[0],[1,1]);
G=G0({0:h('tshort',rep(5,10))});G.doMerge();A.deepEqual(G.S.slots[0],[6]);A.equal(G.S.mk,1);
G=G0({0:h('tscat',rep(5,10))});G.doMerge();A.equal(G.S.slots[0].length,0);A.equal(tot(G),2);A.equal(G.S.mk,2);
G=G0({0:h('tpenny',rep(5,10))});G.doMerge();A(G.S.slots[0][0]===6&&G.S.slots[0][1]!==6);A.equal(G.S.mk,1);
G=G0({4:h('talarm',rep(5,10))});G.doMerge();A.equal(G.S.hz.filter(Boolean).length,2);used(G,4);
G=G0({0:h('tflip',[1,1,3]),1:{c:[3,3]}});G.doMove(1,0,2);A.deepEqual(G.S.slots[0],[3,3,3,1,1]);
G=G0({0:h('tflip',[3]),1:{c:[3,3]}});G.doMove(1,0,2);A(!G.S.hz[0].s);
G=G0({0:h('tglue',[3]),1:{c:[3,3]},3:{c:rep(1,10)}});G.doMove(1,0,2);A.equal(G.pourCount(0,1),0);G.doMerge();A.equal(G.pourCount(0,1),3);used(G,0);
G=G0({0:h('tdoor',rep(3,5)),1:{c:[3]},2:{c:[3]}});G.doMove(1,0,1);A.equal(G.S.slots[0].length,6);G.doMove(2,0,1);A.equal(G.S.slots[0].length,0);
for(let s=1;s<60;s++){G=G0({0:h('tdoor',[3])},s);for(let q=0;q<6;q++)G.doDeal();A(G.S.slots[0].length<=6&&!G.S.hz[0].s)}
G=G0({0:h('tleak',[2,3,4])});G.C.lvl.deal.share=10;G.doDeal();A.deepEqual(G.S.slots[0].slice(0,2),[3,4]);
G=G0({0:h('tmag',[2,3,4])});const a=G.doDeal();A.deepEqual(G.S.slots[0].slice(0,2),[2,3]);A.equal(Object.values(a).reduce((x,y)=>x+y),tot(G)-2);
// once only: the second merge on the same tray is a normal one
G=G0({0:h('tdown',rep(4,10))});G.doMerge();G.S.slots[0]=rep(4,10);G.doMerge();A.deepEqual(G.S.slots[0],[5,5]);
// Leak goes on until 4 merges break it, and then it's a used trap
G=G0({0:h('tleak',[2,3,4])});G.C.lvl.deal.share=10;G.doDeal();for(let q=0;q<4;q++){A.equal(G.S.hz[0].t,'tleak');G.S.slots=G.S.slots.map(()=>[]);G.S.slots[5]=rep(1,10);G.doMerge()}used(G,0);
// Pickaxe and Off switch: on a hidden trap, on a wrong guess (costs the item), never on a used one
for(const [k,t] of [['axe','tflip'],['off','tdown']]){G=G0({0:h(t,[1,2])});G.S.items[k]=3;A(G.doItem(k,0));k==='axe'?used(G,0):A(G.S.off[0].h.s&&!G.S.hz[0]);A(G.doItem(k,1));A(!G.S.hz[1]&&!G.S.off[1]&&!G.S.clr[1]);A.equal(G.S.items[k],1)}
G=G0({0:h('tdown',rep(4,10))});G.doMerge();G.S.items.axe=1;A(!G.doItem('axe',0)&&!G.canPlace(0));
// a level without traps: nothing to suspect
G=G0({1:{c:[1]}});G.S.items.axe=1;A(!G.doItem('axe',1));
console.log('all ten traps do what they say');
