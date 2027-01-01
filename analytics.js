/* GA4 con consenso cookie — BQAhomesandvillas
   Nessun cookie/tracciamento prima del consenso. Scelta salvata in localStorage. */
(function () {
  var GA_ID = 'G-D3TKN8B7RF';
  var KEY = 'bqa_consent';
  var LANG = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
  var STR = {
    en: { text: 'We use analytics cookies (Google Analytics) to improve the site. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Privacy</a>', yes: 'Accept', no: 'Decline' },
    fr: { text: 'Cookies d\'analyse (Google Analytics) pour améliorer le site. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Confidentialité (EN)</a>', yes: 'Accepter', no: 'Refuser' },
    de: { text: 'Analyse-Cookies (Google Analytics), um die Website zu verbessern. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Datenschutz (EN)</a>', yes: 'Akzeptieren', no: 'Ablehnen' },
    it: { text: 'Usiamo cookie di analisi (Google Analytics) per migliorare il sito. <a href="/privacy.html" style="color:inherit;text-decoration:underline">Privacy</a>', yes: 'Accetta', no: 'Rifiuta' }
  };
  var T = STR[LANG] || STR.it;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var loaded = false;
  function loadGA() {
    if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    bindEvents();
  }

  function track(name, params) {
    if (loaded && window.gtag) { params = params || {}; params.page_path = location.pathname; gtag('event', name, params); }
  }

  var bound = false;
  function bindEvents() {
    if (bound) return; bound = true;
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var h = a.getAttribute('href') || '';
      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)/i.test(h)) track('whatsapp_click', { link_url: h });
      else if (/^mailto:/i.test(h)) track('email_click', { link_url: h });
      else if (/^tel:/i.test(h)) track('phone_click', { link_url: h });
      else if (/booking\.com/i.test(h)) track('ota_click', { ota: 'booking', link_url: h });
      else if (/airbnb\./i.test(h)) track('ota_click', { ota: 'airbnb', link_url: h });
    }, true);
  }

  function banner(onChoice) {
    var d = document.createElement('div');
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Cookie');
    /* Basso e su una riga; se c'e' la barra "Prenota Diretto" sta sopra la barra */
    var bar = document.getElementById('mobile-book-cta');
    var sotto = bar && bar.offsetHeight ? bar.offsetHeight + 8 : 10;
    var btn = 'min-height:44px;padding:0 12px;border-radius:6px;cursor:pointer;font:600 13px system-ui,sans-serif;';
    d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:' + sotto + 'px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#222;border:1px solid #ddd;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:8px 10px;font:12.5px/1.35 system-ui,sans-serif;display:flex;align-items:center;gap:10px;';
    d.innerHTML = '<p style="margin:0;flex:1 1 auto">' + T.text + '</p><div style="display:flex;gap:6px;flex:0 0 auto"><button type="button" data-c="no" style="' + btn + 'border:1px solid #222;background:#fff;color:#222">' + T.no + '</button><button type="button" data-c="yes" style="' + btn + 'border:1px solid #222;background:#222;color:#fff">' + T.yes + '</button></div>';
    d.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      set(c === 'yes' ? 'granted' : 'denied');
      d.parentNode.removeChild(d);
      if (c === 'yes') loadGA();
      if (onChoice) onChoice(c);
    });
    document.body.appendChild(d);
    return d;
  }

  /* Prima visita: se l'avviso coprirebbe il pulsante per prenotare, aspetta che l'ospite scorra.
     Nel frattempo nessun cookie e nessun tracciamento. */
  function primaVisita() {
    /* .top-wa: Trastevere e Flaminio; .card .cta: link.html (nascosti quelli dell'altra lingua) */
    var wa = [].filter.call(document.querySelectorAll('.top-wa, .card .cta'), function (e) { return e.offsetHeight; })[0];
    function libero() {
      if (!wa) return true;
      var r = wa.getBoundingClientRect();
      var su = (document.querySelector('.top-date') || wa).getBoundingClientRect().top; /* non coprire nemmeno le date */
      return r.bottom < innerHeight - 130 || su > innerHeight;
    }
    if (libero()) return banner();
    function prova() {
      if (document.querySelector('div[role="dialog"][aria-label="Cookie"]') || get()) return stop();
      if (libero()) { stop(); banner(); }
    }
    function stop() { window.removeEventListener('scroll', prova); }
    window.addEventListener('scroll', prova, { passive: true });
  }

  /* Revoca: cancella i cookie _ga* su tutti i domini possibili */
  function clearGACookies() {
    var host = location.hostname, domains = ['', host, '.' + host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga/.test(name)) domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  /* Link "Preferenze cookie" (attributo data-cookie-prefs): riapre il banner */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-cookie-prefs]') : null;
    if (!a) return;
    e.preventDefault();
    var old = document.querySelector('div[role="dialog"][aria-label="Cookie"]');
    if (old) old.parentNode.removeChild(old);
    banner(function (choice) {
      if (choice === 'no' && loaded) { clearGACookies(); location.reload(); }
    });
  });

  var v = get();
  if (v === 'granted') loadGA();
  else if (v !== 'denied') {
    if (document.body) primaVisita(); else document.addEventListener('DOMContentLoaded', primaVisita);
  }
})();
