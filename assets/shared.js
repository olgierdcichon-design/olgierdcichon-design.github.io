/* Wspólne dane i pomocniki dla wariantów strony głównej SLOY (prototypy).
   Dane produktów: ../strona-glowna/data.js (window.ITEMS), obrazy: cut/ (wycięcia), photo/ (zdjęcia z cieniem). */
(function () {
  const BASE = '/assets/strona-glowna/';
  const KV = { 1960: '#3CC4A6', 1970: '#FF850C', 1980: '#B49CF0', 1990: '#E8508C', 2000: '#8EC1E6', none: '#FCD857' };
  const DECN = { 1960: 'Lata 60.', 1970: 'Lata 70.', 1980: 'Lata 80.', 1990: 'Lata 90.', 2000: 'Po 2000', none: 'Bez daty' };
  // wybrane przedmioty + krótkie nazwy (propozycje; docelowo pole w danych)
  const PICK = [
    ['popielniczka-fat-lava', 'Popielniczka fat lava'],
    ['kinkiet-ceramiczny-pan-leuchten-fat-lava-new-old-stock', 'Kinkiet Pan Leuchten'],
    ['pomaranczowy-zestaw-tacek', 'Tacki deserowe'],
    ['para-lamp-louis-poulsen', 'Louis Poulsen Unispot'],
    ['misa-ceramiczna-knabstrup', 'Misa Knabstrup'],
    ['lampa-podlogowa-mis-messow-niebieska', 'Lampa miś Messow'],
    ['fotel-zen', 'Fotel Zen, Ligne Roset'],
    ['sofa-vico-magistretti-veranda-portovenere', 'Sofa Cassina Portovenere'],
    ['lampa-stolowa-kot', 'Lampka kot Heico'],
    ['2-kinkiety-lumina', 'Kinkiety Lumina Emi'],
    ['lampa-stolowa-energy-light', 'Lampa Energy Light'],
    ['czerwona-lampka-artemide', 'Artemide Microlight'],
    ['zestaw-krzesla-lord-yo', 'Starck Lord Yo i Lord Yi'],
    ['waga-kuchenna-skladana-soehnle', 'Waga Soehnle'],
    ['bialy-kinkiet-ufo', 'Kinkiet UFO Pan Leuchten'],
    ['czarna-misa-rigon', 'Czarna misa Rigon'],
  ];
  const items = PICK.map(([p, short]) => {
    const it = (window.ITEMS || []).find(i => i.slug.startsWith(p));
    if (!it) return null;
    const dec = it.year ? Math.min(2000, Math.floor(it.year / 10) * 10) : null;
    return Object.assign({}, it, {
      short, dec, kv: KV[dec ?? 'none'], decName: DECN[dec ?? 'none'],
      yearLabel: !it.year ? '—' : (it.approx ? String(dec).slice(0, 3) + 'X' : String(it.year)),
      cut: it.cut || (BASE + 'cut/' + it.slug + '.webp'),
      photo: it.photo ? BASE + 'photo/' + it.slug + '.webp' : BASE + 'cut/' + it.slug + '.webp',
      price: it.price != null ? it.price.toLocaleString('pl-PL') + ' zł' : '', priceNum: it.price ?? null,
      href: it.href || '/kolekcja/',
    });
  }).filter(Boolean);
  // sylwetka jako SVG (ścieżka w pikselach wycięcia) — do kreślenia przez rysik
  function silhouette(it, stroke = '#18243E', sw = 2.2) {
    if (!it.path) return '';
    return `<svg class="sil" viewBox="0 0 ${it.w} ${it.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path pathLength="1" d="${it.path}" fill="none" stroke="${stroke}" stroke-width="${(sw * it.w / 400).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Cała kolekcja (strona kolekcji): wszystkie przedmioty z data.js, także sprzedane i bez daty.
     Krótkie nazwy ≤ 24 znaki (docelowo pole w danych); ta sama lista co w glowna.html (SHORT2). */
  const SHORT_ALL = PICK.concat([['czerwony-stojak','Czerwony stojak na płyty'],['stolik-kawowy-waterfall','Stolik Waterfall, Driade'],['organizer-na-biurko-herlitz','Organizer Herlitz'],
    ['pomaranczowy-stojak','Pomarańczowy stojak LP'],['zielony-stojak','Zielony stojak na płyty'],['lampka-nocna-mis-heico-pomaranczowa','Miś Heico, pomarańczowy'],
    ['lampka-nocna-heico-w-ksztalcie','Lampka miś Heico'],['sofa-veranda-vico','Sofa Cassina Veranda'],['lampa-podlogowa-mis-messow-niebieska','Miś Messow, niebieski'],
    ['bialo-szary-kinkiet','Kinkiet UFO, szary'],['brutalistyczny-swiecznik','Świecznik fat lava'],['sofa-vico-magistretti-veranda-3','Sofa Veranda, 3-osobowa'],
    ['popielniczka-pamiatka','Popielniczka z Chicago'],['niebieski-kinkiet-belid','Kinkiet Belid'],['kinkiet-ceramiczny-hustadt','Kinkiet Hustadt fat lava'],
    ['zolty-stojak-plattofix','Stojak Plattofix'],['stojak-na-plyty-winylowe-drewniana','Stojak na płyty, drut'],['taca-worcester','Taca Worcester Ware'],
    ['wieszak-brutalistyczny','Wieszak, A. Łożykowski'],['pufa-sushi-donut','Moroso Sushi Donut']]);
  const FIX = { // ustalenia z właścicielem / z opisu produktu (jak w glowna.html)
    'waga-kuchenna-skladana-soehnle': { dec: 1970, yearLabel: '197X–198X', decName: 'Lata 70.–80.' },
    'niebieski-kinkiet-belid': { dec: 1990, yearLabel: 'XX w.', decName: 'Koniec XX wieku' } };
  function all() {
    return (window.LOTS || window.ITEMS || []).map((it, n) => {
      const f = Object.entries(FIX).find(([p]) => it.slug.startsWith(p)), fx = f && f[1];
      const dec = fx ? fx.dec : (it.year ? Math.max(1960, Math.min(2000, Math.floor(it.year / 10) * 10)) : null);
      const sold = it.status === 'sprzedany' || (it.price == null && !it.soon), key = dec ?? 'none'; // 6.12: bez ceny, ale „cena wkrótce” = dostępne
      return Object.assign({}, it, {
        n, dec, key, sold, kv: KV[key], decName: fx ? fx.decName : DECN[key],
        short: (SHORT_ALL.find(([p]) => it.slug.startsWith(p)) || [])[1] || it.name,
        yearLabel: fx ? fx.yearLabel : (!it.year ? 'b.d.' : (it.approx ? String(dec).slice(0, 3) + 'X' : String(it.year))),
        yearSort: it.year ? (it.approx ? it.year + 5 : it.year) : 9999,
        cut: it.cut || (BASE + 'cut/' + it.slug + '.webp'), // dostawa: tylko na stronie produktu (decyzja 23.11.2026)
        priceNum: it.soon === 'wkrotce' ? null : it.price ?? null, priceLabel: sold ? 'Sprzedane' : (it.price == null ? (it.soon === 'auction' ? 'na aukcji' : 'cena wkrótce') : it.soon === 'wkrotce' ? 'Wkrótce w sprzedaży' : it.price == null ? 'Cena wkrótce' : it.price.toLocaleString('pl-PL') + ' zł'),
        href: it.href || '/kolekcja/' });
    });
  }
  window.SLOY = { KV, DECN, items, silhouette, reduce, BASE, all };
})();
