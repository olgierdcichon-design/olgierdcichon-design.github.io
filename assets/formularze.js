/* Wysyłka formularzy SLOY do /wyslij.php. „Dziękujemy” tylko po odpowiedzi {ok:true}. */
(function () {
  var MAIL = '<a href="mailto:hello@sloy.pl">hello@sloy.pl</a>';
  var TEL = '<a href="tel:+48690640002">+48&nbsp;690&nbsp;640&nbsp;002</a>';
  var T = {
    pl: {
      busy: 'Wysyłam…',
      fail: 'Nie udało się wysłać.',
      network: 'Nie mamy potwierdzenia, że wiadomość dotarła. Sprawdź połączenie.',
      field: 'Nie wysłano. Sprawdź pole, w którym jest teraz kursor.',
      too_large: 'Nie wysłano: pliki są za duże. Limit to 10 plików, 8 MB każdy, 15 MB łącznie.',
      file: 'Nie wysłano: nie udało się przyjąć pliku. Dozwolone są JPG, PNG i PDF.',
      trap: 'Nie wysłano: przeglądarka mogła sama wypełnić ukryte pole. Zostało wyczyszczone.',
      ref: 'Nr zgłoszenia: ',
      date: 'Data: ',
      noconfirm: 'Nie wysłaliśmy potwierdzenia e-mail. Zapisz numer i datę.',
      too_fast: 'Nie wysłano. Poczekaj kilka sekund i spróbuj ponownie.',
      rate_limit: 'Nie wysłano: limit wysyłek na teraz się wyczerpał.',
      contact: 'Wpisane dane zostają w formularzu. Spróbuj ponownie albo napisz na ' + MAIL + ' lub zadzwoń: ' + TEL + '.'
    },
    en: {
      busy: 'Sending…',
      fail: 'We couldn’t send this.',
      network: 'We have no confirmation that your message arrived. Check your connection.',
      field: 'Not sent. Check the field your cursor is in now.',
      too_large: 'Not sent: the files are too large. The limit is 10 files, 8 MB each, 15 MB in total.',
      file: 'Not sent: we couldn’t accept a file. JPG, PNG and PDF only.',
      trap: 'Not sent: your browser may have filled in a hidden field. It has been cleared.',
      ref: 'Reference: ',
      date: 'Date: ',
      noconfirm: 'We have not sent an email confirmation. Save the reference and date.',
      too_fast: 'Not sent. Wait a few seconds and try again.',
      rate_limit: 'Not sent: the sending limit has been reached for now.',
      contact: 'Your details are still in the form. Try again, email ' + MAIL + ' or call ' + TEL + '.'
    }
  };
  var MULTI = ['period', 'serv', 'files']; // PHP przyjmuje listę tylko z nawiasami

  function lang() { return (document.documentElement.lang || 'pl').slice(0, 2) === 'en' ? 'en' : 'pl'; }

  function payload(form, kind, extra) {
    var fd = new FormData();
    new FormData(form).forEach(function (v, k) {
      if (k === 'files' && typeof v !== 'string' && !v.name && !v.size) return; // puste pole plików
      fd.append(MULTI.indexOf(k) < 0 ? k : k + '[]', v);
    });
    var meta = Object.assign({ _form: kind, _lang: lang(), _elapsed: Math.round(performance.now()) }, extra);
    Object.keys(meta).forEach(function (k) { fd.append(k, meta[k]); });
    return fd;
  }

  function tooLarge(fd) {
    var files = fd.getAll('files[]'), total = 0;
    var big = files.some(function (f) { total += f.size; return f.size > 8 * 1024 * 1024; });
    return big || files.length > 10 || total > 15 * 1024 * 1024;
  }

  async function post(fd) {
    if (tooLarge(fd)) return { ok: false, error: 'too_large' };
    var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 120000);
    try {
      var r = await fetch('/wyslij.php', { method: 'POST', body: fd, signal: c.signal });
      var j = await r.json();
      if (r.ok && j && j.ok === true) return { ok: true, ref: j.ref, when: j.when, confirmed: j.confirmed };
      return { ok: false, error: (j && j.error) || 'send', field: j && j.field };
    } catch (e) {
      // brak sieci, przerwanie albo odpowiedź, która nie jest JSON-em (np. błąd serwera)
      return { ok: false, error: 'network' };
    } finally {
      clearTimeout(timer);
    }
  }

  function showError(form, btn, res) {
    var t = T[lang()], key = res.error, el = null;
    if ((key === 'required' || key === 'invalid') && res.field) {
      el = form.elements[res.field] || form.elements[res.field + '[]'];
      if (el && !el.focus && el.length) el = el[0]; // grupa radio / checkbox
      key = el ? 'field' : 'fail';
    }
    if (key === 'file_type' || key === 'upload') key = 'file';
    var box = btn.closest('.c-foot'), p = document.createElement('p');
    p.className = box ? 'c w send-err' : 'send-err';
    p.setAttribute('role', 'alert');
    p.tabIndex = -1;
    p.style.cssText = 'grid-column:1/-1;flex-basis:100%;margin:12px 0;color:#B3261E;font-weight:600;font-size:15px';
    // tylko stałe teksty z tego pliku: nic z odpowiedzi serwera nie trafia do HTML
    p.innerHTML = (Object.prototype.hasOwnProperty.call(t, key) && key !== 'contact' && key !== 'busy' ? t[key] : t.fail) + ' ' + t.contact;
    (box || btn).after(p);
    form.sloyError = p;
    (el && el.focus ? el : p).focus();
  }

  /* btn = przycisk wysyłki (w briefie leży poza <form>); onOk = pokazanie „Dziękujemy” */
  window.sloySend = async function (form, kind, btn, onOk, extra) {
    if (form.sloyBusy) return; // drugie kliknięcie = drugi mail
    form.sloyBusy = true;
    if (form.sloyError) { form.sloyError.remove(); form.sloyError = null; }
    // pułapka na boty: człowiek z autouzupełnieniem musi to zobaczyć; po wyczyszczeniu drugie kliknięcie wysyła
    var trap = form.elements.website;
    if (trap && trap.value) { trap.value = ''; form.sloyBusy = false; showError(form, btn, { error: 'trap' }); return; }
    var label = btn.querySelector('.tx') || btn, old = label.textContent, res;
    try {
      var fd = payload(form, kind, extra); // przed zmianą przycisku: dane z chwili kliknięcia
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
      label.textContent = T[lang()].busy;
      res = await post(fd);
    } catch (e) {
      res = { ok: false, error: 'send' };
    }
    label.textContent = old;
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    form.sloyBusy = false;
    if (res.ok) { onOk(res); mierz(kind); } else showError(form, btn, res);
  };

  /* GA4: samo „wysłano zapytanie” i rodzaj formularza, bez treści i danych osoby. gtag istnieje dopiero po zgodzie (zgody.js). */
  function mierz(kind) {
    if (kind === 'zwrot' || typeof window.gtag !== 'function') return; // zwrot to nie zapytanie
    try { window.gtag('event', 'generate_lead', { form_type: kind }); } catch (e) { /* pomiar nie może zepsuć formularza */ }
  }

  /* zwrot: numer i data pod „Dziękujemy”; bez potwierdzenia e-mail prosimy je zapisać. Tylko textContent. */
  window.sloyRef = function (box, res) {
    var t = T[lang()], parts = [];
    if (typeof res.ref === 'string') parts.push(t.ref + res.ref + '.');
    if (typeof res.when === 'string') parts.push(t.date + res.when + '.');
    if (res.confirmed !== true) parts.push(t.noconfirm);
    var s = document.createElement('span');
    s.style.cssText = 'display:block;margin-top:8px';
    s.textContent = parts.join(' ');
    box.appendChild(s);
  };

  /* strona produktu: SKU i nazwa z linii .ask-it w oknie „Zapytaj” */
  window.sloyItem = function (form) {
    var it = form.querySelector('.ask-it'), m = it && it.querySelector('.mono');
    var sku = m ? m.textContent.trim() : '';
    var item = it ? it.textContent.replace(sku, '').replace(/\s+/g, ' ').trim() : '';
    return { sku: /^[A-Z0-9-]{3,30}$/.test(sku) ? sku : '', item: (item || document.title).slice(0, 200) };
  };
})();
