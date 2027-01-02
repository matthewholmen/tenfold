// Offline support: keeps a copy of the game on the device.
// The saved copy opens at once (Jan 1 2027: before, the screen stayed black until every file had been checked, up to 2.5 seconds). The page then asks
// 'newer?' while Nibble bounces, and opens itself again if there is a newer version. So online the newest still wins; on a slow connection it's the next time.
// The files are kept as one set (Dec 30 2026): a page only ever gets files of its own version. Before, each file raced the clock by itself, so
// on a slow connection right after an update a new page could end up with an old room.js, and stay blank.
// The same file serves the root (live) and /dev/. Cache Storage is shared by the whole origin, so each copy names its
// sets after its own scope, and the root worker (whose scope covers /dev/) leaves /dev/ requests alone.
const SCOPE=self.registration.scope, BASE='coinsort-offline-'+new URL(SCOPE).pathname.replace(/\W+/g,'_'), SET=BASE+'~'; // a set: BASE~ and when it was saved
const FILES=['./','dm-sans.woff2','manifest.webmanifest','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','room.js','bossrooms.js','items.js','backdrop.js','tester.js'];
if(SCOPE.endsWith('/dev/'))FILES.push('builder.js'); // the level builder: only in the dev copy
const must=f=>f==='./'||f.endsWith('.js'); // without these there's no game; a missing icon never holds up an update

// the newest complete set, or '' (the page goes in last, so a set that has it has everything)
async function newest(){
  for(const n of (await caches.keys()).filter(n=>n.startsWith(SET)).sort().reverse())if(await (await caches.open(n)).match('./'))return n;
  return ''}
// GitHub says a file is good for ten minutes, so the browser would reuse an old script by itself without asking here: a saved one says to ask
const kept=async r=>{const h=new Headers(r.headers);h.set('cache-control','no-cache');h.delete('content-encoding');h.delete('content-length');return new Response(await r.blob(),{headers:h})};
const stamp=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified'));
// asks for every file; if one is new, all of them are saved as a new set. Returns the name of the set that's up to date
async function update(){
  const have=await newest(), old=have&&await caches.open(have);let news=!have;
  const got=await Promise.all(FILES.map(async f=>{
    const r=await fetch(f,{cache:'no-cache'}).catch(()=>null), was=old?await old.match(f):undefined;
    if(!r||!r.ok||r.redirected){if(must(f))throw new Error('no '+f);return [f,was]} // redirected: a wifi login page
    if(!stamp(r)||stamp(r)!==stamp(was))news=true;
    return [f,r]}));
  if(!news)return have;
  const name=SET+Date.now(), c=await caches.open(name);
  await Promise.all(got.filter(([f,r])=>r&&f!=='./').map(async([f,r])=>c.put(f,await kept(r))));await c.put('./',await kept(got[0][1]));
  for(const n of await caches.keys())if(n.startsWith(SET)&&n!==name&&n!==have)await caches.delete(n); // the last one stays: a page may be open on it
  return name}

self.addEventListener('install',e=>e.waitUntil(update().then(()=>self.skipWaiting())));
// what the versions before this one kept: this copy's single cache, and the root's from before the split
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await caches.delete(BASE);if(!SCOPE.endsWith('/dev/'))await caches.delete('coinsort-offline-v1');
  await self.clients.claim();
})()));

const uses=new Map();let last='', asked=0, busy=null; // which set each open page has; the last one handed out; when the last question was answered
const ask=()=>busy||=update().finally(()=>{busy=null;asked=Date.now()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(SCOPE))return;
  const path=r.url.slice(SCOPE.length).split(/[?#]/)[0];
  if(path.startsWith('dev/')||path==='dev')return; // the root worker doesn't handle /dev/
  const key=path===''||path==='index.html'?'./':path;
  if(!FILES.includes(key))return;
  e.respondWith((async()=>{
    if(r.mode==='navigate'){
      let n=await newest();
      if(!n)n=await ask().catch(()=>'');else if(Date.now()-asked>4000)e.waitUntil(ask().catch(()=>'')); // on a computer the page opens itself again in the phone frame: no need to ask twice
      if(!n)return fetch(r);
      last=n;uses.set(e.resultingClientId,n);while(uses.size>8)uses.delete(uses.keys().next().value);
      return await (await caches.open(n)).match('./')||fetch(r)}
    for(const n of [uses.get(e.clientId)||last,await newest()])if(n&&await caches.has(n)){const s=await (await caches.open(n)).match(key);if(s)return s}
    return fetch(r)})());
});
// a page asks whether there's something newer than what it got: 'wait', then 'yes' or 'no'
self.addEventListener('message',e=>{const p=e.ports[0];if(e.data!=='newer?'||!p)return;
  p.postMessage('wait');const have=uses.get(e.source?.id)||last;
  e.waitUntil((busy||(Date.now()-asked>4000?ask():newest())).then(n=>p.postMessage(n&&have&&n!==have?'yes':'no'),()=>p.postMessage('no')))});
