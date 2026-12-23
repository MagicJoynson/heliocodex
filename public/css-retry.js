// During a release, a new page can ask for a new stylesheet from a server that does not have it yet, and then shows unstyled.
// This asks again, up to five times per stylesheet with longer waits (about a minute in all), and then stops.
// If it is still missing after the second try, the page itself may be from the release before, so it is reloaded once,
// on the same terms as for a script. It stores and sends nothing.
// A script lost the same way cannot be asked for again by the same page, so the page is reloaded, once,
// and only while it is still starting and the reader has not touched it.
(function () {
  var waits = [1000, 4000, 10000, 20000, 30000];
  var tries = {};
  function retry(link) {
    var base = link.getAttribute('href');
    if (!base) return;
    base = base.split('?')[0];
    if (base.indexOf('/_astro/') !== 0 || link.dataset.retried) return;
    link.dataset.retried = '1';
    var n = tries[base] || 0;
    if (n === 2) reloadOnce();
    if (n >= waits.length) return;
    tries[base] = n + 1;
    setTimeout(function () {
      var next = link.cloneNode();
      delete next.dataset.retried;
      next.href = base + '?retry=' + (n + 1);
      link.parentNode.insertBefore(next, link.nextSibling);
    }, waits[n]);
  }
  // The guard stores nothing: a page that is itself the result of a reload is never reloaded again, so this cannot loop.
  var asked = false, used = false, loaded = null;
  // Starting means until ten seconds after the page has loaded. Anything the reader does ends the chance for good.
  function inUse() { used = true; }
  ['pointerdown', 'click', 'keydown', 'input', 'touchstart', 'wheel'].forEach(function (type) {
    window.addEventListener(type, inUse, { capture: true, passive: true });
  });
  window.addEventListener('scroll', inUse, { passive: true });
  window.addEventListener('load', function () { loaded = Date.now(); });
  function reloadOnce() {
    if (used || (loaded !== null && Date.now() - loaded > 10000)) return;
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (asked || !nav || nav.type === 'reload' || navigator.onLine === false) return;
    asked = true;
    setTimeout(function () { if (!used) location.reload(); }, 2000);
  }
  // A failed stylesheet or script fires "error" on its own element, which does not bubble: listen on the way down.
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.tagName === 'LINK' && t.rel === 'stylesheet') retry(t);
    else if (t.tagName === 'SCRIPT' && t.type === 'module' && t.src.indexOf(location.origin + '/_astro/') === 0) reloadOnce();
  }, true);
  // A script fetched later (import()) reports its failure here instead.
  window.addEventListener('vite:preloadError', reloadOnce);
})();
