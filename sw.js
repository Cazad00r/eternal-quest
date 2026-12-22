// Çevrimdışı açılış. SURUM ve DOSYALAR satırlarını araclar/surum.mjs yazar; elle değiştirme.
const SURUM = 'f3a8842e6d5f';
const DOSYALAR = ["./","manifest.webmanifest","css/fonts.css","css/style.css","fonts/alegreya-sans-latin-400-normal.woff2","fonts/alegreya-sans-latin-500-normal.woff2","fonts/alegreya-sans-latin-700-normal.woff2","fonts/alegreya-sans-latin-900-normal.woff2","fonts/alegreya-sans-latin-ext-400-normal.woff2","fonts/alegreya-sans-latin-ext-500-normal.woff2","fonts/alegreya-sans-latin-ext-700-normal.woff2","fonts/alegreya-sans-latin-ext-900-normal.woff2","fonts/cinzel-latin-600-normal.woff2","fonts/cinzel-latin-800-normal.woff2","fonts/cinzel-latin-ext-600-normal.woff2","fonts/cinzel-latin-ext-800-normal.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","js/anim.js","js/app.js","js/audio.js","js/data.js","js/flora.js","js/fx.js","js/game.js","js/gear.js","js/geo.js","js/input.js","js/look.js","js/main.js","js/mobs.js","js/mobs2.js","js/models.js","js/quest.js","js/skin.js","js/store.js","js/story.js","js/ui.js","js/world.js","vendor/three.module.min.js"];
const AD = 'eternal-quest-' + SURUM;

// Dosyalar tek pakette iner: ya hepsi yeni sürümden gelir ya da eskisi çalışmaya devam eder
self.addEventListener('install', (e) => e.waitUntil(caches.open(AD).then((c) => c.addAll(DOSYALAR.map((f) => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((L) => Promise.all(L.filter((k) => k.startsWith('eternal-quest-') && k !== AD).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', (e) => { if (e.data === 'gec') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(AD).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
