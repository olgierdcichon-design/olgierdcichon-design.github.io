/* DZIENNIK — dane wpisów (prototyp). Docelowo każdy wpis = plik Markdown z nagłówkiem (frontmatter) w repo:
   /dziennik/<slug>.md  → build generuje stronę wpisu, hub, sitemap.xml (lastmod), RSS, llms.txt i dane strukturalne.
   SERIE = te same co w filmach (README toolkitu: F:\Filmy SLOY\_SLOY_video_toolkit\README.md, znaki z scripts/series_kv.py).
   Jedna rodzina SLOY: seria = koło w kolorze serii + granatowy znak; dekada przedmiotu = kropka + tekst (decyzja właściciela 24.11.2026).
   Format (film / tekst) to cecha wpisu, nie seria: film należy do swojej serii.
   Film NIGDY nie jest sam: zawsze powstaje z niego wpis blogowy o tym, co dzieje się na filmie (transkrypcja to tylko dodatek).
   real:true = wpis istniejący na sloy.pl (daty publikacji do potwierdzenia); real:false = przykład pokazujący skalę. */
/* EN: copy of ../dziennik-data.js with English series names, titles, leads, tags and labels (entry pages themselves stay PL). Keep in sync. */
(function () {
  // znaki serii przeniesione 1:1 z series_kv.icon_paths (współrzędne w polu [-1,1], skala 0.52 promienia koła)
  const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const R_ = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  const ICONS = {
    tv: [R_(-0.82, -0.55, 0.82, 0.45), R_(-0.62, -0.38, 0.32, 0.28), arc(0.58, -0.2, 0.08, 0, 360, 10), arc(0.58, 0.08, 0.08, 0, 360, 10),
      [[-0.5, 0.45], [-0.66, 0.86]], [[0.5, 0.45], [0.66, 0.86]], [[-0.36, -0.95], [0, -0.55], [0.36, -0.95]]],
    targi: [[[-0.18, -0.85], [0.18, -0.85], [0.12, -0.62], [0.42, -0.3], [0.45, 0.05], [0.28, 0.42], [-0.28, 0.42], [-0.45, 0.05], [-0.42, -0.3], [-0.12, -0.62], [-0.18, -0.85]],
      R_(-0.85, 0.42, 0.85, 0.92), [[-0.85, 0.67], [0.85, 0.67]]],
    wystawy: [R_(-0.85, -0.75, 0.85, 0.75), R_(-0.6, -0.5, 0.6, 0.5), [[-0.6, 0.38], [-0.2, -0.05], [0.05, 0.2], [0.28, 0.0], [0.6, 0.32]], arc(0.25, -0.24, 0.12, 0, 360)],
    block: [R_(-0.95, -0.55, 0.95, 0.2), [[-0.95, -0.3], [0.95, -0.3]], [[-0.95, -0.05], [0.95, -0.05]]]
      .concat([-0.5, 0, 0.5].map(x => [[x, -0.55], [x, 0.2]])).concat([-0.7, -0.23, 0.23, 0.7].map(x => [[x, 0.2], [x, 0.65]])).concat([[[-1.05, 0.65], [1.05, 0.65]]]),
    meble: [[[-0.42, -0.85], [-0.25, 0.05]], [[-0.36, 0.05], [0.6, 0.05]], [[-0.3, 0.05], [-0.5, 0.85]], [[0.52, 0.05], [0.7, 0.85]], [[-0.4, 0.45], [0.6, 0.45]]],
  };
  const SERIES = {
    formy:    { name: 'Found forms',      kv: '#FF850C', icon: 'tv',      about: 'conversations about design and architecture' },
    starocie: { name: 'Flea market finds', kv: '#FCD857', icon: 'targi',  about: 'what we spotted at flea markets and antique shops' },
    sztuka:   { name: 'Art',              kv: '#E8508C', icon: 'wystawy', about: 'exhibitions and looking at art' },
    arch:     { name: 'Architecture',     kv: '#3CC4A6', icon: 'block',   about: 'places we have visited' },
    design:   { name: 'Design stories',   kv: '#8EC1E6', icon: 'meble',   about: 'the stories of objects and designers' },
    sloy:     { name: 'SLOY',             kv: '#B49CF0', icon: 'sloy',    about: 'the brand, new arrivals, collaborations' },
  };
  // koło serii jako SVG (granatowa linia na kole w kolorze serii); SLOY: Ø z logo
  function disc(key, size = 22) {
    const s = SERIES[key], k = 0.52, sw = size < 30 ? 0.13 : 0.09;
    const ink = s.icon === 'sloy'
      ? `<ellipse cx="0" cy="0" rx=".4" ry=".44" fill="none" stroke="#18243E" stroke-width=".14"/><path d="M-.5 .62L.5 -.62" stroke="#18243E" stroke-width=".14" stroke-linecap="round"/>`
      : ICONS[s.icon].map(p => `<path d="M${p.map(([x, y]) => (x * k).toFixed(3) + ' ' + (y * k).toFixed(3)).join('L')}" fill="none" stroke="#18243E" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return `<svg class="disc" width="${size}" height="${size}" viewBox="-1 -1 2 2" aria-hidden="true" focusable="false"><circle r="1" fill="${s.kv}"/>${ink}</svg>`;
  }
  const POSTS = [
    { slug: 'sold-november-2026', mini: '/assets/dziennik-foto/miniatura-sprzedane-listopad-mis-messow.webp', series: 'sloy', real: true, date: '2026-12-06', min: 2, href: '/en/journal/sold-november-2026/',
      title: 'November at SLOY: six pieces that found new homes',
      lead: 'Fat lava wall lights, a glowing Messow bear, a Colani desk, two record racks and a glass bowl. All of them are in the film.',
      img: '/assets/dziennik-foto/miniatura-sprzedane-listopad-mis-messow.webp', tags: ['Sold in…', '1970s'] },
    { slug: 'targi-rzeczy-ladnych-krakow-design-fair-2026', mini: '/assets/dziennik-foto/miniatura-targi-rzeczy-ladnych-very-ugly-plates.webp', series: 'sloy', real: true, date: '2026-12-06', min: 4, href: '/en/journal/targi-rzeczy-ladnych-krakow-design-fair-2026/',
      title: 'Targi Rzeczy Ładnych, Kraków’s design fair: eight stands I can’t stop thinking about',
      lead: 'From neon modernism on posters to ceramic pierogi and 3D-printed lamps. A personal pick. The stalls are in the film too.',
      img: '/assets/dziennik-foto/miniatura-targi-rzeczy-ladnych-very-ugly-plates.webp', tags: ['Targi Rzeczy Ładnych', 'Polish design'] },
    { slug: 'boleslawiec-plates-de-niro-nobu-vintage-shop', mini: '/assets/dziennik-foto/miniatura-talerze-boleslawiec-nobu.webp', series: 'design', real: true, date: '2026-12-03', min: 5, href: '/en/journal/boleslawiec-plates-de-niro-nobu-vintage-shop/',
      title: 'Bolesławiec plates made for Nobu guests turned up in a second-hand shop',
      lead: 'Gifts from the Bolesławiec pottery to the Nobu founders turned up in Kansas City. I tell the story in the film.',
      img: '/assets/dziennik-foto/miniatura-talerze-boleslawiec-nobu.webp', tags: ['Bolesławiec pottery', 'Nobu'] },
    { slug: 'magistretti-veranda-sofa', mini: '/assets/dziennik-foto/miniatura-sofa-cassina-veranda-czerwona.webp', series: 'design', real: true, date: '2026-12-02', min: 6, href: '/en/journal/magistretti-veranda-sofa/',
      title: 'Cassina Veranda: Magistretti’s sofa that changes shape',
      lead: 'Vico Magistretti designed Veranda for Cassina in 1983. One sofa, several positions.',
      item: 'sofa-veranda-vico-magistretti-cassina', tags: ['Vico Magistretti', 'Cassina'] },
    { slug: 'pantone-color-of-the-year-how-its-chosen', mini: '/assets/dziennik-foto/miniatura-pantone-wzornik-kolorow.webp', mfot: 'Photo: Hannes Grobe, CC BY-SA 4.0 (background extended)', series: 'design', real: true, date: '2026-12-02', min: 5, href: '/en/journal/pantone-color-of-the-year-how-its-chosen/',
      title: 'Pantone Color of the Year 2027: who chose Aqua Splash?',
      lead: 'Who picks the Color of the Year, what they look at and why some people are not convinced. I talk it through in the film as well.',
      img: '/assets/dek-112/looped-glass-candle-holder-jagoda-glassworks-attributed-to-eugeniusz-dek-112-1.webp', tags: ['Pantone', 'Color of the Year'] },
    { slug: 'found-forms-ukryty-format', mini: '/assets/dziennik-foto/miniatura-ukryty-format.webp', series: 'formy', real: true, date: '2026-12-02', min: 4, href: '/en/journal/found-forms-ukryty-format/',
      title: 'Ukryty Format: a 1970s Polish holiday centre that needed no makeover',
      lead: 'A forest, a lake and a white building from the 1970s. See them in the film.',
      img: '/assets/dziennik-foto/ukryty-format-fasada.webp', tags: ['Found forms', 'Polish modernism'] },
    { slug: 'luigi-colani-designer', mini: '/assets/dziennik-foto/miniatura-luigi-colani.webp', mfot: 'Photo: Lukas Plewnia, CC BY-SA 2.0 (cropped)', series: 'design', real: true, date: '2026-12-02', min: 6, href: '/en/journal/luigi-colani-designer/',
      title: 'Luigi Colani, the man who designed everything',
      lead: 'A bathtub, a truck, a bicycle, a grand piano and a plane for a thousand passengers.',
      img: '/assets/meb-004/luigi-colani-desk-for-flototto-with-wila-lamp-meb-004-1.webp', tags: ['Luigi Colani', 'Space Age'] },
    { slug: 'kintsugi-golden-repair', mini: '/assets/dziennik-foto/miniatura-kintsugi-naczynie.webp', mfot: 'Photo: Vanderbilt University, public domain', series: 'design', real: true, date: '2026-12-02', min: 3, href: '/en/journal/kintsugi-golden-repair/',
      title: 'Kintsugi: the art of golden repair',
      lead: 'A broken bowl usually ends up in the bin. In Japan it may get golden seams.',
      img: '/assets/ser-134/danish-bangholm-ceramic-bowl-with-blue-glaze-ser-134-1.webp', tags: ['Kintsugi', 'Ceramics'] },
    { slug: 'how-to-clean-and-store-old-ceramics', mini: '/assets/dziennik-foto/miniatura-miska-ceramiczna-pomaranczowa.webp', series: 'sloy', real: true, date: '2026-12-02', min: 3, href: '/en/journal/how-to-clean-and-store-old-ceramics/',
      title: 'Can you put vintage pottery in the dishwasher?',
      lead: 'What you can wash, what only needs dusting, and what to do with a crack.',
      img: '/assets/ser-189/knabstrup-ceramic-bowl-with-red-glaze-denmark-1970s-ser-189-1.webp', tags: ['Ceramics', 'Care'] },
    { slug: 'how-to-care-for-vintage-wooden-furniture', mini: '/assets/dziennik-foto/miniatura-stolik-alburette.webp', series: 'sloy', real: true, date: '2026-12-02', min: 3, href: '/en/journal/how-to-care-for-vintage-wooden-furniture/',
      title: 'How to care for wooden furniture: dust, wax and spray',
      lead: 'A soft cloth, a calm spot and wax once a year. And spray polish? That depends.',
      img: '/assets/meb-093/alburette-table-with-a-patterned-black-glass-top-brass-trim-and-meb-093-1.webp', tags: ['Wood', 'Care'] },
    { slug: 'kasia-sobala-meble-z-powrotem-tufting', mini: '/assets/dziennik-foto/miniatura-krzeslo-labofa-tufting.webp', series: 'sloy', real: true, date: '2026-12-02', min: 7, href: '/en/journal/kasia-sobala-meble-z-powrotem-tufting/',
      title: 'A hand-tufted Labofa chair: SLOY × Kasia Sobala of “Meble z Powrotem”',
      lead: 'A 1960s Labofa swivel chair in a hand-tufted cover by artist Kasia Sobala. How the upholstery was made, and what’s left of the Danish original.',
      img: '/assets/meb-164/labofa-swivel-chair-with-hand-tufted-upholstery-by-kasia-sobala-meb-164-1.webp', tags: ['Tufting', 'Labofa', 'Kasia Sobala', 'Meble z Powrotem'] },
    { slug: 'fat-lava-how-to-identify', mini: '/assets/dziennik-foto/miniatura-roth-keramik-dzbanek.webp', mfot: 'Photo: Joostik, CC0', series: 'design', real: true, date: '2026-12-02', min: 7, href: '/en/journal/fat-lava-how-to-identify/',
      title: 'Fat lava: how to identify West German pottery',
      lead: 'Fat lava is West German pottery with a thick, crusty glaze. The glaze, the base, the shape number and the condition.',
      item: 'kinkiet-ceramiczny-pan-leuchten-fat-lava', tags: ['Fat lava', 'West German pottery', 'Pan Leuchten'] },
    { slug: 'memphis-postmodern-design', mini: '/assets/dziennik-foto/miniatura-valentine-olivetti.webp', mfot: 'Photo: Sailko, CC BY 3.0 (cropped)', series: 'design', real: true, date: '2026-12-02', min: 7, href: '/en/journal/memphis-postmodern-design/',
      title: 'Memphis and postmodernism: design that set out to provoke',
      lead: 'The Memphis group formed in Milan in December 1980 around Ettore Sottsass. What did it leave in 1980s and 1990s furniture?',
      item: 'zestaw-krzesla-lord-yo', tags: ['Memphis', 'Ettore Sottsass', 'Postmodernism'] },
    { slug: 'heico-messow-bear-lamps', mini: '/assets/dziennik-foto/miniatura-lampka-mis-heico.webp', series: 'design', real: true, date: '2026-12-02', min: 4, href: '/en/journal/heico-messow-bear-lamps/',
      title: 'Heico vs Messow bear lamps: history and how to tell',
      lead: 'Heico and Messow: what marks, boxes and looks can tell you.',
      item: 'lampka-nocna-mis-heico-pomaranczowa', tags: ['Heico', 'Messow', 'Lumibär'] },
    { slug: 'lexicon-cassina', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/en/journal/lexicon-cassina/',
      title: 'Cassina: the Italian maker of Le Corbusier and Magistretti',
      lead: 'Lexicon: a furniture maker from Meda founded in 1927, the I Maestri collection and the Veranda sofas.',
      item: 'sofa-vico-magistretti-veranda-3-osobowa', tags: ['Lexicon', 'Cassina', 'Le Corbusier'] },
    { slug: 'lexicon-heico-messow', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/en/journal/lexicon-heico-messow/',
      title: 'Heico and Messow: German animal-shaped lamps',
      lead: 'Lexicon: what is known about the Heico and Messow brands, and what is not.',
      item: 'lampka-nocna-mis-heico-pomaranczowa', tags: ['Lexicon', 'Heico', 'Messow'] },
  ];
  const KV = { 1960: '#3CC4A6', 1970: '#FF850C', 1980: '#B49CF0', 1990: '#E8508C', 2000: '#8EC1E6', none: '#FCD857' };
  const DEC = { 1960: '1960s', 1970: '1970s', 1980: '1980s', 1990: '1990s', 2000: 'after 2000', none: 'undated' };
  const B = '/assets/strona-glowna/';
  POSTS.forEach(p => {
    const it = p.item && (window.ITEMS || []).find(i => i.slug.startsWith(p.item));
    p.it = it || null;
    p.dec = it && it.year ? Math.max(1960, Math.min(2000, Math.floor(it.year / 10) * 10)) : null;
    p.kv = KV[p.dec ?? 'none']; p.decName = it ? DEC[p.dec ?? 'none'] : null; // wpis bez przedmiotu: bez dekady
    p.cut = it ? B + 'cut/' + it.slug + '.webp' : null;
    p.photo = it && it.photo ? B + 'photo/' + it.slug + '.webp' : (p.img || p.cut);
    p.fmt = p.fmt || 'tekst';
    p.s = SERIES[p.series];
    p.href = p.href || '/en/dziennik/';
    p.dateLabel = new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    // każdy film ma pełny wpis o tym, co dzieje się na filmie (zasada właściciela 24.11.2026), więc też czas czytania
    p.min = p.min || 3;
    p.meta = p.fmt === 'film' ? '▶ ' + p.dur + ' · ' + p.min + ' min read' : p.min + ' min read';
  });
  POSTS.sort((a, b) => b.date.localeCompare(a.date));
  const tags = {};
  POSTS.forEach(p => p.tags.forEach(t => (tags[t] = (tags[t] || 0) + 1)));
  window.DZ = { SERIES, disc, POSTS, KV, DEC, tags };
})();
