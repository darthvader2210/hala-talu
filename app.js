/* Hala Talu: halal places to eat, anywhere. Plain JavaScript, no build step. */
(function () {
  "use strict";

  const CFG = window.HALA_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const LS = {
    get(k, d) { try { const v = localStorage.getItem("hala:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("hala:" + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  };

  /* ---------------- Icons ---------------- */
  const I = {
    heart: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    check: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>',
    dir: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 3 21l9-5 9 5z"/></svg>',
    photo: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14"/><circle cx="12" cy="12" r="3.5"/></svg>',
    close: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    star: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
    filter: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    menu: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    bag: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>',
    restaurant: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3"/></svg>',
    quick: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 11a8 6 0 0 1 16 0z"/><path d="M3 14h18M5 17h14a0 0 0 0 1 0 0 3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/></svg>',
    cafe: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/></svg>',
    sweets: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20h16v-7H4z"/><path d="M4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M12 13V9M12 6.5V6"/></svg>',
    court: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    shop: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>'
  };

  /* ---------------- Labels ---------------- */
  const TYPES = [
    { id: "all", label: "All" },
    { id: "restaurant", label: "Restaurants" },
    { id: "quick", label: "Quick bites" },
    { id: "cafe", label: "Cafés & desserts" },
    { id: "sweets", label: "Bakeries & sweets" },
    { id: "court", label: "Food courts" },
    { id: "shop", label: "Butchers & grocers" }
  ];
  const TYPE_NAME = { restaurant: "Restaurant", quick: "Quick bites", cafe: "Café", sweets: "Bakery & sweets", court: "Food court", shop: "Halal shop" };

  const CUISINE = {
    arab: "Arabic", lebanese: "Lebanese", middle_eastern: "Middle Eastern", persian: "Persian", iranian: "Persian", turkish: "Turkish", kurdish: "Kurdish",
    egyptian: "Egyptian", moroccan: "Moroccan", afghan: "Afghan", syrian: "Syrian", yemeni: "Yemeni", emirati: "Emirati", saudi: "Saudi", palestinian: "Palestinian", iraqi: "Iraqi", uzbek: "Uzbek", uyghur: "Uyghur",
    indian: "Indian", pakistani: "Pakistani", bangladeshi: "Bangladeshi", south_indian: "South Indian", north_indian: "North Indian", sri_lankan: "Sri Lankan", nepalese: "Nepalese", hyderabadi: "Hyderabadi", kerala: "Kerala",
    malaysian: "Malaysian", indonesian: "Indonesian", singaporean: "Singaporean", thai: "Thai", filipino: "Filipino", vietnamese: "Vietnamese",
    chinese: "Chinese", japanese: "Japanese", korean: "Korean",
    african: "African", ethiopian: "Ethiopian", senegalese: "Senegalese", somali: "Somali", nigerian: "Nigerian",
    mediterranean: "Mediterranean", greek: "Greek", italian: "Italian", spanish: "Spanish", french: "French", british: "British", european: "European", german: "German", russian: "Russian", balkan: "Balkan", bosnian: "Bosnian", georgian: "Georgian",
    american: "American", mexican: "Mexican", brazilian: "Brazilian", peruvian: "Peruvian", caribbean: "Caribbean", asian: "Asian", international: "International", regional: "Local",
    burger: "Burgers", pizza: "Pizza", kebab: "Kebab", shawarma: "Shawarma", doner: "Döner", chicken: "Chicken", fried_chicken: "Fried chicken", wings: "Wings", grill: "Grill", barbecue: "Barbecue", bbq: "Barbecue",
    steak_house: "Steak", steak: "Steak", meat: "Meat", seafood: "Seafood", fish: "Fish", fish_and_chips: "Fish & chips", sandwich: "Sandwiches", noodle: "Noodles", ramen: "Ramen", sushi: "Sushi", curry: "Curry", biryani: "Biryani",
    falafel: "Falafel", mandi: "Mandi", dumplings: "Dumplings", hot_pot: "Hot pot", salad: "Salads", soup: "Soup", breakfast: "Breakfast", brunch: "Brunch",
    coffee_shop: "Coffee", tea: "Tea", dessert: "Desserts", cake: "Cakes", pastry: "Pastries", ice_cream: "Ice cream", bubble_tea: "Bubble tea", juice: "Juice", crepe: "Crêpes", waffle: "Waffles", donut: "Doughnuts", bakery: "Bakery", baklava: "Baklava", kunafa: "Kunafa"
  };
  const cuisineLabel = (v) => CUISINE[v] || v.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

  const FEATURES = [
    { id: "takeaway", label: "Takeaway" },
    { id: "delivery", label: "Delivery" },
    { id: "outdoor", label: "Outdoor seating" },
    { id: "wheelchair", label: "Wheelchair access" },
    { id: "veg", label: "Vegetarian options" },
    { id: "vegan", label: "Vegan" },
    { id: "pureveg", label: "Pure veg" },
    { id: "prayer", label: "Mosque within 500 m" },
    { id: "family", label: "Family friendly" },
    { id: "contact", label: "Has a phone or website" }
  ];
  const PRICE_LABEL = { 1: "$", 2: "$$", 3: "$$$", 4: "$$$$" };
  const DIET = FEATURES.filter((f) => ["veg", "vegan", "pureveg"].includes(f.id));

  const HALAL = {
    only: { badge: "Fully halal", title: "Fully halal", text: "Mapped as serving only halal food." },
    yes: { badge: "Halal options", title: "Has halal options", text: "Mapped as offering halal food, but not everything on the menu may be halal. Ask before you order." },
    local: { badge: "Local, likely halal", title: "Local, likely halal", text: "Not tagged halal on the map, but it is a local Malay or Muslim-style place in a Muslim-majority area. Look for the JAKIM halal logo at the door, or ask the staff." },
    veg: { badge: "Pure veg", title: "Pure vegetarian", text: "Serves no meat or fish, so there is no halal meat question. Some sauces or desserts can contain alcohol (wine, mirin), so ask if that matters." },
    name: { badge: "Says halal", title: "Says halal in its name", text: "The name mentions halal, but nobody has confirmed it on the map yet. Check with the staff." }
  };
  const LEVELS = { strict: ["only"], options: ["only", "yes", "local", "veg"], all: ["only", "yes", "local", "veg", "name"] };
  const LEVEL_LABEL = { strict: "Fully halal only", options: "Halal and halal options", all: "Everything, including unconfirmed" };
  const DEFAULT_LEVEL = LEVELS[CFG.defaultHalalLevel] ? CFG.defaultHalalLevel : "options";

  /* Regions where untagged local places are likely halal (Malaysia, Brunei), and where halal places are sparse (Vietnam). */
  const inLocalHalal = (lat, lon) => ((lat > 1.15 && lat < 6.9 && lon > 99.5 && lon < 104.7) && !(lat < 1.48 && lon > 103.6 && lon < 104.1)) || (lat > 0.8 && lat < 7.5 && lon > 109.5 && lon < 119.4);
  const inSparse = (lat, lon) => lat > 8.3 && lat < 23.5 && lon > 102.1 && lon < 109.6;
  const LOCAL_CUISINE = /\b(malay|malaysian|indonesian|mamak|nasi|arab|middle_eastern|turkish|pakistani|yemeni|lebanese|persian|afghan|bangladeshi|halal)\b/i;
  const LOCAL_NAME = /\b(nasi|mamak|warung|kandar|roti canai|satay|sate|briyani|biryani|ayam penyet|kedai makan|muslim|melayu|mee rebus|laksa)\b/i;
  const NOT_HALAL = /\b(pork|babi|bak kut teh|char siu|siu yuk|beer|bar|pub|wine|brewery|lard)\b/i;

  /* ---------------- State ---------------- */
  const S = {
    view: "home",
    center: null, label: "", sub: "", radius: Number(CFG.defaultRadiusKm) || 3,
    level: DEFAULT_LEVEL,
    type: "all", cuisines: new Set(), open: false, noalc: false, certified: false, features: new Set(), sort: "distance",
    minRating: 0, prices: new Set(), mosques: [], google: null,
    raw: [], places: [], shown: 40, loading: false, error: null, fromGeo: false,
    hot: null
  };
  let me = LS.get("me", null); // { lat, lon, t }

  /* ---------------- Geometry ---------------- */
  function distKm(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  const fmtKm = (k) => (k < 1 ? Math.round(k * 1000 / 10) * 10 + " m" : (k < 10 ? k.toFixed(1) : Math.round(k)) + " km");

  /* ---------------- Opening hours (common OSM forms) ---------------- */
  const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function parseHours(str) {
    if (!str) return null;
    const s = str.trim();
    if (s === "24/7") return { always: true, week: DAYS.map(() => [[0, 1440]]) };
    if (/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|week|sunrise|sunset|dawn|dusk|easter)\b|\[|"/i.test(s)) return null;
    const week = DAYS.map(() => null);
    const rules = s.split(/\s*;\s*|\s*\|\|\s*/).filter(Boolean);
    for (let rule of rules) {
      rule = rule.replace(/^(PH|SH)\b[^A-Za-z0-9]*/, "");
      if (/^(PH|SH)/.test(rule) || !rule) continue;
      const m = rule.match(/^((?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?\s*,?\s*)+)?\s*(.*)$/);
      if (!m) return null;
      const dayPart = (m[1] || "").replace(/\s+/g, "").replace(/,$/, "");
      let timePart = (m[2] || "").replace(/,?\s*PH.*$/, "").trim();
      const days = new Set();
      if (!dayPart) DAYS.forEach((_, i) => days.add(i));
      else for (const seg of dayPart.split(",")) {
        if (!seg) continue;
        const [a, b] = seg.split("-");
        const ia = DAYS.indexOf(a), ib = b ? DAYS.indexOf(b) : ia;
        if (ia < 0 || ib < 0) return null;
        for (let i = ia; ; i = (i + 1) % 7) { days.add(i); if (i === ib) break; }
      }
      let spans;
      if (/^(off|closed)$/i.test(timePart)) spans = [];
      else if (timePart === "24/7" || timePart === "00:00-24:00") spans = [[0, 1440]];
      else {
        spans = [];
        for (const t of timePart.split(/\s*,\s*/)) {
          const mm = t.match(/^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\+?$/);
          if (!mm) return null;
          let a = +mm[1] * 60 + +mm[2], b = +mm[3] * 60 + +mm[4];
          if (b <= a) b += 1440;
          spans.push([a, b]);
        }
      }
      days.forEach((d) => { week[d] = spans; });
    }
    if (week.every((d) => d === null)) return null;
    return { week: week.map((d) => d || []) };
  }
  function openState(h, now) {
    if (!h) return null;
    const d = (now.getDay() + 6) % 7, t = now.getHours() * 60 + now.getMinutes();
    const prev = (d + 6) % 7;
    if (h.week[d].some(([a, b]) => t >= a && t < b)) return true;
    if (h.week[prev].some(([, b]) => b > 1440 && t + 1440 < b)) return true;
    return false;
  }
  const fmtMin = (m) => { m %= 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  const fmtSpans = (sp) => (sp.length ? sp.map(([a, b]) => (a === 0 && b === 1440 ? "Open 24 hours" : fmtMin(a) + "–" + fmtMin(b))).join(", ") : "Closed");
  // Opening hours only make sense in the place's own time. Trust the device clock when she is near, or in the same time zone.
  function sameClock(center) {
    if (!center) return false;
    if (me && distKm(me, center) < 400) return true;
    const devOffset = -new Date().getTimezoneOffset() / 60;
    return Math.abs(center.lon / 15 - devOffset) <= 1.25;
  }

  /* ---------------- Normalise OSM ---------------- */
  function halalOf(t, lat, lon) {
    const v = (t["diet:halal"] || t.halal || "").toLowerCase();
    if (v === "no") return null;
    if (v === "only") return "only";
    if (v === "yes" || v === "limited") return "yes";
    if (t.butcher === "halal") return "only";
    const nm = (t.name || "") + " " + (t["name:en"] || "");
    const cu = (t.cuisine || "").replace(/;/g, " ");
    const alc = (t["drink:alcohol"] || t.alcohol || "").toLowerCase();
    if (/halal|حلال|helal/i.test(nm)) return "name";
    if ((t["diet:vegetarian"] === "only" || t["diet:vegan"] === "only") && t.amenity && alc !== "yes" && alc !== "served") return "veg";
    if (inLocalHalal(lat, lon) && t.amenity && !NOT_HALAL.test(nm + " " + cu) && !/chinese|pork/i.test(cu) && alc !== "yes" && alc !== "served"
        && (LOCAL_CUISINE.test(cu) || LOCAL_NAME.test(nm))) return "local";
    return null;
  }
  function typeOf(t) {
    const a = t.amenity, s = t.shop;
    if (a === "restaurant") return "restaurant";
    if (a === "fast_food") return "quick";
    if (a === "cafe" || a === "ice_cream") return "cafe";
    if (a === "food_court") return "court";
    if (s === "bakery" || s === "pastry" || s === "confectionery") return "sweets";
    if (s) return "shop";
    return "restaurant";
  }
  const yes = (v) => v === "yes" || v === "only" || v === "designated";
  function norm(el) {
    const t = el.tags || {};
    const lat = el.lat != null ? el.lat : el.center && el.center.lat;
    const lon = el.lon != null ? el.lon : el.center && el.center.lon;
    if (lat == null || t.amenity === "place_of_worship") return null;
    const halal = halalOf(t, lat, lon);
    if (!halal) return null;
    const name = t["name:en"] || t.name || t.brand || "";
    if (!name) return null;
    const cuisines = (t.cuisine || "").toLowerCase().split(/\s*[;,]\s*/).filter(Boolean);
    const alc = (t["drink:alcohol"] || t.alcohol || "").toLowerCase();
    const p = {
      id: el.type + "/" + el.id, name, local: t["name:en"] && t.name && t.name !== t["name:en"] ? t.name : "",
      lat, lon, halal, type: typeOf(t), cuisines,
      alcohol: t["diet:alcohol_free"] === "only" || alc === "no" ? "no" : (alc && alc !== "no" ? "yes" : ""),
      cert: t["halal:certification"] || t["diet:halal:certification"] || t["halal:certified"] || "",
      takeaway: yes(t.takeaway), delivery: yes(t.delivery), outdoor: yes(t.outdoor_seating), wheelchair: t.wheelchair === "yes",
      veg: yes(t["diet:vegetarian"]) || yes(t["diet:vegan"]),
      vegan: yes(t["diet:vegan"]),
      pureveg: t["diet:vegetarian"] === "only" || t["diet:vegan"] === "only",
      menu: t["website:menu"] || t["menu:url"] || "",
      phone: t.phone || t["contact:phone"] || "", website: t.website || t["contact:website"] || "",
      instagram: t["contact:instagram"] || "", facebook: t["contact:facebook"] || "",
      hours: t.opening_hours || "",
      addr: [[t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "), t["addr:city"] || t["addr:suburb"]].filter(Boolean).join(", "),
      edited: el.timestamp || ""
    };
    p.detail = ["cuisines", "hours", "phone", "website", "addr"].reduce((n, k) => n + (p[k] && p[k].length ? 1 : 0), 0) + (p.cert ? 1 : 0);
    return p;
  }

  function mosqueOf(el) {
    const t = el.tags || {};
    if (t.amenity !== "place_of_worship" || t.religion !== "muslim") return null;
    const lat = el.lat != null ? el.lat : el.center && el.center.lat;
    const lon = el.lon != null ? el.lon : el.center && el.center.lon;
    if (lat == null) return null;
    return { name: t["name:en"] || t.name || (t.building === "mosque" ? "Mosque" : "Prayer room"), lat, lon };
  }
  function nearestMosque(p, list) {
    let best = null;
    for (const m of list) { const d = distKm(p, m); if (!best || d < best.d) best = { ...m, d }; }
    return best;
  }

  /* ---------------- Overpass ---------------- */
  // Tried in order, one at a time. A server that errors, sends a non-JSON page or takes over 20 s is skipped.
  // (ovp.dresel.systems is left out on purpose: it only holds Europe and answers "nothing here" elsewhere.)
  const ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.vk.com/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
  ];
  function buildQuery(c, km) {
    const a = `(around:${Math.round(km * 1000)},${c.lat.toFixed(5)},${c.lon.toFixed(5)})`;
    const food = '["amenity"~"^(restaurant|fast_food|cafe|food_court|ice_cream)$"]';
    const shops = '["shop"~"^(bakery|pastry|confectionery|butcher|supermarket|convenience|deli|greengrocer)$"]';
    return `[out:json][timeout:25];(
nwr${food}["diet:halal"~"^(only|yes|limited)$"]${a};
nwr${food}["halal"~"^(only|yes)$"]${a};
nwr${shops}["diet:halal"~"^(only|yes)$"]${a};
nwr["shop"="butcher"]["butcher"="halal"]${a};
nwr["amenity"~"^(restaurant|fast_food|cafe|food_court)$"]["name"~"halal|helal|حلال",i]${a};
nwr${food}["diet:vegetarian"="only"]${a};
nwr${food}["diet:vegan"="only"]${a};
nwr["amenity"="place_of_worship"]["religion"="muslim"]${a};${inLocalHalal(c.lat, c.lon) ? `
nwr["amenity"~"^(restaurant|fast_food|food_court|cafe)$"]["cuisine"~"malay|malaysian|indonesian|mamak|nasi|arab|middle_eastern|turkish|pakistani|yemeni|lebanese|persian|afghan|bangladeshi|halal",i]${a};
nwr["amenity"~"^(restaurant|fast_food|food_court|cafe)$"]["name"~"nasi|mamak|warung|kandar|roti canai|satay|sate|briyani|biryani|ayam penyet|kedai makan|muslim|melayu|mee rebus|laksa",i]${a};` : ""}
);out center meta 1500;`;
  }
  async function overpass(query, signal) {
    let lastErr = "network";
    for (const url of ENDPOINTS) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20000);
      const onAbort = () => ctl.abort();
      if (signal) signal.addEventListener("abort", onAbort, { once: true });
      try {
        const res = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(query), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ctl.signal });
        if (res.ok) {
          const text = await res.text();
          let json = null;
          try { json = JSON.parse(text); } catch (e) { json = null; }
          if (json && Array.isArray(json.elements) && !json.remark) return json;
          lastErr = "server";
        } else lastErr = res.status === 429 || res.status === 504 ? "busy" : "server";
      } catch (e) {
        if (signal && signal.aborted) throw e;
        lastErr = e.name === "AbortError" ? "busy" : "network";
      } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onAbort);
      }
    }
    const err = new Error(lastErr); err.kind = lastErr; throw err;
  }
  function cacheKey(c, km) { return "q2:" + c.lat.toFixed(3) + "," + c.lon.toFixed(3) + "," + km; }
  function readCache(k) {
    const all = LS.get("cache", {});
    const hit = all[k];
    return hit && Date.now() - hit.t < 24 * 3600e3 ? hit.d : null;
  }
  function writeCache(k, d) {
    const all = LS.get("cache", {});
    all[k] = { t: Date.now(), d };
    const keys = Object.keys(all).sort((a, b) => all[b].t - all[a].t);
    keys.slice(12).forEach((x) => delete all[x]);
    LS.set("cache", all);
  }

  /* Trip cities saved in the repo (data/cities.json, refreshed weekly by a GitHub Action) */
  let TRIP = [];
  const tripCache = new Map();
  async function loadTripIndex() {
    try {
      const res = await fetch("data/cities.json?d=" + new Date().toISOString().slice(0, 13));
      if (!res.ok) return;
      const j = await res.json();
      TRIP = (j.cities || []).filter((c) => c.count != null);
      renderHome();
    } catch (e) { /* no trip data yet */ }
  }
  function split(elements) {
    const seen = new Set();
    const places = elements.map(norm).filter((p) => p && !seen.has(p.id) && seen.add(p.id));
    const mosques = elements.map(mosqueOf).filter(Boolean);
    return { places, mosques };
  }
  function tripFor(c, km) {
    return TRIP.find((t) => distKm(c, t) + km <= t.radiusKm + 0.6) || null;
  }
  async function tripData(t) {
    if (tripCache.has(t.slug)) return tripCache.get(t.slug);
    try {
      const res = await fetch("data/" + t.slug + ".json?u=" + encodeURIComponent(t.updated));
      if (!res.ok) return null;
      const j = await res.json();
      const d = split(j.elements || []);
      tripCache.set(t.slug, d);
      return d;
    } catch (e) { return null; }
  }

  let inflight = null;
  async function load() {
    if (!S.center) return;
    if (inflight) inflight.abort();
    const ctl = new AbortController(); inflight = ctl;
    S.loading = true; S.error = null; S.shown = 40;
    renderExplore();
    const key = cacheKey(S.center, S.radius);
    const trip = tripFor(S.center, S.radius);
    S.source = trip ? "trip" : "live"; S.sourceDate = trip ? trip.updated : "";
    try {
      let data = trip ? await tripData(trip) : readCache(key);
      if (data && Array.isArray(data)) data = null;
      if (!data) {
        const json = await overpass(buildQuery(S.center, S.radius), ctl.signal);
        data = split(json.elements || []);
        writeCache(key, data);
      }
      const near = (x) => distKm(S.center, x) <= S.radius + 0.05;
      S.mosques = (data.mosques || []).filter((m) => distKm(S.center, m) <= S.radius + 1);
      S.raw = data.places.filter(near).map((p) => {
        const m = nearestMosque(p, S.mosques);
        return Object.assign({}, p, { dist: distKm(S.center, p), mosque: m, prayer: !!(m && m.d <= 0.5) });
      });
      S.google = null;
      enrichArea();
    } catch (e) {
      if (e.name === "AbortError") return;
      S.raw = []; S.error = e.kind || "network";
    }
    S.loading = false; inflight = null;
    renderExplore(true);
  }

  /* ---------------- Filtering ---------------- */
  function passBase(p, opts = {}) {
    const lv = opts.level || S.level;
    if (!LEVELS[lv].includes(p.halal)) return false;
    if (!opts.ignoreType && S.type !== "all" && p.type !== S.type) return false;
    if (!opts.ignoreCuisine && S.cuisines.size && !p.cuisines.some((c) => S.cuisines.has(c))) return false;
    if (S.noalc && p.alcohol === "yes") return false;
    if (S.certified && !p.cert) return false;
    if (S.open && openNow(p) !== true) return false;
    for (const f of S.features) {
      if (f === "contact") { if (!p.phone && !p.website) return false; }
      else if (f === "family") { if (!(p.g && (p.g.kids || p.g.kidsMenu))) return false; }
      else if (f === "delivery") { if (!(p.delivery || (p.g && p.g.delivery))) return false; }
      else if (!p[f]) return false;
    }
    if (S.minRating && !(p.g && p.g.rating >= S.minRating)) return false;
    if (S.prices.size && !(p.g && S.prices.has(p.g.priceLevel))) return false;
    return true;
  }
  const hoursCache = new Map();
  function hoursOf(p) { if (!hoursCache.has(p.hours)) hoursCache.set(p.hours, parseHours(p.hours)); return hoursCache.get(p.hours); }
  function openNow(p) { return sameClock(S.center) ? openState(hoursOf(p), new Date()) : null; }
  function apply() {
    const list = S.raw.filter((p) => passBase(p));
    const by = {
      distance: (a, b) => a.dist - b.dist,
      detail: (a, b) => b.detail - a.detail || a.dist - b.dist,
      name: (a, b) => a.name.localeCompare(b.name),
      rating: (a, b) => ((b.g && b.g.rating) || 0) - ((a.g && a.g.rating) || 0) || a.dist - b.dist
    }[S.sort];
    list.sort((a, b) => (a.halal === b.halal || S.sort !== "distance" ? 0 : 0) || by(a, b));
    S.places = list;
  }
  function activeFilterCount() {
    return S.cuisines.size + S.features.size + S.prices.size + (S.minRating ? 1 : 0) + (S.open ? 1 : 0) + (S.noalc ? 1 : 0) + (S.certified ? 1 : 0) + (S.level !== DEFAULT_LEVEL ? 1 : 0);
  }

  /* ---------------- Personal store + Firebase sync ---------------- */
  const store = {
    places: LS.get("places", {}),
    ref: null,
    key: (id) => id.replace("/", "_"),
    get(id) { return this.places[this.key(id)]; },
    put(p, patch) {
      const k = this.key(p.id);
      const prev = this.places[k] || {
        id: p.id, name: p.name, lat: p.lat, lon: p.lon, halal: p.halal, type: p.type, cuisines: p.cuisines,
        city: S.label || "", snap: JSON.stringify(p)
      };
      const next = Object.assign({}, prev, patch, { updated: Date.now() });
      if (!next.saved && !next.visited && !next.note && !next.rating && !next.verdict) delete this.places[k];
      else this.places[k] = next;
      LS.set("places", this.places);
      if (this.ref) this.ref.child(k).set(this.places[k] || null).catch(() => toast("Saved on this device. Sync will retry."));
      renderCounts();
    },
    list(kind) { return Object.values(this.places).filter((x) => x[kind]); }
  };
  function startSync() {
    const sc = CFG.sync || {};
    const note = $("#syncNote");
    if (!sc.enabled || !sc.key || !sc.firebase || !window.firebase) {
      note.textContent = "Your lists are kept in this browser.";
      return;
    }
    try {
      const app = firebase.apps.find((a) => a.name === "hala") || firebase.initializeApp(sc.firebase, "hala");
      store.ref = app.database().ref("ws/" + sc.key + "/places");
      store.ref.on("value", (snap) => {
        const remote = snap.val() || {};
        let changed = false;
        for (const [k, v] of Object.entries(remote)) {
          const l = store.places[k];
          if (!l || (v.updated || 0) > (l.updated || 0)) { store.places[k] = v; changed = true; }
        }
        for (const [k, v] of Object.entries(store.places)) {
          if (!remote[k]) store.ref.child(k).set(v).catch(() => {});
        }
        if (changed) { LS.set("places", store.places); renderCounts(); if (S.view === "saved" || S.view === "visited") renderLists(); }
      }, () => { note.textContent = "Sync is off right now. Your lists are kept in this browser."; });
      note.textContent = "Your lists sync across your devices.";
    } catch (e) {
      note.textContent = "Your lists are kept in this browser.";
    }
  }

  /* ---------------- Geocoding (Photon) ---------------- */
  async function photon(q) {
    const u = "https://photon.komoot.io/api/?limit=6&lang=en&q=" + encodeURIComponent(q);
    const res = await fetch(u);
    if (!res.ok) throw new Error("geo");
    const j = await res.json();
    return (j.features || []).map((f) => {
      const pr = f.properties || {}, [lon, lat] = f.geometry.coordinates;
      const name = pr.name || pr.city || pr.street || q;
      const sub = [pr.city && pr.city !== name ? pr.city : "", pr.state, pr.country].filter(Boolean).join(", ");
      const big = ["country", "state", "county"].includes(pr.type) || ["country", "state"].includes(pr.osm_value);
      return { name, sub, lat, lon, km: pr.type === "city" ? 3 : big ? 5 : 2 };
    });
  }
  async function reverse(lat, lon) {
    try {
      const res = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&lang=en`);
      const j = await res.json();
      const pr = (j.features && j.features[0] && j.features[0].properties) || {};
      return { name: pr.district || pr.locality || pr.city || "Near you", sub: [pr.city, pr.country].filter(Boolean).join(", ") };
    } catch (e) { return { name: "Near you", sub: "" }; }
  }

  /* ---------------- Routing (state in the URL) ---------------- */
  function writeHash(replace) {
    let h = "";
    if (S.view === "explore" && S.center) {
      const q = new URLSearchParams({ lat: S.center.lat.toFixed(5), lon: S.center.lon.toFixed(5), r: S.radius, label: S.label });
      if (S.sub) q.set("sub", S.sub);
      if (S.level !== DEFAULT_LEVEL) q.set("halal", S.level);
      if (S.type !== "all") q.set("type", S.type);
      if (S.cuisines.size) q.set("cuisine", [...S.cuisines].join(","));
      if (S.features.size) q.set("has", [...S.features].join(","));
      if (S.open) q.set("open", "1");
      if (S.noalc) q.set("noalc", "1");
      if (S.certified) q.set("cert", "1");
      if (S.sort !== "distance") q.set("sort", S.sort);
      if (S.minRating) q.set("rating", String(S.minRating));
      if (S.prices.size) q.set("price", [...S.prices].join(","));
      h = "#explore?" + q.toString();
    } else if (S.view === "saved") h = "#saved";
    else if (S.view === "visited") h = "#visited";
    if (location.hash !== h) {
      if (replace) history.replaceState(null, "", h || location.pathname);
      else history.pushState(null, "", h || location.pathname);
    }
  }
  function readHash() {
    const h = location.hash.slice(1);
    if (h.startsWith("explore?")) {
      const q = new URLSearchParams(h.slice(8));
      const lat = +q.get("lat"), lon = +q.get("lon");
      if (!isFinite(lat) || !isFinite(lon)) return go("home", true);
      const prev = S.center;
      S.center = { lat, lon }; S.label = q.get("label") || "Here"; S.sub = q.get("sub") || "";
      const r = +q.get("r"); S.radius = [1, 2, 3, 5, 10].includes(r) ? r : S.radius;
      S.level = LEVELS[q.get("halal")] ? q.get("halal") : DEFAULT_LEVEL;
      S.type = TYPES.some((t) => t.id === q.get("type")) ? q.get("type") : "all";
      S.cuisines = new Set((q.get("cuisine") || "").split(",").filter(Boolean));
      S.features = new Set((q.get("has") || "").split(",").filter(Boolean));
      S.open = q.get("open") === "1"; S.noalc = q.get("noalc") === "1"; S.certified = q.get("cert") === "1";
      S.sort = ["distance", "detail", "name", "rating"].includes(q.get("sort")) ? q.get("sort") : "distance";
      S.minRating = q.get("rating") === "4" ? 4 : 0;
      S.prices = new Set((q.get("price") || "").split(",").map(Number).filter((n) => n >= 1 && n <= 4));
      show("explore");
      const moved = !prev || prev.lat !== lat || prev.lon !== lon || S.lastRadius !== S.radius;
      S.lastRadius = S.radius;
      if (moved || (!S.raw.length && !S.loading)) load(); else renderExplore();
    } else if (h === "saved" || h === "visited") { show(h); renderLists(); }
    else show("home");
  }
  function go(view, replace) { S.view = view; writeHash(replace); readHash(); }
  window.addEventListener("popstate", readHash);

  function show(view) {
    S.view = view;
    $("#home").hidden = view !== "home";
    $("#explore").hidden = view !== "explore";
    $("#lists").hidden = !(view === "saved" || view === "visited");
    document.body.classList.toggle("is-explore", view === "explore");
    if (view !== "explore") document.body.classList.remove("show-map");
    if (view === "home") renderHome();
    markTabs();
    if (view === "explore") { ensureMap(); setTimeout(() => map && map.invalidateSize(), 0); }
  }
  function markTabs() {
    const mapOn = document.body.classList.contains("show-map");
    const cur = S.view === "saved" ? "saved" : S.view === "visited" ? "visited" : mapOn ? "map" : "explore";
    $$("[data-tab]").forEach((el) => {
      const t = el.dataset.tab;
      const on = t === cur || (t === "explore" && cur === "map" && el.classList.contains("toptab"));
      if (on) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
    });
  }
  function setMap(on) {
    document.body.classList.toggle("show-map", on);
    markTabs();
    if (on && map) setTimeout(() => { map.invalidateSize(); lastFit = ""; renderMap(true); }, 0);
  }

  function searchAt(place, opts = {}) {
    S.center = { lat: place.lat, lon: place.lon };
    S.label = place.name; S.sub = place.sub || "";
    if (place.km) S.radius = place.km;
    if (inSparse(place.lat, place.lon)) S.radius = 10;
    S.raw = []; S.fromGeo = !!opts.geo;
    addRecent(place);
    go("explore");
  }
  function addRecent(p) {
    if (!p.name || p.name === "Near you") return;
    const r = LS.get("recent", []).filter((x) => x.name !== p.name);
    r.unshift({ name: p.name, sub: p.sub || "", lat: p.lat, lon: p.lon });
    LS.set("recent", r.slice(0, 6));
  }

  function nearMe() {
    if (!navigator.geolocation) { toast("This browser can't share your location. Search a city instead."); return; }
    toast("Finding where you are…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      me = { lat, lon, t: Date.now() }; LS.set("me", me);
      const where = await reverse(lat, lon);
      searchAt({ name: where.name, sub: where.sub, lat, lon, km: 2 }, { geo: true });
    }, (err) => {
      toast(err.code === 1 ? "Location is blocked. Allow it in the browser, or search a city." : "Couldn't get your location. Try again or search a city.");
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  /* ---------------- Map ---------------- */
  let map = null, layer = null, meLayer = null, markers = new Map(), lastFit = "";
  function ensureMap() {
    if (map || !window.L) return;
    map = L.map("map", { zoomControl: true, attributionControl: true, worldCopyJump: true }).setView([25.2, 55.27], 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' }).addTo(map);
    layer = L.layerGroup().addTo(map);
    meLayer = L.layerGroup().addTo(map);
    map.on("moveend", debounce(() => {
      if (!S.center || S.loading) return;
      const c = map.getCenter();
      $("#searchArea").hidden = distKm(S.center, { lat: c.lat, lon: c.lng }) < Math.max(0.6, S.radius * 0.45);
    }, 400));
  }
  function renderMap(fit) {
    if (!map) return;
    layer.clearLayers(); markers.clear(); meLayer.clearLayers();
    if (me && S.center && distKm(me, S.center) < 50) {
      L.marker([me.lat, me.lon], { icon: L.divIcon({ className: "", html: '<div class="pin pin--me" title="You"></div>', iconSize: [16, 16] }), keyboard: false, interactive: false }).addTo(meLayer);
    }
    S.places.slice(0, 400).forEach((p) => {
      const m = L.marker([p.lat, p.lon], {
        icon: L.divIcon({ className: "", html: `<div class="pin pin--${p.halal}" data-pin="${esc(p.id)}"></div>`, iconSize: [16, 16] }),
        title: p.name, alt: p.name, riseOnHover: true
      });
      m.bindPopup(`<b>${esc(p.name)}</b>${esc(HALAL[p.halal].badge)}${p.cuisines.length ? ", " + esc(p.cuisines.slice(0, 2).map(cuisineLabel).join(", ")) : ""}<br><a href="#" data-open="${esc(p.id)}">See details</a>`);
      m.addTo(layer); markers.set(p.id, m);
    });
    const sig = S.center ? S.center.lat + "," + S.center.lon + "," + S.radius : "";
    if (fit && sig !== lastFit && S.center) {
      lastFit = sig;
      const pts = S.places.slice(0, 60).map((p) => [p.lat, p.lon]);
      if (pts.length) map.fitBounds(L.latLngBounds(pts.concat([[S.center.lat, S.center.lon]])).pad(0.12), { maxZoom: 16 });
      else map.setView([S.center.lat, S.center.lon], S.radius >= 5 ? 12 : 14);
      $("#searchArea").hidden = true;
    }
  }
  function hotPin(id, on) {
    const el = document.querySelector(`[data-pin="${CSS.escape(id)}"]`);
    if (el) el.classList.toggle("is-hot", on);
  }

  /* ---------------- Rendering ---------------- */
  function renderHome() {
    const n = (CFG.herName || "").trim();
    $("#greeting").textContent = n ? (CFG.greeting || "Where are we eating, {name}?").replace("{name}", n) : (CFG.greetingNoName || "Where are we eating today?");
    $("#tagline").textContent = CFG.tagline || "";
    document.title = CFG.siteName || "Hala Talu";
    $("#wordmark").textContent = CFG.siteName || "Hala Talu";
    const byCountry = new Map();
    TRIP.forEach((t, i) => { if (!byCountry.has(t.country)) byCountry.set(t.country, []); byCountry.get(t.country).push([t, i]); });
    $("#tripBlock").hidden = !TRIP.length;
    $("#trip").innerHTML = [...byCountry.entries()].map(([country, ts]) => `<div class="country"><h3>${esc(country)}</h3><ul class="tripgrid">${ts.map(([t, i]) =>
      `<li><button type="button" class="tripcard" data-trip="${i}"><b>${esc(t.name)}</b><span>${t.count ? `<span class="num">${t.count}</span> ${t.count === 1 ? "place" : "places"} saved` : "None mapped yet"}</span></button></li>`).join("")}</ul></div>`).join("");
    $("#cities").innerHTML = (CFG.cities || []).filter((c) => !TRIP.some((t) => distKm(t, c) < 30)).map((c, i) => `<li><button type="button" data-city="${(CFG.cities || []).indexOf(c)}">${esc(c.name)}</button></li>`).join("");
    const rec = LS.get("recent", []);
    $("#recentBlock").hidden = !rec.length;
    $("#recent").innerHTML = rec.map((c, i) => `<li><button type="button" data-recent="${i}">${esc(c.name)}${c.sub ? `<span>${esc(c.sub.split(",").pop().trim())}</span>` : ""}</button></li>`).join("");
  }
  function renderCounts() {
    const s = store.list("saved").length, v = store.list("visited").length;
    $$("[data-count='saved']").forEach((el) => { el.textContent = s || ""; });
    $$("[data-count='visited']").forEach((el) => { el.textContent = v || ""; });
  }

  function badge(p) { return `<span class="badge badge--${p.halal}">${esc(HALAL[p.halal].badge)}</span>`; }
  function metaLine(p, withOpen) {
    const parts = [];
    parts.push(`<span>${esc(p.cuisines.length ? p.cuisines.slice(0, 2).map(cuisineLabel).join(", ") : TYPE_NAME[p.type])}</span>`);
    if (withOpen) {
      const o = openNow(p);
      if (o === true) parts.push('<span class="open">Open now</span>');
      else if (o === false) parts.push('<span class="closed">Closed now</span>');
    }
    if (p.cert) parts.push("<span>Certified</span>");
    if (p.g && p.g.rating) parts.push(`<span class="rate">★ ${p.g.rating.toFixed(1)}</span>`);
    if (p.g && p.g.priceLevel) parts.push(`<span class="rate">${PRICE_LABEL[p.g.priceLevel]}</span>`);
    return parts.join("");
  }
  function rowHTML(p, opts = {}) {
    const mine = store.get(p.id);
    const saved = mine && mine.saved;
    return `<li class="card" data-id="${esc(p.id)}">
      <div class="thumb thumb--${p.halal}">${I[p.type] || I.restaurant}</div>
      <div class="card__body">
        <button type="button" class="card__name" data-open="${esc(p.id)}">${esc(p.name)}</button>
        <div class="card__meta">${badge(p)}${metaLine(p, opts.open !== false)}</div>
      </div>
      <div class="card__side">
        <button type="button" class="iconbtn" data-save="${esc(p.id)}" aria-pressed="${saved ? "true" : "false"}" aria-label="${saved ? "Remove from Want to go" : "Add to Want to go"}: ${esc(p.name)}">${I.heart}</button>
        ${opts.dist !== false && p.dist != null ? `<span class="card__dist">${fmtKm(p.dist)}</span>` : ""}
      </div>
      ${opts.note ? `<p class="card__note">${opts.note}</p>` : ""}
    </li>`;
  }

  function renderTypes() {
    const counts = {};
    S.raw.forEach((p) => { if (passBase(p, { ignoreType: true })) counts[p.type] = (counts[p.type] || 0) + 1; });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    $("#types").innerHTML = TYPES.filter((t) => t.id === "all" || counts[t.id] || S.type === t.id).map((t) =>
      `<button type="button" class="type" data-type="${t.id}" aria-pressed="${S.type === t.id}">${esc(t.label)}${S.raw.length ? `<span class="num">${t.id === "all" ? total : counts[t.id] || 0}</span>` : ""}</button>`).join("");
  }
  function cuisineCounts() {
    const m = new Map();
    S.raw.forEach((p) => { if (passBase(p, { ignoreCuisine: true })) p.cuisines.forEach((c) => m.set(c, (m.get(c) || 0) + 1)); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }
  function renderChips() {
    const nf = activeFilterCount();
    const chips = [`<button type="button" class="chip chip--filters" id="openFilters">${I.filter}Filters${nf ? ` <span class="num">${nf}</span>` : ""}</button>`];
    chips.push(`<button type="button" class="chip" data-chip="level" aria-pressed="${S.level === "strict"}">Fully halal only</button>`);
    if (sameClock(S.center)) chips.push(`<button type="button" class="chip" data-chip="open" aria-pressed="${S.open}">Open now</button>`);
    chips.push(`<button type="button" class="chip" data-chip="noalc" aria-pressed="${S.noalc}">No alcohol</button>`);
    chips.push(`<button type="button" class="chip" data-qfeat="pureveg" aria-pressed="${S.features.has("pureveg")}">Pure veg</button>`);
    chips.push(`<button type="button" class="chip" data-qfeat="vegan" aria-pressed="${S.features.has("vegan")}">Vegan</button>`);
    if (S.google && S.google.matched) chips.push(`<button type="button" class="chip" data-chip="rating" aria-pressed="${S.minRating === 4}">Rated 4+</button>`);
    if (S.mosques.length) chips.push(`<button type="button" class="chip" data-qfeat="prayer" aria-pressed="${S.features.has("prayer")}">Mosque nearby</button>`);
    const top = cuisineCounts().slice(0, 5).map(([c]) => c);
    S.cuisines.forEach((c) => { if (!top.includes(c)) top.unshift(c); });
    top.slice(0, 6).forEach((c) => chips.push(`<button type="button" class="chip" data-cuisine="${esc(c)}" aria-pressed="${S.cuisines.has(c)}">${esc(cuisineLabel(c))}</button>`));
    $("#chips").innerHTML = chips.join("");
  }

  function renderExplore(fit) {
    if (S.view !== "explore") return;
    $("#placeTitle").textContent = S.label ? `Halal food in ${S.label}` : "Halal food";
    $("#sort").value = S.sort; $("#radius").value = String(S.radius);
    const res = $("#results");
    res.setAttribute("aria-busy", S.loading ? "true" : "false");
    if (S.loading) {
      $("#placeSub").textContent = `Looking within ${S.radius} km${S.sub ? " of " + S.label + ", " + S.sub : ""}…`;
      res.innerHTML = `<ul class="skel" aria-hidden="true">${"<li><i></i><div><span></span><span></span></div></li>".repeat(5)}</ul><p class="visually-hidden">Loading places</p>`;
      $("#types").innerHTML = ""; $("#chips").innerHTML = "";
      return;
    }
    if (S.error) {
      $("#placeSub").textContent = "";
      const busy = S.error === "busy";
      res.innerHTML = `<div class="state"><h2>${busy ? "The map service is busy" : "Couldn't load places"}</h2>
        <p>${busy ? "Too many people are searching right now. Wait half a minute, then try again." : "Check your connection, then try again."}</p>
        <button type="button" class="btn btn--primary" id="retry">Try again</button></div>`;
      $("#types").innerHTML = ""; $("#chips").innerHTML = "";
      renderMap(false);
      return;
    }
    apply();
    renderTypes(); renderChips();
    const n = S.places.length;
    $("#placeSub").textContent = `${n} ${n === 1 ? "place" : "places"} within ${S.radius} km${S.sub ? ", " + S.sub : ""}`;
    if (!n) {
      const wider = S.radius < 10;
      const looser = S.level === "strict" && S.raw.some((p) => p.halal !== "only");
      const filtered = activeFilterCount() > (S.level !== DEFAULT_LEVEL ? 1 : 0);
      res.innerHTML = `<div class="state"><h2>No ${S.level === "strict" ? "fully halal " : "halal "}places here yet</h2>
        <p>${filtered ? "Your filters hide everything nearby." : looser ? "There are places with halal options nearby." : "Nobody has mapped one in this area yet."}</p>
        ${filtered ? '<button type="button" class="btn btn--primary" data-act="clear">Clear filters</button>'
          : looser ? '<button type="button" class="btn btn--primary" data-act="options">Show halal options</button>'
          : wider ? '<button type="button" class="btn btn--primary" data-act="wider">Search a wider area</button>' : ""}</div>`;
      renderMap(fit);
      return;
    }
    res.innerHTML = `<ul class="list">${S.places.slice(0, S.shown).map((p) => rowHTML(p)).join("")}</ul>
      ${n > S.shown ? `<div class="more"><button type="button" class="btn btn--ghost" data-act="more">Show ${Math.min(40, n - S.shown)} more</button></div>` : ""}
      <p class="source">${S.source === "trip" ? "Saved for your trip" + (S.sourceDate ? ", updated " + esc(new Date(S.sourceDate).toLocaleDateString(undefined, { day: "numeric", month: "short" })) : "") : "Live from OpenStreetMap"}</p>`;
    renderMap(fit);
  }

  function renderLists() {
    const kind = S.view === "visited" ? "visited" : "saved";
    $("#listTitle").textContent = kind === "visited" ? "Been there" : "Want to go";
    const items = store.list(kind).sort((a, b) => (b.updated || 0) - (a.updated || 0));
    $("#listSub").textContent = items.length ? `${items.length} ${items.length === 1 ? "place" : "places"}` : "";
    if (!items.length) {
      $("#listBody").innerHTML = `<div class="state"><h2>Nothing here yet</h2><p>${kind === "visited" ? "Open a place and tap Been there after you eat, then rate it and leave a note." : "Tap the heart on any place to keep it for your trip."}</p><button type="button" class="btn btn--primary" data-go="home">Find places</button></div>`;
      return;
    }
    const groups = new Map();
    items.forEach((x) => { const g = x.city || "Other places"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(x); });
    $("#listBody").innerHTML = [...groups.entries()].map(([g, xs]) => `<section class="group"><h2>${esc(g)}</h2><ul class="list">${xs.map((x) => {
      const p = snapOf(x);
      const bits = [];
      if (x.rating) bits.push(`Your rating ${x.rating} of 5`);
      if (x.verdict) bits.push({ sure: "Halal felt right", unsure: "Not sure about halal", doubt: "Doubts about halal" }[x.verdict]);
      if (x.note) bits.push(esc(x.note));
      return rowHTML(p, { dist: false, open: false, note: bits.length ? bits.join(". ") : "" });
    }).join("")}</ul></section>`).join("");
  }
  function snapOf(x) {
    try { return Object.assign(JSON.parse(x.snap), { dist: null }); }
    catch (e) { return { id: x.id, name: x.name, lat: x.lat, lon: x.lon, halal: x.halal || "only", type: x.type || "restaurant", cuisines: x.cuisines || [], dist: null }; }
  }

  /* ---------------- Detail sheet ---------------- */
  const mosqueCache = new Map();
  function findPlace(id) {
    return S.raw.find((p) => p.id === id) || (store.get(id) && snapOf(store.get(id)));
  }
  function openDetail(id) {
    const p = findPlace(id);
    if (!p) return;
    const mine = store.get(p.id) || {};
    const h = HALAL[p.halal];
    const hours = hoursOf(p);
    const today = (new Date().getDay() + 6) % 7;
    const live = sameClock(p) ? openState(hours, new Date()) : null;
    const hrs = hours
      ? `<ul class="hours">${hours.week.map((sp, i) => `<li class="${i === today && sameClock(p) ? "is-today" : ""}"><span>${DAY_NAMES[i]}</span><span>${esc(fmtSpans(sp))}</span></li>`).join("")}</ul>`
      : (p.hours ? esc(p.hours) : "");
    const web = p.website ? (/^https?:/i.test(p.website) ? p.website : "https://" + p.website) : "";
    const ig = p.instagram ? (/^https?:/i.test(p.instagram) ? p.instagram : "https://instagram.com/" + p.instagram.replace(/^@/, "")) : "";
    const also = ["takeaway", "delivery", "outdoor", "wheelchair", "veg"].filter((k) => p[k]).map((k) => FEATURES.find((f) => f.id === k).label);
    const facts = [
      ["Type", [TYPE_NAME[p.type]].concat(p.cuisines.map(cuisineLabel)).join(", ")],
      p.addr ? ["Address", esc(p.addr)] : null,
      hrs ? ["Hours", (live === true ? '<span class="open">Open now</span><br>' : live === false ? "Closed now<br>" : "") + hrs] : ["Hours", "Not on the map. Call ahead."],
      p.phone ? ["Phone", `<a href="tel:${esc(p.phone.split(";")[0].replace(/\s+/g, ""))}">${esc(p.phone.split(";")[0])}</a>`] : null,
      web ? ["Website", `<a href="${esc(web)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, ""))}</a>`] : null,
      ig ? ["Instagram", `<a href="${esc(ig)}" target="_blank" rel="noopener">${esc(p.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "@").replace(/\/$/, ""))}</a>`] : null,
      ["Alcohol", p.alcohol === "no" ? "Not served" : p.alcohol === "yes" ? "Served" : "Unknown"],
      ["Certificate", p.cert ? esc(p.cert) : "None on the map"],
      also.length ? ["Also", esc(also.join(", "))] : null
    ].filter(Boolean);
    const gq = encodeURIComponent(p.name + " " + p.lat.toFixed(5) + "," + p.lon.toFixed(5));
    const edited = p.edited ? new Date(p.edited).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "";
    $("#detailBody").innerHTML = `
      <div class="sheet__top">
        <div>
          <h2 id="dName">${esc(p.name)}</h2>
          ${p.local ? `<p class="d-local">${esc(p.local)}</p>` : ""}
        </div>
        <button type="button" class="iconbtn" data-close aria-label="Close">${I.close}</button>
      </div>
      <div class="d-status ${["local", "name", "veg"].includes(p.halal) ? "is-" + p.halal : ""}"><b>${esc(h.title)}</b><p>${esc(h.text)}${p.cert ? " Certificate: " + esc(p.cert) + "." : ""}</p></div>
      <div class="d-actions">
        <button type="button" class="btn ${mine.saved ? "btn--primary" : "btn--soft"}" data-save="${esc(p.id)}" aria-pressed="${!!mine.saved}">${I.heart}<span>${mine.saved ? "In Want to go" : "Want to go"}</span></button>
        <button type="button" class="btn ${mine.visited ? "btn--teal" : "btn--soft"}" data-visit="${esc(p.id)}" aria-pressed="${!!mine.visited}">${I.check}<span>${mine.visited ? "Been there" : "Mark been there"}</span></button>
        <a class="btn btn--ghost" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">${I.dir}<span>Directions</span></a>
        <a class="btn btn--ghost" href="${esc(p.menu || "https://www.google.com/maps/search/?api=1&query=" + gq)}" target="_blank" rel="noopener">${I.menu}<span>${p.menu ? "Menu" : "Menu &amp; photos"}</span></a>
        ${grabCountry(p.lat, p.lon) ? `<button type="button" class="btn btn--ghost btn--wide" data-grab="${esc(p.id)}">${I.bag}<span>Order on Grab</span></button>` : ""}
      </div>
      <section class="gbox" id="gbox" aria-label="Ratings and reviews from Google"${GKEY ? "" : " hidden"}></section>
      <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      <div class="mine">
        <h3>Nearby mosques</h3>
        <div id="mosques">${p.mosque ? `<ul class="mosques"><li><a href="https://www.google.com/maps/dir/?api=1&destination=${p.mosque.lat},${p.mosque.lon}" target="_blank" rel="noopener">${esc(p.mosque.name)}</a><span class="num">${fmtKm(p.mosque.d)}</span></li></ul><button type="button" class="btn btn--soft btn--small" data-mosques="${esc(p.id)}">Show more within 1.5 km</button>` : `<button type="button" class="btn btn--soft btn--small" data-mosques="${esc(p.id)}">Find mosques within 1.5 km</button>`}</div>
      </div>
      <div class="mine" id="mineBox">${mineHTML(p, mine)}</div>
      <p class="d-foot">From OpenStreetMap${edited ? ", last changed " + esc(edited) : ""}. <a href="https://www.openstreetmap.org/${esc(p.id)}" target="_blank" rel="noopener">See on OpenStreetMap</a>. Wrong halal status? <a href="https://www.openstreetmap.org/note/new#map=19/${p.lat}/${p.lon}" target="_blank" rel="noopener">Tell the mappers</a>.</p>`;
    const d = $("#detail");
    d.dataset.id = p.id;
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    if (mosqueCache.has(p.id)) renderMosques(p, mosqueCache.get(p.id));
    markHot(p.id);
    renderGoogle(p);
  }
  function mineHTML(p, mine) {
    if (!mine.visited) return `<h3>Your notes</h3><p class="hint">Mark it as Been there to rate it and note how the halal side felt.</p>`;
    const v = mine.verdict || "";
    return `<h3>Your notes</h3>
      <div class="stars" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-rate="${n}" aria-pressed="${(mine.rating || 0) >= n}" aria-label="${n} of 5">${I.star}</button>`).join("")}</div>
      <div class="verdict" role="group" aria-label="How did the halal side feel?">
        ${[["sure", "Felt sure it was halal"], ["unsure", "Not sure"], ["doubt", "Had doubts"]].map(([k, l]) => `<button type="button" class="chip" data-verdict="${k}" aria-pressed="${v === k}">${l}</button>`).join("")}
      </div>
      <label class="field"><span>Note to self</span><textarea id="noteBox" maxlength="600" placeholder="What to order, who to ask, prayer room…">${esc(mine.note || "")}</textarea></label>`;
  }
  async function loadMosques(p) {
    const box = $("#mosques");
    box.innerHTML = '<p class="hint">Looking…</p>';
    try {
      const q = `[out:json][timeout:20];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:1500,${p.lat},${p.lon});out center tags 12;`;
      const j = await overpass(q);
      const list = (j.elements || []).map((e) => {
        const lat = e.lat != null ? e.lat : e.center.lat, lon = e.lon != null ? e.lon : e.center.lon;
        const t = e.tags || {};
        return { name: t["name:en"] || t.name || (t.building === "mosque" ? "Mosque" : "Prayer room"), lat, lon, d: distKm(p, { lat, lon }) };
      }).sort((a, b) => a.d - b.d).slice(0, 5);
      mosqueCache.set(p.id, list);
      if ($("#detail").dataset.id === p.id) renderMosques(p, list);
    } catch (e) {
      box.innerHTML = `<p class="hint">Couldn't look that up right now.</p><button type="button" class="btn btn--soft btn--small" data-mosques="${esc(p.id)}">Try again</button>`;
    }
  }
  function renderMosques(p, list) {
    $("#mosques").innerHTML = list.length
      ? `<ul class="mosques">${list.map((m) => `<li><a href="https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}" target="_blank" rel="noopener">${esc(m.name)}</a><span class="num">${fmtKm(m.d)}</span></li>`).join("")}</ul>`
      : '<p class="hint">None mapped within 1.5 km.</p>';
  }
  function markHot(id) {
    if (S.hot) hotPin(S.hot, false);
    S.hot = id; hotPin(id, true);
  }

  /* ---------------- Filters sheet ---------------- */
  function renderFilterSheet() {
    const cc = cuisineCounts();
    const tc = {};
    S.raw.forEach((p) => { if (passBase(p, { ignoreType: true })) tc[p.type] = (tc[p.type] || 0) + 1; });
    $("#filterGroups").innerHTML = `
      <section class="fgroup"><h3>Halal status</h3><div class="chips chips--wrap">
        ${Object.keys(LEVELS).map((k) => `<button type="button" class="chip" data-level="${k}" aria-pressed="${S.level === k}">${LEVEL_LABEL[k]}</button>`).join("")}
      </div><p class="note">Fully halal means the whole menu is halal. Halal options means some dishes are. In Malaysia, Local, likely halal adds untagged Malay and Muslim-style places. Unconfirmed places only say halal in their name.</p>
      <div class="chips chips--wrap chips--gap"><button type="button" class="chip" data-f="certified" aria-pressed="${S.certified}">Has a halal certificate on the map</button>
      <button type="button" class="chip" data-f="noalc" aria-pressed="${S.noalc}">Hide places that serve alcohol</button></div></section>
      <section class="fgroup"><h3>Type of place</h3><div class="chips chips--wrap">
        ${TYPES.map((t) => `<button type="button" class="chip" data-ftype="${t.id}" aria-pressed="${S.type === t.id}">${esc(t.label)}${t.id !== "all" && tc[t.id] ? ` <span class="num">${tc[t.id]}</span>` : ""}</button>`).join("")}
      </div></section>
      <section class="fgroup"><h3>Cuisine</h3><div class="chips chips--wrap">
        ${cc.length ? cc.map(([c, n]) => `<button type="button" class="chip" data-fcuisine="${esc(c)}" aria-pressed="${S.cuisines.has(c)}">${esc(cuisineLabel(c))} <span class="num">${n}</span></button>`).join("") : '<p class="note">No cuisines are listed for places here.</p>'}
      </div></section>
      <section class="fgroup"><h3>Diet</h3><div class="chips chips--wrap">
        ${DIET.map((f) => `<button type="button" class="chip" data-feat="${f.id}" aria-pressed="${S.features.has(f.id)}">${esc(f.label)}</button>`).join("")}
      </div><p class="note">Pure veg places serve no meat or fish at all. Vegan means no animal products.</p></section>
      ${GKEY ? `<section class="fgroup"><h3>Google rating and price</h3><div class="chips chips--wrap">
        <button type="button" class="chip" data-f="rating" aria-pressed="${S.minRating === 4}">Rated 4+</button>
        ${[1, 2, 3, 4].map((n) => `<button type="button" class="chip" data-fprice="${n}" aria-pressed="${S.prices.has(n)}">${PRICE_LABEL[n]}</button>`).join("")}
      </div><p class="note">${S.google ? `Google matched ${S.google.matched} of the ${S.google.total} places here. Places it didn't match are hidden by these filters.` : "Ratings load from Google after the list."}</p></section>` : ""}
      <section class="fgroup"><h3>Good to have</h3><div class="chips chips--wrap">
        ${sameClock(S.center) ? `<button type="button" class="chip" data-f="open" aria-pressed="${S.open}">Open now</button>` : ""}
        ${FEATURES.filter((f) => !DIET.some((x) => x.id === f.id) && (f.id !== "family" || GKEY)).map((f) => `<button type="button" class="chip" data-feat="${f.id}" aria-pressed="${S.features.has(f.id)}">${esc(f.label)}</button>`).join("")}
      </div><p class="note">${sameClock(S.center) ? "" : "Open now appears when you are in the same time zone as this place. "}${GKEY ? "Family friendly uses Google's data for kids. " : ""}No map or listing records women-only or family seating, so check that on arrival.</p></section>`;
    $("#applyFilters").textContent = `Show ${S.raw.filter((p) => passBase(p)).length} places`;
  }


  /* ---------------- Google Places (optional: ratings, reviews, prices, photos) ----------------
     Needs CFG.google.key (a browser key locked to this site). Google content is never stored;
     only Google place IDs are remembered, which Google allows. */
  const GKEY = (CFG.google && CFG.google.key) || "";
  let gLibP = null;
  function loadGoogle() {
    if (!GKEY) return Promise.resolve(null);
    if (gLibP) return gLibP;
    gLibP = new Promise((resolve) => {
      try {
        /* Google's official dynamic library loader */
        ((g)=>{var h,a,k,p="The Google Maps JavaScript API",c="google",l="importLibrary",q="__ib__",m=document,b=window;b=b[c]||(b[c]={});var d=b.maps||(b.maps={}),r=new Set,e=new URLSearchParams,u=()=>h||(h=new Promise(async(f,n)=>{await (a=m.createElement("script"));e.set("libraries",[...r]+"");for(k in g)e.set(k.replace(/[A-Z]/g,t=>"_"+t[0].toLowerCase()),g[k]);e.set("callback",c+".maps."+q);a.src=`https://maps.${c}apis.com/maps/api/js?`+e;d[q]=f;a.onerror=()=>h=n(Error(p+" could not load."));a.nonce=m.querySelector("script[nonce]")?.nonce||"";m.head.append(a)}));d[l]?console.warn(p+" only loads once. Ignoring:",g):d[l]=(f,...n)=>r.add(f)&&u().then(()=>d[l](f,...n))})({ key: GKEY, v: "weekly" });
        google.maps.importLibrary("places").then(resolve, () => resolve(null));
      } catch (e) { resolve(null); }
    });
    return gLibP;
  }
  const PRICE_LEVEL = { INEXPENSIVE: 1, MODERATE: 2, EXPENSIVE: 3, VERY_EXPENSIVE: 4, FREE: 0 };
  const words = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u0600-\u06ff ]+/g, " ").split(/\s+/).filter((w) => w.length > 1 && !/^(restaurant|restoran|nha|hang|cafe|the|and|halal|food|kitchen)$/.test(w));
  function nameSim(a, b) {
    const A = new Set(words(a)), B = new Set(words(b));
    if (!A.size || !B.size) return 0;
    let n = 0; A.forEach((w) => { if (B.has(w)) n++; });
    return n / Math.min(A.size, B.size);
  }
  function gLoc(pl) { const l = pl.location; return l ? { lat: typeof l.lat === "function" ? l.lat() : l.lat, lon: typeof l.lng === "function" ? l.lng() : l.lng } : null; }
  function gBrief(pl) {
    return {
      id: pl.id, name: pl.displayName || "", loc: gLoc(pl),
      rating: pl.rating || 0, count: pl.userRatingCount || 0,
      priceLevel: PRICE_LEVEL[pl.priceLevel] || 0,
      kids: pl.goodForChildren === true, kidsMenu: pl.menuForChildren === true, delivery: pl.delivery === true
    };
  }
  function boundsAround(c, km) {
    const dLat = km / 111.32, dLon = km / (111.32 * Math.cos(c.lat * Math.PI / 180));
    return { north: c.lat + dLat, south: c.lat - dLat, east: c.lon + dLon, west: c.lon - dLon };
  }
  const gArea = new Map();
  const gIds = LS.get("gids", {});
  async function enrichArea() {
    if (!GKEY || !S.center || !S.raw.length) return;
    const center = S.center, km = S.radius;
    const key = center.lat.toFixed(3) + "," + center.lon.toFixed(3) + "," + km;
    let found = gArea.get(key);
    if (!found) {
      const lib = await loadGoogle();
      if (!lib) return;
      try {
        const out = await lib.Place.searchByText({
          textQuery: "halal restaurant",
          fields: ["id", "displayName", "location", "rating", "userRatingCount", "priceLevel", "goodForChildren", "menuForChildren", "delivery"],
          locationRestriction: boundsAround(center, Math.min(km, 10)),
          maxResultCount: 20
        });
        found = (out.places || []).map(gBrief).filter((g) => g.loc);
      } catch (e) { found = []; }
      gArea.set(key, found);
    }
    if (S.center !== center) return;
    let matched = 0;
    S.raw.forEach((p) => {
      const g = found.find((x) => distKm(p, x.loc) < 0.09 && nameSim(p.name, x.name) >= 0.34);
      if (g) { p.g = g; matched++; gIds[p.id] = g.id; }
    });
    LS.set("gids", gIds);
    S.google = { matched, total: S.raw.length };
    if (S.view === "explore" && !S.loading) renderExplore();
  }
  const gDetail = new Map();
  const DETAIL_FIELDS = ["id", "displayName", "location", "rating", "userRatingCount", "priceLevel", "priceRange", "reviews", "reviewSummary", "generativeSummary", "photos", "googleMapsURI", "goodForChildren", "menuForChildren", "delivery", "takeout", "dineIn", "servesVegetarianFood", "restroom"];
  async function googleFor(p) {
    if (!GKEY) return null;
    if (gDetail.has(p.id)) return gDetail.get(p.id);
    const lib = await loadGoogle();
    if (!lib) return null;
    let pl = null;
    try {
      if (gIds[p.id]) {
        pl = new lib.Place({ id: gIds[p.id] });
        await pl.fetchFields({ fields: DETAIL_FIELDS });
      } else {
        const out = await lib.Place.searchByText({ textQuery: p.name, fields: DETAIL_FIELDS, locationBias: { center: { lat: p.lat, lng: p.lon }, radius: 150 }, maxResultCount: 3 });
        pl = (out.places || []).map((x) => ({ x, loc: gLoc(x) })).filter((o) => o.loc && distKm(p, o.loc) < 0.25)
          .sort((a, b) => nameSim(p.name, b.x.displayName) - nameSim(p.name, a.x.displayName))
          .map((o) => o.x).find((x) => nameSim(p.name, x.displayName) >= 0.34 || distKm(p, gLoc(x)) < 0.04) || null;
        if (pl) { gIds[p.id] = pl.id; LS.set("gids", gIds); }
      }
    } catch (e) { pl = null; }
    gDetail.set(p.id, pl);
    return pl;
  }
  function money(m, times) {
    if (!m || m.units == null) return "";
    const n = Number(m.units) * times;
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency: m.currencyCode, maximumFractionDigits: 0 }).format(n); }
    catch (e) { return m.currencyCode + " " + n; }
  }
  function priceForTwo(pl) {
    const r = pl.priceRange;
    if (r && r.startPrice) {
      const a = money(r.startPrice, 2), b = r.endPrice ? money(r.endPrice, 2) : "";
      return b ? `About ${a}–${b} for two` : `About ${a} or more for two`;
    }
    const lv = PRICE_LEVEL[pl.priceLevel];
    return lv ? `${PRICE_LABEL[lv]} (${["", "cheap", "moderate", "pricey", "very pricey"][lv]})` : "";
  }
  const starRow = (r) => `<span class="g-stars" aria-label="${r.toFixed(1)} out of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${r >= i - 0.25 ? "on" : r >= i - 0.75 ? "half" : ""}"></i>`).join("")}</span>`;
  async function renderGoogle(p) {
    const box = $("#gbox");
    if (!box) return;
    if (!GKEY) { box.hidden = true; return; }
    box.innerHTML = '<p class="hint">Loading reviews and prices from Google…</p>';
    const pl = await googleFor(p);
    if ($("#detail").dataset.id !== p.id || !$("#gbox")) return;
    if (!pl) { box.innerHTML = '<p class="hint">Google has no matching listing for this place.</p>'; return; }
    const price = priceForTwo(pl);
    const sum = (pl.reviewSummary && pl.reviewSummary.text) || (pl.generativeSummary && (pl.generativeSummary.overview || pl.generativeSummary.description)) || "";
    const disc = (pl.reviewSummary && pl.reviewSummary.disclosureText) || (pl.generativeSummary && pl.generativeSummary.disclosureText) || "";
    const photos = (pl.photos || []).slice(0, 3);
    const reviews = (pl.reviews || []).slice(0, 3);
    const traits = [];
    if (pl.goodForChildren) traits.push("Good for kids");
    if (pl.menuForChildren) traits.push("Kids' menu");
    if (pl.servesVegetarianFood) traits.push("Vegetarian food");
    if (pl.delivery) traits.push("Delivery");
    if (pl.takeout) traits.push("Takeaway");
    if (pl.restroom) traits.push("Restroom");
    box.innerHTML = `
      <div class="g-head">
        ${pl.rating ? `<div class="g-score"><b class="num">${pl.rating.toFixed(1)}</b>${starRow(pl.rating)}<span>${(pl.userRatingCount || 0).toLocaleString()} reviews</span></div>` : '<div class="g-score"><span>No Google rating yet</span></div>'}
        ${price ? `<div class="g-price"><span>Price</span><b>${esc(price)}</b></div>` : ""}
      </div>
      ${photos.length ? `<div class="g-photos">${photos.map((ph) => {
        let src = ""; try { src = ph.getURI({ maxWidth: 480, maxHeight: 360 }); } catch (e) { src = ""; }
        const by = (ph.authorAttributions || [])[0];
        return src ? `<figure><img src="${esc(src)}" alt="Photo of ${esc(p.name)}" loading="lazy" width="240" height="180">${by ? `<figcaption><a href="${esc(by.uri || "#")}" target="_blank" rel="noopener">${esc(by.displayName || "")}</a></figcaption>` : ""}</figure>` : "";
      }).join("")}</div>` : ""}
      ${sum ? `<div class="g-sum"><h4>What people say</h4><p>${esc(sum)}</p>${disc ? `<small>${esc(disc)}</small>` : ""}</div>` : ""}
      ${traits.length ? `<p class="g-traits">${traits.map((t) => `<span>${esc(t)}</span>`).join("")}</p>` : ""}
      ${reviews.length ? `<ul class="g-reviews">${reviews.map((r) => {
        const a = r.authorAttribution || {};
        return `<li><div class="g-rv-top"><a href="${esc(a.uri || "#")}" target="_blank" rel="noopener">${esc(a.displayName || "Google user")}</a>${r.rating ? starRow(r.rating) : ""}<span>${esc(r.relativePublishTimeDescription || "")}</span></div><p>${esc((r.text || "").slice(0, 320))}${(r.text || "").length > 320 ? "…" : ""}</p></li>`;
      }).join("")}</ul>` : ""}
      <p class="g-foot"><a href="${esc(pl.googleMapsURI || "#")}" target="_blank" rel="noopener">All reviews, menu photos and dishes on Google Maps</a><span>Data from Google Maps</span></p>`;
  }
  function grabCountry(lat, lon) {
    if (lat > 1.15 && lat < 1.48 && lon > 103.6 && lon < 104.1) return "sg";
    if (inLocalHalal(lat, lon)) return "my";
    if (lat > 5.6 && lat < 20.5 && lon > 97.3 && lon < 105.7) return "th";
    if (inSparse(lat, lon)) return "vn";
    if (lat > 4.5 && lat < 21.2 && lon > 116.9 && lon < 126.7) return "ph";
    if (lat > -11 && lat < 6 && lon > 95 && lon < 141) return "id";
    return "";
  }

  /* ---------------- Toast ---------------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("is-on"), 3200);
  }

  /* ---------------- Events ---------------- */
  function toggleSave(id) {
    const p = findPlace(id); if (!p) return;
    const m = store.get(id) || {};
    store.put(p, { saved: !m.saved, savedAt: Date.now() });
    toast(!m.saved ? "Added to Want to go" : "Removed from Want to go");
    refreshAfterPersonal(id);
  }
  function toggleVisit(id) {
    const p = findPlace(id); if (!p) return;
    const m = store.get(id) || {};
    store.put(p, { visited: !m.visited, visitedAt: Date.now() });
    toast(!m.visited ? "Added to Been there" : "Removed from Been there");
    refreshAfterPersonal(id);
  }
  function refreshAfterPersonal(id) {
    if ($("#detail").open && $("#detail").dataset.id === id) {
      const y = $("#detail").scrollTop; openDetail(id); $("#detail").scrollTop = y;
    }
    if (S.view === "explore") {
      $$(`[data-save="${CSS.escape(id)}"]`, $("#results")).forEach((b) => {
        const on = !!(store.get(id) || {}).saved;
        b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", (on ? "Remove from Want to go" : "Add to Want to go") + ": " + (findPlace(id) || {}).name);
      });
    } else if (S.view === "saved" || S.view === "visited") renderLists();
  }
  function changed() { S.shown = 40; writeHash(true); renderExplore(true); }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    const d = t.dataset;
    if (d.go) { e.preventDefault(); $("#detail").open && $("#detail").close(); go(d.go); window.scrollTo(0, 0); return; }
    if (d.city != null) { searchAt(CFG.cities[+d.city]); return; }
    if (d.trip != null) { const t = TRIP[+d.trip]; if (t) searchAt({ name: t.name, sub: t.country, lat: t.lat, lon: t.lon, km: inSparse(t.lat, t.lon) ? 10 : Math.min(5, t.radiusKm) }); return; }
    if (d.near != null) { nearMe(); return; }
    if (d.mapbtn != null) {
      if (S.view === "explore") setMap(!document.body.classList.contains("show-map"));
      else if (S.center) { go("explore"); setMap(true); }
      else { toast("Pick a city or tap Find halal food near me first"); }
      return;
    }
    if (d.recent != null) { const r = LS.get("recent", [])[+d.recent]; if (r) searchAt(r); return; }
    if (d.open) { e.preventDefault(); openDetail(d.open); return; }
    if (d.save) { toggleSave(d.save); return; }
    if (d.visit) { toggleVisit(d.visit); return; }
    if (d.grab) {
      const p = findPlace(d.grab); if (!p) return;
      const cc = grabCountry(p.lat, p.lon);
      try { navigator.clipboard && navigator.clipboard.writeText(p.name); } catch (err) { /* clipboard blocked */ }
      toast("Name copied. Paste it into Grab's search");
      window.open(`https://food.grab.com/${cc}/en/`, "_blank", "noopener");
      return;
    }
    if (d.mosques) { const p = findPlace(d.mosques); if (p) loadMosques(p); return; }
    if (d.close != null && t.closest("#detail")) { $("#detail").close(); return; }
    if (d.rate || d.verdict) {
      const id = $("#detail").dataset.id, p = findPlace(id), m = store.get(id) || {};
      if (d.rate) store.put(p, { rating: m.rating === +d.rate ? 0 : +d.rate });
      else store.put(p, { verdict: m.verdict === d.verdict ? "" : d.verdict });
      $("#mineBox").innerHTML = mineHTML(p, store.get(id) || {});
      bindNote();
      return;
    }
    if (d.type) { S.type = d.type; changed(); return; }
    if (d.chip === "level") { S.level = S.level === "strict" ? (DEFAULT_LEVEL === "strict" ? "options" : DEFAULT_LEVEL) : "strict"; changed(); return; }
    if (d.chip === "open") { S.open = !S.open; changed(); return; }
    if (d.chip === "noalc") { S.noalc = !S.noalc; changed(); return; }
    if (d.chip === "rating") { S.minRating = S.minRating ? 0 : 4; changed(); return; }
    if (d.qfeat) { S.features.has(d.qfeat) ? S.features.delete(d.qfeat) : S.features.add(d.qfeat); changed(); return; }
    if (d.cuisine) { S.cuisines.has(d.cuisine) ? S.cuisines.delete(d.cuisine) : S.cuisines.add(d.cuisine); changed(); return; }
    if (d.act === "more") { S.shown += 40; renderExplore(); return; }
    if (d.act === "clear") { clearFilters(); changed(); return; }
    if (d.act === "options") { S.level = "options"; changed(); return; }
    if (d.act === "wider") { S.radius = S.radius < 5 ? 5 : 10; writeHash(); readHash(); return; }
    // Filter sheet
    if (t.closest("#filterGroups")) {
      if (d.level) S.level = d.level;
      if (d.ftype) S.type = d.ftype;
      if (d.fcuisine) S.cuisines.has(d.fcuisine) ? S.cuisines.delete(d.fcuisine) : S.cuisines.add(d.fcuisine);
      if (d.feat) S.features.has(d.feat) ? S.features.delete(d.feat) : S.features.add(d.feat);
      if (d.f === "certified") S.certified = !S.certified;
      if (d.f === "noalc") S.noalc = !S.noalc;
      if (d.f === "open") S.open = !S.open;
      if (d.f === "rating") S.minRating = S.minRating ? 0 : 4;
      if (d.fprice) { const n = +d.fprice; S.prices.has(n) ? S.prices.delete(n) : S.prices.add(n); }
      const y = $("#filters").scrollTop; renderFilterSheet(); $("#filters").scrollTop = y;
    }
  });
  function clearFilters() {
    S.minRating = 0; S.prices.clear();
    S.level = DEFAULT_LEVEL; S.type = "all"; S.cuisines.clear(); S.features.clear(); S.open = S.noalc = S.certified = false;
  }

  $("#map").addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]");
    if (a) { e.preventDefault(); openDetail(a.dataset.open); }
  });
  $("#results").addEventListener("pointerover", (e) => { const r = e.target.closest(".card"); if (r) markHot(r.dataset.id); });
  $("#results").addEventListener("focusin", (e) => { const r = e.target.closest(".card"); if (r) markHot(r.dataset.id); });
  $("#results").addEventListener("click", (e) => { if (e.target.id === "retry") load(); });

  $("#sort").addEventListener("change", (e) => { S.sort = e.target.value; changed(); });
  $("#radius").addEventListener("change", (e) => { S.radius = +e.target.value; writeHash(); readHash(); });
  $("#searchArea").addEventListener("click", () => {
    const c = map.getCenter(), b = map.getBounds();
    const km = Math.min(10, Math.max(1, Math.round(distKm({ lat: c.lat, lon: c.lng }, { lat: b.getNorth(), lon: c.lng }))));
    S.center = { lat: c.lat, lon: c.lng }; S.label = "this area"; S.sub = "";
    S.radius = [1, 2, 3, 5, 10].reduce((best, r) => (Math.abs(r - km) < Math.abs(best - km) ? r : best), 3);
    lastFit = ""; writeHash(); readHash();
  });


  $("#chips").addEventListener("click", (e) => { if (e.target.closest("#openFilters")) { renderFilterSheet(); $("#filters").showModal(); } });
  $("#clearFilters").addEventListener("click", () => { clearFilters(); renderFilterSheet(); });
  $("#filters").addEventListener("close", () => { if (S.view === "explore") changed(); });
  [$("#filters"), $("#detail")].forEach((dlg) => dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }));
  $("#detail").addEventListener("close", () => { if (S.hot) { hotPin(S.hot, false); S.hot = null; } });

  function bindNote() {
    const box = $("#noteBox"); if (!box) return;
    const id = $("#detail").dataset.id;
    box.addEventListener("input", debounce(() => { const p = findPlace(id); if (p) store.put(p, { note: box.value.trim() }); }, 600));
  }
  new MutationObserver(bindNote).observe($("#detailBody"), { childList: true });

  /* Search with suggestions */
  const q = $("#q"), sug = $("#suggest");
  let options = [], active = -1;
  function closeSuggest() { sug.hidden = true; q.setAttribute("aria-expanded", "false"); active = -1; }
  function paintSuggest() {
    sug.innerHTML = options.map((o, i) => `<li role="option" id="opt${i}" data-i="${i}" aria-selected="${i === active}"><b>${esc(o.name)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ""}</li>`).join("");
    sug.hidden = !options.length; q.setAttribute("aria-expanded", String(!!options.length));
    if (active >= 0) q.setAttribute("aria-activedescendant", "opt" + active); else q.removeAttribute("aria-activedescendant");
  }
  const suggestCache = new Map();
  const fetchSuggest = debounce(async (text) => {
    if (text.length < 3) { options = []; paintSuggest(); return; }
    try {
      const r = suggestCache.get(text) || await photon(text);
      suggestCache.set(text, r);
      if (q.value.trim() === text) { options = r; active = -1; paintSuggest(); }
    } catch (e) { options = []; paintSuggest(); }
  }, 300);
  q.addEventListener("input", () => fetchSuggest(q.value.trim()));
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && options.length) { e.preventDefault(); active = (active + 1) % options.length; paintSuggest(); }
    else if (e.key === "ArrowUp" && options.length) { e.preventDefault(); active = (active - 1 + options.length) % options.length; paintSuggest(); }
    else if (e.key === "Escape") closeSuggest();
  });
  sug.addEventListener("mousedown", (e) => e.preventDefault());
  sug.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) pick(options[+li.dataset.i]); });
  q.addEventListener("blur", () => setTimeout(closeSuggest, 150));
  $("#searchForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (active >= 0 && options[active]) return pick(options[active]);
    const text = q.value.trim(); if (!text) return;
    try {
      const r = options.length ? options : await photon(text);
      if (r.length) pick(r[0]); else toast("Couldn't find that place. Try a city name.");
    } catch (err) { toast("Search isn't reachable right now. Try again."); }
  });
  function pick(o) { if (!o) return; q.value = ""; q.blur(); closeSuggest(); searchAt(o); }

  /* ---------------- Start ---------------- */
  renderHome();
  renderCounts();
  if (document.readyState === "complete") startSync(); else window.addEventListener("load", startSync);
  // Read the trip-city index first (max 2.5 s) so a link to a trip city uses the saved data.
  Promise.race([loadTripIndex(), new Promise((r) => setTimeout(r, 2500))]).then(readHash);
})();
