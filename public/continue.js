// Home and Learn offer the next lesson to a reader who has marked one as read. It only reads the list that button keeps
// (src/lib/keep.ts); it stores nothing and sends nothing. With nothing marked, the block stays hidden.
// Loaded twice: in the head, only to keep room for the line before the page is first drawn, so that nothing moves when it
// appears; then after the block, to fill it in.
(function () {
  if (!document.body) {
    try {
      var k = JSON.parse(localStorage.getItem('heliocodex-saved') || '{}');
      if (Array.isArray(k.read) && k.read.length) document.documentElement.classList.add('has-continue');
    } catch (e) { /* storage refused: no room kept */ }
    return;
  }
  function draw() {
    var box = document.querySelector('[data-continue]');
    var data = document.getElementById('continue-data');
    if (!box || !data) return;
    var lessons = JSON.parse(data.textContent), read = [];
    try {
      var kept = JSON.parse(localStorage.getItem('heliocodex-saved') || '{}');
      if (Array.isArray(kept.read)) read = kept.read.filter(function (id) { return Object.prototype.hasOwnProperty.call(lessons, id); });
    } catch (e) { /* storage refused or unreadable: offer nothing */ }
    var last = read[read.length - 1], next = last && lessons[last][1], seen = [];
    while (next && read.indexOf(next) !== -1 && seen.indexOf(next) === -1) { seen.push(next); next = lessons[next][1]; }
    if (!next || !lessons[next] || read.indexOf(next) !== -1) { box.hidden = true; document.documentElement.classList.remove('has-continue'); return; }
    box.querySelector('a').href = '/learn/' + next;
    // on a phone the home page shows the title only as far as its colon
    var title = lessons[next][0], rest = box.querySelector('[data-continue-rest]'), cut = rest ? title.indexOf(':') : -1;
    box.querySelector('[data-continue-title]').textContent = cut > 0 ? title.slice(0, cut) : title;
    if (rest) rest.textContent = cut > 0 ? title.slice(cut) : '';
    var after = box.querySelector('[data-continue-after]');
    if (after) after.textContent = lessons[last][0];
    var place = box.querySelector('[data-continue-place]');
    if (place) {
      // the route the reader was on, where the next lesson is in it too; otherwise that lesson's first route
      var on = lessons[last][2][0], routes = lessons[next][2];
      var r = routes.filter(function (x) { return on && x[0] === on[0]; })[0] || routes[0];
      place.textContent = !r ? '' : (r[1] === r[2] ? 'the last one' : 'lesson ' + r[1] + ' of ' + r[2]) + ' in ' + r[0];
    }
    box.hidden = false;
  }
  draw();
  addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
  addEventListener('storage', draw);
})();
