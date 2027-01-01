/* Parte alta delle pagine struttura: menu, date e prezzo */
(function(){
  var h=document.querySelector('.site-header'), b=document.querySelector('.nav-toggle');
  h.classList.add('js-nav');
  b.addEventListener('click',function(){
    var open=h.classList.toggle('nav-open');
    b.setAttribute('aria-expanded',open);
  });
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
    m+=prezzo();
    wa.href=base+encodeURIComponent(m);
    if(valide()) err.hidden=true;
  }
  /* Prezzo indicativo letto da PriceLabs (file aggiornato da .github/workflows/prezzi.yml).
     Se il file manca o ha più di 48 ore il riquadro non appare e il modulo resta quello di prima. */
  var T={
    it:['{t} in tutto, {n}, {o}','{p} di alloggio','{x} di pulizie','{s} di tassa di soggiorno (bambini sotto i 10 anni esenti)','Prezzo diretto, senza costi di servizio. Te lo confermiamo su WhatsApp.','Queste date non risultano libere','Prova a spostare l\'arrivo, oppure scrivici: cerchiamo insieme le date più vicine.','Per questo arrivo il soggiorno minimo è di {n}','Allunga il soggiorno, oppure scrivici.','Il prezzo è per {b}. Per {o} c\'è un supplemento: te lo diciamo su WhatsApp.','Prezzo visto sul sito','notte','notti','ospite','ospiti'],
    en:['{t} in total, {n}, {o}','{p} accommodation','{x} cleaning','{s} city tax (children under 10 are exempt)','Direct price, no service fees. We confirm it on WhatsApp.','These dates do not look available','Try a different check-in date, or write to us and we will look for the closest dates.','The minimum stay for this check-in is {n}','Add more nights, or write to us.','This price is for {b}. There is a supplement for {o}: we will tell you on WhatsApp.','Price seen on the website','night','nights','guest','guests'],
    fr:['{t} au total, {n}, {o}','{p} d\'hébergement','{x} de ménage','{s} de taxe de séjour (gratuite pour les moins de 10 ans)','Prix direct, sans frais de service. Nous vous le confirmons sur WhatsApp.','Ces dates ne semblent pas disponibles','Essayez une autre date d\'arrivée ou écrivez-nous : nous chercherons les dates les plus proches.','Pour cette arrivée, le séjour minimum est de {n}','Ajoutez des nuits ou écrivez-nous.','Ce prix est pour {b}. Pour {o}, il y a un supplément : nous vous l\'indiquons sur WhatsApp.','Prix vu sur le site','nuit','nuits','personne','personnes'],
    de:['{t} insgesamt, {n}, {o}','{p} Unterkunft','{x} Reinigung','{s} Citytax (Kinder unter 10 Jahren frei)','Direktpreis ohne Servicegebühr. Wir bestätigen ihn per WhatsApp.','Diese Daten sind offenbar nicht frei','Versuchen Sie einen anderen Anreisetag oder schreiben Sie uns: Wir suchen die nächsten freien Daten.','Für diese Anreise gilt ein Mindestaufenthalt: {n}','Verlängern Sie den Aufenthalt oder schreiben Sie uns.','Dieser Preis gilt für {b}. Für {o} gibt es einen Aufpreis: Wir nennen ihn per WhatsApp.','Preis auf der Website','Nacht','Nächte','Gast','Gäste']
  }[lang], TASSA=6, TASSA_NOTTI=10, listino=null, box=null;
  function quanti(n,i){ return n+' '+T[n===1?i:i+1]; }
  function euro(n){ return new Intl.NumberFormat(lang==='en'?'en-GB':lang,{style:'currency',currency:'EUR',maximumFractionDigits:n%1?2:0}).format(n); }
  function metti(s,v){ return s.replace(/\{(\w)\}/g,function(_,k){ return v[k]; }); }
  function mostra(titolo,righe){
    box.textContent='';
    var st=document.createElement('strong'); st.textContent=titolo; box.appendChild(st);
    box.appendChild(document.createTextNode(righe)); box.hidden=false;
  }
  function prezzo(){
    if(!box) return '';
    box.hidden=true;
    if(!listino||!a.value||!p.value||!valide()||a.value<a.min) return '';
    var notti=[], g=a.value;
    while(g<p.value&&notti.length<400){ notti.push(listino.giorni[g]); g=iso(giorno(g,1)); }
    if(notti.some(function(x){ return !x; })) return '';
    if(notti.some(function(x){ return !x[0]; })){ mostra(T[5],T[6]); return ''; }
    var n=notti.length, osp=+o.value, s=listino.supplemento, oltre=s?s[1]:2;
    if(n<notti[0][1]){ mostra(metti(T[7],{n:quanti(notti[0][1],11)}),T[8]); return ''; }
    var conto=osp>oltre&&!s?oltre:osp;
    var notte=notti.reduce(function(t,x){ return t+x[0]; },0)+(s&&osp>oltre?(osp-oltre)*s[0]*n:0);
    var tassa=TASSA*conto*Math.min(n,TASSA_NOTTI), tot=notte+listino.pulizie+tassa;
    var v={t:euro(tot),n:quanti(n,11),o:quanti(conto,13),p:euro(notte),x:euro(listino.pulizie),s:euro(tassa)};
    var titolo=metti(T[0],v), righe=[metti(T[1],v)];
    if(listino.pulizie) righe.push(metti(T[2],v));
    righe.push(metti(T[3],v));
    mostra(titolo,righe.join(' + ')+'. '+(conto<osp?metti(T[9],{b:quanti(conto,13),o:quanti(osp,13)}):T[4]));
    return '\n'+T[10]+': '+titolo;
  }
  var dati=a.closest('.top-date').getAttribute('data-prezzi');
  if(dati&&T&&window.fetch) fetch(dati).then(function(r){ return r.ok?r.json():null; }).then(function(j){
    if(!j||!(Date.now()-Date.parse(j.aggiornato)<48*36e5)) return;
    listino=j; box=document.createElement('div'); box.className='top-prezzo'; box.hidden=true; box.setAttribute('role','status');
    err.after(box); aggiorna();
  }).catch(function(){});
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
