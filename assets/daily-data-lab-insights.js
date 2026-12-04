// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-12-04):
// - Instruments (Day 017, data/day-017-instruments/day-017.json; The Met Open Access, CC0): 3,188 of 5,009 instruments
//   (63.6%) carry the Crosby Brown credit line (3,022 acquired in 1889); 3,352 (66.9%) date from 1800–1899 (year 0 and copies counted as undated; 20 century-coded years moved to the century start); a maker is named
//   for 44.4% of the 2,512 instruments from Europe & Central Asia and North America and 5.9% of the 2,079 from other regions;
//   Mexico has 127 instruments, 98 of them (77.2%) naming clay; the Sonora angle rests on one probable Seri rasp.
// - Day 016 (data/day-016-meteorites/day-016.json): 67% of 45,641 meteorites found in Antarctica; irons 2.3% of meteorites
//   but 85% of the recorded mass; 9 of the 139 meteorites in the Sonora–Arizona box (6.5%) are on the Mexican side.
// - Day 015: agriculture is 92% of humanity's water footprint (Hoekstra & Mekonnen 2012). Day 013: Latin, Han and Arabic
//   hold 80.2% of CLDR-estimated language-readers. Day 012: eBird contributes 83.3% of the 25 bird species' GBIF records;
//   Sonora holds 1.83% of Sonora + Arizona records.
export const LAB_INSIGHT = {
  throughDay: 17,
  days: { holders: [13, 15, 16, 17], counting: [12, 16, 17], mexico: [12, 16, 17] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "Collections show their collectors",
      conclusion: "Day 017 finds that 64% of The Met's 5,009 musical instruments came from one 1889 gift and that a maker is named for 44% of Western instruments against 6% of the rest. Like meteorites found where people search (Day 016) and birds recorded where birders go (Day 012), a museum collection maps who gathered it as much as the world it describes.",
      holdersTitle: "A few hold most",
      holders: "One gift supplies 64% of the instruments (Day 017); irons are 2.3% of meteorites but 85% of the recorded mass (Day 016); agriculture is 92% of humanity's water footprint (Day 015); Latin, Han and Arabic cover 80.2% of estimated language-readers (Day 013).",
      countingTitle: "Records follow the recorders",
      counting: "A maker's name survives for 44% of instruments from Europe and North America and 6% of those from elsewhere, and 67% were made in the 1800s, the century of the collector (Day 017). Antarctica holds 67% of known meteorites because searchers go there (Day 016); eBird supplies 83.3% of the bird records (Day 012).",
      mexicoTitle: "Mexico and the Sonoran Desert",
      mexico: "Mexico's 127 instruments are mostly clay (77%), pre-Columbian whistles and flutes, while Sonora appears through a single probable Seri rasp (Day 017). Only 9 of 139 Sonora–Arizona meteorites are on the Mexican side (Day 016) and Sonora holds 1.83% of the region's bird records (Day 012). That the Mexican side is under-collected rather than poorer is a hypothesis, not a finding.",
      caveat: "Each day uses different sources, years and units (a museum catalogue, meteorites to 2013, bird records, cubic metres of water), so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "Las colecciones retratan a sus coleccionistas",
      conclusion: "El Día 017 encuentra que el 64% de los 5,009 instrumentos musicales del Met llegó en una sola donación de 1889 y que el fabricante se conoce en el 44% de los instrumentos occidentales frente al 6% del resto. Como los meteoritos que aparecen donde se busca (Día 016) y las aves que se registran donde van los observadores (Día 012), una colección de museo retrata a quien la reunió tanto como al mundo que describe.",
      holdersTitle: "Unos pocos concentran casi todo",
      holders: "Una sola donación aporta el 64% de los instrumentos (Día 017); los metálicos son el 2.3% de los meteoritos pero el 85% de la masa registrada (Día 016); la agricultura es el 92% de la huella hídrica de la humanidad (Día 015); el latín, el han y el árabe cubren el 80.2% de los lectores estimados (Día 013).",
      countingTitle: "Los registros siguen a quien registra",
      counting: "El nombre del fabricante sobrevive en el 44% de los instrumentos de Europa y Norteamérica y en el 6% de los del resto, y el 67% se hizo en el siglo XIX, el siglo del coleccionista (Día 017). La Antártida guarda el 67% de los meteoritos conocidos porque ahí se busca (Día 016); eBird aporta el 83.3% de los registros de aves (Día 012).",
      mexicoTitle: "México y el desierto de Sonora",
      mexico: "Los 127 instrumentos de México son sobre todo de barro (77%), silbatos y flautas prehispánicos, y Sonora aparece solo con una raspa probablemente seri (Día 017). Solo 9 de los 139 meteoritos de Sonora–Arizona están del lado mexicano (Día 016) y Sonora reúne el 1.83% de los registros de aves de la región (Día 012). Que el lado mexicano esté menos coleccionado, y no que sea más pobre, es una hipótesis, no un hallazgo.",
      caveat: "Cada día usa fuentes, años y unidades distintas (un catálogo de museo, meteoritos hasta 2013, registros de aves, metros cúbicos de agua), así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "Les collections montrent leurs collectionneurs",
      conclusion: "Le jour 017 montre que 64 % des 5 009 instruments de musique du Met proviennent d'un seul don de 1889 et que le facteur est nommé pour 44 % des instruments occidentaux contre 6 % des autres. Comme les météorites trouvées là où l'on cherche (jour 016) et les oiseaux notés là où vont les observateurs (jour 012), une collection de musée décrit ceux qui l'ont réunie autant que le monde qu'elle montre.",
      holdersTitle: "Quelques-uns concentrent l'essentiel",
      holders: "Un seul don fournit 64 % des instruments (jour 017) ; les fers sont 2,3 % des météorites mais 85 % de la masse enregistrée (jour 016) ; l'agriculture représente 92 % de l'empreinte eau de l'humanité (jour 015) ; le latin, le han et l'arabe couvrent 80,2 % des lecteurs estimés (jour 013).",
      countingTitle: "Les données suivent ceux qui les notent",
      counting: "Le nom du facteur survit pour 44 % des instruments d'Europe et d'Amérique du Nord et 6 % des autres, et 67 % datent du XIXe siècle, le siècle du collectionneur (jour 017). L'Antarctique réunit 67 % des météorites connues parce qu'on y cherche (jour 016) ; eBird fournit 83,3 % des observations d'oiseaux (jour 012).",
      mexicoTitle: "Le Mexique et le désert du Sonora",
      mexico: "Les 127 instruments du Mexique sont surtout en argile (77 %), sifflets et flûtes précolombiens, et le Sonora n'apparaît qu'à travers un racloir probablement seri (jour 017). Seules 9 des 139 météorites Sonora–Arizona sont côté mexicain (jour 016) et le Sonora réunit 1,83 % des observations d'oiseaux de la région (jour 012). Que le côté mexicain soit moins collecté, et non plus pauvre, est une hypothèse, pas un résultat.",
      caveat: "Chaque jour utilise des sources, des années et des unités différentes (un catalogue de musée, des météorites jusqu'en 2013, des observations d'oiseaux, des mètres cubes d'eau) : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Des données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "Le collezioni ritraggono i collezionisti",
      conclusion: "Il giorno 017 mostra che il 64% dei 5.009 strumenti musicali del Met viene da un'unica donazione del 1889 e che il costruttore è noto per il 44% degli strumenti occidentali contro il 6% degli altri. Come le meteoriti trovate dove si cerca (giorno 016) e gli uccelli registrati dove vanno gli osservatori (giorno 012), una collezione museale descrive chi l'ha raccolta quanto il mondo che mostra.",
      holdersTitle: "Pochi concentrano quasi tutto",
      holders: "Un'unica donazione fornisce il 64% degli strumenti (giorno 017); le ferrose sono il 2,3% delle meteoriti ma l'85% della massa registrata (giorno 016); l'agricoltura è il 92% dell'impronta idrica dell'umanità (giorno 015); latino, han e arabo coprono l'80,2% dei lettori stimati (giorno 013).",
      countingTitle: "I dati seguono chi li registra",
      counting: "Il nome del costruttore sopravvive per il 44% degli strumenti di Europa e Nord America e per il 6% degli altri, e il 67% risale all'Ottocento, il secolo del collezionista (giorno 017). L'Antartide custodisce il 67% delle meteoriti note perché lì si cerca (giorno 016); eBird fornisce l'83,3% delle osservazioni di uccelli (giorno 012).",
      mexicoTitle: "Il Messico e il deserto di Sonora",
      mexico: "I 127 strumenti del Messico sono soprattutto di argilla (77%), fischietti e flauti precolombiani, mentre Sonora compare solo con una raspa probabilmente seri (giorno 017). Solo 9 delle 139 meteoriti di Sonora–Arizona sono sul lato messicano (giorno 016) e Sonora raccoglie l'1,83% delle osservazioni di uccelli della regione (giorno 012). Che il lato messicano sia meno collezionato, e non più povero, è un'ipotesi, non un risultato.",
      caveat: "Ogni giorno usa fonti, anni e unità diverse (un catalogo museale, meteoriti fino al 2013, osservazioni di uccelli, metri cubi d'acqua): questi legami sono spunti da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "As coleções retratam seus colecionadores",
      conclusion: "O Dia 017 mostra que 64% dos 5.009 instrumentos musicais do Met vieram de uma única doação de 1889 e que o fabricante é conhecido em 44% dos instrumentos ocidentais contra 6% dos demais. Como os meteoritos achados onde se procura (Dia 016) e as aves registradas onde vão os observadores (Dia 012), uma coleção de museu retrata quem a reuniu tanto quanto o mundo que descreve.",
      holdersTitle: "Poucos concentram quase tudo",
      holders: "Uma única doação fornece 64% dos instrumentos (Dia 017); os metálicos são 2,3% dos meteoritos, mas 85% da massa registrada (Dia 016); a agricultura é 92% da pegada hídrica da humanidade (Dia 015); latim, han e árabe cobrem 80,2% dos leitores estimados (Dia 013).",
      countingTitle: "Os registros seguem quem registra",
      counting: "O nome do fabricante sobrevive em 44% dos instrumentos da Europa e da América do Norte e em 6% dos demais, e 67% foram feitos no século XIX, o século do colecionador (Dia 017). A Antártida guarda 67% dos meteoritos conhecidos porque lá se procura (Dia 016); o eBird fornece 83,3% dos registros de aves (Dia 012).",
      mexicoTitle: "O México e o deserto de Sonora",
      mexico: "Os 127 instrumentos do México são sobretudo de barro (77%), apitos e flautas pré-colombianos, e Sonora aparece só com um raspador provavelmente seri (Dia 017). Só 9 dos 139 meteoritos de Sonora–Arizona estão do lado mexicano (Dia 016) e Sonora reúne 1,83% dos registros de aves da região (Dia 012). Que o lado mexicano seja menos colecionado, e não mais pobre, é uma hipótese, não um achado.",
      caveat: "Cada dia usa fontes, anos e unidades diferentes (um catálogo de museu, meteoritos até 2013, registros de aves, metros cúbicos de água), então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "コレクションは収集した人を映す",
      conclusion: "Day 017 では、メトロポリタン美術館の楽器 5,009 点の 64% が 1889 年のたった一つの寄贈によるもので、製作者の名前が残るのは西洋の楽器の 44% に対しそれ以外では 6% でした。人が探す場所で見つかる隕石（Day 016）や、観察者が行く場所で記録される鳥（Day 012）と同じく、美術館のコレクションは描く世界と同じくらい、集めた人を映しています。",
      holdersTitle: "少数が大部分を占める",
      holders: "一つの寄贈が楽器の 64% を占めます（Day 017）。鉄隕石は隕石の 2.3% ですが記録質量の 85%（Day 016）、農業は人類のウォーターフットプリントの 92%（Day 015）、ラテン文字・漢字・アラビア文字が推定読者の 80.2% をカバーします（Day 013）。",
      countingTitle: "記録は記録する人に従う",
      counting: "製作者の名前が残るのはヨーロッパと北米の楽器の 44%、それ以外の 6% で、67% は収集家の世紀である 1800 年代に作られました（Day 017）。既知の隕石の 67% が南極にあるのはそこで探すからで（Day 016）、鳥の記録の 83.3% は eBird によるものです（Day 012）。",
      mexicoTitle: "メキシコとソノラ砂漠",
      mexico: "メキシコの楽器 127 点の多くは粘土製（77%）で、コロンブス以前の笛やフルートです。ソノラはセリ族のものとみられるラスプ 1 点だけで登場します（Day 017）。ソノラ–アリゾナの隕石 139 個のうちメキシコ側は 9 個（Day 016）、ソノラは地域の鳥の記録の 1.83% です（Day 012）。メキシコ側が乏しいのではなく収集が少ないというのは仮説であり、結論ではありません。",
      caveat: "日ごとに出典・年・単位が異なります（美術館の目録、2013 年までの隕石、鳥の記録、水の立方メートル）。これらのつながりは探る価値のある傾向であり、証明ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "Lab でつながりを見る",
    },
    zh: {
      eyebrow: "连接各日 · 截至第 {day} 天",
      title: "藏品映照收藏者",
      conclusion: "第 017 天发现，大都会艺术博物馆 5,009 件乐器中有 64% 来自 1889 年的一次捐赠；西方乐器有 44% 记有制作者姓名，其他地区仅 6%。就像陨石出现在人们搜寻的地方（第 016 天）、鸟类记录集中在观鸟者去的地方（第 012 天），博物馆藏品既描绘世界，也映照收集它的人。",
      holdersTitle: "少数占据大部分",
      holders: "一次捐赠提供了 64% 的乐器（第 017 天）；铁陨石占陨石数量的 2.3%，却占记录质量的 85%（第 016 天）；农业占人类水足迹的 92%（第 015 天）；拉丁文、汉字和阿拉伯文覆盖 80.2% 的估计读者（第 013 天）。",
      countingTitle: "记录跟随记录者",
      counting: "欧洲和北美的乐器有 44% 留下制作者姓名，其他地区仅 6%，且 67% 制作于收藏家的世纪——19 世纪（第 017 天）。南极保存了 67% 的已知陨石，因为人们在那里搜寻（第 016 天）；eBird 提供了 83.3% 的鸟类记录（第 012 天）。",
      mexicoTitle: "墨西哥与索诺拉沙漠",
      mexico: "墨西哥的 127 件乐器大多为陶土制（77%），是前哥伦布时期的哨子和笛子；索诺拉只以一件可能出自塞里人的刮奏器出现（第 017 天）。索诺拉–亚利桑那的 139 块陨石中只有 9 块在墨西哥一侧（第 016 天），索诺拉仅占该地区鸟类记录的 1.83%（第 012 天）。墨西哥一侧是收集较少而非资源较少，这只是假设，并非结论。",
      caveat: "各天使用的来源、年份和单位不同（博物馆目录、截至 2013 年的陨石、鸟类记录、立方米水量），因此这些联系是值得探索的规律，而非证据。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
