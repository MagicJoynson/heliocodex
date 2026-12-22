// During a release, a new page can ask for a new stylesheet from a server that does not have it yet, and then shows unstyled.
// This asks again, up to three times per stylesheet with longer waits, and then stops. It stores and sends nothing.
(function () {
  var waits = [1000, 4000, 10000];
  var tries = {};
  function retry(link) {
    var base = link.getAttribute('href');
    if (!base) return;
    base = base.split('?')[0];
    if (base.indexOf('/_astro/') !== 0 || link.dataset.retried) return;
    link.dataset.retried = '1';
    var n = tries[base] || 0;
    if (n >= waits.length) return;
    tries[base] = n + 1;
    setTimeout(function () {
      var next = link.cloneNode();
      delete next.dataset.retried;
      next.href = base + '?retry=' + (n + 1);
      link.parentNode.insertBefore(next, link.nextSibling);
    }, waits[n]);
  }
  // A failed stylesheet fires "error" on the link itself, which does not bubble: listen on the way down.
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'LINK' && t.rel === 'stylesheet') retry(t);
  }, true);
})();
