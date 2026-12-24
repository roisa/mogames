// Mo Block Pop: offline support. Bump VERSION when files change.
const VERSION='mobp-v31';
const ASSETS=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/favicon-32.png','icons/cursor-hand.png','icons/cursor-hand@2x.png',
  'ui/back.webp','ui/close.webp','ui/games.webp','ui/gear.webp','ui/gift.webp','ui/hand.webp','ui/help.webp','ui/home.webp','ui/lang-en.webp','ui/lang-id.webp',
  'ui/lock.webp','ui/masjid.webp','ui/music-off.webp','ui/music-on.webp','ui/ok.webp','ui/play.webp','ui/sound-off.webp','ui/sound-on.webp','ui/star.webp',
  'art/b0.webp','art/b1.webp','art/b2.webp','art/b3.webp','art/b4.webp','art/b5.webp','art/b6.webp','art/b7.webp',
  'art/t-star.webp','art/t-moon.webp','art/t-lantern.webp','art/t-palm.webp','art/t-masjid.webp','art/t-camel.webp','art/board-frame.webp','art/bg-portrait.webp','art/bg-landscape.webp',
  'art/logo.webp','art/menu-adventure.webp','art/menu-endless.webp','art/menu-drop.webp','art/menu-crush.webp','arcade.js','crush-themes.js','art/crush/candy/0.webp','art/crush/candy/1.webp','art/crush/candy/2.webp','art/crush/candy/3.webp','art/crush/candy/4.webp','art/crush/candy/5.webp','art/fx-burst.webp','art/fx-glow.webp','art/fx-twinkle.webp','art/fx-star.webp',
  'art/star-gold.webp','art/star-grey.webp','art/ribbon.webp','art/gift.webp','art/trophy.webp','art/rainbow.webp',
  '../home/mo.webp','../NurConnect/fonts/fonts.css',
  '../NurConnect/fonts/fredoka-latin-700-normal.woff2','../NurConnect/fonts/fredoka-latin-500-normal.woff2',
  '../NurConnect/fonts/fredoka-latin-600-normal.woff2','../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mobp-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(ca=>ca.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
