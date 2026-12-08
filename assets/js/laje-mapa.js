/* Laje de Santos: mapa ilustrado dos pontos de mergulho.
   x/y = posição em % dentro do mapa. Profundidade e nível conforme o mapa de referência da Estação.
   Descrições: fontes públicas (Jornada Sub, ABVC Santos/Parque, Wikipédia). Onde não achamos
   descrição confiável, d fica vazio e o balão mostra só profundidade e nível. */
(function () {
  var P = [
    { n: 'Calhaus', s: 'l', x: 46.6, y: 15.5, z: '8 – 26 m', l: 2,
      d: 'Formação rochosa a cerca de 2 milhas da Laje, com cardumes, tartarugas e lagostas.' },
    { n: 'Calhaus “lado de fora”', s: 'r', x: 53.3, y: 13.8, z: '8 – 42 m', l: 3,
      d: 'O lado externo dos Calhaus, mais fundo, com lajes e blocos de pedra. Chance de peixes maiores e cardumes passando. Pode ter correnteza.' },
    { n: 'Túnel dos Calhaus', s: 'r', x: 51.9, y: 18.3, z: '8 – 18 m', l: 2,
      d: 'Uma passagem em forma de “U” com um arco no centro. A profundidade varia bastante, então pede bom controle de flutuabilidade e mar calmo.' },
    { n: 'Ponta Leste', s: 'tl', x: 30.6, y: 46.0, z: '6 – 30 m', l: 1,
      d: 'No caminho até o fundo é comum ver raias, garoupas grandes e, às vezes, até o mero. Perto da superfície, muitas tartarugas e cardumes.' },
    { n: 'Boca da Baleia', s: 'r', x: 33.3, y: 44.8, z: '6 – 35 m', l: 2,
      d: 'Uma fenda de cerca de 50 m na rocha, cheia de peixes, cardumes e tartarugas. Pode ter muita ondulação, por isso só é feito com o mar em ótimas condições.' },
    { n: 'Naufrágio do Moréia', s: 'r', x: 32, y: 51.6, z: '15 – 22 m', l: 1, wreck: true,
      d: 'Barco de pesca de ferro com cerca de 15 m, afundado em 1995 para virar recife artificial. Coberto de anêmonas e gorgônias, com garoupas, sargos e salemas. Não se entra na estrutura.' },
    { n: 'Parcel do Brilhante', s: 'b', x: 15.6, y: 51.9, z: '14 – 35 m', l: 3, d: 'Parcel afastado da Laje, ainda não visitamos este ponto, mas em breve faremos expedições de exploração (modo ‘the search’) para este ponto de mergulho.' },
    { n: 'Parcel do Bandolim', s: 'r', x: 10.2, y: 68.7, z: '26 – 37 m', l: 3, d: 'Parcel afastado da Laje, ainda não visitamos este ponto, mas em breve faremos expedições de exploração (modo ‘the search’) para este ponto de mergulho.' },
    { n: 'Paredão', s: 'r', x: 58.1, y: 55.2, z: 'até 35 m', l: 2,
      d: 'Uma parede quase vertical, com o topo raso e o fundo passando dos 35 m. Por volta dos 16 m, uma fenda serve de abrigo para os peixes. Mergulho à deriva, com tartarugas e cardumes.' },
    { n: 'Portinho', s: 'b', x: 47.2, y: 66.8, z: '6 – 21 m', l: 1,
      d: 'A parte mais abrigada da Laje, onde os barcos ficam. Pedras e recifes descendo até o fundo de areia, navegação fácil e tartarugas por perto. Ideal para quem está começando.' },
    { n: 'Parcel das Âncoras', s: 'l', x: 62.3, y: 86.6, z: '24 – 42 m', l: 2,
      d: 'Formação rochosa cheia de âncoras de pesca perdidas, com garoupas grandes e cardumes. Fora da proteção da ilha, pode ter correnteza: para mergulhadores experientes.' },
    { n: 'Piscinas', s: 't', x: 73.8, y: 82.4, z: 'até 35 m', l: 2,
      d: 'Começa raso e passa dos 35 m. Um dos pontos com mais cardumes e tartarugas, mas pede boa orientação debaixo d’água e pode ter correnteza.' },
    { n: 'Parcel Novo', s: 'l', x: 90.8, y: 54.9, z: '26 – 45 m', l: 3,
      d: 'Começa por volta dos 26 m e passa dos 40 m, sem abrigo e com correnteza. Pouco mergulhado, só para mergulhadores muito experientes.' },
    { n: 'Parcel de Sudoeste', s: 'r', x: 90.8, y: 81.3, z: '7 – 42 m', l: 3,
      d: 'A cerca de 400 m da Laje, começa raso e chega aos 42 m. A navegação é mais simples, mas depende de boas condições de mar.' }
  ];
  var LV = { 1: 'Nível 1', 2: 'Nível 2', 3: 'Nível 3' };

  var box = document.getElementById('ljMap');
  if (!box) return;
  var layer = box.querySelector('.ljm__pts');
  var tip = box.querySelector('.ljm__tip');
  layer.innerHTML = P.map(function (p, i) {
    return '<button type="button" class="ljm__pt ljm__pt--l' + p.l + ' ljm__pt--' + (p.s || 'r') + '" style="left:calc(var(--ox) + ' + p.x + '% * var(--sx));top:' + p.y + '%" data-i="' + i + '" aria-label="' + p.n + ', ' + p.z + ', ' + LV[p.l] + '">' +
      '<span class="ljm__flag" aria-hidden="true"></span><span class="ljm__lb" aria-hidden="true">' + p.n + '</span></button>';
  }).join('');

  var cur = -1;
  function show(i) {
    var p = P[i], b = layer.children[i];
    [].forEach.call(layer.children, function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-expanded', x === b ? 'true' : 'false'); });
    tip.innerHTML = '<button type="button" class="ljm__x" aria-label="Fechar">&times;</button>' +
      '<p class="ljm__tn">' + p.n + '</p>' +
      '<p class="ljm__tm"><span>' + p.z + '</span><span class="ljm__lv ljm__lv--' + p.l + '">' + LV[p.l] + '</span></p>' +
      (p.d ? '<p class="ljm__td">' + p.d + '</p>' : '');
    tip.hidden = false;
    // posiciona o balão ao lado do ponto, sem sair do mapa
    var bw = box.clientWidth, bh = box.clientHeight;
    var el = box.querySelector('.ljm__pt[data-i="' + i + '"]'), px = el ? el.offsetLeft : p.x / 100 * bw, py = el ? el.offsetTop : p.y / 100 * bh;
    var tw = tip.offsetWidth, th = tip.offsetHeight, gap = 18;
    var left, top;
    box.style.marginBottom = '';
    if (bw < 600) {                                                                // celular: balão logo abaixo do mapa
      tip.style.left = '0px'; tip.style.top = (bh + 10) + 'px';
      box.style.marginBottom = (th + 20) + 'px';
      tip.querySelector('.ljm__x').addEventListener('click', hide);
      cur = i; return;
    }
    if (px + gap + tw <= bw - 8) { left = px + gap; top = py - th / 2; }          // à direita do ponto
    else if (px - gap - tw >= 8) { left = px - gap - tw; top = py - th / 2; }     // à esquerda
    else {                                                                         // tela estreita: abaixo ou acima
      left = Math.max(8, Math.min(bw - tw - 8, px - tw / 2));
      top = (py + gap + th <= bh - 8) ? py + gap : py - gap - th;
    }
    top = Math.max(8, Math.min(bh - th - 8, top));
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    tip.querySelector('.ljm__x').addEventListener('click', hide);
    cur = i;
  }
  function hide() {
    tip.hidden = true; cur = -1; box.style.marginBottom = '';
    [].forEach.call(layer.children, function (x) { x.classList.remove('is-on'); x.setAttribute('aria-expanded', 'false'); });
  }
  layer.addEventListener('click', function (e) {
    var b = e.target.closest('.ljm__pt'); if (!b) return;
    var i = +b.getAttribute('data-i');
    if (i === cur) hide(); else show(i);
    e.stopPropagation();
  });
  box.addEventListener('click', function (e) { if (!e.target.closest('.ljm__tip')) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur > -1) hide(); });
  window.addEventListener('resize', function () { if (cur > -1) show(cur); });
})();
