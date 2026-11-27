/* Weather from Open-Meteo (open-source, no account or API key, no cookies).
 * The only request the launcher makes to the internet:
 *   - one forecast call every 30 minutes, and only while the home screen is visible
 *   - with your chosen town's coordinates rounded to 0.1° (~10 km); no device location lookup
 * The last forecast is cached on the TV so the widget shows something when offline. */
var Weather = (function () {
  var API = 'https://api.open-meteo.com/v1/forecast';
  var GEO = 'https://geocoding-api.open-meteo.com/v1/search';
  var CACHE = 'home-launcher.weather.v1';
  var MAX_AGE = 30 * 60 * 1000;

  // WMO weather codes → icon + words
  function describe(code, day) {
    if (code === 0) return { icon: day ? 'wx-sun' : 'wx-moon', text: day ? 'Clear' : 'Clear night' };
    if (code === 1 || code === 2) return { icon: day ? 'wx-partly' : 'wx-partly-night', text: code === 1 ? 'Mostly clear' : 'Partly cloudy' };
    if (code === 3) return { icon: 'wx-cloud', text: 'Overcast' };
    if (code === 45 || code === 48) return { icon: 'wx-fog', text: 'Fog' };
    if (code >= 51 && code <= 57) return { icon: 'wx-drizzle', text: code >= 56 ? 'Freezing drizzle' : 'Drizzle' };
    if (code === 61 || code === 80) return { icon: 'wx-rain', text: code === 80 ? 'Light showers' : 'Light rain' };
    if (code === 63 || code === 81) return { icon: 'wx-rain', text: code === 81 ? 'Showers' : 'Rain' };
    if (code === 65 || code === 82) return { icon: 'wx-heavy', text: code === 82 ? 'Heavy showers' : 'Heavy rain' };
    if (code === 66 || code === 67) return { icon: 'wx-rain', text: 'Freezing rain' };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { icon: 'wx-snow', text: code === 77 ? 'Snow grains' : code >= 85 ? 'Snow showers' : code === 75 ? 'Heavy snow' : 'Snow' };
    if (code >= 95) return { icon: 'wx-storm', text: 'Thunderstorm' };
    return { icon: 'wx-cloud', text: '' };
  }

  // WMO weather code → the home screen's scene and what falls in front of it.
  //   scene: which rendered picture; night: dim it (clear nights have their own);
  //   fall: none | drizzle | light | rain | heavy | snow | heavysnow; storm: lightning.
  function scene(code, day) {
    var w = { scene: 'overcast', night: !day, fall: 'none', storm: false };
    if (code === 0 || code === 1) w.scene = day ? 'clear' : 'night';
    else if (code === 2) w.scene = day ? 'partly' : 'night';
    else if (code === 45 || code === 48) w.scene = 'fog';
    else if (code >= 51 && code <= 57) w.fall = 'drizzle';
    else if (code === 61 || code === 80) w.fall = 'light';
    else if (code === 63 || code === 66 || code === 81) w.fall = 'rain';
    else if (code === 65 || code === 67 || code === 82) w.fall = 'heavy';
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) { w.scene = 'snow'; w.fall = code === 75 || code === 86 ? 'heavysnow' : 'snow'; }
    else if (code >= 95) { w.fall = 'heavy'; w.storm = true; }
    return w;
  }

  function round1(v) { return Math.round(v * 10) / 10; }

  function getJSON(url) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open('GET', url); x.timeout = 10000;
      x.onload = function () { if (x.status === 200) { try { resolve(JSON.parse(x.responseText)); } catch (e) { reject(e); } } else reject(new Error('HTTP ' + x.status)); };
      x.onerror = x.ontimeout = function () { reject(new Error('offline')); };
      x.send();
    });
  }

  function cached() { try { return JSON.parse(localStorage.getItem(CACHE)); } catch (e) { return null; } }

  // Shape the forecast into what the widget shows.
  function shape(d, units) {
    var c = d.current, now = describe(c.weather_code, c.is_day === 1);
    var hours = [], hr = d.hourly, start = 0, nowMs = Date.now();
    for (var i = 0; i < hr.time.length; i++) if (new Date(hr.time[i]).getTime() > nowMs) { start = i; break; }
    for (var k = 0; k < 4; k++) {
      var j = start + k * 3; if (j >= hr.time.length) break;
      var hh = new Date(hr.time[j]).getHours(), day = hh >= 7 && hh < 19;
      hours.push({ hour: ('0' + hh).slice(-2), temp: Math.round(hr.temperature_2m[j]), icon: describe(hr.weather_code[j], day).icon,
                   rain: hr.precipitation_probability ? hr.precipitation_probability[j] : null });
    }
    return { code: c.weather_code, day: c.is_day === 1, temp: Math.round(c.temperature_2m), feels: Math.round(c.apparent_temperature), icon: now.icon, text: now.text,
             hi: Math.round(d.daily.temperature_2m_max[0]), lo: Math.round(d.daily.temperature_2m_min[0]), hours: hours, units: units };
  }

  return {
    describe: describe,
    scene: scene,
    cached: function (loc) { var c = cached(); return c && loc && c.key === loc.lat + ',' + loc.lon ? c : null; },
    // Returns { data, fresh } — cached data when the network is unavailable.
    get: function (loc, units, force) {
      var key = loc.lat + ',' + loc.lon, c = cached();
      if (c && c.key === key && c.units === units && !force && Date.now() - c.at < MAX_AGE && c.data.code !== undefined) return Promise.resolve(c);
      var url = API + '?latitude=' + round1(loc.lat) + '&longitude=' + round1(loc.lon) +
        '&current=temperature_2m,apparent_temperature,weather_code,is_day' +
        '&hourly=temperature_2m,weather_code,precipitation_probability&daily=temperature_2m_max,temperature_2m_min' +
        '&timezone=auto&forecast_days=2' + (units === 'f' ? '&temperature_unit=fahrenheit' : '');
      return getJSON(url).then(function (d) {
        var out = { key: key, at: Date.now(), units: units, data: shape(d, units) };
        try { localStorage.setItem(CACHE, JSON.stringify(out)); } catch (e) {}
        return out;
      }, function (err) { if (c && c.key === key) return c; throw err; });
    },
    search: function (name) {
      return getJSON(GEO + '?count=6&language=en&format=json&name=' + encodeURIComponent(name)).then(function (d) {
        return (d.results || []).map(function (r) {
          return { name: r.name, region: [r.admin1, r.country].filter(Boolean).join(', '), lat: round1(r.latitude), lon: round1(r.longitude) };
        });
      });
    }
  };
})();
