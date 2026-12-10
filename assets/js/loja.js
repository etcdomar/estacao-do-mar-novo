document.querySelectorAll('.lj-sw').forEach(function(g){
  var img=g.closest('.lj-c').querySelector('.lj-c__img img');
  g.addEventListener('click',function(e){
    var b=e.target.closest('.lj-sw__b');if(!b)return;
    g.querySelectorAll('.lj-sw__b').forEach(function(x){x.classList.toggle('is-on',x===b)});
    img.src=b.dataset.src;img.alt=img.alt.split(' — ')[0]+' — '+b.title;
  });
});
