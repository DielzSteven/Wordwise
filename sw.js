// Makes WordWise work offline, and receives screenshots shared from other apps once it's installed.
// It always asks the internet first, so visitors get a new version as soon as it's live. There is no version number to change here.
// The saved copy is only used when there's no connection, or when it's too slow.
const CACHE = 'wordwise',
  SLOW = 5000,
  BASE = new URL('./', self.location).href,
  SHARED = BASE + 'shared-screenshot';
// the page and the files that only work with the same version of it. They're saved together, never one at a time
const PARTS = ['./', 'style.css', 'shapes.js', 'ocr.js', 'app.js', 'words5.json'].map(
  f => new URL(f, BASE).href,
);
// pages opened from the saved copy: the rest of their parts must come from there too
const fromSaved = new Set();
const keyOf = url => {
  const u = new URL(url);
  u.search = '';
  u.hash = '';
  return u.href === BASE + 'index.html' ? BASE : u.href;
};
// no-cache: ask the site whether the browser's copy is still right. Otherwise a new page could get code up to 10 minutes old
const fresh = url => fetch(url, { cache: 'no-cache' });
async function saveParts() {
  const got = await Promise.all(PARTS.map(fresh));
  if (!got.every(r => r.ok)) return;
  const c = await caches.open(CACHE);
  await Promise.all(got.map((r, i) => c.put(PARTS[i], r)));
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
async function answer(e) {
  const req = e.request,
    key = keyOf(req.url),
    c = await caches.open(CACHE),
    old = await c.match(key),
    part = PARTS.includes(key),
    opening = req.mode === 'navigate';
  if (part && !opening && old && fromSaved.has(e.clientId)) return old;
  const net = part ? fresh(key) : fetch(req);
  if (part && !opening) return old ? net.catch(() => old) : net;
  const late = ms => new Promise(ok => setTimeout(() => ok(null), ms));
  const first = old ? await Promise.race([net.catch(() => null), late(SLOW)]) : await net;
  if (!first) {
    if (opening) fromSaved.add(e.resultingClientId);
    return old;
  }
  if (first.ok && first.type === 'basic') {
    e.waitUntil((part ? saveParts() : c.put(key, first.clone())).catch(() => {}));
  }
  return first;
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
  else if (r.method === 'GET') e.respondWith(answer(e));
});
