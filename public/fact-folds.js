// Small facts, /learn/facts.
(function () {
// The rest of each subject's facts are folded with hidden="until-found", which the browser's own "find in page" can search and will open.
// A browser that cannot do that is left with every fact in view, and so is a page without scripts, and paper.
if ('onbeforematch' in document.body) {
  const folds = [...document.querySelectorAll('.flist[data-more]')].map((list) => {
    const n = list.children.length, button = document.createElement('button');
    button.type = 'button';
    button.className = 'fold-btn';
    button.setAttribute('aria-controls', list.id);
    const set = (open) => {
      if (open) list.removeAttribute('hidden');
      else list.setAttribute('hidden', 'until-found');
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Show fewer facts' : `Show ${n} more facts`;
    };
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      set(open);
      // closing a long list would otherwise leave the reader far below it
      if (!open) button.scrollIntoView({ block: 'center' });
    });
    list.addEventListener('beforematch', () => set(true));
    list.before(button);
    set(false);
    return { list, set, button };
  });
  const openLinked = () => {
    const to = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const f = to && folds.find((x) => x.list.contains(to));
    if (f) { f.set(true); to.scrollIntoView(); }
  };
  openLinked();
  addEventListener('hashchange', openLinked);
  let shut = [];
  addEventListener('beforeprint', () => { shut = folds.filter((f) => f.button.getAttribute('aria-expanded') !== 'true'); shut.forEach((f) => f.set(true)); });
  addEventListener('afterprint', () => { shut.forEach((f) => f.set(false)); });
}
})();
