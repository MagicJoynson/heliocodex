// Learn opens on a question the reader has not read yet. It only reads the list the "mark as read" button keeps
// (src/lib/keep.ts); it stores nothing and sends nothing. A first visit, or one with nothing marked, sees the page as built.
// Loaded twice: in the head, only to hold back the first picture while there is another to put in its place; then after the
// list, where the first unread question and the one it opens with change places. If all ten are read, the page stays as built.
(function () {
  var read = [];
  try {
    var kept = JSON.parse(localStorage.getItem('heliocodex-saved') || '{}');
    if (Array.isArray(kept.read)) read = kept.read;
  } catch (e) { /* storage refused or unreadable: the page as built */ }
  var root = document.documentElement;
  if (!document.body) { if (read.indexOf('how-stars-live-and-die') !== -1) root.classList.add('opens-later'); return; }
  function lesson(figure) { return figure.querySelector('a').getAttribute('href').split('/').pop(); }
  function open() {
    var all = [].slice.call(document.querySelectorAll('.qs .q > figure')), first = all[0];
    if (first && read.indexOf(lesson(first)) !== -1) {
      var next = all.filter(function (f) { return read.indexOf(lesson(f)) === -1; })[0];
      if (next) {
        var img = next.querySelector('.q-pic picture img'), was = first.querySelector('.q-pic picture img'), sizes = img.sizes;
        img.sizes = was.sizes; was.sizes = sizes;
        img.loading = 'eager'; img.setAttribute('fetchpriority', 'high'); was.removeAttribute('fetchpriority');
        var place = document.createComment(''), home = first.parentNode;
        next.parentNode.replaceChild(place, next);
        next.classList.add('came');
        home.replaceChild(next, first);
        place.parentNode.replaceChild(first, place);
      }
    }
    root.classList.remove('opens-later');
  }
  open();
})();
