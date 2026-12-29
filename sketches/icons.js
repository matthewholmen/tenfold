#!/usr/bin/env node
// Six ideas for a new app icon, drawn with the game's own code (dev/room.js, dev/items.js) in headless Chrome.
//   node sketches/icons.js 2 6    redraws only those, much quicker (the overview always)
//   node sketches/icons.js        writes sketches/icons/1-….png (1024 px) and the overview sketches/icons.png
// Once one is picked, its drawing goes into tools/icon.js.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const DEV = path.join(__dirname, '../dev'), OUT = path.join(__dirname, 'icons'), CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const read = f => fs.readFileSync(path.join(DEV, f), 'utf8');
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('changed in the game: ' + a); return s.replace(a, b) };
// ways into the drawing code, and a camera that can be moved
const room = swap(swap(read('room.js'), '  tint,turn,size,go,', '  tint,turn,size,go,art:s=>eval(s),items:()=>IT,'), 'const KY=.766,KZ=.643,', 'let KY=.766,KZ=.643;const ');
const items = swap(read('items.js'), '  has:k=>k in OBJ,object,', '  has:k=>k in OBJ,object,art:s=>{sync();return eval(s)},');

const EMPTY = `hz:Array(9).fill(null),ice:[],fire:Array(9).fill(null),rb:[],tt:[],down:[],held:-1,up:0,pick:null,hall:0,bare:false,nudge:-1,keys:[]`;
const bg = (a, b, y = 480) => `g.fillStyle='${b}';g.fillRect(0,0,W,H);{const q=g.createRadialGradient(512,${y},60,512,${y},720);q.addColorStop(0,'${a}');q.addColorStop(1,'${b}');g.fillStyle=q;g.fillRect(0,0,W,H)}`;
const rays = (c, y, n = 14) => `g.fillStyle='${c}';for(let k=0;k<${n};k++){const a=(k+.25)*Math.PI*2/${n},b=a+Math.PI/${n};g.beginPath();g.moveTo(512,${y});g.lineTo(512+1300*Math.cos(a),${y}+1300*Math.sin(a));g.lineTo(512+1300*Math.cos(b),${y}+1300*Math.sin(b));g.fill()}`;
const thing = (list, s, y, pose, ew) => `S1=${s};ox=512;oy=${y};ang=Math.PI/4;aim();IT.art(${JSON.stringify(`EW=${ew};GL=1;things(rz(ry(rx(flatF([0,0,0]),${pose[0]}),${pose[1]}),${pose[2]}),${list},{ss:2})`)});`;
const board = (slots, ench, set) => `VW={slots:${JSON.stringify(slots)},ench:${JSON.stringify(ench)},open:Array(9).fill(true),${EMPTY},set:${set},paper:'#000000'};ang=Math.PI/4;tm=1.2;aim();setRoom(${set},'#000000');`;
const E9 = Array(9).fill('');

const ICONS = [
  ['ten', 'The coin', bg('#8f3ee6', '#3b1470') + `KY=.955;KZ=.3;S1=1010;LW=11;ox=512;oy=540;ang=Math.PI/4;aim();gem(0,0,0,T,R,gemOf(10));cap(0,0,T,R,gemOf(10));{const [X,Y]=P(0,0,T);big(10,X,Y+14,R*S1*.98,.84)}`],
  ['name', 'Ten', bg('#ff8a4a', '#c02a3c') + thing(`(()=>{
      const one=ext([[-.3,-1],[.34,-1],[.34,1],[-.06,1],[-.56,.66],[-.56,.28],[-.3,.4]],0,.2,['#fffaf0','#f1dfc4','#a98a72']);
      const z=lat([[.42,.08],[.54,.2],[.88,.2],[1.04,.06],[1.04,-.2],[.42,-.2],[.42,.08]],8,Gc(2),{ax:'z',ph:Math.PI/8});z.f.splice(-2);
      return [mv(one,-.94,0,0),mv(z,.62,0,0)]})()`, 268, 512, [.36, -.2, 0], 13)],
  ['nibble', 'Nibble', bg('#5ff0d2', '#0e8a86') + thing(`OBJ.nibble()`, 385, 512, [.2, -.36, 0], 12)],
  ['board', 'The board', bg('#4a5fd8', '#1b1650') + `LW=4.6;S1=204;BD=1.05;ox=512;oy=490;` + board([[1,1,1], [3,3], [2,2,2,2], [4,4], [10,10,10,10,10], [6,6], [5,5,5], [7,7], [9]], E9, 0) + `plainSides();ALL.forEach(i=>floorPlane(...pos(i),0,f=>A.tile(i,f,false)));dressedNow();ALL.slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>pile(i,0));`],
  ['merge', 'The merge', bg('#ffe27a', '#f07a1c', 430) + rays('rgba(255,250,215,.38)', 430) + `LW=6;S1=470;BD=1.25;ox=512;oy=720;grid(1,1,1);` + board([[]], ['gold'], 0) + `plainSides();dressedNow();pile(0,0);glow(512,600,430,'255,250,200',.95);coinOf(2,-.31,.31,1.02,1.05);coinOf(2,.31,-.31,.62,1.05);`],
  ['pile', 'Close up', `KY=.5;KZ=.866;S1=1330;LW=11;ox=512;oy=965;ang=Math.PI/4;aim();[[2,2],[1,2],[3,2],[2,2],[1,2]].forEach(([v,n],k)=>{for(let j=0;j<n;j++)A.coin(v,0,0,(k*2+j-1)*T,1.05,true,j>0);A.tag(v,n,0,0,(k*2-1)*T)});`],
];

const ASK = process.argv.slice(2).map(Number), DO = ICONS.filter((_, n) => !ASK.length || ASK.includes(n + 1));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tenfold-icons-'));
const FONT = `@font-face{font-family:"DM Sans";font-weight:100 1000;src:url("file://${encodeURI(path.join(DEV, 'dm-sans.woff2'))}")}`;
const run = (f, w, h, ...a) => execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${path.join(tmp, 'profile')}`, '--virtual-time-budget=5000', `--window-size=${w},${h}`, ...a, 'file://' + f], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000, maxBuffer: 1 << 28 }).toString();
try {
  fs.mkdirSync(OUT, { recursive: true });
  // all of them in one page, so Chrome starts only once; the pictures come back as text in the page
  const f0 = path.join(tmp, 'draw.html');
  fs.writeFileSync(f0, `<!DOCTYPE html><meta charset="utf-8"><style>${FONT}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Skranji:wght@700&display=swap"><canvas id="room"></canvas>
<script>${read('bossrooms.js')}</script><script>${items}</script><script>${room}</script><script>
onload=async()=>{try{const f=await document.fonts.load('700 20px Skranji');if(!f.length)throw Error('no font');
for(const [id,draw] of ${JSON.stringify(DO.map(([id, , draw]) => [id, draw]))}){const R=makeRoom(document.getElementById('room'),{V:v=>v,K:()=>0,hidden:()=>false,opp:i=>i,traps:()=>null,extra:()=>null,still:true,wake:()=>false,tap(){},door(){},key:()=>"",run:s=>1});
const c=document.createElement('canvas');c.width=c.height=1024;window.PIC=c;R.setLook(true,'#433c50');R.art('aside(PIC.getContext("2d",{willReadFrequently:true}),()=>{W=H=1024;'+draw+'})');const p=document.createElement('pre');p.id=id;p.textContent=c.toDataURL();document.body.append(p)}
document.title='drawn'}catch(e){document.title='ERR '+e.stack}}</script>`);
  const dom = run(f0, 800, 600, '--dump-dom'), t = dom.match(/<title>([^<]*)/)?.[1]; if (t !== 'drawn') throw new Error('not drawn: ' + t);
  DO.forEach(([id]) => fs.writeFileSync(path.join(OUT, `${ICONS.findIndex(c => c[0] === id) + 1}-${id}.png`), Buffer.from(dom.match(new RegExp(`<pre id="${id}">data:image/png;base64,([^<]*)`))[1], 'base64')));
  // the overview: big, and at the size of a home screen, on a light and a dark one
  const src = (n, id) => 'file://' + encodeURI(path.join(OUT, `${n + 1}-${id}.png`)), f = path.join(tmp, 'all.html');
  const row = c => `<div class="row ${c}">${[...ICONS.map(([id], n) => src(n, id)), 'file://' + encodeURI(path.join(DEV, '../icon-512.png'))].map(s => `<span><img src="${s}"></span>`).join('')}</div>`;
  fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><style>${FONT}*{margin:0;box-sizing:border-box}body{width:1080px;background:#f3efe8;font:700 30px "DM Sans";color:#1c0d24;padding:40px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:34px 32px}.g img{width:100%;border-radius:22.5%;display:block}.g p{margin-top:12px;text-align:center}
.row{display:flex;justify-content:space-between;padding:26px 30px;border-radius:30px;margin-top:22px;background:#dfe8f2}.row.d{background:#15131c}.row img{width:112px;border-radius:22.5%;display:block}h2{font-size:24px;margin-top:36px;font-weight:600}</style>
<div class="g">${ICONS.map(([id, name], n) => `<div><img src="${src(n, id)}"><p>${n + 1}. ${name}</p></div>`).join('')}</div><h2>Home screen size (last one is the icon now)</h2>${row('')}${row('d')}`);
  run(f, 1080, 1270, `--screenshot=${path.join(__dirname, 'icons.png')}`); console.log('wrote sketches/icons.png');
} finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); }
