// Home on a phone: the picture takes whatever room the words leave. It is measured here, before the page is first
// drawn, so the picture and its credit do not move afterwards. The zoom's own script keeps it right from then on.
(function () {
  var zoom = document.querySelector('.zoom'), words = zoom && zoom.querySelector('.zoom-text');
  if (words) zoom.style.setProperty('--room', words.offsetTop + 'px');
})();
