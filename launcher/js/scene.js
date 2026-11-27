/* Alpine storm scene, drawn locally (no network). Composition after the reference:
 * a jagged granite massif centre-stage, storm clouds breaking into light behind the
 * summit, mist in the valley, a dark teal lake mirroring it all, dark flanking ridges.
 * - paint(): shows data/wallpaper.jpg (rendered from this code by tools/render-wallpaper.mjs,
 *   or any landscape photo you put there); falls back to rendering live (slow on the TV)
 * - glass(): fills a panel's <canvas> with the blurred scene behind it (frosted glass
 *   without backdrop-filter, which Chromium 68 lacks)
 * - light rain streaks, paused whenever the launcher is not visible */
var Scene = (function () {
  var W = 1920, H = 1080, SHORE = 650;
  var base = document.createElement('canvas'); base.width = W; base.height = H;
  var soft = document.createElement('canvas'); soft.width = W; soft.height = H;

  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function ridge(r, n, rough) {
    var p = new Array(n + 1), step = n, amp = 1;
    p[0] = r() * 2 - 1; p[n] = r() * 2 - 1;
    while (step > 1) {
      var half = step / 2;
      for (var i = half; i < n; i += step) p[i] = (p[i - half] + p[i + half]) / 2 + (r() * 2 - 1) * amp;
      amp *= rough; step = half;
    }
    return p;
  }
  function blob(c, x, y, rx, ry, color, blur, rot) {
    c.save(); c.filter = 'blur(' + blur + 'px)'; c.fillStyle = color;
    c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); c.fill(); c.restore();
  }

  // ---- noise -----------------------------------------------------------------
  function makeNoise(seed) {
    var r = rng(seed), perm = [], p = new Uint8Array(512), i, j, t;
    for (i = 0; i < 256; i++) perm[i] = i;
    for (i = 255; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    for (i = 0; i < 512; i++) p[i] = perm[i & 255];
    function g(h, x, y) { switch (h & 7) { case 0: return x + y; case 1: return -x + y; case 2: return x - y; case 3: return -x - y;
      case 4: return x; case 5: return -x; case 6: return y; default: return -y; } }
    return function (x, y) {
      var X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; X &= 255; Y &= 255;
      var u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10);
      var a = p[X] + Y, b = p[X + 1] + Y;
      var l1 = g(p[a], x, y) + u * (g(p[b], x - 1, y) - g(p[a], x, y));
      var l2 = g(p[a + 1], x, y - 1) + u * (g(p[b + 1], x - 1, y - 1) - g(p[a + 1], x, y - 1));
      return (l1 + v * (l2 - l1)) * 0.7;
    };
  }
  function fbm(n, x, y, oct) { var s = 0, a = 0.5, f = 1; for (var i = 0; i < oct; i++) { s += a * n(x * f, y * f); f *= 2.03; a *= 0.5; } return s; }
  function ridged(n, x, y, oct) {
    var s = 0, a = 0.55, f = 1, w = 1;
    for (var i = 0; i < oct; i++) { var v = 1 - Math.abs(n(x * f, y * f)); v *= v; v *= w; w = Math.min(1, v * 1.8); s += v * a; f *= 2.1; a *= 0.5; }
    return s;
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sstep(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }

  var BREAK_X = 800, BREAK_Y = 190;
  function breakLight(x, y) { var dx = (x - BREAK_X) / 330, dy = (y - BREAK_Y) / 170; return Math.exp(-(dx * dx + dy * dy)); }

  // ---- 3D terrain ------------------------------------------------------------
  // World: x lateral, z distance from the camera, h height. Water at h = 0.
  var CX = W / 2, CY = 640, F = 900, CAM_H = 55;
  var nT = makeNoise(4), nS = makeNoise(8), nM = makeNoise(15);
  function bump(x, z, px, pz, rx, rz) { var dx = (x - px) / rx, dz = (z - pz) / rz; return Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz)); }
  function height(x, z) {
    var r = ridged(nT, x / 760, z / 760, 7);
    var m1 = bump(x, z, -1310, 4300, 1650, 1150);                       // broad massif
    var h = 1900 * Math.pow(m1, 1.35) * (0.42 + 0.78 * r) + m1 * r * 420;
    h = Math.max(h, 2450 * Math.pow(bump(x, z, -1290, 4350, 620, 520), 2.0) * (0.6 + 0.5 * r));    // summit needle
    h = Math.max(h, 2000 * Math.pow(bump(x, z, -1720, 4200, 520, 460), 2.0) * (0.6 + 0.5 * r));   // west needle
    h = Math.max(h, 2050 * Math.pow(bump(x, z, -870, 4500, 560, 480), 2.0) * (0.6 + 0.5 * r));    // east needle
    h = Math.max(h, 1650 * Math.pow(bump(x, z, -490, 4300, 520, 460), 1.8) * (0.6 + 0.5 * r));
    var mr = bump(x, z, 1650, 2300, 1050, 950);                       // right flank, close and steep
    h = Math.max(h, 1150 * Math.pow(mr, 1.15) * (0.55 + 0.55 * r));
    var ml = bump(x, z, -1650, 2500, 1200, 800);                      // left flank, lower
    h = Math.max(h, 720 * Math.pow(ml, 1.1) * (0.6 + 0.5 * r));
    if (z > 6500) h = Math.max(h, (z - 6500) / 2500 * 700 * (0.5 + 0.5 * ridged(nS, x / 1800, z / 1800, 3)));
    var rk = Math.max(bump(x, z, -300, 250, 170, 120) * 95, bump(x, z, 360, 290, 200, 140) * 70);   // foreground rocks
    if (rk > 0) h = Math.max(h, rk * (0.7 + 0.5 * ridged(nS, x / 60, z / 60, 4)));
    return h - 22;
  }
  var LIGHT = (function () { var l = [0.42, 0.58, 0.70], k = Math.hypot(l[0], l[1], l[2]); return [l[0] / k, l[1] / k, l[2] / k]; })();

  function shade(x, z, h) {
    var e = 1.5 + z * 0.0025;
    var hx = height(x + e, z) - height(x - e, z), hz = height(x, z + e) - height(x, z - e);
    var nx = -hx, ny = 2 * e, nz = -hz, k = Math.hypot(nx, ny, nz); nx /= k; ny /= k; nz /= k;
    var dif = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
    var wrap = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2] + 0.35) / 1.35);
    var facing = Math.max(0, -nz);                       // faces turned toward us sit in shadow
    var v = 0.08 + 0.55 * dif + 0.22 * wrap * (1 - facing * 0.6) + 0.1 * ny;
    var tone = (0.9 + 0.25 * fbm(nM, x / 90, z / 90, 3)) * (z < 3300 ? 0.7 : 1) * mix(0.32, 1, sstep(500, 1600, z));
    var cr = 92 * tone * v, cg = 98 * tone * v, cb = 106 * tone * v;
    var snowLine = 760 + 380 * fbm(nM, x / 420, z / 420, 3) + (z > 6000 ? 600 : 0);
    var snow = sstep(0.52, 0.72, ny + 0.12 * fbm(nM, x / 30, z / 30, 3)) * sstep(snowLine, snowLine + 260, h);
    var rr = ridged(nT, x / 760, z / 760, 5);                // gullies: snow streaks down the steep faces
    snow = Math.max(snow, sstep(0.22, 0.42, ny) * sstep(snowLine - 250, snowLine + 150, h) * sstep(0.6, 0.34, rr + 0.18 * fbm(nM, x / 18, z / 40, 3)) * 0.9);
    if (snow > 0) { var sv = 0.32 + 0.75 * dif + 0.2 * wrap; cr = mix(cr, 226 * sv, snow); cg = mix(cg, 232 * sv, snow); cb = mix(cb, 238 * sv, snow); }
    // rim light where the ridge meets the bright sky behind
    var rim = sstep(0.2, 0.65, nz) * sstep(700, 1800, h) * 0.75 + sstep(0.55, 0.9, dif) * sstep(1200, 2200, h) * 0.25;
    cr += 120 * rim; cg += 128 * rim; cb += 136 * rim;
    // distance haze and valley mist
    var fog = 1 - Math.exp(-z / 7200);
    var mist = Math.exp(-Math.max(0, h) / 210) * sstep(1200, 3800, z) * clamp(0.45 + fbm(nM, x / 600, z / 300, 4) * 1.6) * 0.85;
    var a = clamp(fog * 0.75 + mist);
    return [mix(cr, 86, a), mix(cg, 96, a), mix(cb, 108, a)];
  }

  function sky(buf, y0, y1) {
    for (var y = y0; y < y1; y++) {
      var t = clamp(y / CY);
      for (var x = 0; x < W; x++) {
        var L0 = breakLight(x, y);
        var d = fbm(nS, x / 520, y / 170, 6) + fbm(nS, x / 160, y / 60 + 20, 4) * 0.35;
        var cloud = sstep(-0.18, 0.32, d + (0.25 - t * 0.35)) * (1 - 0.55 * L0), thin = 1 - cloud;
        var sr = mix(10, 62, t) + 210 * L0 * thin, sg = mix(13, 70, t) + 214 * L0 * thin, sb = mix(18, 80, t) + 216 * L0 * thin;
        var lit = clamp(L0 * 1.6 + 0.12) * (0.4 + 0.6 * sstep(0.2, 0.8, thin + 0.3));
        var i = (y * W + x) * 3;
        buf[i] = mix(sr, mix(12, 176, lit), cloud); buf[i + 1] = mix(sg, mix(15, 186, lit), cloud); buf[i + 2] = mix(sb, mix(20, 198, lit), cloud);
      }
    }
  }

  // Voxel-space render: march each column front to back, fill what rises above the y-buffer.
  // camH < 0 renders the view from below the water: the lake's reflection.
  function terrain(buf, camH, waterMask, waterZ) {
    for (var sx = 0; sx < W; sx++) {
      var dir = (sx - CX) / F, ybuf = H;
      for (var z = 30; z < 11000; z += 0.5 + z * 0.0026) {
        var x = dir * z, h = height(x, z), water = h <= 0;
        if (water) { if (camH < 0) continue; h = 0; }
        var y = Math.floor(CY - (h - camH) * F / z);
        if (y >= ybuf) continue;
        var c = water ? null : shade(x, z, h);
        for (var yy = Math.max(0, y); yy < ybuf; yy++) {
          var i = (yy * W + sx) * 3;
          if (water) { waterMask[yy * W + sx] = 1; waterZ[yy * W + sx] = z; }
          else { buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; }
        }
        ybuf = Math.max(0, y);
        if (ybuf <= 0) break;
      }
    }
  }

  function procedural() {
    var buf = new Float32Array(W * H * 3), refl = new Float32Array(W * H * 3);
    var waterMask = new Uint8Array(W * H), waterZ = new Float32Array(W * H), x, y, i;
    sky(buf, 0, H); sky(refl, 0, H);
    terrain(buf, CAM_H, waterMask, waterZ);
    terrain(refl, -CAM_H, new Uint8Array(W * H), new Float32Array(W * H));

    // lake: mirrored view with ripples, darkening toward us, deep teal
    for (y = CY; y < H; y++) for (x = 0; x < W; x++) {
      var m = y * W + x; if (!waterMask[m]) continue;
      var near = clamp(1 - waterZ[m] / 2500);
      var wob = fbm(nS, x / 260, y / 5, 3) * (1.5 + near * 16);
      var ry = Math.max(0, Math.min(CY, Math.round(2 * CY - y + wob))), rx = Math.max(0, Math.min(W - 1, Math.round(x + wob * 1.2)));
      var j = (ry * W + rx) * 3, k = 0.82 - near * 0.45;
      var glint = Math.max(0, nT(x / 80, y / 2)) * 22 * (1 - near) * (0.3 + breakLight(x, 2 * CY - y) * 1.5);
      i = m * 3;
      buf[i] = refl[j] * k * 0.8 + 5 + glint; buf[i + 1] = refl[j + 1] * k * 0.95 + 18 + glint; buf[i + 2] = refl[j + 2] * k + 22 + glint;
    }

    // low cloud drifting across the massif's waist
    for (y = 330; y < 600; y++) for (x = 0; x < W; x++) {
      var band = sstep(330, 450, y) * (1 - sstep(520, 600, y));
      var w = sstep(0.05, 0.45, fbm(nM, x / 380, y / 70 + 40, 5)) * band * 0.55;
      if (w <= 0) continue;
      i = (y * W + x) * 3; buf[i] = mix(buf[i], 150, w); buf[i + 1] = mix(buf[i + 1], 160, w); buf[i + 2] = mix(buf[i + 2], 172, w);
    }

    // grade: vignette and fine grain
    var img = base.getContext('2d').createImageData(W, H), px = img.data, gr = rng(3);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var vx = (x - W / 2) / (W * 0.62), vy = (y - H * 0.45) / (H * 0.75), vig = 1 - 0.55 * sstep(0.35, 1.15, Math.sqrt(vx * vx + vy * vy));
      var g = (gr() - 0.5) * 5, o = (y * W + x) * 4;
      i = (y * W + x) * 3;
      px[o] = (buf[i] * 0.97 + g) * vig; px[o + 1] = (buf[i + 1] + g) * vig; px[o + 2] = (buf[i + 2] * 1.04 + g) * vig; px[o + 3] = 255;
    }
    base.getContext('2d').putImageData(img, 0, 0);
  }

  function finish(canvas) {
    var s = soft.getContext('2d');
    s.clearRect(0, 0, W, H);
    s.filter = 'blur(26px)'; s.drawImage(base, -40, -40, W + 80, H + 80); s.filter = 'none';
    canvas.getContext('2d').drawImage(base, 0, 0);
  }

  // Use data/wallpaper.jpg when present (cover-fit), otherwise draw the scene.
  function paint(canvas) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var c = base.getContext('2d'), s = Math.max(W / img.width, H / img.height);
        c.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
        var v = c.createLinearGradient(0, 600, 0, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
        c.fillStyle = v; c.fillRect(0, 0, W, H);
        finish(canvas); resolve('wallpaper');
      };
      img.onerror = function () { procedural(); finish(canvas); resolve('scene'); };
      if (/[?&]scene=generate/.test(location.search)) return img.onerror();
      img.src = 'data/wallpaper.jpg';
    });
  }

  // s: the panel's CSS scale (1 = none); it covers w*s × h*s of the scene, anchored top-right.
  function glass(canvas, x, y, w, h, tint, s) {
    s = s || 1;
    canvas.width = Math.max(1, Math.round(w)); canvas.height = Math.max(1, Math.round(h));
    var c = canvas.getContext('2d');
    c.drawImage(soft, x + w * (1 - s), y, w * s, h * s, 0, 0, w, h);
    c.fillStyle = tint || 'rgba(10,14,20,.55)'; c.fillRect(0, 0, w, h);
  }

  // ---- light rain -------------------------------------------------------------
  var rc, drops = [], running = false, enabled = true, last = 0;
  function initRain(canvas) {
    rc = canvas.getContext('2d');
    var r = rng(99);
    for (var i = 0; i < 160; i++) {
      var near = r() < 0.2;
      drops.push({ x: r() * W, y: r() * H, len: near ? 24 + r() * 16 : 10 + r() * 10,
                   v: near ? 1400 + r() * 400 : 800 + r() * 300, a: near ? 0.12 + r() * 0.08 : 0.05 + r() * 0.06, w: near ? 1.5 : 1 });
    }
  }
  function frame(t) {
    if (!running) return;
    requestAnimationFrame(frame);
    if (t - last < 33) return;
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    rc.clearRect(0, 0, W, H);
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      d.y += d.v * dt; d.x -= d.v * dt * 0.1;
      if (d.y > H) { d.y = -d.len - Math.random() * 200; d.x = Math.random() * (W + 200); }
      rc.strokeStyle = 'rgba(210,222,232,' + d.a + ')'; rc.lineWidth = d.w;
      rc.beginPath(); rc.moveTo(d.x, d.y); rc.lineTo(d.x + d.len * 0.1, d.y - d.len); rc.stroke();
    }
  }
  function setRunning(on) {
    on = on && enabled && !!rc;
    if (on === running) return;
    running = on;
    if (running) { last = performance.now(); requestAnimationFrame(frame); } else if (rc) rc.clearRect(0, 0, W, H);
  }
  document.addEventListener('visibilitychange', function () { setRunning(!document.hidden); });

  return { paint: paint, glass: glass, initRain: initRain,
           setMotion: function (on) { enabled = on; setRunning(on && !document.hidden); } };
})();
