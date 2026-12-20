/* Hala Talu settings. This is the only file you need to edit. */
window.HALA_CONFIG = {
  // Name shown in the top bar and the browser tab.
  siteName: "Hala Talu",

  // Her name, used in the greeting. Leave "" for no name.
  herName: "",

  // Greeting on the home screen. {name} is replaced with herName.
  greeting: "Where are we eating, {name}?",
  greetingNoName: "Where are we eating today?",

  // One line under the greeting.
  tagline: "Halal places to eat, anywhere you travel.",

  // Which places show first:
  //   "strict"  fully halal only (the place serves only halal food)
  //   "options" also places with halal options, and "Local, likely halal" places in Malaysia
  //   "all"     also places that only say "halal" in their name (not confirmed on the map)
  // "options" is the default because in Dubai, Malaysia and Vietnam almost no place is tagged fully halal.
  defaultHalalLevel: "options",

  // Search radius in km when you pick a city or use your location.
  defaultRadiusKm: 3,

  // Trip cities (saved into the site) are listed in trip-cities.json.
  // These extra cities on the home screen are searched live. Add or remove any: name, country, lat, lon.
  cities: [
    { name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708 },
    { name: "Istanbul", country: "Türkiye", lat: 41.0082, lon: 28.9784 },
    { name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276 },
    { name: "Kuala Lumpur", country: "Malaysia", lat: 3.1390, lon: 101.6869 },
    { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
    { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
    { name: "Singapore", country: "Singapore", lat: 1.2834, lon: 103.8607 },
    { name: "Bangkok", country: "Thailand", lat: 13.7563, lon: 100.5018 },
    { name: "New York", country: "United States", lat: 40.7128, lon: -74.0060 },
    { name: "Seoul", country: "South Korea", lat: 37.5665, lon: 126.9780 },
    { name: "Chennai", country: "India", lat: 13.0827, lon: 80.2707 },
    { name: "Bali", country: "Indonesia", lat: -8.6500, lon: 115.2167 }
  ],

  // Google ratings, reviews, price for two, review summaries and photos.
  // Paste a browser API key locked to https://darthvader2210.github.io/* (see README). Leave "" to turn this off.
  google: {
    key: ""
  },

  // Sync saved places, visited places, ratings and notes between her devices.
  // Uses the same Firebase project as Leak Hunt. Set enabled: false to keep everything on one device.
  sync: {
    enabled: true,
    // Her private list lives at ws/<key>. Anyone who knows this key could read it, so keep it unguessable.
    key: "hala-talu-q7m2x9vk4t",
    firebase: {
      apiKey: "AIzaSyAToAxY9fYQO4ISRAtHFHtweqygtWI7DfY",
      authDomain: "leak-hunt-283fa.firebaseapp.com",
      databaseURL: "https://leak-hunt-283fa-default-rtdb.firebaseio.com",
      projectId: "leak-hunt-283fa",
      storageBucket: "leak-hunt-283fa.firebasestorage.app",
      messagingSenderId: "112717693398",
      appId: "1:112717693398:web:3884457ea0f4ab65b0a477"
    }
  }
};
