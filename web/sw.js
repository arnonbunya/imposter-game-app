// Offline support. The whole game is saved on install and always served from that copy, so it opens
// instantly with no signal. Each launch checks for a newer version in the background and swaps it in
// only if every file arrived, ready for the next launch.
const CACHE = 'crumbluff';
const FILES = ['./', 'style.css', 'words.js', 'art.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'fonts/figtree-latin-wght-normal.woff2', 'fonts/figtree-latin-ext-wght-normal.woff2', 'fonts/shrikhand-latin-400-normal.woff2', 'fonts/shrikhand-latin-ext-400-normal.woff2'];

async function refresh() {
  const got = await Promise.all(FILES.map(async f => {
    const r = await fetch(f, { cache: 'no-cache' });
    if (!r.ok || r.redirected) throw new Error(`Could not save ${f}`);
    return [f, r];
  }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => c.put(f, r)));
}

self.addEventListener('install', e => e.waitUntil(refresh().then(() => self.skipWaiting())));
// Clear copies saved under the game's old name.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('bluffet')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = e.request.mode === 'navigate' && url.pathname === new URL('./', location).pathname;
  if (page) e.waitUntil(refresh().catch(() => {}));
  e.respondWith(caches.match(page ? './' : e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
