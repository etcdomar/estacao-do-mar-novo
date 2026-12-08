(function () {
  var map = document.getElementById('abmMap'), list = document.getElementById('abmDias');
  if (!map || !list) return;
  var items = [].slice.call(list.querySelectorAll('.abm__d'));
  function set(d) {
    if (d) map.setAttribute('data-on', d); else map.removeAttribute('data-on');
    items.forEach(function (li) { li.classList.toggle('is-on', li.getAttribute('data-d') === String(d)); });
  }
  items.forEach(function (li) {
    var d = li.getAttribute('data-d');
    li.addEventListener('mouseenter', function () { set(d); });
    li.addEventListener('focus', function () { set(d); });
    li.addEventListener('click', function () { set(map.getAttribute('data-on') === d ? 0 : d); });
  });
  list.addEventListener('mouseleave', function () { set(0); });
})();
