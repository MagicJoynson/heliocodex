// Long lists on a phone: a list marked data-phone-fold="N" shows its first N entries and a button for the rest,
// so that no page runs on for screen after screen. Without this file, on a wider screen and on paper,
// everything is simply there. A link to an entry that is folded away opens its list.
(function () {
  var narrow = matchMedia('(max-width: 700px)');
  var lists = Array.prototype.map.call(document.querySelectorAll('[data-phone-fold]'), function (list, i) {
    var rest = Array.prototype.slice.call(list.children, Number(list.getAttribute('data-phone-fold')));
    if (rest.length < 2) return null;
    if (!list.id) list.id = 'fold-' + i;
    var button = document.createElement('button');
    var what = list.getAttribute('data-phone-fold-what');
    var count = rest.filter(function (e) { return !e.hasAttribute('data-phone-fold-head'); }).length;
    button.type = 'button';
    button.className = 'fold-btn';
    button.setAttribute('aria-controls', list.id);
    list.after(button);
    var f = { list: list, rest: rest, button: button, open: false };
    f.draw = function () {
      var folded = narrow.matches && !f.open;
      rest.forEach(function (e) { e.classList.toggle('fold-off', folded); });
      button.hidden = !narrow.matches;
      button.setAttribute('aria-expanded', String(!folded));
      button.textContent = (folded ? 'Show ' + count + ' more ' : 'Show fewer ') + what;
    };
    button.addEventListener('click', function () {
      f.open = !f.open;
      f.draw();
      // closing a long list would otherwise leave the reader far below it
      if (!f.open) button.scrollIntoView({ block: 'center' });
    });
    f.draw();
    return f;
  }).filter(Boolean);
  function openLinked(hash) {
    var id = decodeURIComponent(hash.slice(1));
    var to = id && document.getElementById(id);
    if (!to) return;
    lists.forEach(function (f) {
      if (!f.open && f.rest.some(function (e) { return e === to || e.contains(to); })) {
        f.open = true;
        f.draw();
        to.scrollIntoView();
      }
    });
  }
  openLinked(location.hash);
  addEventListener('load', function () { openLinked(location.hash); });
  addEventListener('hashchange', function () { openLinked(location.hash); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openLinked(a.getAttribute('href'));
  });
  narrow.addEventListener('change', function () { lists.forEach(function (f) { f.draw(); }); });
  addEventListener('beforeprint', function () {
    lists.forEach(function (f) { f.rest.forEach(function (e) { e.classList.remove('fold-off'); }); });
  });
  addEventListener('afterprint', function () { lists.forEach(function (f) { f.draw(); }); });
})();
