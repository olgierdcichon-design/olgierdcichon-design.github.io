/* Wspólny nagłówek (26.11.2026): lupa · PL|EN · PLN|EUR · koszyk — ten sam na każdej stronie.
   Lupa: na głównej otwiera wyszukiwarkę, na innych stronach prowadzi do glowna.html#szukaj.
   Język: zaznaczone zawsze PL; EN prowadzi do en/<ten sam plik>, jeśli taki jest.
   Waluta: na stronach z cenami przelicza je skrypt strony; tu tylko zapamiętanie wyboru.
   Ekrany < 960 px: język i waluta chowają się do menu pod hamburgerem. */
(function () {
  const top = document.querySelector('.top'), ic = top && top.querySelector('.ic');
  if (!ic) return;
  const cart = ic.querySelector('[aria-label^="Koszyk"]');
  const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  if (!top.querySelector('#sbtn')) {
    const s = document.createElement('a');
    s.href = '/#szukaj'; s.setAttribute('aria-label', 'Szukaj');
    s.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    ic.insertBefore(s, ic.firstChild);
  }

  const group = (cls, label, key, attr, vals, def) => {
    const g = document.createElement('div');
    g.className = 'cur ' + cls; g.setAttribute('role', 'group'); g.setAttribute('aria-label', label);
    const cur = key === 'sloyLang' ? 'PL' : (key === 'sloyLang' ? (document.documentElement.lang || 'pl').slice(0, 2).toUpperCase() : get(key, def));
    g.innerHTML = vals.map(v => `<button type="button" data-${attr}="${v}" aria-pressed="${v === cur}">${v}</button>`).join('');
    g.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      // język: zaznaczony zawsze język strony (WCAG 4.1.2)
      if (attr !== 'lang') g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      put(key, b.dataset[attr]);
      if (attr === 'lang') { const l = document.querySelector('link[rel="alternate"][hreflang="' + b.dataset.lang.toLowerCase() + '"]'); if (l) { const p = new URL(l.href).pathname; if (p !== location.pathname) location.href = p; } }
      const file = location.pathname.split('/').pop(); // tylko prototyp; w buildzie prowadzi hreflang
      // pomijane pliki bez wersji EN
      if (attr === 'lang' && b.dataset.lang === 'EN' && file.endsWith('.html') && !/^(produkt|polityka|panel|fonty|index|v\d|dziennik-wpis-fat-lava\.)/.test(file)) {
        location.href = 'en/' + file + location.search + location.hash;
      }
    });
    return g;
  };
  const tg = document.createElement('div'); tg.className = 'tg';
  tg.append(group('lang', 'Język', 'sloyLang', 'lang', ['PL', 'EN'], 'PL'));
  // domyślna waluta jak w produkt.html: EUR na stronach EN i poza strefą czasową Polski
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  const autoCur = (document.documentElement.lang === 'en' || (tz && tz !== 'Europe/Warsaw')) ? 'EUR' : 'PLN';
  tg.append(top.querySelector('.cur') || group('money', 'Waluta', 'sloyCur', 'cur', ['PLN', 'EUR'], autoCur));
  ic.insertBefore(tg, cart);

  // waluta: jeden kurs i jedno formatowanie dla karty produktu i listy w kolekcji (elementy [data-pln]); trzymać zgodnie z en/menu.js
  const RATE = 4.25, LOC = document.documentElement.lang === 'en' ? 'en-GB' : 'pl-PL';
  let cur = get('sloyCur', autoCur);
  const money = (pln, ship) => {
    const eur = cur === 'EUR', v = +pln / (eur ? RATE : 1);
    const n = ship ? v.toLocaleString(LOC, { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) : (eur ? Math.round(v) : v).toLocaleString(LOC);
    return n + (eur ? ' €' : ' zł');
  };
  const prices = () => {
    document.querySelectorAll('[data-pln]').forEach(el => {
      const t = money(el.dataset.pln, el.hasAttribute('data-ship')), a = el.closest('a[aria-label]');
      if (a) a.setAttribute('aria-label', a.getAttribute('aria-label').replace(el.textContent, t));
      el.textContent = t;
    });
    // etykiety bez widocznej ceny (miarka na głównej): cena to ostatni człon aria-label
    document.querySelectorAll('[data-pln-aria]').forEach(el => el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/, (?:(?!, ).)*$/, ', ' + money(el.dataset.plnAria))));
    tg.querySelectorAll('[data-cur]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cur === cur));
  };
  tg.addEventListener('click', e => { const b = e.target.closest('[data-cur]'); if (!b) return; cur = b.dataset.cur; put('sloyCur', cur); prices(); });
  // kolekcja rysuje karty od nowa po każdym filtrze; główna podmienia cenę w hero, przy miarce i w wynikach szukania
  ['lista', 'hpr', 'ppr', 's-res'].forEach(id => { const el = document.getElementById(id); if (el) new MutationObserver(prices).observe(el, { childList: true }); });
  prices();

  const btn = top.querySelector('.burger'), nav = top.querySelector('nav');
  // 9.12: nagłówek znika przy przewijaniu w dół i wraca przy przewijaniu w górę; zawsze widoczny przy górze strony, przy otwartym menu lub wyszukiwarce i przy fokusie klawiatury w nagłówku
  (function () {
    let last = window.scrollY, tick = false;
    const busy = () => top.querySelector('[aria-expanded="true"]') || top.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    const upd = () => {
      tick = false; const y = window.scrollY, d = y - last;
      if (y < 80 || busy() || d < -4) top.classList.remove('is-hid');
      else if (d > 6) top.classList.add('is-hid');
      if (Math.abs(d) > 4) last = y;
    };
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    top.addEventListener('focusin', () => top.classList.remove('is-hid'));
  })();  // 9.12: „Kontakt” w menu na każdej stronie (formularz i dane są w sekcji 07 na głównej)
  if (nav && !nav.querySelector('[data-kontakt],a[href$="/kontakt/"]')) {  // 10.12: na /kontakt/ link już jest w HTML (był podwójny)
    const en = (document.documentElement.lang || '').startsWith('en'), k = document.createElement('a');
    k.setAttribute('data-kontakt', ''); k.href = (en ? '/en/' : '/') + '#kontakt'; k.textContent = en ? 'Contact' : 'Kontakt';
    nav.append(k);
  }
  // 9.12: interaktywne menu jak na starej stronie: napis przewija się po najechaniu (.roll); PL/EN i PLN/EUR bez pigułek (.swap)
  const roll = el => { if (el.dataset.roll || el.children.length || !el.textContent.trim()) return; el.dataset.roll = '1'; const t = el.textContent.trim(); el.innerHTML = '<span class="roll"><span>' + t + '</span><span aria-hidden="true">' + t + '</span></span>'; };
  top.querySelectorAll('nav a').forEach(roll);
  document.querySelectorAll('.btn, .send .tx').forEach(roll);
  tg.querySelectorAll('.cur').forEach(g => g.classList.add('swap'));  if (!btn || !nav) return;
  const p = document.createElement('nav');
  p.className = 'mmenu'; p.id = 'mmenu'; p.setAttribute('aria-label', 'Menu'); p.hidden = true;
  p.innerHTML = nav.innerHTML;
  // kopia przełączników w menu mobilnym: klik przekazuje do oryginału, potem wyrównuje zaznaczenie
  const mt = tg.cloneNode(true); mt.className = 'tg mtg';
  const sync = () => mt.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', tg.querySelectorAll('button')[i].getAttribute('aria-pressed')));
  mt.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tg.querySelectorAll('button')[[...mt.querySelectorAll('button')].indexOf(b)].click(); sync(); });
  p.append(mt);
  top.querySelector('.in').after(p);
  btn.setAttribute('aria-controls', 'mmenu');
  btn.setAttribute('aria-expanded', 'false');
  const ico = btn.innerHTML, X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const set = o => {
    p.hidden = !o; btn.innerHTML = o ? X : ico;
    btn.setAttribute('aria-expanded', String(o));
    btn.setAttribute('aria-label', o ? 'Zamknij menu' : 'Menu');
    if (o) sync();
  };
  btn.addEventListener('click', () => { set(p.hidden); });
  p.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { set(false); btn.focus(); } });
  matchMedia('(min-width:960px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
// 10.12 właściciel: nie zostawiamy sierot. Jednoliterowe słowa trzymają się następnego, ostatnie dwa słowa razem.
(() => {
  if (!document.getElementById('bez-sierot')) {
    const s = document.createElement('style'); s.id = 'bez-sierot';
    s.textContent = 'h1,h2,h3{text-wrap:balance}p,li,figcaption,dd{text-wrap:pretty}';
    document.head.append(s);
  }
  const sel = 'main h1,main h2,main h3,main p,main li,main figcaption,main dd,footer p';
  const fix = () => document.querySelectorAll(sel).forEach(e => {
    if (e.closest('.usp')) return; // 11.12: podpisy USP w wąskich kafelkach muszą się zawijać
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), nodes = [];
    let n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach((t, i) => {
      let v = t.data.replace(/(^|[\s(„])([aiouwzAIOUWZ]) +/g, '$1$2 ').replace(/(^|[\s(„ ])([aiouwzAIOUWZ]) +/g, '$1$2 ');
      // ostatnie słowo bloku nie zostaje samo (tylko gdy ten węzeł kończy blok i razem mają do 18 znaków)
      if (i === nodes.length - 1) v = v.replace(/(\S+) (\S+)(\s*)$/, (m, a, b, z) => (a + b).length <= 18 ? a + ' ' + b + z : m);
      if (v !== t.data) t.data = v;
    });
  });
  fix();
  const m = document.querySelector('main');
  if (m && !window.__bezSierot) {
    window.__bezSierot = true;
    let timer; new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(fix, 60); }).observe(m, { childList: true, subtree: true });
  }
})();
