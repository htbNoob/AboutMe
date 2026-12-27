/* Menu, filter for the publications, counting numbers, things that appear on scrolling */
(function () {
  'use strict';
  var d = document, all = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); }, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = d.querySelector('.bar'), burger = d.querySelector('.burger');
  function menu(open) { bar.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'; }
  burger.addEventListener('click', function () { menu(!bar.classList.contains('open')); });
  all('.bar nav a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); burger.focus(); } });

  // papers: choose a group, open the long list
  var groups = all('[data-group]'), long = d.getElementById('long'), more = d.getElementById('more'), pick = d.getElementById('pick');
  long.classList.add('short'); more.hidden = false; pick.hidden = false;
  more.addEventListener('click', function () { long.classList.remove('short'); more.hidden = true; var a = long.children[6].querySelector('a'); if (a) a.focus({ preventScroll: true }); });
  all('button', pick).forEach(function (b) { b.addEventListener('click', function () {
    all('button', pick).forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
    groups.forEach(function (g) { g.hidden = b.value !== 'all' && g.dataset.group !== b.value; });
    if (b.value === 'hades') { long.classList.remove('short'); more.hidden = true; }
  }); });

  if (!window.IntersectionObserver) { d.documentElement.classList.remove('js'); return; }
  // current section in the menu
  var links = {}; all('.bar nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (es) { es.forEach(function (e) { var a = links[e.target.id]; if (!a) return; if (e.isIntersecting) { for (var k in links) links[k].removeAttribute('aria-current'); a.setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-35% 0px -60% 0px' });
  Object.keys(links).forEach(function (k) { var s = d.getElementById(k); if (s) spy.observe(s); });
  // appear once
  function count(b) { var end = +b.dataset.to, dec = +(b.dataset.dec || 0), rest = b.dataset.rest || '', t0 = null; (function step(t) { if (t0 === null) t0 = t; var f = Math.min(1, (t - t0) / 1300); f = 1 - Math.pow(1 - f, 3); b.textContent = (end * f).toFixed(dec) + rest; if (f < 1) requestAnimationFrame(step); })(performance.now()); }
  var show = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; show.unobserve(e.target); e.target.classList.add('in'); if (e.target.dataset.to && !still) count(e.target); }); }, { rootMargin: '0px 0px -8% 0px' });
  all('.rise,.years,.curve,[data-to]').forEach(function (x) { show.observe(x); });
  all('.talks,.own,.soft,.games,.duo').forEach(function (g) { [].forEach.call(g.children, function (c, i) { c.classList.add('rise'); c.style.setProperty('--k', i % 3); show.observe(c); }); });
})();
