// Four photographs of one sunset on Mars, one at a time. A step is a hard cut: nothing is drawn or blended between them.
// Without this file the first photograph stays.
(function () {
  document.querySelectorAll('[data-dusk]').forEach(function (fig) {
    var shots = Array.from(fig.querySelectorAll('.dusk-shots img')), last = shots.length - 1, at = 0, timer = 0;
    var row = document.createElement('div'), go = document.createElement('button'), pull = document.createElement('input'), say = document.createElement('span');
    row.className = 'dusk-row'; go.type = 'button';
    pull.type = 'range'; pull.min = 0; pull.max = last; pull.step = 1; pull.setAttribute('aria-label', 'Four pictures of the sunset');
    row.append(go, pull, say);
    fig.querySelector('.dusk-words > div').append(row);
    fig.classList.add('dusk-on');

    function show(i) {
      at = i;
      shots.forEach(function (s, k) { s.classList.toggle('on', k === i); });
      say.textContent = shots[i].dataset.say;
      pull.value = i; pull.setAttribute('aria-valuetext', shots[i].dataset.say);
      go.textContent = i === last ? 'Bring it back' : 'Let it set';
    }
    function stop() { clearInterval(timer); timer = 0; }
    // the other three are fetched when the reader is near, so that a step never shows an empty screen
    function fetchAll() { return Promise.all(shots.map(function (s) { s.loading = 'eager'; return s.decode ? s.decode().catch(function () {}) : null; })); }
    go.addEventListener('click', function () {
      stop();
      if (at === last) return show(0);
      fetchAll().then(function () {
        stop();
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show(last);
        show(Math.min(last, at + 1));
        timer = setInterval(function () { if (at >= last) return stop(); show(at + 1); if (at === last) stop(); }, 1300);
      });
    });
    pull.addEventListener('input', function () { stop(); show(+pull.value); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (seen, io) { if (seen[0].isIntersecting) { io.disconnect(); fetchAll(); } }, { rootMargin: '300px 0px' }).observe(fig);
    show(0);
  });
})();
