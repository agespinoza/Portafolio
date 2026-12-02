// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-12-02):
// - Water footprint (Day 015, data/day-015-water-footprint/day-015.json; Mekonnen & Hoekstra 1996–2005 via 4TU, World
//   Bank): agriculture is 92% of humanity's water footprint (Hoekstra & Mekonnen 2012 abstract); the world consumer uses
//   1,385.2 m3 a year, of which 52.6 m3 is household water (3.8%); Mexico 1,978.0 m3 per person, 42.5% from other
//   countries; blue water is 71% of cotton lint's footprint in Sonora against 32% worldwide.
// - Day 014 (data/day-014-submarine-cables/day-014.json): 79 of OpenStreetMap's 95 international cables (83.2%) land in
//   Europe & Central Asia; OSM maps about 14% of TeleGeography's 694 systems; Mexico has one mapped international cable.
// - Day 013: Latin, Han and Arabic hold 80.2% of CLDR-estimated language-readers. Day 012: eBird contributes 83.3% of the
//   25 bird species' GBIF records; Sonora holds 1.83% of Sonora + Arizona bird records. Day 008: 13 international
//   centres deposited 55% of Svalbard's samples.
export const LAB_INSIGHT = {
  throughDay: 15,
  days: { holders: [12, 13, 14, 15], counting: [13, 14, 15], mexico: [12, 14, 15] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "Most of it flows through a few channels, out of sight",
      conclusion: "Day 015 finds that agriculture is 92% of humanity's water footprint and that tap water is only 3.8% of what a person uses; Mexico draws 42.5% of its footprint from water used abroad. As with cables, scripts and bird records, most of a resource moves through a few channels, and much of it never appears in the local count.",
      holdersTitle: "Concentration everywhere",
      holders: "Agriculture accounts for 92% of humanity's water footprint (Day 015); 83.2% of OpenStreetMap's international cables land in Europe & Central Asia (Day 014); Latin, Han and Arabic cover 80.2% of estimated language-readers (Day 013); eBird contributes 83.3% of the 25 bird species' GBIF records (Day 012).",
      countingTitle: "What the local count misses",
      counting: "Household water is 52.6 of the 1,385 m³ a person uses a year; the rest is embedded in food and goods (Day 015). OSM maps about 14% of TeleGeography's cable systems (Day 014), and CLDR gives reader populations for 52 of 175 scripts (Day 013): what is easy to see is a small part of the total.",
      mexicoTitle: "Mexico and the Sonoran Desert",
      mexico: "Mexico's water footprint per person is 1,978 m³, 42.5% of it from other countries, and Sonora's cotton runs 71% on irrigation water against 32% worldwide (Day 015); OSM maps one international cable for Mexico (Day 014); Sonora holds 1.83% of Sonora–Arizona bird records (Day 012). That Mexico's reliance on outside resources is under-documented in open data is a hypothesis, not a finding.",
      caveat: "Each day uses different sources, years and units (cubic metres, cables, scripts, records); the water footprints are model estimates for 1996–2005, so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "Casi todo fluye por pocos canales, fuera de la vista",
      conclusion: "El Día 015 encuentra que la agricultura es el 92% de la huella hídrica de la humanidad y que el agua de la llave es solo el 3.8% de lo que usa una persona; México obtiene el 42.5% de su huella de agua usada en el extranjero. Como con los cables, las escrituras y los registros de aves, casi todo un recurso se mueve por pocos canales, y gran parte nunca aparece en la cuenta local.",
      holdersTitle: "Concentración en todas partes",
      holders: "La agricultura representa el 92% de la huella hídrica de la humanidad (Día 015); el 83.2% de los cables internacionales de OpenStreetMap llega a Europa y Asia Central (Día 014); el latín, el han y el árabe cubren el 80.2% de los lectores por lengua estimados (Día 013); eBird aporta el 83.3% de los registros de GBIF de las 25 especies de aves (Día 012).",
      countingTitle: "Lo que la cuenta local no ve",
      counting: "El agua doméstica son 52.6 de los 1,385 m³ que usa una persona al año; el resto va incorporado en comida y bienes (Día 015). OSM mapea cerca del 14% de los sistemas de cable de TeleGeography (Día 014), y CLDR da poblaciones de lectores para 52 de 175 escrituras (Día 013): lo que es fácil de ver es una parte pequeña del total.",
      mexicoTitle: "México y el desierto de Sonora",
      mexico: "La huella hídrica de México por persona es de 1,978 m³, el 42.5% de otros países, y el algodón de Sonora usa 71% de agua de riego frente al 32% en el mundo (Día 015); OSM mapea un solo cable internacional para México (Día 014); Sonora reúne el 1.83% de los registros de aves de Sonora y Arizona (Día 012). Que la dependencia de México de recursos externos esté poco documentada en datos abiertos es una hipótesis, no un hallazgo.",
      caveat: "Cada día usa fuentes, años y unidades distintas (metros cúbicos, cables, escrituras, registros); las huellas hídricas son estimaciones de modelo para 1996–2005, así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "L'essentiel passe par quelques canaux, hors de vue",
      conclusion: "Le jour 015 montre que l'agriculture représente 92 % de l'empreinte eau de l'humanité et que l'eau du robinet ne fait que 3,8 % de ce qu'une personne utilise ; le Mexique tire 42,5 % de son empreinte d'eau utilisée à l'étranger. Comme pour les câbles, les écritures et les observations d'oiseaux, l'essentiel d'une ressource passe par quelques canaux, et une grande partie n'apparaît jamais dans le décompte local.",
      holdersTitle: "La concentration partout",
      holders: "L'agriculture représente 92 % de l'empreinte eau de l'humanité (jour 015) ; 83,2 % des câbles internationaux d'OpenStreetMap arrivent en Europe et en Asie centrale (jour 014) ; le latin, le han et l'arabe couvrent 80,2 % des lecteurs par langue estimés (jour 013) ; eBird apporte 83,3 % des observations GBIF des 25 espèces d'oiseaux (jour 012).",
      countingTitle: "Ce que le décompte local manque",
      counting: "L'eau domestique représente 52,6 des 1 385 m³ qu'une personne utilise par an ; le reste est incorporé dans l'alimentation et les biens (jour 015). OSM cartographie environ 14 % des systèmes de câbles de TeleGeography (jour 014), et le CLDR donne des populations de lecteurs pour 52 des 175 écritures (jour 013) : ce qui est facile à voir n'est qu'une petite part du total.",
      mexicoTitle: "Le Mexique et le désert du Sonora",
      mexico: "L'empreinte eau du Mexique est de 1 978 m³ par personne, dont 42,5 % venus d'autres pays, et le coton du Sonora repose à 71 % sur l'eau d'irrigation contre 32 % dans le monde (jour 015) ; OSM cartographie un seul câble international pour le Mexique (jour 014) ; le Sonora réunit 1,83 % des observations d'oiseaux du Sonora et de l'Arizona (jour 012). Que la dépendance du Mexique aux ressources extérieures soit peu documentée dans les données ouvertes est une hypothèse, pas un résultat.",
      caveat: "Chaque jour utilise des sources, des années et des unités différentes (mètres cubes, câbles, écritures, observations) ; les empreintes eau sont des estimations de modèle pour 1996–2005 : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "Quasi tutto passa per pochi canali, fuori dalla vista",
      conclusion: "Il giorno 015 mostra che l'agricoltura è il 92% dell'impronta idrica dell'umanità e che l'acqua del rubinetto è solo il 3,8% di ciò che una persona usa; il Messico trae il 42,5% della sua impronta da acqua usata all'estero. Come per cavi, scritture e record di uccelli, quasi tutta una risorsa passa per pochi canali, e gran parte non compare mai nel conteggio locale.",
      holdersTitle: "Concentrazione ovunque",
      holders: "L'agricoltura rappresenta il 92% dell'impronta idrica dell'umanità (giorno 015); l'83,2% dei cavi internazionali di OpenStreetMap approda in Europa e Asia centrale (giorno 014); latino, han e arabo coprono l'80,2% dei lettori per lingua stimati (giorno 013); eBird fornisce l'83,3% dei record GBIF delle 25 specie di uccelli (giorno 012).",
      countingTitle: "Ciò che il conteggio locale non vede",
      counting: "L'acqua domestica è 52,6 dei 1.385 m³ che una persona usa in un anno; il resto è incorporato in cibo e beni (giorno 015). OSM mappa circa il 14% dei sistemi di cavi di TeleGeography (giorno 014) e il CLDR dà popolazioni di lettori per 52 delle 175 scritture (giorno 013): ciò che è facile vedere è una piccola parte del totale.",
      mexicoTitle: "Il Messico e il deserto di Sonora",
      mexico: "L'impronta idrica del Messico è di 1.978 m³ a persona, il 42,5% da altri paesi, e il cotone di Sonora usa per il 71% acqua di irrigazione contro il 32% nel mondo (giorno 015); OSM mappa un solo cavo internazionale per il Messico (giorno 014); il Sonora raccoglie l'1,83% dei record di uccelli di Sonora e Arizona (giorno 012). Che la dipendenza del Messico da risorse esterne sia poco documentata nei dati aperti è un'ipotesi, non un risultato.",
      caveat: "Ogni giorno usa fonti, anni e unità diverse (metri cubi, cavi, scritture, record); le impronte idriche sono stime di modello per il 1996–2005, quindi questi collegamenti sono schemi da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "Quase tudo passa por poucos canais, fora de vista",
      conclusion: "O Dia 015 mostra que a agricultura é 92% da pegada hídrica da humanidade e que a água da torneira é só 3,8% do que uma pessoa usa; o México obtém 42,5% da sua pegada de água usada no exterior. Como nos cabos, nas escritas e nos registros de aves, quase todo um recurso passa por poucos canais, e grande parte nunca aparece na contagem local.",
      holdersTitle: "Concentração em toda parte",
      holders: "A agricultura responde por 92% da pegada hídrica da humanidade (Dia 015); 83,2% dos cabos internacionais do OpenStreetMap chegam à Europa e à Ásia Central (Dia 014); latim, han e árabe cobrem 80,2% dos leitores por idioma estimados (Dia 013); o eBird fornece 83,3% dos registros do GBIF das 25 espécies de aves (Dia 012).",
      countingTitle: "O que a contagem local não vê",
      counting: "A água doméstica é 52,6 dos 1.385 m³ que uma pessoa usa por ano; o resto vem embutido em comida e bens (Dia 015). O OSM mapeia cerca de 14% dos sistemas de cabos da TeleGeography (Dia 014), e o CLDR dá populações de leitores para 52 das 175 escritas (Dia 013): o que é fácil de ver é uma parte pequena do total.",
      mexicoTitle: "O México e o deserto de Sonora",
      mexico: "A pegada hídrica do México é de 1.978 m³ por pessoa, 42,5% de outros países, e o algodão de Sonora usa 71% de água de irrigação, contra 32% no mundo (Dia 015); o OSM mapeia um único cabo internacional para o México (Dia 014); Sonora reúne 1,83% dos registros de aves de Sonora e Arizona (Dia 012). Que a dependência do México de recursos externos seja pouco documentada nos dados abertos é uma hipótese, não uma conclusão.",
      caveat: "Cada dia usa fontes, anos e unidades diferentes (metros cúbicos, cabos, escritas, registros); as pegadas hídricas são estimativas de modelo para 1996–2005, então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "ほとんどは少数の経路を、見えないところで流れる",
      conclusion: "Day 015 では、人類のウォーターフットプリントの 92% が農業によるもので、1 人が使う水のうち蛇口の水は 3.8% にすぎないことがわかりました。メキシコはフットプリントの 42.5% を国外で使われた水に頼っています。ケーブル、文字体系、鳥の記録と同じく、資源の大部分は少数の経路を通り、その多くは地元の数字には現れません。",
      holdersTitle: "あらゆる所に集中",
      holders: "農業が人類のウォーターフットプリントの 92% を占め（Day 015）、OpenStreetMap の国際ケーブルの 83.2% がヨーロッパ・中央アジアに上陸し（Day 014）、ラテン文字・漢字・アラビア文字が推定読者の 80.2% をカバーし（Day 013）、eBird が 25 種の鳥の GBIF 記録の 83.3% を占めます（Day 012）。",
      countingTitle: "地元の数字に表れないもの",
      counting: "1 人が年に使う 1,385 m³ のうち家庭の水は 52.6 m³ で、残りは食べ物や製品に含まれています（Day 015）。OSM が地図化しているのは TeleGeography のケーブルシステムの約 14%（Day 014）、CLDR が読者人口を示すのは 175 文字体系のうち 52（Day 013）。見えやすいものは全体のごく一部です。",
      mexicoTitle: "メキシコとソノラ砂漠",
      mexico: "メキシコの 1 人あたりウォーターフットプリントは 1,978 m³ で 42.5% が他国由来、ソノラの綿は灌漑水が 71% で世界の 32% を大きく上回ります（Day 015）。OSM がメキシコについて地図化している国際ケーブルは 1 本（Day 014）、ソノラはソノラ・アリゾナの鳥の記録の 1.83% にすぎません（Day 012）。メキシコの外部資源への依存がオープンデータで十分に記録されていないというのは仮説であり、結論ではありません。",
      caveat: "各日は異なる出典、年、単位（立方メートル、ケーブル、文字体系、記録）を使っています。ウォーターフットプリントは 1996–2005 年のモデル推計なので、これらのつながりは検討に値するパターンであって証明ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "ラボでつながりを見る",
    },
    zh: {
      eyebrow: "连接各天 · 截至第 {day} 天",
      title: "大部分通过少数渠道流动，不为人所见",
      conclusion: "第 015 天发现，农业占人类水足迹的 92%，自来水只占一个人用水的 3.8%；墨西哥 42.5% 的水足迹来自在国外使用的水。与海缆、文字和鸟类记录一样，一种资源的大部分通过少数渠道流动，其中很多从未出现在本地统计中。",
      holdersTitle: "处处集中",
      holders: "农业占人类水足迹的 92%（第 015 天）；OpenStreetMap 中 83.2% 的国际海缆在欧洲和中亚登陆（第 014 天）；拉丁、汉字和阿拉伯文字覆盖了 80.2% 的估计读者（第 013 天）；eBird 提供了 25 种鸟类 GBIF 记录的 83.3%（第 012 天）。",
      countingTitle: "本地统计看不到的部分",
      counting: "一个人每年使用的 1,385 立方米中，家庭用水只有 52.6 立方米，其余包含在食物和商品中（第 015 天）。OSM 只绘制了 TeleGeography 约 14% 的海缆系统（第 014 天），CLDR 只为 175 种文字中的 52 种提供读者人口（第 013 天）：容易看到的只是总量的一小部分。",
      mexicoTitle: "墨西哥与索诺拉沙漠",
      mexico: "墨西哥人均水足迹为 1,978 立方米，其中 42.5% 来自其他国家；索诺拉的棉花 71% 依靠灌溉水，而全球为 32%（第 015 天）；OSM 只为墨西哥绘制了一条国际海缆（第 014 天）；索诺拉只占索诺拉和亚利桑那鸟类记录的 1.83%（第 012 天）。墨西哥对外部资源的依赖在开放数据中记录不足，这是一种假设，而不是结论。",
      caveat: "每一天使用的来源、年份和单位各不相同（立方米、海缆、文字、记录）；水足迹是 1996–2005 年的模型估计，所以这些联系是值得探索的模式，而不是证明。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
