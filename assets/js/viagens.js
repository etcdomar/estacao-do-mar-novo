(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].slice.call(document.querySelectorAll('.vgc__c--car')).forEach(function (c, k) {
    var s = [].slice.call(c.querySelectorAll('.vgc__s')), i = 0;
    setTimeout(function () {
      setInterval(function () {
        s[i].classList.remove('is-on'); i = (i + 1) % s.length; s[i].classList.add('is-on');
      }, 3800);
    }, k * 1300);
  });
})();
