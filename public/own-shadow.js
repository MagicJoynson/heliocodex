// Sink the Sun and watch the Earth's shadow climb the other side of the sky (src/components/worlds/OwnShadow.astro).
// Without this file the page shows the shadow with the Sun 2.5 degrees down.
(function () {
  var E = 700, Y = 250, RAD = Math.PI / 180, LAST = 3.4, TALL = 24, SEA = 16; // the sky panel is 24 degrees tall, on 16 hundredths of land
  document.querySelectorAll('[data-shadow]').forEach(function (fig) {
    var heights = fig.dataset.shadow.split(' ').map(Number), sky = fig.querySelector('.shadow-sky'), low = fig.querySelector('.shadow-low'), top = fig.querySelector('.shadow-top'), says = fig.querySelector('.shadow-says');
    var dark = fig.querySelector('.shadow-dark'), glow = fig.querySelector('.shadow-glow'), rays = fig.querySelector('.shadow-rays');
    var row = document.createElement('div'), go = document.createElement('button'), pull = document.createElement('input'), at = 0, run = 0;
    row.className = 'shadow-row'; go.type = 'button';
    pull.type = 'range'; pull.min = 0; pull.max = LAST; pull.step = .1; pull.setAttribute('aria-label', 'How far the Sun is under the horizon, in degrees');
    row.append(go, pull); fig.querySelector('.shadow-foot').prepend(row); says.setAttribute('role', 'status');

    function draw() {
      var i = Math.min(heights.length - 2, Math.floor(at * 10 + 1e-6)), h = heights[i] + (heights[i + 1] - heights[i]) * (at * 10 - i), a = at * 7 * RAD, gone = Math.max(0, (at - 2.4) / 1);
      var x = 400 - E * Math.sin(a), y = Y + E - E * Math.cos(a), d = 'M' + x + ' ' + y + 'L' + (x + 1200 * Math.cos(a)) + ' ' + (y - 1200 * Math.sin(a)) + 'L1500 1500L' + x + ' 1500Z';
      dark.setAttribute('d', d); glow.setAttribute('d', d); rays.setAttribute('transform', 'rotate(' + -at * 7 + ' 400 ' + (Y + E) + ')');
      sky.style.setProperty('--h', Math.min(130, h / TALL * 100) + '%'); sky.style.setProperty('--soft', 3 + at * 3.4 + gone * 16 + '%'); sky.style.setProperty('--night', (at / LAST * .32).toFixed(2)); sky.style.setProperty('--pink', (at < .3 ? .55 + at : 1 - gone * .75).toFixed(2));
      top.hidden = at < .7 || at > 2.9; top.style.bottom = 'calc(' + SEA + '% + ' + Math.min(100, h / TALL * 100) * (1 - SEA / 100) + '%)';
      top.textContent = Math.round(h) + '° up';
      var when = Math.round(at * 4) + ' to ' + Math.round(at * 7) + ' minutes after sunset';
      var text = at < .25 ? 'Sunset. Turn your back on it.' : at < .7 ? 'A dark line lifts off the horizon.' : at < 2.9 ? 'The top of the shadow is about ' + Math.round(h) + '° up, ' + when + '. A fist at arm’s length covers 10°.' : 'Now it climbs fast, and its edge melts into the night, ' + when + '.';
      if (says.textContent !== text) says.textContent = text;
      go.textContent = run ? 'Stop' : at >= LAST ? 'Start again' : at > 0 ? 'Carry on' : 'Sink the Sun';
      pull.value = at; pull.setAttribute('aria-valuetext', text);
    }
    function stop() { cancelAnimationFrame(run); run = 0; }
    go.addEventListener('click', function () {
      if (run) { stop(); return draw(); }
      if (at >= LAST) { at = 0; return draw(); }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = at < 1 ? 1 : at < 2 ? 2 : at < 2.5 ? 2.5 : LAST; return draw(); }
      var before = 0;
      run = requestAnimationFrame(function step(t) {
        at = Math.min(LAST, at + (before ? Math.min(100, t - before) / 1000 * .34 : 0)); before = t;
        run = at < LAST ? requestAnimationFrame(step) : 0;
        draw();
      });
      draw();
    });
    pull.addEventListener('input', function () { stop(); at = +pull.value; draw(); });
    addEventListener('beforeprint', function () { stop(); at = 2.5; draw(); });
    draw();
  });
})();
