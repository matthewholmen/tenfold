// Plays sketches/tower.html's rules: node sketches/tower-bot.js 300
const src=require('fs').readFileSync(__dirname+'/tower.html','utf8').split('// RULES ─')[1].split('// END RULES')[0];
const N=+process.argv[2]||200;
new Function('N',"//"+src+`
const copy=o=>JSON.parse(JSON.stringify(o));
function coins(){for(let g=0;g<60&&!S.shop&&!S.over;g++){let best=0,m=null;const n=S.trays.length;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){if(!canMove(a,b))continue;const A=S.trays[a],B=S.trays[b],k=run(A);if(k>CAP-B.length)continue;let s=0;
    if(B.length){s=3+run(B)+(k==A.length?6:0);if(run(B)==B.length)s+=4;else if(run(A)==A.length)s-=8}
    else if(k<A.length)s=A[A.length-1-k]&&S.trays.some((t,i)=>i!=a&&i!=b&&t[t.length-1]==A[A.length-1-k])?2:0;
    if(s>best){best=s;m=[a,b]}}
  if(!m)break;move(...m)}}
function place(){let best=-1e9,m=null;S.crane.forEach((b,i)=>{for(let t=0;t<4;t++){for(let x=0;x<W;x++){const y=land(b,x);if(y<0)continue;let s=0;const g={};b.c.forEach(([cx,cy])=>g[(x+cx)+','+(y+cy)]=1);
  for(const[cx,cy]of b.c){s-=(y+cy-S.base)*2;for(let q=y+cy-1;q>=S.base&&!row(q)[x+cx]&&!g[(x+cx)+','+q];q--)s-=14}
  for(let q=S.base;q<roof();q++){let f=0;for(let c=0;c<W;c++)if(row(q)[c]||g[c+','+q])f++;s+=f*f/2;if(f==W&&!S.lit.includes(q))s+=12}
  if(s>best){best=s;m=[i,t,x]}}turn(b)}});
  if(!m||best<-45)return false;for(let t=0;t<m[1];t++)turn(S.crane[m[0]]);drop(m[0],m[2]);return true}
const out=Array(7).fill(0);let inc=[],spare=[],gold=[],full=0,steps=0;
for(let i=0;i<N;i++){fresh();for(;;){for(let g=0;g<80&&!S.shop&&!S.over;g++){const a=JSON.stringify(S);coins();while(!S.shop&&!S.over&&S.crane.length&&place());if(JSON.stringify(S)==a){
    if(S.crane.length>=hold())full++;break}}
  if(S.over){out[6]++;break}
  if(S.shop){(inc[S.r]??=[]).push(income());(gold[S.r]??=[]).push(S.gold);(spare[S.r]??=[]).push(S.deals);for(const k of[...S.shop].sort((a,b)=>cost(b)-cost(a)))buy(k);next();continue}
  steps++;if(!S.deals){out[S.r]++;break}deal()}}
const av=a=>a?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-';
console.log('lost in round',out.slice(0,6).join(' '),'| won',out[6],'of',N);console.log('deals left',spare.map(av).join(' '),'| income',inc.map(av).join(' '),'| gold',gold.map(av).join(' '),'| crane jams',full);
`)(N);
