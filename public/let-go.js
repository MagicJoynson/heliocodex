// Jupiter's winds: the reader puts a line down the planet, lets it go, and each stripe carries its own piece away (src/components/worlds/LetGo.astro).
// The page already holds the map and the line after eight days, so without this file nothing is missing but the movement.
(function () {
  var LAST = 36, PACE = 2; // the days shown, and how many of them pass in a second
  var DEG = 180 / Math.PI, NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('[data-winds]').forEach(function (fig) {
    var winds = fig.dataset.winds.split(' ').map(Number), start = +fig.dataset.start;
    var map = fig.querySelector('.let-map'), svg = map.querySelector('svg'), day = fig.querySelector('.let-day'), says = fig.querySelector('.let-says');
    // degrees of longitude in a day, east first: the same sum as src/lib/jupiter-winds.ts
    var turn = winds.map(function (v, i) {
      var l = (i / 2 - 60) / DEG, out = 71492 * 66854 * Math.cos(l) / Math.hypot(66854 * Math.cos(l), 71492 * Math.sin(l));
      return v * 86.4 / out * DEG;
    });
    var fast = Math.max.apply(null, winds);

    function path(days, by) {
      var d = 'M';
      for (var i = 0; i < turn.length; i++) d += (i ? 'L' : '') + (start + turn[i] * days + by).toFixed(2) + ' ' + (120 - i / 2);
      return d;
    }
    // the map joins up at its sides, so the line is drawn three times, once each side as well
    function round(days) { return path(days, -360) + path(days, 0) + path(days, 360); }
    var line = svg.querySelector('.let-line'), under = svg.querySelector('.let-under'), was = svg.querySelector('.let-was');

    var row = document.createElement('div'), go = document.createElement('button'), pull = document.createElement('input');
    row.className = 'let-row'; go.type = 'button';
    pull.type = 'range'; pull.min = 0; pull.max = LAST; pull.step = .1; pull.setAttribute('aria-label', 'Days since the line was let go');
    row.append(go, pull);
    fig.querySelector('.let-foot').prepend(row);
    if (map.clientWidth < map.clientHeight * 1.2) start = 172; // a phone shows only the middle of the map

    var at = 0, run = 0, near = false;
    function km(days) { return (Math.round(fast * 86.4 * days / 1000) * 1000).toLocaleString('en-GB'); }
    function words() {
      if (at < .5) return 'Tap the map to move the line. Then let it go: two days pass in each second.';
      if (at >= LAST) return 'The northern wind is first right round. It is not the fastest, but the way round is shorter there. One stripe has gone nearly halfway round the other way.';
      return 'The fastest wind, just south of the equator, has carried its piece of the line ' + km(Math.round(at)) + ' km.';
    }
    function draw() {
      var d = Math.round(at), text = words();
      line.setAttribute('d', round(at)); under.setAttribute('d', line.getAttribute('d')); was.setAttribute('d', round(0));
      day.innerHTML = '<b>' + d + '</b> ' + (d === 1 ? 'day' : 'days');
      if (says.textContent !== text) says.textContent = text;
      map.classList.toggle('let-off', at >= .5);
      go.textContent = run ? 'Pause' : at >= LAST ? 'Start again' : at > 0 ? 'Carry on' : 'Let the line go';
      pull.value = at; pull.setAttribute('aria-valuetext', d + (d === 1 ? ' day' : ' days'));
    }
    function stop() { cancelAnimationFrame(run); run = 0; }
    function play() {
      var before = 0;
      if (at >= LAST) at = 0;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = at < 8 ? 8 : at < 20 ? 20 : LAST; return draw(); }
      run = requestAnimationFrame(function step(t) {
        at = Math.min(LAST, at + (before ? Math.min(100, t - before) / 1000 * PACE : 0)); before = t;
        run = at < LAST && near ? requestAnimationFrame(step) : 0;
        draw();
      });
      draw();
    }
    go.addEventListener('click', function () { if (run) { stop(); draw(); } else if (at >= LAST) { at = 0; draw(); } else play(); });
    pull.addEventListener('input', function () { stop(); at = +pull.value; draw(); });
    map.addEventListener('click', function (e) {
      var b = map.getBoundingClientRect();
      start = 180 + (e.clientX - b.left - b.width / 2) * 120 / b.height;
      stop(); at = 0; draw();
    });
    new IntersectionObserver(function (seen) { near = seen[seen.length - 1].isIntersecting; }).observe(fig);
    // on paper, a line that has not been let go shows nothing: print it after eight days
    var still = false;
    addEventListener('beforeprint', function () { if (!at) { still = true; at = 8; draw(); } });
    addEventListener('afterprint', function () { if (still) { still = false; at = 0; draw(); } });
    draw();
  });
})();
