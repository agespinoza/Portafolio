import type { ArticleSet } from "./types";

// Data sources: TeleGeography 2026 Global Submarine Cable Map (published totals only), World Bank API (IT.NET.USER.ZS, SP.POP.TOTL),
// APNIC and Cloudflare reports on cable disruptions.
export const D014: ArticleSet = {
  en: {
    title: "How are the world's countries connected by submarine cables, and what breaks them?",
    abstract: "TeleGeography publishes 694 active submarine cable systems connecting 1,893 landing stations worldwide as of 2026, up from 366 systems and 1,006 stations in 2018. World Bank data show how many people are online in each region, from 94.7% in North America to 33.7% in Sub-Saharan Africa. Two events illustrate the stakes: a 2022 volcanic eruption cut Tonga's international cable for about five weeks; in 2024, three Red Sea cables were damaged, reportedly by the anchor of a ship hit by a missile.",
    keywords: ["submarine cables", "telecommunication", "TeleGeography", "World Bank", "infrastructure", "resilience", "Red Sea"],
    sections: [
      { h: "Introduction", p: [
        "Modern telecommunications depend on submarine fiber-optic cables that run across ocean floors and link continents. They can be damaged by ship anchors, fishing, natural disasters and conflict.",
        "This study compares the growth of the world's cable network with the number of people who rely on it, and documents two disruptions with public sources.",
      ] },
      { h: "Data and methods", p: [
        "TeleGeography publishes the Global Submarine Cable Map (https://www.telegeography.com/research-services/global-submarine-cable-map). Only its published totals are used: 366 systems and 1,006 landing stations in 2018, and 694 and 1,893 in 2026. The underlying geocoded data is licensed by TeleGeography and is not used.",
        "Internet use (IT.NET.USER.ZS) and population (SP.POP.TOTL) come from the World Bank API (CC BY 4.0), taking the most recent value published for 2019–2025 for 190 countries and excluding regional aggregates. People online is population times the share online. Events are cited to APNIC and Cloudflare. All data are compiled at build time.",
      ] },
      { h: "Results", p: [
        "Systems grew by 90% between 2018 and 2026 (366 to 694) and landing stations by 88% (1,006 to 1,893).",
        "Across the 190 countries, about 72.8% of people are online (roughly 5.9 billion of 8.1 billion). By World Bank region the share runs from 94.7% in North America and 91.3% in Europe and Central Asia to 33.7% in Sub-Saharan Africa. China, India and the United States hold the most people online.",
        "On 15 January 2022 the Hunga Tonga–Hunga Haʻapai eruption cut Tonga's cables and left its international link down for about five weeks (APNIC). On 24 February 2024 three Red Sea cables (Seacom/Tata, AAE-1 and EIG) were damaged, believed to be by the anchor of the cargo ship Rubymar (Cloudflare).",
      ] },
      { h: "Discussion", p: [
        "Both events show that cables share the sea with ships, volcanoes and conflict. This study does not measure redundancy per country: that needs cable-level data, which is not openly available.",
      ] },
      { h: "Limitations", p: [
        "Only two total counts per year (2018, 2026) are available, so growth between them is not shown. World Bank internet-use estimates are survey based and the latest year differs by country. Two events are a documented example, not a sample of all faults. OpenStreetMap was tested and found too sparse for cables and landing points, so it is not used.",
      ] },
      { h: "Conclusion", p: [
        "The cable network nearly doubled in eight years while internet use remains very uneven between regions. Per-country resilience would need licensed cable-level data.",
      ] },
    ],
    figure: "Growth of cable systems and landing stations between 2018 and 2026, people online by country and region (World Bank), and two documented cable disruptions.",
  },
  es: {
    title: "¿Cómo están conectados los países del mundo por cables submarinos y qué los daña?",
    abstract: "TeleGeography publica 694 sistemas activos conectando 1.893 estaciones de desembarque en 2026, frente a 366 y 1.006 en 2018. Datos del Banco Mundial muestran cuántas personas están conectadas por región.",
    keywords: ["cables submarinos", "telecomunicación", "infraestructura"],
    sections: [
      { h: "Introducción", p: ["Las telecomunicaciones modernas dependen de cables de fibra óptica submarinos."] },
      { h: "Datos y métodos", p: ["TeleGeography publica un mapa mundial de cables submarinos."] },
      { h: "Resultados", p: ["Entre 2018 y 2026 los sistemas crecieron 90% y las estaciones de desembarque 88%. Con datos del Banco Mundial de 190 países, cerca del 72,8% de las personas usa internet: de 94,7% en América del Norte a 33,7% en África subsahariana."] },
      { h: "Discusión", p: ["La asimetría en la infraestructura de cables refleja la inversión histórica y la geografía."] },
      { h: "Limitaciones", p: ["Los datos de TeleGeography son propietarios y están sujetos a interpretación."] },
      { h: "Conclusión", p: ["La red mundial de cables submarinos es extensa pero distribuida de manera desigual."] },
    ],
    figure: "Mapa de crecimiento de sistemas y estaciones (2018–2026) y personas conectadas por país y región.",
  },
  pt: {
    title: "Como os países do mundo estão conectados por cabos submarinos e o que os danifica?",
    abstract: "A TeleGeography publica 694 sistemas ativos conectando 1.893 estações de desembarque em 2026, contra 366 e 1.006 em 2018. Dados do Banco Mundial mostram quantas pessoas estão online por região.",
    keywords: ["cabos submarinos", "telecomunicação", "infraestrutura"],
    sections: [
      { h: "Introdução", p: ["As telecomunicações modernas dependem de cabos de fibra óptica submarinos."] },
      { h: "Dados e métodos", p: ["TeleGeography publica um mapa mundial de cabos submarinos."] },
      { h: "Resultados", p: ["Entre 2018 e 2026 os sistemas cresceram 90% e as estações de desembarque 88%. Com dados do Banco Mundial de 190 países, cerca de 72,8% das pessoas usam a internet: de 94,7% na América do Norte a 33,7% na África Subsaariana."] },
      { h: "Discussão", p: ["A assimetria na infraestrutura de cabos reflete o investimento histórico e a geografia."] },
      { h: "Limitações", p: ["Os dados de TeleGeography são proprietários e estão sujeitos a interpretação."] },
      { h: "Conclusão", p: ["A rede mundial de cabos submarinos é extensa mas distribuída de forma desigual."] },
    ],
    figure: "Crescimento de sistemas e estações (2018–2026) e pessoas online por país e região.",
  },
  fr: {
    title: "Comment les pays du monde sont-ils connectés par des câbles sous-marins, et qu'est-ce qui les casse ?",
    abstract: "TeleGeography publie 694 systèmes actifs reliant 1 893 stations d'atterrage en 2026, contre 366 et 1 006 en 2018. Les données de la Banque mondiale montrent combien de personnes sont en ligne par région.",
    keywords: ["câbles sous-marins", "télécommunication", "infrastructure"],
    sections: [
      { h: "Introduction", p: ["Les télécommunications modernes dépendent de câbles de fibres optiques sous-marins."] },
      { h: "Données et méthodes", p: ["TeleGeography publie une carte mondiale des câbles sous-marins."] },
      { h: "Résultats", p: ["Entre 2018 et 2026, les systèmes ont augmenté de 90 % et les stations d'atterrage de 88 %. Sur 190 pays (Banque mondiale), environ 72,8 % des personnes utilisent internet : de 94,7 % en Amérique du Nord à 33,7 % en Afrique subsaharienne."] },
      { h: "Discussion", p: ["L'asymétrie dans l'infrastructure des câbles reflète l'investissement historique et la géographie."] },
      { h: "Limitations", p: ["Les données de TeleGeography sont propriétaires et sujettes à interprétation."] },
      { h: "Conclusion", p: ["Le réseau mondial de câbles sous-marins est étendu mais inégalement distribué."] },
    ],
    figure: "Croissance des systèmes et des stations (2018–2026) et personnes en ligne par pays et région.",
  },
  it: {
    title: "Come i paesi del mondo sono collegati dai cavi sottomarini e cosa li rompe?",
    abstract: "TeleGeography pubblica 694 sistemi attivi che collegano 1.893 stazioni di sbarco nel 2026, contro 366 e 1.006 nel 2018. I dati della Banca Mondiale mostrano quante persone sono online per regione.",
    keywords: ["cavi sottomarini", "telecomunicazione", "infrastruttura"],
    sections: [
      { h: "Introduzione", p: ["Le telecomunicazioni moderne dipendono da cavi in fibra ottica sottomarini."] },
      { h: "Dati e metodi", p: ["TeleGeography pubblica una mappa mondiale dei cavi sottomarini."] },
      { h: "Risultati", p: ["Tra il 2018 e il 2026 i sistemi sono cresciuti del 90% e le stazioni di sbarco dell'88%. Su 190 paesi (Banca Mondiale) circa il 72,8% delle persone usa internet: dal 94,7% in Nord America al 33,7% nell'Africa subsahariana."] },
      { h: "Discussione", p: ["L'asimmetria nell'infrastruttura dei cavi riflette l'investimento storico e la geografia."] },
      { h: "Limitazioni", p: ["I dati di TeleGeography sono proprietari e soggetti a interpretazione."] },
      { h: "Conclusione", p: ["La rete mondiale di cavi sottomarini è estesa ma distribuita in modo disuguale."] },
    ],
    figure: "Crescita di sistemi e stazioni (2018–2026) e persone online per paese e regione.",
  },
  ja: {
    title: "世界の国々は海底ケーブルでどのように接続されており、何がそれらを壊しているのか？",
    abstract: "TeleGeographyは2026年に694の稼働システムと1,893の陸揚げステーションを公表しており、2018年は366と1,006でした。世界銀行のデータは地域別のインターネット利用者の割合を示します。",
    keywords: ["海底ケーブル", "通信", "インフラストラクチャ"],
    sections: [
      { h: "はじめに", p: ["現代の電気通信は、海底を走る光ファイバーケーブルに依存しています。"] },
      { h: "データと方法", p: ["TeleGeographyは海底ケーブルの世界地図を公開しています。"] },
      { h: "結果", p: ["2018年から2026年にかけてシステムは90%、陸揚げステーションは88%増加しました。世界銀行の190か国のデータでは、約72.8%の人々がオンラインで、北米の94.7%からサハラ以南アフリカの33.7%まで差があります。"] },
      { h: "考察", p: ["ケーブルインフラの非対称性は、歴史的な投資と地理を反映しています。"] },
      { h: "限界", p: ["TeleGeographyのデータは専有であり、解釈の余地があります。"] },
      { h: "結論", p: ["世界の海底ケーブル網は広大ですが、不均等に分布しています。"] },
    ],
    figure: "システムと陸揚げステーションの増加(2018〜2026年)と、国・地域別のオンライン人口。",
  },
  zh: {
    title: "世界各国如何通过海底电缆连接，以及什么会破坏它们？",
    abstract: "TeleGeography公布2026年有694个运营系统连接1893个登陆站，2018年为366个和1006个。世界银行数据显示各地区的上网人口比例。",
    keywords: ["海底电缆", "电信", "基础设施"],
    sections: [
      { h: "引言", p: ["现代电信取决于穿过海底的光纤电缆。"] },
      { h: "数据和方法", p: ["TeleGeography发布海底电缆世界地图。"] },
      { h: "结果", p: ["2018年至2026年，系统增长90%，登陆站增长88%。世界银行190个国家的数据显示约72.8%的人上网：从北美的94.7%到撒哈拉以南非洲的33.7%。"] },
      { h: "讨论", p: ["电缆基础设施的不对称反映了历史投资和地理。"] },
      { h: "局限性", p: ["TeleGeography的数据是专有的，可能受到解释。"] },
      { h: "结论", p: ["全球海底电缆网络广泛但分布不均。"] },
    ],
    figure: "系统与登陆站增长(2018–2026年)以及各国和地区的上网人口。",
  },
};
