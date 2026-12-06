/* „Kupuję” → Stripe Payment Link z data-stripe; bez linku → okno „Zapytaj” z „Chcę kupić”. */
(function () {
  var en = (document.documentElement.lang || '').slice(0, 2) === 'en';
  function ok(u) { return /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_\-\/?=&.]+$/.test(u || ''); }
  document.querySelectorAll('[data-stripe]').forEach(function (b) {
    b.addEventListener('click', function () {
      var link = (b.getAttribute('data-stripe') || '').trim();
      if (ok(link)) { location.href = link; return; }
      var ask = document.getElementById('ask'), msg = document.getElementById('a-msg');
      if (!ask || !ask.showModal) return;
      if (msg && (!msg.value.trim() || msg.value === msg.dataset.auto)) { /* 6.12: data-msg = osobna wiadomość dla dwóch przycisków „Obicie do wyboru” */
        var it = ask.querySelector('.ask-it');
        msg.value = msg.dataset.auto = (b.getAttribute('data-msg') || (en ? "I'd like to buy: " : 'Chcę kupić: ')) + (it ? it.textContent.replace(/\s+/g, ' ').trim() : '');
      }
      ask.showModal();
      var mail = document.getElementById('a-mail');
      if (mail) mail.focus();
    });
  });
})();
