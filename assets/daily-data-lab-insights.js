// Cross-day insight: how the newest Daily Data Lab day connects with the earlier ones.
// Rewrite it with every new day (see daily-data-lab/CLAUDE.md). Shown on the lab home and the portfolio.
//
// Where the numbers come from (computed 2026-11-29):
// - Birds (Day 012, data/day-012-birds/day-012.json; GBIF occurrence facets and map tiles, CC0/CC BY, 2000–2025): 25
//   species, 37,088,607 records; 1,909,353,478 bird records of all species as the effort baseline. Dividing by them changes
//   the peak month of 19 of 25 species. Sonora holds 589,651 and Arizona 31,697,462 bird records (Sonora 1.83%; Arizona
//   53.8 times Sonora). The eBird Observation Dataset contributes 30,909,745 of the 25 species' records (83.3%; GBIF
//   dataset facet, top ten per species). 4 of the 25 species are threatened and 5 near threatened (IUCN via GBIF).
// - Day 010 (data/day-010-dark-skies/day-010.json): Globe at Night counted 7,354 sky observations in Arizona and 190 in
//   northern Sonora (38.7 times); 87 of 135 certified dark-sky places in Wikidata are in the United States, none in
//   Mexico; 58.3% of Mexicans cannot see the Milky Way from home.
// - Day 011 and earlier, from the previous insight (2026-11-28): India grows 78.9% of seed spices and Indonesia 74.4% of
//   cloves; 34.2% of 2024 spice tonnes are FAO estimates or imputations; Mexico grew 7.2% of world vanilla in 2024 and
//   reported 11.8 t of exports (Day 011); 13 international centres deposited 55% of Svalbard's samples (Day 008);
//   glowworm counts changed after dividing by iNaturalist effort (Day 002).
export const LAB_INSIGHT = {
  throughDay: 12,
  days: { holders: [8, 11, 12], counting: [2, 10, 12], mexico: [10, 11, 12] },
  threads: [
    { id: "holders", tags: ["data"] },
    { id: "counting", tags: ["data"] },
    { id: "mexico", tags: ["data", "hyp"] },
  ],
  text: {
    en: {
      eyebrow: "Connecting the days · through Day {day}",
      title: "What we count depends on who is counting",
      conclusion: "Day 012 maps 25 migratory birds from 37 million GBIF records. Divided by all bird records of the same month, the peak month of 19 species changes: the raw counts follow birdwatchers as much as birds. Across the lab, the clearest pattern is not in nature but in the records: a few places and a few sources hold most of what we know, and the same border looks bright on one side and almost blank on the other.",
      holdersTitle: "A few sources hold most of the record",
      holders: "One dataset, eBird's, contributes 83.3% of the 25 bird species' GBIF records (Day 012); 13 international centres deposited 55% of Svalbard's seed samples (Day 008); India grows 78.9% of seed spices and Indonesia 74.4% of cloves (Day 011).",
      countingTitle: "Correcting for effort",
      counting: "Dividing by all bird records changes the peak month of 19 of 25 migratory species (Day 012), as dividing by iNaturalist effort changed the glowworms' top region and season (Day 002). Arizona has 53.8 times as many GBIF bird records as Sonora, and 38.7 times as many Globe at Night sky observations (Day 010).",
      mexicoTitle: "Sonora, the quiet side of the border",
      mexico: "Sonora holds 1.83% of the bird records of Sonora and Arizona together (Day 012), has no certified dark-sky place in Wikidata (Day 010), and Mexico reported only 11.8 t of vanilla exports in 2024 (Day 011). Whether the gap reflects fewer observers and reports or real differences is a hypothesis to test, not a finding.",
      caveat: "Each day uses different places, years, and sources; counts of records say how much was observed, not how much exists, so these links are patterns worth exploring, not proof.",
      dataTag: "From the data", hypTag: "Hypothesis", day: "Day {n}", readMore: "See the connections in the lab",
    },
    es: {
      eyebrow: "Conectando los días · hasta el Día {day}",
      title: "Lo que contamos depende de quién cuenta",
      conclusion: "El Día 012 mapea 25 aves migratorias con 37 millones de registros de GBIF. Al dividir entre todos los registros de aves del mismo mes, cambia el mes pico de 19 especies: los conteos brutos siguen tanto a los observadores como a las aves. En todo el Lab, el patrón más claro no está en la naturaleza sino en los registros: pocos lugares y pocas fuentes reúnen casi todo lo que sabemos, y la misma frontera se ve brillante de un lado y casi vacía del otro.",
      holdersTitle: "Pocas fuentes reúnen casi todo el registro",
      holders: "Un solo conjunto de datos, el de eBird, aporta el 83.3% de los registros de GBIF de las 25 especies de aves (Día 012); 13 centros internacionales depositaron el 55% de las muestras de semillas de Svalbard (Día 008); India cultiva el 78.9% de las especias de semilla e Indonesia el 74.4% del clavo (Día 011).",
      countingTitle: "Corregir por esfuerzo",
      counting: "Dividir entre todos los registros de aves cambia el mes pico de 19 de 25 especies migratorias (Día 012), como dividir entre el esfuerzo de iNaturalist cambió la región y la temporada principales de las luciérnagas (Día 002). Arizona tiene 53.8 veces más registros de aves en GBIF que Sonora, y 38.7 veces más observaciones del cielo de Globe at Night (Día 010).",
      mexicoTitle: "Sonora, el lado callado de la frontera",
      mexico: "Sonora reúne el 1.83% de los registros de aves de Sonora y Arizona juntos (Día 012), no tiene ningún lugar de cielo oscuro certificado en Wikidata (Día 010) y México reportó solo 11.8 t de exportaciones de vainilla en 2024 (Día 011). Si la brecha refleja menos observadores y reportes o diferencias reales es una hipótesis por probar, no un hallazgo.",
      caveat: "Cada día usa lugares, años y fuentes distintos; los conteos de registros dicen cuánto se observó, no cuánto existe, así que estas conexiones son patrones para explorar, no pruebas.",
      dataTag: "De los datos", hypTag: "Hipótesis", day: "Día {n}", readMore: "Ver las conexiones en el Lab",
    },
    fr: {
      eyebrow: "Relier les jours · jusqu'au jour {day}",
      title: "Ce que l'on compte dépend de qui compte",
      conclusion: "Le jour 012 cartographie 25 oiseaux migrateurs à partir de 37 millions d'observations GBIF. Divisé par toutes les observations d'oiseaux du même mois, le mois de pic change pour 19 espèces : les comptes bruts suivent autant les observateurs que les oiseaux. Dans tout le lab, le motif le plus net n'est pas dans la nature mais dans les données : quelques lieux et quelques sources détiennent l'essentiel de ce que nous savons, et une même frontière paraît lumineuse d'un côté et presque vide de l'autre.",
      holdersTitle: "Quelques sources détiennent l'essentiel",
      holders: "Un seul jeu de données, celui d'eBird, apporte 83,3 % des observations GBIF des 25 espèces d'oiseaux (jour 012) ; 13 centres internationaux ont déposé 55 % des échantillons de semences de Svalbard (jour 008) ; l'Inde cultive 78,9 % des épices en graines et l'Indonésie 74,4 % du girofle (jour 011).",
      countingTitle: "Corriger l'effort",
      counting: "Diviser par toutes les observations d'oiseaux change le mois de pic de 19 des 25 espèces migratrices (jour 012), comme diviser par l'effort iNaturalist avait changé la région et la saison principales des vers luisants (jour 002). L'Arizona compte 53,8 fois plus d'observations d'oiseaux GBIF que le Sonora, et 38,7 fois plus d'observations du ciel Globe at Night (jour 010).",
      mexicoTitle: "Le Sonora, côté silencieux de la frontière",
      mexico: "Le Sonora réunit 1,83 % des observations d'oiseaux du Sonora et de l'Arizona réunis (jour 012), n'a aucun lieu de ciel étoilé certifié dans Wikidata (jour 010), et le Mexique n'a déclaré que 11,8 t d'exportations de vanille en 2024 (jour 011). Que l'écart reflète moins d'observateurs et de déclarations ou des différences réelles est une hypothèse à tester, pas un résultat.",
      caveat: "Chaque jour utilise des lieux, des années et des sources différents ; les comptes d'observations disent combien a été observé, pas combien existe : ces liens sont des pistes à explorer, pas des preuves.",
      dataTag: "Données", hypTag: "Hypothèse", day: "Jour {n}", readMore: "Voir les liens dans le lab",
    },
    it: {
      eyebrow: "Collegare i giorni · fino al giorno {day}",
      title: "Ciò che contiamo dipende da chi conta",
      conclusion: "Il giorno 012 mappa 25 uccelli migratori da 37 milioni di segnalazioni GBIF. Dividendo per tutte le segnalazioni di uccelli dello stesso mese, il mese di picco cambia per 19 specie: i conteggi grezzi seguono gli osservatori quanto gli uccelli. In tutto il lab, lo schema più chiaro non è nella natura ma nei dati: pochi luoghi e poche fonti contengono quasi tutto ciò che sappiamo, e lo stesso confine appare luminoso da un lato e quasi vuoto dall'altro.",
      holdersTitle: "Poche fonti contengono quasi tutto",
      holders: "Un solo dataset, quello di eBird, fornisce l'83,3% delle segnalazioni GBIF delle 25 specie di uccelli (giorno 012); 13 centri internazionali hanno depositato il 55% dei campioni di semi di Svalbard (giorno 008); l'India coltiva il 78,9% delle spezie in semi e l'Indonesia il 74,4% dei chiodi di garofano (giorno 011).",
      countingTitle: "Correggere per lo sforzo",
      counting: "Dividere per tutte le segnalazioni di uccelli cambia il mese di picco di 19 delle 25 specie migratrici (giorno 012), come dividere per lo sforzo di iNaturalist aveva cambiato la regione e la stagione principali delle lucciole (giorno 002). L'Arizona ha 53,8 volte più segnalazioni di uccelli in GBIF della Sonora e 38,7 volte più osservazioni del cielo di Globe at Night (giorno 010).",
      mexicoTitle: "La Sonora, il lato silenzioso del confine",
      mexico: "La Sonora raccoglie l'1,83% delle segnalazioni di uccelli di Sonora e Arizona insieme (giorno 012), non ha alcun luogo di cielo buio certificato in Wikidata (giorno 010) e il Messico ha dichiarato solo 11,8 t di esportazioni di vaniglia nel 2024 (giorno 011). Se il divario rifletta meno osservatori e segnalazioni o differenze reali è un'ipotesi da verificare, non un risultato.",
      caveat: "Ogni giorno usa luoghi, anni e fonti diversi; i conteggi di segnalazioni dicono quanto è stato osservato, non quanto esiste: questi collegamenti sono schemi da esplorare, non prove.",
      dataTag: "Dai dati", hypTag: "Ipotesi", day: "Giorno {n}", readMore: "Vedi i collegamenti nel lab",
    },
    pt: {
      eyebrow: "Conectando os dias · até o Dia {day}",
      title: "O que contamos depende de quem conta",
      conclusion: "O Dia 012 mapeia 25 aves migratórias a partir de 37 milhões de registros do GBIF. Divididos por todos os registros de aves do mesmo mês, o mês de pico muda para 19 espécies: as contagens brutas seguem tanto os observadores quanto as aves. Em todo o lab, o padrão mais claro não está na natureza, mas nos registros: poucos lugares e poucas fontes reúnem quase tudo o que sabemos, e a mesma fronteira parece clara de um lado e quase vazia do outro.",
      holdersTitle: "Poucas fontes reúnem quase todo o registro",
      holders: "Um único conjunto de dados, o do eBird, fornece 83,3% dos registros do GBIF das 25 espécies de aves (Dia 012); 13 centros internacionais depositaram 55% das amostras de sementes de Svalbard (Dia 008); a Índia cultiva 78,9% das especiarias em sementes e a Indonésia 74,4% do cravo (Dia 011).",
      countingTitle: "Corrigir pelo esforço",
      counting: "Dividir por todos os registros de aves muda o mês de pico de 19 das 25 espécies migratórias (Dia 012), como dividir pelo esforço do iNaturalist mudou a região e a estação principais dos vaga-lumes (Dia 002). O Arizona tem 53,8 vezes mais registros de aves no GBIF que Sonora e 38,7 vezes mais observações do céu do Globe at Night (Dia 010).",
      mexicoTitle: "Sonora, o lado silencioso da fronteira",
      mexico: "Sonora reúne 1,83% dos registros de aves de Sonora e Arizona juntos (Dia 012), não tem nenhum lugar de céu escuro certificado na Wikidata (Dia 010) e o México declarou só 11,8 t de exportações de baunilha em 2024 (Dia 011). Se a diferença reflete menos observadores e registros ou diferenças reais é uma hipótese a testar, não uma conclusão.",
      caveat: "Cada dia usa lugares, anos e fontes diferentes; contagens de registros dizem quanto foi observado, não quanto existe, então essas conexões são padrões a explorar, não provas.",
      dataTag: "Dos dados", hypTag: "Hipótese", day: "Dia {n}", readMore: "Ver as conexões no lab",
    },
    ja: {
      eyebrow: "日をつなぐ · Day {day}まで",
      title: "何を数えるかは、誰が数えるかで決まる",
      conclusion: "Day 012はGBIFの3,700万件の記録から渡り鳥25種を地図にします。同じ月のすべての鳥の記録で割ると、19種のピーク月が変わります。生の件数は鳥と同じくらい観察者を追っているのです。ラボ全体で最もはっきりしたパターンは自然ではなく記録の中にあります。少数の場所と少数の出典が知識の大半を握り、同じ国境が一方では明るく、もう一方ではほとんど空白に見えます。",
      holdersTitle: "少数の出典が記録の大半を握る",
      holders: "eBirdという1つのデータセットが、鳥25種のGBIF記録の83.3%を占めます（Day 012）。スバールバルの種子サンプルの55%は13の国際センターが預け（Day 008）、インドは種子系スパイスの78.9%、インドネシアはクローブの74.4%を生産しています（Day 011）。",
      countingTitle: "観察努力で補正する",
      counting: "すべての鳥の記録で割ると、渡り鳥25種中19種のピーク月が変わります（Day 012）。iNaturalistの観察努力で割るとツチボタルの主な地域と季節が変わったのと同じです（Day 002）。GBIFの鳥の記録はアリゾナがソノラの53.8倍、Globe at Nightの夜空の観測は38.7倍です（Day 010）。",
      mexicoTitle: "国境の静かな側、ソノラ",
      mexico: "ソノラはソノラとアリゾナを合わせた鳥の記録の1.83%にすぎず（Day 012）、Wikidataに認定ダークスカイ地域は1か所もなく（Day 010）、メキシコの2024年のバニラ輸出の報告は11.8 tだけでした（Day 011）。この差が観察者や報告の少なさによるのか、実際の違いによるのかは検証すべき仮説で、結論ではありません。",
      caveat: "日ごとに場所、年、出典が異なります。記録の件数はどれだけ観察されたかを示すもので、どれだけ存在するかではありません。これらのつながりは探る価値のあるパターンであって証拠ではありません。",
      dataTag: "データから", hypTag: "仮説", day: "Day {n}", readMore: "ラボでつながりを見る",
    },
    zh: {
      eyebrow: "连接各天 · 截至第 {day} 天",
      title: "我们数到什么，取决于谁在数",
      conclusion: "第 012 天用3,700万条GBIF记录绘制了25种候鸟。除以同月全部鸟类记录后，19个物种的高峰月份发生变化：原始计数追随观鸟者的程度不亚于追随鸟类。纵观整个实验室，最清晰的规律不在自然中，而在记录里：少数地方和少数来源掌握着我们所知的大部分，同一条边界一侧明亮，另一侧几乎空白。",
      holdersTitle: "少数来源掌握大部分记录",
      holders: "仅eBird一个数据集就提供了25种鸟类GBIF记录的83.3%（第 012 天）；斯瓦尔巴种子样本的55%由13个国际中心存入（第 008 天）；印度种植了78.9%的籽类香料，印度尼西亚种植了74.4%的丁香（第 011 天）。",
      countingTitle: "按观察努力校正",
      counting: "除以全部鸟类记录后，25种候鸟中有19种的高峰月份发生变化（第 012 天），正如除以iNaturalist观察努力改变了萤火虫的主要地区和季节（第 002 天）。亚利桑那的GBIF鸟类记录是索诺拉的53.8倍，Globe at Night夜空观测是38.7倍（第 010 天）。",
      mexicoTitle: "索诺拉，边界安静的一侧",
      mexico: "索诺拉只占索诺拉和亚利桑那鸟类记录总和的1.83%（第 012 天），在Wikidata中没有一处认证暗夜地（第 010 天），墨西哥2024年仅报告了11.8吨香草出口（第 011 天）。这一差距反映的是观察者和报告较少还是真实差异，是有待检验的假设，而不是结论。",
      caveat: "每天使用的地点、年份和来源都不同；记录数量说明的是观察了多少，而不是存在多少，因此这些联系是值得探索的模式，而不是证据。",
      dataTag: "来自数据", hypTag: "假设", day: "第 {n} 天", readMore: "在实验室查看这些联系",
    },
  },
};

/** Insight text in a language, falling back to English key by key. */
export function insightText(language, key, values = {}) {
  const pick = LAB_INSIGHT.text[language]?.[key] ?? LAB_INSIGHT.text.en[key] ?? "";
  return pick.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
