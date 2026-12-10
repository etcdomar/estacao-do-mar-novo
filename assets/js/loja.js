document.querySelectorAll('.lj-sw').forEach(function(g){
  var img=g.closest('.lj-c').querySelector('.lj-c__img img');
  g.addEventListener('click',function(e){
    var b=e.target.closest('.lj-sw__b');if(!b)return;
    g.querySelectorAll('.lj-sw__b').forEach(function(x){x.classList.toggle('is-on',x===b)});
    img.src=b.dataset.src;img.alt=img.alt.split(' — ')[0]+' — '+b.title;
  });
});
document.querySelectorAll('.lj-sz').forEach(function(g){
  var c=g.closest('.lj-c'),img=c.querySelector('.lj-c__img img'),s=c.querySelector('.lj-pr s'),f=c.querySelector('.lj-pr b');
  g.addEventListener('click',function(e){
    var b=e.target.closest('.lj-sz__b');if(!b)return;
    g.querySelectorAll('.lj-sz__b').forEach(function(x){x.classList.toggle('is-on',x===b)});
    img.src=b.dataset.src;s.textContent=b.dataset.p;f.textContent=b.dataset.f;
  });
});
