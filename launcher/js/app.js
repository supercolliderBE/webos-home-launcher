/* Home launcher UI — rainy mountain scene with floating dock icons.
 * Remote: arrows move, OK opens, hold OK = options, Back closes.
 * Written for Chromium 68 (webOS 5): no optional chaining, no `??`, no flex gap. */
(function () {
  var KEY = { OK: 13, BACK: 461, ESC: 27, BKSP: 8, RED: 403, MENU: 93 };
  var HOLD_MS = 550;
  var APPS_ID = '__apps', CUSTOMISE_ID = '__customise';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var stage = $('#stage'), track = $('#dock-track'), clip = $('#dock-clip');
  var overlay = $('#overlay'), ovBody = $('#ov-body'), ovScroll = $('.ov-scroll');
  var drawer = $('#drawer'), drawerInner = $('#drawer-inner');

  var items = [], byId = {};
  var focused = null, moving = null, drawerStack = [], dockX = 0, ovY = 0;

  // ---------------------------------------------------------------- helpers
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function initials(name) {
    var w = String(name).replace(/[^A-Za-z0-9 +]/g, ' ').split(/\s+/).filter(Boolean);
    if (!w.length) return '?';
    if (w.length === 1 && w[0].length <= 3) return w[0].toUpperCase();
    if (w.length === 1) return w[0].charAt(0).toUpperCase() + w[0].charAt(1).toLowerCase();
    return (w[0][0] + w[1][0]).toUpperCase();
  }
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.className = 'show';
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.className = ''; }, 2200);
  }
  function isOpen(e) { return e.classList.contains('open'); }

  // ------------------------------------------------------------ item display
  var PSEUDO = {};
  PSEUDO[APPS_ID] = { id: APPS_ID, kind: 'action', title: 'All apps' };
  PSEUDO[CUSTOMISE_ID] = { id: CUSTOMISE_ID, kind: 'action', title: 'Customise' };

  function display(item) {
    var o = Store.override(item.id), style = APP_STYLE[item.id] || {};
    var name = o.name || (item.kind === 'input' && item.deviceLabel ? item.deviceLabel : item.title);
    var hasImg = !!(item.kind !== 'action' && Platform.iconURL(item));
    var mode = o.icon;
    if (!mode) {
      if (item.id === APPS_ID) mode = 'glyph:grid';
      else if (item.id === CUSTOMISE_ID) mode = 'glyph:sliders';
      else if (Store.get().iconStyle === 'original' && hasImg) mode = 'app';
      else if (style.glyph) mode = 'glyph:' + style.glyph;
      else mode = hasImg && Store.get().iconStyle === 'original' ? 'app' : 'letters';
    }
    if (mode === 'app' && !hasImg) mode = style.glyph ? 'glyph:' + style.glyph : 'letters';
    return { name: name, mode: mode, tint: o.color || '', accent: o.color || style.accent || '#e2e8f0',
             letters: o.letters || initials(name) };
  }

  function glassHTML(item, opts) {
    var d = display(item); opts = opts || {};
    var inner;
    if (d.mode === 'app') inner = '<img class="app-img" src="' + esc(Platform.iconURL(item)) + '" alt="">';
    else if (d.mode.indexOf('glyph:') === 0) inner = '<div class="glyph">' + glyphSVG(d.mode.slice(6)) + '</div>';
    else inner = '<div class="letters">' + esc(d.letters) + '</div>';
    var star = opts.star && Store.isFav(item.id) ? '<span class="star">' + glyphSVG('star') + '</span>' : '';
    var style = '--accent:' + d.accent + ';' + (d.tint ? '--tint:' + d.tint + ';' : '');
    return '<div class="gt" style="' + esc(style) + '">' + inner + star + '</div>';
  }

  function tile(item, sec, opts) {
    var d = display(item);
    var t = el('div', 'tile focusable');
    t.dataset.id = item.id; t.dataset.sec = sec;
    t.style.setProperty('--accent', d.accent);
    if (Store.isHidden(item.id)) t.classList.add('is-hidden');
    if (item.kind === 'input' && !item.connected) t.classList.add('disconnected');
    if (moving === item.id && (sec === 'fav' || sec === 'finp')) t.classList.add('moving');
    t.innerHTML = glassHTML(item, opts) + '<div class="label">' + esc(d.name) + '</div><div class="pip"></div>';
    return t;
  }

  // ------------------------------------------------------------------ render
  function byName(a, b) { return display(a).name.toLowerCase() < display(b).name.toLowerCase() ? -1 : 1; }

  function group(label, list, sec, opts) {
    var g = el('div', 'group');
    g.appendChild(el('div', 'group-label', esc(label)));
    var row = el('div', 'group-items');
    list.forEach(function (it) { row.appendChild(tile(it, sec, opts)); });
    g.appendChild(row);
    return g;
  }

  function renderDock() {
    var cfg = Store.get();
    var favs = cfg.favourites.map(function (id) { return byId[id]; }).filter(Boolean);
    var favApps = favs.filter(function (i) { return i.kind !== 'input'; });
    var favInputs = favs.filter(function (i) { return i.kind === 'input'; });
    track.innerHTML = '';
    if (favApps.length) { track.appendChild(group('Favourites', favApps, 'fav')); track.appendChild(el('div', 'divider')); }
    if (favInputs.length) { track.appendChild(group('Inputs', favInputs, 'finp')); track.appendChild(el('div', 'divider')); }
    track.appendChild(group('\u00a0', [PSEUDO[APPS_ID], PSEUDO[CUSTOMISE_ID]], 'act'));
    sizeDock();
  }

  var dockW = 0;
  function sizeDock() {
    var dock = $('#dock'), w = Math.min(1776, track.offsetWidth + 80), left = Math.round((1920 - w) / 2);
    dock.classList.toggle('scrolls', track.offsetWidth + 80 > 1776);
    if (w === dockW) return;
    dockW = w;
    dock.style.width = w + 'px'; dock.style.left = left + 'px';
  }

  function renderOverlay() {
    var cfg = Store.get();
    var apps = items.filter(function (i) { return i.kind === 'app' && !Store.isHidden(i.id); }).sort(byName);
    var hidden = items.filter(function (i) { return Store.isHidden(i.id); }).sort(byName);
    ovBody.innerHTML = '';
    $('#ov-count').textContent = apps.length;
    function sec(title, list, key) {
      var s = el('div', 'ov-section'); s.appendChild(el('h2', '', esc(title)));
      var g = el('div', 'ov-grid'); list.forEach(function (it) { g.appendChild(tile(it, key, { star: true })); });
      s.appendChild(g); ovBody.appendChild(s);
    }
    sec('Apps', apps, 'all');
    var inputs = items.filter(function (i) { return i.kind === 'input' && !Store.isHidden(i.id); });
    if (inputs.length) sec('Inputs', inputs, 'inp');
    if (cfg.showHidden && hidden.length) sec('Hidden', hidden, 'hid');
  }

  function render() {
    var key = focusKey();
    renderDock();
    if (isOpen(overlay)) renderOverlay();
    if (focused && drawer.contains(focused)) return;   // keep focus in the drawer
    restoreFocus(key);
  }

  // ------------------------------------------------------------------- focus
  function focusKey() {
    if (!focused || !focused.dataset.id) return null;
    return focused.dataset.sec + ':' + focused.dataset.id;
  }
  function cssEsc(s) { return String(s).replace(/["\\]/g, '\\$&'); }
  function restoreFocus(key) {
    var root = isOpen(overlay) ? ovBody : track, target = null;
    if (key) {
      var i = key.indexOf(':'), sec = key.slice(0, i), id = key.slice(i + 1);
      target = root.querySelector('.tile[data-sec="' + sec + '"][data-id="' + cssEsc(id) + '"]') ||
               root.querySelector('.tile[data-id="' + cssEsc(id) + '"]');
    }
    setFocus(target || root.querySelector('.tile'), true);
  }

  function setFocus(e, instant) {
    if (!e) return;
    if (focused) focused.classList.remove('focused');
    focused = e; e.classList.add('focused');
    if (e.tagName === 'INPUT') { try { e.focus({ preventScroll: true }); } catch (x) { e.focus(); } }
    else if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
    resetScroll();
    if (drawer.contains(e)) return scrollDrawer(e);
    if (overlay.contains(e)) return scrollOverlay(e, instant);
    scrollDock(e, instant);
  }

  // Focusing a text field can make the browser scroll hidden overflow; keep the stage pinned.
  function resetScroll() {
    [stage, $('#viewport'), document.body, document.documentElement].forEach(function (n) { if (n.scrollLeft || n.scrollTop) { n.scrollLeft = 0; n.scrollTop = 0; } });
  }
  function offsetIn(e, root, prop) { var v = 0; while (e && e !== root) { v += e[prop]; e = e.offsetParent; } return v; }
  function scrollDock(e, instant) {
    var left = offsetIn(e, track, 'offsetLeft'), w = e.offsetWidth, vw = clip.clientWidth;
    var max = Math.max(0, track.offsetWidth - vw), x = dockX;
    if (left - 40 < x) x = left - 40;
    if (left + w + 40 > x + vw) x = left + w + 40 - vw;
    dockX = Math.max(0, Math.min(max, x));
    if (instant) track.style.transition = 'none';
    track.style.transform = 'translateX(' + (-dockX) + 'px)';
    if (instant) { track.offsetWidth; track.style.transition = ''; }
  }
  function scrollOverlay(e, instant) {
    var top = offsetIn(e, ovBody, 'offsetTop'), h = e.offsetHeight, vh = ovScroll.clientHeight;
    var max = Math.max(0, ovBody.offsetHeight - vh), y = ovY;
    if (top - 80 < y) y = top - 80;
    if (top + h + 60 > y + vh) y = top + h + 60 - vh;
    ovY = Math.max(0, Math.min(max, y));
    if (instant) ovBody.style.transition = 'none';
    ovBody.style.transform = 'translateY(' + (-ovY) + 'px)';
    if (instant) { ovBody.offsetHeight; ovBody.style.transition = ''; }
  }
  function scrollDrawer(e) {
    var box = e.closest('.scroll'); if (!box) return;
    var body = box.firstChild, top = offsetIn(e, body, 'offsetTop'), h = e.offsetHeight, vh = box.clientHeight, cur = body._y || 0;
    if (top - 60 < cur) cur = Math.max(0, top - 60);
    if (top + h + 30 > cur + vh) cur = top + h + 30 - vh;
    cur = Math.max(0, Math.min(Math.max(0, body.offsetHeight - vh), cur));
    body._y = cur; body.style.transform = 'translateY(' + (-cur) + 'px)';
  }

  function layerRoot() { return isOpen(drawer) ? drawer : isOpen(overlay) ? overlay : $('#dock'); }
  function focusables() { return Array.prototype.slice.call(layerRoot().querySelectorAll('.focusable')); }

  // Spatial navigation: nearest focusable in the pressed direction (layout coordinates,
  // so the dock's off-screen tiles are reachable).
  function rect(e) {
    var r = e.getBoundingClientRect();
    if (e.classList.contains('tile') && track.contains(e)) {   // undo the dock scroll and focus lift
      var s = stage.getBoundingClientRect().width / 1920, x = offsetIn(e, track, 'offsetLeft') * s;
      return { left: x, right: x + r.width, top: 0, bottom: 1, width: r.width, height: 1 };
    }
    return r;
  }
  function navigate(dir) {
    if (!focused) return setFocus(focusables()[0]);
    var a = rect(focused), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bestScore = Infinity;
    focusables().forEach(function (e) {
      if (e === focused) return;
      var b = rect(e), bx = b.left + b.width / 2, by = b.top + b.height / 2, main, cross, overlap;
      if (dir === 'left') { if (b.right > a.left + 1) return; main = ax - bx; cross = Math.abs(by - ay); overlap = b.bottom > a.top && b.top < a.bottom; }
      if (dir === 'right') { if (b.left < a.right - 1) return; main = bx - ax; cross = Math.abs(by - ay); overlap = b.bottom > a.top && b.top < a.bottom; }
      if (dir === 'up') { if (b.bottom > a.top + 1) return; main = ay - by; cross = Math.abs(bx - ax); overlap = b.right > a.left && b.left < a.right; }
      if (dir === 'down') { if (b.top < a.bottom - 1) return; main = by - ay; cross = Math.abs(bx - ax); overlap = b.right > a.left && b.left < a.right; }
      var score = main + cross * (overlap ? 0.3 : 3) + ((dir === 'up' || dir === 'down') && !overlap ? 400 : 0);
      if (score < bestScore) { bestScore = score; best = e; }
    });
    if (best) setFocus(best);
  }

  // ----------------------------------------------------------------- actions
  function activate(e) {
    if (!e) return;
    if (moving) return endMove();
    if (e._onSelect) return e._onSelect();
    var id = e.dataset.id;
    if (id === APPS_ID) return openOverlay();
    if (id === CUSTOMISE_ID) return openDrawer(settingsView);
    if (id) launch(byId[id]);
  }

  function launch(item) {
    if (!item) return;
    var name = display(item).name;
    Platform.launch(item).then(function (r) { if (r && r.preview) toast('Preview — would open ' + name); },
      function (err) { toast('Could not open ' + name + (err && err.errorText ? ': ' + err.errorText : '')); });
  }

  function options(e) {
    if (moving || !e || !e.dataset.id || PSEUDO[e.dataset.id]) return;
    var item = byId[e.dataset.id];
    openDrawer(function (box) { optionsView(box, item, e.dataset.sec); });
  }

  function openOverlay() {
    ovY = 0; ovBody.style.transform = ''; renderOverlay();
    overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false');
    restoreFocus(null);
  }
  function closeOverlay() {
    overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true');
    restoreFocus('act:' + APPS_ID);
  }

  function dockKey(id) { var it = byId[id]; return (it && it.kind === 'input' ? 'finp:' : 'fav:') + id; }
  function sameKindFavs(id) {
    var input = byId[id] && byId[id].kind === 'input';
    return Store.get().favourites.filter(function (f) { return byId[f] && (byId[f].kind === 'input') === input; });
  }
  function startMove(id) { closeDrawer(); if (isOpen(overlay)) closeOverlay(); moving = id; render(); restoreFocus(dockKey(id)); }
  function endMove() { var id = moving; moving = null; render(); restoreFocus(dockKey(id)); toast('Favourites saved'); }
  function moveBy(dir) {
    if (dir !== 'left' && dir !== 'right') return;
    var list = sameKindFavs(moving), i = list.indexOf(moving), j = i + (dir === 'left' ? -1 : 1);
    if (j < 0 || j >= list.length) return;
    Store.swapFav(moving, list[j]); render(); restoreFocus(dockKey(moving));
  }

  // ------------------------------------------------------------------ drawer
  function openDrawer(view) {
    drawerStack.push({ view: view, returnTo: focusKey() });
    showDrawerTop();
  }
  function showDrawerTop() {
    var top = drawerStack[drawerStack.length - 1];
    drawerInner.innerHTML = '';
    top.view(drawerInner);
    drawer.classList.add('open'); stage.classList.add('drawer-open');
    setFocus(drawerInner.querySelector('.focusable.selected') || drawerInner.querySelector('.focusable'));
  }
  function drawerBack() {
    var top = drawerStack.pop();
    if (drawerStack.length) return showDrawerTop();
    closeDrawer(top && top.returnTo);
  }
  function closeDrawer(returnTo) {
    if (!isOpen(drawer)) return;
    var key = returnTo || (drawerStack[0] && drawerStack[0].returnTo);
    drawerStack = [];
    drawer.classList.remove('open'); stage.classList.remove('drawer-open');
    focused = null; render(); restoreFocus(key);
  }

  function head(box, item, title, sub) {
    var h = el('div', 'drawer-head');
    if (item) { var m = el('div', 'mini tile'); m.innerHTML = glassHTML(item); h.appendChild(m); }
    var t = el('div'); t.innerHTML = '<h3>' + esc(title) + '</h3>' + (sub ? '<p>' + esc(sub) + '</p>' : '');
    h.appendChild(t); box.appendChild(h); return h;
  }
  function scrollArea(box) { var s = el('div', 'scroll'), b = el('div', 'scroll-body'); s.appendChild(b); box.appendChild(s); return b; }
  function menuItem(parent, label, glyph, onSelect, opts) {
    var b = el('button', 'menu-item focusable' + (opts && opts.danger ? ' danger' : ''));
    b.innerHTML = '<span class="mi-glyph">' + (glyph ? glyphSVG(glyph) : '') + '</span><span>' + esc(label) + '</span>' +
      (opts && opts.value !== undefined ? '<span class="mi-value">' + esc(opts.value) + '</span>' : '');
    b._onSelect = onSelect; parent.appendChild(b); return b;
  }

  function optionsView(box, item) {
    var sub = item.kind === 'input' ? item.port + (item.connected ? '' : ' · nothing connected') : (Store.isFav(item.id) ? 'In favourites' : 'App');
    head(box, item, display(item).name, sub);
    var b = scrollArea(box);
    menuItem(b, 'Open', 'play', function () { closeDrawer(); launch(item); });
    if (Store.isFav(item.id)) {
      menuItem(b, 'Remove from favourites', 'star', function () { Store.toggleFav(item.id); toast('Removed from favourites'); closeDrawer(); });
      if (sameKindFavs(item.id).length > 1) menuItem(b, 'Move', 'sliders', function () { startMove(item.id); });
    } else {
      menuItem(b, 'Add to favourites', 'star', function () { Store.toggleFav(item.id); toast(item.kind === 'input' ? 'Added to Inputs in the dock' : 'Added to favourites'); closeDrawer(); });
    }
    menuItem(b, 'Change icon & colour', 'photo', function () { openDrawer(function (x) { iconView(x, item); }); });
    menuItem(b, 'Rename', 'terminal', function () { openDrawer(function (x) { renameView(x, item); }); });
    if (Store.isHidden(item.id)) menuItem(b, 'Unhide', 'folder', function () { Store.toggleHidden(item.id); toast('Shown again'); closeDrawer(); });
    else menuItem(b, item.kind === 'input' ? 'Hide this input' : 'Hide from All apps', 'folder', function () { Store.toggleHidden(item.id); toast('Hidden · Customise → Show hidden to undo'); closeDrawer(); });
    if (Store.get().overrides[item.id]) menuItem(b, 'Reset icon & name', 'gear', function () { Store.clearOverride(item.id); toast('Reset to original'); closeDrawer(); }, { danger: true });
  }

  function iconView(box, item) {
    var h = head(box, item, 'Icon & colour', display(item).name);
    var b = scrollArea(box);
    function refresh() { h.querySelector('.mini').innerHTML = glassHTML(item); render(); }
    function pickGroup(title, entries, cls) {
      b.appendChild(el('div', 'picker-title', esc(title)));
      var g = el('div', 'picker ' + (cls || '')); b.appendChild(g);
      entries.forEach(function (en) {
        var p = el('button', 'pick focusable', en.html);
        if (en.style) p.setAttribute('style', en.style);
        if (en.selected()) p.classList.add('selected');
        p._onSelect = function () {
          en.apply();
          Array.prototype.forEach.call(g.children, function (c) { c.classList.remove('selected'); });
          p.classList.add('selected'); refresh();
        };
        g.appendChild(p);
      });
    }
    var cur = function () { return display(item); };
    var icons = [];
    if (Platform.iconURL(item)) icons.push({ html: '<img class="app-img" src="' + esc(Platform.iconURL(item)) + '">',
      selected: function () { return cur().mode === 'app'; }, apply: function () { Store.setOverride(item.id, { icon: 'app' }); } });
    icons.push({ html: '<span class="letters">' + esc(cur().letters) + '</span>',
      selected: function () { return cur().mode === 'letters'; }, apply: function () { Store.setOverride(item.id, { icon: 'letters' }); } });
    Object.keys(GLYPHS).forEach(function (k) {
      if (k === 'grid' || k === 'sliders' || GLYPHS[k].group === 'Weather') return;
      icons.push({ html: glyphSVG(k), selected: function () { return cur().mode === 'glyph:' + k; },
        apply: function () { Store.setOverride(item.id, { icon: 'glyph:' + k }); } });
    });
    pickGroup('Icon', icons);
    var tints = [{ html: '<span style="font-size:19px">Clear</span>',
      selected: function () { return !Store.override(item.id).color; }, apply: function () { Store.setOverride(item.id, { color: null }); } }];
    SWATCHES.forEach(function (c) {
      tints.push({ html: '', style: 'background:' + c, selected: function () { return Store.override(item.id).color === c; },
        apply: function () { Store.setOverride(item.id, { color: c }); } });
    });
    pickGroup('Glass tint & glow', tints, 'swatches');
  }

  function renameView(box, item) {
    head(box, item, 'Rename', 'Original: ' + (item.kind === 'input' ? item.port : item.title));
    var b = scrollArea(box);
    var f = el('input', 'text-field focusable'); f.type = 'text'; f.value = display(item).name; f.maxLength = 32;
    b.appendChild(f); b.appendChild(el('div', 'field-note', 'Shown under the tile.'));
    var l = el('input', 'text-field focusable'); l.type = 'text'; l.value = Store.override(item.id).letters || ''; l.maxLength = 3;
    l.placeholder = display(item).letters;
    b.appendChild(l); b.appendChild(el('div', 'field-note', 'Letters shown when the icon is set to letters (up to 3).'));
    function save() {
      var orig = item.kind === 'input' && item.deviceLabel ? item.deviceLabel : item.title, v = f.value.trim();
      Store.setOverride(item.id, { name: v && v !== orig ? v : null, letters: l.value.trim() || null });
      toast('Saved'); drawerBack();
    }
    f._onSelect = save; l._onSelect = save;
    menuItem(b, 'Save', 'star', save);
    menuItem(b, 'Use original name', 'home', function () { Store.setOverride(item.id, { name: null }); toast('Original name restored'); drawerBack(); });
  }

  function settingsView(box) {
    var cfg = Store.get();
    head(box, null, 'Customise', 'Saved on this TV only');
    var b = scrollArea(box);
    function toggle(label, glyph, get, set) {
      menuItem(b, label, glyph, function () { set(); Store.save(); applySettings(); render(); showDrawerTop(); }, { value: get() });
    }
    var wx = cfg.weather;
    menuItem(b, 'Weather location', 'home', function () { openDrawer(locationView); }, { value: wx.loc ? wx.loc.name : 'Not set' });
    toggle('Weather', 'wx-cloud', function () { return wx.on ? 'On' : 'Off'; }, function () { wx.on = !wx.on; });
    toggle('Temperature', 'wx-sun', function () { return wx.units === 'f' ? '°F' : '°C'; }, function () { wx.units = wx.units === 'f' ? 'c' : 'f'; });
    if (cfg.nas && cfg.nas.url) toggle('NAS storage', 'folder', function () { return cfg.nas.on ? 'On' : 'Off'; }, function () { cfg.nas.on = !cfg.nas.on; pollNas(); });
    if (cfg.services && cfg.services.monitors && cfg.services.monitors.length)
      toggle('Services', 'shield', function () { return cfg.services.on ? 'On' : 'Off'; }, function () { cfg.services.on = !cfg.services.on; pollSvc(); });
    toggle('Icon style', 'photo', function () { return cfg.iconStyle === 'original' ? 'App icons' : 'Minimal'; },
      function () { cfg.iconStyle = cfg.iconStyle === 'original' ? 'minimal' : 'original'; });
    toggle('Rain & mist', 'waves', function () { return cfg.motion ? 'On' : 'Off'; }, function () { cfg.motion = !cfg.motion; });
    toggle('Clock', 'gear', function () { return cfg.clock24 ? '24-hour' : '12-hour'; }, function () { cfg.clock24 = !cfg.clock24; });
    toggle('Show hidden apps', 'folder', function () { return cfg.showHidden ? 'On' : 'Off'; }, function () { cfg.showHidden = !cfg.showHidden; });
    menuItem(b, 'Export layout', 'usb', exportLayout);
    if (Platform.name === 'browser') menuItem(b, 'Import layout', 'folder', importLayout);
    menuItem(b, 'Reset layout to defaults', 'shield', function () {
      openDrawer(function (x) {
        head(x, null, 'Reset layout?', 'Favourites, hidden apps, icons and names go back to the defaults.');
        var bb = scrollArea(x);
        menuItem(bb, 'Cancel', 'home', drawerBack);
        menuItem(bb, 'Reset', 'shield', function () { Store.reset(); applySettings(); toast('Layout reset'); closeDrawer(); }, { danger: true });
      });
    }, { danger: true });
  }

  function locationView(box) {
    var wx = Store.get().weather;
    head(box, null, 'Weather location', wx.loc ? wx.loc.name + (wx.loc.region ? ', ' + wx.loc.region : '') : 'Type your town, then Search');
    var b = scrollArea(box);
    var f = el('input', 'text-field focusable'); f.type = 'text'; f.placeholder = 'Town or city'; f.maxLength = 60;
    b.appendChild(f);
    b.appendChild(el('div', 'field-note', 'Only the town’s rounded coordinates (~10 km) are sent to Open-Meteo.'));
    var results = el('div');
    function search() {
      var q = f.value.trim(); if (!q) return;
      results.innerHTML = '<div class="field-note">Searching…</div>';
      Weather.search(q).then(function (list) {
        results.innerHTML = '';
        if (!list.length) { results.innerHTML = '<div class="field-note">No places found.</div>'; return; }
        list.forEach(function (p) {
          menuItem(results, p.name, 'home', function () {
            wx.loc = p; Store.save(); toast('Weather: ' + p.name); updateWeather(true); closeDrawer();
          }, { value: p.region });
        });
        setFocus(results.querySelector('.focusable'));
      }, function () { results.innerHTML = '<div class="field-note">Could not reach the weather service.</div>'; });
    }
    f._onSelect = search;
    menuItem(b, 'Search', 'globe', search);
    b.appendChild(results);
  }

  // ------------------------------------------------------------------ weather
  var wxSec = $('#wx'), wxDiv = $('#wx-div');
  function renderWeather(res) {
    var wx = Store.get().weather;
    wxSec.hidden = wxDiv.hidden = !wx.on;
    if (wx.on) {
      wxSec.classList.remove('empty');
      var icon = wxSec.querySelector('.wx-icon'), temp = wxSec.querySelector('.wx-temp'),
          text = wxSec.querySelector('.wx-text'), sub = wxSec.querySelector('.wx-sub');
      if (!wx.loc) {
        wxSec.classList.add('empty');
        icon.innerHTML = glyphSVG('wx-partly'); temp.textContent = ''; text.textContent = 'Set your town'; sub.textContent = 'Customise → Weather';
      } else if (res && res.data) {
        var d = res.data;
        icon.innerHTML = glyphSVG(d.icon); temp.textContent = d.temp + '°'; text.textContent = d.text || wx.loc.name;
        sub.textContent = wx.loc.name + ' · H ' + d.hi + '° L ' + d.lo + '°';
      } else {
        icon.innerHTML = glyphSVG('wx-cloud'); temp.textContent = ''; text.textContent = wx.loc.name; sub.textContent = 'Weather unavailable';
      }
    }
    paintPill();
  }
  function updateWeather(force) {
    var wx = Store.get().weather;
    if (!wx.on || !wx.loc) return renderWeather(null);
    var c = Weather.cached(wx.loc);
    if (c && c.units === wx.units) renderWeather(c);
    if (document.hidden) return;   // fetched when the screen becomes visible (visibilitychange)
    clearTimeout(wxRetry);
    Weather.get(wx.loc, wx.units, force).then(renderWeather, function () {
      if (!c) renderWeather({});
      wxRetry = setTimeout(function () { updateWeather(false); }, 60000);   // network not up yet
    });
  }
  var wxRetry;

  function exportLayout() {
    var json = JSON.stringify(Store.get(), null, 2);
    if (Platform.name === 'browser') {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = 'home-layout.json'; document.body.appendChild(a); a.click(); a.remove();
      toast('Downloaded home-layout.json');
    } else { try { console.log('HOME-LAYOUT ' + json); } catch (e) {} toast('Layout written to the log'); }
  }
  function importLayout() {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function () {
      var r = new FileReader();
      r.onload = function () {
        try { var obj = JSON.parse(r.result); if (Store.replace(obj)) { applySettings(); toast('Layout imported'); closeDrawer(); return; } } catch (e) {}
        toast('That file is not a layout');
      };
      if (i.files[0]) r.readAsText(i.files[0]);
    };
    i.click();
  }

  // ------------------------------------------------------------------- input
  var holdTimer = null, held = false, okDown = false;
  document.addEventListener('keydown', function (ev) {
    var k = ev.keyCode, inField = document.activeElement && document.activeElement.tagName === 'INPUT';
    var dir = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[k];
    if (dir) {
      if (inField && (dir === 'left' || dir === 'right')) return;
      ev.preventDefault();
      if (moving) moveBy(dir); else navigate(dir);
      return;
    }
    if (k === KEY.OK) {
      ev.preventDefault();
      if (okDown) return;
      okDown = true; held = false;
      if (moving || isOpen(drawer) || inField) return;
      holdTimer = setTimeout(function () { holdTimer = null; held = true; options(focused); }, HOLD_MS);
      return;
    }
    if (k === KEY.BACK || k === KEY.ESC || (k === KEY.BKSP && !inField)) {
      ev.preventDefault();
      if (moving) endMove(); else if (isOpen(drawer)) drawerBack(); else if (isOpen(overlay)) closeOverlay();
      return;
    }
    if (k === KEY.RED || k === KEY.MENU) { ev.preventDefault(); if (!isOpen(drawer)) options(focused); }
  });
  document.addEventListener('keyup', function (ev) {
    if (ev.keyCode !== KEY.OK) return;
    ev.preventDefault();
    var wasDown = okDown; okDown = false;
    if (!wasDown) return;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
    if (!held) activate(focused);
    held = false;
  });

  // Magic Remote pointer / mouse
  stage.addEventListener('mouseover', function (ev) {
    var e = ev.target.closest('.focusable');
    if (!e || e === focused || !layerRoot().contains(e)) return;
    setFocus(e);
  });
  stage.addEventListener('click', function (ev) {
    var e = ev.target.closest('.focusable');
    if (e && layerRoot().contains(e) && e.tagName !== 'INPUT') { setFocus(e); activate(e); }
    else if (!e && isOpen(drawer) && !drawer.contains(ev.target)) closeDrawer();
  });
  stage.addEventListener('contextmenu', function (ev) {
    ev.preventDefault();
    var e = ev.target.closest('.tile.focusable');
    if (e && layerRoot().contains(e)) { setFocus(e); options(e); }
  });

  // ----------------------------------------------------- clock, stats, glass
  function tick() {
    var now = new Date(), h = now.getHours(), m = ('0' + now.getMinutes()).slice(-2);
    $('#time').textContent = Store.get().clock24 ? ('0' + h).slice(-2) + ':' + m : ((h % 12) || 12) + ':' + m;
    try { $('#date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) {}
  }

  function setRing(id, pct) {
    var s = $('#' + id);
    s.querySelector('.arc').style.strokeDashoffset = String(157.08 * (1 - Math.max(0, Math.min(100, pct)) / 100));
    s.querySelector('.stat-val').textContent = pct + '%';
  }
  var statsBusy = false, statsFails = 0;
  function bytes(n) {
    var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;
    while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
    return (n < 10 && i > 0 ? n.toFixed(1) : Math.round(n)) + ' ' + u[i];
  }
  function rate(n) { return bytes(n) + '/s'; }
  // Repaint a pill's glass only when its size changes.
  function paintPill() { paintPanel($('#stats')); }
  function paintPanel(g) {
    var w = g.offsetWidth;
    if (!w || w === g._glassW || !sceneReady) return;
    g._glassW = w; Scene.glass(g.querySelector('.glass-bg'), g.offsetLeft, g.offsetTop, w, g.offsetHeight, 'rgba(10,14,20,.5)');
  }

  // ------------------------------------------------------------- NAS (via Home Assistant)
  var nasBusy = false;
  function nasIds(p) {
    var ids = ['sensor.' + p + '_volume_1_volume_used', 'sensor.' + p + '_volume_1_used_space', 'sensor.' + p + '_volume_1_status',
               'sensor.' + p + '_cpu_utilization_total', 'sensor.' + p + '_memory_usage_real', 'binary_sensor.' + p + '_security_status'];
    for (var d = 1; d <= 4; d++) ids.push('sensor.' + p + '_drive_' + d + '_temperature', 'sensor.' + p + '_drive_' + d + '_status',
      'binary_sensor.' + p + '_drive_' + d + '_exceeded_max_bad_sectors', 'binary_sensor.' + p + '_drive_' + d + '_below_min_remaining_life');
    return ids;
  }
  function toBytes(v, unit) {
    var k = { B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12, KIB: 1024, MIB: 1048576, GIB: 1073741824, TIB: 1099511627776 }[String(unit).toUpperCase()];
    return k ? v * k : NaN;
  }
  function pollNas() {
    var n = Store.get().nas, pill = $('#nas');
    if (!n || !n.on || !n.url || !n.name) { pill.hidden = true; return; }
    if (document.hidden || nasBusy) return;
    nasBusy = true;
    var p = n.name.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    Platform.haStates(n.url, nasIds(p)).then(function (m) {
      nasBusy = false;
      function st(id) { return m[id] ? m[id].state : undefined; }
      var pct = parseFloat(st('sensor.' + p + '_volume_1_volume_used'));
      if (isNaN(pct)) throw new Error('no volume');
      var u = m['sensor.' + p + '_volume_1_used_space'], used = u ? toBytes(parseFloat(u.state), u.unit) : NaN;
      var health = 'ok', vs = st('sensor.' + p + '_volume_1_status'), temps = [];
      if (vs && vs !== 'normal') health = /crash|fail|degrad/.test(vs) ? 'bad' : 'warn';
      for (var d = 1; d <= 4; d++) {
        var t = st('sensor.' + p + '_drive_' + d + '_temperature'), ds = st('sensor.' + p + '_drive_' + d + '_status');
        if (t !== undefined && t !== 'unavailable') temps.push(Math.round(parseFloat(t)) + '°');
        if (ds && ds !== 'normal' && ds !== 'unavailable') health = /crash|fail/.test(ds) ? 'bad' : (health === 'bad' ? 'bad' : 'warn');
        if (st('binary_sensor.' + p + '_drive_' + d + '_exceeded_max_bad_sectors') === 'on' ||
            st('binary_sensor.' + p + '_drive_' + d + '_below_min_remaining_life') === 'on') health = health === 'bad' ? 'bad' : 'warn';
      }
      setRing('nas-vol', Math.round(pct));
      // CPU / memory: shown only when the NAS integration provides them.
      [['nas-cpu', '_cpu_utilization_total'], ['nas-mem', '_memory_usage_real']].forEach(function (r) {
        var v = parseFloat(st('sensor.' + p + r[1])), el = $('#' + r[0]);
        el.hidden = isNaN(v);
        if (!isNaN(v)) setRing(r[0], Math.round(v));
      });
      showSecurity(m['binary_sensor.' + p + '_security_status']);
      pill.querySelector('.nas-name').textContent = n.name;
      $('#nas-space .stat-val').textContent = isNaN(used) ? '–' : bytes(used) + ' / ' + bytes(used / (pct / 100));
      $('#nas-drives .stat-val').textContent = temps.length ? temps.join(' · ') : '–';
      $('#nas-drives .stat-lbl').textContent = health === 'ok' ? 'Drives' : health === 'warn' ? 'Drives · check' : 'Drives · fault';
      $('#nas-drives .health').className = 'health' + (health === 'ok' ? '' : ' ' + health);
      pill.hidden = false;
      paintPanel(pill);
    }).catch(function () { nasBusy = false; pill.hidden = true; });
  }
  // Synology Security Advisor, as reported by the DSM integration: the sensor is 'on'
  // when any category isn't 'safe'; the categories are in its attributes.
  var SEC_NAMES = { systemCheck: 'System check', malware: 'Malware', network: 'Network', update: 'Updates', userInfo: 'Accounts' };
  function showSecurity(e) {
    var el = $('#nas-sec'), on = !!e && (e.state === 'on' || e.state === 'off');
    el.hidden = $('#nas .nas-sec-div').hidden = !on;
    if (!on) return;
    var flagged = [], level = 'ok';
    Object.keys(SEC_NAMES).forEach(function (k) {
      var v = e.attrs[k];
      if (!v || v === 'safe') return;
      flagged.push(SEC_NAMES[k]);
      level = /danger|risk/i.test(v) || level === 'bad' ? 'bad' : 'warn';
    });
    if (e.state === 'on' && !flagged.length) { flagged.push('Check DSM'); level = 'warn'; }
    el.querySelector('.stat-val').textContent = flagged.length ? flagged.join(' · ') : 'Safe';
    el.querySelector('.health').className = 'health' + (level === 'ok' ? '' : ' ' + level);
  }

  // ------------------------------------------------------------- services (Uptime Kuma via Home Assistant)
  // Each monitor: { name, id } where id is the Uptime Kuma monitor's entity name in Home
  // Assistant (sensor.<id>_status), or a list of them shown as one (worst status wins).
  var svcBusy = false, SVC_RANK = { up: 0, maintenance: 1, pending: 2, down: 3 };
  function pollSvc() {
    var c = Store.get().services, n = Store.get().nas, pill = $('#svc');
    var url = (c && c.url) || (n && n.url);
    if (!c || !c.on || !url || !c.monitors || !c.monitors.length) { pill.hidden = true; return; }
    if (document.hidden || svcBusy) return;
    svcBusy = true;
    var mons = c.monitors.map(function (x) { return { name: x.name, ids: [].concat(x.id) }; }), ids = [];
    mons.forEach(function (x) { x.ids.forEach(function (i) { ids.push('sensor.' + i + '_status'); }); });
    Platform.haStates(url, ids).then(function (m) {
      svcBusy = false;
      var down = 0, known = 0, row = pill.querySelector('.svc-row'), html = '';
      mons.forEach(function (x) {
        var worst = null;
        x.ids.forEach(function (i) {
          var s = m['sensor.' + i + '_status'], st = s && SVC_RANK[s.state] !== undefined ? s.state : (s ? 'down' : null);
          if (st && (worst === null || SVC_RANK[st] > SVC_RANK[worst])) worst = st;
        });
        if (!worst) return;   // not in Home Assistant: leave it out
        known++; if (worst === 'down') down++;
        html += '<span class="svc ' + worst + '"><i></i>' + esc(x.name) + '</span>';
      });
      if (!known) throw new Error('no monitors');
      row.innerHTML = '<span class="svc-sum' + (down ? ' bad' : '') + '">' + (down ? down + ' down' : 'All up') + '</span><div class="pill-div"></div>' + html;
      pill.hidden = false;
      paintPanel(pill);
    }).catch(function () { svcBusy = false; pill.hidden = true; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }

  function pollStats() {
    if (document.hidden || statsBusy) return;
    statsBusy = true;
    Platform.stats().then(function (s) {
      statsBusy = false; statsFails = 0;
      $('#stats').hidden = false;
      if (s.cpu !== undefined) setRing('stat-cpu', s.cpu);
      if (s.mem !== undefined) setRing('stat-mem', s.mem);
      if (s.rxRate !== undefined) { $('#stat-net .net-down').textContent = rate(s.rxRate); $('#stat-net .net-up').textContent = rate(s.txRate); }
      if (s.rxTotal !== undefined) $('#stat-net .net-total').textContent = s.net === 'Offline' ? 'Offline' : 'Total ↓ ' + bytes(s.rxTotal) + '  ↑ ' + bytes(s.txTotal);
      paintPill();
    }, function () {
      // One slow call (e.g. at start-up, when several share the shell) shouldn't take the
      // pill away; hide it only after repeated failures, and bring it back on the next success.
      statsBusy = false;
      if (++statsFails >= 3) $('#stats').hidden = true;
    });
  }

  function paintGlass() {
    Array.prototype.forEach.call(document.querySelectorAll('.glass'), function (g) {
      var c = g.querySelector('.glass-bg'); if (!c || !g.offsetWidth) return;
      var tint = g.id === 'overlay' ? 'rgba(8,12,18,.62)' : g.id === 'drawer' ? 'rgba(8,11,16,.72)' : 'rgba(10,14,20,.5)';
      var x = g.offsetLeft, y = g.offsetTop;
      if (g.id === 'drawer') x = 1920 - g.offsetWidth;          // painted at its open position
      Scene.glass(c, x, y, g.offsetWidth, g.offsetHeight, tint);
      if (g.id === 'stats' || g.id === 'nas' || g.id === 'svc') g._glassW = g.offsetWidth;
    });
  }

  function applySettings() {
    var cfg = Store.get();
    Scene.setMotion(cfg.motion);
    stage.classList.toggle('still', !cfg.motion);
    tick(); updateWeather(false);
  }

  function fit() {
    var vp = $('#viewport'), w = vp.clientWidth, h = vp.clientHeight, s = Math.min(w / 1920, h / 1080);
    stage.style.transform = 'translate(' + Math.round((w - 1920 * s) / 2) + 'px,' + Math.round((h - 1080 * s) / 2) + 'px) scale(' + s + ')';
  }

  // -------------------------------------------------------------------- boot
  if (Platform.name === 'browser') { document.body.classList.add('preview'); $('#preview-help').hidden = false; }
  window.addEventListener('resize', fit); fit();
  var sceneReady = false;
  Scene.paint($('#scene')).then(function () { sceneReady = true; paintGlass(); });
  Scene.initRain($('#rain'));
  applySettings();
  setInterval(tick, 15000);

  function load() {
    return Platform.listItems().then(function (list) {
      items = list; byId = {};
      items.forEach(function (i) { byId[i.id] = i; });
      render(); paintGlass();
    });
  }
  load();
  pollStats(); setInterval(pollStats, 3000);
  pollNas(); setInterval(pollNas, 60000);
  pollSvc(); setInterval(pollSvc, 30000);
  setInterval(function () { updateWeather(false); }, 5 * 60 * 1000);   // uses the 30-minute cache
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { updateWeather(false); pollStats(); pollNas(); pollSvc(); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { paintGlass(); if (focused) scrollDock(focused, true); });

  // Home pressed again while the launcher is open: close panels and refresh the list.
  document.addEventListener('webOSRelaunch', function () {
    moving = null; closeDrawer(); if (isOpen(overlay)) closeOverlay(); load(); updateWeather(false);
  });
})();
