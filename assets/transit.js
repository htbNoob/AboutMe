/* The fifteen planets under observer code KMAM, in front of their stars.
   k: planet radius / star radius, b: impact parameter, d: transit duration in hours, T: star temperature in K.
   Values: ExoClock (CC BY 4.0); TIC 46432937 b from Hartman et al. 2024; WD 1856+534 b from Vanderburg et al. 2020.
   seen: observations in the AAVSO Exoplanet Database, 2 January 2027. */
(function () {
  'use strict';
  var planets = [
    { n: 'CoRoT-2 b', k: .1667, b: .253, d: 2.28, T: 5696, P: 1.743, seen: ['2024-11-05', '2026-08-02', '2026-08-09'] },
    { n: 'Gaia-2 b', k: .1276, b: .724, d: 2.83, T: 5720, P: 3.692, seen: ['2026-12-31'] },
    { n: 'K2-29 b', k: .1419, b: .581, d: 2.22, T: 5358, P: 3.259, seen: ['2026-12-24'] },
    { n: 'NGTS-10 b', k: .1765, b: .849, d: 1.10, T: 4600, P: .767, seen: ['2025-02-04'] },
    { n: 'Qatar-1 b', k: .1463, b: .645, d: 1.66, T: 4861, P: 1.420, seen: ['2024-10-19'] },
    { n: 'Qatar-4 b', k: .138, b: .31, d: 2.14, T: 5215, P: 1.805, seen: ['2026-07-23'] },
    { n: 'Qatar-6 b', k: .151, b: .877, d: 1.59, T: 5052, P: 3.506, seen: ['2025-06-14', '2025-07-19'] },
    { n: 'TIC 46432937 b', k: .2304, b: .825, d: 1.195, T: 3673, P: 1.440, seen: ['2024-10-24'] },
    { n: 'TOI-3714 b', k: .204, b: .253, d: 1.64, T: 3660, P: 2.155, seen: ['2024-09-28'] },
    { n: 'TrES-3 b', k: .16309, b: .835, d: 1.36, T: 5650, P: 1.306, seen: ['2024-08-21', '2024-09-24', '2026-07-24'] },
    { n: 'WASP-12 b', k: .1178, b: .349, d: 3.0, T: 6300, P: 1.091, seen: ['2027-01-01'] },
    { n: 'WASP-35 b', k: .1241, b: .291, d: 3.16, T: 5990, P: 3.162, seen: ['2026-12-31'] },
    { n: 'WASP-43 b', k: .1594, b: .668, d: 1.23, T: 4400, P: .813, seen: ['2025-01-09', '2025-01-27', '2025-02-22'] },
    { n: 'WASP-163 b', k: .119, b: .449, d: 2.26, T: 5500, P: 1.610, seen: ['2026-08-01'] },
    { n: 'WD 1856+534 b', k: 7.28, b: 7.16, d: .133, T: 4710, P: 1.408, seen: ['2024-10-07'], x: 'The star is a white dwarf, so the planet is seven times wider than its star.' }
  ];
  var cv = document.getElementById('sky'), info = document.getElementById('planet'), box = document.getElementById('planets'), btn = document.getElementById('hold');
  if (!cv || !cv.getContext) return; var ctx = cv.getContext('2d'), cur, W, H, dpr, u = 0, months = 'January February March April May June July August September October November December'.split(' ');
  function limb(T) { return T < 4000 ? [.65, .15] : T < 5200 ? [.6, .15] : [.45, .25]; }
  function lost(z, k, l) { // light hidden by a dark disc at distance z, star radius 1, quadratic limb darkening
    if (z >= 1 + k) return 0; var s = 0, n = 220, tot = Math.PI * (1 - l[0] / 3 - l[1] / 6), i;
    for (i = 0; i < n; i++) { var r = (i + .5) / n, m = 1 - Math.sqrt(1 - r * r), I = 1 - l[0] * m - l[1] * m * m, f; if (r + z <= k) f = Math.PI; else if (r >= z + k || z >= r + k) f = 0; else f = Math.acos(Math.max(-1, Math.min(1, (r * r + z * z - k * k) / (2 * r * z)))); s += 2 * f * r * I / n; }
    return s / tot;
  }
  function choose(p) {
    cur = p; var l = limb(p.T); p.path = Math.sqrt(Math.pow(1 + p.k, 2) - p.b * p.b); p.f = []; p.deep = 0;
    for (var i = 0; i <= 240; i++) { var x = (i / 240 * 2 - 1) * 1.55, v = lost(Math.hypot(p.b, x * p.path), p.k, l); p.f.push(v); if (v > p.deep) p.deep = v; }
    [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', b.textContent === p.n); });
    var last = p.seen[p.seen.length - 1].split('-'), date = +last[2] + ' ' + months[last[1] - 1] + ' ' + last[0];
    info.innerHTML = '<h3>' + p.n + '</h3><p>The transit takes ' + (p.d < .5 ? Math.round(p.d * 60) + ' minutes' : p.d.toFixed(1) + ' hours') + ' and dims the star by ' + (p.deep > .1 ? Math.round(p.deep * 100) : (p.deep * 100).toFixed(1)) + ' %. One orbit lasts ' + (p.P < 1.0 ? Math.round(p.P * 24) + ' hours' : p.P.toFixed(1) + ' days') + '. ' + (p.x || '') + '</p><p>I observed it ' + ['once', 'twice', 'three times'][p.seen.length - 1] + (p.seen.length > 1 ? ', most recently' : '') + ' on ' + date + '.</p>';
    u = 0; draw();
  }
  function tint(T) { return T < 4000 ? [255, 176, 110] : T < 4750 ? [255, 200, 140] : T < 5300 ? [255, 218, 168] : [255, 234, 200]; }
  function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
  function draw() {
    var p = cur, top = H * .6, cx = W / 2, big = p.k > 1, r = big ? Math.min(W, top) * .052 : Math.min(top * .4, W * .2), cy = big ? top * .2 : top * .52, x = (u * 2 - 1) * 1.55, c = tint(p.T), l = limb(p.T), i;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, top); ctx.clip();
    var g = ctx.createRadialGradient(cx, cy, r * .9, cx, cy, r * (big ? 4 : 1.7)); g.addColorStop(0, 'rgba(' + c + ',.4)'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, top);
    g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); for (i = 0; i <= 10; i++) { var q = i / 10 * .998, m = 1 - Math.sqrt(1 - q * q), I = 1 - l[0] * m - l[1] * m * m; g.addColorStop(i / 10, 'rgb(' + c.map(function (v, j) { return Math.round(v * Math.pow(I, .8 + .35 * j)); }) + ')'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    // half way point of the planet's path lies b star radii below the centre
    var px = cx + x * p.path * r, py = cy + p.b * r; ctx.fillStyle = '#0c0930'; ctx.beginPath(); ctx.arc(px, py, p.k * r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(190,184,255,.5)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
    // brightness
    var L = 58, R = W - 20, T = top + 24, B = H - 40, max = p.deep * 1.18, X = function (v) { return L + v * (R - L); }, Y = function (f) { return T + 6 + f / max * (B - T - 8); };
    ctx.font = '500 14px Archivo,sans-serif'; ctx.fillStyle = '#d9d6f5'; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
    [0, p.deep].forEach(function (f) { ctx.beginPath(); ctx.moveTo(L, Y(f)); ctx.lineTo(R, Y(f)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText((100 - f * 100).toFixed(f && p.deep < .1 ? 1 : 0) + ' %', L - 8, Y(f) + 5); });
    ctx.textAlign = 'left'; ctx.fillText('brightness of the star', L, H - 14); ctx.textAlign = 'right'; var span = 3.1 * p.d / 2; ctx.fillText(span < 1 ? Math.round(span * 60) + ' minutes' : span.toFixed(1) + ' hours', R, H - 14);
    function line(to, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (var j = 0; j <= to * 240; j++) ctx[j ? 'lineTo' : 'moveTo'](X(j / 240), Y(p.f[j])); ctx.stroke(); }
    line(1, 'rgba(255,255,255,.22)', 1.5); line(u, '#fec832', 3); var j = Math.min(240, Math.round(u * 240)); ctx.fillStyle = '#fec832'; ctx.beginPath(); ctx.arc(X(u), Y(p.f[j]), 5, 0, 7); ctx.fill();
  }
  planets.forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; b.addEventListener('click', function () { choose(p); if (still && !on) { u = .5; draw(); } }); box.appendChild(b); });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, on = !still, seen = false, busy = false, last = 0;
  function frame(t) { if (!on || !seen || document.hidden) { busy = false; return; } u += Math.min(.05, (t - last) / 1000 || 0) / 7; last = t; if (u > 1.12) u = 0; var k = u; u = Math.min(1, u); draw(); u = k; requestAnimationFrame(frame); }
  function go() { if (!busy && on && seen) { busy = true; last = performance.now(); requestAnimationFrame(frame); } }
  size(); choose(planets[0]); if (still) { u = .5; draw(); } btn.textContent = on ? 'Pause' : 'Play';
  btn.addEventListener('click', function () { on = !on; btn.textContent = on ? 'Pause' : 'Play'; go(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(cv); else { seen = true; go(); }
  document.addEventListener('visibilitychange', go); window.addEventListener('resize', function () { var k = u; size(); u = Math.min(1, u); draw(); u = k; });
})();
