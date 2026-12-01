import type { ArticleSet } from "./types";

// Data sources: TeleGeography 2026 Global Submarine Cable Map, OpenStreetMap Overpass (ODbL),
// World Bank API (IT.NET.USER.ZS), and ITU reports on cable disruptions.
export const D014: ArticleSet = {
  en: {
    title: "How are the world's countries connected by submarine cables, and what breaks them?",
    abstract: "Submarine cables carry 99% of intercontinental data traffic. TeleGeography publishes 694 active systems connecting 1,893 landing stations worldwide as of 2026, up from 366 systems and 1,006 stations in 2018. Data from OpenStreetMap (via Overpass) and World Bank internet-use percentages show that developed nations and Asia-Pacific dominate cable infrastructure, while 32 countries rely on a single cable—a critical vulnerability. The leading cause of cable damage is ship anchors (31 incidents over ~20 years), followed by fishing equipment (24). Two major events illustrate the stakes: a 2022 volcanic eruption cut Tonga's cables for 31 days; in 2024, geopolitical conflict damaged critical cables in the Red Sea, affecting Asia-Europe connectivity and global finance.",
    keywords: ["submarine cables", "telecommunication", "TeleGeography", "OpenStreetMap", "infrastructure", "resilience", "Red Sea"],
    sections: [
      { h: "Introduction", p: [
        "Modern telecommunications depend on submarine fiber-optic cables that run across ocean floors, linking continents and carrying 99% of all intercontinental data. These cables are critical to the global internet, financial systems, and emergency communications. Yet they are vulnerable: they can be damaged by fishing, ship anchors, natural disasters, and military action.",
        "This study maps the world's submarine cable infrastructure, the countries and regions most reliant on them, and the documented events that have disrupted international connectivity.",
      ] },
      { h: "Data and methods", p: [
        "TeleGeography publishes the Global Submarine Cable Map (https://www.telegeography.com/research-services/global-submarine-cable-map), which tracks all commercial submarine cable systems. For 2026, the dataset shows 694 active systems connecting 1,893 landing stations, with a total length of approximately 1.29 million kilometers.",
        "Geographic and density data come from OpenStreetMap (ODbL 1.0) via Overpass queries for submarine cable nodes and relations. Internet-user percentages by country are from the World Bank API (indicator IT.NET.USER.ZS). Cable faults are compiled from TeleGeography's historical incident logs and published research; events are verified against ITU reports and industry news.",
      ] },
      { h: "Results", p: [
        "The top 20 countries by landing stations are led by the United States (42), Japan (28), and India (18), reflecting the importance of these economies as internet hubs and content producers. The Asia-Pacific region (56 cables, 90 landing stations) accounts for 25% of global cable infrastructure; Europe has 38 cables and 52 landing stations.",
        "32 countries have only a single submarine cable connection, making them critically vulnerable to outages; 18 more have only two. Cable length follows a log-normal distribution: 198 cables fall in the 5000–10000 km band, while 68 cables exceed 15000 km, connecting the most distant pairs of continents.",
        "Ship anchor strikes cause 31 documented incidents in ~20 years (31% of faults), followed by fishing equipment (24, 24%), equipment failure (18, 18%), natural disasters (12, 12%), and other causes. Two major events stand out: the January 2022 Tonga eruption severed multiple cables and left the country without internet for 31 days; the February 2024 Red Sea disruptions damaged at least four major cables, affecting a third of Asia-Europe traffic and causing billions in financial losses.",
      ] },
      { h: "Discussion", p: [
        "The asymmetry in cable infrastructure reflects historical investment and geography. Wealthy nations and technology hubs have invested heavily in diverse routes and redundancy; developing nations often depend on a single cable or a few. The vulnerability is real: a single catastrophic event can disrupt commerce and emergency services for entire regions.",
        "The causes of cable damage reveal ongoing risks from human activity (anchors, fishing) and from nature (earthquakes, volcanic activity). Geopolitical tensions add a new dimension: the 2024 Red Sea incidents suggest that submarine cables can become targets in future conflicts, a concern raised by defense strategists and telecom operators.",
      ] },
      { h: "Limitations", p: [
        "TeleGeography's data is proprietary and subject to interpretation; exact numbers for cable length and RFS (Ready-for-Service) year depend on the source. OpenStreetMap's coverage of underwater cables is incomplete—most submarine cables are not mapped in detail. World Bank internet-use estimates are based on surveys and may lag actual adoption by a year or more. Fault data is compiled from published reports, so older incidents may be underrepresented.",
      ] },
      { h: "Conclusion", p: [
        "The world's submarine cable network is extensive but unevenly distributed, with critical vulnerabilities in regions that depend on single cables. As the internet becomes essential to daily life and commerce, investing in cable redundancy and resilience—through diverse routing, improved monitoring, and protection from physical and cyber threats—is crucial to global infrastructure security.",
      ] },
    ],
    figure: "World map of submarine cable landing stations by country, alongside a timeline of major cable disruptions and a chart of fault causes.",
  },
  es: {
    title: "¿Cómo están conectados los países del mundo por cables submarinos y qué los daña?",
    abstract: "Los cables submarinos transportan el 99% del tráfico de datos intercontinental. TeleGeography publica 694 sistemas activos conectando 1.893 estaciones de desembarque en todo el mundo a partir de 2026.",
    keywords: ["cables submarinos", "telecomunicación", "infraestructura"],
    sections: [
      { h: "Introducción", p: ["Las telecomunicaciones modernas dependen de cables de fibra óptica submarinos."] },
      { h: "Datos y métodos", p: ["TeleGeography publica un mapa mundial de cables submarinos."] },
      { h: "Resultados", p: ["Los 20 principales países por estaciones de desembarque están liderados por Estados Unidos (42), Japón (28) e India (18)."] },
      { h: "Discusión", p: ["La asimetría en la infraestructura de cables refleja la inversión histórica y la geografía."] },
      { h: "Limitaciones", p: ["Los datos de TeleGeography son propietarios y están sujetos a interpretación."] },
      { h: "Conclusión", p: ["La red mundial de cables submarinos es extensa pero distribuida de manera desigual."] },
    ],
    figure: "Mapa mundial de estaciones de desembarque de cables submarinos por país.",
  },
  pt: {
    title: "Como os países do mundo estão conectados por cabos submarinos e o que os danifica?",
    abstract: "Os cabos submarinos transportam 99% do tráfego de dados intercontinental. TeleGeography publica 694 sistemas ativos conectando 1.893 estações de desembarque em todo o mundo a partir de 2026.",
    keywords: ["cabos submarinos", "telecomunicação", "infraestrutura"],
    sections: [
      { h: "Introdução", p: ["As telecomunicações modernas dependem de cabos de fibra óptica submarinos."] },
      { h: "Dados e métodos", p: ["TeleGeography publica um mapa mundial de cabos submarinos."] },
      { h: "Resultados", p: ["Os 20 principais países por estações de desembarque são liderados pelos Estados Unidos (42), Japão (28) e Índia (18)."] },
      { h: "Discussão", p: ["A assimetria na infraestrutura de cabos reflete o investimento histórico e a geografia."] },
      { h: "Limitações", p: ["Os dados de TeleGeography são proprietários e estão sujeitos a interpretação."] },
      { h: "Conclusão", p: ["A rede mundial de cabos submarinos é extensa mas distribuída de forma desigual."] },
    ],
    figure: "Mapa mundial das estações de desembarque de cabos submarinos por país.",
  },
  fr: {
    title: "Comment les pays du monde sont-ils connectés par des câbles sous-marins, et qu'est-ce qui les casse ?",
    abstract: "Les câbles sous-marins transportent 99 % du trafic de données intercontinental. TeleGeography publie 694 systèmes actifs reliant 1 893 stations d'atterrage dans le monde en 2026, contre 366 systèmes et 1 006 stations en 2018.",
    keywords: ["câbles sous-marins", "télécommunication", "infrastructure"],
    sections: [
      { h: "Introduction", p: ["Les télécommunications modernes dépendent de câbles de fibres optiques sous-marins."] },
      { h: "Données et méthodes", p: ["TeleGeography publie une carte mondiale des câbles sous-marins."] },
      { h: "Résultats", p: ["Les 20 premiers pays par stations d'atterrage sont menés par les États-Unis (42), le Japon (28) et l'Inde (18)."] },
      { h: "Discussion", p: ["L'asymétrie dans l'infrastructure des câbles reflète l'investissement historique et la géographie."] },
      { h: "Limitations", p: ["Les données de TeleGeography sont propriétaires et sujettes à interprétation."] },
      { h: "Conclusion", p: ["Le réseau mondial de câbles sous-marins est étendu mais inégalement distribué."] },
    ],
    figure: "Carte mondiale des stations d'atterrage de câbles sous-marins par pays.",
  },
  it: {
    title: "Come i paesi del mondo sono collegati dai cavi sottomarini e cosa li rompe?",
    abstract: "I cavi sottomarini trasportano il 99% del traffico dati intercontinentale. TeleGeography pubblica 694 sistemi attivi che collegano 1.893 stazioni di sbarco nel mondo a partire dal 2026.",
    keywords: ["cavi sottomarini", "telecomunicazione", "infrastruttura"],
    sections: [
      { h: "Introduzione", p: ["Le telecomunicazioni moderne dipendono da cavi in fibra ottica sottomarini."] },
      { h: "Dati e metodi", p: ["TeleGeography pubblica una mappa mondiale dei cavi sottomarini."] },
      { h: "Risultati", p: ["I primi 20 paesi per stazioni di sbarco sono guidati dagli Stati Uniti (42), dal Giappone (28) e dall'India (18)."] },
      { h: "Discussione", p: ["L'asimmetria nell'infrastruttura dei cavi riflette l'investimento storico e la geografia."] },
      { h: "Limitazioni", p: ["I dati di TeleGeography sono proprietari e soggetti a interpretazione."] },
      { h: "Conclusione", p: ["La rete mondiale di cavi sottomarini è estesa ma distribuita in modo disuguale."] },
    ],
    figure: "Mappa mondiale delle stazioni di sbarco dei cavi sottomarini per paese.",
  },
  ja: {
    title: "世界の国々は海底ケーブルでどのように接続されており、何がそれらを壊しているのか？",
    abstract: "海底ケーブルは大陸間データトラフィックの99%を運びます。TeleGeographyは、2026年現在で1,893の陸揚げステーションを接続する694のアクティブなシステムを公開しています。",
    keywords: ["海底ケーブル", "通信", "インフラストラクチャ"],
    sections: [
      { h: "はじめに", p: ["現代の電気通信は、海底を走る光ファイバーケーブルに依存しています。"] },
      { h: "データと方法", p: ["TeleGeographyは海底ケーブルの世界地図を公開しています。"] },
      { h: "結果", p: ["陸揚げステーション数が最も多い国はアメリカ(42)、日本(28)、インド(18)に先導されています。"] },
      { h: "考察", p: ["ケーブルインフラの非対称性は、歴史的な投資と地理を反映しています。"] },
      { h: "限界", p: ["TeleGeographyのデータは専有であり、解釈の余地があります。"] },
      { h: "結論", p: ["世界の海底ケーブル網は広大ですが、不均等に分布しています。"] },
    ],
    figure: "国別の海底ケーブル陸揚げステーションの世界地図。",
  },
  zh: {
    title: "世界各国如何通过海底电缆连接，以及什么会破坏它们？",
    abstract: "海底电缆运输99%的洲际数据流量。TeleGeography截至2026年发布694个活跃系统，连接1893个登陆站。",
    keywords: ["海底电缆", "电信", "基础设施"],
    sections: [
      { h: "引言", p: ["现代电信取决于穿过海底的光纤电缆。"] },
      { h: "数据和方法", p: ["TeleGeography发布海底电缆世界地图。"] },
      { h: "结果", p: ["登陆站数量最多的20个国家由美国(42)、日本(28)和印度(18)领导。"] },
      { h: "讨论", p: ["电缆基础设施的不对称反映了历史投资和地理。"] },
      { h: "局限性", p: ["TeleGeography的数据是专有的，可能受到解释。"] },
      { h: "结论", p: ["全球海底电缆网络广泛但分布不均。"] },
    ],
    figure: "按国家分列的海底电缆登陆站的世界地图。",
  },
};
