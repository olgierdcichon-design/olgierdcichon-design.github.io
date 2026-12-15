/* „Kupuję” → Stripe Payment Link z data-stripe; bez linku → okno „Zapytaj” z „Chcę kupić”.
   10.12: przy „Twoje obicie” (data-obicie) najpierw okienko #obw: obicie w SLOY → zapytanie (wycena tapicera); samodzielnie → Stripe albo zapytanie. */
(function (run) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})(function () {
  var en = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function ok(u) { return /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_\-\/?=&.]+$/.test(u || ''); }
  /* 15.12: GA4 begin_checkout (tylko SKU, po zgodzie: gtag jest dopiero po zgodzie). Przejście do Stripe nigdy nie czeka dłużej niż 800 ms. */
  function idz(link) {
    var done = false, go = function () { if (!done) { done = true; location.href = link; } };
    var m = document.querySelector('#kup .meta .mono, .ask-it .mono'), sku = m ? m.textContent.trim() : '';
    if (typeof window.gtag !== 'function') { go(); return; }
    try {
      window.gtag('event', 'begin_checkout', { currency: 'PLN', items: [{ item_id: /^[A-Z0-9-]{3,30}$/.test(sku) ? sku : '(brak)' }], transport_type: 'beacon', event_callback: go });
    } catch (e) { /* pomiar nie może zablokować zakupu */ }
    setTimeout(go, 800);
  }
  function ask(prefix) {
    var dlg = document.getElementById('ask'), msg = document.getElementById('a-msg');
    if (!dlg || !dlg.showModal) return;
    if (msg && (!msg.value.trim() || msg.value === msg.dataset.auto)) {
      var it = dlg.querySelector('.ask-it');
      msg.value = msg.dataset.auto = (prefix || (en ? "I'd like to buy: " : 'Chcę kupić: ')) + (it ? it.textContent.replace(/\s+/g, ' ').trim() : '');
    }
    dlg.showModal();
    var mail = document.getElementById('a-mail');
    if (mail) mail.focus();
  }
  var obw = document.getElementById('obw'), link0 = '';
  if (obw) {
    obw.querySelector('.obw-x').addEventListener('click', function () { obw.close(); });
    obw.addEventListener('click', function (e) { if (e.target === obw) obw.close(); });
    obw.querySelectorAll('[data-pick]').forEach(function (p) {
      p.addEventListener('click', function () {
        obw.close();
        if (p.getAttribute('data-pick') === 'own') {
          if (ok(link0)) { idz(link0); return; }
          ask(en ? "I'd like to buy the piece and upholster it myself: " : 'Chcę kupić i obić samodzielnie: ');
        } else {
          ask(en ? "I'd like to buy it with SLOY upholstery: " : 'Chcę kupić i obić w SLOY: ');
        }
      });
    });
  }
  document.querySelectorAll('[data-stripe]').forEach(function (b) {
    b.addEventListener('click', function () {
      var link = (b.getAttribute('data-stripe') || '').trim();
      if (obw && obw.showModal && b.hasAttribute('data-obicie')) { link0 = link; obw.showModal(); return; }
      if (ok(link)) { idz(link); return; }
      ask(b.getAttribute('data-msg'));
    });
  });
});
