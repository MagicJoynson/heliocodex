// "Two from last time" (src/components/learn/Recall.astro). Run as the page is read, straight after the block, so that the
// block is there before anything below it is drawn and nothing moves afterwards. It reads the reader's own list of lessons
// marked as read (src/lib/keep.ts) and writes nothing. With no such lesson earlier in a route, the block stays hidden.
(function () {
  var wrap = document.currentScript.previousElementSibling;
  if (!wrap || !wrap.classList.contains('recall-wrap')) return;
  var read;
  try { read = JSON.parse(localStorage.getItem('heliocodex-saved') || '{}').read; } catch (e) { return; }
  if (!Array.isArray(read)) return;
  var sets = Array.prototype.filter.call(wrap.querySelectorAll('[data-from]'), function (s) { return read.indexOf(s.getAttribute('data-from')) >= 0; });
  if (!sets.length) return;
  // the two marked most recently; if only one, both of its questions
  sets.sort(function (a, b) { return read.indexOf(a.getAttribute('data-from')) - read.indexOf(b.getAttribute('data-from')); });
  sets = sets.slice(-2);
  var day = Math.floor(Date.now() / 864e5);
  if (sets.length === 1) Array.prototype.forEach.call(sets[0].children, function (li) { li.hidden = false; });
  else sets.forEach(function (s) { s.children[day % s.children.length].hidden = false; });
  sets.forEach(function (s) { s.hidden = false; s.parentNode.appendChild(s); });
  wrap.hidden = false;
})();
