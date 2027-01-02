// The picture an iPhone shows while the game opens from the home screen, before the page itself is there (Jan 1 2027; without it that moment is black):
// Nibble on the page's colour, where he bounces a moment later. Run again when Nibble changes:  node tools/launch.js   → dev/launch/*.png, and prints the <link> lines
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', root = path.join(__dirname, '..'), out = path.join(root, 'dev/launch');
const SIZES = [[440, 956, 3], [420, 912, 3], [402, 874, 3], [430, 932, 3], [393, 852, 3], [428, 926, 3], [390, 844, 3], [375, 812, 3], [414, 896, 3], [414, 896, 2], [414, 736, 3], [375, 667, 2], [320, 568, 2]];
const css = fs.readFileSync(path.join(root, 'dev/index.html'), 'utf8'), pic = /url\((data:image\/webp;base64,[^)]+)\) center\/contain/.exec(css)[1], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'launch-'));
fs.mkdirSync(out, { recursive: true });
for (const [w, h, q] of SIZES) {
  const f = path.join(tmp, 'p.html'), name = `${w * q}x${h * q}.png`;
  fs.writeFileSync(f, `<body style="margin:0;background:#3c2745;overflow:hidden"><i style="position:fixed;left:50%;top:calc(50% + 40px);width:76px;height:14px;margin-left:-38px;border-radius:50%;background:#0006"></i><i style="position:fixed;left:50%;top:calc(50% - 48px);width:96px;height:96px;margin-left:-48px;background:url(${pic}) center/contain no-repeat">`);
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', `--user-data-dir=${path.join(tmp, 'prof')}`, `--force-device-scale-factor=${q}`, `--window-size=${w},${h}`, `--screenshot=${path.join(out, name)}`, 'file://' + f], { stdio: 'ignore' });
  console.log(`<link rel="apple-touch-startup-image" media="(device-width:${w}px) and (device-height:${h}px) and (-webkit-device-pixel-ratio:${q}) and (orientation:portrait)" href="launch/${name}">`); }
fs.rmSync(tmp, { recursive: true });
