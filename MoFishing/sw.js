// Mo Fishing: offline support. Bump VERSION when files change.
const VERSION='mofi-v7';
const ASSETS=['./','index.html','three.min.js','manifest.webmanifest','icons/icon-192.png','icons/favicon-32.png',
  'wood.jpg','btn_zap.jpg','btn_bait.jpg','coin.jpg','gem.jpg','gear.jpg','star_on.jpg','star_off.jpg','chest.jpg','pu_freeze.jpg','pu_bomb.jpg','pu_magnet.jpg',
  '../NurConnect/fonts/fonts.css','../mo-voice.js','../voice/mo-f50c20bd.mp3','../voice/mo-67b137f3.mp3','../voice/mo-135825a3.mp3','../voice/mo-55f4981e.mp3','../voice/mo-1f1e8e84.mp3','../voice/mo-515a5cc5.mp3','../voice/manifest.js',
  '../NurConnect/fonts/fredoka-latin-500-normal.woff2','../NurConnect/fonts/fredoka-latin-600-normal.woff2','../NurConnect/fonts/fredoka-latin-700-normal.woff2',
  '../NurConnect/fonts/baloo-bhaijaan-2-arabic-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mofi-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
