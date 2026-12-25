/* Parte alta delle pagine struttura: menu, carosello, pannello recensioni */
(function(){
  var h=document.querySelector('.site-header'), b=document.querySelector('.nav-toggle');
  h.classList.add('js-nav');
  b.addEventListener('click',function(){
    var open=h.classList.toggle('nav-open');
    b.setAttribute('aria-expanded',open);
  });
})();

(function(){
  var box=document.querySelector('.top-carosello'), list=box.querySelector('.car-lista'),
      btns=box.querySelectorAll('.car-freccia'), live=box.querySelector('[aria-live]'), n=list.children.length, cur=0, fermo=0;
  var calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i){
    cur=Math.max(0,Math.min(n-1,i));
    fermo=Date.now()+700; /* finche' scorre da solo, conta la recensione scelta */
    list.scrollTo({left:cur*list.clientWidth, behavior:calm?'auto':'smooth'});
    update();
  }
  function update(){ btns[0].disabled=cur===0; btns[1].disabled=cur===n-1; }
  btns.forEach(function(b){ b.addEventListener('click',function(){
    go(cur+Number(b.dataset.dir));
    live.textContent=list.children[cur].textContent.trim();
  }); });
  list.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){ e.preventDefault(); go(cur+(e.key==='ArrowRight'?1:-1)); }
  });
  var t;
  function leggi(){ cur=Math.round(list.scrollLeft/list.clientWidth); update(); }
  list.addEventListener('scroll',function(){ clearTimeout(t); t=setTimeout(leggi,Math.max(120,fermo-Date.now())); });
  list.addEventListener('pointerdown',function(){ fermo=0; });
  window.addEventListener('resize',function(){ list.scrollTo({left:cur*list.clientWidth, behavior:'auto'}); });
})();

(function(){
  var p=document.querySelector('.rec-pannello'), apri=document.querySelector('.rec-apri');
  function open(){ p.showModal(); p.querySelector('.rec-corpo').scrollTop=0; }
  apri.addEventListener('click',open);
  document.querySelector('.car-lista').addEventListener('click',function(e){ if(e.target.closest('blockquote')) open(); });
  p.querySelector('.rec-chiudi').addEventListener('click',function(){ p.close(); });
  p.addEventListener('click',function(e){ if(e.target===p) p.close(); });
})();
