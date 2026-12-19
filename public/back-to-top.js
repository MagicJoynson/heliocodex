// A page longer than five screens gets a way back to the top (the link sits in the footer, hidden until then).
(function () {
  var top = document.querySelector('a[data-top]');
  if (!top) return;
  var check = function () { top.hidden = document.documentElement.scrollHeight < innerHeight * 5; };
  check(); addEventListener('load', check); addEventListener('resize', check);
  top.addEventListener('click', function (e) {
    e.preventDefault();
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var first = document.querySelector('a, button');
    if (first) first.focus({ preventScroll: true });
  });
})();
