// Guess how long a probe took to fall to the ground on Venus, then watch it fall at two minutes a second (src/components/worlds/LongDrop.astro).
// Without this file the whole fall is on the page, with the answer.
(function () {
  var GONE = 17.12, HIT = 53.53, PACE = 2, END = 56, TOP = 66;
  document.querySelectorAll('[data-drop]').forEach(function (fig) {
    var rows = JSON.parse(fig.dataset.drop), line = fig.querySelector('.drop-line'), ball = fig.querySelector('.drop-ball'), says = fig.querySelector('.drop-says'), ask = fig.querySelector('.drop-ask');
    var answer = says.textContent, now = {}, run = 0, at = GONE, guess = 0;
    rows.push([HIT, 0, 456, 91.8]);
    fig.querySelectorAll('[data-now]').forEach(function (d) { now[d.dataset.now] = d; });
    says.setAttribute('role', 'status');
    var set = document.createElement('div');
    set.className = 'drop-guess'; set.setAttribute('role', 'group'); set.setAttribute('aria-label', 'Your guess');
    [2, 10, 36].forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = m + ' minutes';
      b.addEventListener('click', function () {
        guess = m; at = GONE;
        set.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        fig.classList.remove('drop-done');
        says.textContent = 'Falling, at two minutes in each second.';
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at = HIT; draw(); return finish(); }
        cancelAnimationFrame(run);
        var before = 0;
        run = requestAnimationFrame(function step(t) {
          at = Math.min(HIT, at + (before ? Math.min(100, t - before) / 1000 * PACE : 0)); before = t;
          draw();
          if (at < HIT) run = requestAnimationFrame(step); else finish();
        });
      });
      set.append(b);
    });
    ask.append(set);
    fig.classList.add('drop-on');

    function finish() {
      fig.classList.add('drop-done');
      says.textContent = (guess === 36 ? 'You were right. ' : 'You said ' + guess + '. ') + answer;
    }
    function draw() {
      var i = 1, d = 'M';
      while (i < rows.length - 1 && rows[i][0] < at) i++;
      var a = rows[i - 1], b = rows[i], k = Math.min(1, (at - a[0]) / (b[0] - a[0])), v = a.map(function (x, n) { return x + (b[n] - x) * k; });
      for (var n = 0; n < i; n++) d += rows[n][0] + ' ' + (TOP - rows[n][1]) + 'L';
      line.setAttribute('d', d + at + ' ' + (TOP - v[1]));
      ball.style.left = at / END * 100 + '%'; ball.style.top = (TOP - v[1]) / TOP * 100 + '%';
      var m = Math.floor(at - GONE);
      now.time.textContent = m + (m === 1 ? ' minute' : ' minutes');
      now.high.textContent = (v[1] < 10 && v[1] > 0 ? v[1].toFixed(1) : Math.round(v[1])) + ' km';
      now.warm.textContent = Math.round(v[2]) + ' °C';
      now.press.textContent = (v[3] < 10 ? v[3].toFixed(1) : Math.round(v[3])) + ' times ours';
    }
    says.textContent = 'Pick one, and watch it fall.';
    draw();
    // paper gets the whole fall and the answer
    var kept;
    addEventListener('beforeprint', function () { cancelAnimationFrame(run); if (at < HIT) { kept = says.textContent; at = HIT; draw(); says.textContent = answer; } });
    addEventListener('afterprint', function () { if (kept) { says.textContent = guess ? 'Pick one, and watch it fall again.' : kept; kept = ''; at = GONE; draw(); } });
  });
})();
