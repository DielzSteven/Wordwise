// Makes WordWise work offline, and receives screenshots shared from other apps once it's installed.
// It always asks the internet first, so visitors get a new version as soon as it's live. There is no version number to change here.
// The saved copy is only used when there's no connection, or when it's too slow.
const CACHE = 'wordwise',
  SLOW = 5000,
  BASE = new URL('./', self.location).href,
  SHARED = BASE + 'shared-screenshot';
// The page and the files that only work with the same version of it. They're fetched and saved as one set, and always opened from
// that set, so a new page never runs old code
const PARTS = ['./', 'style.css', 'shapes.js', 'ocr.js', 'app.js', 'words5.json'].map(
  f => new URL(f, BASE).href,
);
const keyOf = url => {
  const u = new URL(url);
  u.search = '';
  u.hash = '';
  return u.href === BASE + 'index.html' ? BASE : u.href;
};
const wait = ms => new Promise(ok => setTimeout(ok, ms));
// ready: when the new set may replace the saved one
async function saveParts(ready) {
  // no-cache: ask the site whether the browser's copy is still right. It would use one up to 10 minutes old without asking
  const got = await Promise.all(PARTS.map(url => fetch(url, { cache: 'no-cache' })));
  const bad = got.find(r => !r.ok);
  if (bad) throw new Error(`${bad.url}: ${bad.status}`);
  const set = await Promise.all(
    got.map(async r => {
      // saved with no-cache too, so the browser asks here every time and doesn't reuse a part from an older set
      const headers = new Headers(r.headers);
      headers.set('Cache-Control', 'no-cache');
      // the browser has already unzipped it
      headers.delete('Content-Encoding');
      headers.delete('Content-Length');
      return new Response(await r.blob(), { headers });
    }),
  );
  if (ready) await ready();
  const c = await caches.open(CACHE);
  await Promise.all(set.map((r, i) => c.put(PARTS[i], r)));
}
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(saveParts());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// the installed app asks for the full word list, so every game works offline
self.addEventListener('message', e => {
  if (e.data !== 'all') return;
  const save = async () => {
    const c = await caches.open(CACHE);
    if (await c.match(BASE + 'dict.json')) return;
    const r = await fetch(BASE + 'dict.json');
    if (r.ok) await c.put(BASE + 'dict.json', r);
  };
  e.waitUntil(save().catch(() => {}));
});
async function openPage(e) {
  const c = await caches.open(CACHE);
  let late = false;
  // too slow for this visit: the saved page opens, and the new set waits until that page has loaded its own parts
  const set = saveParts(() => late && wait(10000));
  e.waitUntil(set.catch(() => {}));
  if (await c.match(BASE)) {
    await Promise.race([set.catch(() => {}), wait(SLOW).then(() => (late = true))]);
    return c.match(BASE);
  }
  return set.then(
    () => c.match(BASE),
    () => fetch(e.request),
  );
}
async function answer(e) {
  const c = await caches.open(CACHE),
    key = keyOf(e.request.url),
    old = await c.match(key);
  if (old && PARTS.includes(key)) return old;
  const net = fetch(e.request).then(async r => {
    if (r.ok && r.type === 'basic') await c.put(key, r.clone()).catch(() => {});
    return r;
  });
  if (!old) return net;
  return Promise.race([net.catch(() => old), wait(SLOW).then(() => old)]);
}
async function shared(req) {
  try {
    const f = (await req.formData()).get('shot');
    if (f && f.size) {
      const c = await caches.open(CACHE);
      await c.put(SHARED, new Response(f, { headers: { 'Content-Type': f.type || 'image/png' } }));
    }
  } catch (e) {}
  return Response.redirect(BASE + '?shared', 303);
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (!r.url.startsWith(BASE)) return;
  if (r.method === 'POST' && r.url === BASE + 'share') e.respondWith(shared(r));
  else if (r.method === 'GET')
    e.respondWith(r.mode === 'navigate' && keyOf(r.url) === BASE ? openPage(e) : answer(e));
});
