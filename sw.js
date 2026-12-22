/* Hala Talu offline support.
   - The app and every trip city's data are saved on the phone, so they open with no signal.
   - Map tiles she has already looked at are kept (at most 600), never downloaded in advance.
   - Live searches (Overpass, Photon) always go to the network. */
const VERSION = "hala-v8";
const SHELL = [
  "./", "./index.html", "./app.css?v=8", "./tokens.css?v=8", "./base.css?v=8",
  "./config.js?v=8", "./tools.js?v=8", "./app.js?v=8", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js",
  "https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap"
];
const TILE_CACHE = "hala-tiles";
const MAX_TILES = 600;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { mode: u.startsWith("http") ? "cors" : "same-origin" })).catch(() => {})));
    try {
      const res = await fetch("./data/cities.json", { cache: "no-store" });
      if (res.ok) {
        await c.put("./data/cities.json", res.clone());
        const j = await res.json();
        await Promise.all((j.cities || []).map((t) => c.add("./data/" + t.slug + ".json").catch(() => {})));
      }
    } catch (err) { /* offline during install: data is saved on first use instead */ }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION && k !== TILE_CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function trimTiles() {
  const c = await caches.open(TILE_CACHE);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Live searches and Firebase: always network.
  if (/overpass|photon\.komoot|firebaseio|googleapis\.com\/identitytoolkit|maps\.vk\.com/.test(url.hostname + url.pathname)) return;

  // Map tiles: cache what has been viewed.
  if (url.hostname === "tile.openstreetmap.org") {
    e.respondWith((async () => {
      const c = await caches.open(TILE_CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) { c.put(req, res.clone()); trimTiles(); }
        return res;
      } catch (err) { return hit || Response.error(); }
    })());
    return;
  }

  // Trip data: fresh when online, saved copy when not.
  if (url.origin === location.origin && url.pathname.includes("/data/")) {
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      const key = "./data/" + url.pathname.split("/data/")[1];
      try {
        const res = await fetch(req);
        if (res.ok) c.put(key, res.clone());
        return res;
      } catch (err) {
        return (await c.match(key)) || Response.error();
      }
    })());
    return;
  }

  // Pages: network first, saved app when offline.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(async () => (await caches.match("./index.html")) || (await caches.match("./"))));
    return;
  }

  // Everything else (app files, Leaflet, fonts): saved copy first, refresh in the background.
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const hit = await c.match(req);
    const fresh = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || (await fresh) || Response.error();
  })());
});
