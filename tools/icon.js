#!/usr/bin/env node
// Draws the home-screen icon and the link preview in the look of the descent, with the game's own drawing code (dev/room.js), in
// headless Chrome. Icon: Nibble, one of the friends (dev/items.js), on teal for the live game and on gold for dev, so the two
// home-screen apps are easy to tell apart. The other ideas: sketches/icons.js. Preview: the title screen's room and the name. Needs Chrome, and the internet for the temple font.
//   node tools/icon.js          the dev icons and dev/preview.png (ship.sh copies the preview to the root)
//   node tools/icon.js --icons  without the preview
//   node tools/icon.js --live   also the live icons, in the root. Only when the live game has this look
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, execFile } = require('child_process'), exec = require('util').promisify(execFile);
const ROOT = path.join(__dirname, '..'), DEV = path.join(ROOT, 'dev'), CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const read = f => fs.readFileSync(path.join(DEV, f), 'utf8'), page = read('index.html');
const NAME = page.match(/const NAME='([^']+)'/)[1], PAPER = page.match(/PAPERS=\['(#\w+)'/)[1];
// a way into the room's own drawing functions
const DOOR = '  tint,turn,size,go,', src = read('room.js');
if (src.split(DOOR).length !== 2) throw new Error('room.js: the list of what makeRoom returns has changed');
const HAS = '  has:k=>k in OBJ,object,', its = read('items.js');
if (its.split(HAS).length !== 2) throw new Error('items.js: the list of what makeItems returns has changed');
const items = its.replace(HAS, HAS + 'art:s=>{sync();return eval(s)},');
const room = src.replace(DOOR, DOOR + 'art:s=>eval(s),');

const EMPTY = `hz:Array(9).fill(null),ice:[],fire:Array(9).fill(null),rb:[],tt:[],down:[],held:-1,up:0,pick:null,hall:0,bare:false,nudge:-1,keys:[]`;
// preview-sky.png: the sunset the Ruins had until Dec 28 2026. The game has grain there now, but Matt likes the link's picture with it
// colours: the middle, the corners
const LIVE = ['#5ff0d2', '#0e8a86'], DEVC = ['#ffe07a', '#ee8a1c'];
const icon = c => `W=H=1024;g.fillStyle='${c[1]}';g.fillRect(0,0,W,H);const G0=g.createRadialGradient(512,480,60,512,480,720);G0.addColorStop(0,'${c[0]}');G0.addColorStop(1,'${c[1]}');g.fillStyle=G0;g.fillRect(0,0,W,H);
S1=385;ox=oy=512;ang=Math.PI/4;aim();IT.art('EW=12;GL=1;things(rz(ry(rx(flatF([0,0,0]),.2),-.36),0),OBJ.nibble(),{ss:2})')`;
const preview = `W=1200;H=630;VW={slots:[[3,3,3,3,1,1],[2,2,2],[],[4,4,4,4,4],[],[1,1,1,1,1,1,1],[2,2],[],[5,5,5,3]],ench:['','spring','','','','','forge','',''],open:Array(9).fill(true),${EMPTY},set:0,paper:'${PAPER}'};
SIZE=3;walls=true;const m=SIZE*GAP*Math.SQRT2,all=m*KY+(HIGH+BD+.12)*KZ;S1=114;ox=880;oy=(H-all*S1)/2+(HIGH*KZ+m*KY/2)*S1;ang=Math.PI/4;tm=1.2;aim();setRoom(VW.set,VW.paper);
g.drawImage(document.getElementById('sky'),0,0);A.room();dressedNow();ALL.slice().sort((a,b)=>depth(...pos(a))-depth(...pos(b))).forEach(i=>pile(i,0));A.front(0);
const L=g.createLinearGradient(0,0,600,0);L.addColorStop(0,'rgba(38,20,48,.75)');L.addColorStop(1,'rgba(38,20,48,0)');g.fillStyle=L;g.fillRect(0,0,600,H);
g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#ffeed0';let z=124;do g.font='700 '+--z+'px Skranji';while(g.measureText('${NAME}').width>470);g.fillText('${NAME}',66,300);
g.font='500 33px DM';['A calm little coin sorter,','until the board turns on you.'].forEach((t,i)=>g.fillText(t,70,364+i*46))`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tenfold-icon-'));
async function shot(out, w, h, draw) {
  const f = path.join(tmp, path.basename(out) + '.html');
  fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:DM;font-weight:100 1000;src:url("file://${encodeURI(path.join(DEV, 'dm-sans.woff2'))}")}*{margin:0}body{overflow:hidden}canvas{display:block}</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Skranji:wght@700&display=swap"><canvas id="pic" width="${w}" height="${h}" style="width:${w}px;height:${h}px"></canvas><canvas id="room"></canvas><img id="sky" hidden src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'preview-sky.png')).toString('base64')}">
<script>${read('bossrooms.js')}</script><script>${items}</script><script>${room}</script><script>
const R=makeRoom(document.getElementById('room'),{V:v=>v,K:()=>0,hidden:()=>false,opp:i=>i,still:true,wake:()=>false,tap(){},door(){},key:()=>"",run:s=>{let n=0;for(let i=s.length-1;i>=0&&s[i]===s.at(-1);i--)n++;return n}});
onload=async()=>{const f=await Promise.all([document.fonts.load('700 20px Skranji'),document.fonts.load('500 20px DM')]);if(!f[0].length||!f[1].length)throw 0;
R.setLook(true,'#433c50');R.art(${JSON.stringify(`aside(document.getElementById('pic').getContext('2d'),()=>{${draw}})`)});document.title='drawn'}</script>`);
  const run = a => exec(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${f}.profile`, '--virtual-time-budget=4000', `--window-size=${w},${h}`, ...a, 'file://' + f], { timeout: 60000, maxBuffer: 1 << 26 });
  if (!/<title>drawn/.test((await run(['--dump-dom'])).stdout)) throw new Error(path.basename(out) + ' was not drawn (no internet for the font, or room.js has changed)');
  await run([`--screenshot=${out}`]);
}
(async () => { try {
  const sets = [[DEV, DEVC], ...(process.argv.includes('--live') ? [[ROOT, LIVE]] : [])];
  await Promise.all([...sets.map(async ([dir, c], n) => {
    const big = path.join(tmp, `big${n}.png`); await shot(big, 1024, 1024, icon(c));
    for (const [f, px] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512], ['favicon-32.png', 32]]) execFileSync('sips', ['-z', px, px, big, '--out', path.join(dir, f)], { stdio: 'ignore' });
    console.log('wrote the icons in', path.relative(ROOT, dir) || 'the root');
  }), process.argv.includes('--icons') ? 0 : shot(path.join(DEV, 'preview.png'), 1200, 630, preview).then(() => console.log('wrote dev/preview.png')),
  process.env.SHOW && shot(process.env.SHOW, 1024, 1024, icon(LIVE))]); // SHOW: a look at the live icon without writing it
} finally { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 }); } })().catch(e => { console.error(e); process.exit(1) });
