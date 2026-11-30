// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-11-30):
// - Writing systems (Day 013, data/day-013-scripts/day-013.json; Unicode Character Database 18.0, CLDR 49, Wikidata):
//   175 encoded scripts; Latin, Han and Arabic hold 80.2% of 8.21 billion CLDR-estimated language-readers (one script
//   per language); 52 scripts have any CLDR population, 123 have none. CLDR territoryInfo gives populations for 755
//   distinct languages (raw/day-013-scripts/csv/language_populations.csv), 9 of them in Mexico, all written in Latin
//   (en, es, maz, nch, nhe, nhw, sei, vec, yua). Mayan hieroglyphs (Wikidata origin c. 300 BCE) are one of the 14
//   unencoded scripts.
// - Day 005 (src/days/day-005-endangered-languages/snapshot.json, Glottolog 5.4): 7,685 languages, 4,082 of them
//   threatened, shifting, moribund or nearly extinct (AES 2–5); 308 languages list Mexico, 225 of them AES 2–5.
// - Day 012 and earlier, from the previous insight (2026-11-29): eBird contributes 83.3% of the 25 bird species' GBIF
//   records; dividing by all bird records changes the peak month of 19 of 25 species; Sonora holds 1.83% of Sonora +
//   Arizona bird records (Day 012); 13 international centres deposited 55% of Svalbard's samples (Day 008).
export const LAB_INSIGHT = {
  throughDay: 13,
  days: { holders: [8, 12, 13], counting: [5, 12, 13], mexico: [5, 12, 13] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "A few hold most; the rest go uncounted",
      conclusion: "Day 013 counts 175 scripts in Unicode, yet Latin, Han and Arabic hold 80.2% of the language-readers CLDR estimates, and 123 scripts have no population figure at all. It is the lab's recurring pattern: a few scripts, sources or centres hold most of what is written and recorded, and what sits outside them is often not counted rather than absent.",
      holdersTitle: "Concentration everywhere",
      holders: "Three scripts cover 80.2% of estimated language-readers (Day 013); one dataset, eBird's, contributes 83.3% of the 25 bird species' GBIF records (Day 012); 13 international centres deposited 55% of Svalbard's seed samples (Day 008).",
      countingTitle: "What gets a number",
      counting: "CLDR gives reader populations for 755 languages and 52 scripts (Day 013); Glottolog lists 7,685 languages, 4,082 of them threatened to nearly extinct (Day 005). As with birds, where dividing by effort changed the peak month of 19 of 25 species (Day 012), the denominator decides what looks big.",
      mexicoTitle: "Mexico in the record",
      mexico: "Glottolog lists 308 languages used in Mexico, 225 of them endangered (Day 005), while CLDR gives populations for 9 languages in Mexico, all written in Latin, and Mayan hieroglyphs are still not in Unicode (Day 013); Sonora holds 1.83% of the Sonora–Arizona bird records (Day 012). That these gaps reflect who documents rather than what exists is a hypothesis, not a finding.",
      caveat: "Each day uses different sources, years and units (scripts, records, samples); reader numbers are CLDR estimates, so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "Pocos reúnen casi todo; lo demás no se cuenta",
      conclusion: "El Día 013 cuenta 175 escrituras en Unicode, pero el latín, el han y el árabe reúnen el 80.2% de los lectores por lengua que estima CLDR, y 123 escrituras no tienen ninguna cifra de población. Es el patrón que se repite en el Lab: unas pocas escrituras, fuentes o centros concentran casi todo lo que se escribe y se registra, y lo que queda fuera muchas veces no está contado, no ausente.",
      holdersTitle: "Concentración en todas partes",
      holders: "Tres escrituras cubren el 80.2% de los lectores por lengua estimados (Día 013); un solo conjunto de datos, el de eBird, aporta el 83.3% de los registros de GBIF de las 25 especies de aves (Día 012); 13 centros internacionales depositaron el 55% de las muestras de semillas de Svalbard (Día 008).",
      countingTitle: "Qué recibe un número",
      counting: "CLDR da poblaciones de lectores para 755 lenguas y 52 escrituras (Día 013); Glottolog registra 7,685 lenguas, 4,082 de ellas amenazadas o casi extintas (Día 005). Como con las aves, donde dividir entre el esfuerzo cambió el mes pico de 19 de 25 especies (Día 012), el denominador decide qué parece grande.",
      mexicoTitle: "México en el registro",
      mexico: "Glottolog registra 308 lenguas usadas en México, 225 de ellas en peligro (Día 005), mientras que CLDR da poblaciones para 9 lenguas en México, todas escritas en latín, y los jeroglíficos mayas aún no están en Unicode (Día 013); Sonora reúne el 1.83% de los registros de aves de Sonora y Arizona (Día 012). Que estas brechas reflejen quién documenta y no lo que existe es una hipótesis, no un hallazgo.",
      caveat: "Cada día usa fuentes, años y unidades distintas (escrituras, registros, muestras); los lectores son estimaciones de CLDR, así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "Quelques-uns détiennent l'essentiel ; le reste n'est pas compté",
      conclusion: "Le jour 013 compte 175 écritures dans Unicode, mais le latin, le han et l'arabe réunissent 80,2 % des lecteurs par langue estimés par le CLDR, et 123 écritures n'ont aucun chiffre de population. C'est le motif récurrent du lab : quelques écritures, sources ou centres détiennent l'essentiel de ce qui est écrit et enregistré, et ce qui reste en dehors est souvent non compté plutôt qu'absent.",
      holdersTitle: "La concentration partout",
      holders: "Trois écritures couvrent 80,2 % des lecteurs par langue estimés (jour 013) ; un seul jeu de données, celui d'eBird, apporte 83,3 % des observations GBIF des 25 espèces d'oiseaux (jour 012) ; 13 centres internationaux ont déposé 55 % des échantillons de semences de Svalbard (jour 008).",
      countingTitle: "Ce qui reçoit un chiffre",
      counting: "Le CLDR donne des populations de lecteurs pour 755 langues et 52 écritures (jour 013) ; Glottolog recense 7 685 langues, dont 4 082 menacées à presque éteintes (jour 005). Comme pour les oiseaux, où diviser par l'effort a changé le mois de pic de 19 des 25 espèces (jour 012), le dénominateur décide de ce qui paraît grand.",
      mexicoTitle: "Le Mexique dans les données",
      mexico: "Glottolog recense 308 langues utilisées au Mexique, dont 225 en danger (jour 005), tandis que le CLDR donne des populations pour 9 langues au Mexique, toutes écrites en latin, et que les hiéroglyphes mayas ne sont toujours pas dans Unicode (jour 013) ; le Sonora réunit 1,83 % des observations d'oiseaux du Sonora et de l'Arizona (jour 012). Que ces écarts reflètent qui documente plutôt que ce qui existe est une hypothèse, pas un résultat.",
      caveat: "Chaque jour utilise des sources, des années et des unités différentes (écritures, observations, échantillons) ; les lecteurs sont des estimations du CLDR : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "Pochi contengono quasi tutto; il resto non viene contato",
      conclusion: "Il giorno 013 conta 175 scritture in Unicode, ma latino, han e arabo raccolgono l'80,2% dei lettori per lingua stimati dal CLDR, e 123 scritture non hanno alcun dato di popolazione. È lo schema ricorrente del lab: poche scritture, fonti o centri contengono quasi tutto ciò che è scritto e registrato, e ciò che resta fuori spesso non è contato, più che assente.",
      holdersTitle: "Concentrazione ovunque",
      holders: "Tre scritture coprono l'80,2% dei lettori per lingua stimati (giorno 013); un solo dataset, quello di eBird, fornisce l'83,3% delle segnalazioni GBIF delle 25 specie di uccelli (giorno 012); 13 centri internazionali hanno depositato il 55% dei campioni di semi di Svalbard (giorno 008).",
      countingTitle: "Che cosa riceve un numero",
      counting: "Il CLDR dà popolazioni di lettori per 755 lingue e 52 scritture (giorno 013); Glottolog elenca 7.685 lingue, 4.082 delle quali minacciate o quasi estinte (giorno 005). Come per gli uccelli, dove dividere per lo sforzo ha cambiato il mese di picco di 19 specie su 25 (giorno 012), il denominatore decide che cosa sembra grande.",
      mexicoTitle: "Il Messico nei dati",
      mexico: "Glottolog elenca 308 lingue usate in Messico, 225 in pericolo (giorno 005), mentre il CLDR dà popolazioni per 9 lingue in Messico, tutte scritte in latino, e i geroglifici maya non sono ancora in Unicode (giorno 013); la Sonora raccoglie l'1,83% delle segnalazioni di uccelli di Sonora e Arizona (giorno 012). Che questi divari riflettano chi documenta più che ciò che esiste è un'ipotesi, non un risultato.",
      caveat: "Ogni giorno usa fonti, anni e unità diverse (scritture, segnalazioni, campioni); i lettori sono stime del CLDR, quindi questi collegamenti sono schemi da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "Poucos reúnem quase tudo; o resto não é contado",
      conclusion: "O Dia 013 conta 175 escritas no Unicode, mas latim, han e árabe reúnem 80,2% dos leitores por língua estimados pelo CLDR, e 123 escritas não têm nenhum número de população. É o padrão que se repete no lab: poucas escritas, fontes ou centros concentram quase tudo o que é escrito e registrado, e o que fica de fora muitas vezes não foi contado, e não está ausente.",
      holdersTitle: "Concentração em toda parte",
      holders: "Três escritas cobrem 80,2% dos leitores por língua estimados (Dia 013); um único conjunto de dados, o do eBird, fornece 83,3% dos registros do GBIF das 25 espécies de aves (Dia 012); 13 centros internacionais depositaram 55% das amostras de sementes de Svalbard (Dia 008).",
      countingTitle: "O que recebe um número",
      counting: "O CLDR dá populações de leitores para 755 línguas e 52 escritas (Dia 013); o Glottolog lista 7.685 línguas, 4.082 delas ameaçadas ou quase extintas (Dia 005). Como com as aves, em que dividir pelo esforço mudou o mês de pico de 19 das 25 espécies (Dia 012), o denominador decide o que parece grande.",
      mexicoTitle: "O México no registro",
      mexico: "O Glottolog lista 308 línguas usadas no México, 225 delas ameaçadas (Dia 005), enquanto o CLDR dá populações para 9 línguas no México, todas escritas em latim, e os hieróglifos maias ainda não estão no Unicode (Dia 013); Sonora reúne 1,83% dos registros de aves de Sonora e Arizona (Dia 012). Que essas lacunas reflitam quem documenta e não o que existe é uma hipótese, não uma conclusão.",
      caveat: "Cada dia usa fontes, anos e unidades diferentes (escritas, registros, amostras); os leitores são estimativas do CLDR, então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "少数がほとんどを占め、残りは数えられない",
      conclusion: "Day 013ではUnicodeに175の文字体系がありますが、CLDRが推計する言語別読み手の80.2%をラテン文字・漢字・アラビア文字が占め、123の文字体系には人口の数値がまったくありません。これはラボで繰り返し現れるパターンです。少数の文字、出典、機関が書かれ記録されたもののほとんどを持ち、その外側にあるものは、存在しないのではなく数えられていないことが多いのです。",
      holdersTitle: "どこでも集中",
      holders: "三つの文字体系が推計言語別読み手の80.2%を占めます（Day 013）。eBirdという1つのデータセットが鳥25種のGBIF記録の83.3%を占め（Day 012）、スバールバルの種子サンプルの55%は13の国際センターが預けました（Day 008）。",
      countingTitle: "何に数字が付くか",
      counting: "CLDRが読み手の人口を示すのは755言語、52文字体系です（Day 013）。Glottologには7,685の言語があり、そのうち4,082が危機から消滅寸前の状態です（Day 005）。観察努力で割ると渡り鳥25種中19種のピーク月が変わったように（Day 012）、分母が何を大きく見せるかを決めます。",
      mexicoTitle: "記録の中のメキシコ",
      mexico: "Glottologはメキシコで使われる308の言語を挙げ、そのうち225が危機言語です（Day 005）。一方、CLDRが人口を示すメキシコの言語は9つで、すべてラテン文字で書かれ、マヤ文字はまだUnicodeにありません（Day 013）。ソノラはソノラとアリゾナの鳥の記録の1.83%です（Day 012）。この差が存在の違いではなく記録する側の違いを反映しているというのは仮説であり、結論ではありません。",
      caveat: "日ごとに出典、年、単位（文字体系、記録、サンプル）が異なり、読み手はCLDRの推計です。これらのつながりは探る価値のあるパターンであって証拠ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "ラボでつながりを見る",
    },
    zh: {
      eyebrow: "连接各天 · 截至第 {day} 天",
      title: "少数掌握大部分，其余未被计数",
      conclusion: "第 013 天统计了 Unicode 中的 175 种文字，但拉丁字母、汉字和阿拉伯字母占 CLDR 估计的语言读者的 80.2%，另有 123 种文字完全没有人口数字。这是实验室中反复出现的规律：少数文字、来源或机构掌握了大部分被书写和记录的内容，而它们之外的东西往往是没有被统计，而不是不存在。",
      holdersTitle: "处处集中",
      holders: "三种文字覆盖了估计语言读者的 80.2%（第 013 天）；仅 eBird 一个数据集就提供了 25 种鸟类 GBIF 记录的 83.3%（第 012 天）；斯瓦尔巴种子样本的 55% 由 13 个国际中心存入（第 008 天）。",
      countingTitle: "什么会得到一个数字",
      counting: "CLDR 为 755 种语言和 52 种文字给出读者人口（第 013 天）；Glottolog 列出 7,685 种语言，其中 4,082 种处于受威胁到濒临灭绝的状态（第 005 天）。正如除以观察努力改变了 25 种候鸟中 19 种的高峰月份（第 012 天），分母决定了什么看起来大。",
      mexicoTitle: "记录中的墨西哥",
      mexico: "Glottolog 列出墨西哥使用的 308 种语言，其中 225 种濒危（第 005 天）；而 CLDR 只为墨西哥的 9 种语言给出人口，全部用拉丁字母书写，玛雅文字至今仍未进入 Unicode（第 013 天）；索诺拉只占索诺拉和亚利桑那鸟类记录的 1.83%（第 012 天）。这些差距反映的是谁在记录而非实际存在什么，这是一个假设，而不是结论。",
      caveat: "每天使用的来源、年份和单位（文字、记录、样本）都不同；读者人数是 CLDR 的估计，因此这些联系是值得探索的模式，而不是证据。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
