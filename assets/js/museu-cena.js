/* Museu Subaquático: mergulho guiado pelo botão.
   O mergulhador está sentado na borda do bote, entra na água rolando de costas (a entrada clássica de mergulho),
   desce e nada de escultura em escultura, na ordem do percurso.
   As esculturas, o bote, o mergulhador e a areia são imagens geradas por código em 3D. A posição delas é ilustrativa. */
(function () {
  var sec = document.getElementById('mergulho');
  if (!sec) return;
  var scene = sec.querySelector('.mvx__scene'), world = sec.querySelector('.mvx__world');
  var diver = sec.querySelector('.mvx__diver'), splash = sec.querySelector('.mvx__splash');
  var capB = sec.querySelector('.mvx__cap b'), capS = sec.querySelector('.mvx__cap span');
  var depthEl = sec.querySelector('.mvx__depth b');
  var btnP = sec.querySelector('.mvx__prev'), btnN = sec.querySelector('.mvx__next'), btnNt = btnN.querySelector('span');
  var count = sec.querySelector('.mvx__count');
  var figs = [].slice.call(sec.querySelectorAll('.mvx__st'));
  var N = figs.length;
  var WW = 1600, WH = 700, TOP = 40, SURF = 70, H1 = 240;              // H1 = altura da escultura mais perto
  var FY = 622, BY = 384, dir = 1;                                    // linha da frente e linha de trás (base das esculturas)
  var ENTRY = { x: 138, y: SURF + 44 };                       // onde ele cai, ao lado do bote (lado da faixa vermelha)
  var sitter = sec.querySelector('.mvx__sitter'), sitImg = sitter && sitter.querySelector('img');

  var P = [], path = [], X0 = 165, X1 = 1490;
  /* roteiro: sobe, vai para a direita, desce, vai para a direita, sobe... (traço contínuo, sem ficar quebrado).
     Algumas vagas trocam de lugar para a ordem seguir esse roteiro: Abraço/Surfista, Estivador/Imigrante e Poeta/Marinheiro */
  var JX = [0, -22, 30, -12, 36, -28, 10, 32, -20, 24, -34, 14, -8, 28, 0];
  var JY = [8, -26, -30, 30, 18, -6, -118, -50, 14, -30, -36, 16, 4, -12, 14];   // Portinari no meio, Santos Dumont mais no fundo
  var SWAP = { 2: 3, 3: 2, 8: 9, 9: 8, 12: 13, 13: 12 };
  /* espaço de areia que aparece na tela: em telas largas as esculturas se espalham mais (sem nunca sair da areia) */
  function range() {
    var w = scene.clientWidth, h = scene.clientHeight;
    if (w < 720 || !h) return [165, 1490];
    var vis = w / Math.min(w / WW, h / WH), L = (WW - vis) / 2, R = WW - L;
    return [Math.round(Math.max(-90, Math.min(165, L + 170))), Math.round(Math.min(1690, Math.max(1490, R - 165)))];
  }
  function layout() {
  var rg = range(); X0 = rg[0]; X1 = rg[1];
  var sp = (X1 - X0) / (1490 - 165);
  P.length = 0;
  figs.forEach(function (f, i) {
    var j = SWAP[i] !== undefined ? SWAP[i] : i;
    var x = X0 + j * (X1 - X0) / (N - 1) + JX[j % 15] * sp;
    var y = (j % 2 === 0 ? FY : BY) + JY[j % 15];
    var t = Math.max(0, Math.min(1, (y - BY) / (FY - BY)));  // 0 atrás, 1 na frente
    var s = .86 + .14 * t;                                   // quase do mesmo tamanho: as de trás só um pouco menores
    var h = H1 * s, w = h * 459 / 493;
    f.style.cssText = 'left:' + (x - w / 2).toFixed(1) + 'px;top:' + (y - h * .93).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;z-index:' + Math.round(y / 10) +
      ';--fog:' + (1 - t).toFixed(2);
    P.push({ x: x, y: y, s: s, h: h, t: t, n: f.querySelector('figcaption').textContent, d: f.getAttribute('data-d') || '' });
  });

  /* cabos: barbante amarrado no canto de cima da base de uma escultura, que desce até a areia e vai até o canto da base da próxima.
     Usa sempre os cantos virados um para o outro (direita/esquerda, frente/fundo) */
  var NS = 'http://www.w3.org/2000/svg', ropes = sec.querySelector('.mvx__ropes');
  var C = { FL: [.294, .859], FR: [.592, .887], BL: [.408, .805], BR: [.706, .833] };
  function corner(p, key) {
    var h = p.h, w = h * 459 / 493, x0 = p.x - w / 2, y0 = p.y - h * .93;
    return [x0 + C[key][0] * w, y0 + C[key][1] * h];
  }
  function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var a in attrs) e.setAttribute(a, attrs[a]); ropes.appendChild(e); return e; }
  if (ropes) ropes.innerHTML = '';
  if (ropes) for (var i = 0; i < N - 1; i++) {
    var A = P[i], B = P[i + 1], back = B.y < A.y - 25, front = B.y > A.y + 25, right = B.x >= A.x;
    var ka = (back ? 'B' : 'F') + (right ? 'R' : 'L'), kb = (front ? 'B' : 'F') + (right ? 'L' : 'R');
    if (!back && !front) { ka = 'F' + (right ? 'R' : 'L'); kb = 'F' + (right ? 'L' : 'R'); }
    var a = corner(A, ka), b = corner(B, kb);
    var gA = .084 * A.h, gB = .084 * B.h, vx = b[0] - a[0], vy = b[1] - a[1], L = Math.sqrt(vx * vx + vy * vy), nx = -vy / L, ny = vx / L;
    var sw = (i % 2 ? 1 : -1) * Math.min(14, L * .08);          // leve curva, como corda solta deitada na areia
    var a1 = [a[0] + vx * .07, a[1] + vy * .07 + gA], b1 = [b[0] - vx * .07, b[1] - vy * .07 + gB];
    var c1 = [a[0] + vx * .38 + nx * sw, a[1] + vy * .38 + ny * sw + gA], c2 = [a[0] + vx * .62 - nx * sw, a[1] + vy * .62 - ny * sw + gB];
    var f = function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
    var d = 'M' + f(a) + 'Q' + f([a[0], a[1] + gA * .9]) + ' ' + f(a1) + 'C' + f(c1) + ' ' + f(c2) + ' ' + f(b1) + 'Q' + f([b[0], b[1] + gB * .9]) + ' ' + f(b);
    var w = .9 + (A.t + B.t) / 2 * .8;
    el('path', { d: d, 'class': 'mvx__rsh', 'stroke-width': (w * 3).toFixed(2), transform: 'translate(0 2.2)' });
    el('path', { d: d, 'class': 'mvx__rl', 'stroke-width': w.toFixed(2) });
    el('path', { d: d, 'class': 'mvx__rhl', 'stroke-width': (w * .35).toFixed(2), transform: 'translate(0 -.35)' });
  }

  /* caminho do mergulhador: ponto onde caiu na água → cabo → acima de cada escultura */
  path.length = 0;
  path.push({ x: ENTRY.x, y: ENTRY.y, s: .78, dep: 0, z: 85 }, { x: Math.min(205, P[0].x + 40), y: 380, s: .88, dep: 4.8, z: 70 });
  P.forEach(function (p) { path.push({ x: p.x - 200 * p.s * .5, y: p.y - p.h * .6, s: p.s * .9, dep: 8.5, z: Math.round(p.y / 10) + 1 }); });
  if (typeof orbit === 'function') orbit();
  }
  layout();

  function cr(p0, p1, p2, p3, t) {   // Catmull-Rom: curva suave passando pelos pontos
    var t2 = t * t, t3 = t2 * t;
    return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }
  function at(u) {
    var i = Math.max(0, Math.min(path.length - 2, Math.floor(u))), t = Math.min(1, u - i);
    var a = path[Math.max(0, i - 1)], b = path[i], c = path[i + 1], e = path[Math.min(path.length - 1, i + 2)];
    var lift = i >= 1 ? Math.sin(t * Math.PI) * -22 : 0;
    return { x: cr(a.x, b.x, c.x, e.x, t), y: cr(a.y, b.y, c.y, e.y, t) + lift, s: b.s + (c.s - b.s) * t, dep: b.dep + (c.dep - b.dep) * t, z: t < .5 ? b.z : c.z };
  }

  var k = 1, vw = 0, vh = 0;
  function fit() {
    vw = scene.clientWidth; vh = scene.clientHeight;
    k = vw < 720 ? vh / WH : Math.min(vw / WW, vh / WH);
  }
  function camera(x) {
    var tx = (vw - WW * k) / 2, ty = (vh - WH * k) / 2 + TOP * k;
    if (WW * k > vw + 1) tx = Math.max(vw - WW * k, Math.min(0, vw / 2 - x * k));
    world.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
  }
  var lastDep = '';
  function setDepth(v) { var t = Math.max(0, v).toFixed(1).replace('.', ','); if (t !== lastDep) { depthEl.textContent = t; lastDep = t; } }
  var dFace = 1, dAng = 0, tFace = 1, tAng = 0, last = null, smooth = 0;
  /* lado da escultura onde ele para: indo para a frente fica à esquerda dela; voltando, para do lado direito, olhando para ela */
  var off = 0, offA = 0, offB = 0, uA = 0, uB = 0, restFace = 1;
  function offAt(v) { return uB === uA ? offB : offA + (offB - offA) * Math.max(0, Math.min(1, (v - uA) / (uB - uA))); }
  function place(x, y, s, face, ang, z) {
    last = [x, y, s, z]; tFace = face; tAng = ang;
    if (!smooth) { dFace = face; dAng = ang; }
    paint();
  }
  function paint() {
    var x = last[0], y = last[1], s = last[2], z = last[3], face = dFace, ang = dAng;
    var dw = 200 * s;
    diver.style.width = dw.toFixed(1) + 'px';
    diver.style.zIndex = z;
    diver.style.transform = 'translate(' + (x - dw / 2).toFixed(1) + 'px,' + (y - dw * .18).toFixed(1) + 'px) scaleX(' + face + ') rotate(' + ang.toFixed(1) + 'deg)';
    camera(x);
  }
  /* o mergulhador vira e inclina aos poucos (sem trancos) */
  var spin = 0;
  function settle() {
    if (spin) return;
    (function tick() {
      dFace += (tFace - dFace) * .12; dAng += (tAng - dAng) * .12;
      if (Math.abs(dFace) < .12) dFace = dFace < 0 ? -.12 : .12;   // não fica "chapado" na virada
      paint();
      if (Math.abs(tFace - dFace) > .01 || Math.abs(tAng - dAng) > .2) spin = requestAnimationFrame(function () { spin = 0; tick(); });
      else { dFace = tFace; dAng = tAng; paint(); spin = 0; }
    })();
  }

  var u = 0, step = 0, anim = null, onBoat = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* sentado na borda do bote, de costas para a água */
  /* sentado no tubo do bote (lado da faixa vermelha), de costas para o mar e para nós: vemos o cilindro.
     Na entrada ele tomba de costas, para a frente da cena, cai na água e só então vira para a primeira escultura */
  function drawBoat(t) {           // t: 0 sentado … 1 dentro d'água
    var e = t * t * (3 - 2 * t);
    if (sitImg) {
      sitImg.style.transform = 'perspective(240px) translateY(' + (34 * e).toFixed(1) + 'px) rotateX(' + (-110 * Math.min(1, e / .7)).toFixed(1) + 'deg)';
      sitImg.style.opacity = t < .62 ? 1 : Math.max(0, 1 - (t - .62) / .2).toFixed(2);
      sitter.style.visibility = t >= 1 ? 'hidden' : 'visible';
    }
    /* troca de postura sem sumir: enquanto ele cai, o mesmo mergulhador aparece já dentro d'água, de cabeça para baixo,
       no ponto onde o corpo caiu, e vai se endireitando até nadar */
    var k2 = Math.max(0, Math.min(1, (t - .55) / .2));
    diver.style.opacity = t >= 1 ? '' : k2.toFixed(2);
    var w = Math.max(0, (t - .55) / .45);
    smooth = 0; place(ENTRY.x - 2 * (1 - w), 86 + (ENTRY.y - 86) * w, .78, 1, 88 - 28 * w, 85);
    setDepth(0);
  }
  /* voltando ao bote: chega bem perto da lateral, sobe pelo bordo e senta de novo */
  function climb(done) {
    var t0 = performance.now(), D = 1500, a0 = dAng, x0 = last ? last[0] : ENTRY.x, y0 = last ? last[1] : ENTRY.y;
    if (anim) cancelAnimationFrame(anim.id);
    anim = { id: 0 };
    (function tick(now) {
      var t = Math.min(1, (now - t0) / D), e = t * t * (3 - 2 * t);
      var m1 = Math.min(1, e / .7);                                  // sobe de pé, encostado no tubo
      smooth = 0; place(x0 + (ENTRY.x - x0) * m1, y0 + (62 - y0) * m1, .78, 1, a0 + (-82 - a0) * m1, 85);
      diver.style.opacity = t < .6 ? '' : Math.max(0, 1 - (t - .6) / .25).toFixed(2);
      if (sitter) {
        var k = Math.max(0, Math.min(1, (t - .55) / .3));
        sitter.style.visibility = 'visible';
        sitImg.style.opacity = k.toFixed(2);
        sitImg.style.transform = 'perspective(240px) translateY(' + (10 * (1 - k)).toFixed(1) + 'px) rotateX(0deg)';
      }
      setDepth(0);
      if (t < 1) anim.id = requestAnimationFrame(tick);
      else { anim = null; done(); }
    })(t0);
  }
  function draw() {
    var u1 = Math.min(path.length - 1, u + .02), u0 = Math.max(0, u - .02);
    var p = at(u), q = at(u1), r0 = at(u0);
    var dx = (q.x + offAt(u1)) - (r0.x + offAt(u0)), dy = q.y - r0.y;
    dx *= dir; dy *= dir;                                    // voltando: o movimento é ao contrário, ele nada de frente
    var face = anim ? (dx < -1.5 ? -1 : dx > 1.5 ? 1 : tFace) : restFace;   // parado, continua olhando para a escultura (sem girar)
    var ang = anim ? Math.max(-55, Math.min(70, Math.atan2(dy, Math.abs(dx) + .001) * 57.3)) : 0;
    smooth = 1; place(p.x + offAt(u), p.y, p.s, face, ang, p.z); settle();
    diver.style.opacity = ''; if (sitter) sitter.style.visibility = 'hidden';
    setDepth(p.dep);
  }

  function label() {
    figs.forEach(function (f, i) { f.classList.toggle('on', i === step - 1); f.classList.toggle('seen', i < step - 1); });
    if (step === 0) { capB.textContent = 'No bote'; capS.textContent = 'Clique em Mergulhar: o mergulhador cai de costas pela lateral do bote e desce até as esculturas.'; }
    else { capB.textContent = step + '. ' + P[step - 1].n; capS.textContent = P[step - 1].d; }
    count.textContent = step + ' / ' + N;
    btnP.disabled = step === 0;
    btnNt.textContent = step === 0 ? 'Mergulhar' : step === N ? 'Quero visitar' : 'Próxima escultura';
    sec.classList.toggle('is-end', step === N);
  }

  function tween(from, to, dur, done) {
    var t0 = performance.now();
    if (anim) cancelAnimationFrame(anim.id);
    anim = { id: 0 }; dir = to < from ? -1 : 1;
    var n = Math.round(to) - 1;                                 // escultura de destino (0 = bote)
    offA = offAt(u); uA = from; uB = to; offB = dir < 0 && n >= 1 ? 200 * P[n - 1].s : 0;
    restFace = dir < 0 && n >= 1 ? -1 : 1;
    (function tick(now) {
      var t = Math.min(1, (now - t0) / dur), e = .5 - Math.cos(t * Math.PI) / 2;
      u = from + (to - from) * e;
      draw();
      if (t < 1) anim.id = requestAnimationFrame(tick);
      else { anim = null; draw(); if (done) done(); }
    })(t0);
  }
  function roll(done) {             // entrada de costas, com respingo
    var t0 = performance.now(), D = 1000;
    if (anim) cancelAnimationFrame(anim.id);
    anim = { id: 0 };
    (function tick(now) {
      var t = Math.min(1, (now - t0) / D);
      drawBoat(t);
      if (t > .6 && !splash.classList.contains('go')) { void splash.offsetWidth; splash.classList.add('go'); }
      if (t < 1) anim.id = requestAnimationFrame(tick);
      else { anim = null; onBoat = false; done(); }
    })(t0);
  }

  function go(n) {
    n = Math.max(0, Math.min(N, n));
    if (n === step && !anim) return;
    var from = u, to = n === 0 ? 0 : n + 1;
    capB.textContent = n === 0 ? 'Subindo' : onBoat ? 'Entrada de costas' : 'Nadando até';
    capS.textContent = n === 0 ? 'De volta ao bote' : P[n - 1].n;
    step = n;
    figs.forEach(function (f) { f.classList.remove('on'); });
    sec.classList.add('is-used');
    if (reduce) { dir = to < from ? -1 : 1; offA = offB = dir < 0 && n >= 1 ? 200 * P[n - 1].s : 0; uA = uB = to; restFace = offB ? -1 : 1; u = to; onBoat = n === 0; anim = null; if (onBoat) drawBoat(0); else draw(); label(); return; }
    var dist = Math.abs(to - from), dur = Math.min(4200, 1100 * Math.pow(Math.max(dist, .3), .55));
    if (onBoat && n > 0) {
      if (anim) return;              // já está entrando na água
      splash.classList.remove('go');
      roll(function () { u = 0; tween(0, uOf(step), Math.min(4200, 1100 * Math.pow(uOf(step), .55)), label); });
      return;
    }
    if (n === 0) { tween(from, 0, dur, function () { climb(function () { onBoat = true; restFace = 1; drawBoat(0); label(); }); }); return; }
    tween(from, to, dur, label);
  }
  function uOf(n) { return n === 0 ? 0 : n + 1; }

  btnN.addEventListener('click', function () {
    if (step === N && !anim) { var c = document.getElementById('como'); if (c) c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    go(step + 1);
  });
  btnP.addEventListener('click', function () { go(step - 1); });
  /* clicar no bote (ou no mergulhador sentado) traz o mergulhador de volta para o bote */
  [sec.querySelector('.mvx__boat'), sec.querySelector('.mvx__crew'), sitter].forEach(function (b) { if (b) b.addEventListener('click', function () { if (!onBoat) go(0); }); });
  figs.forEach(function (f, i) { f.addEventListener('click', function () { go(i + 1); }); });

  /* setas do teclado quando a cena está na tela */
  var inView = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting && es[0].intersectionRatio > .5; }, { threshold: [0, .5, 1] }).observe(scene);
  document.addEventListener('keydown', function (e) {
    if (!inView || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    if (e.key === 'ArrowRight' && step < N) { e.preventDefault(); go(step + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(step - 1); }
  });
  /* arrastar com o dedo no celular */
  var x0 = null;
  scene.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  scene.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50 && (step < N || dx > 0)) go(step + (dx < 0 ? 1 : -1)); x0 = null; });

  /* vida marinha: uma tartaruga passando lá em cima e poucos peixes rodeando o museu */
  var turtle = sec.querySelector('.mvx__turtle'), fishes = [].slice.call(sec.querySelectorAll('.mvx__fish'));
  /* cada um dá a volta completa no museu, devagar e sempre de frente (uma elipse em volta das esculturas:
     a parte de trás passa atrás delas, a parte da frente passa na frente) */
  var F = fishes.map(function (el, i) {
    var prata = el.src.indexOf('prata') > 0;
    var o = { el: el, w: prata ? 54 : 44, cx: 820, cy: [440, 420, 455, 430, 410][i % 5], rx: 720, ry: [200, 175, 215, 190, 165][i % 5], kx: [40, 70, 20, 55, 85][i % 5],
      th: .4 + i * 2 * Math.PI / 5, sp: .07, f: 1 };                // espaçados, todos na mesma velocidade lenta
    o.f = -Math.sin(o.th) >= 0 ? 1 : -1; el.style.width = o.w + 'px'; return o;
  });
  var T = { el: turtle, th: 3.9, sp: .04, cx: 800, cy: 252, rx: 820, ry: 140, kx: 100, w: 116, f: 1 };
  function orbit() {               // a volta acompanha o espaço ocupado pelas esculturas
    if (!F || !T) return;
    var cx = (X0 + X1) / 2, half = (X1 - X0) / 2;
    F.forEach(function (o) { o.cx = cx; o.rx = half + o.kx; });
    T.cx = cx; T.rx = half + T.kx;
  }
  orbit();
  function swim(o, dt, now, base) {
    o.th += o.sp * dt;
    var x = o.cx + o.rx * Math.cos(o.th), y = o.cy + o.ry * Math.sin(o.th);
    var vx = -Math.sin(o.th), vy = Math.cos(o.th) * o.ry / o.rx;
    o.f = vx >= 0 ? 1 : -1;                                                           // chegou na ponta: vira de uma vez e volta
    var depth = (Math.sin(o.th) + 1) / 2, sc = .78 + .22 * depth;                     // atrás fica menor, na frente maior
    var tilt = Math.max(-8, Math.min(8, Math.atan2(vy, Math.abs(vx) + .15) * 57.3 * .4));
    o.el.style.transform = 'translate(' + (x - o.w / 2).toFixed(1) + 'px,' + (y - o.w * .3).toFixed(1) + 'px) scale(' + (o.f * sc).toFixed(3) + ',' + sc.toFixed(3) + ') rotate(' + tilt.toFixed(1) + 'deg)';
    o.el.style.zIndex = depth > .55 ? 92 : base;
  }
  var lt = 0;
  function life(now) {
    var dt = Math.min(.05, lt ? (now - lt) / 1000 : 0); lt = now;
    F.forEach(function (o) { swim(o, dt, now, 2); });
    swim(T, dt, now, 3);
    if (lifeOn) requestAnimationFrame(life);
  }
  var lifeOn = false;
  turtle.style.width = T.w + 'px';
  if (reduce) { life(0); }
  else if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    var on = es[0].isIntersecting; if (on && !lifeOn) { lifeOn = true; lt = 0; requestAnimationFrame(life); } else if (!on) lifeOn = false;
  }).observe(scene);
  else { lifeOn = true; requestAnimationFrame(life); }

  fit(); drawBoat(0); label();
  window.addEventListener('resize', function () {
    var rg = range(); if (Math.abs(rg[0] - X0) > 15 || Math.abs(rg[1] - X1) > 15) layout();
    fit(); if (onBoat && !anim) drawBoat(0); else draw();
  });
})();
