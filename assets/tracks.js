/* Plot in the research section: velocity against momentum, the way HADES tells particles apart.
   A simple model: thermal spectra in Ag+Ag at 1.58 A GeV, boosted to the laboratory,
   polar angles 18 to 85 degrees, 2 % momentum and 1.3 % time-of-flight resolution. */
(function () {
  'use strict';
  var cv = document.getElementById('tracks'), read = document.getElementById('reading');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  // mass in GeV, slope of the spectrum in GeV, charge, share of tracks
  var kinds = [
    { n: 'p', m: .93827, T: .140, q: 1, w: .47 },
    { n: 'd', m: 1.87561, T: .165, q: 1, w: .15 },
    { n: 't', m: 2.80892, T: .185, q: 1, w: .06 },
    { n: 'pi', m: .13957, T: .085, q: 1, w: .13 },
    { n: 'pi', m: .13957, T: .085, q: -1, w: .165 },
    { n: 'K', m: .49368, T: .100, q: 1, w: .0185 },
    { n: 'K', m: .49368, T: .090, q: -1, w: .0065 }
  ];
  var names = [['a pion', .13957], ['a kaon', .49368], ['a proton', .93827], ['a deuteron', 1.87561], ['a triton', 2.80892]];
  var seed = 158, spare = null;
  function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function gauss() { if (spare !== null) { var s = spare; spare = null; return s; } var r = Math.sqrt(-2 * Math.log(1 - rnd())), a = 2 * Math.PI * rnd(); spare = r * Math.sin(a); return r * Math.cos(a); }
  var bcm = .677, gcm = 1 / Math.sqrt(1 - bcm * bcm);
  kinds.forEach(function (k) { // highest value of p^2 exp(-E/T), for the rejection method
    k.top = 0; k.max = 0;
    for (var p = 0; p < 4; p += .01) { var f = p * p * Math.exp(-(Math.sqrt(p * p + k.m * k.m) - k.m) / k.T); if (f > k.top) k.top = f; if (f > k.top * 1e-4) k.max = p; }
  });
  function track() {
    var u = rnd(), i = 0; while (i < kinds.length - 1 && u > kinds[i].w) { u -= kinds[i].w; i++; }
    var k = kinds[i];
    for (;;) {
      var p = rnd() * k.max, E = Math.sqrt(p * p + k.m * k.m);
      if (rnd() * k.top > p * p * Math.exp(-(E - k.m) / k.T)) continue;
      var c = 2 * rnd() - 1, pt = p * Math.sqrt(1 - c * c), pz = gcm * (p * c + bcm * E), P = Math.hypot(pt, pz), th = Math.atan2(pt, pz) * 57.2958;
      if (th < 18 || th > 85 || P < .06 + .22 * k.m) continue;
      var ib = Math.sqrt(P * P + k.m * k.m) / P + .013 * gauss();
      return [P * k.q * (1 + .02 * gauss()), 1 / ib, k.n === 'K'];
    }
  }
  var N = 42000, tracks = [], i;
  for (i = 0; i < N; i++) tracks.push(track());

  var W, H, L, R, T, B, x0, x1, y0 = .4, y1 = 1.07, bin = 3, nx, ny, counts, off, octx, dpr, shown = 0, point = null;
  function X(p) { return L + (p - x0) / (x1 - x0) * (R - L); }
  function Y(b) { return B - (b - y0) / (y1 - y0) * (B - T); }
  var ramp = [[52, 78, 190], [28, 122, 214], [16, 160, 205], [48, 186, 168], [138, 208, 160], [214, 236, 190]];
  function colour(f) { f = Math.min(.9999, Math.max(0, f)) * (ramp.length - 1); var a = ramp[Math.floor(f)], b = ramp[Math.floor(f) + 1], g = f % 1; return [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, a[2] + (b[2] - a[2]) * g]; }
  function layout() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    var small = W < 560;
    L = small ? 34 : 48; R = W - (small ? 4 : 0); T = 26; B = H - 72;
    x0 = small ? -.9 : -1.35; x1 = small ? 1.75 : 2.75; bin = small ? 2.5 : 3;
    nx = Math.ceil((R - L) / bin); ny = Math.ceil((B - T) / bin);
    counts = new Uint16Array(nx * ny); off = document.createElement('canvas'); off.width = nx; off.height = ny; octx = off.getContext('2d');
    var done = shown; shown = 0; add(done);
  }
  function add(to) {
    for (; shown < to; shown++) { var t = tracks[shown]; if (t[2]) continue; var a = Math.floor((X(t[0]) - L) / bin), b = Math.floor((Y(t[1]) - T) / bin); if (a >= 0 && a < nx && b >= 0 && b < ny) counts[b * nx + a]++; }
  }
  function curve(m, s) {
    ctx.beginPath(); var first = true;
    for (var b = y0; b < .9999; b += .002) { var p = s * m * b / Math.sqrt(1 - b * b); if (p < x0 || p > x1) break; ctx[first ? 'moveTo' : 'lineTo'](X(p), Y(b)); first = false; }
    ctx.stroke();
  }
  function label(txt, sup, x, y, col) {
    ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.font = '600 19px "STIX Two Text",serif'; var w = ctx.measureText(txt).width;
    ctx.font = '600 13px "STIX Two Text",serif'; var v = sup ? ctx.measureText(sup).width : 0; ctx.fillText(sup, x - (w + v) / 2 + w, y - 7);
    ctx.font = '600 19px "STIX Two Text",serif'; ctx.fillText(txt, x - (w + v) / 2, y);
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    // grid
    ctx.lineWidth = 1; ctx.font = '500 14px Archivo,sans-serif'; ctx.textBaseline = 'alphabetic';
    [.4, .6, .8, 1].forEach(function (b) { ctx.strokeStyle = b === 1 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.moveTo(L, Math.round(Y(b)) + .5); ctx.lineTo(R, Math.round(Y(b)) + .5); ctx.stroke(); ctx.fillStyle = '#d9d6f5'; ctx.textAlign = 'right'; ctx.fillText(b.toFixed(1), L - 8, Y(b) + 5); });
    // density, logarithmic
    var max = 1, j; for (j = 0; j < counts.length; j++) if (counts[j] > max) max = counts[j];
    var im = octx.createImageData(nx, ny), lm = Math.log(1 + max);
    for (j = 0; j < counts.length; j++) if (counts[j]) { var c = colour(Math.log(counts[j]) / lm); im.data[4 * j] = c[0]; im.data[4 * j + 1] = c[1]; im.data[4 * j + 2] = c[2]; im.data[4 * j + 3] = 255; }
    octx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, L, T, nx * bin, ny * bin);
    // kaons, one dot each
    ctx.save(); ctx.beginPath(); ctx.rect(L, T, R - L, B - T); ctx.clip(); ctx.fillStyle = '#fec832';
    for (j = 0; j < shown; j++) if (tracks[j][2]) ctx.fillRect(X(tracks[j][0]) - 1.1, Y(tracks[j][1]) - 1.1, 2.2, 2.2);
    // expected curves
    ctx.lineWidth = 1.25; ctx.strokeStyle = 'rgba(255,255,255,.6)';
    [.13957, .93827, 1.87561, 2.80892].forEach(function (m) { curve(m, 1); }); curve(.13957, -1);
    ctx.lineWidth = 1.75; ctx.strokeStyle = '#fec832'; curve(.49368, 1); curve(.49368, -1);
    if (point) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(point[0], B); ctx.lineTo(point[0], point[1]); ctx.lineTo(L, point[1]); ctx.stroke(); ctx.beginPath(); ctx.arc(point[0], point[1], 6, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    ctx.restore();
    // names where the curves leave the plot
    var g = y0 / Math.sqrt(1 - y0 * y0), y = B + 21;
    label('K', '−', X(-.49368 * g) - 4, y, '#fec832'); label('π', '', X(0), y, '#fff'); label('K', '+', X(.49368 * g) + 4, y, '#fec832');
    label('p', '', X(.93827 * g), y, '#fff'); label('d', '', X(1.87561 * g), y, '#fff'); label('t', '', X(2.80892 * g), y, '#fff');
    ctx.font = '500 14px Archivo,sans-serif'; ctx.fillStyle = '#d9d6f5'; ctx.textAlign = 'center';
    for (var p = Math.ceil(x0); p <= x1; p += (W < 560 ? .5 : 1)) { ctx.fillText(p === 0 ? '0' : String(p).replace('-', '−'), X(p), B + 42); }
    ctx.textAlign = 'right'; ctx.fillText('momentum × charge (GeV/c)', R - (W < 560 ? 0 : 24), B + 62);
    ctx.textAlign = 'left'; ctx.fillText('velocity (speed of light = 1)', 0, 14);
  }
  function say(p, b) {
    var s = 'Momentum ' + Math.abs(p).toFixed(2) + ' GeV/c, velocity ' + b.toFixed(2) + ' c: ';
    if (b >= .999) return s + 'too fast to tell a mass';
    var m = Math.abs(p) * Math.sqrt(1 / (b * b) - 1), best = null;
    names.forEach(function (n) { var d = Math.abs(m / n[1] - 1); if (d < .12 && (!best || d < best[1])) best = [n[0], d]; });
    return s + 'mass ' + Math.round(m * 1000) + ' MeV/c², ' + (best ? best[0] : 'no particle in this list');
  }
  function start() { var p = .62, b = p / Math.sqrt(p * p + .49368 * .49368); point = [X(p), Y(b)]; read.textContent = say(p, b); }
  function move(e) {
    var r = cv.getBoundingClientRect(), x = Math.min(R, Math.max(L, e.clientX - r.left)), y = Math.min(B, Math.max(T, e.clientY - r.top));
    point = [x, y]; read.textContent = say(x0 + (x - L) / (R - L) * (x1 - x0), y0 + (B - y) / (B - T) * (y1 - y0)); if (shown >= N) draw();
  }
  cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', move);
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, step = Math.ceil(N / 110);
  function run() { add(Math.min(N, shown + step)); draw(); if (shown < N) requestAnimationFrame(run); }
  layout(); start(); draw();
  if (still || !window.IntersectionObserver) { add(N); draw(); } else { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: .35 }); io.observe(cv); }
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('600 19px "STIX Two Text"', 'Kπ'), document.fonts.load('500 14px Archivo')]).then(draw);
  var last = W; window.addEventListener('resize', function () { if (cv.clientWidth === last && cv.clientHeight === H) return; last = cv.clientWidth; layout(); start(); draw(); });
})();
