#!/usr/bin/env node
// Draws the home-screen icon and the link preview in the look of the descent, with the game's own drawing code (dev/room.js), in
// headless Chrome. Icon: a pile in a lit stone doorway, warm for the live game, cold for dev, so the two home-screen apps are easy
// to tell apart. Preview: the title screen's room and the name. Needs Chrome, and the internet for the temple font.
//   node tools/icon.js          the dev icons and dev/preview.png (ship.sh copies the preview to the root)
//   node tools/icon.js --live   also the live icons, in the root. Only when the live game has this look
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), DEV = path.join(ROOT, 'dev'), CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const read = f => fs.readFileSync(path.join(DEV, f), 'utf8'), page = read('index.html');
const NAME = page.match(/const NAME='([^']+)'/)[1], PAPER = page.match(/PAPERS=\['(#\w+)'/)[1];
// a way into the room's own drawing functions
const DOOR = '  tint,turn,size,go,', src = read('room.js');
if (src.split(DOOR).length !== 2) throw new Error('room.js: the list of what makeRoom returns has changed');
const room = src.replace(DOOR, DOOR + 'art:s=>eval(s),');

const EMPTY = `hz:Array(9).fill(null),ice:[],fire:Array(9).fill(null),rb:[],tt:[],down:[],held:-1,up:0,pick:null,hall:0,bare:false,nudge:-1,keys:[]`;
// colours: background, its glow, stone, stone in shade, light in the doorway, light at its edge
const LIVE = ['#4a2340', '#8a3f4a', '#b8946a', '#8f6d4c', '#fff0b0', '#ff9a3c'], COLD = ['#0d1a2e', '#1d3a5c', '#7f8fa6', '#5c6b83', '#d8fbff', '#3fb8d8'];
const PILE = [2, 2, 1, 1, 10];
const icon = c => `const p=${JSON.stringify(c)};W=H=1024;
g.fillStyle=p[0];g.fillRect(0,0,W,H);const G0=g.createRadialGradient(512,470,200,512,470,760);G0.addColorStop(0,p[1]);G0.addColorStop(1,p[0]);g.fillStyle=G0;g.fillRect(0,0,W,H);
const cx=512,cy=470,ri=340,ro=446,arch=r=>{g.beginPath();g.moveTo(cx-r,1400);g.lineTo(cx-r,cy);g.arc(cx,cy,r,Math.PI,0);g.lineTo(cx+r,1400);g.closePath()};
arch(ro);g.fillStyle=p[2];g.fill();g.save();arch(ro);g.clip();g.fillStyle=p[3];g.fillRect(cx,0,600,1400);g.restore();
g.strokeStyle=INK;g.lineWidth=16;for(let q=0;q<=7;q++){const a=Math.PI+q*Math.PI/7;g.beginPath();g.moveTo(cx+ri*Math.cos(a),cy+ri*Math.sin(a));g.lineTo(cx+ro*Math.cos(a),cy+ro*Math.sin(a));g.stroke()}
for(const y of [660,850])for(const s of [-1,1]){g.beginPath();g.moveTo(cx+s*ri,y);g.lineTo(cx+s*ro,y);g.stroke()}
g.lineWidth=22;arch(ro);g.stroke();arch(ri);const L=g.createRadialGradient(cx,520,60,cx,520,520);L.addColorStop(0,p[4]);L.addColorStop(1,p[5]);g.fillStyle=L;g.fill();g.stroke();
VW={slots:ALL.map(i=>i===4?${JSON.stringify(PILE)}:[]),ench:Array(9).fill(''),open:Array(9).fill(false),${EMPTY},set:1,paper:p[0]};
SIZE=3;S1=710;ox=512;oy=755;ang=Math.PI/4;tm=1.2;const w0=LW;LW=5;aim();setRoom(1,p[0]);pile(4,0);LW=w0`;
const preview = `W=1200;H=630;VW={slots:[[3,3,3,3,1,1],[2,2,2],[],[4,4,4,4,4],[],[1,1,1,1,1,1,1],[2,2],[],[5,5,5,3]],ench:['','spring','','','','','forge','',''],open:Array(9).fill(true),${EMPTY},set:0,paper:'${PAPER}'};
SIZE=3;walls=true;const m=SIZE*GAP*Math.SQRT2,all=m*KY+(HIGH+BD+.12)*KZ;S1=114;ox=880;oy=(H-all*S1)/2+(HIGH*KZ+m*KY/2)*S1;ang=Math.PI/4;tm=1.2;aim();setRoom(VW.set,VW.paper);
A.back();A.room();dressedNow();ALL.slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>pile(i,0));A.front(0);
const L=g.createLinearGradient(0,0,600,0);L.addColorStop(0,'rgba(38,20,48,.75)');L.addColorStop(1,'rgba(38,20,48,0)');g.fillStyle=L;g.fillRect(0,0,600,H);
g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#ffeed0';let z=124;do g.font='700 '+--z+'px Skranji';while(g.measureText('${NAME}').width>470);g.fillText('${NAME}',66,300);
g.font='500 33px DM';['Sort coins into trays.','Ten matching coins become','two of the next number.'].forEach((t,i)=>g.fillText(t,70,364+i*46))`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tenfold-icon-'));
function shot(out, w, h, draw) {
  const f = path.join(tmp, path.basename(out) + '.html');
  fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:DM;font-weight:100 1000;src:url("file://${encodeURI(path.join(DEV, 'dm-sans.woff2'))}")}*{margin:0}body{overflow:hidden}canvas{display:block}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Skranji:wght@700&display=swap"><canvas id="pic" width="${w}" height="${h}" style="width:${w}px;height:${h}px"></canvas><canvas id="room"></canvas>
<script>${read('bossrooms.js')}</script><script>${read('items.js')}</script><script>${room}</script><script>
const R=makeRoom(document.getElementById('room'),{V:v=>v,K:()=>0,hidden:()=>false,opp:i=>i,still:true,wake:()=>false,tap(){},door(){},key:()=>"",run:s=>{let n=0;for(let i=s.length-1;i>=0&&s[i]===s.at(-1);i--)n++;return n}});
onload=async()=>{const f=await Promise.all([document.fonts.load('700 20px Skranji'),document.fonts.load('500 20px DM')]);if(!f[0].length||!f[1].length)throw 0;
R.setLook(true,'#433c50');R.art(${JSON.stringify(`aside(document.getElementById('pic').getContext('2d'),()=>{${draw}})`)});document.title='drawn'}</script>`);
  const run = a => execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${path.join(tmp, 'profile')}`, '--virtual-time-budget=4000', `--window-size=${w},${h}`, ...a, 'file://' + f], { stdio: ['ignore', 'pipe', 'ignore'], timeout: 30000, maxBuffer: 1 << 26 });
  if (!/<title>drawn/.test(run(['--dump-dom']))) throw new Error(path.basename(out) + ' was not drawn (no internet for the font, or room.js has changed)');
  run([`--screenshot=${out}`]);
}
try {
  for (const [dir, c] of [[DEV, COLD], ...(process.argv.includes('--live') ? [[ROOT, LIVE]] : [])]) {
    const big = path.join(tmp, 'big.png'); shot(big, 1024, 1024, icon(c));
    for (const [n, px] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['favicon-32.png', 32]]) execFileSync('sips', ['-z', px, px, big, '--out', path.join(dir, n)], { stdio: 'ignore' });
    console.log('wrote the icons in', path.relative(ROOT, dir) || 'the root');
  }
  shot(path.join(DEV, 'preview.png'), 1200, 630, preview); console.log('wrote dev/preview.png');
  if (process.env.SHOW) shot(process.env.SHOW, 1024, 1024, icon(LIVE)); // a look at the live icon without writing it
} finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); }
