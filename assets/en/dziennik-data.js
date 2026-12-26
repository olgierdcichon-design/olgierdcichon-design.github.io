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
  // koło serii jako SVG (granatowa linia na kole w kolorze serii); SLOY: Ø wycięte z logo (jak koło serii na filmach)
  function disc(key, size = 22) {
    const s = SERIES[key], k = 0.52, sw = size < 30 ? 0.13 : 0.09;
    const ink = s.icon === 'sloy'
      ? `<image href="data:image/webp;base64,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" x="-.487" y="-.525" width=".973" height="1.05"/>`
      : ICONS[s.icon].map(p => `<path d="M${p.map(([x, y]) => (x * k).toFixed(3) + ' ' + (y * k).toFixed(3)).join('L')}" fill="none" stroke="#18243E" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    return `<svg class="disc" width="${size}" height="${size}" viewBox="-1 -1 2 2" aria-hidden="true" focusable="false"><circle r="1" fill="${s.kv}"/>${ink}</svg>`;
  }
  const POSTS = [
    { slug: 'lexicon-philippe-starck', mini: '/assets/dziennik-foto/miniatura-leksykon-philippe-starck.webp', series: 'design', real: true, date: '2027-01-02', min: 2, href: '/en/journal/lexicon-philippe-starck/',
      title: 'Philippe Starck: from Café Costes to Juicy Salif',
      lead: 'Lexicon: the Café Costes, Juicy Salif for Alessi and a plastic club chair for Driade.',
      item: 'zestaw-krzesla-lord-yo', tags: ['Lexicon', 'Philippe Starck', 'Driade'] },
    { slug: 'lexicon-ligne-roset', mini: '/assets/dziennik-foto/miniatura-leksykon-ligne-roset.webp', series: 'design', real: true, date: '2026-12-31', min: 3, href: '/en/journal/lexicon-ligne-roset/',
      title: 'Ligne Roset: from parasol canes to the Togo sofa',
      lead: 'The French furniture maker started with parasol canes and is now known for soft, low seating. In brief: Ligne Roset and the designers worth knowing.',
      img: '/assets/dziennik-foto/miniatura-leksykon-ligne-roset.webp', tags: ['Lexicon', 'Ligne Roset', 'French design'] },
    { slug: 'lexicon-ettore-sottsass', mini: '/assets/dziennik-foto/miniatura-leksykon-ettore-sottsass.webp', series: 'design', real: true, date: '2026-12-30', min: 2, href: '/en/journal/lexicon-ettore-sottsass/',
      title: 'Ettore Sottsass: from the Valentine typewriter to Memphis',
      lead: 'Lexicon: the red Valentine for Olivetti, the Sottsass Associati studio and the Memphis group.',
      img: '/assets/lmp-034/white-zumtobel-staff-id-s-floor-lamp-by-ettore-sottsass-lmp-034-1.webp', tags: ['Lexicon', 'Ettore Sottsass', 'Memphis'] },
    { slug: 'lexicon-knabstrup', mini: '/assets/dziennik-foto/nasza-misa-knabstrup-ser-189.webp', series: 'design', real: true, date: '2026-12-29', min: 3, href: '/en/journal/lexicon-knabstrup/',
      title: 'Knabstrup Keramik: from flowerpots to everyday Danish ceramics',
      lead: 'A Danish pottery in Zealand that began with bricks and flowerpots and went on to make stoneware and spice jars that still sit in summer houses across the country. A short history of Knabstrup.',
      img: '/assets/dziennik-foto/nasza-misa-knabstrup-ser-189.webp', tags: ['Lexicon', 'Knabstrup', 'Danish ceramics'] },
    { slug: 'space-age-design', mini: '/assets/lmp-029/pan-leuchten-ceramic-ufo-wall-light-white-and-grey-lmp-029-1.webp', series: 'design', real: true, date: '2026-12-28', min: 10, href: '/en/journal/space-age-design/',
      title: 'Space age style: how space came into the living room',
      lead: 'After Sputnik, designers began to think of the home as the deck of a spaceship. Armchairs turned into capsules, lamps into saucers, and plastic furniture lost its corners.',
      img: '/assets/lmp-029/pan-leuchten-ceramic-ufo-wall-light-white-and-grey-lmp-029-1.webp', tags: ['Space age', 'Design of the 1960s and 70s', 'Plastic furniture'] },
    { slug: 'new-years-eve-architecture-icons', mini: '/assets/dziennik-foto/sylwester-miniatura.webp', mfot: 'Photo: Rob Chandler, CC BY-SA 2.0 (cropped)', series: 'design', real: true, date: '2026-12-27', min: 8, href: '/en/journal/new-years-eve-architecture-icons/',
      title: 'New Year’s Eve under architecture icons: from Katowice to Sydney',
      lead: 'Ten buildings on six continents where cities welcome the New Year, and the squares left open in front of them.',
      img: '/assets/dziennik-foto/sylwester-sydney.webp', tags: ['Architecture', 'Modernism', 'New Year’s Eve'] },
    { slug: 'lexicon-moroso', mini: '/assets/dziennik-foto/miniatura-leksykon-moroso.webp', series: 'design', real: true, date: '2026-12-26', min: 3, href: '/en/journal/lexicon-moroso/',
      title: 'Moroso: an Italian family that makes seats for designers',
      lead: 'A family firm from Udine makes seating you look at first. In brief: where Moroso came from and which designers gave it its face.',
      img: '/assets/dziennik-foto/miniatura-leksykon-moroso.webp', tags: ['Lexicon', 'Moroso', 'Italian design'] },
    { slug: 'lexicon-artemide', mini: '/assets/dziennik-foto/miniatura-leksykon-artemide.webp', series: 'design', real: true, date: '2026-12-25', min: 3, href: '/en/journal/lexicon-artemide/',
      title: 'Artemide: the Italian lamp maker, from Eclisse to Tolomeo',
      lead: 'An Italian lighting company founded in 1960 by an aeronautical engineer. In brief: who designed for Artemide and which lamps ended up in museums.',
      img: '/assets/dziennik-foto/miniatura-leksykon-artemide.webp', tags: ['Lexicon', 'Artemide', 'Italian design'] },
    { slug: 'christmas-in-polish-1970s-interiors', mini: '/assets/dziennik-foto/swieta-prl-miniatura.webp', series: 'design', real: true, date: '2026-12-24', min: 5, href: '/en/journal/christmas-in-polish-1970s-interiors/',
      title: 'Christmas in a Polish Communist-Era Flat: Tree, Ornaments, Table',
      lead: 'A wall unit, a foil chain and pressed glass: what museums confirm about Christmas in communist-era Poland.',
      img: '/assets/dziennik-foto/swieta-prl-miniatura.webp', tags: ['Christmas in communist Poland', 'Wall unit', 'Pressed glass'] },
    { slug: 'herrnhut-star-paper-stars', series: 'design', real: true, date: '2026-12-23', min: 3, href: '/en/journal/herrnhut-star-paper-stars/',
      title: 'The Herrnhut Star: Christmas design made of geometry',
      lead: '25 points, 17 square and 8 triangular, with a bulb inside. Where the Herrnhut star came from and how it is built.',
      img: '/assets/dziennik-foto/gwiazda-herrnhut-miniatura.webp', tags: ['Herrnhut star', 'Christmas decorations', 'Geometry'] },
    { slug: 'danish-christmas-plates', series: 'design', real: true, date: '2026-12-22', min: 4, href: '/en/journal/danish-christmas-plates/',
      title: 'Danish Christmas plates: how to read the year and the maker',
      lead: 'A blue plate with a winter scene and a year on the rim. How to read the year, the maker and the base.',
      img: '/assets/dziennik-foto/talerze-swiateczne-miniatura.webp', tags: ['Danish pottery', 'Royal Copenhagen', 'How to identify'] },
    { slug: 'vinyl-record-stand', mini: '/assets/dziennik-foto/miniatura-stojak-na-plyty-winylowe.webp', series: 'sloy', real: true, date: '2026-12-22', min: 4, href: '/en/journal/vinyl-record-stand/',
      title: 'Vinyl record stand: how to choose one and how many records it holds',
      lead: 'Dimensions and capacity of the stands on our shelf, from a Plattofix for 50 LPs to Veritas modules.',
      img: '/assets/dziennik-foto/miniatura-stojak-na-plyty-winylowe.webp', tags: ['Record stand', 'Vinyl', 'Guide'] },
    { slug: 'lexicon-louis-poulsen', mini: '/assets/dziennik-foto/miniatura-leksykon-louis-poulsen.webp', series: 'design', real: true, date: '2026-12-21', min: 2, href: '/en/journal/lexicon-louis-poulsen/',
      title: 'Louis Poulsen: from an import business to Danish PH lamps',
      lead: 'Lexicon: an import business from 1874, Poul Henningsen and the PH lamps.',
      item: 'para-lamp-louis-poulsen-unispot', tags: ['Lexicon', 'Louis Poulsen', 'Danish design'] },
    { slug: 'mid-century-modern-explained', series: 'design', real: true, date: '2026-12-20', min: 4, href: '/en/journal/mid-century-modern-explained/',
      title: 'Mid-century modern explained: dates, features, how to spot it',
      lead: 'Which years the style covers, how to recognise it and how it differs from things that merely look similar.',
      img: '/assets/meb-164/labofa-swivel-chair-with-hand-tufted-upholstery-by-kasia-sobala-meb-164-1.webp', tags: ['Mid-century modern', 'Danish design', 'Style'] },
    { slug: 'krakow-szopka-wigilia-unesco', mini: '/assets/dziennik-foto/szopka-gillert-2019-cala.webp', mfot: 'Photo: JagaKRA, CC BY-SA 4.0 (cropped, background extended)', series: 'design', real: true, date: '2026-12-19', min: 6, href: '/en/journal/krakow-szopka-wigilia-unesco/',
      title: 'Kraków Szopka and Wigilia on the UNESCO List',
      lead: 'Kraków szopka-making joined the UNESCO list in 2018, and Wigilia, the Polish Christmas Eve, in December 2026. Here is what exactly was inscribed and where to see szopkas.',
      img: '/assets/dziennik-foto/szopka-gillert-2019-cala.webp', tags: ['Kraków szopka', 'Wigilia', 'UNESCO'] },
    { slug: 'luigi-colani-two-manifestos', mini: '/assets/dziennik-foto/colani-manifesty-szezlong-bok.webp', series: 'design', real: true, date: '2026-12-18', min: 5, href: '/en/journal/luigi-colani-two-manifestos/',
      title: 'Manifestos: Luigi Colani, from plastic to rattan',
      lead: 'His first manifesto came in a plastic case, and the second put plastic on trial. Two texts by Colani, some 35 years apart.',
      img: '/assets/dziennik-foto/colani-manifesty-szezlong-bok.webp', tags: ['Luigi Colani', 'Manifestos', 'Rattan'] },
    { slug: 'w-germany-on-the-base', mini: '/assets/dziennik-foto/miniatura-w-germany.webp', series: 'design', real: true, date: '2026-12-17', min: 4, href: '/en/journal/w-germany-on-the-base/',
      title: 'W. Germany on the base: how old is the piece?',
      lead: 'W. Germany points to West Germany and the years 1949–1990. Here is how to narrow that down, and what the mark cannot tell you.',
      img: '/assets/dziennik-foto/miniatura-w-germany.webp', tags: ['W. Germany', 'How to identify', 'West German pottery'] },
    { slug: 'animal-shaped-furniture', mini: '/assets/dziennik-foto/zwierze-mebel-owce-lalanne-kadr.webp', mfot: 'Photo: Jippee, CC0 (cropped)', series: 'design', real: true, date: '2026-12-16', min: 6, href: '/en/journal/animal-shaped-furniture/',
      title: 'When an animal becomes furniture: from lion paws to Lalanne sheep',
      lead: 'An Egyptian chair on lion paws, the Eames Elephant, sheep to sit on and a bear bench. Where animal-shaped furniture comes from.',
      img: '/assets/dziennik-foto/zwierze-mebel-owce-lalanne-kadr.webp', tags: ['Animal-shaped furniture', 'François-Xavier Lalanne', 'Design history'] },
    { slug: 'history-of-christmas-baubles', mini: '/assets/dziennik-foto/miniatura-historia-bombek.webp', mfot: 'Photo: LadyDragonflyCC, CC BY 2.0 (cropped)', series: 'design', real: true, date: '2026-12-15', min: 5, href: '/en/journal/history-of-christmas-baubles/',
      title: 'The History of Christmas Baubles: Where Did They Come From?',
      lead: 'Lauscha in Thuringia, silvered glass, Woolworth\'s exports, ornaments in communist-era Poland and a wooden Bauhaus-era set.',
      img: '/assets/dziennik-foto/miniatura-historia-bombek.webp', tags: ['Christmas', 'Object history'] },
    { slug: 'hotel-cracovia-krakow-auction-house', mini: '/assets/dziennik-foto/cracoviac-szezlong-colani.webp', series: 'sloy', real: true, date: '2026-12-14', min: 3, href: '/en/journal/hotel-cracovia-krakow-auction-house/',
      title: 'Hotel Cracovia in Kraków: what is inside today?',
      lead: 'A former modernist hotel, the Cracoviac auction house and its first sale: Mehoffer, Weiss and Luigi Colani.',
      img: '/assets/dziennik-foto/cracoviac-szezlong-colani.webp', tags: ['Architecture', 'Kraków', 'Luigi Colani'] },
    { slug: 'vintage-christmas-table', series: 'sloy', real: true, date: '2026-12-13', min: 5, href: '/en/journal/vintage-christmas-table/',
      title: 'A vintage Christmas table: serving dishes, stoneware, candlesticks, tableware',
      lead: 'How to mix tableware from different sets, serving dishes, stoneware and candlesticks so a festive table works as a whole.',
      img: '/assets/dziennik-foto/miniatura-stol-wigilijny.webp', tags: ['Christmas table', 'Vintage tableware', 'Christmas'] },
    { slug: 'contemporary-polish-designers', mini: '/assets/dziennik-foto/projektanci-pani-jurek-2.webp', series: 'design', real: true, date: '2026-12-12', min: 8, href: '/en/journal/contemporary-polish-designers/',
      title: 'Contemporary Polish designers: 14 names worth knowing',
      lead: 'A sofa cut in half, an armchair made in plasticine and fringes from a 3D printer. 14 designers and studios to start with. With a film.',
      img: '/assets/dziennik-foto/projektanci-pani-jurek-2.webp', tags: ['Polish design', 'Designers'] },
    { slug: 'formy-zastane-maciej-czarnecki', mini: '/assets/dziennik-foto/czarnecki-album.webp', series: 'formy', real: true, date: '2026-12-11', min: 7, href: '/en/journal/found-forms-maciej-czarnecki/',
      title: 'Maciej Czarnecki: photographing Polish modernism before it disappears',
      lead: 'He arrived at a paper mill to find a pile of rubble. A conversation about vanishing modernism and his new book.',
      img: '/assets/dziennik-foto/czarnecki-album.webp', tags: ['Found forms', 'Modernism'] },
    { slug: 'pinterest-predicts-2027-interior-trends', mini: '/assets/dziennik-foto/pinterest-murano-zyrandol.webp', mfot: 'Photo: Didier Descouens, CC BY-SA 4.0', series: 'design', real: true, date: '2026-12-08', min: 6, href: '/en/journal/pinterest-predicts-2027-interior-trends/',
      title: 'Pinterest Predicts 2027: interior trends with a past',
      lead: 'Five interior trends from Pinterest’s report: Murano glass, patina, records on the shelf, purple with red and the hotel at home. Plus how to read the percentages. I cover them in the film too.',
      img: '/assets/dziennik-foto/pinterest-murano-zyrandol.webp', tags: ['Pinterest Predicts', '2027 trends'] },
    { slug: 'vintage-gift-ideas-how-to-choose', mini: '/assets/dziennik-foto/miniatura-prezent-vintage-talerz-royal-copenhagen.webp', series: 'sloy', real: true, date: '2026-12-07', min: 11, href: '/en/journal/vintage-gift-ideas-how-to-choose/',
      title: 'Vintage gift ideas: how to choose a gift with a story',
      lead: 'From a 1970 plate to a sofa for the first Christmas in a new home: how to choose a vintage gift, what to check and how to give its story too.',
      img: '/assets/dziennik-foto/miniatura-prezent-vintage-talerz-royal-copenhagen.webp', tags: ['Vintage gifts', 'Christmas'] },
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
    { slug: 'fat-lava-how-to-identify', mini: '/assets/dziennik-foto/miniatura-swiecznik-fat-lava-dek-100.webp',series: 'design', real: true, date: '2026-12-02', min: 7, href: '/en/journal/fat-lava-how-to-identify/',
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
    { slug: 'lexicon-vico-magistretti', mini: '/assets/dziennik-foto/miniatura-sofa-veranda-1983-tlo.webp', series: 'design', real: true, date: '2026-12-10', min: 2, href: '/en/journal/lexicon-vico-magistretti/',
      title: 'Vico Magistretti: architect and designer from Milan',
      lead: 'Lexicon: the Eclisse and Atollo lamps and the Veranda sofa.',
      item: 'sofa-veranda-vico-magistretti-cassina', tags: ['Lexicon', 'Vico Magistretti', 'Cassina'] },
    { slug: 'lexicon-cassina', mini: '/assets/dziennik-foto/miniatura-sofa-veranda-1983-tlo.webp', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/en/journal/lexicon-cassina/',
      title: 'Cassina: the Italian maker of Le Corbusier and Magistretti furniture',
      lead: 'Lexicon: a furniture maker from Meda founded in 1927, the I Maestri collection and the Veranda sofas.',
      item: 'sofa-vico-magistretti-veranda-3-osobowa', tags: ['Lexicon', 'Cassina', 'Le Corbusier'] },
    { slug: 'lexicon-heico-messow', mini: '/assets/dziennik-foto/miniatura-lampka-mis-heico.webp', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/en/journal/lexicon-heico-messow/',
      title: 'Heico and Messow: German animal-shaped lamps',
      lead: 'Lexicon: what is known about the Heico and Messow brands, and what is not.',
      item: 'lampka-nocna-mis-heico-pomaranczowa', tags: ['Lexicon', 'Heico', 'Messow'] },
    { slug: 'lexicon-driade', mini: '/assets/dziennik-foto/miniatura-leksykon-driade-waterfall.webp', series: 'design', real: true, date: '2026-12-09', min: 2, href: '/en/journal/lexicon-driade/',
      title: 'Driade: the Italian furniture brand of the Astori family',
      lead: 'Lexicon: a family firm from 1968, Starck, and the Waterfall table by Fredrikson Stallard.',
      item: 'stolik-kawowy-waterfall', tags: ['Lexicon', 'Driade', 'Philippe Starck'] },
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
  // 18.12 właściciel: czytanie po kolei. Na dole wpisu Poprzedni/Następny wpis (wg daty); aktualizuje się samo z tych danych
  (() => {
    const today = new Date().toLocaleDateString('sv'), L = POSTS.filter(p => !p.date || p.date <= today);
    const i = L.findIndex(p => p.slug && location.pathname.includes('/' + p.slug + '/'));
    if (i < 0 || !document.body) return;
    const older = L[i + 1], newer = L[i - 1];
    if (!older && !newer) return;
    const lk = (p, lb, cl) => p ? `<a class="${cl}" href="${p.href}"><span class="lb">${lb}</span><span class="t">${p.title}</span></a>` : '<span></span>';
    const n = document.createElement('nav'); n.className = 'kolejno'; n.setAttribute('aria-label', 'More stories');
    n.innerHTML = lk(older, 'Previous story', 'pv') + lk(newer, 'Next story', 'nx');
    const st = document.createElement('style');
    st.textContent = '.kolejno{clear:both;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:48px 0}.kolejno a{display:flex;flex-direction:column;gap:6px;padding:16px 18px;border:1.5px solid #18243E;border-radius:4px;background:#fff;color:#18243E;text-decoration:none}.kolejno a:hover .t{text-decoration:underline}.kolejno .nx{text-align:right}.kolejno .lb{font-size:12px;letter-spacing:.08em;text-transform:uppercase}.kolejno .t{font-weight:600;font-size:17px;line-height:1.3}@media(max-width:600px){.kolejno{grid-template-columns:1fr}.kolejno .nx{text-align:left}}';
    document.head.append(st);
    const c = document.getElementById('czytaj-dalej');
    if (c) c.before(n); else (document.querySelector('main article') || document.querySelector('main') || document.body).append(n);
  })();
})();
