/* Opening animation: two silver nuclei collide, seen in their centre-of-mass system.
   The nuclei are random (Woods-Saxon), the impact parameter is random, and a nucleon takes
   part if it comes close enough to one of the other side (Glauber picture, 40 mb).
   Speeds follow Ag+Ag at 1.58 A GeV. Kaons are shown far more often than in nature. */
(function () {
  'use strict';
  var cv = document.getElementById('collision'); if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), out = document.getElementById('event'), bPlay = document.getElementById('play'), bNew = document.getElementById('again');
  var A = 108, R = 5.33, a = .54, D2 = 40 / 10 / Math.PI, BETA = .677, GAMMA = 1.36, W, H, dpr, S, cx, cy;
  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  function sprite(r, g, b) {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), q = x.createRadialGradient(24, 21, 2, 32, 32, 30);
    q.addColorStop(0, 'rgb(' + [r + (255 - r) * .75, g + (255 - g) * .75, b + (255 - b) * .75].map(Math.round) + ')'); q.addColorStop(.45, 'rgb(' + [r, g, b] + ')'); q.addColorStop(1, 'rgb(' + [r * .42, g * .42, b * .5].map(Math.round) + ')');
    x.fillStyle = q; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); return c;
  }
  var pics = { one: sprite(38, 110, 232), two: sprite(40, 176, 176), hot: sprite(236, 238, 250), pion: sprite(120, 214, 255), kaon: sprite(254, 200, 50) };
  var trail = { hot: '236,238,250', pion: '120,214,255', kaon: '254,200,50' };
  function nucleus() {
    var n = []; while (n.length < A) {
      var r = 9 * Math.cbrt(Math.random()); if (Math.random() > 1 / (1 + Math.exp((r - R) / a))) continue;
      var c = 2 * Math.random() - 1, f = 2 * Math.PI * Math.random(), s = Math.sqrt(1 - c * c), p = [r * s * Math.cos(f), r * s * Math.sin(f), r * c];
      if (n.some(function (q) { return Math.pow(q[0] - p[0], 2) + Math.pow(q[1] - p[1], 2) + Math.pow(q[2] - p[2], 2) < .8; }) && Math.random() < .97) continue; n.push(p);
    } return n;
  }
  var parts, clock, info, GAP = 24, END = 74; // lengths in fm, time in fm/c
  function thermal(m, T, flow) { // velocity of a particle from a hot, expanding source
    var p = [gauss(), gauss(), gauss()], k = Math.sqrt(m * T), E; p = p.map(function (v) { return v * k; }); E = Math.sqrt(m * m + p[0] * p[0] + p[1] * p[1] + p[2] * p[2]);
    var v = p.map(function (x) { return x / E; }), l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map(function (x) { return x * (1 + flow * (1 - l) / l); });
  }
  function fresh(bFix) {
    var b = bFix === undefined ? 9.5 * Math.sqrt(Math.random()) : bFix, n1 = nucleus(), n2 = nucleus(), hit1 = [], hit2 = [], np = 0; parts = [];
    n1.forEach(function (p, i) { n2.forEach(function (q, j) { var x = p[0] - b / 2 - q[0] - b / 2, y = p[1] - q[1]; if (x * x + y * y < D2) hit1[i] = hit2[j] = 1; }); });
    function put(n, hit, side) { n.forEach(function (p, i) {
      var x = p[0] - side * b / 2, z0 = p[2] / GAMMA - side * GAP, o = { k: side > 0 ? 'one' : 'two', x: x, y: p[1], z: z0, v: [0, 0, side * BETA], t: 1e9, r: .82 };
      if (hit[i]) { np++; o.t = GAP / BETA + (Math.random() - .3) * 2.4; o.z1 = z0 + side * BETA * o.t; var u = thermal(.938, .1, .18); u[2] += side * .12; o.u = u; o.k2 = 'hot'; }
      parts.push(o); }); }
    put(n1, hit1, 1); put(n2, hit2, -1);
    var hot = parts.filter(function (o) { return o.u; }), k, src, pi = Math.round(np * .13 + gauss() * Math.sqrt(np * .1));
    function born(kind, m, T, r) { src = hot[Math.floor(Math.random() * hot.length)]; if (!src) return; parts.push({ k: null, k2: kind, x: src.x * .8, y: src.y * .8, z1: src.z1 * .6, z: 0, v: [0, 0, 0], t: GAP / BETA + 1.5 + Math.random() * 3, u: thermal(m, T, .15), r: r }); }
    for (k = 0; k < pi; k++) born('pion', .14, .085, .5);
    var kaon = np > 40 ? 2 : 0; for (k = 0; k < kaon; k++) born('kaon', .494, .11, .74);
    clock = 0; info = 'Impact parameter ' + b.toFixed(1) + ' fm, ' + np + ' of ' + 2 * A + ' nucleons take part'; if (out) out.textContent = info;
  }
  var yaw = -.5, pitch = .24;
  function place(x, y, z) { var c = Math.cos(yaw), s = Math.sin(yaw), X = z * c + x * s, Z = -z * s + x * c, C = Math.cos(pitch), Q = Math.sin(pitch), Y = y * C - Z * Q; Z = y * Q + Z * C; var f = 70 / (70 + Z); return [cx + X * S * f, cy - Y * S * f, Z, f]; }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    if (W < 740) { cx = W * .5; cy = H * .575; S = W / 38; } else { cx = W * .69; cy = H * .4; S = Math.min(W / 62, H / 34); }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); var T0 = GAP / BETA, list = [], fade = Math.min(1, clock / 5) * Math.min(1, Math.max(0, (END - clock) / 12));
    // beam line
    var p = place(0, 0, -70), q = place(0, 0, 70); ctx.strokeStyle = 'rgba(143,137,207,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    if (clock > T0 - 1) { var g = clock - T0 + 1, l = Math.max(0, 1 - g / 14), rad = S * (5 + g * 1.1); if (l > 0) { var z = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad); z.addColorStop(0, 'rgba(254,214,120,' + .55 * l + ')'); z.addColorStop(1, 'rgba(254,200,50,0)'); ctx.fillStyle = z; ctx.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad); } }
    parts.forEach(function (o) {
      var x, y, z, k = o.k, late = clock - o.t;
      if (late < 0) { if (!k) return; x = o.x; y = o.y; z = o.z + o.v[2] * clock; } else { k = o.k2; x = o.x + o.u[0] * late; y = o.y + o.u[1] * late; z = o.z1 + o.u[2] * late; }
      var c = place(x, y, z); c.push(k, o.r);
      if (late > 0) { var back = Math.min(late, k === 'hot' ? 5 : 11), e = place(x - o.u[0] * back, y - o.u[1] * back, z - o.u[2] * back); c.push(e); }
      list.push(c);
    });
    list.sort(function (m, n) { return n[2] - m[2]; });
    list.forEach(function (c) {
      var r = c[5] * S * c[3], k = c[4]; ctx.globalAlpha = fade * (k === 'hot' ? .9 : 1);
      if (c[6]) { var h = ctx.createLinearGradient(c[6][0], c[6][1], c[0], c[1]); h.addColorStop(0, 'rgba(' + trail[k] + ',0)'); h.addColorStop(1, 'rgba(' + trail[k] + ',' + (k === 'hot' ? .35 : .8) + ')'); ctx.strokeStyle = h; ctx.lineWidth = Math.max(1, r * (k === 'kaon' ? 1 : .7)); ctx.beginPath(); ctx.moveTo(c[6][0], c[6][1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); }
      ctx.drawImage(pics[k], c[0] - r, c[1] - r, 2 * r, 2 * r);
    });
    ctx.globalAlpha = 1;
    // names of the particles, once they are apart
    if (clock > T0 + 16 && clock < END - 6) { ctx.font = '600 18px "STIX Two Text",serif'; ctx.fillStyle = '#fec832'; list.forEach(function (c) { if (c[4] === 'kaon') ctx.fillText('K', c[0] + c[5] * S * c[3] + 5, c[1] - 6); }); }
  }
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, on = !still, seen = true, last = 0, busy = false;
  function label() { bPlay.textContent = on ? 'Pause' : 'Play'; }
  function frame(t) {
    if (!on || !seen || document.hidden) { busy = false; return; }
    var dt = Math.min(.05, (t - last) / 1000 || .016); last = t; var T0 = GAP / BETA, slow = clock > T0 - 5 && clock < T0 + 6 ? 7 : 17; clock += dt * slow;
    yaw = -.5 + .16 * Math.sin(t / 9000); if (clock > END) fresh(); draw(); requestAnimationFrame(frame);
  }
  function go() { if (!busy && on && seen) { busy = true; last = performance.now(); requestAnimationFrame(frame); } }
  size(); fresh(3.2); if (still) { clock = GAP / BETA + 13; } draw(); label(); go();
  bPlay.addEventListener('click', function () { on = !on; label(); go(); });
  bNew.addEventListener('click', function () { fresh(); if (!on) { clock = GAP / BETA + 13; draw(); } });
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  window.addEventListener('resize', function () { size(); draw(); });
})();
