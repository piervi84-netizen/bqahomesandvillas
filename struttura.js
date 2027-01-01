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

/* Date in alto: compilano il messaggio WhatsApp. Sono facoltative; senza JavaScript il pulsante funziona lo stesso. */
(function(){
  var wa=document.querySelector('.top-wa'), a=document.getElementById('top-arrivo'), p=document.getElementById('top-partenza'),
      o=document.getElementById('top-ospiti'), err=document.querySelector('.top-date-errore');
  if(!wa||!a) return;
  var base=wa.href, lang=document.documentElement.lang.slice(0,2);
  function iso(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function giorno(v,piu){ var x=v.split('-'); return new Date(+x[0],x[1]-1,+x[2]+(piu||0)); }
  function testo(v){ return giorno(v).toLocaleDateString(lang==='en'?'en-GB':lang,{day:'numeric',month:'long',year:'numeric'}); }
  function nome(el){ return el.parentNode.firstChild.textContent.trim(); }
  function valide(){ return !(a.value&&p.value&&p.value<=a.value); }
  function aggiorna(){
    a.min=iso(new Date());
    p.min=iso(giorno(a.value||a.min,1));
    var m='';
    if(a.value) m+='\n'+nome(a)+': '+testo(a.value);
    if(p.value) m+='\n'+nome(p)+': '+testo(p.value);
    if(m) m+='\n'+nome(o)+': '+o.value;
    wa.href=base+encodeURIComponent(m);
    if(valide()) err.hidden=true;
  }
  /* dalle guide evento: #date=2027-03-12,2027-03-14 compila le date, se non sono passate */
  function daGuida(){
    var d=/^#date=(\d{4}-\d{2}-\d{2}),(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
    if(!d||d[1]<iso(new Date())||d[2]<=d[1]) return;
    a.value=d[1]; p.value=d[2]; aggiorna();
    a.closest('.top-date').scrollIntoView({block:'center'});
  }
  [a,p,o].forEach(function(el){ el.addEventListener('change',aggiorna); });
  window.addEventListener('pageshow',aggiorna);
  wa.addEventListener('click',function(e){
    aggiorna();
    if(!valide()){ e.preventDefault(); e.stopImmediatePropagation(); err.hidden=false; p.focus(); }
  });
  aggiorna();
  daGuida();
  window.addEventListener('hashchange',daGuida);
})();
