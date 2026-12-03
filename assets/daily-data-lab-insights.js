// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-12-03):
// - Meteorites (Day 016, data/day-016-meteorites/day-016.json; NASA Meteorite Landings from The Meteoritical Society):
//   30,785 of 45,641 valid meteorites (67%) were found in Antarctica and 11,271 (25%) in hot deserts, none seen falling;
//   witnessed falls per million km² against people per km² give Spearman's rho = 0.64 over 104 countries (World Bank area
//   and population); irons are 1,069 meteorites (2.3%) but 85.0% of the 605 t recorded; the Sonora–Arizona box holds 139
//   meteorites, 9 of them (6.5%) on the Mexican side.
// - Day 015 (data/day-015-water-footprint/day-015.json): agriculture is 92% of humanity's water footprint (Hoekstra &
//   Mekonnen 2012 abstract); Mexico draws 42.5% of its footprint from water used abroad.
// - Day 014: 79 of OpenStreetMap's 95 international cables (83.2%) land in Europe & Central Asia; OSM maps about 14% of
//   TeleGeography's 694 systems. Day 013: Latin, Han and Arabic hold 80.2% of CLDR-estimated language-readers.
// - Day 012: eBird contributes 83.3% of the 25 bird species' GBIF records; Sonora holds 1.83% of Sonora + Arizona records.
export const LAB_INSIGHT = {
  throughDay: 16,
  days: { holders: [13, 14, 15, 16], counting: [12, 14, 16], mexico: [12, 15, 16] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "Where people look decides what gets counted",
      conclusion: "Day 016 finds that 67% of known meteorites were picked up on Antarctic ice and that witnessed falls rise with population density (ρ = 0.64): the catalogue maps searching as much as falling. Bird records (Day 012) and mapped cables (Day 014) show the same pattern, and across days a few channels hold most of the total, whether water, cables, scripts or meteorite mass.",
      holdersTitle: "A few hold most",
      holders: "Irons are 2.3% of meteorites but 85% of the recorded mass (Day 016); agriculture is 92% of humanity's water footprint (Day 015); 83.2% of OpenStreetMap's international cables land in Europe & Central Asia (Day 014); Latin, Han and Arabic cover 80.2% of estimated language-readers (Day 013).",
      countingTitle: "Counts follow the observers",
      counting: "Antarctica (67%) and hot deserts (25%) hold most known meteorites because stones last and stand out there, and witnessed falls per km² track people per km² (ρ = 0.64, 104 countries; Day 016). eBird supplies 83.3% of the bird records (Day 012) and OSM maps about 14% of TeleGeography's cable systems (Day 014).",
      mexicoTitle: "Mexico and the Sonoran Desert",
      mexico: "Only 9 of the 139 meteorites recorded in the Sonora–Arizona box (6.5%) are on the Mexican side (Day 016), and Sonora holds 1.83% of Sonora–Arizona bird records (Day 012); Mexico draws 42.5% of its water footprint from abroad (Day 015). That the Mexican side of the same desert is under-searched, not poorer, is a hypothesis, not a finding.",
      caveat: "Each day uses different sources, years and units (meteorites to 2013, records, cables, cubic metres for 1996–2005), so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "Dónde busca la gente decide qué se cuenta",
      conclusion: "El Día 016 encuentra que el 67% de los meteoritos conocidos se recogió sobre el hielo antártico y que las caídas presenciadas aumentan con la densidad de población (ρ = 0.64): el catálogo mide la búsqueda tanto como la caída. Los registros de aves (Día 012) y los cables mapeados (Día 014) muestran el mismo patrón, y en todos los días unos pocos canales concentran casi todo, sea agua, cables, escrituras o masa de meteoritos.",
      holdersTitle: "Unos pocos concentran casi todo",
      holders: "Los metálicos son el 2.3% de los meteoritos pero el 85% de la masa registrada (Día 016); la agricultura es el 92% de la huella hídrica de la humanidad (Día 015); el 83.2% de los cables internacionales de OpenStreetMap llega a Europa y Asia Central (Día 014); el latín, el han y el árabe cubren el 80.2% de los lectores estimados (Día 013).",
      countingTitle: "Las cifras siguen a los observadores",
      counting: "La Antártida (67%) y los desiertos cálidos (25%) guardan la mayoría de los meteoritos porque ahí las piedras duran y resaltan, y las caídas presenciadas por km² siguen a los habitantes por km² (ρ = 0.64, 104 países; Día 016). eBird aporta el 83.3% de los registros de aves (Día 012) y OSM mapea cerca del 14% de los sistemas de cable de TeleGeography (Día 014).",
      mexicoTitle: "México y el desierto de Sonora",
      mexico: "Solo 9 de los 139 meteoritos registrados en el recuadro Sonora–Arizona (6.5%) están del lado mexicano (Día 016), y Sonora reúne el 1.83% de los registros de aves de Sonora y Arizona (Día 012); México obtiene el 42.5% de su huella hídrica del extranjero (Día 015). Que el lado mexicano del mismo desierto esté menos explorado, y no que sea más pobre, es una hipótesis, no un hallazgo.",
      caveat: "Cada día usa fuentes, años y unidades distintas (meteoritos hasta 2013, registros, cables, metros cúbicos de 1996–2005), así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "Là où l'on regarde décide de ce qui est compté",
      conclusion: "Le jour 016 montre que 67 % des météorites connues ont été ramassées sur la glace antarctique et que les chutes observées augmentent avec la densité de population (ρ = 0,64) : le catalogue mesure la recherche autant que la chute. Les observations d'oiseaux (jour 012) et les câbles cartographiés (jour 014) suivent le même schéma, et d'un jour à l'autre quelques canaux concentrent l'essentiel, qu'il s'agisse d'eau, de câbles, d'écritures ou de masse de météorites.",
      holdersTitle: "Quelques-uns concentrent l'essentiel",
      holders: "Les fers sont 2,3 % des météorites mais 85 % de la masse enregistrée (jour 016) ; l'agriculture représente 92 % de l'empreinte eau de l'humanité (jour 015) ; 83,2 % des câbles internationaux d'OpenStreetMap arrivent en Europe et en Asie centrale (jour 014) ; le latin, le han et l'arabe couvrent 80,2 % des lecteurs estimés (jour 013).",
      countingTitle: "Les chiffres suivent les observateurs",
      counting: "L'Antarctique (67 %) et les déserts chauds (25 %) réunissent la plupart des météorites, car les pierres y durent et s'y voient, et les chutes observées par km² suivent les habitants par km² (ρ = 0,64, 104 pays ; jour 016). eBird fournit 83,3 % des observations d'oiseaux (jour 012) et OSM cartographie environ 14 % des systèmes de câbles de TeleGeography (jour 014).",
      mexicoTitle: "Le Mexique et le désert du Sonora",
      mexico: "Seules 9 des 139 météorites enregistrées dans le rectangle Sonora–Arizona (6,5 %) sont côté mexicain (jour 016), et le Sonora réunit 1,83 % des observations d'oiseaux du Sonora et de l'Arizona (jour 012) ; le Mexique tire 42,5 % de son empreinte eau de l'étranger (jour 015). Que le côté mexicain du même désert soit moins exploré, et non plus pauvre, est une hypothèse, pas un résultat.",
      caveat: "Chaque jour utilise des sources, des années et des unités différentes (météorites jusqu'en 2013, observations, câbles, mètres cubes de 1996–2005) : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "Dove si guarda decide che cosa si conta",
      conclusion: "Il giorno 016 mostra che il 67% delle meteoriti conosciute è stato raccolto sui ghiacci antartici e che le cadute osservate aumentano con la densità di popolazione (ρ = 0,64): il catalogo misura la ricerca tanto quanto la caduta. I record di uccelli (giorno 012) e i cavi mappati (giorno 014) seguono lo stesso schema, e di giorno in giorno pochi canali concentrano quasi tutto, che sia acqua, cavi, scritture o massa di meteoriti.",
      holdersTitle: "Pochi concentrano quasi tutto",
      holders: "Le ferrose sono il 2,3% delle meteoriti ma l'85% della massa registrata (giorno 016); l'agricoltura è il 92% dell'impronta idrica dell'umanità (giorno 015); l'83,2% dei cavi internazionali di OpenStreetMap approda in Europa e Asia centrale (giorno 014); latino, han e arabo coprono l'80,2% dei lettori stimati (giorno 013).",
      countingTitle: "I conteggi seguono gli osservatori",
      counting: "L'Antartide (67%) e i deserti caldi (25%) custodiscono la maggior parte delle meteoriti perché lì le pietre durano e si vedono, e le cadute osservate per km² seguono gli abitanti per km² (ρ = 0,64, 104 paesi; giorno 016). eBird fornisce l'83,3% dei record di uccelli (giorno 012) e OSM mappa circa il 14% dei sistemi di cavi di TeleGeography (giorno 014).",
      mexicoTitle: "Il Messico e il deserto di Sonora",
      mexico: "Solo 9 delle 139 meteoriti registrate nel riquadro Sonora–Arizona (6,5%) sono sul lato messicano (giorno 016), e Sonora raccoglie l'1,83% dei record di uccelli di Sonora e Arizona (giorno 012); il Messico trae il 42,5% della sua impronta idrica dall'estero (giorno 015). Che il lato messicano dello stesso deserto sia meno esplorato, e non più povero, è un'ipotesi, non un risultato.",
      caveat: "Ogni giorno usa fonti, anni e unità diverse (meteoriti fino al 2013, record, cavi, metri cubi del 1996–2005), quindi questi collegamenti sono schemi da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "Onde se procura decide o que é contado",
      conclusion: "O Dia 016 mostra que 67% dos meteoritos conhecidos foram recolhidos no gelo antártico e que as quedas testemunhadas aumentam com a densidade populacional (ρ = 0,64): o catálogo mede a busca tanto quanto a queda. Os registros de aves (Dia 012) e os cabos mapeados (Dia 014) seguem o mesmo padrão, e em todos os dias poucos canais concentram quase tudo, seja água, cabos, escritas ou massa de meteoritos.",
      holdersTitle: "Poucos concentram quase tudo",
      holders: "Os ferrosos são 2,3% dos meteoritos, mas 85% da massa registrada (Dia 016); a agricultura é 92% da pegada hídrica da humanidade (Dia 015); 83,2% dos cabos internacionais do OpenStreetMap chegam à Europa e à Ásia Central (Dia 014); latim, han e árabe cobrem 80,2% dos leitores estimados (Dia 013).",
      countingTitle: "As contagens seguem os observadores",
      counting: "A Antártida (67%) e os desertos quentes (25%) guardam a maioria dos meteoritos porque ali as pedras duram e se destacam, e as quedas testemunhadas por km² acompanham os habitantes por km² (ρ = 0,64, 104 países; Dia 016). O eBird fornece 83,3% dos registros de aves (Dia 012) e o OSM mapeia cerca de 14% dos sistemas de cabos da TeleGeography (Dia 014).",
      mexicoTitle: "O México e o deserto de Sonora",
      mexico: "Só 9 dos 139 meteoritos registrados no retângulo Sonora–Arizona (6,5%) estão do lado mexicano (Dia 016), e Sonora reúne 1,83% dos registros de aves de Sonora e do Arizona (Dia 012); o México obtém 42,5% da sua pegada hídrica do exterior (Dia 015). Que o lado mexicano do mesmo deserto seja menos explorado, e não mais pobre, é uma hipótese, não um resultado.",
      caveat: "Cada dia usa fontes, anos e unidades diferentes (meteoritos até 2013, registros, cabos, metros cúbicos de 1996–2005), então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "どこを探すかが、何が数えられるかを決める",
      conclusion: "Day 016 では、既知の隕石の 67% が南極の氷の上で拾われ、目撃された落下は人口密度とともに増えること（ρ = 0.64）がわかりました。目録は落下と同じくらい探索を映しています。鳥の記録（Day 012）や地図化されたケーブル（Day 014）も同じ傾向を示し、水、ケーブル、文字体系、隕石の質量のいずれでも、少数の経路が全体の大部分を占めています。",
      holdersTitle: "少数が大部分を占める",
      holders: "鉄隕石は隕石の 2.3% ですが記録質量の 85% を占め（Day 016）、農業は人類のウォーターフットプリントの 92%（Day 015）、OpenStreetMap の国際ケーブルの 83.2% はヨーロッパ・中央アジアに上陸し（Day 014）、ラテン文字・漢字・アラビア文字が推定読者の 80.2% をカバーします（Day 013）。",
      countingTitle: "数字は観測者についてくる",
      counting: "南極（67%）と暑い砂漠（25%）に既知の隕石の大半があるのは、そこで石が長く残り目立つからで、1 km² あたりの目撃落下は 1 km² あたりの人口に沿っています（ρ = 0.64、104 か国、Day 016）。eBird は鳥の記録の 83.3% を提供し（Day 012）、OSM は TeleGeography のケーブルシステムの約 14% しか地図化していません（Day 014）。",
      mexicoTitle: "メキシコとソノラ砂漠",
      mexico: "ソノラ–アリゾナの範囲に記録された隕石 139 個のうち、メキシコ側は 9 個（6.5%）だけで（Day 016）、ソノラはソノラ・アリゾナの鳥の記録の 1.83%（Day 012）、メキシコはウォーターフットプリントの 42.5% を国外に頼っています（Day 015）。同じ砂漠のメキシコ側は乏しいのではなく探索が少ないというのは仮説であり、結論ではありません。",
      caveat: "各日は異なる出典、年、単位（2013 年までの隕石、記録、ケーブル、1996–2005 年の立方メートル）を使っているので、これらのつながりは検討に値するパターンであって証明ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "ラボでつながりを見る",
    },
    zh: {
      eyebrow: "连接各天 · 截至第 {day} 天",
      title: "在哪里寻找，决定了统计到什么",
      conclusion: "第 016 天发现，已知陨石中 67% 是在南极冰面上拾获的，而目击坠落随人口密度增加（ρ = 0.64）：目录记录的既是坠落，也是搜寻。鸟类记录（第 012 天）和已绘制的海缆（第 014 天）呈现同样的规律；而在各天的数据中，无论是水、海缆、文字还是陨石质量，少数渠道都占了大部分。",
      holdersTitle: "少数占了大部分",
      holders: "铁陨石只占陨石的 2.3%，却占记录质量的 85%（第 016 天）；农业占人类水足迹的 92%（第 015 天）；OpenStreetMap 中 83.2% 的国际海缆在欧洲和中亚登陆（第 014 天）；拉丁、汉字和阿拉伯文字覆盖了 80.2% 的估计读者（第 013 天）。",
      countingTitle: "统计跟着观察者走",
      counting: "南极（67%）和炎热沙漠（25%）拥有大多数已知陨石，因为石头在那里保存得久、容易看见；每平方公里的目击坠落与每平方公里的人口同步（ρ = 0.64，104 个国家；第 016 天）。eBird 提供了 83.3% 的鸟类记录（第 012 天），OSM 只绘制了 TeleGeography 约 14% 的海缆系统（第 014 天）。",
      mexicoTitle: "墨西哥与索诺拉沙漠",
      mexico: "索诺拉–亚利桑那范围内记录的 139 块陨石中，只有 9 块（6.5%）在墨西哥一侧（第 016 天）；索诺拉只占索诺拉和亚利桑那鸟类记录的 1.83%（第 012 天）；墨西哥 42.5% 的水足迹来自国外（第 015 天）。同一片沙漠的墨西哥一侧是搜寻较少而非更贫乏，这是一种假设，而不是结论。",
      caveat: "每一天使用的来源、年份和单位各不相同（截至 2013 年的陨石、记录、海缆、1996–2005 年的立方米），所以这些联系是值得探索的模式，而不是证明。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
