import type { ArticleSet } from "./types";

// Day 015 article. Every number is recomputed from data/day-015-submarine-cables-osm/day-015.json (scripts/day-015/build.py,
// OSM extract of 2026-12-02): TeleGeography totals (10 editions), 911 OSM ways → 744 cables, 95 international, 671 landing
// points (201 international), 51 countries with 1–2 international cables (42 with one; 2.9 billion people with World Bank
// data), Spearman ρ = 0.44 over 59 countries, Carter et al. (2009) Figure 7.4. Literature claims: Bischof et al. (2018)
// abstract; Starosielski (2015) publisher description.
export const D015: ArticleSet = {
  en: {
    title: "Where do submarine cables land, which countries hang on one or two, and what breaks them?",
    abstract: "TeleGeography's published map totals grew from 285 cable systems in 2014 to 694 in 2026, 7.7% a year, with 1,893 landing stations in 2026. OpenStreetMap (OSM), the only open source of cable geometry, maps 95 international cables, about 14% of that count, and 79 of them touch Europe & Central Asia. Grouping 911 OSM ways into 744 cables and 671 landing points, 51 countries and territories have only one or two mapped international cables; the list includes China and Japan, so it mostly measures mapping gaps. Across 59 countries, the rank correlation between mapped international cables and the share of people online is 0.44. In 2,162 fault records (1959–2006), fishing (44.4%) and anchors (14.6%) far outweigh natural causes (6.4%).",
    keywords: ["submarine cables", "landing stations", "OpenStreetMap", "TeleGeography", "internet access", "cable faults", "resilience"],
    sections: [
      { h: "Introduction", p: [
        "Submarine fibre-optic cables carry traffic between continents. Bischof et al. (2018) describe a mesh of hundreds of cables stretching over 1 million km and argue that network research has mostly treated it as a black box. Starosielski (2015) follows cables from the deep sea to their landing zones and reads those places as historical and political spaces.",
        "This study asks four questions with open data: how many cables there are and how fast the network grows, where they land, which countries depend on one or two of them, and what breaks them.",
      ] },
      { h: "Data and methods", p: [
        "TeleGeography's cable dataset is licensed, so only the totals it publishes for ten map editions (2014–2026) are used. Cable geometry comes from an OSM extract made through the Overpass API on 2 December 2026: 911 ways and 5 relations tagged as telecom lines under water; 26 power-cable ways were removed. Ways were grouped into 744 cables by Wikidata tag, cable relation or exact name. A landing point is a way endpoint within 3 km of a Natural Earth 1:50m country, merged within 1 km, and takes the country of the nearest polygon; a cable is international when its landing points fall in two or more countries.",
        "Mapped length is the geodesic length of the OSM geometry. Years in service (62 cables) come from Wikidata (service entry, else inception) or the OSM start_date tag. Internet use is the World Bank's most recent IT.NET.USER.ZS value for 2019–2024, with population (SP.POP.TOTL) and World Bank regions. Association is measured with Spearman's rank correlation. Fault causes are read from Figure 7.4 of Carter et al. (2009); the two events are cited to APNIC and Cloudflare. Everything is computed at build time.",
      ] },
      { h: "Results", p: [
        "TeleGeography's totals rose from 285 systems (2014) to 694 (2026). Since 2018, systems grew 89.6% (366 to 694) and landing stations 88.2% (1,006 to 1,893), or 2.73 stations per system in 2026.",
        "OSM holds 744 cables, but 649 are domestic and 464 are shorter than 10 km (median 2.1 km; 359.5 km for international cables). The longest international one, Apollo, is mapped at 11,162 km. Of the 95 international cables, 79 touch Europe & Central Asia, 11 North America, 9 the Middle East and North Africa, 8 Latin America, 4 East Asia & Pacific, 4 Sub-Saharan Africa and none South Asia. Of 671 landing points, 201 belong to an international cable; the United Kingdom (32), France (16) and Denmark (13) lead, while Finland has 231 landing points but only 5 international ones.",
        "Seventy countries and territories have at least one mapped international cable; 51 have one or two (42 just one), home to 2.9 billion people with World Bank data, among them China, Indonesia, Russia, Mexico and Japan. Across 59 countries with data, Spearman's ρ between mapped international cables and people online is 0.44. In Carter et al.'s 2,162 faults, fishing caused 44.4%, anchors 14.6%, component failure 7.2%, abrasion, geology and icebergs together 6.4%, and 21.3% had no known cause.",
      ] },
      { h: "Discussion", p: [
        "OSM covers roughly a seventh of TeleGeography's systems and concentrates on Europe. Finland's landing points come mostly from lake and archipelago links tagged with SYKE as source, and New Zealand's from LINZ charts, so country rankings partly measure mapping effort. The list of one- or two-cable countries is therefore a list to check against an authoritative inventory, not a measure of dependence.",
        "The positive correlation with internet use is descriptive: coastline, income, inland fibre and mapping effort all vary with both. Starosielski's reading of landing zones as shaped by history and politics is a reminder that cable counts are not a simple proxy for demand. The fault record points to human activity on the shelf; the 2022 Tonga eruption and the 2024 anchor drag in the Red Sea show both kinds of risk.",
      ] },
      { h: "Limitations", p: [
        "OSM is incomplete and uneven; its cables are often sketched or split by country, so mapped length is not route length. The landing rule (3 km, nearest polygon) can miss or misassign points near borders. Only 62 cables have a year. TeleGeography's totals include planned systems and change definition slightly across editions. The fault shares come from one industry database that ends in 2006, and two events are examples, not a sample. World Bank data use the latest year available per country.",
      ] },
      { h: "Conclusion", p: [
        "The cable network keeps growing at about 7.7% a year in published totals, but open data see only a European-heavy seventh of it. Questions of national dependence need cable-level inventories; open maps can only flag where to look. Most recorded faults are caused by people, not nature.",
      ] },
    ],
    figure: "Figure 1. Countries shaded by OpenStreetMap landing points of international cables (Natural Earth 1:110m, Equal Earth projection), and TeleGeography's published totals of cable systems (2014–2026) and landing stations (2018–2026).",
  },
  es: {
    title: "¿Dónde llegan los cables submarinos, qué países dependen de uno o dos y qué los rompe?",
    abstract: "Los totales publicados en los mapas de TeleGeography crecieron de 285 sistemas de cable en 2014 a 694 en 2026, un 7.7% anual, con 1,893 estaciones de aterrizaje en 2026. OpenStreetMap (OSM), la única fuente abierta de geometría de cables, mapea 95 cables internacionales, cerca del 14% de esa cifra, y 79 de ellos tocan Europa y Asia Central. Al agrupar 911 tramos de OSM en 744 cables y 671 puntos de aterrizaje, 51 países y territorios tienen solo uno o dos cables internacionales mapeados; la lista incluye a China y Japón, así que mide sobre todo huecos de mapeo. En 59 países, la correlación de rangos entre cables internacionales mapeados y la proporción de personas en línea es 0.44. En 2,162 registros de fallas (1959–2006), la pesca (44.4%) y las anclas (14.6%) superan con mucho a las causas naturales (6.4%).",
    keywords: ["cables submarinos", "estaciones de aterrizaje", "OpenStreetMap", "TeleGeography", "acceso a internet", "fallas de cables", "resiliencia"],
    sections: [
      { h: "Introducción", p: [
        "Los cables submarinos de fibra óptica llevan el tráfico entre continentes. Bischof et al. (2018) describen una malla de cientos de cables que suman más de 1 millón de km y sostienen que la investigación de redes la ha tratado casi siempre como una caja negra. Starosielski (2015) sigue los cables desde el fondo del mar hasta sus zonas de aterrizaje y lee esos lugares como espacios históricos y políticos.",
        "Este estudio plantea cuatro preguntas con datos abiertos: cuántos cables hay y qué tan rápido crece la red, dónde llegan, qué países dependen de uno o dos, y qué los rompe.",
      ] },
      { h: "Datos y métodos", p: [
        "El conjunto de datos de cables de TeleGeography es de licencia, así que solo se usan los totales que publica para diez ediciones de su mapa (2014–2026). La geometría de los cables viene de un extracto de OSM hecho con la API Overpass el 2 de diciembre de 2026: 911 tramos y 5 relaciones etiquetados como líneas de telecomunicaciones bajo el agua; se quitaron 26 tramos de cable eléctrico. Los tramos se agruparon en 744 cables por etiqueta de Wikidata, relación de cable o nombre exacto. Un punto de aterrizaje es un extremo de tramo a menos de 3 km de un país de Natural Earth 1:50m, fusionado a menos de 1 km, y toma el país del polígono más cercano; un cable es internacional cuando sus puntos de aterrizaje caen en dos o más países.",
        "La longitud mapeada es la longitud geodésica de la geometría de OSM. Los años de entrada en servicio (62 cables) vienen de Wikidata (entrada en servicio, si no fecha de creación) o de la etiqueta start_date de OSM. El uso de internet es el valor más reciente de IT.NET.USER.ZS del Banco Mundial para 2019–2024, con la población (SP.POP.TOTL) y las regiones del Banco Mundial. La asociación se mide con la correlación de rangos de Spearman. Las causas de fallas se leen de la figura 7.4 de Carter et al. (2009); los dos eventos se citan a APNIC y Cloudflare. Todo se calcula al compilar.",
      ] },
      { h: "Resultados", p: [
        "Los totales de TeleGeography subieron de 285 sistemas (2014) a 694 (2026). Desde 2018, los sistemas crecieron un 89.6% (de 366 a 694) y las estaciones de aterrizaje un 88.2% (de 1,006 a 1,893), es decir, 2.73 estaciones por sistema en 2026.",
        "OSM tiene 744 cables, pero 649 son nacionales y 464 miden menos de 10 km (mediana de 2.1 km; 359.5 km para los internacionales). El internacional más largo, Apollo, está mapeado con 11,162 km. De los 95 cables internacionales, 79 tocan Europa y Asia Central, 11 América del Norte, 9 Oriente Medio y el Norte de África, 8 América Latina, 4 Asia Oriental y el Pacífico, 4 África subsahariana y ninguno Asia Meridional. De 671 puntos de aterrizaje, 201 pertenecen a un cable internacional; encabezan el Reino Unido (32), Francia (16) y Dinamarca (13), mientras que Finlandia tiene 231 puntos de aterrizaje pero solo 5 internacionales.",
        "Setenta países y territorios tienen al menos un cable internacional mapeado; 51 tienen uno o dos (42 solo uno), donde viven 2.9 mil millones de personas con datos del Banco Mundial, entre ellos China, Indonesia, Rusia, México y Japón. En 59 países con datos, la ρ de Spearman entre cables internacionales mapeados y personas en línea es 0.44. En las 2,162 fallas de Carter et al., la pesca causó el 44.4%, las anclas el 14.6%, las fallas de componentes el 7.2%, la abrasión, la geología y los icebergs juntos el 6.4%, y el 21.3% no tuvo causa conocida.",
      ] },
      { h: "Discusión", p: [
        "OSM cubre más o menos una séptima parte de los sistemas de TeleGeography y se concentra en Europa. Los puntos de aterrizaje de Finlandia vienen sobre todo de enlaces en lagos y archipiélagos con SYKE como fuente, y los de Nueva Zelanda de cartas de LINZ, así que las clasificaciones por país miden en parte el esfuerzo de mapeo. Por eso la lista de países con uno o dos cables es una lista para revisar contra un inventario oficial, no una medida de dependencia.",
        "La correlación positiva con el uso de internet es descriptiva: la costa, el ingreso, la fibra terrestre y el esfuerzo de mapeo varían con ambas. La lectura de Starosielski de las zonas de aterrizaje como moldeadas por la historia y la política recuerda que el número de cables no es un indicador simple de la demanda. El registro de fallas apunta a la actividad humana en la plataforma continental; la erupción de Tonga en 2022 y el arrastre de ancla en el mar Rojo en 2024 muestran los dos tipos de riesgo.",
      ] },
      { h: "Limitaciones", p: [
        "OSM es incompleto y desigual; sus cables suelen estar trazados a mano alzada o divididos por país, así que la longitud mapeada no es la longitud de la ruta. La regla de aterrizaje (3 km, polígono más cercano) puede omitir o asignar mal puntos cerca de fronteras. Solo 62 cables tienen año. Los totales de TeleGeography incluyen sistemas planeados y cambian ligeramente de definición entre ediciones. Las proporciones de fallas vienen de una sola base de datos de la industria que termina en 2006, y dos eventos son ejemplos, no una muestra. Los datos del Banco Mundial usan el año más reciente disponible por país.",
      ] },
      { h: "Conclusión", p: [
        "La red de cables sigue creciendo cerca de un 7.7% anual en los totales publicados, pero los datos abiertos ven solo una séptima parte, cargada a Europa. Las preguntas sobre dependencia nacional necesitan inventarios a nivel de cable; los mapas abiertos solo pueden señalar dónde mirar. La mayoría de las fallas registradas las causan las personas, no la naturaleza.",
      ] },
    ],
    figure: "Figura 1. Países coloreados según los puntos de aterrizaje de cables internacionales en OpenStreetMap (Natural Earth 1:110m, proyección Equal Earth) y totales publicados por TeleGeography de sistemas de cable (2014–2026) y estaciones de aterrizaje (2018–2026).",
  },
  pt: {
    title: "Onde chegam os cabos submarinos, quais países dependem de um ou dois, e o que os rompe?",
    abstract: "Os totais publicados nos mapas da TeleGeography cresceram de 285 sistemas de cabos em 2014 para 694 em 2026, 7,7% ao ano, com 1.893 estações de aterrissagem em 2026. O OpenStreetMap (OSM), a única fonte aberta de geometria de cabos, mapeia 95 cabos internacionais, cerca de 14% desse total, e 79 deles tocam a Europa e a Ásia Central. Ao agrupar 911 trechos do OSM em 744 cabos e 671 pontos de aterrissagem, 51 países e territórios têm só um ou dois cabos internacionais mapeados; a lista inclui China e Japão, então mede sobretudo lacunas de mapeamento. Em 59 países, a correlação de postos entre cabos internacionais mapeados e a proporção de pessoas on-line é 0,44. Em 2.162 registros de falhas (1959–2006), a pesca (44,4%) e as âncoras (14,6%) superam em muito as causas naturais (6,4%).",
    keywords: ["cabos submarinos", "estações de aterrissagem", "OpenStreetMap", "TeleGeography", "acesso à internet", "falhas de cabos", "resiliência"],
    sections: [
      { h: "Introdução", p: [
        "Os cabos submarinos de fibra óptica levam o tráfego entre continentes. Bischof et al. (2018) descrevem uma malha de centenas de cabos que somam mais de 1 milhão de km e argumentam que a pesquisa em redes a tratou quase sempre como uma caixa-preta. Starosielski (2015) segue os cabos do fundo do mar até suas zonas de aterrissagem e lê esses lugares como espaços históricos e políticos.",
        "Este estudo faz quatro perguntas com dados abertos: quantos cabos existem e quão rápido a rede cresce, onde eles chegam, quais países dependem de um ou dois, e o que os rompe.",
      ] },
      { h: "Dados e métodos", p: [
        "O conjunto de dados de cabos da TeleGeography é licenciado, então só são usados os totais que ela publica para dez edições do mapa (2014–2026). A geometria dos cabos vem de uma extração do OSM feita pela API Overpass em 2 de dezembro de 2026: 911 trechos e 5 relações marcados como linhas de telecomunicação sob a água; 26 trechos de cabos de energia foram removidos. Os trechos foram agrupados em 744 cabos por etiqueta do Wikidata, relação do cabo ou nome exato. Um ponto de aterrissagem é uma extremidade de trecho a até 3 km de um país do Natural Earth 1:50m, fundida a menos de 1 km, e recebe o país do polígono mais próximo; um cabo é internacional quando seus pontos de aterrissagem ficam em dois ou mais países.",
        "O comprimento mapeado é o comprimento geodésico da geometria do OSM. Os anos de entrada em serviço (62 cabos) vêm do Wikidata (entrada em serviço, senão data de criação) ou da etiqueta start_date do OSM. O uso de internet é o valor mais recente de IT.NET.USER.ZS do Banco Mundial para 2019–2024, com a população (SP.POP.TOTL) e as regiões do Banco Mundial. A associação é medida pela correlação de postos de Spearman. As causas de falhas são lidas na figura 7.4 de Carter et al. (2009); os dois eventos são citados a APNIC e Cloudflare. Tudo é calculado na compilação.",
      ] },
      { h: "Resultados", p: [
        "Os totais da TeleGeography subiram de 285 sistemas (2014) para 694 (2026). Desde 2018, os sistemas cresceram 89,6% (de 366 para 694) e as estações de aterrissagem 88,2% (de 1.006 para 1.893), ou 2,73 estações por sistema em 2026.",
        "O OSM tem 744 cabos, mas 649 são domésticos e 464 têm menos de 10 km (mediana de 2,1 km; 359,5 km para os internacionais). O internacional mais longo, Apollo, está mapeado com 11.162 km. Dos 95 cabos internacionais, 79 tocam a Europa e a Ásia Central, 11 a América do Norte, 9 o Oriente Médio e o Norte da África, 8 a América Latina, 4 a Ásia Oriental e o Pacífico, 4 a África Subsaariana e nenhum o Sul da Ásia. Dos 671 pontos de aterrissagem, 201 pertencem a um cabo internacional; lideram o Reino Unido (32), a França (16) e a Dinamarca (13), enquanto a Finlândia tem 231 pontos de aterrissagem, mas só 5 internacionais.",
        "Setenta países e territórios têm pelo menos um cabo internacional mapeado; 51 têm um ou dois (42 só um), onde vivem 2,9 bilhões de pessoas com dados do Banco Mundial, entre eles China, Indonésia, Rússia, México e Japão. Em 59 países com dados, o ρ de Spearman entre cabos internacionais mapeados e pessoas on-line é 0,44. Nas 2.162 falhas de Carter et al., a pesca causou 44,4%, as âncoras 14,6%, falhas de componentes 7,2%, abrasão, geologia e icebergs juntos 6,4%, e 21,3% não tiveram causa conhecida.",
      ] },
      { h: "Discussão", p: [
        "O OSM cobre cerca de um sétimo dos sistemas da TeleGeography e se concentra na Europa. Os pontos de aterrissagem da Finlândia vêm sobretudo de ligações em lagos e arquipélagos com SYKE como fonte, e os da Nova Zelândia de cartas da LINZ, então as classificações por país medem em parte o esforço de mapeamento. A lista de países com um ou dois cabos é, portanto, uma lista a verificar em um inventário oficial, não uma medida de dependência.",
        "A correlação positiva com o uso de internet é descritiva: litoral, renda, fibra terrestre e esforço de mapeamento variam com ambas. A leitura de Starosielski das zonas de aterrissagem como moldadas pela história e pela política lembra que o número de cabos não é um indicador simples da demanda. O registro de falhas aponta para a atividade humana na plataforma continental; a erupção de Tonga em 2022 e o arrasto de âncora no Mar Vermelho em 2024 mostram os dois tipos de risco.",
      ] },
      { h: "Limitações", p: [
        "O OSM é incompleto e desigual; seus cabos costumam ser esboçados ou divididos por país, então o comprimento mapeado não é o comprimento da rota. A regra de aterrissagem (3 km, polígono mais próximo) pode perder ou atribuir mal pontos perto de fronteiras. Só 62 cabos têm ano. Os totais da TeleGeography incluem sistemas planejados e mudam levemente de definição entre edições. As proporções de falhas vêm de uma única base de dados do setor que termina em 2006, e dois eventos são exemplos, não uma amostra. Os dados do Banco Mundial usam o ano mais recente disponível por país.",
      ] },
      { h: "Conclusão", p: [
        "A rede de cabos continua crescendo cerca de 7,7% ao ano nos totais publicados, mas os dados abertos veem só um sétimo dela, concentrado na Europa. Perguntas sobre dependência nacional exigem inventários por cabo; mapas abertos só podem indicar onde olhar. A maioria das falhas registradas é causada por pessoas, não pela natureza.",
      ] },
    ],
    figure: "Figura 1. Países coloridos pelos pontos de aterrissagem de cabos internacionais no OpenStreetMap (Natural Earth 1:110m, projeção Equal Earth) e totais publicados pela TeleGeography de sistemas de cabos (2014–2026) e estações de aterrissagem (2018–2026).",
  },
  fr: {
    title: "Où arrivent les câbles sous-marins, quels pays dépendent d'un ou deux, et qu'est-ce qui les casse ?",
    abstract: "Les totaux publiés sur les cartes de TeleGeography sont passés de 285 systèmes de câbles en 2014 à 694 en 2026, soit 7,7 % par an, avec 1 893 stations d'atterrissement en 2026. OpenStreetMap (OSM), seule source ouverte de géométrie des câbles, cartographie 95 câbles internationaux, environ 14 % de ce total, dont 79 touchent l'Europe et l'Asie centrale. En regroupant 911 tronçons OSM en 744 câbles et 671 points d'atterrissement, 51 pays et territoires n'ont qu'un ou deux câbles internationaux cartographiés ; la liste inclut la Chine et le Japon, elle mesure donc surtout des lacunes de cartographie. Sur 59 pays, la corrélation de rangs entre câbles internationaux cartographiés et part de la population en ligne vaut 0,44. Sur 2 162 pannes enregistrées (1959–2006), la pêche (44,4 %) et les ancres (14,6 %) dépassent largement les causes naturelles (6,4 %).",
    keywords: ["câbles sous-marins", "stations d'atterrissement", "OpenStreetMap", "TeleGeography", "accès à Internet", "pannes de câbles", "résilience"],
    sections: [
      { h: "Introduction", p: [
        "Les câbles sous-marins à fibre optique transportent le trafic entre continents. Bischof et al. (2018) décrivent un maillage de centaines de câbles sur plus d'un million de km et soutiennent que la recherche sur les réseaux l'a surtout traité comme une boîte noire. Starosielski (2015) suit les câbles des grands fonds jusqu'à leurs zones d'atterrissement et lit ces lieux comme des espaces historiques et politiques.",
        "Cette étude pose quatre questions avec des données ouvertes : combien de câbles existent et à quelle vitesse le réseau croît, où ils arrivent, quels pays dépendent d'un ou deux d'entre eux, et ce qui les casse.",
      ] },
      { h: "Données et méthodes", p: [
        "Le jeu de données de TeleGeography est sous licence : seuls les totaux publiés pour dix éditions de sa carte (2014–2026) sont utilisés. La géométrie des câbles vient d'un extrait OSM réalisé via l'API Overpass le 2 décembre 2026 : 911 tronçons et 5 relations étiquetés lignes de télécommunication sous l'eau ; 26 tronçons de câbles électriques ont été retirés. Les tronçons ont été regroupés en 744 câbles par étiquette Wikidata, relation de câble ou nom exact. Un point d'atterrissement est une extrémité de tronçon à moins de 3 km d'un pays Natural Earth 1:50m, fusionnée à moins de 1 km, et prend le pays du polygone le plus proche ; un câble est international quand ses points d'atterrissement se trouvent dans deux pays ou plus.",
        "La longueur cartographiée est la longueur géodésique de la géométrie OSM. Les années de mise en service (62 câbles) viennent de Wikidata (mise en service, sinon création) ou de l'étiquette start_date d'OSM. L'usage d'Internet est la valeur la plus récente d'IT.NET.USER.ZS de la Banque mondiale pour 2019–2024, avec la population (SP.POP.TOTL) et les régions de la Banque mondiale. L'association est mesurée par la corrélation de rangs de Spearman. Les causes de pannes sont lues sur la figure 7.4 de Carter et al. (2009) ; les deux événements sont cités d'après APNIC et Cloudflare. Tout est calculé à la compilation.",
      ] },
      { h: "Résultats", p: [
        "Les totaux de TeleGeography sont passés de 285 systèmes (2014) à 694 (2026). Depuis 2018, les systèmes ont augmenté de 89,6 % (de 366 à 694) et les stations d'atterrissement de 88,2 % (de 1 006 à 1 893), soit 2,73 stations par système en 2026.",
        "OSM contient 744 câbles, mais 649 sont nationaux et 464 font moins de 10 km (médiane 2,1 km ; 359,5 km pour les câbles internationaux). Le plus long câble international, Apollo, est cartographié sur 11 162 km. Sur les 95 câbles internationaux, 79 touchent l'Europe et l'Asie centrale, 11 l'Amérique du Nord, 9 le Moyen-Orient et l'Afrique du Nord, 8 l'Amérique latine, 4 l'Asie de l'Est et le Pacifique, 4 l'Afrique subsaharienne et aucun l'Asie du Sud. Sur 671 points d'atterrissement, 201 appartiennent à un câble international ; en tête figurent le Royaume-Uni (32), la France (16) et le Danemark (13), tandis que la Finlande a 231 points d'atterrissement mais seulement 5 internationaux.",
        "Soixante-dix pays et territoires ont au moins un câble international cartographié ; 51 en ont un ou deux (42 un seul), où vivent 2,9 milliards de personnes avec des données de la Banque mondiale, dont la Chine, l'Indonésie, la Russie, le Mexique et le Japon. Sur 59 pays avec données, le ρ de Spearman entre câbles internationaux cartographiés et population en ligne vaut 0,44. Sur les 2 162 pannes de Carter et al., la pêche en a causé 44,4 %, les ancres 14,6 %, les défaillances de composants 7,2 %, l'abrasion, la géologie et les icebergs ensemble 6,4 %, et 21,3 % sont de cause inconnue.",
      ] },
      { h: "Discussion", p: [
        "OSM couvre environ un septième des systèmes de TeleGeography et se concentre sur l'Europe. Les points d'atterrissement de la Finlande viennent surtout de liaisons lacustres et d'archipel avec SYKE pour source, et ceux de la Nouvelle-Zélande des cartes LINZ : les classements par pays mesurent donc en partie l'effort de cartographie. La liste des pays à un ou deux câbles est une liste à vérifier dans un inventaire faisant autorité, pas une mesure de dépendance.",
        "La corrélation positive avec l'usage d'Internet est descriptive : le littoral, le revenu, la fibre terrestre et l'effort de cartographie varient avec les deux. La lecture de Starosielski, pour qui les zones d'atterrissement sont façonnées par l'histoire et la politique, rappelle que le nombre de câbles n'est pas un simple indicateur de la demande. Le registre des pannes désigne l'activité humaine sur le plateau continental ; l'éruption des Tonga en 2022 et l'ancre traînée en mer Rouge en 2024 illustrent les deux types de risque.",
      ] },
      { h: "Limites", p: [
        "OSM est incomplet et inégal ; ses câbles sont souvent esquissés ou découpés par pays, la longueur cartographiée n'est donc pas la longueur du tracé. La règle d'atterrissement (3 km, polygone le plus proche) peut manquer ou mal attribuer des points près des frontières. Seuls 62 câbles ont une année. Les totaux de TeleGeography incluent des systèmes prévus et changent légèrement de définition d'une édition à l'autre. Les parts de pannes viennent d'une seule base de données industrielle qui s'arrête en 2006, et deux événements sont des exemples, pas un échantillon. Les données de la Banque mondiale utilisent l'année la plus récente disponible par pays.",
      ] },
      { h: "Conclusion", p: [
        "Le réseau de câbles continue de croître d'environ 7,7 % par an selon les totaux publiés, mais les données ouvertes n'en voient qu'un septième, surtout européen. Les questions de dépendance nationale exigent des inventaires câble par câble ; les cartes ouvertes ne peuvent qu'indiquer où regarder. La plupart des pannes enregistrées sont causées par les humains, pas par la nature.",
      ] },
    ],
    figure: "Figure 1. Pays colorés selon les points d'atterrissement des câbles internationaux dans OpenStreetMap (Natural Earth 1:110m, projection Equal Earth), et totaux publiés par TeleGeography des systèmes de câbles (2014–2026) et des stations d'atterrissement (2018–2026).",
  },
  it: {
    title: "Dove approdano i cavi sottomarini, quali paesi dipendono da uno o due, e cosa li rompe?",
    abstract: "I totali pubblicati nelle mappe di TeleGeography sono cresciuti da 285 sistemi di cavi nel 2014 a 694 nel 2026, il 7,7% all'anno, con 1.893 stazioni di approdo nel 2026. OpenStreetMap (OSM), l'unica fonte aperta di geometria dei cavi, mappa 95 cavi internazionali, circa il 14% di quel numero, e 79 di essi toccano l'Europa e l'Asia centrale. Raggruppando 911 tratti OSM in 744 cavi e 671 punti di approdo, 51 paesi e territori hanno solo uno o due cavi internazionali mappati; l'elenco comprende Cina e Giappone, quindi misura soprattutto lacune di mappatura. Su 59 paesi, la correlazione di rango tra cavi internazionali mappati e quota di persone online è 0,44. In 2.162 guasti registrati (1959–2006), pesca (44,4%) e ancore (14,6%) superano di molto le cause naturali (6,4%).",
    keywords: ["cavi sottomarini", "stazioni di approdo", "OpenStreetMap", "TeleGeography", "accesso a Internet", "guasti dei cavi", "resilienza"],
    sections: [
      { h: "Introduzione", p: [
        "I cavi sottomarini in fibra ottica trasportano il traffico tra i continenti. Bischof et al. (2018) descrivono una rete di centinaia di cavi per oltre 1 milione di km e sostengono che la ricerca sulle reti l'abbia trattata per lo più come una scatola nera. Starosielski (2015) segue i cavi dagli abissi alle zone di approdo e legge quei luoghi come spazi storici e politici.",
        "Questo studio pone quattro domande con dati aperti: quanti cavi esistono e quanto velocemente cresce la rete, dove approdano, quali paesi dipendono da uno o due, e cosa li rompe.",
      ] },
      { h: "Dati e metodi", p: [
        "Il dataset dei cavi di TeleGeography è sotto licenza, quindi si usano solo i totali pubblicati per dieci edizioni della mappa (2014–2026). La geometria dei cavi proviene da un estratto OSM ottenuto con l'API Overpass il 2 dicembre 2026: 911 tratti e 5 relazioni etichettati come linee di telecomunicazione sott'acqua; esclusi 26 tratti di cavi elettrici. I tratti sono stati raggruppati in 744 cavi per etichetta Wikidata, relazione del cavo o nome esatto. Un punto di approdo è un'estremità di tratto entro 3 km da un paese Natural Earth 1:50m, unita entro 1 km, e prende il paese del poligono più vicino; un cavo è internazionale quando i suoi punti di approdo cadono in due o più paesi.",
        "La lunghezza mappata è la lunghezza geodetica della geometria OSM. Gli anni di entrata in servizio (62 cavi) provengono da Wikidata (entrata in servizio, altrimenti data di creazione) o dall'etichetta start_date di OSM. L'uso di Internet è il valore più recente di IT.NET.USER.ZS della Banca Mondiale per il 2019–2024, con la popolazione (SP.POP.TOTL) e le regioni della Banca Mondiale. L'associazione è misurata con la correlazione di rango di Spearman. Le cause dei guasti sono lette dalla figura 7.4 di Carter et al. (2009); i due eventi sono citati da APNIC e Cloudflare. Tutto è calcolato in fase di build.",
      ] },
      { h: "Risultati", p: [
        "I totali di TeleGeography sono saliti da 285 sistemi (2014) a 694 (2026). Dal 2018 i sistemi sono cresciuti dell'89,6% (da 366 a 694) e le stazioni di approdo dell'88,2% (da 1.006 a 1.893), cioè 2,73 stazioni per sistema nel 2026.",
        "OSM contiene 744 cavi, ma 649 sono nazionali e 464 sono più corti di 10 km (mediana 2,1 km; 359,5 km per i cavi internazionali). Il cavo internazionale più lungo, Apollo, è mappato per 11.162 km. Dei 95 cavi internazionali, 79 toccano l'Europa e l'Asia centrale, 11 il Nord America, 9 il Medio Oriente e il Nord Africa, 8 l'America Latina, 4 l'Asia orientale e il Pacifico, 4 l'Africa subsahariana e nessuno l'Asia meridionale. Dei 671 punti di approdo, 201 appartengono a un cavo internazionale; guidano il Regno Unito (32), la Francia (16) e la Danimarca (13), mentre la Finlandia ha 231 punti di approdo ma solo 5 internazionali.",
        "Settanta paesi e territori hanno almeno un cavo internazionale mappato; 51 ne hanno uno o due (42 uno solo), dove vivono 2,9 miliardi di persone con dati della Banca Mondiale, tra cui Cina, Indonesia, Russia, Messico e Giappone. Su 59 paesi con dati, il ρ di Spearman tra cavi internazionali mappati e persone online è 0,44. Nei 2.162 guasti di Carter et al., la pesca ha causato il 44,4%, le ancore il 14,6%, i guasti dei componenti il 7,2%, abrasione, geologia e iceberg insieme il 6,4%, e il 21,3% non ha una causa nota.",
      ] },
      { h: "Discussione", p: [
        "OSM copre circa un settimo dei sistemi di TeleGeography e si concentra sull'Europa. I punti di approdo della Finlandia provengono soprattutto da collegamenti lacustri e di arcipelago con fonte SYKE, e quelli della Nuova Zelanda dalle carte LINZ, quindi le classifiche per paese misurano in parte lo sforzo di mappatura. L'elenco dei paesi con uno o due cavi è dunque un elenco da verificare in un inventario autorevole, non una misura di dipendenza.",
        "La correlazione positiva con l'uso di Internet è descrittiva: costa, reddito, fibra terrestre e sforzo di mappatura variano con entrambe. La lettura di Starosielski delle zone di approdo come plasmate da storia e politica ricorda che il numero di cavi non è un semplice indicatore della domanda. Il registro dei guasti indica l'attività umana sulla piattaforma continentale; l'eruzione di Tonga del 2022 e l'ancora trascinata nel Mar Rosso nel 2024 mostrano entrambi i tipi di rischio.",
      ] },
      { h: "Limiti", p: [
        "OSM è incompleto e disomogeneo; i suoi cavi sono spesso abbozzati o divisi per paese, quindi la lunghezza mappata non è la lunghezza del percorso. La regola di approdo (3 km, poligono più vicino) può perdere o assegnare male punti vicino ai confini. Solo 62 cavi hanno un anno. I totali di TeleGeography includono sistemi pianificati e cambiano leggermente definizione tra le edizioni. Le quote dei guasti provengono da un unico database industriale che termina nel 2006, e due eventi sono esempi, non un campione. I dati della Banca Mondiale usano l'anno più recente disponibile per paese.",
      ] },
      { h: "Conclusione", p: [
        "La rete dei cavi continua a crescere di circa il 7,7% all'anno nei totali pubblicati, ma i dati aperti ne vedono solo un settimo, sbilanciato sull'Europa. Le domande sulla dipendenza nazionale richiedono inventari cavo per cavo; le mappe aperte possono solo indicare dove guardare. La maggior parte dei guasti registrati è causata dalle persone, non dalla natura.",
      ] },
    ],
    figure: "Figura 1. Paesi colorati in base ai punti di approdo dei cavi internazionali in OpenStreetMap (Natural Earth 1:110m, proiezione Equal Earth) e totali pubblicati da TeleGeography dei sistemi di cavi (2014–2026) e delle stazioni di approdo (2018–2026).",
  },
  ja: {
    title: "海底ケーブルはどこに上陸し、どの国が 1–2 本に頼り、何がそれを切るのか？",
    abstract: "TeleGeography の地図で公表された合計は、2014 年の 285 ケーブルシステムから 2026 年の 694 へと年 7.7% で増え、2026 年の陸揚げ局は 1,893 です。ケーブル形状の唯一のオープンな情報源である OpenStreetMap（OSM）は国際ケーブル 95 本を地図化しており、その数の約 14% で、うち 79 本がヨーロッパ・中央アジアに上陸します。OSM の 911 区間を 744 本のケーブルと 671 の陸揚げ地点にまとめると、地図上の国際ケーブルが 1–2 本だけの国と地域は 51 あります。この一覧には中国と日本が含まれるため、主に地図化の欠落を測っています。59 か国で、地図上の国際ケーブル数とインターネット利用者の割合の順位相関は 0.44 です。2,162 件の故障記録（1959–2006 年）では、漁業（44.4%）と錨（14.6%）が自然の原因（6.4%）を大きく上回ります。",
    keywords: ["海底ケーブル", "陸揚げ局", "OpenStreetMap", "TeleGeography", "インターネット接続", "ケーブル故障", "強靭性"],
    sections: [
      { h: "はじめに", p: [
        "海底光ファイバーケーブルは大陸間の通信を運びます。Bischof et al.（2018）は数百本のケーブルが 100 万 km 以上に広がる網を描き、ネットワーク研究がそれをほとんどブラックボックスとして扱ってきたと論じています。Starosielski（2015）はケーブルを深海から陸揚げ地点まで追い、その場所を歴史的・政治的な空間として読み解きます。",
        "本研究はオープンデータで 4 つの問いを立てます：ケーブルはいくつあり、ネットワークはどれほど速く成長しているのか、どこに上陸するのか、どの国が 1–2 本に頼っているのか、そして何がそれを切るのか。",
      ] },
      { h: "データと方法", p: [
        "TeleGeography のケーブルデータは有償ライセンスのため、地図の 10 版（2014–2026 年）で公表された合計だけを使います。ケーブルの形状は 2026 年 12 月 2 日に Overpass API で作成した OSM 抽出によります：水中の通信線とタグ付けされた 911 区間と 5 リレーションで、電力ケーブル 26 区間を除外しました。区間は Wikidata タグ、ケーブルのリレーション、正確な名称で 744 本にまとめました。陸揚げ地点は Natural Earth 1:50m の国から 3 km 以内の区間端点で、1 km 以内を統合し、最も近いポリゴンの国に割り当てます。陸揚げ地点が 2 か国以上にあるケーブルを国際ケーブルとします。",
        "地図上の長さは OSM 形状の測地線長です。運用開始年（62 本）は Wikidata（運用開始、なければ設立）か OSM の start_date タグによります。インターネット利用は世界銀行の IT.NET.USER.ZS の 2019–2024 年の最新値で、人口（SP.POP.TOTL）と世界銀行の地域区分を併用します。関連はスピアマンの順位相関で測ります。故障原因は Carter et al.（2009）の図 7.4 から読み取り、2 つの出来事は APNIC と Cloudflare を出典とします。すべてビルド時に計算します。",
      ] },
      { h: "結果", p: [
        "TeleGeography の合計は 285 システム（2014 年）から 694（2026 年）に増えました。2018 年以降、システムは 89.6%（366 から 694）、陸揚げ局は 88.2%（1,006 から 1,893）増え、2026 年には 1 システムあたり 2.73 局です。",
        "OSM には 744 本のケーブルがありますが、649 本は国内、464 本は 10 km 未満です（中央値 2.1 km、国際ケーブルは 359.5 km）。最長の国際ケーブル Apollo は 11,162 km で地図化されています。95 本の国際ケーブルのうち、79 本がヨーロッパ・中央アジア、11 本が北米、9 本が中東・北アフリカ、8 本が中南米、4 本が東アジア・太平洋、4 本がサハラ以南アフリカに上陸し、南アジアは 0 本です。671 の陸揚げ地点のうち 201 が国際ケーブルのもので、英国（32）、フランス（16）、デンマーク（13）が上位です。フィンランドは 231 の陸揚げ地点がありますが、国際は 5 だけです。",
        "70 の国と地域に地図上の国際ケーブルが 1 本以上あり、51 は 1–2 本（1 本だけは 42）で、世界銀行のデータがある人口は 29 億人、中国、インドネシア、ロシア、メキシコ、日本を含みます。データのある 59 か国で、地図上の国際ケーブル数と利用者の割合のスピアマンの ρ は 0.44 です。Carter et al. の 2,162 件の故障では、漁業 44.4%、錨 14.6%、部品の故障 7.2%、摩耗・地質・氷山が合わせて 6.4%、原因不明が 21.3% でした。",
      ] },
      { h: "考察", p: [
        "OSM は TeleGeography のシステムのおよそ 7 分の 1 しか含まず、ヨーロッパに偏っています。フィンランドの陸揚げ地点は主に出典が SYKE の湖や群島の回線、ニュージーランドは LINZ の海図によるもので、国の順位は一部地図化の努力を測っています。したがって 1–2 本の国の一覧は、公式の一覧で確認すべきリストであり、依存度の尺度ではありません。",
        "インターネット利用との正の相関は記述的なものです：海岸線、所得、陸上の光ファイバー、地図化の努力はいずれも両方と連動します。陸揚げ地点が歴史と政治によって形づくられるという Starosielski の見方は、ケーブル数が需要の単純な指標ではないことを思い出させます。故障記録は大陸棚での人間活動を指し示し、2022 年のトンガ噴火と 2024 年の紅海での錨の引きずりは両方の型のリスクを示しています。",
      ] },
      { h: "限界", p: [
        "OSM は不完全で偏りがあり、ケーブルはしばしば略図か国ごとに分割されているため、地図上の長さは経路の長さではありません。陸揚げの規則（3 km、最も近いポリゴン）は国境付近の点を見落としたり誤って割り当てたりします。年があるのは 62 本だけです。TeleGeography の合計には計画中のシステムが含まれ、版によって定義がわずかに変わります。故障の割合は 2006 年までの業界データベース 1 つに基づき、2 つの出来事は例であって標本ではありません。世界銀行のデータは国ごとに入手できる最新年を使います。",
      ] },
      { h: "結論", p: [
        "公表合計で見るとケーブル網は年約 7.7% で成長を続けていますが、オープンデータが捉えるのはヨーロッパに偏ったその 7 分の 1 にすぎません。国の依存度を問うにはケーブル単位の一覧が必要で、オープンな地図はどこを見るべきかを示すことしかできません。記録された故障の多くは自然ではなく人によるものです。",
      ] },
    ],
    figure: "図 1. OpenStreetMap の国際ケーブル陸揚げ地点で塗り分けた国（Natural Earth 1:110m、Equal Earth 図法）と、TeleGeography が公表したケーブルシステム（2014–2026 年）と陸揚げ局（2018–2026 年）の合計。",
  },
  zh: {
    title: "海底电缆在哪里登陆，哪些国家只依靠一两条，又是什么弄断了它们？",
    abstract: "TeleGeography 地图公布的总数从 2014 年的 285 个海缆系统增至 2026 年的 694 个，年均增长 7.7%，2026 年有 1,893 个登陆站。OpenStreetMap（OSM）是唯一开放的海缆几何数据来源，它绘制了 95 条国际海缆，约为该总数的 14%，其中 79 条在欧洲和中亚登陆。将 911 条 OSM 线段合并为 744 条海缆和 671 个登陆点后，有 51 个国家和地区只有一两条已绘制的国际海缆；该名单包括中国和日本，因此主要反映的是绘制缺口。在 59 个国家中，已绘制国际海缆数与上网人口比例的秩相关为 0.44。在 2,162 条故障记录（1959–2006 年）中，渔业（44.4%）和船锚（14.6%）远超自然原因（6.4%）。",
    keywords: ["海底电缆", "登陆站", "OpenStreetMap", "TeleGeography", "互联网接入", "海缆故障", "韧性"],
    sections: [
      { h: "引言", p: [
        "海底光缆承载着各大洲之间的流量。Bischof et al.（2018）描述了一张由数百条海缆组成、总长超过 100 万公里的网络，并认为网络研究大多把它当作黑箱。Starosielski（2015）从深海一路追踪海缆到登陆地带，把这些地方解读为历史和政治空间。",
        "本研究用开放数据回答四个问题：有多少条海缆、网络增长有多快，它们在哪里登陆，哪些国家只依靠一两条，以及是什么弄断了它们。",
      ] },
      { h: "数据与方法", p: [
        "TeleGeography 的海缆数据集需要授权，因此只使用其十个版次地图（2014–2026 年）公布的总数。海缆几何来自 2026 年 12 月 2 日通过 Overpass API 提取的 OSM 数据：911 条线段和 5 个关系被标记为水下通信线路；去掉了 26 条电力电缆线段。按 Wikidata 标签、海缆关系或准确名称把线段合并为 744 条海缆。登陆点是距 Natural Earth 1:50m 国家 3 km 以内的线段端点，1 km 以内的点合并，并归入最近多边形所属的国家；登陆点位于两个或更多国家的海缆为国际海缆。",
        "绘制长度是 OSM 几何的测地线长度。投入使用年份（62 条海缆）来自 Wikidata（投入使用时间，否则为成立时间）或 OSM 的 start_date 标签。互联网使用为世界银行 IT.NET.USER.ZS 在 2019–2024 年的最新值，并结合人口（SP.POP.TOTL）和世界银行地区。关联用斯皮尔曼秩相关衡量。故障原因读自 Carter et al.（2009）图 7.4；两次事件引自 APNIC 和 Cloudflare。所有计算均在构建时完成。",
      ] },
      { h: "结果", p: [
        "TeleGeography 的总数从 285 个系统（2014 年）增至 694 个（2026 年）。自 2018 年以来，系统增长 89.6%（366 至 694），登陆站增长 88.2%（1,006 至 1,893），即 2026 年每个系统 2.73 个登陆站。",
        "OSM 有 744 条海缆，但其中 649 条是国内海缆，464 条短于 10 km（中位数 2.1 km；国际海缆为 359.5 km）。最长的国际海缆 Apollo 绘制长度为 11,162 km。在 95 条国际海缆中，79 条在欧洲和中亚登陆，11 条在北美，9 条在中东和北非，8 条在拉丁美洲，4 条在东亚与太平洋，4 条在撒哈拉以南非洲，南亚为 0。671 个登陆点中有 201 个属于国际海缆；英国（32）、法国（16）和丹麦（13）居前，而芬兰有 231 个登陆点，国际的只有 5 个。",
        "70 个国家和地区至少有一条已绘制的国际海缆；51 个只有一两条（42 个只有一条），有世界银行数据的人口达 29 亿，包括中国、印度尼西亚、俄罗斯、墨西哥和日本。在 59 个有数据的国家中，已绘制国际海缆与上网人口的斯皮尔曼 ρ 为 0.44。在 Carter et al. 的 2,162 起故障中，渔业占 44.4%，船锚 14.6%，部件故障 7.2%，磨损、地质和冰山合计 6.4%，21.3% 原因不明。",
      ] },
      { h: "讨论", p: [
        "OSM 大约只覆盖 TeleGeography 系统的七分之一，并集中在欧洲。芬兰的登陆点主要来自来源标签为 SYKE 的湖泊和群岛线路，新西兰的来自 LINZ 海图，因此国家排名部分反映的是绘图投入。只有一两条海缆的国家名单是需要对照权威清单核实的名单，而不是依赖程度的度量。",
        "与互联网使用的正相关只是描述性的：海岸线、收入、陆地光纤和绘图投入都与两者共同变化。Starosielski 认为登陆地带由历史和政治塑造，这提醒我们海缆数量并不是需求的简单指标。故障记录指向大陆架上的人类活动；2022 年汤加火山喷发和 2024 年红海拖锚展示了两类风险。",
      ] },
      { h: "局限", p: [
        "OSM 不完整且不均衡；其海缆常是草绘或按国家分段，所以绘制长度不是路线长度。登陆规则（3 km、最近多边形）可能遗漏或错配边界附近的点。只有 62 条海缆有年份。TeleGeography 的总数包括规划中的系统，各版定义略有变化。故障比例来自截至 2006 年的单一行业数据库，两次事件只是例子，不是样本。世界银行数据使用各国可得的最新年份。",
      ] },
      { h: "结论", p: [
        "按公布总数计算，海缆网络仍以每年约 7.7% 的速度增长，但开放数据只看到其中偏重欧洲的七分之一。国家依赖程度的问题需要逐条海缆的清单；开放地图只能提示该看哪里。大多数有记录的故障是人造成的，而不是自然。",
      ] },
    ],
    figure: "图 1. 按 OpenStreetMap 国际海缆登陆点着色的国家（Natural Earth 1:110m，Equal Earth 投影），以及 TeleGeography 公布的海缆系统（2014–2026 年）和登陆站（2018–2026 年）总数。",
  },
};
