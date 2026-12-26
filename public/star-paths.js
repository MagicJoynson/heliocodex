// Moves the four stars round Sagittarius A* along their measured paths (src/components/StarPaths.astro), a year to the second.
// The page has them standing where they are now, and they stay there for a reader who has asked for less motion.
(function () {
  var fig = document.querySelector('[data-star-paths]');
  if (!fig || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var k = +fig.dataset.k, x = +fig.dataset.x, y = +fig.dataset.y, year = +fig.dataset.year;
  var stars = JSON.parse(fig.dataset.orbits).map(function (o) { o.el = fig.querySelector('[data-star="' + o.name + '"]'); return o; });
  var playing = true, visible = false, last = 0;
  var row = document.createElement('p'), btn = document.createElement('button'), say = document.createElement('span');
  row.className = 'sp-rate'; btn.type = 'button'; btn.textContent = 'Pause';
  row.append(btn, say);
  fig.querySelector('svg').after(row);

  // Kepler's equation, as in src/lib/s-stars.ts
  function anomaly(o) {
    var M = (((year - o.at) / o.years) % 1) * 2 * Math.PI, E = M + o.e * Math.sin(M);
    for (var n = 0; n < 40; n++) {
      var d = (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
      E -= Math.max(-1, Math.min(1, d));
      if (Math.abs(d) < 1e-9) break;
    }
    return E;
  }
  function place() {
    stars.forEach(function (o) {
      var E = anomaly(o), a = Math.cos(E) - o.e, b = Math.sin(E), w = o.axes;
      o.el.setAttribute('transform', 'translate(' + (x - k * (a * w[0] + b * w[2])).toFixed(1) + ' ' + (y - k * (a * w[1] + b * w[3])).toFixed(1) + ')');
    });
    var words = Math.floor(year) + '. A year here takes a second, about 32 million times faster than real.';
    if (say.textContent !== words) say.textContent = words;
  }
  function frame(t) {
    if (!visible || !playing) { last = 0; return; }
    if (last && !document.hidden) { year += Math.min(t - last, 100) / 1000; place(); }
    last = t;
    requestAnimationFrame(frame);
  }
  btn.addEventListener('click', function () {
    playing = !playing;
    btn.textContent = playing ? 'Pause' : 'Play';
    if (playing) requestAnimationFrame(frame);
  });
  place();
  new IntersectionObserver(function (seen) {
    var was = visible;
    visible = seen[0].isIntersecting;
    if (visible && !was && playing) requestAnimationFrame(frame);
  }, { threshold: 0.2 }).observe(fig);
})();
