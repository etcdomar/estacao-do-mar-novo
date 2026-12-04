/* Mapa-radar dos pontos de mergulho (Leaflet + imagem de satélite Esri) */
(function () {
  var el = document.getElementById('mapa');
  if (!el || !window.L) return;

  // posições conferidas com o print do Lucca (dez/2026)
  var BASE = [-24.017831, -46.28938]; // Estação do Mar
  var LAJE = [-24.3192504, -46.1807218];
  var P = [
    { k: 'guaiuba', n: 'Praia do Guaiúba', t: 'Mergulho de praia · ao lado do centro', ll: [-24.020626, -46.291725],
      d: 'Costão rochoso com entrada direto pela praia. É aqui que acontecem os primeiros mergulhos no mar do curso Open Water.',
      img: 'assets/img/owd-costao-900.webp', h: 'praia-do-guaiuba.html' },
    { k: 'museu', n: 'Museu Subaquático', t: 'Saída embarcada · Enseada do Guaiúba', ll: [-24.023368, -46.292788],
      d: 'Centro de visitação subaquático com estátuas no fundo do mar, bem em frente ao costão do Guaiúba.',
      img: 'assets/img/museu-abraco-v-720.webp', pos: '50% 8%', h: 'museu-subaquatico.html' },
    { k: 'ilha', n: 'Ilha do Mato', t: 'Saída embarcada · Enseada do Guaiúba', ll: [-24.024456, -46.293607],
      d: 'Ilha cercada de costões cheios de vida marinha, pertinho do nosso centro de mergulho.',
      img: 'assets/img/owd-ilha-877.webp', pos: '50% 100%', h: 'ilha-do-mato.html' },
    { k: 'moises', n: 'Praia do Moisés', t: 'Ponto de mergulho · Guarujá', ll: [-24.038395, -46.287126],
      d: 'Pequena praia escondida no costão, na ponta sul da enseada, cercada de pedras e vida marinha.',
      img: 'assets/img/praia-moises-v-560.webp', pos: '50% 50%', h: 'praia-do-moises.html' },
    { k: 'laje', n: 'Laje de Santos', t: 'Saída embarcada · a cerca de 42 km', ll: LAJE, far: true,
      d: 'Parque Estadual Marinho em mar aberto, com águas claras e muita vida: um dos mergulhos mais incríveis do Brasil.',
      img: 'assets/img/laje-cardume-v-800.webp', h: 'laje-de-santos.html' }
  ];
  var byK = {}; P.forEach(function (p) { byK[p.k] = p; });

  var mode = el.getAttribute('data-modo') || 'todos';
  var near = P.filter(function (p) { return !p.far && (mode !== 'guaiuba' || p.k !== 'moises'); });
  var painel = document.querySelector('[data-mapa-painel]');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var map = L.map(el, { scrollWheelZoom: false, zoomControl: true, attributionControl: true, zoomSnap: 0.25 });
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 18, maxNativeZoom: 18,
    attribution: 'Imagem de satélite &copy; Esri, Maxar, Earthstar Geographics'
  }).addTo(map);
  map.attributionControl.setPrefix(false);

  // nome da cidade
  L.marker([-24.0128, -46.2835], { interactive: false, keyboard: false,
    icon: L.divIcon({ className: 'mk-city', html: 'Guarujá', iconSize: [120, 24], iconAnchor: [60, 12] }) }).addTo(map);

  // centro de mergulho (radar)
  L.marker(BASE, { title: 'Estação do Mar', zIndexOffset: 1000, keyboard: false,
    icon: L.divIcon({ className: 'mk-base',
      html: '<span class="mk-base__sw"></span><span class="mk-base__r"></span><span class="mk-base__r"></span><span class="mk-base__r"></span><span class="mk-base__logo"><img src="assets/img/logo-estacao.webp" alt=""></span><span class="mk-base__lb">Estação do Mar</span>',
      iconSize: [58, 58], iconAnchor: [29, 29] }) }).addTo(map);

  var markers = {};
  function ptIcon(p, i) {
    return L.divIcon({ className: 'mk-pt mk-pt--' + p.k,
      html: '<span class="mk-pt__ping" style="animation-delay:' + (i * 0.45) + 's"></span><span class="mk-pt__dot"></span><span class="mk-pt__lb">' + p.n + '</span>',
      iconSize: [22, 22], iconAnchor: [11, 11] });
  }
  function popHtml(p) {
    return '<div class="mpop"><img src="' + p.img + '" alt="' + p.n + '" loading="lazy"><div class="mpop__b"><p class="mpop__tag">' + p.t + '</p><h3>' + p.n + '</h3><p>' + p.d + '</p><a class="btn btn--sun btn--sm mpop__btn" href="' + p.h + '">Conheça mais sobre esse ponto de mergulho</a></div></div>';
  }
  function addPoint(p, i) {
    var m = L.marker(p.ll, { icon: ptIcon(p, i), title: p.n, riseOnHover: true }).addTo(map);
    if (painel) m.on('click', function () { p.far ? goLaje() : show(p.k); });
    else m.bindPopup(popHtml(p), { maxWidth: 280, minWidth: 240, className: 'mpop-w', autoPanPadding: [20, 70] });
    markers[p.k] = m;
  }
  near.forEach(function (p, i) {
    L.polyline([BASE, p.ll], { className: 'mapa__line', weight: 2, interactive: false }).addTo(map);
    addPoint(p, i);
  });

  // enquadra a enseada inteira (inclui a margem oeste da baía)
  function frame() {
    var pts = [BASE].concat(near.map(function (p) { return p.ll; }));
    if (mode !== 'guaiuba') pts.push([-24.0235, -46.3005], [-24.0128, -46.2835]);
    return L.latLngBounds(pts);
  }
  function fit(anim) {
    map.fitBounds(frame(),
      { padding: mode === 'guaiuba' ? [50, 50] : [60, 60], maxZoom: 16, animate: !!anim });
  }
  fit();

  // ----- Laje de Santos: linha tracejada com seta clicável -----
  var lajeArrow;
  if (mode !== 'guaiuba') {
    L.polyline([BASE, LAJE], { className: 'mapa__line mapa__line--laje', weight: 2.5, interactive: false }).addTo(map);
    addPoint(byK.laje, 4);
    var a = map.project(BASE, 10), b = map.project(LAJE, 10);
    var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    lajeArrow = L.marker(BASE, { title: 'Ir até a Laje de Santos', zIndexOffset: 900, riseOnHover: true,
      icon: L.divIcon({ className: 'mk-arrow',
        html: '<span class="mk-arrow__c" style="transform:rotate(' + ang + 'deg)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="mk-arrow__lb">Laje de Santos <small>a 42 km</small></span>',
        iconSize: [40, 40], iconAnchor: [20, 20] }) }).addTo(map);
    lajeArrow.on('click', goLaje);
  }
  // coloca a seta no meio do trecho tracejado que aparece no mapa
  function placeArrow() {
    if (!lajeArrow) return;
    var bd = map.getBounds(), pa = map.latLngToContainerPoint(BASE), pb = map.latLngToContainerPoint(LAJE), s = map.getSize();
    var lo = 0, hi = 1;
    if (!bd.contains(BASE)) return;
    for (var i = 0; i < 30; i++) {
      var mid = (lo + hi) / 2, x = pa.x + (pb.x - pa.x) * mid, y = pa.y + (pb.y - pa.y) * mid;
      if (x >= 0 && y >= 0 && x <= s.x && y <= s.y) lo = mid; else hi = mid;
    }
    var t = lo * 0.55;
    var ax = pa.x + (pb.x - pa.x) * t;
    lajeArrow.setLatLng(map.containerPointToLatLng([ax, pa.y + (pb.y - pa.y) * t]));
    var ae = lajeArrow.getElement(); if (ae) ae.classList.toggle('mk-arrow--l', ax > s.x - 190);
  }
  placeArrow();

  var atLaje = false;
  var back = L.control({ position: 'topright' });
  back.onAdd = function () {
    var d = L.DomUtil.create('button', 'mapa__back');
    d.type = 'button';
    d.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Voltar para o Guarujá';
    L.DomEvent.disableClickPropagation(d);
    d.addEventListener('click', goHome);
    return d;
  };
  if (mode !== 'guaiuba') back.addTo(map);

  function goLaje() {
    atLaje = true; el.classList.add('mapa--laje');
    show('laje');
    map.flyTo(LAJE, 15, { duration: reduce ? 0.01 : 3.2 });
  }
  function goHome() {
    atLaje = false; el.classList.remove('mapa--laje');
    hide();
    map.flyToBounds(frame(), { padding: [60, 60], maxZoom: 16, duration: reduce ? 0.01 : 2.6 });
    map.once('moveend', placeArrow);
  }

  // ----- painel ao lado do mapa -----
  function setOn(k) {
    Object.keys(markers).forEach(function (x) {
      var e = markers[x].getElement(); if (e) e.classList.toggle('is-on', x === k);
    });
  }
  function show(k) {
    var p = byK[k]; if (!painel || !p) return;
    setOn(k);
    painel.classList.add('is-open');
    var c = painel.querySelector('.mapx__card');
    c.innerHTML = '<button class="mapx__x" type="button" aria-label="Fechar">&times;</button>' +
      '<div class="mapx__ph"><img src="' + p.img + '" alt="' + p.n + '" style="object-position:' + (p.pos || '50% 50%') + '"></div>' +
      '<div class="mapx__cb"><p class="mapx__tag">' + p.t + '</p><h2 class="mapx__h">' + p.n + '</h2><p>' + p.d + '</p>' +
      '<a class="btn btn--sun mapx__btn" href="' + p.h + '">Conheça mais sobre esse ponto de mergulho</a></div>';
    c.hidden = false;
    c.classList.remove('is-in'); void c.offsetWidth; c.classList.add('is-in');
    c.querySelector('.mapx__x').addEventListener('click', function () { atLaje ? goHome() : hide(); });
    var r = painel.getBoundingClientRect();
    if (r.top > innerHeight - 120 || r.bottom < 80) painel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }
  function hide() {
    if (!painel) return;
    setOn(null);
    painel.classList.remove('is-open');
    var c = painel.querySelector('.mapx__card'); c.hidden = true; c.innerHTML = '';
  }

  if (window.ResizeObserver) new ResizeObserver(function () { map.invalidateSize(); }).observe(el);
  window.addEventListener('load', function () { map.invalidateSize(); if (!atLaje) { fit(); placeArrow(); } });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (!atLaje) { fit(); placeArrow(); } }, 200); });

  function far() { el.classList.toggle('mapa--far', map.getZoom() < 13.5); }
  map.on('zoomend', far); far();

  // libera o zoom com a roda do mouse só depois de clicar no mapa
  map.on('click', function () { map.scrollWheelZoom.enable(); });
  el.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });
})();
