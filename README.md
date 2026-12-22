# Hala Talu

Halal places to eat, anywhere in the world. Search a city or use your location, filter by halal status, cuisine and type, see places on a map, and keep a Want to go and Been there list with your own ratings and notes.

## Change the name, greeting or cities

Edit **`config.js`** only:

- `siteName`: the name in the top bar and browser tab
- `herName`: shown in the greeting (`greeting` uses `{name}`)
- `tagline`: the line under the greeting
- `defaultHalalLevel`: `"options"` (default), `"strict"` (fully halal only) or `"all"`
- `defaultRadiusKm`: 1, 2, 3, 5 or 10
- `cities`: the cities on the home screen (name, country, lat, lon)
- `sync`: Firebase settings for syncing lists between devices (same project as Leak Hunt). Set `enabled: false` to keep lists in the browser only.

Commit the change and GitHub Pages republishes in about a minute. GitHub caches files for 10 minutes, so after editing `config.js`, `app.js` or `app.css`, bump the `?v=8` number on its link in `index.html` (for example to `?v=4`) and the change shows at once.

## Trip cities (saved into the site)

`trip-cities.json` lists the cities saved for the trip (Hanoi, Ha Long, Ho Chi Minh City, Da Nang, Hoi An, Kuala Lumpur, Penang). A GitHub Action (`.github/workflows/refresh-cities.yml`) fetches their halal places every Monday and saves them to `data/`. These load instantly and keep working when the public map servers are down. To add a city, add a line to `trip-cities.json` and commit; the Action runs on its own. To refresh by hand: Actions tab, Refresh trip cities, Run workflow.

In Malaysia (`localHalal: true`) the site also shows untagged local Malay and Muslim-style places as **Local, likely halal**, and leaves out any tagged as serving alcohol or with pork in the name or cuisine.

## Travel tools

- **Ask about halal:** phrases to show staff in Vietnamese, Malay, Thai and English. It opens in the language of the place she's looking at. Edit `PHRASES` in `tools.js` to change them.
- **Prayer times and qibla:** calculated on the phone, so it works offline. Malaysia uses JAKIM settings (checked against the official Kuala Lumpur timetable, within a minute), Singapore MUIS, Indonesia Kemenag, UAE its own, everywhere else Muslim World League; Shafi'i Asr. The qibla compass uses the phone's compass where the browser allows it.
- **Share:** sends a place with its Google Maps link (phone share sheet, or WhatsApp on a laptop).

## Offline and home screen

`sw.js` saves the app and every trip city on the phone, plus map tiles she has already viewed, so trip cities and her lists open with no signal. To install: open the site in Safari (iPhone) or Chrome (Android), then Share > Add to Home Screen. After changing app files, bump the `?v=` numbers in `index.html` **and** the list plus `VERSION` at the top of `sw.js`.

## Where the data comes from

- Places: [OpenStreetMap](https://www.openstreetmap.org) via the Overpass API (overpass-api.de, then maps.vk.com, then overpass.private.coffee; each gets 20 seconds) (`diet:halal=only` is fully halal, `diet:halal=yes` has halal options, and places with "halal" in the name are shown only when asked). Results are cached in the browser for 24 hours.
- City search: [Photon](https://photon.komoot.io)
- Map: OpenStreetMap tiles with Leaflet
- Lists sync: Firebase Realtime Database at `ws/<sync.key>/places`

Halal status is what people have mapped. It can be out of date, so check with the restaurant when it matters. Each place links to OpenStreetMap so wrong tags can be fixed.

## Files

`index.html` page · `app.js` logic · `app.css` page styles · `tokens.css` and `base.css` design tokens · `config.js` settings
