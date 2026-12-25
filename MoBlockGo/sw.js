// Mo Block Go!: offline support. Bump VERSION when files change.
const VERSION='mobg-v10';
const ASSETS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/favicon-32.png','icons/cursor-hand.png','icons/cursor-hand@2x.png',
  'ui/back.webp','ui/close.webp','ui/games.webp','ui/gear.webp','ui/hand.webp','ui/help.webp','ui/home.webp','ui/lang-en.webp','ui/lang-id.webp','ui/lock.webp','ui/masjid.webp','ui/music-off.webp','ui/music-on.webp','ui/ok.webp','ui/play.webp','ui/sound-off.webp','ui/sound-on.webp','ui/star.webp','ui/undo.webp',
  'ui/tri.webp','ui/arrowH.webp','ui/arrowV.webp','ui/iceBadge.webp','ui/iceCover.webp','ui/iceCrack.webp','ui/iceMelt.webp',
  '../home/mo.webp','../NurConnect/fonts/fonts.css',
  '../NurConnect/fonts/fredoka-latin-700-normal.woff2','../NurConnect/fonts/fredoka-latin-500-normal.woff2',
  '../NurConnect/fonts/fredoka-latin-600-normal.woff2','../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mobg-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
