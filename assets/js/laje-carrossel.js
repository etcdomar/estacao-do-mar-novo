/* Laje de Santos: carrossel de fotos da primeira seção (troca sozinho, pausa com o mouse em cima, setas e bolinhas) */
(function () {
  var box = document.getElementById('ljCar');
  if (!box) return;
  var s = [].slice.call(box.querySelectorAll('.ljc__s')), d = [].slice.call(box.querySelectorAll('.ljc__d'));
  var i = 0, t = 0, hold = false;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(n) {
    i = (n + s.length) % s.length;
    s.forEach(function (x, k) { x.classList.toggle('is-on', k === i); if (k === i && x.loading === 'lazy') x.loading = 'eager'; });
    d.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    var nx = s[(i + 1) % s.length]; if (nx.loading === 'lazy') nx.loading = 'eager';   // já carrega a próxima
    restart();
  }
  function restart() { clearTimeout(t); if (!reduce && !hold) t = setTimeout(function () { go(i + 1); }, 4500); }
  box.querySelector('.ljc__a--p').addEventListener('click', function () { go(i - 1); });
  box.querySelector('.ljc__a--n').addEventListener('click', function () { go(i + 1); });
  d.forEach(function (x, k) { x.addEventListener('click', function () { go(k); }); });
  box.addEventListener('mouseenter', function () { hold = true; clearTimeout(t); });
  box.addEventListener('mouseleave', function () { hold = false; restart(); });
  /* arrastar com o dedo no celular */
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(t); else restart(); });
  restart();
})();
