/* SLOY: zgoda na cookies analityczne (Google Analytics 4 w trybie "basic" Consent Mode + Microsoft Clarity).
   Przed zgodą nie ładuje się nic z Google ani Microsoft. Ustawienia można nadpisać: window.sloyZgodyCfg przed tym skryptem. */
(function () {
  'use strict';
  var script = document.currentScript;
  var cfg = Object.assign({
    ga: 'G-R2WHKJCEG4',               // ze starej strony; do potwierdzenia przez właściciela
    clarity: 'zmw42xd9mj',            // ID projektu Clarity „SLOY”; puste = Clarity się nie ładuje
    hosty: ['sloy.pl', 'www.sloy.pl'], // tylko tu ładują się narzędzia (baner działa wszędzie)
    miesiace: 12,                     // po tylu miesiącach pytamy ponownie
    polityka: (script && script.getAttribute('data-polityka')) || '/polityka-prywatnosci/#cookies'
  }, window.sloyZgodyCfg || {});

  var KLUCZ = 'sloy-zgody';
  var tools = [];
  if (cfg.ga) tools.push('ga');
  if (cfg.clarity) tools.push('clarity');
  if (!tools.length) return;

  // Urządzenia właściciela: raz otworzyć sloy.pl/?ja=1 (cofnięcie: ?ja=0). Na takim urządzeniu
  // GA4 i Clarity w ogóle się nie ładują, więc wizyty nie trafiają do danych, niezależnie od sieci i IP.
  var JA = 'sloy-ja';
  var wlasne = false;
  try {
    var ja = new URLSearchParams(location.search).get('ja');
    // komunikat tylko przy pierwszym oznaczeniu; ?ja= znika z adresu, żeby nie wracał z historii przeglądarki
    if (ja === '1' && localStorage.getItem(JA) !== '1') { localStorage.setItem(JA, '1'); alert('SLOY: to urządzenie jest oznaczone jako własne. Analityka się na nim nie włącza.'); }
    if (ja === '0' && localStorage.getItem(JA) === '1') { localStorage.removeItem(JA); alert('SLOY: znacznik usunięty. Analityka działa normalnie.'); }
    if (ja !== null && history.replaceState) { var u = new URL(location.href); u.searchParams.delete('ja'); history.replaceState(null, '', u.pathname + u.search + u.hash); }
    if (localStorage.getItem(JA) === '1') { cfg.hosty = []; wlasne = true; } // 10.12: link w stopce ma działać też tu
  } catch (e) {}

  var en = /^en/i.test(document.documentElement.lang || '');
  var nazwy = tools.map(function (t) { return t === 'ga' ? 'Google Analytics' : 'Microsoft Clarity'; });
  var nagrania = cfg.clarity;
  var T = en ? {
    h: 'Analytics cookies',
    p: 'With your consent we use ' + nazwy.join(' and ') + ' to see how the site is used' +
      (nagrania ? ', including recordings of clicks and scrolling' : '') +
      '. Nothing from these tools loads without consent. You can change your choice at any time under “Cookie settings”.',
    tak: 'Accept', nie: 'Reject', wiecej: 'Cookie details', link: 'Cookie settings',
    stanTak: 'Current choice: accepted.', stanNie: 'Current choice: rejected.', zamknij: 'Close without changes'
  } : {
    h: 'Analityczne pliki cookie',
    p: 'Za Twoją zgodą używamy ' + nazwy.join(' i ') + ', żeby sprawdzać, jak działa strona' +
      (nagrania ? ', w tym zapisu kliknięć i przewijania' : '') +
      '. Bez zgody te narzędzia się nie ładują. Wybór można w każdej chwili zmienić w „Ustawieniach cookies”.',
    tak: 'Akceptuję', nie: 'Odrzucam', wiecej: 'Więcej o cookies', link: 'Ustawienia cookies',
    stanTak: 'Obecny wybór: zgoda.', stanNie: 'Obecny wybór: odmowa.', zamknij: 'Zamknij bez zmian'
  };

  var pamiec = null; // gdy localStorage jest zablokowany, wybór działa do końca wizyty na stronie
  function odczyt() {
    var r = pamiec;
    try { r = JSON.parse(localStorage.getItem(KLUCZ)) || r; } catch (e) {}
    if (!r || typeof r.zgoda !== 'boolean') return null;
    if (!(Date.now() - r.czas < cfg.miesiace * 30.44 * 864e5)) return null;
    // doszło nowe narzędzie (np. Clarity): stara zgoda go nie obejmuje, pytamy ponownie
    if (r.zgoda && !tools.every(function (t) { return (r.narzedzia || []).indexOf(t) > -1; })) return null;
    return r;
  }
  function zapis(zgoda) {
    pamiec = { zgoda: zgoda, czas: Date.now(), narzedzia: tools };
    try { localStorage.setItem(KLUCZ, JSON.stringify(pamiec)); } catch (e) {}
  }

  var zaladowane = false;
  function dodajSkrypt(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }
  function stanGoogle(analityka) {
    return { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: analityka };
  }
  function zaladuj() {
    if (zaladowane || cfg.hosty.indexOf(location.hostname) < 0) return;
    zaladowane = true;
    if (cfg.ga) {
      window['ga-disable-' + cfg.ga] = false;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      // kolejność z dokumentacji: default (wszystko odmowa) -> update -> config -> skrypt
      window.gtag('consent', 'default', stanGoogle('denied'));
      window.gtag('consent', 'update', stanGoogle('granted'));
      window.gtag('js', new Date());
      window.gtag('config', cfg.ga);
      dodajSkrypt('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga));
    }
    if (cfg.clarity) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
      dodajSkrypt('https://www.clarity.ms/tag/' + encodeURIComponent(cfg.clarity));
    }
  }

  // usuwa tylko cookies z naszej domeny; cookies domen Google/Microsoft skrypt strony nie może usunąć
  function usunCookies() {
    var czesci = location.hostname.split('.'), domeny = [''];
    for (var i = 0; i < czesci.length - 1; i++) {
      var d = czesci.slice(i).join('.');
      domeny.push(d, '.' + d);
    }
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^(_ga(_.*)?|_gid|_gat.*|_clck|_clsk)$/.test(n)) return;
      domeny.forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }
  function wycofaj() {
    if (zaladowane) {
      if (cfg.ga) {
        window['ga-disable-' + cfg.ga] = true; // najpierw blokada wysyłki, potem sygnał zgody
        window.gtag('consent', 'update', stanGoogle('denied'));
      }
      if (cfg.clarity) {
        window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
        window.clarity('consent', false); // kasuje cookies Clarity
      }
    }
    usunCookies();
    if (zaladowane) {
      zaladowane = false;
      location.reload(); // po przeładowaniu skryptów analitycznych nie ma na stronie
    }
  }

  var baner = null, odstep = null, otwieracz = null;
  function dopasuj() {
    if (!baner) return;
    var h = baner.offsetHeight + 24 + 'px'; // żeby baner nie zasłaniał końca strony ani elementu z fokusem
    odstep.style.height = h;
    document.documentElement.style.scrollPaddingBottom = h;
  }
  function zamknij() {
    if (!baner) return;
    var mialFokus = baner.contains(document.activeElement);
    baner.remove(); odstep.remove(); baner = odstep = null;
    document.documentElement.style.scrollPaddingBottom = '';
    window.removeEventListener('resize', dopasuj);
    if (otwieracz && otwieracz.isConnected) otwieracz.focus();
    else if (mialFokus) {
      var m = document.querySelector('main');
      if (m) { if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
    }
    otwieracz = null;
  }
  function wybierz(zgoda) {
    zapis(zgoda);
    zamknij();
    if (zgoda) zaladuj(); else wycofaj();
  }
  function el(tag, klasa, tekst) {
    var e = document.createElement(tag);
    if (klasa) e.className = klasa;
    if (tekst) e.textContent = tekst;
    return e;
  }
  function przycisk(tekst, klasa, akcja) {
    var b = el('button', klasa, tekst);
    b.type = 'button';
    b.addEventListener('click', akcja);
    return b;
  }
  function pokaz(naZyczenie) {
    if (!baner) {
      var stan = odczyt();
      baner = el('div', 'zgody');
      baner.setAttribute('role', 'dialog'); // niemodalny: strona działa bez wyboru
      baner.setAttribute('aria-labelledby', 'zgody-h');
      baner.setAttribute('aria-describedby', 'zgody-p');
      var h = el('h2', 'zgody__h', T.h); h.id = 'zgody-h'; h.tabIndex = -1;
      var p = el('p', 'zgody__p', T.p + ' '); p.id = 'zgody-p';
      var a = el('a', '', T.wiecej); a.href = cfg.polityka;
      p.appendChild(a);
      baner.append(h, p);
      if (stan) baner.appendChild(el('p', 'zgody__stan', stan.zgoda ? T.stanTak : T.stanNie));
      var rzad = el('div', 'zgody__btns');
      // oba przyciski: ta sama klasa, ten sam rozmiar i styl
      rzad.append(przycisk(T.tak, 'zgody__btn', function () { wybierz(true); }),
        przycisk(T.nie, 'zgody__btn', function () { wybierz(false); }));
      baner.appendChild(rzad);
      if (stan) {
        baner.appendChild(przycisk(T.zamknij, 'zgody__link', zamknij));
        baner.addEventListener('keydown', function (e) { if (e.key === 'Escape') zamknij(); });
      }
      var skip = document.querySelector('body > .skip');
      if (skip) skip.after(baner); else document.body.prepend(baner);
      odstep = el('div'); odstep.setAttribute('aria-hidden', 'true');
      document.body.appendChild(odstep);
      window.addEventListener('resize', dopasuj);
      dopasuj();
    }
    if (naZyczenie) baner.querySelector('h2').focus();
  }

  // otwieranie: dowolny element z data-cookie-settings albo link href="#ustawienia-cookies"
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings], a[href="#ustawienia-cookies"]');
    if (!t) return;
    e.preventDefault();
    otwieracz = t;
    pokaz(true);
  });
  // GA4: stuknięcie w numer telefonu albo adres e-mail (zdarzenie kluczowe contact_click), tylko po zgodzie; bez numeru i adresu
  document.addEventListener('click', function (e) {
    var a = zaladowane && cfg.ga && e.target.closest && e.target.closest('a[href^="tel:"], a[href^="mailto:"]');
    if (!a) return;
    try {
      window.gtag('event', 'contact_click', { method: a.getAttribute('href').indexOf('tel:') === 0 ? 'phone' : 'email', transport_type: 'beacon' });
    } catch (err) { /* pomiar nie może zepsuć linku */ }
  });
  // wycofanie zgody w innej karcie zatrzymuje narzędzia także tutaj
  window.addEventListener('storage', function (e) {
    if (e.key !== KLUCZ || !zaladowane) return;
    var r = odczyt();
    if (!r || !r.zgoda) wycofaj();
  });

  function start() {
    if (wlasne) return;
    var r = odczyt();
    if (!r) { usunCookies(); pokaz(false); }
    else if (r.zgoda) zaladuj();
    else usunCookies();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.sloyZgody = { otworz: function () { pokaz(true); } };
})();
