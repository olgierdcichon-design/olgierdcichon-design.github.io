/* DZIENNIK — dane wpisów (prototyp). Docelowo każdy wpis = plik Markdown z nagłówkiem (frontmatter) w repo:
   /dziennik/<slug>.md  → build generuje stronę wpisu, hub, sitemap.xml (lastmod), RSS, llms.txt i dane strukturalne.
   SERIE = te same co w filmach (README toolkitu: F:\Filmy SLOY\_SLOY_video_toolkit\README.md, znaki z scripts/series_kv.py).
   Jedna rodzina SLOY: seria = koło w kolorze serii + granatowy znak; dekada przedmiotu = kropka + tekst (decyzja właściciela 24.11.2026).
   Format (film / tekst) to cecha wpisu, nie seria: film należy do swojej serii.
   Film NIGDY nie jest sam: zawsze powstaje z niego wpis blogowy o tym, co dzieje się na filmie (transkrypcja to tylko dodatek).
   real:true = wpis istniejący na sloy.pl (daty publikacji do potwierdzenia); real:false = przykład pokazujący skalę. */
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
    formy:    { name: 'Formy zastane',    kv: '#FF850C', icon: 'tv',      about: 'wywiady o designie i architekturze' },
    starocie: { name: 'Starocie',         kv: '#FCD857', icon: 'targi',   about: 'co zobaczyliśmy na targach i w sklepach ze starociami' },
    sztuka:   { name: 'Sztuka',           kv: '#E8508C', icon: 'wystawy', about: 'wystawy i oglądanie sztuki' },
    arch:     { name: 'Architektura',     kv: '#3CC4A6', icon: 'block',   about: 'miejsca, które odwiedziliśmy' },
    design:   { name: 'Historie designu', kv: '#8EC1E6', icon: 'meble',   about: 'historie przedmiotów i projektantów' },
    sloy:     { name: 'SLOY',             kv: '#B49CF0', icon: 'sloy',    about: 'marka, nowości, współprace' },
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
    { slug: 'leksykon-philippe-starck', mini: '/assets/dziennik-foto/miniatura-leksykon-philippe-starck.webp', series: 'design', real: true, date: '2027-01-02', min: 2, href: '/dziennik/leksykon-philippe-starck/',
      title: 'Philippe Starck: od Café Costes do Juicy Salif',
      lead: 'Leksykon: Café Costes, Juicy Salif dla Alessi i fotel klubowy z tworzywa dla Driade.',
      item: 'zestaw-krzesla-lord-yo', tags: ['Leksykon', 'Philippe Starck', 'Driade'] },
    { slug: 'leksykon-ligne-roset', mini: '/assets/dziennik-foto/miniatura-leksykon-ligne-roset.webp', series: 'design', real: true, date: '2026-12-31', min: 3, href: '/dziennik/leksykon-ligne-roset/',
      title: 'Ligne Roset: od parasoli do sofy Togo',
      lead: 'Francuska firma meblowa zaczynała od lasek do parasoli, a dziś kojarzy się z miękkimi, niskimi siedziskami. Krótko o Ligne Roset i projektantach, których warto znać.',
      img: '/assets/dziennik-foto/miniatura-leksykon-ligne-roset.webp', tags: ['Leksykon', 'Ligne Roset', 'Design francuski'] },
    { slug: 'leksykon-ettore-sottsass', mini: '/assets/dziennik-foto/miniatura-leksykon-ettore-sottsass.webp', series: 'design', real: true, date: '2026-12-30', min: 2, href: '/dziennik/leksykon-ettore-sottsass/',
      title: 'Ettore Sottsass: od maszyny Valentine do grupy Memphis',
      lead: 'Leksykon: czerwona Valentine dla Olivetti, pracownia Sottsass Associati i grupa Memphis.',
      img: '/assets/lmp-034/white-zumtobel-staff-id-s-floor-lamp-by-ettore-sottsass-lmp-034-1.webp', tags: ['Leksykon', 'Ettore Sottsass', 'Memphis'] },
    { slug: 'leksykon-knabstrup', mini: '/assets/dziennik-foto/nasza-misa-knabstrup-ser-189.webp', series: 'design', real: true, date: '2026-12-29', min: 3, href: '/dziennik/leksykon-knabstrup/',
      title: 'Knabstrup Keramik: od doniczek do duńskiej ceramiki na co dzień',
      lead: 'Duńska wytwórnia z Zelandii zaczynała od cegieł i doniczek, a po latach robiła kamionkę i słoiki, które stoją w domach letniskowych w całym kraju. Krótko o historii Knabstrup.',
      img: '/assets/dziennik-foto/nasza-misa-knabstrup-ser-189.webp', tags: ['Leksykon', 'Knabstrup', 'Duńska ceramika'] },
    { slug: 'styl-space-age', mini: '/assets/lmp-029/pan-leuchten-ceramic-ufo-wall-light-white-and-grey-lmp-029-1.webp', series: 'design', real: true, date: '2026-12-28', min: 9, href: '/dziennik/styl-space-age/',
      title: 'Styl space age: jak kosmos trafił do salonu',
      lead: 'Po locie Sputnika projektanci zaczęli myśleć o domu jak o pokładzie statku. Fotele zamieniły się w kapsuły, lampy w spodki, a meble z tworzyw przestały mieć kanty.',
      img: '/assets/lmp-029/pan-leuchten-ceramic-ufo-wall-light-white-and-grey-lmp-029-1.webp', tags: ['Space age', 'Design lat 60. i 70.', 'Meble z tworzyw'] },
    { slug: 'sylwester-pod-ikonami-architektury', mini: '/assets/dziennik-foto/sylwester-miniatura.webp', mfot: 'Fot. Rob Chandler, CC BY-SA 2.0 (kadr)', series: 'design', real: true, date: '2026-12-27', min: 8, href: '/dziennik/sylwester-pod-ikonami-architektury/',
      title: 'Sylwester pod ikonami architektury: od Spodka po Operę w Sydney',
      lead: 'Dziesięć budynków na sześciu kontynentach, pod którymi miasta witają Nowy Rok, i place, które przed nimi zostawiono.',
      img: '/assets/dziennik-foto/sylwester-sydney.webp', tags: ['Architektura', 'Modernizm', 'Sylwester'] },
    { slug: 'leksykon-moroso', mini: '/assets/dziennik-foto/miniatura-leksykon-moroso.webp', series: 'design', real: true, date: '2026-12-26', min: 3, href: '/dziennik/leksykon-moroso/',
      title: 'Moroso: włoska rodzina, która robi siedziska dla projektantów',
      lead: 'Rodzinna firma z Udine robi siedziska, na które najpierw się patrzy. Krótko: skąd wzięło się Moroso i którzy projektanci nadali mu twarz.',
      img: '/assets/dziennik-foto/miniatura-leksykon-moroso.webp', tags: ['Leksykon', 'Moroso', 'Design włoski'] },
    { slug: 'leksykon-artemide', mini: '/assets/dziennik-foto/miniatura-leksykon-artemide.webp', series: 'design', real: true, date: '2026-12-25', min: 3, href: '/dziennik/leksykon-artemide/',
      title: 'Artemide: włoska marka lamp, od Eclisse po Tolomeo',
      lead: 'Włoska firma oświetleniowa, którą w 1960 roku założył inżynier lotnictwa. Krótko: kto projektował dla Artemide i które lampy trafiły do muzeów.',
      img: '/assets/dziennik-foto/miniatura-leksykon-artemide.webp', tags: ['Leksykon', 'Artemide', 'Design włoski'] },
    { slug: 'swieta-we-wnetrzu-prl', mini: '/assets/dziennik-foto/swieta-prl-miniatura.webp', series: 'design', real: true, date: '2026-12-24', min: 5, href: '/dziennik/swieta-we-wnetrzu-prl/',
      title: 'Święta w mieszkaniu z PRL: choinka, ozdoby, stół',
      lead: 'Meblościanka, łańcuch z pazłotka i szkło prasowane: co z obrazu świąt w PRL potwierdzają muzea.',
      img: '/assets/dziennik-foto/swieta-prl-miniatura.webp', tags: ['Święta w PRL', 'Meblościanka', 'Szkło prasowane'] },
    { slug: 'gwiazda-herrnhut', series: 'design', real: true, date: '2026-12-23', min: 3, href: '/dziennik/gwiazda-herrnhut/',
      title: 'Gwiazda herrnhucka: świąteczny design z geometrii',
      lead: '25 ramion, 17 czworokątnych i 8 trójkątnych, w środku żarówka. Skąd się wzięła gwiazda z Herrnhut i jak jest zbudowana.',
      img: '/assets/dziennik-foto/gwiazda-herrnhut-miniatura.webp', tags: ['Gwiazda herrnhucka', 'Ozdoby świąteczne', 'Geometria'] },
    { slug: 'dunskie-talerze-swiateczne', series: 'design', real: true, date: '2026-12-22', min: 4, href: '/dziennik/dunskie-talerze-swiateczne/',
      title: 'Duńskie talerze świąteczne: jak czytać rok i wytwórnię',
      lead: 'Niebieski talerz z zimowym obrazkiem i rokiem na rancie. Jak odczytać rok, wytwórnię i to, co mówi spód.',
      img: '/assets/dziennik-foto/talerze-swiateczne-miniatura.webp', tags: ['Duńska ceramika', 'Royal Copenhagen', 'Jak rozpoznać'] },
    { slug: 'stojak-na-plyty-winylowe', mini: '/assets/dziennik-foto/miniatura-stojak-na-plyty-winylowe.webp', series: 'sloy', real: true, date: '2026-12-22', min: 4, href: '/dziennik/stojak-na-plyty-winylowe/',
      title: 'Stojak na płyty winylowe: jak wybrać i ile płyt zmieści?',
      lead: 'Wymiary i pojemność stojaków z naszej półki, od Plattofixa na 50 LP po moduły Veritas.',
      img: '/assets/dziennik-foto/miniatura-stojak-na-plyty-winylowe.webp', tags: ['Stojak na płyty', 'Winyle', 'Poradnik'] },
    { slug: 'leksykon-louis-poulsen', mini: '/assets/dziennik-foto/miniatura-leksykon-louis-poulsen.webp', series: 'design', real: true, date: '2026-12-21', min: 2, href: '/dziennik/leksykon-louis-poulsen/',
      title: 'Louis Poulsen: od firmy importowej do duńskich lamp PH',
      lead: 'Leksykon: firma importowa z 1874 roku, Poul Henningsen i lampy PH.',
      item: 'para-lamp-louis-poulsen-unispot', tags: ['Leksykon', 'Louis Poulsen', 'Design duński'] },
    { slug: 'mid-century-modern', series: 'design', real: true, date: '2026-12-20', min: 4, href: '/dziennik/mid-century-modern/',
      title: 'Mid-century modern: co to znaczy i jak rozpoznać ten styl?',
      lead: 'Z jakich lat jest ten styl, po czym go poznać i czym różni się od rzeczy tylko do niego podobnych.',
      img: '/assets/meb-164/labofa-swivel-chair-with-hand-tufted-upholstery-by-kasia-sobala-meb-164-1.webp', tags: ['Mid-century modern', 'Design duński', 'Styl'] },
    { slug: 'szopka-krakowska-wigilia-unesco', mini: '/assets/dziennik-foto/szopka-gillert-2019-cala.webp', mfot: 'Fot. JagaKRA, CC BY-SA 4.0 (kadr, tło dopełnione)', series: 'design', real: true, date: '2026-12-19', min: 6, href: '/dziennik/szopka-krakowska-wigilia-unesco/',
      title: 'Szopka krakowska i Wigilia na liście UNESCO',
      lead: 'Szopka krakowska trafiła na listę UNESCO w 2018 roku, a Wigilia w grudniu 2026. Sprawdzamy, co dokładnie wpisano i gdzie zobaczyć szopki.',
      img: '/assets/dziennik-foto/szopka-gillert-2019-cala.webp', tags: ['Szopka krakowska', 'Wigilia', 'UNESCO'] },
    { slug: 'luigi-colani-dwa-manifesty', mini: '/assets/dziennik-foto/colani-manifesty-szezlong-bok.webp', series: 'design', real: true, date: '2026-12-18', min: 5, href: '/dziennik/luigi-colani-dwa-manifesty/',
      title: 'Manifesty: Luigi Colani, od plastiku do rattanu',
      lead: 'Pierwszy manifest wydał w plastikowej walizce, a w drugim oskarżył plastik. Dwa teksty Colaniego, które dzieli około 35 lat.',
      img: '/assets/dziennik-foto/colani-manifesty-szezlong-bok.webp', tags: ['Luigi Colani', 'Manifesty', 'Rattan'] },
    { slug: 'w-germany-na-spodzie', mini: '/assets/dziennik-foto/miniatura-w-germany.webp', series: 'design', real: true, date: '2026-12-17', min: 4, href: '/dziennik/w-germany-na-spodzie/',
      title: 'Napis „W. Germany” na spodzie: co mówi o wieku?',
      lead: 'Napis W. Germany wskazuje Niemcy Zachodnie i lata 1949–1990. Pokazujemy, jak zawęzić tę datę i czego z samego napisu nie da się odczytać.',
      img: '/assets/dziennik-foto/miniatura-w-germany.webp', tags: ['W. Germany', 'Jak rozpoznać', 'Ceramika RFN'] },
    { slug: 'meble-w-ksztalcie-zwierzat', mini: '/assets/dziennik-foto/zwierze-mebel-owce-lalanne-kadr.webp', mfot: 'Fot. Jippee, CC0 (kadr)', series: 'design', real: true, date: '2026-12-16', min: 6, href: '/dziennik/meble-w-ksztalcie-zwierzat/',
      title: 'Kiedy zwierzę staje się meblem: od lwich łap do owiec Lalanne’a',
      lead: 'Egipskie krzesło na lwich łapach, słoń Eamesów, owce do siedzenia i niedźwiedzia ławka. Skąd się wzięły meble w kształcie zwierząt.',
      img: '/assets/dziennik-foto/zwierze-mebel-owce-lalanne-kadr.webp', tags: ['Meble w kształcie zwierząt', 'François-Xavier Lalanne', 'Historia designu'] },
    { slug: 'historia-bombek-ozdob-choinkowych', mini: '/assets/dziennik-foto/miniatura-historia-bombek.webp', mfot: 'Fot. LadyDragonflyCC, CC BY 2.0 (kadr)', series: 'design', real: true, date: '2026-12-15', min: 5, href: '/dziennik/historia-bombek-ozdob-choinkowych/',
      title: 'Historia bombek i ozdób choinkowych: skąd się wzięły?',
      lead: 'Lauscha w Turyngii, srebrzenie szkła, eksport przez Woolwortha, ozdoby w PRL i drewniane ozdoby z kręgu Bauhausu.',
      img: '/assets/dziennik-foto/miniatura-historia-bombek.webp', tags: ['Święta', 'Historia przedmiotu'] },
    { slug: 'hotel-cracovia-dom-aukcyjny-cracoviac', mini: '/assets/dziennik-foto/cracoviac-szezlong-colani.webp', series: 'sloy', real: true, date: '2026-12-14', min: 3, href: '/dziennik/hotel-cracovia-dom-aukcyjny-cracoviac/',
      title: 'Hotel Cracovia: co jest w nim dzisiaj?',
      lead: 'Dawny hotel w Krakowie, dom aukcyjny Cracoviac i pierwsza aukcja: Mehoffer, Weiss i Luigi Colani.',
      img: '/assets/dziennik-foto/cracoviac-szezlong-colani.webp', tags: ['Architektura', 'Kraków', 'Luigi Colani'] },
    { slug: 'stol-wigilijny-vintage', series: 'sloy', real: true, date: '2026-12-13', min: 5, href: '/dziennik/stol-wigilijny-vintage/',
      title: 'Stół wigilijny z vintage: patery, kamionka, świeczniki, zastawa',
      lead: 'Jak połączyć zastawę z różnych kompletów, patery, kamionkę i świeczniki, żeby świąteczny stół grał jak całość.',
      img: '/assets/dziennik-foto/miniatura-stol-wigilijny.webp', tags: ['Stół wigilijny', 'Zastawa vintage', 'Święta'] },
    { slug: 'wspolczesni-polscy-projektanci', mini: '/assets/dziennik-foto/projektanci-pani-jurek-2.webp', series: 'design', real: true, date: '2026-12-12', min: 8, href: '/dziennik/wspolczesni-polscy-projektanci/',
      title: 'Współcześni polscy projektanci: 14 nazwisk, które warto znać',
      lead: 'Kanapa przecięta na pół, fotel z plasteliny i frędzle z drukarki 3D. 14 projektantów i studiów, od których dobrze zacząć. Z filmem.',
      img: '/assets/dziennik-foto/projektanci-pani-jurek-2.webp', tags: ['Polski design', 'Projektanci'] },
    { slug: 'formy-zastane-maciej-czarnecki', mini: '/assets/dziennik-foto/czarnecki-album.webp', series: 'formy', real: true, date: '2026-12-11', min: 7, href: '/dziennik/formy-zastane-maciej-czarnecki/',
      title: 'Maciej Czarnecki i „Turysta futurysta”: zanim modernizm zniknie',
      lead: 'Do papierni w Bystrzycy Kłodzkiej przyjechał na kupę gruzu. Rozmowa o modernizmie, który znika, i o nowej książce.',
      img: '/assets/dziennik-foto/czarnecki-album.webp', tags: ['Formy zastane', 'Modernizm'] },
    { slug: 'pinterest-predicts-2027-trendy-wnetrza', mini: '/assets/dziennik-foto/pinterest-murano-zyrandol.webp', mfot: 'Fot. Didier Descouens, CC BY-SA 4.0', series: 'design', real: true, date: '2026-12-08', min: 7, href: '/dziennik/pinterest-predicts-2027-trendy-wnetrza/',
      title: 'Pinterest Predicts 2027: trendy we wnętrzach, które mają przeszłość',
      lead: 'Pięć trendów wnętrzarskich z raportu Pinteresta: szkło z Murano, patyna, płyty na półce, fiolet z czerwienią i hotel w domu. Do tego, jak czytać procenty. Omawiam je też w filmie.',
      img: '/assets/dziennik-foto/pinterest-murano-zyrandol.webp', tags: ['Pinterest Predicts', 'Trendy 2027'] },
    { slug: 'prezent-vintage-jak-wybrac', mini: '/assets/dziennik-foto/miniatura-prezent-vintage-talerz-royal-copenhagen.webp', series: 'sloy', real: true, date: '2026-12-07', min: 10, href: '/dziennik/prezent-vintage-jak-wybrac/',
      title: 'Prezent vintage: jak wybrać przedmiot z historią',
      lead: 'Od talerza z 1970 roku po kanapę na pierwsze święta w nowym domu: jak dobrać prezent vintage, co sprawdzić i jak podarować jego historię.',
      img: '/assets/dziennik-foto/miniatura-prezent-vintage-talerz-royal-copenhagen.webp', tags: ['Prezent vintage', 'Święta'] },
    { slug: 'sprzedane-listopad-2026', mini: '/assets/dziennik-foto/miniatura-sprzedane-listopad-mis-messow.webp', series: 'sloy', real: true, date: '2026-12-06', min: 2, href: '/dziennik/sprzedane-listopad-2026/',
      title: 'Listopad w SLOY: sześć rzeczy, które znalazły nowe domy',
      lead: 'Kinkiety fat lava, świecący miś Messow, biurko Colaniego, dwa stojaki na płyty i szklana miseczka. Wszystkie pokazuję w filmie.',
      img: '/assets/dziennik-foto/miniatura-sprzedane-listopad-mis-messow.webp', tags: ['Sprzedane w…', 'Lata 70.'] },
    { slug: 'targi-rzeczy-ladnych-krakow-2026', mini: '/assets/dziennik-foto/miniatura-targi-rzeczy-ladnych-very-ugly-plates.webp', series: 'sloy', real: true, date: '2026-12-06', min: 4, href: '/dziennik/targi-rzeczy-ladnych-krakow-2026/',
      title: 'Targi Rzeczy Ładnych w Krakowie: osiem stoisk, które zostały mi w głowie',
      lead: 'Od neonowego modernizmu na plakatach po ceramiczne pierogi i lampy z druku 3D. Subiektywny wybór. Stoiska pokazuję też w filmie.',
      img: '/assets/dziennik-foto/miniatura-targi-rzeczy-ladnych-very-ugly-plates.webp', tags: ['Targi Rzeczy Ładnych', 'Polski design'] },
    { slug: 'talerze-boleslawiec-de-niro-nobu-sklep-vintage', mini: '/assets/dziennik-foto/miniatura-talerze-boleslawiec-nobu.webp', series: 'design', real: true, date: '2026-12-03', min: 5, href: '/dziennik/talerze-boleslawiec-de-niro-nobu-sklep-vintage/',
      title: 'Talerze z Bolesławca dla gości Nobu odnalazły się w sklepie z używanymi rzeczami',
      lead: 'Upominki od Zakładów Ceramicznych „Bolesławiec” dla założycieli Nobu odnalazły się w Kansas City. Opowiadam o tym w filmie.',
      img: '/assets/dziennik-foto/miniatura-talerze-boleslawiec-nobu.webp', tags: ['Ceramika z Bolesławca', 'Nobu'] },
    { slug: 'veranda-magistretti-cassina', mini: '/assets/dziennik-foto/miniatura-sofa-cassina-veranda-czerwona.webp', series: 'design', real: true, date: '2026-12-02', min: 5, href: '/dziennik/veranda-magistretti-cassina/',
      title: 'Cassina Veranda: sofa Magistrettiego, która zmienia kształt',
      lead: 'Vico Magistretti zaprojektował Verandę dla Cassiny w 1983 roku. Jedna sofa, kilka ustawień.',
      item: 'sofa-veranda-vico-magistretti-cassina', tags: ['Vico Magistretti', 'Cassina'] },
    { slug: 'pantone-kolor-roku-jak-wybierany', mini: '/assets/dziennik-foto/miniatura-pantone-wzornik-kolorow.webp', mfot: 'Fot. Hannes Grobe, CC BY-SA 4.0 (tło dopełnione)', series: 'design', real: true, date: '2026-12-02', min: 4, href: '/dziennik/pantone-kolor-roku-jak-wybierany/',
      title: 'Kolor roku 2027 Pantone: kto go wybiera i dlaczego Aqua Splash',
      lead: 'Kto wybiera kolor roku, na co patrzy i dlaczego część środowiska nie jest przekonana. Mówię o tym także w filmie.',
      img: '/assets/dek-112/looped-glass-candle-holder-jagoda-glassworks-attributed-to-eugeniusz-dek-112-1.webp', tags: ['Pantone', 'Kolor roku'] },
    { slug: 'formy-zastane-ukryty-format', mini: '/assets/dziennik-foto/miniatura-ukryty-format.webp', series: 'formy', real: true, date: '2026-12-02', min: 4, href: '/dziennik/formy-zastane-ukryty-format/',
      title: 'Ukryty Format: ośrodek z PRL-u, w którym niczego nie trzeba było zmieniać',
      lead: 'Las, jezioro i biały budynek z lat 70. Zobacz je w filmie.',
      img: '/assets/dziennik-foto/ukryty-format-fasada.webp', tags: ['Formy zastane', 'Architektura PRL'] },
    { slug: 'luigi-colani', mini: '/assets/dziennik-foto/miniatura-luigi-colani.webp', mfot: 'Fot. Lukas Plewnia, CC BY-SA 2.0 (kadr)', series: 'design', real: true, date: '2026-12-02', min: 6, href: '/dziennik/luigi-colani/',
      title: 'Luigi Colani: projektant wszystkiego, oprócz linii prostych',
      lead: 'Wanna, ciężarówka, rower, fortepian i samolot na tysiąc pasażerów.',
      img: '/assets/meb-004/luigi-colani-desk-for-flototto-with-wila-lamp-meb-004-1.webp', tags: ['Luigi Colani', 'Space age'] },
    { slug: 'kintsugi', mini: '/assets/dziennik-foto/miniatura-kintsugi-naczynie.webp', mfot: 'Fot. Vanderbilt University, domena publiczna', series: 'design', real: true, date: '2026-12-02', min: 3, href: '/dziennik/kintsugi/',
      title: 'Kintsugi: złoto w miejscu pęknięcia',
      lead: 'Stłuczona miska zwykle kończy w koszu. W Japonii może dostać złote szwy.',
      img: '/assets/ser-134/danish-bangholm-ceramic-bowl-with-blue-glaze-ser-134-1.webp', tags: ['Kintsugi', 'Ceramika'] },
    { slug: 'jak-myc-stara-ceramike', mini: '/assets/dziennik-foto/miniatura-miska-ceramiczna-pomaranczowa.webp', series: 'sloy', real: true, date: '2026-12-02', min: 3, href: '/dziennik/jak-myc-stara-ceramike/',
      title: 'Jak myć starą ceramikę i czy można w zmywarce?',
      lead: 'Co można śmiało umyć, co lepiej tylko odkurzyć, a co zrobić z pęknięciem.',
      img: '/assets/ser-189/knabstrup-ceramic-bowl-with-red-glaze-denmark-1970s-ser-189-1.webp', tags: ['Ceramika', 'Pielęgnacja'] },
    { slug: 'jak-dbac-o-drewniane-meble', mini: '/assets/dziennik-foto/miniatura-stolik-alburette.webp', series: 'sloy', real: true, date: '2026-12-02', min: 3, href: '/dziennik/jak-dbac-o-drewniane-meble/',
      title: 'Jak dbać o drewniane meble? Kurz, wosk i spray',
      lead: 'Miękka ściereczka, spokojne miejsce i wosk raz w roku. A spray? Zależy.',
      img: '/assets/meb-093/alburette-table-with-a-patterned-black-glass-top-brass-trim-and-meb-093-1.webp', tags: ['Drewno', 'Pielęgnacja'] },
    { slug: 'kasia-sobala-meble-z-powrotem-tufting', mini: '/assets/dziennik-foto/miniatura-krzeslo-labofa-tufting.webp', series: 'sloy', real: true, date: '2026-12-02', min: 8, page: '/dziennik/kasia-sobala-meble-z-powrotem-tufting/',
      title: 'Tufting na krześle Labofa: SLOY × Kasia Sobala z „Meble z Powrotem”',
      lead: 'Krzesło obrotowe Labofa z lat 60. w ręcznie tuftowanym obiciu Kasi Sobali. Jak powstało obicie i co zostało z duńskiego oryginału.',
      img: '/assets/meb-164/labofa-swivel-chair-with-hand-tufted-upholstery-by-kasia-sobala-meb-164-1.webp', tags: ['Tufting', 'Labofa', 'Kasia Sobala', 'Meble z Powrotem'] },
    { slug: 'fat-lava-jak-rozpoznac', mini: '/assets/dziennik-foto/miniatura-swiecznik-fat-lava-dek-100.webp', series: 'design', real: true, date: '2026-12-02', min: 7, href: '/dziennik/fat-lava-jak-rozpoznac/',
      title: 'Fat lava: jak rozpoznać zachodnioniemiecką ceramikę?',
      lead: 'Fat lava to ceramika z RFN o grubym, chropowatym szkliwie. Szkliwo, spód, numer wzoru i stan.',
      item: 'kinkiet-ceramiczny-pan-leuchten-fat-lava', tags: ['Fat lava', 'Ceramika RFN', 'Pan Leuchten'] },
    { slug: 'memphis-postmodernizm-design', mini: '/assets/dziennik-foto/miniatura-valentine-olivetti.webp', mfot: 'Fot. Sailko, CC BY 3.0 (kadr)', series: 'design', real: true, date: '2026-12-02', min: 6, href: '/dziennik/memphis-postmodernizm-design/',
      title: 'Memphis i postmodernizm: design, który miał drażnić',
      lead: 'Grupa Memphis powstała w Mediolanie w grudniu 1980 roku wokół Ettore Sottsassa. Co z niej zostało w meblach lat 80. i 90.?',
      item: 'zestaw-krzesla-lord-yo', tags: ['Memphis', 'Ettore Sottsass', 'Postmodernizm'] },
    { slug: 'heico-messow-lampki-misie', mini: '/assets/dziennik-foto/miniatura-lampka-mis-heico.webp', series: 'design', real: true, date: '2026-12-02', min: 4, href: '/dziennik/heico-messow-lampki-misie/',
      title: 'Lampka miś Heico czy Messow? Historia i jak je odróżnić',
      lead: 'Heico i Messow: co mówią oznaczenia, opakowanie i wygląd.',
      item: 'lampka-nocna-mis-heico-pomaranczowa', tags: ['Heico', 'Messow', 'Lumibär'] },
    { slug: 'leksykon-vico-magistretti', mini: '/assets/dziennik-foto/miniatura-sofa-veranda-1983-tlo.webp', series: 'design', real: true, date: '2026-12-10', min: 2, href: '/dziennik/leksykon-vico-magistretti/',
      title: 'Vico Magistretti: architekt i projektant z Mediolanu',
      lead: 'Leksykon: lampy Eclisse i Atollo oraz sofa Veranda.',
      item: 'sofa-veranda-vico-magistretti-cassina', tags: ['Leksykon', 'Vico Magistretti', 'Cassina'] },
    { slug: 'leksykon-cassina', mini: '/assets/dziennik-foto/miniatura-sofa-veranda-1983-tlo.webp', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/dziennik/leksykon-cassina/',
      title: 'Cassina: włoska firma od mebli Le Corbusiera i Magistrettiego',
      lead: 'Leksykon: producent mebli z Medy z 1927 roku, kolekcja I Maestri i sofy Veranda.',
      item: 'sofa-vico-magistretti-veranda-3-osobowa', tags: ['Leksykon', 'Cassina', 'Le Corbusier'] },
    { slug: 'leksykon-heico-messow', mini: '/assets/dziennik-foto/miniatura-lampka-mis-heico.webp', series: 'design', real: true, date: '2026-12-03', min: 2, href: '/dziennik/leksykon-heico-messow/',
      title: 'Heico i Messow: niemieckie lampki w kształcie zwierząt',
      lead: 'Leksykon: co wiadomo o markach Heico i Messow, a czego nie.',
      item: 'lampka-nocna-mis-heico-pomaranczowa', tags: ['Leksykon', 'Heico', 'Messow'] },
    { slug: 'leksykon-driade', mini: '/assets/dziennik-foto/miniatura-leksykon-driade-waterfall.webp', series: 'design', real: true, date: '2026-12-09', min: 2, href: '/dziennik/leksykon-driade/',
      title: 'Driade: włoska marka mebli założona przez rodzinę Astorich',
      lead: 'Leksykon: rodzinna firma z 1968 roku, Starck i stolik Waterfall duetu Fredrikson Stallard.',
      item: 'stolik-kawowy-waterfall', tags: ['Leksykon', 'Driade', 'Philippe Starck'] },
  ];
  const KV = { 1960: '#3CC4A6', 1970: '#FF850C', 1980: '#B49CF0', 1990: '#E8508C', 2000: '#8EC1E6', none: '#FCD857' };
  const DEC = { 1960: 'lata 60.', 1970: 'lata 70.', 1980: 'lata 80.', 1990: 'lata 90.', 2000: 'po 2000', none: 'bez daty' };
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
    p.href = p.href || p.page || '/dziennik/';
    p.dateLabel = new Date(p.date).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
    // każdy film ma pełny wpis o tym, co dzieje się na filmie (zasada właściciela 24.11.2026), więc też czas czytania
    p.min = p.min || 3;
    p.meta = p.fmt === 'film' ? '▶ ' + p.dur + ' · ' + p.min + ' min czytania' : p.min + ' min czytania';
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
    const n = document.createElement('nav'); n.className = 'kolejno'; n.setAttribute('aria-label', 'Kolejne wpisy');
    n.innerHTML = lk(older, 'Poprzedni wpis', 'pv') + lk(newer, 'Następny wpis', 'nx');
    const st = document.createElement('style');
    st.textContent = '.kolejno{clear:both;display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:48px 0}.kolejno a{display:flex;flex-direction:column;gap:6px;padding:16px 18px;border:1.5px solid #18243E;border-radius:4px;background:#fff;color:#18243E;text-decoration:none}.kolejno a:hover .t{text-decoration:underline}.kolejno .nx{text-align:right}.kolejno .lb{font-size:12px;letter-spacing:.08em;text-transform:uppercase}.kolejno .t{font-weight:600;font-size:17px;line-height:1.3}@media(max-width:600px){.kolejno{grid-template-columns:1fr}.kolejno .nx{text-align:left}}';
    document.head.append(st);
    const c = document.getElementById('czytaj-dalej');
    if (c) c.before(n); else (document.querySelector('main article') || document.querySelector('main') || document.body).append(n);
  })();
})();
