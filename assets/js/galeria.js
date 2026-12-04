/* Galeria de vídeos do Instagram @etcdomar

   ATUALIZAÇÃO AUTOMÁTICA:
   Cole em FEED o endereço do feed JSON do Behold (behold.so) ligado à conta
   @etcdomar. Com o FEED preenchido, a galeria mostra sozinha os vídeos mais
   recentes do Instagram, e cada vídeo novo publicado aparece aqui também.

   Enquanto o FEED estiver vazio (ou se ele falhar), a galeria usa a lista fixa
   abaixo. Para acrescentar um vídeo à mão: copie o código do link do reel
   (instagram.com/reel/CODIGO/), salve a capa em assets/img/ig/CODIGO.webp e
   acrescente uma linha na lista (os mais novos primeiro). */
(function () {
  var FEED = '';

  var V = [
    { c: 'Dgf8GkKBJTk', t: 'Nossa parceria com a Unifesp' },
    { c: 'DgISAZohX1X', t: 'Curso Open Water: mergulhe no mundo todo' },
    { c: 'DfnSggHBpe0', t: 'A tartaruga de Noronha' },
    { c: 'DfaqATpTPuf', t: 'Mergulho científico em Noronha' },
    { c: 'DdrnSW3TBr-', t: 'O mergulho na revista 92 anos Guarujá' },
    { c: 'DcjmH69BzD1', t: 'Topa esse rolê subaquático?' },
    { c: 'Dcb3ugGhBen', t: 'Curso de mergulho em pousada pé na areia' },
    { c: 'DbWdHD2BBjS', t: 'O peixe-papagaio e seu casulo de muco' },
    { c: 'DbN3zuvBsa6', t: 'Memórias de Abrolhos · Episódio 2' },
    { c: 'DaoDb-bhRA4', t: 'Memórias de Abrolhos · Episódio 1' },
    { c: 'DaUoKg7zxic', t: 'Preparativos para Abrolhos' },
    { c: 'DYF2XjxTGOf', t: 'Mergulhar com seu filho não tem preço' }
  ].map(function (v) { v.img = 'assets/img/ig/' + v.c + '.webp'; return v; });

  var grid = document.getElementById('igGrid');
  if (!grid) return;
  var play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render() {
    grid.innerHTML = V.map(function (v, i) {
      return '<li class="igc"><button type="button" class="igc__b" data-i="' + i + '" aria-label="Assistir: ' + esc(v.t) + '">' +
        '<img src="' + esc(v.img) + '" alt="" loading="lazy" decoding="async" width="540" height="960">' +
        '<span class="igc__p">' + play + '</span><span class="igc__t">' + esc(v.t) + '</span></button></li>';
    }).join('');
  }

  // título curto a partir da legenda do post
  function titulo(cap) {
    var t = String(cap || '').split('\n')[0].replace(/#\S+/g, '').trim();
    if (t.length > 70) t = t.slice(0, 67).replace(/\s+\S*$/, '') + '…';
    return t || 'Vídeo da Estação do Mar';
  }
  function fromFeed(data) {
    var posts = Array.isArray(data) ? data : (data && data.posts) || [];
    var out = [];
    posts.forEach(function (p) {
      if (p.mediaType !== 'VIDEO' && !p.isReel) return;
      var m = /\/(reel|p|tv)\/([^/?#]+)/.exec(p.permalink || '');
      if (!m) return;
      var img = (p.sizes && p.sizes.medium && p.sizes.medium.mediaUrl) || p.thumbnailUrl;
      if (!img) return;
      out.push({ c: m[2], t: titulo(p.prunedCaption || p.caption), img: img });
    });
    return out;
  }

  render();
  if (FEED && window.fetch) {
    fetch(FEED).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var list = d && fromFeed(d);
      if (list && list.length) { V = list; render(); }
    }).catch(function () { /* mantém a lista fixa */ });
  }

  // player (modal com o vídeo do Instagram)
  var dlg = document.getElementById('igModal');
  var frame = dlg.querySelector('.igm__f');
  var ttl = dlg.querySelector('.igm__t');
  var link = dlg.querySelector('.igm__open');
  var cur = 0, last = null;
  function open(i) {
    cur = i; var v = V[i];
    frame.innerHTML = '<iframe src="https://www.instagram.com/reel/' + encodeURIComponent(v.c) + '/embed/" title="' + esc(v.t) + '" allow="autoplay; encrypted-media; picture-in-picture; clipboard-write" allowfullscreen loading="lazy"></iframe>';
    ttl.textContent = v.t;
    link.href = 'https://www.instagram.com/reel/' + encodeURIComponent(v.c) + '/';
    if (!dlg.open) { last = document.activeElement; dlg.showModal(); document.documentElement.classList.add('ig-lock'); }
  }
  function close() { dlg.close(); }
  dlg.addEventListener('close', function () { frame.innerHTML = ''; document.documentElement.classList.remove('ig-lock'); if (last) last.focus(); });
  function step(d) { open((cur + d + V.length) % V.length); }
  grid.addEventListener('click', function (e) { var b = e.target.closest('.igc__b'); if (b) open(+b.getAttribute('data-i')); });
  dlg.querySelector('.igm__x').addEventListener('click', close);
  dlg.querySelector('.igm__prev').addEventListener('click', function () { step(-1); });
  dlg.querySelector('.igm__next').addEventListener('click', function () { step(1); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
})();
