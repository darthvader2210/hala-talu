// Fetches halal places for every city in trip-cities.json from OpenStreetMap (Overpass)
// and saves them as data/<slug>.json, plus data/cities.json as an index.
// Runs on GitHub Actions (see .github/workflows/refresh-cities.yml). Node 18+.
import fs from "node:fs";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter"
];
const KEEP = /^(name|name:en|brand|amenity|shop|cuisine|diet:.*|halal.*|butcher|drink:alcohol|alcohol|religion|website:menu|menu:url|female|opening_hours|phone|contact:phone|website|contact:website|contact:instagram|contact:facebook|takeaway|delivery|outdoor_seating|wheelchair|addr:housenumber|addr:street|addr:city|addr:suburb|building)$/;

const FOOD = '["amenity"~"^(restaurant|fast_food|cafe|food_court|ice_cream)$"]';
const SHOPS = '["shop"~"^(bakery|pastry|confectionery|butcher|supermarket|convenience|deli|greengrocer)$"]';
const LOCAL_CUISINE = "malay|malaysian|indonesian|mamak|nasi|arab|middle_eastern|turkish|pakistani|yemeni|lebanese|persian|afghan|bangladeshi|halal";
const LOCAL_NAME = "nasi|mamak|warung|kandar|roti canai|satay|sate|briyani|biryani|ayam penyet|kedai makan|muslim|melayu|mee rebus|laksa|kopitiam muslim";

function query(c) {
  const a = `(around:${Math.round(c.radiusKm * 1000)},${c.lat},${c.lon})`;
  const local = c.localHalal ? `
nwr["amenity"~"^(restaurant|fast_food|food_court|cafe)$"]["cuisine"~"${LOCAL_CUISINE}",i]${a};
nwr["amenity"~"^(restaurant|fast_food|food_court|cafe)$"]["name"~"${LOCAL_NAME}",i]${a};` : "";
  return `[out:json][timeout:180];(
nwr${FOOD}["diet:halal"~"^(only|yes|limited)$"]${a};
nwr${FOOD}["halal"~"^(only|yes)$"]${a};
nwr${SHOPS}["diet:halal"~"^(only|yes)$"]${a};
nwr["shop"="butcher"]["butcher"="halal"]${a};
nwr["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]["name"~"halal|helal|حلال",i]${a};
nwr${FOOD}["diet:vegetarian"="only"]${a};
nwr${FOOD}["diet:vegan"="only"]${a};
nwr["amenity"="place_of_worship"]["religion"="muslim"]${a};${local}
);out center meta;`;
}

async function overpass(q) {
  for (let attempt = 0; attempt < 3; attempt++) {
    for (const url of ENDPOINTS) {
      try {
        const res = await fetch(url, {
          method: "POST",
          body: "data=" + encodeURIComponent(q),
          headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "hala-talu/1.0 (github.com/darthvader2210/hala-talu)" },
          signal: AbortSignal.timeout(200000)
        });
        const text = await res.text();
        if (!res.ok) { console.log(`  ${url} -> ${res.status}`); continue; }
        const json = JSON.parse(text);
        if (!Array.isArray(json.elements) || json.remark) { console.log(`  ${url} -> remark ${json.remark || ""}`); continue; }
        return json.elements;
      } catch (e) {
        console.log(`  ${url} -> ${e.name}: ${e.message}`);
      }
    }
    await new Promise((r) => setTimeout(r, 30000));
  }
  return null;
}

const cfg = JSON.parse(fs.readFileSync("trip-cities.json", "utf8"));
fs.mkdirSync("data", { recursive: true });
const indexPath = "data/cities.json";
const prev = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : { cities: [] };
const index = [];

for (const c of cfg.cities) {
  console.log(`Fetching ${c.name}…`);
  const els = await overpass(query(c));
  const file = `data/${c.slug}.json`;
  if (!els) {
    console.log(`  failed; keeping the previous file if there is one`);
    const old = prev.cities.find((x) => x.slug === c.slug);
    if (old && fs.existsSync(file)) index.push(old);
    continue;
  }
  const seen = new Set();
  const slim = [];
  for (const e of els) {
    const key = e.type + "/" + e.id;
    if (seen.has(key)) continue;
    seen.add(key);
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat == null || !e.tags) continue;
    const tags = {};
    for (const [k, v] of Object.entries(e.tags)) if (KEEP.test(k)) tags[k] = v;
    if (!tags.name && !tags.brand) continue;
    slim.push({ type: e.type, id: e.id, lat: +lat.toFixed(6), lon: +lon.toFixed(6), timestamp: e.timestamp, tags });
  }
  const updated = new Date().toISOString();
  fs.writeFileSync(file, JSON.stringify({ updated, elements: slim }));
  index.push({ slug: c.slug, name: c.name, country: c.country, lat: c.lat, lon: c.lon, radiusKm: c.radiusKm, localHalal: !!c.localHalal, count: slim.filter((e) => e.tags.amenity !== "place_of_worship").length, mosques: slim.filter((e) => e.tags.amenity === "place_of_worship").length, updated });
  console.log(`  saved ${slim.length} entries`);
  await new Promise((r) => setTimeout(r, 5000));
}

fs.writeFileSync(indexPath, JSON.stringify({ updated: new Date().toISOString(), cities: index }, null, 1));
console.log("Done.");
