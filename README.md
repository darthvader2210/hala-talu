# Hala Talu

Halal places to eat, anywhere in the world. Search a city or use your location, filter by halal status, cuisine and type, see places on a map, and keep a Want to go and Been there list with your own ratings and notes.

## Change the name, greeting or cities

Edit **`config.js`** only:

- `siteName`: the name in the top bar and browser tab
- `herName`: shown in the greeting (`greeting` uses `{name}`)
- `tagline`: the line under the greeting
- `defaultHalalLevel`: `"strict"` (fully halal only), `"options"` or `"all"`
- `defaultRadiusKm`: 1, 2, 3, 5 or 10
- `cities`: the cities on the home screen (name, country, lat, lon)
- `sync`: Firebase settings for syncing lists between devices (same project as Leak Hunt). Set `enabled: false` to keep lists in the browser only.

Commit the change and GitHub Pages republishes in about a minute. GitHub caches files for 10 minutes, so after editing `config.js`, `app.js` or `app.css`, bump the `?v=3` number on its link in `index.html` (for example to `?v=4`) and the change shows at once.

## Where the data comes from

- Places: [OpenStreetMap](https://www.openstreetmap.org) via the Overpass API (overpass-api.de, then maps.vk.com, then overpass.private.coffee; each gets 20 seconds) (`diet:halal=only` is fully halal, `diet:halal=yes` has halal options, and places with "halal" in the name are shown only when asked). Results are cached in the browser for 24 hours.
- City search: [Photon](https://photon.komoot.io)
- Map: OpenStreetMap tiles with Leaflet
- Lists sync: Firebase Realtime Database at `ws/<sync.key>/places`

Halal status is what people have mapped. It can be out of date, so check with the restaurant when it matters. Each place links to OpenStreetMap so wrong tags can be fixed.

## Files

`index.html` page · `app.js` logic · `app.css` page styles · `tokens.css` and `base.css` design tokens · `config.js` settings
