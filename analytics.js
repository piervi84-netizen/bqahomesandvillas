/* GA4 con consenso cookie — BQA Homes and Villas
   Nessun cookie/tracciamento prima del consenso. Scelta salvata in localStorage. */
(function () {
  var GA_ID = 'G-D3TKN8B7RF';
  var KEY = 'bqa_consent';
  var LANG = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
  var STR = {
    en: { text: 'We use analytics cookies (Google Analytics) to understand how the site is used and improve it. You can accept or decline. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Privacy</a>', yes: 'Accept', no: 'Decline' },
    fr: { text: 'Nous utilisons des cookies d\'analyse (Google Analytics) pour comprendre l\'utilisation du site et l\'améliorer. Vous pouvez accepter ou refuser. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Confidentialité (en anglais)</a>', yes: 'Accepter', no: 'Refuser' },
    de: { text: 'Wir verwenden Analyse-Cookies (Google Analytics), um zu verstehen, wie die Website genutzt wird, und sie zu verbessern. Sie können akzeptieren oder ablehnen. <a href="/en/privacy.html" style="color:inherit;text-decoration:underline">Datenschutz (auf Englisch)</a>', yes: 'Akzeptieren', no: 'Ablehnen' },
    it: { text: 'Usiamo cookie di analisi (Google Analytics) per capire come viene usato il sito e migliorarlo. Puoi accettare o rifiutare. <a href="/privacy.html" style="color:inherit;text-decoration:underline">Privacy</a>', yes: 'Accetta', no: 'Rifiuta' }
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
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#222;border:1px solid #ddd;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:14px 16px;font:14px/1.45 system-ui,sans-serif;';
    d.innerHTML = '<p style="margin:0 0 10px">' + T.text + '</p><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-c="no" style="padding:8px 14px;border:1px solid #bbb;background:#fff;border-radius:6px;cursor:pointer">' + T.no + '</button><button type="button" data-c="yes" style="padding:8px 14px;border:0;background:#222;color:#fff;border-radius:6px;cursor:pointer">' + T.yes + '</button></div>';
    d.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      set(c === 'yes' ? 'granted' : 'denied');
      d.parentNode.removeChild(d);
      if (c === 'yes') loadGA();
      if (onChoice) onChoice(c);
    });
    document.body.appendChild(d);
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
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', function () { banner(); });
  }
})();
