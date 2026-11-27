/* Platform layer. The launcher itself never makes network requests: on the TV it
 * only talks to local webOS services over the Luna bus (PalmServiceBridge).
 * In a desktop browser it runs as a preview using data/tv-data.js. */
var Platform = (function () {
  var onTV = typeof window.PalmServiceBridge !== 'undefined';

  function luna(uri, params) {
    return new Promise(function (resolve, reject) {
      var bridge = new PalmServiceBridge();
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; reject({ errorText: 'timeout: ' + uri }); } }, 8000);
      bridge.onservicecallback = function (msg) {
        if (done) return;
        done = true; clearTimeout(timer);
        var r; try { r = JSON.parse(msg); } catch (e) { r = { returnValue: false, errorText: 'bad reply' }; }
        if (r.returnValue === false) reject(r); else resolve(r);
      };
      bridge.call(uri, JSON.stringify(params || {}));
    });
  }

  // Root shell through Homebrew Channel, for calls a normal app may not make.
  function exec(command) {
    return luna('luna://org.webosbrew.hbchannel.service/exec', { command: command })
      .then(function (r) { return r.stdoutString || ''; });
  }

  function lunaOrExec(uri, params) {
    return luna(uri, params).catch(function () {
      var cmd = "luna-send -n 1 '" + uri + "' '" + JSON.stringify(params || {}).replace(/'/g, "'\\''") + "'";
      return exec(cmd).then(function (out) { return JSON.parse(out); });
    });
  }

  var tv = {
    name: 'tv',
    // Live app list, merged over the bundled snapshot so names/icons stay right
    // after you install or remove apps.
    listItems: function () {
      var base = TV_DATA.items.map(function (i) { return Object.assign({}, i); });
      return lunaOrExec('luna://com.webos.applicationManager/listApps', {}).then(function (r) {
        var seen = {};
        base.forEach(function (i) { seen[i.id] = i; });
        (r.apps || []).forEach(function (a) {
          if (a.id === 'com.webos.app.discovery' || a.id === 'com.webos.app.sportsteamsettings' || a.id === 'local.home.launcher') return;
          if (!a.visible || a.hidden) return;
          var icon = a.largeIcon || a.icon || '';
          if (icon && icon.charAt(0) !== '/' && a.folderPath) icon = a.folderPath + '/' + icon;
          var item = seen[a.id];
          if (!item) {
            item = { id: a.id, kind: 'app', title: a.title, bg: (a.iconColor || '').toLowerCase() };
            base.push(item); seen[a.id] = item;
          }
          if (icon) item.tvIcon = icon;
        });
        // Drop snapshot apps that are no longer installed (inputs and extras stay).
        var live = {};
        (r.apps || []).forEach(function (a) { live[a.id] = true; });
        return base.filter(function (i) { return i.kind === 'input' || live[i.id]; });
      }).catch(function () { return base; });
    },
    iconURL: function (item) { return item.tvIcon ? 'file://' + item.tvIcon : ''; },
    launch: function (item) {
      return luna('luna://com.webos.applicationManager/launch', { id: item.id });
    },
    // Home Assistant entity states, fetched by the TV itself so the access token
    // (root-only file /var/lib/webosbrew/ha-token) never reaches this page.
    haStates: function (url, ids) {
      if (!/^https?:\/\/[\w.\-]+(:\d+)?$/.test(url)) return Promise.reject(new Error('bad url'));
      ids = ids.filter(function (i) { return /^[a-z_]+\.[a-z0-9_]+$/.test(i); });
      var cmd = 'T=/var/lib/webosbrew/ha-token; [ -r $T ] || { echo NOTOKEN; exit 0; }; ' +
                'H="Authorization: Bearer $(tr -d \'\\n\\r \' < $T)"; for e in ' + ids.join(' ') +
                '; do curl -s -m 4 -H "$H" ' + url + '/api/states/$e; echo; done';
      return exec(cmd).then(parseHA);
    },
    // CPU / memory / network from the kernel, read locally (one small shell call).
    stats: function () {
      return exec('head -1 /proc/stat; grep -E "^(MemTotal|MemAvailable|CmaTotal):" /proc/meminfo; ' +
                   'echo eth $(cat /sys/class/net/eth0/operstate); echo wlan $(cat /sys/class/net/wlan0/operstate); ' +
                   'grep -E "^ *(eth0|wlan0):" /proc/net/dev')
        .then(parseStats);
    }
  };

  function parseHA(out) {
    if (/^NOTOKEN/.test(out)) throw new Error('no token');
    var m = {}, n = 0;
    out.split('\n').forEach(function (l) {
      if (l.charAt(0) !== '{') return;
      try { var e = JSON.parse(l); if (e.entity_id) { m[e.entity_id] = { state: e.state, unit: (e.attributes || {}).unit_of_measurement || '', attrs: e.attributes || {} }; n++; } } catch (x) {}
    });
    if (!n) throw new Error('no data');
    return m;
  }

  var prevCpu = null, prevNet = null;
  function parseStats(out) {
    var r = {}, lines = out.split('\n'), rx = 0, tx = 0, haveNet = false;
    lines.forEach(function (l) {
      var m = /^\s*(eth0|wlan0):\s*(.*)$/.exec(l);
      if (m) { var v = m[2].trim().split(/\s+/).map(Number); rx += v[0] || 0; tx += v[8] || 0; haveNet = true; return; }
      var f = l.trim().split(/\s+/);
      if (f[0] === 'cpu') {
        var n = f.slice(1).map(Number), idle = n[3] + (n[4] || 0), total = n.reduce(function (a, b) { return a + b; }, 0);
        if (prevCpu) { var dt = total - prevCpu.total; r.cpu = dt > 0 ? Math.round(100 * (1 - (idle - prevCpu.idle) / dt)) : 0; }
        prevCpu = { idle: idle, total: total };
      }
      if (f[0] === 'MemTotal:') r.memTotal = +f[1];
      if (f[0] === 'MemAvailable:') r.memAvail = +f[1];
      if (f[0] === 'CmaTotal:') r.cma = +f[1];
      if (f[0] === 'eth' && f[1] === 'up') r.net = 'Ethernet';
      if (f[0] === 'wlan' && f[1] === 'up' && !r.net) r.net = 'Wi-Fi';
    });
    // Memory in use out of what apps can have: the CMA pool (~1.2 GB on the CX, reserved
    // for the video decoder and graphics) always counts as used, so it's left out.
    if (r.memTotal) { var usable = r.memTotal - (r.cma || 0); r.mem = Math.round(100 * Math.max(0, 1 - r.memAvail / usable)); }
    if (!r.net) r.net = 'Offline';
    if (haveNet) {   // totals since boot, speeds from the change since the last poll
      var now = Date.now();
      r.rxTotal = rx; r.txTotal = tx;
      if (prevNet && now > prevNet.t) { var dt = (now - prevNet.t) / 1000; r.rxRate = Math.max(0, (rx - prevNet.rx) / dt); r.txRate = Math.max(0, (tx - prevNet.tx) / dt); }
      prevNet = { rx: rx, tx: tx, t: now };
    }
    return r;
  }

  var browser = {
    name: 'browser',
    listItems: function () {
      return Promise.resolve(TV_DATA.items.map(function (i) { return Object.assign({}, i); }));
    },
    iconURL: function (item) { return item.previewIcon || ''; },
    launch: function (item) { return Promise.resolve({ preview: true }); },
    // Simulated NAS: two healthy drives, half full, one security warning.
    haStates: function (url, ids) {
      var m = {}, p = ids.length ? ids[0].split('.')[1].replace(/_volume_1_.*$/, '') : 'nas';
      function set(id, state, unit, attrs) { if (ids.indexOf(id) >= 0) m[id] = { state: String(state), unit: unit || '', attrs: attrs || {} }; }
      set('binary_sensor.' + p + '_security_status', 'on', '',
        { malware: 'safe', network: 'safe', systemCheck: 'warning', update: 'safe', userInfo: 'safe' });
      set('sensor.' + p + '_volume_1_volume_used', 48.9, '%');
      set('sensor.' + p + '_volume_1_used_space', 1.874, 'TB');
      set('sensor.' + p + '_volume_1_status', 'normal');
      set('sensor.' + p + '_cpu_utilization_total', 12 + Math.round(Math.random() * 20), '%');
      set('sensor.' + p + '_memory_usage_real', 29, '%');
      [1, 2].forEach(function (d) {
        set('sensor.' + p + '_drive_' + d + '_temperature', 21 + d, '°C');
        set('sensor.' + p + '_drive_' + d + '_status', 'normal');
        set('binary_sensor.' + p + '_drive_' + d + '_exceeded_max_bad_sectors', 'off');
        set('binary_sensor.' + p + '_drive_' + d + '_below_min_remaining_life', 'off');
      });
      return Promise.resolve(m);
    },
    // Simulated in the preview (the TV reads the real values).
    stats: (function () {
      var cpu = 14, mem = 66, rx = 3.4e9, tx = 4.1e8, rr = 2.2e6, tr = 1.2e5;
      return function () {
        cpu = Math.max(4, Math.min(60, cpu + (Math.random() - 0.5) * 10));
        mem = Math.max(55, Math.min(80, mem + (Math.random() - 0.5) * 2));
        rr = Math.max(4e4, Math.min(9e6, rr * (0.6 + Math.random() * 0.8))); tr = Math.max(4e3, Math.min(6e5, tr * (0.6 + Math.random() * 0.8)));
        rx += rr * 3; tx += tr * 3;
        return Promise.resolve({ cpu: Math.round(cpu), mem: Math.round(mem), net: 'Ethernet', rxRate: rr, txRate: tr, rxTotal: rx, txTotal: tx });
      };
    })()
  };

  return onTV ? tv : browser;
})();
