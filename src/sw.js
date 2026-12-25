// Keeps a copy of what this visitor has already loaded, so the page opens again with a weak signal or none.
const NAME = 'dungguan-__VERSION__';
const box = () => caches.open(NAME);
addEventListener('install', (e) => e.waitUntil(box().then((c) => c.add('./')).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((n) => n.startsWith('dungguan-') && n !== NAME).map((n) => caches.delete(n)))).then(() => clients.claim())));
// The page sends the list of files it loaded before this worker was ready.
addEventListener('message', (e) => e.waitUntil(box().then((c) => Promise.all(e.data.map(async (u) => (await c.match(u)) || c.add(u).catch(() => {}))))));
// The page itself: newest copy first, but after 2.5 seconds the saved copy wins.
async function page(req) {
  const c = await box(), saved = await c.match('./');
  const fresh = fetch(req).then((r) => { if (r.ok) c.put('./', r.clone()); return r; });
  if (!saved) return fresh;
  return Promise.race([fresh.catch(() => saved), new Promise((done) => setTimeout(done, 2500, saved))]);
}
async function file(req) { const c = await box(), hit = await c.match(req); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
addEventListener('fetch', (e) => { const r = e.request; if (r.method === 'GET' && r.url.startsWith(registration.scope)) e.respondWith(r.mode === 'navigate' ? page(r) : file(r)); });
