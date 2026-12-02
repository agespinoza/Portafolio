// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-12-02):
// - Submarine cables (Day 015, data/day-015-submarine-cables-osm/day-015.json; OSM extract of 2026-12-02, TeleGeography
//   published totals, World Bank): OSM maps 95 international cables against TeleGeography's 694 systems (13.7%);
//   79 of the 95 (83.2%) land in Europe & Central Asia; Finland has 231 mapped landing points, 5 of them international,
//   mostly ways whose OSM source tag is SYKE. Mexico has one mapped international cable (MAYA-1) and 83.1% of people
//   online (World Bank, 2024).
// - Day 013 (data/day-013-scripts/day-013.json): Latin, Han and Arabic hold 80.2% of CLDR-estimated language-readers;
//   52 of 175 scripts have a CLDR population; CLDR gives populations for 9 languages in Mexico, all written in Latin.
// - Day 012 and earlier, from previous insights: eBird contributes 83.3% of the 25 bird species' GBIF records; dividing
//   by all bird records changes the peak month of 19 of 25 species; Sonora holds 1.83% of Sonora + Arizona bird records
//   (Day 012); 13 international centres deposited 55% of Svalbard's samples (Day 008); Glottolog lists 308 languages
//   used in Mexico, 225 of them endangered (Day 005).
export const LAB_INSIGHT = {
  throughDay: 15,
  days: { holders: [8, 12, 13, 15], counting: [12, 13, 15], mexico: [5, 12, 13, 15] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "The map shows who maps",
      conclusion: "Day 015 finds 95 international cables in OpenStreetMap against the 694 systems TeleGeography counts, and 83.2% of the mapped ones land in Europe & Central Asia. It repeats the lab's pattern from the other side: open records are rich where the people and institutions that keep them are, so a short list often means few records, not few things.",
      holdersTitle: "Concentration everywhere",
      holders: "83.2% of OSM's international cables touch Europe & Central Asia (Day 015); eBird contributes 83.3% of the 25 bird species' GBIF records (Day 012); Latin, Han and Arabic cover 80.2% of estimated language-readers (Day 013); 13 international centres deposited 55% of Svalbard's seed samples (Day 008).",
      countingTitle: "What gets a number",
      counting: "OSM covers about 14% of TeleGeography's systems, and Finland alone has 231 mapped landing points, mostly from one environmental institute's import (Day 015). CLDR gives reader populations for only 52 of 175 scripts (Day 013), and dividing bird records by observer effort changed the peak month of 19 of 25 species (Day 012): the denominator decides what looks big.",
      mexicoTitle: "Mexico in the record",
      mexico: "OSM maps one international cable for Mexico (MAYA-1), while the World Bank counts 83.1% of its people online (Day 015); CLDR gives populations for 9 languages in Mexico against Glottolog's 308 (Days 005, 013); Sonora holds 1.83% of Sonora–Arizona bird records (Day 012). That these gaps reflect who documents rather than what exists is a hypothesis, not a finding.",
      caveat: "Each day uses different sources, years and units (cables, scripts, records, samples); OSM and CLDR figures are lower bounds or estimates, so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "El mapa muestra a quién mapea",
      conclusion: "El Día 015 encuentra 95 cables internacionales en OpenStreetMap frente a los 694 sistemas que cuenta TeleGeography, y el 83.2% de los mapeados llega a Europa y Asia Central. Repite el patrón del Lab desde el otro lado: los registros abiertos son ricos donde están las personas e instituciones que los llevan, así que una lista corta muchas veces significa pocos registros, no pocas cosas.",
      holdersTitle: "Concentración en todas partes",
      holders: "El 83.2% de los cables internacionales de OSM toca Europa y Asia Central (Día 015); eBird aporta el 83.3% de los registros de GBIF de las 25 especies de aves (Día 012); el latín, el han y el árabe cubren el 80.2% de los lectores por lengua estimados (Día 013); 13 centros internacionales depositaron el 55% de las muestras de semillas de Svalbard (Día 008).",
      countingTitle: "Qué recibe un número",
      counting: "OSM cubre cerca del 14% de los sistemas de TeleGeography, y solo Finlandia tiene 231 puntos de aterrizaje mapeados, sobre todo de la importación de un instituto ambiental (Día 015). CLDR da poblaciones de lectores para solo 52 de 175 escrituras (Día 013), y dividir los registros de aves entre el esfuerzo de observación cambió el mes pico de 19 de 25 especies (Día 012): el denominador decide qué parece grande.",
      mexicoTitle: "México en el registro",
      mexico: "OSM mapea un solo cable internacional para México (MAYA-1), mientras que el Banco Mundial cuenta al 83.1% de su población en línea (Día 015); CLDR da poblaciones para 9 lenguas en México frente a las 308 de Glottolog (Días 005 y 013); Sonora reúne el 1.83% de los registros de aves de Sonora y Arizona (Día 012). Que estas brechas reflejen quién documenta y no lo que existe es una hipótesis, no un hallazgo.",
      caveat: "Cada día usa fuentes, años y unidades distintas (cables, escrituras, registros, muestras); las cifras de OSM y CLDR son cotas inferiores o estimaciones, así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "La carte montre qui cartographie",
      conclusion: "Le jour 015 trouve 95 câbles internationaux dans OpenStreetMap contre les 694 systèmes que compte TeleGeography, et 83,2 % des câbles cartographiés arrivent en Europe et en Asie centrale. C'est le motif du lab vu de l'autre côté : les registres ouverts sont riches là où se trouvent les personnes et les institutions qui les tiennent ; une liste courte signifie souvent peu de données, pas peu de choses.",
      holdersTitle: "La concentration partout",
      holders: "83,2 % des câbles internationaux d'OSM touchent l'Europe et l'Asie centrale (jour 015) ; eBird apporte 83,3 % des observations GBIF des 25 espèces d'oiseaux (jour 012) ; le latin, le han et l'arabe couvrent 80,2 % des lecteurs par langue estimés (jour 013) ; 13 centres internationaux ont déposé 55 % des échantillons de semences de Svalbard (jour 008).",
      countingTitle: "Ce qui reçoit un chiffre",
      counting: "OSM couvre environ 14 % des systèmes de TeleGeography, et la Finlande à elle seule compte 231 points d'atterrissement cartographiés, surtout issus de l'import d'un institut environnemental (jour 015). Le CLDR ne donne des populations de lecteurs que pour 52 des 175 écritures (jour 013), et diviser les observations d'oiseaux par l'effort a changé le mois de pic de 19 des 25 espèces (jour 012) : le dénominateur décide de ce qui paraît grand.",
      mexicoTitle: "Le Mexique dans les données",
      mexico: "OSM cartographie un seul câble international pour le Mexique (MAYA-1), alors que la Banque mondiale compte 83,1 % de sa population en ligne (jour 015) ; le CLDR donne des populations pour 9 langues au Mexique contre 308 dans Glottolog (jours 005 et 013) ; le Sonora réunit 1,83 % des observations d'oiseaux du Sonora et de l'Arizona (jour 012). Que ces écarts reflètent qui documente plutôt que ce qui existe est une hypothèse, pas un résultat.",
      caveat: "Chaque jour utilise des sources, des années et des unités différentes (câbles, écritures, observations, échantillons) ; les chiffres d'OSM et du CLDR sont des minimums ou des estimations : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "La mappa mostra chi mappa",
      conclusion: "Il giorno 015 trova 95 cavi internazionali in OpenStreetMap contro i 694 sistemi contati da TeleGeography, e l'83,2% di quelli mappati approda in Europa e Asia centrale. Ripete lo schema del lab dall'altro lato: i registri aperti sono ricchi dove si trovano le persone e le istituzioni che li curano, quindi un elenco corto spesso significa pochi dati, non poche cose.",
      holdersTitle: "Concentrazione ovunque",
      holders: "L'83,2% dei cavi internazionali di OSM tocca l'Europa e l'Asia centrale (giorno 015); eBird fornisce l'83,3% dei record GBIF delle 25 specie di uccelli (giorno 012); latino, han e arabo coprono l'80,2% dei lettori per lingua stimati (giorno 013); 13 centri internazionali hanno depositato il 55% dei campioni di semi di Svalbard (giorno 008).",
      countingTitle: "Cosa riceve un numero",
      counting: "OSM copre circa il 14% dei sistemi di TeleGeography, e la sola Finlandia ha 231 punti di approdo mappati, soprattutto dall'importazione di un istituto ambientale (giorno 015). Il CLDR dà popolazioni di lettori solo per 52 delle 175 scritture (giorno 013), e dividere i record di uccelli per lo sforzo di osservazione ha cambiato il mese di picco di 19 specie su 25 (giorno 012): il denominatore decide cosa sembra grande.",
      mexicoTitle: "Il Messico nei dati",
      mexico: "OSM mappa un solo cavo internazionale per il Messico (MAYA-1), mentre la Banca Mondiale conta l'83,1% della popolazione online (giorno 015); il CLDR dà popolazioni per 9 lingue in Messico contro le 308 di Glottolog (giorni 005 e 013); il Sonora raccoglie l'1,83% dei record di uccelli di Sonora e Arizona (giorno 012). Che questi divari riflettano chi documenta piuttosto che ciò che esiste è un'ipotesi, non un risultato.",
      caveat: "Ogni giorno usa fonti, anni e unità diverse (cavi, scritture, record, campioni); i valori di OSM e CLDR sono limiti inferiori o stime, quindi questi collegamenti sono schemi da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "O mapa mostra quem mapeia",
      conclusion: "O Dia 015 encontra 95 cabos internacionais no OpenStreetMap contra os 694 sistemas contados pela TeleGeography, e 83,2% dos mapeados chegam à Europa e à Ásia Central. Repete o padrão do Lab pelo outro lado: os registros abertos são ricos onde estão as pessoas e instituições que os mantêm, então uma lista curta muitas vezes significa poucos registros, não poucas coisas.",
      holdersTitle: "Concentração em toda parte",
      holders: "83,2% dos cabos internacionais do OSM tocam a Europa e a Ásia Central (Dia 015); o eBird fornece 83,3% dos registros do GBIF das 25 espécies de aves (Dia 012); latim, han e árabe cobrem 80,2% dos leitores por idioma estimados (Dia 013); 13 centros internacionais depositaram 55% das amostras de sementes de Svalbard (Dia 008).",
      countingTitle: "O que recebe um número",
      counting: "O OSM cobre cerca de 14% dos sistemas da TeleGeography, e só a Finlândia tem 231 pontos de aterrissagem mapeados, sobretudo da importação de um instituto ambiental (Dia 015). O CLDR dá populações de leitores para só 52 das 175 escritas (Dia 013), e dividir os registros de aves pelo esforço de observação mudou o mês de pico de 19 de 25 espécies (Dia 012): o denominador decide o que parece grande.",
      mexicoTitle: "O México no registro",
      mexico: "O OSM mapeia um único cabo internacional para o México (MAYA-1), enquanto o Banco Mundial conta 83,1% da população on-line (Dia 015); o CLDR dá populações para 9 idiomas no México contra os 308 do Glottolog (Dias 005 e 013); Sonora reúne 1,83% dos registros de aves de Sonora e Arizona (Dia 012). Que essas lacunas reflitam quem documenta, e não o que existe, é uma hipótese, não uma conclusão.",
      caveat: "Cada dia usa fontes, anos e unidades diferentes (cabos, escritas, registros, amostras); os números do OSM e do CLDR são limites inferiores ou estimativas, então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "地図は地図を作る人を映す",
      conclusion: "Day 015 では、TeleGeography が数える 694 システムに対し OpenStreetMap にある国際ケーブルは 95 本で、地図化されたものの 83.2% がヨーロッパ・中央アジアに上陸しています。これは Lab に繰り返し現れるパターンの裏側です：オープンな記録は、それを保つ人や機関がいる場所で豊かになるため、短いリストは「物が少ない」ではなく「記録が少ない」ことが多いのです。",
      holdersTitle: "あらゆる所に集中",
      holders: "OSM の国際ケーブルの 83.2% がヨーロッパ・中央アジアに上陸し（Day 015）、eBird が 25 種の鳥の GBIF 記録の 83.3% を占め（Day 012）、ラテン文字・漢字・アラビア文字が推定読者の 80.2% をカバーし（Day 013）、13 の国際機関がスバールバルの種子サンプルの 55% を預けています（Day 008）。",
      countingTitle: "何が数値になるのか",
      counting: "OSM は TeleGeography のシステムの約 14% しかカバーせず、フィンランドだけで 231 の陸揚げ地点があり、その多くは 1 つの環境研究所のインポートによるものです（Day 015）。CLDR が読者人口を示すのは 175 文字体系のうち 52 だけで（Day 013）、鳥の記録を観察努力で割ると 25 種中 19 種でピーク月が変わりました（Day 012）。何が大きく見えるかは分母が決めます。",
      mexicoTitle: "記録の中のメキシコ",
      mexico: "OSM がメキシコについて地図化している国際ケーブルは 1 本（MAYA-1）ですが、世界銀行はその人口の 83.1% がインターネットを使っているとしています（Day 015）。CLDR が人口を示すメキシコの言語は 9 で、Glottolog の 308 に対して少なく（Day 005、013）、ソノラはソノラ・アリゾナの鳥の記録の 1.83% にすぎません（Day 012）。これらの差が存在ではなく記録する人を反映しているというのは仮説であり、結論ではありません。",
      caveat: "各日は異なる出典、年、単位（ケーブル、文字体系、記録、サンプル）を使っています。OSM と CLDR の数値は下限か推定値なので、これらのつながりは検討に値するパターンであって証明ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "ラボでつながりを見る",
    },
    zh: {
      eyebrow: "连接各天 · 截至第 {day} 天",
      title: "地图显示的是谁在绘图",
      conclusion: "第 015 天在 OpenStreetMap 中找到 95 条国际海缆，而 TeleGeography 统计了 694 个系统，已绘制的海缆中有 83.2% 在欧洲和中亚登陆。这从另一面重复了实验室反复出现的模式：开放记录在维护它们的人和机构所在之处最丰富，所以清单很短往往意味着记录少，而不是东西少。",
      holdersTitle: "处处集中",
      holders: "OSM 中 83.2% 的国际海缆在欧洲和中亚登陆（第 015 天）；eBird 提供了 25 种鸟类 GBIF 记录的 83.3%（第 012 天）；拉丁、汉字和阿拉伯文字覆盖了 80.2% 的估计读者（第 013 天）；13 个国际中心存入了斯瓦尔巴种子样本的 55%（第 008 天）。",
      countingTitle: "什么会得到一个数字",
      counting: "OSM 只覆盖 TeleGeography 约 14% 的系统，仅芬兰就有 231 个已绘制登陆点，大多来自一家环境研究所的导入数据（第 015 天）。CLDR 只为 175 种文字中的 52 种提供读者人口（第 013 天），而用观察投入去除鸟类记录，改变了 25 个物种中 19 个的高峰月份（第 012 天）：分母决定了什么看起来大。",
      mexicoTitle: "记录中的墨西哥",
      mexico: "OSM 只为墨西哥绘制了一条国际海缆（MAYA-1），而世界银行统计其 83.1% 的人口上网（第 015 天）；CLDR 只为墨西哥的 9 种语言提供人口，而 Glottolog 列出 308 种（第 005、013 天）；索诺拉只占索诺拉和亚利桑那鸟类记录的 1.83%（第 012 天）。这些差距反映的是谁在记录而不是什么存在，这是一种假设，而不是结论。",
      caveat: "每一天使用的来源、年份和单位各不相同（海缆、文字、记录、样本）；OSM 和 CLDR 的数字是下限或估计值，所以这些联系是值得探索的模式，而不是证明。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
