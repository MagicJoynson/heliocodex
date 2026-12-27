// Cover the bright surface round a sunspot, then let more light in (src/components/worlds/CoverTheRest.astro).
// Without this file the page shows the photograph uncovered, with the answer in words.
(function () {
  document.querySelectorAll('[data-spot]').forEach(function (box) {
    var hole = box.querySelector('mask path'), mid = hole.dataset.mid.split(' '), own = box.querySelector('.spot-own'), glow = box.querySelector('.spot-glow'), says = box.querySelector('.spot-says');
    var row = document.createElement('div'), go = document.createElement('button'), pull = document.createElement('input'), answer = says.textContent, at = 0, run = 0;
    row.className = 'spot-row'; go.type = 'button';
    pull.type = 'range'; pull.min = 0; pull.max = 100; pull.setAttribute('aria-label', 'Cover the surface, then let more light in');
    row.append(go, pull); says.before(row); says.setAttribute('role', 'status');
    box.classList.add('spot-on');

    function draw() {
      // the cover closes over the first 55 of 100, and more light comes in from 65
      var shut = Math.min(1, at / 55), wide = 1 + 6 * Math.pow(1 - shut, 2), light = Math.max(0, (at - 65) / 35);
      hole.setAttribute('transform', 'translate(' + mid + ') scale(' + wide.toFixed(3) + ') translate(' + -mid[0] + ' ' + -mid[1] + ')');
      own.style.opacity = light.toFixed(3); glow.style.opacity = (light * light * .8).toFixed(3);
      var text = at < 1 ? 'The black middle is about 5,500 km across, nearly half as wide as the Earth.' : at < 55 ? 'The cover is closing.' : at < 99 ? at <= 65 ? 'Only the spot is left, and it is black.' : 'Now let more light in.' : answer;
      if (says.textContent !== text) says.textContent = text;
      go.textContent = run ? 'Stop' : at >= 100 ? 'Take the cover off' : at > 0 ? 'Carry on' : 'Cover the surface';
      pull.value = at; pull.setAttribute('aria-valuetext', text);
    }
    function stop() { cancelAnimationFrame(run); run = 0; }
    go.addEventListener('click', function () {
      if (run) { stop(); return draw(); }
      if (at >= 100) { at = 0; return draw(); }
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = at < 60 ? 60 : 100; return draw(); }
      var before = 0;
      run = requestAnimationFrame(function step(t) {
        // it closes, waits two seconds in the dark, then lets the light in
        at = Math.min(100, at + (before ? Math.min(100, t - before) / 1000 * (at >= 55 && at < 65 ? 4.5 : 16) : 0));
        before = t;
        run = at < 100 ? requestAnimationFrame(step) : 0;
        draw();
      });
      draw();
    });
    pull.addEventListener('input', function () { stop(); at = +pull.value; draw(); });
    addEventListener('beforeprint', function () { stop(); at = 0; draw(); says.textContent = answer; });
    draw();
  });
})();
