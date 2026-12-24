// Mo Factory: offline support. Bump VERSION when files change.
const VERSION = 'mofa-v5';
// Needed to open the game at all.
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'css/play.css',
  'js/core/audio.js', 'js/core/i18n.js', 'js/core/prayer.js', 'js/core/save.js', 'js/core/util.js',
  'js/data/facts.js', 'js/data/levels.w1.js', 'js/data/products.js', 'js/data/text.js', 'js/data/worlds.js',
  'js/game/art.js', 'js/game/play.js', 'js/game/rules.js', 'js/main.js', 'js/ui/factory.js',
  'js/ui/flow.js', 'js/ui/parents.js', 'js/ui/screens.js', 'js/ui/ui.js', 'icons/icon-192.png',
  'icons/favicon-32.png', 'ui/back.webp', 'ui/close.webp', 'ui/games.webp', 'ui/gear.webp',
  'ui/hand.webp', 'ui/home.webp', 'ui/lang-en.webp', 'ui/lang-id.webp', 'ui/lock.webp',
  'ui/masjid.webp', 'ui/music-off.webp', 'ui/music-on.webp', 'ui/ok.webp', 'ui/play.webp',
  'ui/sound-off.webp', 'ui/sound-on.webp', 'art/ui/trophy.webp', 'art/mo/mo-cheer.webp', 'art/mo/mo-dua.webp',
  'art/mo/mo-jump.webp', 'art/mo/mo.webp', 'art/f/coin.webp', 'art/f/star.webp', 'art/f/star-grey.webp',
  'art/f/padlock.webp', 'art/f/badge-fruit.webp', 'art/f/badge-toy.webp', 'art/f/badge-sweet.webp', 'art/f/badge-robot.webp',
  'art/f/badge-space.webp', 'art/f/node-green.webp', 'art/f/node-gold.webp', 'art/f/node-silver.webp', 'art/f/node-boss.webp',
  'art/f/btn-pause.webp', 'art/f/btn-gear.webp', '../NurConnect/fonts/fonts.css', '../NurConnect/fonts/fredoka-latin-700-normal.woff2', '../NurConnect/fonts/fredoka-latin-500-normal.woff2',
  '../NurConnect/fonts/fredoka-latin-600-normal.woff2', '../NurConnect/fonts/baloo-bhaijaan-2-arabic-800-normal.woff2'];
// World 1 artwork: fetched in the background after install, so the first load stays fast.
const WORLD1 = [
  'art/products/apple.webp', 'art/products/avocado.webp', 'art/products/banana.webp', 'art/products/bell-pepper.webp', 'art/products/broccoli.webp',
  'art/products/carrot.webp', 'art/products/cherry.webp', 'art/products/chili.webp', 'art/products/coconut.webp', 'art/products/corn.webp',
  'art/products/eggplant.webp', 'art/products/fig.webp', 'art/products/grapes.webp', 'art/products/kiwi.webp', 'art/products/lemon.webp',
  'art/products/lettuce.webp', 'art/products/mango.webp', 'art/products/mangosteen.webp', 'art/products/orange.webp', 'art/products/papaya.webp',
  'art/products/peach.webp', 'art/products/pear.webp', 'art/products/peas.webp', 'art/products/pineapple.webp', 'art/products/pomegranate.webp',
  'art/products/potato.webp', 'art/products/pumpkin.webp', 'art/products/strawberry.webp', 'art/products/watermelon.webp', 'art/products/zucchini.webp',
  'art/f/basket.webp', 'art/f/belt-candy.webp', 'art/f/belt-classic.webp', 'art/f/belt-mint.webp', 'art/f/belt-sky.webp',
  'art/f/belt-sunny.webp', 'art/f/bin-blue.webp', 'art/f/bin-green.webp', 'art/f/bin-orange.webp', 'art/f/bin-pink.webp',
  'art/f/bin-purple.webp', 'art/f/bin-red.webp', 'art/f/bin-yellow.webp', 'art/f/blob-blue.webp', 'art/f/blob-green.webp',
  'art/f/blob-orange.webp', 'art/f/blob-pink.webp', 'art/f/blob-purple.webp', 'art/f/blob-red.webp', 'art/f/blob-yellow.webp',
  'art/f/board.webp', 'art/f/bottle-gold-cap.webp', 'art/f/bottle-gold.webp', 'art/f/bottle-orange-cap.webp', 'art/f/bottle-orange.webp',
  'art/f/bottle-purple-cap.webp', 'art/f/bottle-purple.webp', 'art/f/bottle-red-cap.webp', 'art/f/bottle-red.webp', 'art/f/bottle-yellow-cap.webp',
  'art/f/bottle-yellow.webp', 'art/f/box-closed.webp', 'art/f/box-open.webp', 'art/f/crate-blue.webp', 'art/f/crate-green.webp',
  'art/f/crate-purple.webp', 'art/f/crate-red.webp', 'art/f/crate-tan.webp', 'art/f/crate-yellow.webp', 'art/f/cream-circle.webp',
  'art/f/cream-heart.webp', 'art/f/cream-square.webp', 'art/f/cream-star.webp', 'art/f/cream-triangle.webp', 'art/f/cup.webp',
  'art/f/deco-bunting.webp', 'art/f/deco-clock.webp', 'art/f/deco-crescent.webp', 'art/f/deco-lantern.webp', 'art/f/deco-plant.webp',
  'art/f/deco-window.webp', 'art/f/dish.webp', 'art/f/feeder.webp', 'art/f/jelly-circle-blue.webp', 'art/f/jelly-circle-green.webp',
  'art/f/jelly-circle-orange.webp', 'art/f/jelly-circle-pink.webp', 'art/f/jelly-circle-purple.webp', 'art/f/jelly-circle-red.webp', 'art/f/jelly-circle-yellow.webp',
  'art/f/jelly-heart-blue.webp', 'art/f/jelly-heart-green.webp', 'art/f/jelly-heart-orange.webp', 'art/f/jelly-heart-pink.webp', 'art/f/jelly-heart-purple.webp',
  'art/f/jelly-heart-red.webp', 'art/f/jelly-heart-yellow.webp', 'art/f/jelly-square-blue.webp', 'art/f/jelly-square-green.webp', 'art/f/jelly-square-orange.webp',
  'art/f/jelly-square-pink.webp', 'art/f/jelly-square-purple.webp', 'art/f/jelly-square-red.webp', 'art/f/jelly-square-yellow.webp', 'art/f/jelly-star-blue.webp',
  'art/f/jelly-star-green.webp', 'art/f/jelly-star-orange.webp', 'art/f/jelly-star-pink.webp', 'art/f/jelly-star-purple.webp', 'art/f/jelly-star-red.webp',
  'art/f/jelly-star-yellow.webp', 'art/f/jelly-triangle-blue.webp', 'art/f/jelly-triangle-green.webp', 'art/f/jelly-triangle-orange.webp', 'art/f/jelly-triangle-pink.webp',
  'art/f/jelly-triangle-purple.webp', 'art/f/jelly-triangle-red.webp', 'art/f/jelly-triangle-yellow.webp', 'art/f/lane.webp', 'art/f/m-assemble.webp',
  'art/f/m-cap-on.webp', 'art/f/m-cap.webp', 'art/f/m-cut-on.webp', 'art/f/m-cut.webp', 'art/f/m-juice-on.webp',
  'art/f/m-juice.webp', 'art/f/m-mix.webp', 'art/f/m-paint.webp', 'art/f/m-wash-on.webp', 'art/f/m-wash.webp',
  'art/f/truck.webp'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE).then(() => { c.addAll(WORLD1).catch(() => {}); })).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mofa-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((ca) => ca.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true })));
});
