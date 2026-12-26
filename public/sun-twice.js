// Two sunrises in one morning on Mercury (src/components/worlds/SunTwice.astro). Heights and sizes are in degrees, days are Earth days.
(function () {
  var STRETCH = .20563, YEAR = 87.969, TURN = 58.6462, FAR = .387098, SUN = 695700 / 149597870.7, DEG = 180 / Math.PI;
  var PLACE = -.9, FIRST = -6.957, FROM = -1, LAST = 19, PACE = 1.6; // days in a second

  // the middle of the Sun above the eastern horizon, and half its width, so many days after Mercury is nearest the Sun
  function sun(t) {
    var M = t / YEAR * 2 * Math.PI, E = M;
    for (var i = 0; i < 12; i++) E -= (E - STRETCH * Math.sin(E) - M) / (1 - STRETCH * Math.cos(E));
    var gone = 2 * Math.atan2(Math.sqrt(1 + STRETCH) * Math.sin(E / 2), Math.sqrt(1 - STRETCH) * Math.cos(E / 2)) * DEG;
    return [t / TURN * 360 - gone + PLACE, Math.asin(SUN / (FAR * (1 - STRETCH * Math.cos(E)))) * DEG];
  }
  if (typeof document === 'undefined') { module.exports = sun; return; }

  document.querySelectorAll('[data-twice]').forEach(function (fig) {
    var body = fig.querySelector('.twice-sun'), disc = fig.querySelector('.twice-disc'), day = fig.querySelector('.twice-day'), says = fig.querySelector('.twice-says');
    var row = document.createElement('div'), go = document.createElement('button'), pull = document.createElement('input');
    row.className = 'twice-row'; go.type = 'button';
    pull.type = 'range'; pull.min = FROM; pull.max = LAST; pull.step = .1; pull.setAttribute('aria-label', 'Earth days since first light');
    row.append(go, pull);
    fig.querySelector('.twice-foot').prepend(row);
    var at = FROM, run = 0, near = false, stills = [3, 9, LAST];

    function words() {
      if (at < 0) return 'Still dark. The Sun is just under the horizon.';
      if (at < 2.9) return 'First light. It climbs more slowly every day.';
      if (at < 6.8) return 'It has stopped, and now it is sinking.';
      if (at < 14.3) return 'Gone again. For a week there is only the glow.';
      if (at < 17) return 'The second sunrise. This time it keeps going.';
      return 'All of it is up, 17 days after first light. The next first light is 176 days after the last one.';
    }
    function draw() {
      var s = sun(at + FIRST), d = Math.max(0, Math.floor(at + .001)), text = words();
      body.setAttribute('transform', 'translate(4 ' + (2.6 - s[0]).toFixed(3) + ')'); disc.setAttribute('r', s[1].toFixed(3));
      day.innerHTML = '<b>' + d + '</b> Earth ' + (d === 1 ? 'day' : 'days');
      if (says.textContent !== text) says.textContent = text;
      go.textContent = run ? 'Pause' : at >= LAST ? 'Start again' : at > FROM ? 'Carry on' : 'Watch the sunrise';
      pull.value = at; pull.setAttribute('aria-valuetext', 'Day ' + d + '. ' + text);
    }
    function stop() { cancelAnimationFrame(run); run = 0; }
    go.addEventListener('click', function () {
      if (run) { stop(); return draw(); }
      if (at >= LAST) { at = FROM; return draw(); }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = stills.find(function (s) { return s > at; }); return draw(); }
      var before = 0;
      run = requestAnimationFrame(function step(t) {
        at = Math.min(LAST, at + (before ? Math.min(100, t - before) / 1000 * PACE : 0)); before = t;
        run = at < LAST && near ? requestAnimationFrame(step) : 0;
        draw();
      });
      draw();
    });
    pull.addEventListener('input', function () { stop(); at = +pull.value; draw(); });
    new IntersectionObserver(function (seen) { near = seen[seen.length - 1].isIntersecting; }).observe(fig);
    // on paper, print the third day if the reader has not started
    var still = false;
    addEventListener('beforeprint', function () { if (at === FROM) { still = true; at = 3; draw(); } });
    addEventListener('afterprint', function () { if (still) { still = false; at = FROM; draw(); } });
    draw();
  });
})();
