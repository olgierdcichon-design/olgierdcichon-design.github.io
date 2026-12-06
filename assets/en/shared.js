/* EN version of ../shared.js (shared data and helpers for the SLOY page prototypes).
   Same logic as PL; only labels, short names and price format are English. Keep in sync with ../shared.js.
   Product data: ../../strona-glowna/data.js (window.ITEMS, names in Polish; EN names for search come from the short names below). */
(function () {
  const BASE = '/assets/strona-glowna/';
  const KV = { 1960: '#3CC4A6', 1970: '#FF850C', 1980: '#B49CF0', 1990: '#E8508C', 2000: '#8EC1E6', none: '#FCD857' };
  const DECN = { 1960: '1960s', 1970: '1970s', 1980: '1980s', 1990: '1990s', 2000: 'After 2000', none: 'Undated' };
  const money = v => 'PLN ' + v.toLocaleString('en-GB');
  // featured objects + short English names (target: a field in the product data)
  const PICK = [
    ['popielniczka-fat-lava', 'Fat lava ashtray'],
    ['kinkiet-ceramiczny-pan-leuchten-fat-lava-new-old-stock', 'Pan Leuchten wall light'],
    ['pomaranczowy-zestaw-tacek', 'Dessert trays'],
    ['para-lamp-louis-poulsen', 'Louis Poulsen Unispot'],
    ['misa-ceramiczna-knabstrup', 'Knabstrup bowl'],
    ['lampa-podlogowa-mis-messow-niebieska', 'Messow bear lamp'],
    ['fotel-zen', 'Zen armchair, Ligne Roset'],
    ['sofa-vico-magistretti-veranda-portovenere', 'Cassina Portovenere sofa'],
    ['lampa-stolowa-kot', 'Heico cat lamp'],
    ['2-kinkiety-lumina', 'Lumina Emi wall lights'],
    ['lampa-stolowa-energy-light', 'Energy Light lamp'],
    ['czerwona-lampka-artemide', 'Artemide Microlight'],
    ['zestaw-krzesla-lord-yo', 'Starck Lord Yo and Lord Yi'],
    ['waga-kuchenna-skladana-soehnle', 'Soehnle kitchen scale'],
    ['bialy-kinkiet-ufo', 'Pan Leuchten UFO wall light'],
    ['czarna-misa-rigon', 'Rigon black bowl'],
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
      price: it.price != null ? money(it.price) : '', priceNum: it.price ?? null,
      href: it.href || '/en/kolekcja/',
    });
  }).filter(Boolean);
  function silhouette(it, stroke = '#18243E', sw = 2.2) {
    if (!it.path) return '';
    return `<svg class="sil" viewBox="0 0 ${it.w} ${it.h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path pathLength="1" d="${it.path}" fill="none" stroke="${stroke}" stroke-width="${(sw * it.w / 400).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // whole collection: short names ≤ 24 characters
  const SHORT_ALL = PICK.concat([['czerwony-stojak','Red record rack'],['stolik-kawowy-waterfall','Driade Waterfall table'],['organizer-na-biurko-herlitz','Herlitz desk organiser'],
    ['pomaranczowy-stojak','Orange desk organiser'],['zielony-stojak','Green record rack'],['lampka-nocna-mis-heico-pomaranczowa','Heico bear lamp, orange'],
    ['lampka-nocna-heico-w-ksztalcie','Heico bear lamp'],['sofa-veranda-vico','Cassina Veranda sofa'],['lampa-podlogowa-mis-messow-niebieska','Messow bear lamp, blue'],
    ['bialo-szary-kinkiet','Grey UFO wall light'],['brutalistyczny-swiecznik','Fat lava candlestick'],['sofa-vico-magistretti-veranda-3','Veranda three-seater'],
    ['popielniczka-pamiatka','Chicago souvenir ashtray'],['niebieski-kinkiet-belid','Belid wall light'],['kinkiet-ceramiczny-hustadt','Hustadt fat lava sconce'],
    ['zolty-stojak-plattofix','Plattofix record rack'],['stojak-na-plyty-winylowe-drewniana','Wire record rack'],['taca-worcester','Worcester Ware tray'],
    ['wieszak-brutalistyczny','Coat rack, A. Łożykowski'],['pufa-sushi-donut','Moroso Sushi Donut']]);
  const FIX = {
    'waga-kuchenna-skladana-soehnle': { dec: 1970, yearLabel: '197X–198X', decName: '1970s–80s' },
    'niebieski-kinkiet-belid': { dec: 1990, yearLabel: 'C20', decName: 'Late 20th century' } };
  function all() {
    return (window.LOTS || window.ITEMS || []).map((it, n) => {
      const f = Object.entries(FIX).find(([p]) => it.slug.startsWith(p)), fx = f && f[1];
      const dec = fx ? fx.dec : (it.year ? Math.max(1960, Math.min(2000, Math.floor(it.year / 10) * 10)) : null);
      const sold = it.status === 'sprzedany' || (it.price == null && !it.soon), key = dec ?? 'none'; // 6.12: no price but "price coming soon" = available
      return Object.assign({}, it, {
        n, dec, key, sold, kv: KV[key], decName: fx ? fx.decName : DECN[key],
        short: (SHORT_ALL.find(([p]) => it.slug.startsWith(p)) || [])[1] || it.name,
        yearLabel: fx ? fx.yearLabel : (!it.year ? 'n/d' : (it.approx ? String(dec).slice(0, 3) + 'X' : String(it.year))),
        yearSort: it.year ? (it.approx ? it.year + 5 : it.year) : 9999,
        cut: it.cut || (BASE + 'cut/' + it.slug + '.webp'),
        priceNum: it.soon === 'wkrotce' ? null : it.price ?? null, priceLabel: sold ? 'Sold' : (it.price == null ? (it.soon === 'auction' ? 'At auction' : 'Price soon') : it.soon === 'wkrotce' ? 'Coming soon' : it.price == null ? 'Price coming soon' : money(it.price)),
        href: it.href || '/en/kolekcja/' });
    });
  }
  window.SLOY = { KV, DECN, items, silhouette, reduce, BASE, all, money, SHORT_ALL };
})();
