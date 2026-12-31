// Offline support. Online, pages always come fresh from the network, so updates appear at once.
// Offline, or if the network takes over 4 seconds, the saved copy is used. Study progress is not stored here.
const PREFIX = "secplus-", CACHE = PREFIX + "v1";
const FILES = ["./", "index.html", "app.js", "labs.js", "lessons.js", "questions.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(CACHE).then(async c => (await c.match(r)) || fetch(r).then(x => { if (x.ok || x.type === "opaque") c.put(r, x.clone()); return x; })));
    return;
  }
  if (u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = u.origin + u.pathname;
  const net = fetch(u.href, { cache: "no-cache" }).then(async x => { if (x.ok) { const copy = x.clone(); await (await caches.open(CACHE)).put(key, copy); } return x; });
  const saved = () => caches.open(CACHE).then(c => c.match(key));
  const slow = new Promise(ok => setTimeout(ok, 4000)).then(saved).then(x => x || net);
  e.respondWith(Promise.race([net, slow]).catch(async () => (await saved()) || Response.error()));
  e.waitUntil(net.catch(() => {}));
});
