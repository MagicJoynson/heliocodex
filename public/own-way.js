// The moving parts of a world's own page (src/components/worlds). Without this file every picture is still on the page, side by side.
(function () {
  function bar(fig, after) {
    var row = document.createElement('div');
    row.className = 'own-bar';
    after.after(row);
    return row;
  }
  function button(row, words) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = words; row.append(b);
    return b;
  }

  // The film. It plays only when asked, and stops itself after four times through.
  document.querySelectorAll('[data-film]').forEach(function (fig) {
    var strip = fig.querySelector('.film-strip'), frames = Array.from(strip.children), row = bar(fig, strip);
    var play = button(row, 'Play'), next = button(row, 'Next picture'), at = 0, timer = 0, left = 0;
    var first = frames[0].querySelector('img').alt;
    fig.classList.add('film-on');
    frames.forEach(function (f, i) { var m = f.querySelector('img'); m.loading = 'eager'; if (!m.alt) m.alt = first + ' Picture ' + (i + 1) + ' of ' + frames.length + '.'; });
    function show(i) { at = (i + frames.length) % frames.length; frames.forEach(function (f, n) { f.classList.toggle('on', n === at); }); }
    function stop() { clearInterval(timer); timer = 0; play.textContent = 'Play'; }
    play.addEventListener('click', function () {
      if (timer) return stop();
      left = frames.length * 4; play.textContent = 'Pause';
      timer = setInterval(function () { show(at + 1); if (--left <= 0) stop(); }, 450);
    });
    next.addEventListener('click', function () { stop(); show(at + 1); });
    show(0);
  });

  // Before and after. The slider under the picture works by touch, mouse and arrow keys; the picture itself can be pulled as well.
  document.querySelectorAll('[data-change]').forEach(function (fig) {
    var pair = fig.querySelector('.change-pair'), row = bar(fig, pair), pull = document.createElement('input');
    var names = Array.from(pair.querySelectorAll('span')).map(function (s) { return s.textContent; });
    pull.type = 'range'; pull.min = '0'; pull.max = '100'; pull.value = '50';
    pull.setAttribute('aria-label', 'How much of the later picture to show');
    row.append(pull); fig.classList.add('change-on');
    function set() {
      var v = +pull.value;
      pair.style.setProperty('--cut', (100 - v) + '%');
      pull.setAttribute('aria-valuetext', v === 0 ? names[0] : v === 100 ? names[1] : v + ' per cent ' + names[1]);
      pair.querySelectorAll('span').forEach(function (s, i) { s.style.visibility = (i ? v < 38 : v > 62) ? 'hidden' : 'visible'; });
    }
    function drag(e) { var b = pair.getBoundingClientRect(); pull.value = String(Math.round(100 - ((e.clientX - b.left) / b.width) * 100)); set(); }
    pair.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); drag(e); pair.setPointerCapture(e.pointerId); pair.addEventListener('pointermove', drag); });
    ['pointerup', 'pointercancel'].forEach(function (n) { pair.addEventListener(n, function () { pair.removeEventListener('pointermove', drag); }); });
    pull.addEventListener('input', set); set();
  });

  // A drawing that moves while it is on the screen, with a button to hold it still. `step` is told how many seconds have gone by.
  function moving(fig, step) {
    if (!fig || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return null;
    var row = bar(fig, fig.querySelector('svg')), ask = fig.dataset.start, btn = button(row, ask || 'Pause'), say = document.createElement('span');
    row.append(say);
    var last = 0, seen = false, playing = !ask, running = false;
    var frame = function (t) {
      if (!seen || !playing) { last = 0; running = false; return; }
      if (last && !document.hidden) step(Math.min(t - last, 100) / 1000);
      last = t; requestAnimationFrame(frame);
    };
    var go = function () { if (!running && seen && playing) { running = true; requestAnimationFrame(frame); } };
    btn.addEventListener('click', function () { playing = !playing; fig.classList.add('going'); btn.textContent = playing ? 'Pause' : 'Play'; go(); });
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; go(); }, { threshold: .3 }).observe(fig);
    return say;
  }

  // Io, Europa and Ganymede. Io goes round four times while Europa goes twice and Ganymede once; Io and Europa pass at one place only.
  var tides = document.querySelector('[data-tides]');
  if (tides) {
    var trio = ['io', 'europa', 'ganymede'].map(function (n) { return { el: tides.querySelector('[data-moon="' + n + '"]'), r: +tides.dataset[n] }; });
    var turns = [4, 2, 1], from = [0, 0, Math.PI / 2], ROUND = 14.3; // seconds for one round of Ganymede, 7.15 days
    var phase = 0, shown = -1, count = null;
    var place = function () {
      trio.forEach(function (m, i) {
        var a = from[i] + phase * turns[i];
        m.el.setAttribute('transform', 'translate(' + (300 + m.r * Math.cos(a)).toFixed(1) + ' ' + (300 - m.r * Math.sin(a)).toFixed(1) + ')');
      });
      var met = 1 + Math.floor(phase / Math.PI);
      if (met !== shown) { shown = met; count.textContent = 'Io and Europa have passed ' + (met === 1 ? 'once' : met === 2 ? 'twice' : met + ' times') + ', always on the amber line. A day takes two seconds.'; }
    };
    count = moving(tides, function (s) { phase += s / ROUND * 2 * Math.PI; place(); });
    if (count) place();
  }

  // Neptune's moons, each on its own path at its own pace, drawing a tail behind it. `second`: how many days go by in one second.
  document.querySelectorAll('[data-circles]').forEach(function (fig) {
    var c = fig.querySelector('ellipse'), cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), days = 0, perSecond = +fig.dataset.second, shown = -1;
    var set = Array.from(fig.querySelectorAll('[data-rx]')).map(function (m) {
      var d = m.dataset, tail = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      tail.setAttribute('class', m.classList.contains('me') ? 't-tail me' : 't-tail');
      m.parentNode.insertBefore(tail, m.parentNode.querySelector('[data-rx]'));
      return { el: m, tail: tail, rx: +d.rx, ry: +d.ry, from: d.from * Math.PI / 180, way: +d.way, days: +d.days, name: d.name };
    });
    function at(m, a) { return (cx + m.rx * Math.cos(a)).toFixed(1) + ' ' + (cy - m.ry * Math.sin(a)).toFixed(1); }
    var say = moving(fig, function (s) {
      days += s * perSecond;
      set.forEach(function (m) {
        var gone = days / m.days * 2 * Math.PI, a = m.from + m.way * gone, long = Math.min(gone, 1.9);
        m.el.setAttribute('transform', 'translate(' + at(m, a) + ')');
        m.tail.setAttribute('d', 'M' + at(m, a - m.way * long) + 'A' + m.rx + ' ' + m.ry + ' 0 0 ' + (m.way > 0 ? 0 : 1) + ' ' + at(m, a));
      });
      if (Math.floor(days) !== shown) { shown = Math.floor(days); count(); }
    });
    function count() {
      var me = set[0], other = set[1], n = Math.floor(days / me.days), k = Math.floor(days / other.days);
      var times = function (v) { return v === 0 ? 'not yet once' : v === 1 ? 'once' : v === 2 ? 'twice' : v + ' times'; };
      say.textContent = 'Day ' + shown + '. ' + other.name + ' has been round ' + times(k) + ' one way, ' + me.name + ' ' + times(n) + ' the other way.';
    }
    if (say) say.textContent = 'A day will take three seconds.';
  });

  // Enceladus rocking as it goes round Saturn once in 1.37 days: four seconds here.
  document.querySelectorAll('[data-wobble]').forEach(function (fig) {
    var set = Array.from(fig.querySelectorAll('[data-amp]')), t = 0;
    var say = moving(fig, function (s) { t += s; set.forEach(function (m) { m.setAttribute('transform', 'rotate(' + (m.dataset.amp * Math.cos(t / 4 * 2 * Math.PI)).toFixed(2) + ')'); }); });
    if (say) say.textContent = 'One trip round Saturn takes four seconds here, and 33 hours there.';
  });

  // Two drops falling at their true speeds, down a column as high as the faster one falls in a second.
  document.querySelectorAll('[data-fall]').forEach(function (fig) {
    var set = Array.from(fig.querySelectorAll('[data-falls]')), top = +fig.dataset.top, m = +fig.dataset.metre, high = 9.2, t = 0;
    var say = moving(fig, function (s) { t += s; set.forEach(function (d) { d.setAttribute('cy', (top + (t * d.dataset.falls) % high * m).toFixed(1)); }); });
    if (say) say.textContent = 'At their true speeds, down a drop of 9.2 m.';
  });

  // Titan in three kinds of light. The two pictures under the haze leave the page and are seen in the opening instead, each with its own words and credit.
  var looks = document.querySelector('.looks'), top = document.querySelector('.op-fig');
  if (looks && top) {
    var img = top.querySelector('.op-img'), narrow = top.querySelector('picture source'), first = top.querySelector('.op-first'), cap = top.querySelector('figcaption'), open = top.querySelector('.op-open');
    var words = document.createElement('p'), at = document.createElement('div');
    while (first.firstChild && first.firstChild.nodeType === 3) words.append(first.firstChild);
    words.className = 'looks-says'; words.setAttribute('aria-live', 'polite');
    var keep = function (el, names) { var o = {}; names.forEach(function (n) { o[n] = el.getAttribute(n); }); return o; };
    var put = function (el, o) { Object.keys(o).forEach(function (n) { if (o[n] === null) el.removeAttribute(n); else el.setAttribute(n, o[n]); }); };
    var PIC = ['src', 'srcset', 'sizes', 'alt', 'width', 'height'], SRC = ['srcset', 'sizes', 'width', 'height'], LINK = ['href', 'data-w', 'data-h'];
    var views = [{ name: 'Your eyes', says: words.textContent, img: keep(img, PIC), src: keep(narrow, SRC), link: keep(open, LINK), cap: cap.innerHTML }];
    looks.querySelectorAll('[data-look]').forEach(function (f) {
      var link = f.querySelector('.pic-open'), c = f.querySelector('figcaption').cloneNode(true);
      c.querySelector('.pic-open').remove(); c.querySelector('.op-cap').before(cap.querySelector('.op-say').cloneNode(true), ' ');
      views.push({ name: f.dataset.look, says: f.dataset.says, img: keep(f.querySelector('img'), PIC), src: keep(f.querySelector('source'), SRC), link: keep(link, LINK), cap: c.innerHTML });
    });
    at.className = 'looks-bar'; at.setAttribute('role', 'group'); at.setAttribute('aria-label', 'Look at Titan with');
    views.forEach(function (v, i) {
      var b = button(at, v.name);
      b.setAttribute('aria-pressed', String(!i));
      b.addEventListener('click', function () {
        put(narrow, v.src); put(img, v.img); put(open, v.link);
        words.textContent = v.says; cap.innerHTML = v.cap;
        Array.from(at.children).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
      if (i) b.addEventListener('pointerenter', function () { new Image().src = matchMedia('(max-width: 760px)').matches ? v.src.srcset : v.img.src; }, { once: true });
    });
    top.querySelector('.op-words').append(at, words);
    looks.classList.add('looks-on');
  }

  // Pluto's strip of ground. It is an ordinary sideways scroller: touch, wheel and arrow keys work without this. Here the mouse can pull it, and three buttons go to three places.
  document.querySelectorAll('[data-strip]').forEach(function (fig) {
    var strip = fig.querySelector('.strip'), all = strip.firstElementChild, row = bar(fig, strip), from = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // each stop as a distance along the strip, held to what the strip can really scroll
    var end = function () { return strip.scrollWidth - strip.clientWidth; };
    var stops = JSON.parse(fig.dataset.strip).map(function (p) {
      var stop = { b: button(row, p[0]), at: function () { return Math.max(0, Math.min(end(), all.offsetLeft - strip.offsetLeft + all.offsetWidth * p[1] - strip.clientWidth / 2)); } };
      stop.b.addEventListener('click', function () { strip.scrollTo({ left: stop.at(), behavior: still ? 'auto' : 'smooth' }); });
      return stop;
    });
    // the button of the nearest stop is lit; on a screen wide enough for the whole strip there is nowhere to go, so no buttons
    var light = function () {
      var x = strip.scrollLeft, gaps = stops.map(function (s) { return Math.abs(s.at() - x); }), near = gaps.indexOf(Math.min.apply(null, gaps));
      row.hidden = end() < 8;
      stops.forEach(function (s, i) { s.b.setAttribute('aria-pressed', String(i === near)); });
    };
    strip.addEventListener('scroll', light, { passive: true });
    addEventListener('resize', light);
    light();
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; e.preventDefault(); strip.focus({ preventScroll: true }); from = [e.clientX, strip.scrollLeft]; strip.setPointerCapture(e.pointerId); strip.classList.add('pulled'); });
    strip.addEventListener('pointermove', function (e) { if (from) strip.scrollLeft = from[1] - (e.clientX - from[0]); });
    ['pointerup', 'pointercancel'].forEach(function (n) { strip.addEventListener(n, function () { from = null; strip.classList.remove('pulled'); }); });
  });
})();
