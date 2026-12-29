// Offline support: keeps a copy of the game on the device.
// Online, the newest version wins; with no (or very slow) connection, the saved copy is used.
// The same file serves the root (live) and /dev/. Cache Storage is shared by the whole origin, so each copy names its
// cache after its own scope, and the root worker (whose scope covers /dev/) leaves /dev/ requests alone.
const SCOPE=self.registration.scope, CACHE='coinsort-offline-'+new URL(SCOPE).pathname.replace(/\W+/g,'_');
const FILES=['./','dm-sans.woff2','manifest.webmanifest','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','room.js','bossrooms.js','items.js','backdrop.js','tester.js'];
if(SCOPE.endsWith('/dev/'))FILES.push('builder.js'); // the level builder: only in the dev copy, and always as new as the page
const WAIT=2500; // ms before giving up on a slow connection

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
// only this copy's own caches may be cleaned up: the root's old single cache (before the split)
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  if(!SCOPE.endsWith('/dev/'))await caches.delete('coinsort-offline-v1');
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  const r=e.request,page=r.mode==='navigate';
  if(r.method!=='GET'||!r.url.startsWith(SCOPE))return;
  const path=r.url.slice(SCOPE.length).split(/[?#]/)[0];
  if(path.startsWith('dev/')||path==='dev')return; // the root worker doesn't handle /dev/
  const key=path===''||path==='index.html'?'./':path;
  if(!FILES.includes(key))return;
  const net=caches.open(CACHE).then(async c=>{
    const res=await fetch(key,{cache:'no-cache'});
    if(!res.ok||res.redirected)throw new Error('bad response'); // e.g. a wifi login page
    await c.put(key,res.clone());
    return res;
  });
  const saved=()=>caches.open(CACHE).then(c=>c.match(key));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    if(!page&&!['builder.js','room.js','bossrooms.js','items.js','backdrop.js','tester.js'].includes(key)){const s=await saved();return s||net}
    const slow=new Promise(ok=>setTimeout(ok,WAIT));
    const first=await Promise.race([net.catch(()=>{}),slow]);
    return first||await saved()||net;
  })());
});
