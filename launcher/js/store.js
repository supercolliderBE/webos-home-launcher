/* Your layout and customisations, saved on the device (localStorage).
 * Nothing here leaves the TV. Export/import moves it between preview and TV. */
var Store = (function () {
  var KEY = 'home-launcher.config.v3';

  function defaults() {
    var d = JSON.parse(JSON.stringify(TV_DATA.defaults || {}));
    return {
      version: 1,
      favourites: d.favourites || [],
      hidden: d.hidden || [],
      overrides: d.overrides || {},     // id → { name, icon: 'app'|'letters'|'glyph:<key>', color, letters }
      clock24: d.clock24 !== false,
      showHidden: false,
      iconStyle: 'minimal',             // 'minimal' line icons | 'original' app icons
      motion: true,                     // rain/snow + drifting mist
      wxScene: true,                    // the scene follows the weather (needs Weather on)
      // NAS storage from Home Assistant: its address and the NAS's entity name
      // (e.g. 'mynas' for sensor.mynas_volume_1_volume_used). Token: on the TV only.
      nas: { on: !!(d.nas && d.nas.url), url: (d.nas && d.nas.url) || '', name: (d.nas && d.nas.name) || '' },
      weather: { on: true, units: 'c', loc: d.weatherLoc || null }   // loc: { name, region, lat, lon } rounded to 0.1°; null = ask
    };
  }

  var cfg;
  try { cfg = JSON.parse(localStorage.getItem(KEY)); } catch (e) { cfg = null; }
  if (!cfg || cfg.version !== 1) cfg = defaults();
  var d0 = defaults();
  Object.keys(d0).forEach(function (k) { if (cfg[k] === undefined) cfg[k] = d0[k]; });
  if (!cfg.weather.loc && d0.weather.loc) cfg.weather.loc = d0.weather.loc;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }

  return {
    get: function () { return cfg; },
    save: save,
    reset: function () { cfg = defaults(); save(); },
    replace: function (obj) { if (obj && obj.version === 1) { cfg = obj; save(); return true; } return false; },
    isFav: function (id) { return cfg.favourites.indexOf(id) >= 0; },
    isHidden: function (id) { return cfg.hidden.indexOf(id) >= 0; },
    toggleFav: function (id) {
      var i = cfg.favourites.indexOf(id);
      if (i >= 0) cfg.favourites.splice(i, 1); else cfg.favourites.push(id);
      save();
    },
    toggleHidden: function (id) {
      var i = cfg.hidden.indexOf(id);
      if (i >= 0) cfg.hidden.splice(i, 1); else cfg.hidden.push(id);
      save();
    },
    moveFav: function (id, delta) {
      var i = cfg.favourites.indexOf(id), j = i + delta;
      if (i < 0 || j < 0 || j >= cfg.favourites.length) return false;
      cfg.favourites.splice(i, 1);
      cfg.favourites.splice(j, 0, id);
      save();
      return true;
    },
    swapFav: function (a, b) {
      var f = cfg.favourites, i = f.indexOf(a), j = f.indexOf(b);
      if (i < 0 || j < 0) return false;
      f[i] = b; f[j] = a; save(); return true;
    },
    override: function (id) { return cfg.overrides[id] || {}; },
    setOverride: function (id, patch) {
      var o = cfg.overrides[id] || {};
      Object.keys(patch).forEach(function (k) {
        if (patch[k] === null || patch[k] === undefined || patch[k] === '') delete o[k]; else o[k] = patch[k];
      });
      if (Object.keys(o).length) cfg.overrides[id] = o; else delete cfg.overrides[id];
      save();
    },
    clearOverride: function (id) { delete cfg.overrides[id]; save(); }
  };
})();
