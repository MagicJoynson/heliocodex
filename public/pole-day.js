// Uranus: pick a year and see what time of day it was at each pole (src/components/worlds/PoleDay.astro). Nothing the reader picks is kept or sent.
(function () {
  var FIRST = 1900, LAST = 2070;
  // when the Sun crosses the equator, from JPL Horizons: north pole sunrise, sunset, sunrise, sunset. The two at the ends are an 84-year turn away.
  var TURNS = [[1881.9, ''], [1923.92, 'December 1923'], [1966.07, 'January 1966'], [2007.93, 'December 2007'], [2050.09, 'February 2050'], [2092, '']];

  document.querySelectorAll('[data-poles]').forEach(function (fig) {
    var heights = fig.dataset.poles.split(' ').map(Number), sky = fig.querySelector('.poles-sky'), lines = fig.querySelectorAll('.poles-says p');
    var row = document.createElement('div'), label = document.createElement('label'), field = document.createElement('input'), pull = document.createElement('input');
    row.className = 'poles-row';
    label.textContent = 'Pick a year ';
    field.type = 'number'; field.min = FIRST; field.max = LAST; field.step = 1; field.inputMode = 'numeric'; field.autocomplete = 'off';
    label.append(field);
    pull.type = 'range'; pull.min = FIRST; pull.max = LAST; pull.setAttribute('aria-label', 'Year');
    row.append(label);
    fig.querySelector('.poles-years').after(pull); fig.prepend(row);
    fig.classList.add('poles-on');
    fig.querySelector('.poles-says').setAttribute('aria-live', 'polite');
    var mark = document.createElement('i'); mark.className = 'poles-mark'; sky.append(mark);
    var suns = ['north', 'south'].map(function (n) { var s = document.createElement('i'); s.className = 'poles-sun'; fig.querySelector('.poles-' + n).append(s); return s; });

    function part(k) { return k < .08 ? 'Early morning' : k < .3 ? 'The morning' : k < .46 ? 'Late morning' : k < .54 ? 'The middle of the day' : k < .7 ? 'Early afternoon' : k < .92 ? 'The afternoon' : 'Close to sunset'; }
    function dark(k) { return k < .1 ? 'Just after sunset' : k < .4 ? 'Night' : k < .6 ? 'The middle of the night' : k < .9 ? 'Still night' : 'Nearly dawn'; }
    function tell(p, name, year, up) {
      var i = 1, t = year + .5, h = Math.abs(heights[year - FIRST]);
      while (TURNS[i][0] < t) i++;
      var from = TURNS[i - 1], to = TURNS[i], k = (t - from[0]) / (to[0] - from[0]), b = document.createElement('b'), now = new Date().getFullYear();
      b.textContent = name + ', ' + year + '.';
      var said = up ? part(k) + '. The Sun ' + (year < now ? 'was ' : year > now ? 'will be ' : 'is ') + (h ? h + '° up' : 'on the horizon') + '.' : dark(k) + '.';
      // told from the year picked: what came before it, and what was still to come
      var rise = ['rose in ', 'will have risen in ', 'rises in ', 'would rise in '], set = ['set in ', 'will have set in ', 'sets in ', 'would set in '];
      var past = (up ? rise : set)[from[0] > now + 1 ? 1 : 0] + from[1], next = (up ? set : rise)[to[0] > now ? 2 : 3] + to[1];
      said += (up ? ' It ' : ' The Sun ') + (from[1] ? past + (to[1] ? ' and ' + next : '') : next) + '.';
      p.replaceChildren(b, ' ' + said);
    }
    function draw(year) {
      var h = heights[year - FIRST], x = (year - FIRST) / (LAST - FIRST) * 100;
      mark.style.left = x + '%';
      suns.forEach(function (s, i) { var up = i ? -h : h; s.hidden = up < 0; s.style.left = x + '%'; s.style.top = 100 - Math.max(up, 0) / .9 + '%'; });
      tell(lines[0], 'North pole', year, h >= 0); tell(lines[1], 'South pole', year, h < 0);
      pull.value = year;
    }
    function to(year) { field.value = year; draw(year); }
    pull.addEventListener('input', function () { to(+pull.value); });
    field.addEventListener('input', function () { var y = +field.value; if (Number.isInteger(y) && y >= FIRST && y <= LAST) draw(y); });
    field.addEventListener('change', function () { to(Math.min(LAST, Math.max(FIRST, Math.round(+field.value) || new Date().getFullYear()))); });
    sky.addEventListener('click', function (e) { var b = sky.getBoundingClientRect(); to(Math.round(FIRST + (e.clientX - b.left) / b.width * (LAST - FIRST))); });
    to(Math.min(LAST, new Date().getFullYear()));
  });
})();
