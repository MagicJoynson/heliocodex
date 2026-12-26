// "Reduce motion": the site follows the device's setting until the reader chooses with the switch. A choice is kept in this
// browser's local storage (see the cookies page) and does exactly what the device setting does: scripts that ask whether
// motion should be reduced get the reader's answer, and the stylesheets' motion rules are switched to match.
(function () {
  var KEY = 'heliocodex-motion';
  var real = window.matchMedia.bind(window);
  var device = real('(prefers-reduced-motion: reduce)');
  var choice = null;
  try {
    var v = localStorage.getItem(KEY);
    if (v === 'reduce' || v === 'full') choice = v;
    else {
      // a choice made in the 3D view's Settings before there was a switch for the whole site still counts
      var old = JSON.parse(localStorage.getItem('heliocodex-view') || '{}').reduced;
      if (typeof old === 'boolean') choice = old ? 'reduce' : 'full';
    }
  } catch (e) {}
  var reduced = function () { return choice ? choice === 'reduce' : device.matches; };

  window.hcMotion = {
    reduced: reduced,
    set: function (on) {
      choice = on ? 'reduce' : 'full';
      try { localStorage.setItem(KEY, choice); } catch (e) {}
      apply();
    },
  };

  window.matchMedia = function (query) {
    var list = real(query);
    if (!choice || String(query).indexOf('prefers-reduced-motion') < 0) return list;
    var want = /no-preference/.test(query) ? 'full' : 'reduce';
    return { media: list.media, get matches() { return (reduced() ? 'reduce' : 'full') === want; }, onchange: null, addEventListener: function () {}, removeEventListener: function () {}, addListener: function () {}, removeListener: function () {}, dispatchEvent: function () { return false; } };
  };

  // Each motion rule in the stylesheets is rewritten to always or never apply, as chosen. The first wording is kept so it can change again.
  var written = new WeakMap();
  function rules(list) {
    for (var i = 0; i < list.length; i++) {
      var rule = list[i];
      if (rule.media && rule.cssRules) {
        var first = written.get(rule) || rule.media.mediaText;
        if (first.indexOf('prefers-reduced-motion') >= 0) {
          written.set(rule, first);
          rule.media.mediaText = first.replace(/\(prefers-reduced-motion\s*(?::\s*([a-z-]+))?\)/g, function (all, value) {
            var applies = (value === 'no-preference') !== reduced();
            return applies ? '(min-width: 0px)' : '(max-width: 0px) and (min-width: 1px)';
          });
        }
      }
      if (rule.cssRules) rules(rule.cssRules);
    }
  }
  function apply() {
    var root = document.documentElement;
    if (reduced()) root.setAttribute('data-motion', 'reduce'); else root.removeAttribute('data-motion');
    if (choice) for (var i = 0; i < document.styleSheets.length; i++) { try { rules(document.styleSheets[i].cssRules); } catch (e) {} }
    var switches = document.querySelectorAll('[data-motion-switch]');
    for (var j = 0; j < switches.length; j++) { switches[j].setAttribute('aria-checked', String(reduced())); switches[j].hidden = false; }
  }

  apply();
  // the parts of a page a reader has opened (its figures, its chart) are open again when they come back with the Back button.
  // Like the switch below, only the page's own history entry remembers it; nothing is stored
  var FOLDS = '.sheet-fold, .scale';
  var was = history.state && history.state.hcOpen;
  document.addEventListener('toggle', function (e) {
    if (!e.target.matches || !e.target.matches(FOLDS)) return;
    var open = [].map.call(document.querySelectorAll(FOLDS), function (d) { return d.open; });
    try { history.replaceState(Object.assign({}, history.state, { hcOpen: open }), ''); } catch (err) { /* it is only a kindness */ }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    // a chart that is open on a wide screen starts closed on a phone
    if (!was && real('(max-width: 47.5em)').matches) [].forEach.call(document.querySelectorAll('[data-phone-closed]'), function (d) { d.open = false; });
    if (was) [].forEach.call(document.querySelectorAll(FOLDS), function (d, i) { d.open = !!was[i]; });
    // a stylesheet that arrives later, with a script loaded on demand, is brought into line too
    new MutationObserver(function (changes) {
      changes.forEach(function (c) { c.addedNodes.forEach(function (n) { if (n.nodeName === 'STYLE') apply(); else if (n.nodeName === 'LINK') n.addEventListener('load', apply); }); });
    }).observe(document.head, { childList: true });
  });
  window.addEventListener('load', function () {
    apply();
    if (!history.state || !history.state.hcMotion) return;
    var state = Object.assign({}, history.state); delete state.hcMotion;
    history.replaceState(state, '');
    var b = document.querySelector('[data-motion-switch="reload"]');
    if (b) b.focus({ preventScroll: true });
  });
  device.addEventListener && device.addEventListener('change', apply);

  // the switch at the foot of a page starts the page again, so that everything on it takes the new setting at once
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-motion-switch="reload"]');
    if (!b) return;
    window.hcMotion.set(!reduced());
    // the page's own history entry remembers that the switch was pressed, so the keyboard is put back on it; nothing is stored
    try { history.replaceState(Object.assign({}, history.state, { hcMotion: 1 }), ''); } catch (err) { /* the page still starts again */ }
    location.reload();
  });
})();
