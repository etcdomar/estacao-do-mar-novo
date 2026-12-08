/* Contato: mapa da Enseada do Guaiúba ("Monte sua aventura" usa o mesmo código da página inicial, em app.js) */
(function () {
  var el = document.getElementById('ctoMapa');
  function initMap() {
    if (!el || !window.L) return;
    var BASE = [-24.017831, -46.288852];
    var map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    // enquadra a enseada: Estação, Praia do Guaiúba, Museu e Ilha do Mato
    map.fitBounds([[-24.0262, -46.2972], [-24.0150, -46.2840]], { padding: [10, 10] });
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18, attribution: 'Imagem de satélite &copy; Esri, Maxar, Earthstar Geographics'
    }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.marker(BASE, { title: 'Estação do Mar', keyboard: false, icon: L.divIcon({ className: 'mk-base',
      html: '<span class="mk-base__sw"></span><span class="mk-base__r"></span><span class="mk-base__r"></span><span class="mk-base__r"></span><span class="mk-base__logo"><img src="assets/img/logo-estacao.webp" alt=""></span><span class="mk-base__lb">Estação do Mar</span>',
      iconSize: [58, 58], iconAnchor: [29, 29] }) }).addTo(map);
    if (window.ResizeObserver) new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
    map.on('click', function () { map.scrollWheelZoom.enable(); });
    el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });
  }
  if (window.L) initMap(); else window.addEventListener('load', initMap);
})();
