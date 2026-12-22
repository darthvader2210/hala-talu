/* Hala Talu travel tools: halal phrase card, prayer times, qibla. No network needed. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Where is a point? (rough boxes, good enough for language, time zone and method) ---------- */
  function region(lat, lon) {
    if (lat > 1.15 && lat < 1.48 && lon > 103.6 && lon < 104.1) return "SG";
    if (((lat > 1.15 && lat < 6.9 && lon > 99.5 && lon < 104.7)) || (lat > 0.8 && lat < 7.5 && lon > 109.5 && lon < 119.4)) return "MY";
    if (lat > 5.6 && lat < 20.5 && lon > 97.3 && lon < 105.7) return "TH";
    if (lat > 8.3 && lat < 23.5 && lon > 102.1 && lon < 109.6) return "VN";
    if (lat > 22.6 && lat < 26.1 && lon > 51.5 && lon < 56.4) return "AE";
    if (lat > -11 && lat < 6 && lon > 95 && lon < 141) return "ID";
    return "";
  }
  const TZ = { SG: 8, MY: 8, TH: 7, VN: 7, AE: 4, ID: 7 };
  const LANG_FOR = { VN: "vi", MY: "ms", SG: "ms", ID: "ms", TH: "th" };

  /* ---------- Halal phrase card ---------- */
  const LANGS = [
    { id: "vi", name: "Vietnamese" },
    { id: "ms", name: "Malay" },
    { id: "th", name: "Thai" },
    { id: "en", name: "English" }
  ];
  const PHRASES = [
    { en: "Is this food halal?", vi: "Món này có halal không?", ms: "Adakah makanan ini halal?", th: "อาหารนี้ฮาลาลไหมคะ" },
    { en: "I am Muslim. I don't eat pork and I don't drink alcohol.", vi: "Tôi là người Hồi giáo. Tôi không ăn thịt lợn (thịt heo) và không uống rượu bia.", ms: "Saya seorang Muslim. Saya tidak makan babi dan tidak minum arak.", th: "ฉันเป็นมุสลิม ไม่ทานหมูและไม่ดื่มแอลกอฮอล์ค่ะ" },
    { en: "Does this have pork, lard or alcohol in it?", vi: "Món này có thịt lợn, mỡ lợn hoặc rượu không?", ms: "Ada babi, lemak babi atau arak dalam makanan ini?", th: "อาหารนี้มีหมู น้ำมันหมู หรือเหล้าไหมคะ" },
    { en: "Do you have a halal certificate?", vi: "Nhà hàng có giấy chứng nhận halal không?", ms: "Ada sijil halal JAKIM?", th: "ร้านมีใบรับรองฮาลาลไหมคะ" },
    { en: "Vegetarian food, no meat, please.", vi: "Cho tôi món chay, không có thịt.", ms: "Saya mahu makanan sayur sahaja, tanpa daging.", th: "ขออาหารมังสวิรัติ ไม่ใส่เนื้อสัตว์ค่ะ" },
    { en: "Where is the nearest mosque?", vi: "Nhà thờ Hồi giáo gần nhất ở đâu?", ms: "Di mana masjid atau surau yang terdekat?", th: "มัสยิดที่ใกล้ที่สุดอยู่ที่ไหนคะ" },
    { en: "Thank you!", vi: "Cảm ơn!", ms: "Terima kasih!", th: "ขอบคุณค่ะ" }
  ];
  let phraseLang = "vi";
  function openPhrases(where) {
    if (where && where.lat != null) phraseLang = LANG_FOR[region(where.lat, where.lon)] || phraseLang;
    renderPhrases();
    const d = $("#phrases");
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  function renderPhrases() {
    const L = phraseLang;
    $("#phraseBody").innerHTML = `
      <div class="chips chips--wrap" role="group" aria-label="Language">
        ${LANGS.map((l) => `<button type="button" class="chip" data-plang="${l.id}" aria-pressed="${l.id === L}">${l.name}</button>`).join("")}
      </div>
      <ul class="phrases">${PHRASES.map((p) => `<li lang="${L}"><p class="phrase">${esc(p[L])}</p>${L !== "en" ? `<p class="phrase__en" lang="en">${esc(p.en)}</p>` : ""}</li>`).join("")}</ul>
      <p class="note">Turn the screen towards the staff. These are standard phrases; a native speaker has not checked them, so keep it simple and point at the dish.</p>`;
  }

  /* ---------- Prayer times (computed locally, Shafi'i Asr) ---------- */
  const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
  const fixH = (h) => ((h % 24) + 24) % 24;
  function sunPos(jd) {
    const D = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * D) % 360;
    const q = (280.459 + 0.98564736 * D) % 360;
    const L = (q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g))) % 360;
    const e = 23.439 - 0.00000036 * D;
    const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
    const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
    const eqt = q / 15 - fixH(RA);
    return { decl, eqt: eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt };
  }
  function prayerTimes(date, lat, lon, tz, fajrA, ishaA, pad) {
    pad = (pad || 0) / 60;
    const y = date.getUTCFullYear(), m = date.getUTCMonth() + 1, d = date.getUTCDate();
    const jd0 = 367 * y - Math.floor(7 * (y + Math.floor((m + 9) / 12)) / 4) + Math.floor(275 * m / 9) + d + 1721013.5;
    const jd = jd0 - lon / 360 + 0.5;
    const { decl, eqt } = sunPos(jd);
    const noon = 12 + tz - lon / 15 - eqt;
    const T = (a) => deg(Math.acos((-Math.sin(rad(a)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) / (Math.cos(rad(decl)) * Math.cos(rad(lat))))) / 15;
    const asrAngle = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - decl))))));
    return [
      ["Fajr", noon - T(fajrA) + pad],
      ["Sunrise", noon - T(0.833)],
      ["Dhuhr", noon + 2 / 60],
      ["Asr", noon + T(asrAngle) + pad],
      ["Maghrib", noon + T(0.833) + 1 / 60],
      ["Isha", noon + T(ishaA) + pad]
    ];
  }
  // [fajr angle, isha angle, label, minutes of safety margin on Fajr/Asr/Isha]
  const METHOD = { MY: [18, 18, "Malaysian (JAKIM) settings", 2], SG: [20, 18, "Singapore (MUIS) settings", 2], ID: [20, 18, "Indonesian (Kemenag) settings", 2], AE: [18.2, 18.2, "UAE settings", 0] };
  const fmt = (h) => { h = fixH(h); let hh = Math.floor(h), mm = Math.round((h - hh) * 60); if (mm === 60) { hh = (hh + 1) % 24; mm = 0; } return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); };

  function qiblaBearing(lat, lon) {
    const k = { lat: 21.4225, lon: 39.8262 };
    const dl = rad(k.lon - lon);
    const b = deg(Math.atan2(Math.sin(dl), Math.cos(rad(lat)) * Math.tan(rad(k.lat)) - Math.sin(rad(lat)) * Math.cos(dl)));
    return (b + 360) % 360;
  }
  const compassWord = (b) => ["north", "north-north-east", "north-east", "east-north-east", "east", "east-south-east", "south-east", "south-south-east", "south", "south-south-west", "south-west", "west-south-west", "west", "west-north-west", "north-west", "north-north-west"][Math.round(b / 22.5) % 16];

  let prayerAt = null, heading = null, qibla = 0;
  function openPrayer(where) {
    prayerAt = where;
    renderPrayer();
    const d = $("#prayer");
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }
  function renderPrayer() {
    const w = prayerAt;
    const body = $("#prayerBody");
    if (!w || w.lat == null) {
      body.innerHTML = '<p class="hint">Pick a city or use Near me first, so the times are for where she is.</p>';
      return;
    }
    const reg = region(w.lat, w.lon);
    const devTz = -new Date().getTimezoneOffset() / 60;
    const tz = TZ[reg] != null ? TZ[reg] : devTz;
    const [fa, ia, mname, pad] = METHOD[reg] || [18, 17, "Muslim World League settings", 0];
    const now = new Date();
    const local = new Date(now.getTime() + tz * 3600e3);
    const times = prayerTimes(local, w.lat, w.lon, tz, fa, ia, pad);
    const nowH = local.getUTCHours() + local.getUTCMinutes() / 60;
    const next = times.find(([n, h]) => n !== "Sunrise" && fixH(h) > nowH) || times[0];
    qibla = qiblaBearing(w.lat, w.lon);
    body.innerHTML = `
      <p class="pt-where">${esc(w.label || "Here")}, ${local.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</p>
      <ul class="ptimes">${times.map(([n, h]) => `<li class="${n === next[0] ? "is-next" : ""}${n === "Sunrise" ? " is-quiet" : ""}"><span>${n}${n === next[0] ? ' <em class="pt-tag">Next</em>' : ""}</span><b class="num">${fmt(h)}</b></li>`).join("")}</ul>
      <p class="note">Local time${TZ[reg] == null ? " (your phone's time zone)" : ""}. Calculated with ${mname}, Shafi'i Asr. The local mosque may differ by a few minutes.</p>
      <div class="qibla">
        <div class="dial" aria-hidden="true"><span class="dial__n">N</span><div class="needle" id="needle"></div></div>
        <div>
          <h3>Qibla</h3>
          <p><b class="num">${Math.round(qibla)}°</b> from north, towards the ${compassWord(qibla)}.</p>
          <button type="button" class="btn btn--soft btn--small" id="compassBtn">Use phone compass</button>
          <p class="note" id="compassNote">Hold the phone flat, away from metal.</p>
        </div>
      </div>`;
    pointNeedle();
  }
  function pointNeedle() {
    const n = $("#needle");
    if (!n) return;
    const rot = heading == null ? qibla : qibla - heading;
    n.style.transform = `translate(-50%, -100%) rotate(${rot}deg)`;
  }
  function onOrient(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === "number") h = 360 - e.alpha;
    if (h == null) return;
    heading = h;
    pointNeedle();
    const note = $("#compassNote");
    if (note) note.textContent = "The arrow points to the qibla. Turn until it points straight up.";
  }
  async function startCompass() {
    try {
      if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== "granted") throw new Error("denied");
      }
      window.addEventListener("deviceorientationabsolute", onOrient);
      window.addEventListener("deviceorientation", onOrient);
      const note = $("#compassNote");
      if (note) note.textContent = "Move the phone in a figure of eight if the arrow jumps.";
    } catch (e) {
      const note = $("#compassNote");
      if (note) note.textContent = "This phone or browser won't share the compass. Use the degrees above with any compass app.";
    }
  }
  function stopCompass() {
    window.removeEventListener("deviceorientationabsolute", onOrient);
    window.removeEventListener("deviceorientation", onOrient);
    heading = null;
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.plang) { phraseLang = b.dataset.plang; renderPhrases(); }
    if (b.id === "compassBtn") startCompass();
  });
  document.addEventListener("DOMContentLoaded", () => {
    const pr = $("#prayer");
    if (pr) pr.addEventListener("close", stopCompass);
  });

  window.HalaTools = { openPhrases, openPrayer, region, _prayerTimes: prayerTimes, _qibla: qiblaBearing };
})();
