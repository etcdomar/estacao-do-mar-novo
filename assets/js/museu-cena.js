/* Museu Subaquático: animação de rolagem.
   O mergulhador desce pelo cabo ao lado da Ilha do Mato e passeia pelas 15 esculturas.
   No fim, a câmera se afasta para mostrar uma visão geral do museu.
   Desenho ilustrativo: a ordem e a posição das esculturas são aproximadas. */
(function () {
  var sec = document.getElementById('mergulho');
  if (!sec) return;
  var svg = sec.querySelector('.mvx__svg');
  var NS = 'http://www.w3.org/2000/svg';
  var WW = 2400, WH = 1400, SURF = 170, SAND = 1185;

  var NAMES = ['Fernando Lee', 'Sereia', 'O Abraço', 'O Surfista', 'O Pescador', 'Sons do Mar', 'Portinari', 'Santos Dumont',
    'O Estivador', 'O Imigrante', 'O Pirata', 'A Indígena', 'O Poeta', 'O Caiçara', 'O Marinheiro'];
  var KEYS = ['lee', 'sereia', 'abraco', 'surf', 'pesc', 'sons', 'port', 'dumont', 'estiv', 'imig', 'pirata', 'indig', 'poeta', 'caicara', 'mar'];
  // distribuição inspirada no desenho do percurso (zigue-zague, 3 a 4 m entre as esculturas)
  var SK = [435, 455, 437, 468, 452, 442, 468, 482, 455, 445, 471, 500, 523, 528, 497];

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ---------- esculturas (desenho simples em "pedra") ---------- */
  var STONE = '#bdb69c', SHADE = '#8f8a74', DARK = '#5f5b4c';
  function person(g, dx, o) {
    o = o || {};
    var hy = o.hy || -158;
    if (!o.noLegs) {
      el('rect', { x: dx - 17, y: -90, width: 15, height: 64, rx: 6, fill: SHADE }, g);
      el('rect', { x: dx + 2, y: -90, width: 15, height: 64, rx: 6, fill: STONE }, g);
    }
    el('path', { d: 'M' + (dx - 23) + ' -140 Q' + dx + ' -150 ' + (dx + 23) + ' -140 L' + (dx + 19) + ' -86 Q' + dx + ' -80 ' + (dx - 19) + ' -86 Z', fill: STONE }, g);
    if (!o.noArms) {
      el('path', { d: 'M' + (dx - 21) + ' -136 L' + (dx - 27) + ' -92', stroke: SHADE, 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M' + (dx + 21) + ' -136 L' + (dx + 27) + ' -92', stroke: STONE, 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
    }
    el('circle', { cx: dx, cy: hy, r: 13, fill: STONE }, g);
  }
  function arm(g, x1, y1, x2, y2, c) { el('path', { d: 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, stroke: c || STONE, 'stroke-width': 11, 'stroke-linecap': 'round', fill: 'none' }, g); }
  function hat(g, dx, w, h) { el('ellipse', { cx: dx, cy: -168, rx: w, ry: 4, fill: SHADE }, g); el('rect', { x: dx - 10, y: -168 - h, width: 20, height: h, rx: 4, fill: SHADE }, g); }

  var DRAW = {
    lee: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 14, -112); el('rect', { x: 2, y: -126, width: 24, height: 30, rx: 2, fill: SHADE }, g);
      el('circle', { cx: -5, cy: -160, r: 4, fill: 'none', stroke: DARK, 'stroke-width': 1.6 }, g); el('circle', { cx: 6, cy: -160, r: 4, fill: 'none', stroke: DARK, 'stroke-width': 1.6 }, g); },
    sereia: function (g) { person(g, 0, { noLegs: true });
      el('path', { d: 'M-19 -88 C-22 -55 4 -52 8 -36 L34 -44 L26 -28 L40 -22 L4 -26 C-4 -34 -28 -46 19 -88 Z', fill: STONE }, g);
      el('path', { d: 'M-12 -168 Q-30 -150 -22 -118 L-14 -140 Z', fill: SHADE }, g); },
    abraco: function (g) { person(g, -13, { noArms: true }); person(g, 13, { noArms: true });
      el('path', { d: 'M-34 -132 Q0 -112 34 -132', stroke: SHADE, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M-30 -122 Q0 -100 30 -122', stroke: STONE, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round' }, g); },
    surf: function (g) { el('ellipse', { cx: 34, cy: -104, rx: 14, ry: 96, fill: SHADE, transform: 'rotate(6 34 -104)' }, g); el('path', { d: 'M34 -196 L34 -12', stroke: DARK, 'stroke-width': 1.5, opacity: .5 }, g); person(g, -8); },
    pesc: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 30, -110); hat(g, 0, 24, 9);
      el('path', { d: 'M30 -110 L84 -214', stroke: DARK, 'stroke-width': 3 }, g); el('path', { d: 'M84 -214 Q96 -150 70 -100', stroke: DARK, 'stroke-width': 1, fill: 'none', opacity: .7 }, g); },
    sons: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 16, -160);
      el('path', { d: 'M14 -164 L34 -176 L30 -150 Z', fill: SHADE }, g); el('path', { d: 'M18 -164 Q26 -168 28 -160', stroke: DARK, 'stroke-width': 1.5, fill: 'none' }, g); },
    port: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -32, -110, SHADE); arm(g, 21, -136, 34, -150);
      el('ellipse', { cx: -38, cy: -108, rx: 18, ry: 12, fill: SHADE }, g); el('path', { d: 'M34 -150 L46 -176', stroke: DARK, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      [[-44, -112], [-36, -104], [-30, -112]].forEach(function (p) { el('circle', { cx: p[0], cy: p[1], r: 2.6, fill: DARK }, g); }); },
    dumont: function (g) { person(g, 0, { noArms: true }); hat(g, 0, 18, 12); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 36, -176);
      el('path', { d: 'M24 -190 L60 -190 M30 -198 L56 -198 M40 -198 L40 -184 M18 -194 L26 -194', stroke: SHADE, 'stroke-width': 3, 'stroke-linecap': 'round' }, g); },
    estiv: function (g) { person(g, 0, { noArms: true }); arm(g, 21, -136, 27, -92); arm(g, -21, -136, -16, -170, SHADE);
      el('ellipse', { cx: -10, cy: -176, rx: 30, ry: 16, fill: SHADE, transform: 'rotate(-12 -10 -176)' }, g); },
    imig: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 30, -88); hat(g, 0, 15, 8);
      el('rect', { x: 20, y: -86, width: 34, height: 26, rx: 4, fill: SHADE }, g); el('path', { d: 'M30 -86 L30 -92 L44 -92 L44 -86', stroke: DARK, 'stroke-width': 2, fill: 'none' }, g); },
    pirata: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -27, -92, SHADE); arm(g, 21, -136, 34, -112);
      el('path', { d: 'M-24 -168 Q0 -196 24 -168 Q0 -176 -24 -168 Z', fill: SHADE }, g); el('path', { d: 'M34 -112 L70 -150', stroke: DARK, 'stroke-width': 3, 'stroke-linecap': 'round' }, g); },
    indig: function (g) { person(g, 0, { noArms: true }); arm(g, 21, -136, 27, -92); arm(g, -21, -136, -34, -124, SHADE);
      for (var a = -60; a <= 60; a += 20) el('ellipse', { cx: 0, cy: -184, rx: 3.5, ry: 14, fill: SHADE, transform: 'rotate(' + a + ' 0 -164)' }, g);
      el('path', { d: 'M-40 -180 Q-62 -124 -40 -66', stroke: DARK, 'stroke-width': 3, fill: 'none' }, g); },
    poeta: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -10, -112, SHADE); arm(g, 21, -136, 10, -112);
      el('path', { d: 'M-22 -122 L0 -114 L22 -122 L22 -100 L0 -94 L-22 -100 Z', fill: SHADE }, g); el('path', { d: 'M0 -114 L0 -94', stroke: DARK, 'stroke-width': 1.5 }, g); },
    caicara: function (g) { person(g, 0, { noArms: true }); arm(g, -21, -136, -16, -110, SHADE); arm(g, 21, -136, 18, -122);
      el('path', { d: 'M-34 -40 L28 -206', stroke: DARK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); el('ellipse', { cx: -36, cy: -34, rx: 7, ry: 20, fill: SHADE, transform: 'rotate(21 -36 -34)' }, g); },
    mar: function (g) { person(g, 0); el('ellipse', { cx: 0, cy: -170, rx: 15, ry: 5, fill: '#d9d3bc' }, g); el('path', { d: 'M-16 -140 L16 -140 L0 -124 Z', fill: SHADE }, g); }
  };

  function base(g) {
    el('polygon', { points: '-60,-26 -46,-38 74,-38 60,-26', fill: '#cfc9b1' }, g);
    el('rect', { x: -60, y: -26, width: 120, height: 26, fill: SHADE }, g);
    el('polygon', { points: '60,-26 74,-38 74,-12 60,0', fill: DARK }, g);
  }

  /* ---------- cena ---------- */
  var defs = el('defs', {}, svg);
  var g1 = el('linearGradient', { id: 'mvSea', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#1d8fa8' }, g1); el('stop', { offset: .45, 'stop-color': '#0a5a73' }, g1); el('stop', { offset: 1, 'stop-color': '#033344' }, g1);
  var g2 = el('linearGradient', { id: 'mvRay', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#bff8ff', 'stop-opacity': .35 }, g2); el('stop', { offset: 1, 'stop-color': '#bff8ff', 'stop-opacity': 0 }, g2);
  var g3 = el('linearGradient', { id: 'mvSand', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#7d8c78' }, g3); el('stop', { offset: 1, 'stop-color': '#3e4f4a' }, g3);

  var cam = el('g', { 'class': 'mvx__cam' }, svg);
  el('rect', { x: -400, y: -400, width: WW + 800, height: SURF + 400, fill: '#9fd8ea' }, cam);           // céu
  el('rect', { x: -400, y: SURF, width: WW + 800, height: WH - SURF + 400, fill: 'url(#mvSea)' }, cam); // mar
  for (var r = 0; r < 7; r++) {
    var rx = 260 + r * 330;
    el('polygon', { points: rx + ',' + SURF + ' ' + (rx + 90) + ',' + SURF + ' ' + (rx + 260) + ',' + (SURF + 900) + ' ' + (rx + 120) + ',' + (SURF + 900), fill: 'url(#mvRay)', 'class': 'mvx__ray' }, cam);
  }
  el('path', { d: 'M-400 ' + SURF + ' Q' + (WW / 4) + ' ' + (SURF - 10) + ' ' + (WW / 2) + ' ' + SURF + ' T ' + (WW + 400) + ' ' + SURF, stroke: '#e9fbff', 'stroke-width': 4, fill: 'none', opacity: .8 }, cam);
  // fundo de areia, com pedrinhas
  el('path', { d: 'M-400 ' + (SAND + 10) + ' Q 600 ' + (SAND - 30) + ' 1200 ' + (SAND + 6) + ' T ' + (WW + 400) + ' ' + (SAND - 4) + ' L ' + (WW + 400) + ' ' + (WH + 400) + ' L -400 ' + (WH + 400) + ' Z', fill: 'url(#mvSand)' }, cam);
  for (var s = 0; s < 40; s++) el('ellipse', { cx: (s * 197) % WW, cy: SAND + 30 + (s * 53) % 150, rx: 8 + (s % 5) * 4, ry: 4 + (s % 3) * 2, fill: '#55655e', opacity: .7 }, cam);
  // Ilha do Mato e costão, à esquerda
  el('path', { d: 'M-400 ' + (SURF - 10) + ' L-400 -60 Q-120 -150 120 -40 Q230 30 250 ' + (SURF - 6) + ' Z', fill: '#2f7d3f' }, cam);
  el('path', { d: 'M-400 ' + SURF + ' L250 ' + SURF + ' Q300 420 280 600 Q340 820 330 980 Q380 1120 420 ' + (SAND + 20) + ' L-400 ' + (SAND + 60) + ' Z', fill: '#3b4b47' }, cam);
  el('path', { d: 'M250 ' + SURF + ' Q300 420 280 600 Q340 820 330 980 Q380 1120 420 ' + (SAND + 20), stroke: '#566a63', 'stroke-width': 10, fill: 'none' }, cam);
  el('text', { x: 20, y: 70, 'class': 'mvx__ilha' }, cam).textContent = 'Ilha do Mato';
  // barco e boia na superfície + cabo de descida
  var boat = el('g', { transform: 'translate(560 ' + (SURF - 8) + ')' }, cam);
  el('path', { d: 'M-90 0 L90 0 L70 26 L-74 26 Z', fill: '#f4f1e8' }, boat); el('rect', { x: -40, y: -36, width: 70, height: 36, rx: 6, fill: '#04384a' }, boat);
  el('rect', { x: -84, y: 8, width: 168, height: 6, fill: '#ff7a1a' }, boat);
  el('circle', { cx: 330, cy: SURF + 4, r: 13, fill: '#ff7a1a' }, cam);
  el('path', { d: 'M330 ' + (SURF + 14) + ' Q420 640 500 ' + (SAND - 40), stroke: '#ffd23f', 'stroke-width': 3, 'stroke-dasharray': '10 8', fill: 'none', opacity: .85 }, cam);

  // esculturas
  var statues = [];
  var order = SK.map(function (v, i) { return i; }).sort(function (a, b) { return SK[a] - SK[b]; });
  order.forEach(function (i) {
    var x = 560 + i * 124, k = (SK[i] - 435) / 93;
    var y = SAND - 28 + k * 70, sc = .9 + k * .22;
    var g = el('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + sc + ')', 'class': 'mvx__st' }, cam);
    el('ellipse', { cx: 6, cy: 2, rx: 78, ry: 10, fill: '#1e2c2a', opacity: .45 }, g);
    base(g); DRAW[KEYS[i]](g);
    el('path', { d: 'M-50 -2 q10 -14 20 0 q10 -12 22 0', stroke: '#6f8f5a', 'stroke-width': 4, fill: 'none', opacity: .8 }, g); // algas
    statues[i] = { x: x, y: y, sc: sc };
  });
  // nomes (por cima de tudo)
  var labels = el('g', { 'class': 'mvx__lbs' }, cam);
  statues.forEach(function (st, i) {
    var ly = st.y - 250 * st.sc - (i % 3) * 44;
    var lg = el('g', { 'class': 'mvx__lb', transform: 'translate(' + st.x + ' ' + ly + ')' }, labels);
    var w = NAMES[i].length * 10.5 + 34;
    el('rect', { x: -w / 2, y: -20, width: w, height: 34, rx: 17, fill: '#02131c', 'fill-opacity': .82, stroke: '#ffd23f', 'stroke-width': 2 }, lg);
    el('text', { x: 0, y: 3, 'text-anchor': 'middle' }, lg).textContent = NAMES[i];
    el('path', { d: 'M0 14 L0 ' + (st.y - ly - 200 * st.sc), stroke: '#ffd23f', 'stroke-width': 1.5, 'stroke-dasharray': '3 4', opacity: .7 }, lg);
    st.lb = lg;
  });
  // peixinhos
  var fish = el('g', { 'class': 'mvx__fish' }, cam);
  [[700, 520], [1300, 760], [1900, 430], [1000, 980], [2150, 900]].forEach(function (p, i) {
    var sch = el('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ')', 'class': 'mvx__school', style: 'animation-delay:' + (-i * 3) + 's' }, fish);
    for (var f = 0; f < 6; f++) {
      var fx = (f % 3) * 34, fy = Math.floor(f / 3) * 22 + (f % 2) * 8;
      el('path', { d: 'M' + fx + ' ' + fy + ' q12 -8 24 0 q-12 8 -24 0 Z M' + fx + ' ' + fy + ' l-9 -6 l0 12 Z', fill: '#cdeff3', opacity: .75 }, sch);
    }
  });
  // mergulhador
  var diver = el('g', { 'class': 'mvx__diver' }, cam);
  var dv = el('g', {}, diver);
  el('rect', { x: -40, y: -24, width: 70, height: 15, rx: 7.5, fill: '#ff7a1a' }, dv);
  el('path', { d: 'M-50 0 Q-20 -15 30 -9 Q48 -6 52 2 Q40 12 0 12 Q-30 12 -50 6 Z', fill: '#0b1f28' }, dv);
  el('path', { d: 'M-50 2 L-86 -4 M-50 6 L-86 12', stroke: '#0b1f28', 'stroke-width': 8, 'stroke-linecap': 'round' }, dv);
  el('path', { d: 'M-86 -4 l-30 -10 l4 15 Z M-86 12 l-30 4 l8 11 Z', fill: '#ffd23f', 'class': 'mvx__fins' }, dv);
  el('path', { d: 'M30 4 L54 18', stroke: '#0b1f28', 'stroke-width': 7, 'stroke-linecap': 'round' }, dv);
  el('circle', { cx: 60, cy: -3, r: 11, fill: '#0b1f28' }, dv);
  el('rect', { x: 62, y: -10, width: 11, height: 8, rx: 2, fill: '#27e4ee' }, dv);
  var bub = el('g', { 'class': 'mvx__bub' }, diver);
  for (var b = 0; b < 4; b++) el('circle', { cx: 58, cy: -20, r: 4 + b, fill: 'none', stroke: '#e9fbff', 'stroke-width': 2, style: 'animation-delay:' + (b * .45) + 's' }, bub);

  /* ---------- câmera + rolagem ---------- */
  var cap = sec.querySelector('.mvx__cap'), depthEl = sec.querySelector('.mvx__depth b'), bar = sec.querySelector('.mvx__bar i');
  var CAPS = [[0, 'Saída de barco da Praia do Guaiúba até a boia, ao lado da Ilha do Mato'], [.12, 'Descida pelo cabo até o fundo, a cerca de 8 metros'],
    [.3, '15 esculturas em tamanho real, a 3 ou 4 metros uma da outra'], [.86, 'Visão geral do museu']];
  var vbw = 1600, VBH = 900;
  function fit() {
    var r = svg.getBoundingClientRect();
    vbw = Math.max(500, VBH * (r.width / Math.max(1, r.height)));
    svg.setAttribute('viewBox', '0 0 ' + vbw.toFixed(0) + ' ' + VBH);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  var lastCap = -1;
  function render(p) {
    var dx, dy, rot;
    var x0 = 330, y0 = SURF + 24, x1 = 500, y1 = SAND - 120, xEnd = 560 + 14 * 124 + 90;
    if (p < .3) { var t = ease(p / .3); dx = lerp(x0, x1, t); dy = lerp(y0, y1, t); rot = lerp(70, 8, t); }
    else { var u = Math.min(1, (p - .3) / .56); dx = lerp(x1, xEnd, u); dy = y1 + Math.sin(u * 18) * 18; rot = Math.cos(u * 18) * 5; }
    diver.setAttribute('transform', 'translate(' + dx.toFixed(1) + ' ' + dy.toFixed(1) + ') rotate(' + rot.toFixed(1) + ')');
    var s0 = Math.min(1.55, Math.max(.72, vbw / 1100)), sF = Math.min(vbw / (WW + 120), VBH / (WH - 60));
    var z = p < .86 ? 0 : ease((p - .86) / .14);
    var s = lerp(s0, sF, z);
    var cx = lerp(dx, WW / 2, z), cy = lerp(dy - 30, WH / 2 + 40, z);
    var hw = vbw / 2 / s, hh = VBH / 2 / s;
    cx = Math.max(Math.min(cx, WW + 200 - hw), -200 + hw);
    cy = Math.max(Math.min(cy, WH + 200 - hh), Math.min(hh - 60, WH / 2));
    cam.setAttribute('transform', 'translate(' + (vbw / 2 - cx * s).toFixed(1) + ' ' + (VBH / 2 - cy * s).toFixed(1) + ') scale(' + s.toFixed(4) + ')');
    statues.forEach(function (st) { st.lb.classList.toggle('on', z > .6 || (p >= .26 && Math.abs(st.x - dx) < (vbw < 900 ? 150 : 230))); });
    var d = Math.max(0, Math.min(8.5, (dy - SURF) / (SAND - 60 - SURF) * 8.5));
    if (depthEl) depthEl.textContent = d.toFixed(1).replace('.', ',');
    if (bar) bar.style.height = (p * 100).toFixed(1) + '%';
    var ci = 0; CAPS.forEach(function (c, i) { if (p >= c[0]) ci = i; });
    if (ci !== lastCap && cap) { cap.textContent = CAPS[ci][1]; lastCap = ci; }
    sec.classList.toggle('is-over', z > .6);
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;
  function progress() {
    var r = sec.getBoundingClientRect(), tot = sec.offsetHeight - window.innerHeight;
    return Math.max(0, Math.min(1, -r.top / Math.max(1, tot)));
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; render(progress()); }); } }
  fit();
  if (reduce) { sec.classList.add('is-static'); render(1); }
  else { render(progress()); window.addEventListener('scroll', onScroll, { passive: true }); }
  window.addEventListener('resize', function () { fit(); render(reduce ? 1 : progress()); });
})();
