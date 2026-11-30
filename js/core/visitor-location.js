/* ==========================================================================
   visitor-location.js — where is the person viewing the site?

   Three steps, each one refining the last:
     1. instant guess from the browser's time zone (no network, no prompt)
     2. city-level lookup from the visitor's IP (no prompt; sends the IP to the
        lookup service — set CONFIG.ipLookup = false to switch this off)
     3. precise GPS location, only when the visitor clicks "Use precise
        location" (the browser asks permission first)

   Anything can listen:   TDMLocation.onChange(function (loc) { ... })
   loc = { lat, lng, city, country, source: 'timezone' | 'ip' | 'precise' }
   ========================================================================== */
(function () {
  var CONFIG = {
    ipLookup: true,
    reverseGeocode: true,           // turn GPS coords into a city name
    timeoutMs: 3500
  };

  // TDM desks — used for "nearest desk" (edit to your real offices)
  var DESKS = [
    { city: 'New Delhi', lat: 28.61, lng: 77.21 },
    { city: 'Mumbai',    lat: 19.08, lng: 72.88 },
    { city: 'Bengaluru', lat: 12.97, lng: 77.59 },
    { city: 'Dubai',     lat: 25.20, lng: 55.27 },
    { city: 'Singapore', lat: 1.35,  lng: 103.82 },
    { city: 'London',    lat: 51.51, lng: -0.13 }
  ];

  // time-zone → place (country-level where a zone covers a whole country)
  var TZ = {
    'Asia/Kolkata': ['India', 'India', 21.5, 78.9], 'Asia/Calcutta': ['India', 'India', 21.5, 78.9],
    'Asia/Dubai': ['Dubai', 'UAE', 25.2, 55.27], 'Asia/Singapore': ['Singapore', 'Singapore', 1.35, 103.82],
    'Asia/Kathmandu': ['Kathmandu', 'Nepal', 27.7, 85.32], 'Asia/Dhaka': ['Dhaka', 'Bangladesh', 23.81, 90.41],
    'Asia/Colombo': ['Colombo', 'Sri Lanka', 6.93, 79.86], 'Asia/Karachi': ['Karachi', 'Pakistan', 24.86, 67.0],
    'Asia/Riyadh': ['Riyadh', 'Saudi Arabia', 24.71, 46.68], 'Asia/Qatar': ['Doha', 'Qatar', 25.29, 51.53],
    'Asia/Tokyo': ['Tokyo', 'Japan', 35.68, 139.69], 'Asia/Shanghai': ['Shanghai', 'China', 31.23, 121.47],
    'Asia/Hong_Kong': ['Hong Kong', 'Hong Kong', 22.32, 114.17], 'Asia/Bangkok': ['Bangkok', 'Thailand', 13.76, 100.5],
    'Asia/Jakarta': ['Jakarta', 'Indonesia', -6.2, 106.85], 'Asia/Kuala_Lumpur': ['Kuala Lumpur', 'Malaysia', 3.14, 101.69],
    'Asia/Seoul': ['Seoul', 'South Korea', 37.57, 126.98], 'Europe/London': ['London', 'UK', 51.51, -0.13],
    'Europe/Paris': ['Paris', 'France', 48.86, 2.35], 'Europe/Berlin': ['Berlin', 'Germany', 52.52, 13.4],
    'Europe/Madrid': ['Madrid', 'Spain', 40.42, -3.7], 'Europe/Rome': ['Rome', 'Italy', 41.9, 12.5],
    'Europe/Amsterdam': ['Amsterdam', 'Netherlands', 52.37, 4.9], 'Europe/Moscow': ['Moscow', 'Russia', 55.76, 37.62],
    'Africa/Johannesburg': ['Johannesburg', 'South Africa', -26.2, 28.05], 'Africa/Lagos': ['Lagos', 'Nigeria', 6.52, 3.38],
    'Africa/Cairo': ['Cairo', 'Egypt', 30.04, 31.24], 'Africa/Nairobi': ['Nairobi', 'Kenya', -1.29, 36.82],
    'America/New_York': ['New York', 'USA', 40.71, -74.0], 'America/Chicago': ['Chicago', 'USA', 41.88, -87.63],
    'America/Denver': ['Denver', 'USA', 39.74, -104.99], 'America/Los_Angeles': ['Los Angeles', 'USA', 34.05, -118.24],
    'America/Toronto': ['Toronto', 'Canada', 43.65, -79.38], 'America/Sao_Paulo': ['São Paulo', 'Brazil', -23.55, -46.63],
    'America/Mexico_City': ['Mexico City', 'Mexico', 19.43, -99.13], 'Australia/Sydney': ['Sydney', 'Australia', -33.87, 151.21],
    'Australia/Melbourne': ['Melbourne', 'Australia', -37.81, 144.96], 'Pacific/Auckland': ['Auckland', 'New Zealand', -36.85, 174.76]
  };

  var listeners = [], current = null;
  function emit(loc) {
    current = loc;
    try { sessionStorage.setItem('tdm-loc', JSON.stringify(loc)); } catch (e) {}
    listeners.forEach(function (fn) { try { fn(loc); } catch (e) { console.error(e); } });
    paintPanel(loc);
  }

  function fromTimezone() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var hit = TZ[tz];
    if (hit) return { city: hit[0], country: hit[1], lat: hit[2], lng: hit[3], source: 'timezone' };
    // unknown zone: name from the zone, longitude from the UTC offset
    var name = (tz.split('/').pop() || 'Your region').replace(/_/g, ' ');
    var lng = -new Date().getTimezoneOffset() / 60 * 15;
    return { city: name, country: '', lat: 20, lng: lng, source: 'timezone' };
  }

  function getJSON(url) {
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var t = ctl && setTimeout(function () { ctl.abort(); }, CONFIG.timeoutMs);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function fromIP() {
    return getJSON('https://ipapi.co/json/').then(function (d) {
      if (d.error || d.latitude == null) throw new Error('ipapi');
      return { city: d.city || d.region, country: d.country_name, lat: +d.latitude, lng: +d.longitude, source: 'ip' };
    }).catch(function () {
      return getJSON('https://get.geojs.io/v1/ip/geo.json').then(function (d) {
        if (d.latitude == null) throw new Error('geojs');
        return { city: d.city || d.region, country: d.country, lat: +d.latitude, lng: +d.longitude, source: 'ip' };
      });
    });
  }

  function requestPrecise() {
    if (!('geolocation' in navigator)) return Promise.reject(new Error('unsupported'));
    return new Promise(function (ok, no) {
      navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
    }).then(function (p) {
      var loc = { lat: p.coords.latitude, lng: p.coords.longitude, city: 'Your location',
                  country: (current && current.country) || '', source: 'precise' };
      if (!CONFIG.reverseGeocode) return loc;
      return getJSON('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + loc.lat +
                     '&longitude=' + loc.lng + '&localityLanguage=en').then(function (d) {
        loc.city = d.city || d.locality || d.principalSubdivision || loc.city;
        loc.country = d.countryName || loc.country;
        return loc;
      }).catch(function () { return loc; });
    }).then(function (loc) { emit(loc); return loc; });
  }

  /* ---------- helpers anyone can use ---------- */
  function distanceKm(a, b) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function nearestDesk(loc) {
    var best = null;
    DESKS.forEach(function (d) {
      var km = distanceKm(loc, d);
      if (!best || km < best.km) best = { city: d.city, km: km, lat: d.lat, lng: d.lng };
    });
    return best;
  }

  /* ---------- the panel on the home banner ---------- */
  var btn = document.getElementById('locPrecise');
  function paintPanel(loc) {
    var $ = function (id) { return document.getElementById(id); };
    if (!$('locCity')) return;
    $('locCity').textContent = loc.city;
    var note = { timezone: 'Approximate · from your time zone', ip: 'City-level · from your network',
                 precise: 'Precise · from your device' }[loc.source];
    $('locSub').textContent = (loc.country && loc.country !== loc.city ? loc.country + ' · ' : '') + note;
    var d = nearestDesk(loc);
    $('locDesk').textContent = d.city;
    $('locDist').textContent = d.km < 25 ? 'Same city' : Math.round(d.km).toLocaleString('en-IN') + ' km';
    if (btn) btn.hidden = loc.source === 'precise' || !('geolocation' in navigator);
  }
  if (btn) btn.addEventListener('click', function () {
    btn.disabled = true; btn.textContent = 'Asking your browser…';
    requestPrecise().catch(function () {
      btn.disabled = false; btn.textContent = 'Location not shared — try again';
    });
  });

  window.TDMLocation = {
    get current() { return current; },
    onChange: function (fn) { listeners.push(fn); if (current) fn(current); },
    requestPrecise: requestPrecise,
    nearestDesk: nearestDesk,
    distanceKm: distanceKm,
    desks: DESKS
  };

  /* ---------- start ---------- */
  var cached = null;
  try { cached = JSON.parse(sessionStorage.getItem('tdm-loc') || 'null'); } catch (e) {}
  if (cached && cached.source !== 'timezone') { emit(cached); return; }
  emit(fromTimezone());
  if (CONFIG.ipLookup && window.fetch) fromIP().then(emit).catch(function () { /* keep the time-zone guess */ });
})();