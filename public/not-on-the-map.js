// Find Neptune: tap the point of light in the sky that is not on the chart (src/components/worlds/NotOnTheMap.astro).
// Without this file the page shows the answer, with both pictures and the real chart.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('[data-hunt]').forEach(function (fig) {
    var box = fig.closest('section'), svg = fig.querySelector('.hunt-sky svg'), rings = fig.querySelectorAll('.hunt-rings');
    var stars = Array.from(svg.querySelectorAll('circle:not(.hunt-found)')).map(function (c) { return { x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), it: c.classList.contains('hunt-it') }; });
    var tries = 0, on = null, done = false;

    var bar = document.createElement('div'), says = document.createElement('p'), show = document.createElement('button');
    bar.className = 'hunt-bar'; says.setAttribute('role', 'status'); show.type = 'button'; show.textContent = 'Show me'; show.hidden = true;
    bar.append(says, show);
    fig.querySelector('.hunt-pair').append(bar);
    box.classList.add('hunt-on');
    says.textContent = 'Tap it when you find it.';
    svg.setAttribute('tabindex', '0'); svg.setAttribute('role', 'application');
    svg.setAttribute('aria-label', 'The sky: 46 points of light, 45 of them on the chart. The arrow keys move from star to star, and Enter chooses one.');

    function ring(g, s, name) {
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', s.x); c.setAttribute('cy', s.y); c.setAttribute('r', name === 'hunt-aim' ? 5.5 : 8); c.setAttribute('class', name);
      g.append(c);
    }
    function clear(name) { box.querySelectorAll('.' + name).forEach(function (c) { c.remove(); }); }
    function where(s) { return (s.y < 63 ? 'top' : s.y < 127 ? 'middle' : 'bottom') + (s.x < 83 ? ' left' : s.x < 167 ? '' : ' right'); }
    function finish(found) {
      done = true; show.hidden = true;
      clear('hunt-try'); clear('hunt-aim');
      box.classList.add('hunt-done');
      says.textContent = found ? 'That star is not on the map. You have found Neptune.' : 'Here it is. On the chart there is nothing there.';
      svg.setAttribute('aria-label', 'The sky, with a ring round Neptune, left of the middle.');
      ring(rings[0], stars.find(function (s) { return s.it; }), 'hunt-gap');
    }
    function choose(s) {
      if (done) return;
      if (s.it) return finish(true);
      tries++;
      clear('hunt-try');
      rings.forEach(function (g) { ring(g, s, 'hunt-try'); });
      says.textContent = 'That one is on the chart too. ' + (tries < 2 ? 'Try another.' : 'Look left of the square.');
      show.hidden = tries < 2;
    }
    svg.addEventListener('click', function (e) {
      var b = svg.getBoundingClientRect(), k = 250 / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k, best = null, d = 24 * k;
      // the nearest star is chosen, and the planet has a little more room than the rest, for a thumb
      stars.forEach(function (s) { var r = Math.hypot(s.x - x, s.y - y) * (s.it ? .7 : 1); if (r < d) { d = r; best = s; } });
      if (best) choose(best);
    });
    svg.addEventListener('keydown', function (e) {
      var way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (done || !way && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!way) { if (on) choose(on); return; }
      var from = on || { x: 125, y: 95 }, best = null, least = 1e9;
      stars.forEach(function (s) {
        if (s === on) return;
        var along = (s.x - from.x) * way[0] + (s.y - from.y) * way[1], off = Math.abs((s.x - from.x) * way[1]) + Math.abs((s.y - from.y) * way[0]);
        // anything inside a quarter turn either side counts as that way, so every star can be reached
        if (along > 0 && off <= along * 1.01 && along + off * 1.5 < least) { least = along + off * 1.5; best = s; }
      });
      if (!best) return;
      on = best; clear('hunt-aim'); ring(rings[1], on, 'hunt-aim');
      says.textContent = 'Star ' + (stars.indexOf(on) + 1) + ' of ' + stars.length + ', ' + where(on) + '. Enter chooses it.';
    });
    show.addEventListener('click', function () { finish(false); svg.focus({ preventScroll: true }); });
  });
})();
