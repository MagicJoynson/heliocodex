// The search page: when the words are exactly the name of one thing, ask for that thing's page and picture at once,
// without waiting for the page's scripts or the whole index. search.astro draws the card from what is asked for here.
(function () {
  var q = new URLSearchParams(location.search).get('q');
  if (!q) return;
  // on a wide window a card drawn early would move when the whole answer takes the full width, and the wait there is short
  if (matchMedia('(min-width: 62.5em)').matches) return;
  var key = q.trim().toLowerCase().replace(/\s+/g, ' ');
  var json = function (url) { return fetch(url).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); };
  window.searchEarly = json('/search-names.json').then(function (names) {
    if (!Object.prototype.hasOwnProperty.call(names, key)) return null;
    var hit = names[key], url = hit[0];
    var cards = json('/card-pictures.json');
    var page = fetch(url).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
    // where the card shows the page's own square picture it can be asked for now; other pages decide for themselves
    if (!/^\/(worlds|spacecraft)\//.test(url)) cards.then(function (c) { if (c[url]) { var i = new Image(); i.fetchPriority = 'high'; i.src = c[url]; } });
    return { url: url, title: hit[1], kind: hit[2], page: page, cards: cards };
  });
})();
