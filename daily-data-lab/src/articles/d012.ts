import type { ArticleSet } from "./types";

// Figures from data/day-012-birds/day-012.json (GBIF occurrence-search facets and ad-hoc map tiles, downloaded
// 2026-11-29; IUCN Red List via GBIF; USFWS flyways), recomputed by scripts/day-012/snapshot.mjs. Literature claims follow
// the abstracts of the references in src/days/day-012-birds/Research.tsx and, for Kirby et al. (2008), the open full text
// (values in scripts/day-012/literature.json).
export const D012: ArticleSet = {
  en: {
    title: "Where and when do migratory birds travel, which are declining and why, and how protected are the places they stop? Twenty-five species in 37 million GBIF records, 2000–2025",
    abstract: "We mapped 37,088,607 open-licence GBIF records (CC0 or CC BY 4.0, 2000–2025) of 25 migratory bird species month by month on an H3 resolution-3 grid, using only aggregates, and divided them by 1,909,353,478 records of all birds to correct for observer effort. The median latitude of records moved more than 2,000 km through the year for 22 species and 13,978 km for the Arctic tern; correcting for effort changed the peak month of 19 species. In Sonora and Arizona, 16 species were recorded, with 53.8 times as many bird records in Arizona as in Sonora. Declines, threats and protection come from the literature: 62–65% of Nearctic–Neotropical migrants declined in North America in 1980–2005, agriculture affects about 79% of threatened and near-threatened migrants, and only 9% of migratory birds are adequately protected across their annual cycle.",
    keywords: ["bird migration", "flyways", "GBIF", "H3", "observer effort", "IUCN Red List", "Arctic tern", "Sonora", "Arizona"],
    sections: [
      { h: "Introduction", p: [
        "North America has lost close to 3 billion birds since 1970, 29% of its 1970 abundance (Rosenberg et al. 2019). Migratory species depend on chains of sites, and only 9% of 1,451 migratory birds are adequately covered by protected areas at every stage of their annual cycle, against 45% of non-migrants (Runge et al. 2015).",
        "This study asks where and when 25 migratory species are recorded, which are threatened, why migrants decline, and what passes through Sonora and Arizona, linking the latter to the light pollution measured on Day 010.",
      ] },
      { h: "Data and methods", p: [
        "GBIF records with coordinates, no geospatial issue, occurrenceStatus PRESENT, years 2000–2025 and licence CC0 1.0 or CC BY 4.0 were read without downloading rows: monthly counts from occurrence-search facets and positions from the bins of GBIF's ad-hoc map tiles, which DuckDB assigned to H3 resolution-3 cells. 181,246 records from 19 datasets whose own metadata licence is CC BY-NC were subtracted. For every species and month the H3 counts equal GBIF's own counts.",
        "All bird records with the same filters are the effort baseline. Seasonal shift is the range of the monthly median latitude of records (months with at least 50 records) times 111.2 km. IUCN categories come from the IUCN checklist in GBIF; population trends need an IUCN API token and are missing. Declines and threats are taken from Kirby et al. (2008), whose Figure 2 was digitised.",
      ] },
      { h: "Results", p: [
        "Of the 25 species, 4 are threatened (chimney swift, European turtle dove, far eastern curlew, spoon-billed sandpiper) and 5 near threatened. 22 species move their median latitude by more than 2,000 km in a year and 9 have monthly medians that cross the equator; the Arctic tern moves 13,978 km.",
        "Raw records peak in May, the month with most bird records of any kind; divided by all bird records, peaks spread over 10 months and change for 19 species.",
        "Sixteen species have records in Sonora or Arizona (693,635 records). Per 10,000 bird records, the western tanager stands out; 4 species peak in March–May and 10 in August–October, while the sandhill crane is a winter visitor.",
      ] },
      { h: "Discussion", p: [
        "GBIF shows where people see birds. The Arctic tern's GBIF shift is a fraction of the roughly 90,000 km measured with geolocators on terns from the Netherlands (Fijn et al. 2013), because records gather on northern coasts rather than over the open ocean. Kirby et al. (2008) put agriculture behind about 79% and biological resource use behind about 74% of threatened and near-threatened migrants.",
        "Whether light pollution changes migration through Sonora and Arizona is a hypothesis: Horton et al. (2019) mapped where nocturnal migrants meet artificial light in the contiguous US, but GBIF records cannot test an effect.",
      ] },
      { h: "Limitations", p: [
        "The species are a teaching sample. Positions are bin centroids assigned to cells of about 12,400 km². Sonora has very few records, so its rates are noisy. Flyway polygons are US administrative units; BirdLife's global flyways and Movebank tracks were not available. Literature figures come from different surveys and periods.",
      ] },
      { h: "Conclusion", p: [
        "Bird records follow birdwatchers as much as birds, and correcting for effort changes when migrants appear to peak. The declines, threats and gaps in protection described in the literature are large, and the Sonora–Arizona corridor is documented far better on the US side.",
      ] },
    ],
    figure: "GBIF records of the Arctic tern in H3 cells in June and December, next to the monthly median latitude of records for the Arctic tern, Swainson's hawk and the barn swallow.",
  },
  es: {
    title: "¿Por dónde y cuándo viajan las aves migratorias, cuáles disminuyen y por qué, y qué tan protegidos están los lugares donde se detienen? Veinticinco especies en 37 millones de registros de GBIF, 2000–2025",
    abstract: "Mapeamos mes a mes 37,088,607 registros de GBIF con licencia abierta (CC0 o CC BY 4.0, 2000–2025) de 25 especies de aves migratorias en una malla H3 de resolución 3, usando solo agregados, y los dividimos entre 1,909,353,478 registros de todas las aves para corregir el esfuerzo de observación. La latitud mediana de los registros se movió más de 2,000 km en el año en 22 especies y 13,978 km en el charrán ártico; corregir por esfuerzo cambió el mes pico de 19 especies. En Sonora y Arizona se registraron 16 especies, con 53.8 veces más registros de aves en Arizona que en Sonora. Los declives, las amenazas y la protección vienen de la literatura: el 62–65% de las migratorias neárticas–neotropicales disminuyó en Norteamérica en 1980–2005, la agricultura afecta a cerca del 79% de las migratorias amenazadas y casi amenazadas, y solo el 9% de las aves migratorias está protegido adecuadamente en todo su ciclo anual.",
    keywords: ["migración de aves", "rutas de vuelo", "GBIF", "H3", "esfuerzo de observación", "Lista Roja de la UICN", "charrán ártico", "Sonora", "Arizona"],
    sections: [
      { h: "Introducción", p: [
        "Norteamérica ha perdido cerca de 3,000 millones de aves desde 1970, el 29% de su abundancia de 1970 (Rosenberg et al. 2019). Las especies migratorias dependen de cadenas de sitios, y solo el 9% de 1,451 aves migratorias está cubierto adecuadamente por áreas protegidas en cada etapa de su ciclo anual, frente al 45% de las no migratorias (Runge et al. 2015).",
        "Este estudio pregunta dónde y cuándo se registran 25 especies migratorias, cuáles están amenazadas, por qué disminuyen las migratorias y qué pasa por Sonora y Arizona, y lo vincula con la contaminación lumínica medida en el Día 010.",
      ] },
      { h: "Datos y métodos", p: [
        "Se leyeron sin descargar filas los registros de GBIF con coordenadas, sin problemas geoespaciales, occurrenceStatus PRESENT, años 2000–2025 y licencia CC0 1.0 o CC BY 4.0: conteos mensuales de las facetas de búsqueda y posiciones de los grupos de los mosaicos ad hoc de GBIF, que DuckDB asignó a celdas H3 de resolución 3. Se restaron 181,246 registros de 19 conjuntos de datos cuyos metadatos indican licencia CC BY-NC. Para cada especie y mes, los conteos H3 igualan los conteos de GBIF.",
        "Todos los registros de aves con los mismos filtros son la línea base del esfuerzo. El desplazamiento estacional es el rango de la latitud mediana mensual de los registros (meses con al menos 50) por 111.2 km. Las categorías de la UICN vienen de la lista de la UICN en GBIF; las tendencias de población requieren un token de la API de la UICN y faltan. Los declives y amenazas se toman de Kirby et al. (2008), cuya figura 2 se digitalizó.",
      ] },
      { h: "Resultados", p: [
        "De las 25 especies, 4 están amenazadas (vencejo de chimenea, tórtola europea, zarapito siberiano y correlimos cuchareta) y 5 casi amenazadas. 22 especies mueven su latitud mediana más de 2,000 km en un año y 9 tienen medianas mensuales que cruzan el ecuador; el charrán ártico se mueve 13,978 km.",
        "Los registros brutos alcanzan su pico en mayo, el mes con más registros de aves de cualquier tipo; divididos entre todos los registros de aves, los picos se reparten en 10 meses y cambian en 19 especies.",
        "Dieciséis especies tienen registros en Sonora o Arizona (693,635 registros). Por cada 10,000 registros de aves destaca la tángara capucha roja; 4 especies tienen su pico en marzo–mayo y 10 en agosto–octubre, mientras que la grulla gris es visitante de invierno.",
      ] },
      { h: "Discusión", p: [
        "GBIF muestra dónde la gente ve aves. El desplazamiento del charrán ártico en GBIF es una fracción de los cerca de 90,000 km medidos con geolocalizadores en charranes de los Países Bajos (Fijn et al. 2013), porque los registros se concentran en costas del norte y no en mar abierto. Kirby et al. (2008) sitúan la agricultura detrás de cerca del 79% y el uso de recursos biológicos detrás de cerca del 74% de las migratorias amenazadas y casi amenazadas.",
        "Si la contaminación lumínica cambia la migración por Sonora y Arizona es una hipótesis: Horton et al. (2019) mapearon dónde las aves que migran de noche encuentran luz artificial en el territorio continental de EE. UU., pero los registros de GBIF no pueden probar un efecto.",
      ] },
      { h: "Limitaciones", p: [
        "Las especies son una muestra didáctica. Las posiciones son centroides de grupos asignados a celdas de unos 12,400 km². Sonora tiene muy pocos registros, así que sus tasas son ruidosas. Los polígonos de rutas de vuelo son unidades administrativas de EE. UU.; las rutas globales de BirdLife y los rastreos de Movebank no estaban disponibles. Las cifras de la literatura vienen de monitoreos y periodos distintos.",
      ] },
      { h: "Conclusión", p: [
        "Los registros de aves siguen tanto a los observadores como a las aves, y corregir por esfuerzo cambia cuándo parecen tener su pico las migratorias. Los declives, las amenazas y los huecos de protección que describe la literatura son grandes, y el corredor Sonora–Arizona está mucho mejor documentado del lado de EE. UU.",
      ] },
    ],
    figure: "Registros de GBIF del charrán ártico en celdas H3 en junio y diciembre, junto a la latitud mediana mensual de los registros del charrán ártico, la aguililla de Swainson y la golondrina tijereta.",
  },
  pt: {
    title: "Por onde e quando viajam as aves migratórias, quais estão em declínio e por quê, e quão protegidos são os lugares onde param? Vinte e cinco espécies em 37 milhões de registros do GBIF, 2000–2025",
    abstract: "Mapeamos mês a mês 37.088.607 registros do GBIF com licença aberta (CC0 ou CC BY 4.0, 2000–2025) de 25 espécies de aves migratórias numa grade H3 de resolução 3, usando apenas agregados, e os dividimos por 1.909.353.478 registros de todas as aves para corrigir o esforço de observação. A latitude mediana dos registros se deslocou mais de 2.000 km no ano em 22 espécies e 13.978 km no trinta-réis-ártico; corrigir pelo esforço mudou o mês de pico de 19 espécies. Em Sonora e no Arizona foram registradas 16 espécies, com 53,8 vezes mais registros de aves no Arizona que em Sonora. Declínios, ameaças e proteção vêm da literatura: 62–65% das migratórias neárticas–neotropicais diminuíram na América do Norte em 1980–2005, a agricultura afeta cerca de 79% das migratórias ameaçadas e quase ameaçadas, e só 9% das aves migratórias estão adequadamente protegidas em todo o ciclo anual.",
    keywords: ["migração de aves", "rotas migratórias", "GBIF", "H3", "esforço de observação", "Lista Vermelha da IUCN", "trinta-réis-ártico", "Sonora", "Arizona"],
    sections: [
      { h: "Introdução", p: [
        "A América do Norte perdeu cerca de 3 bilhões de aves desde 1970, 29% da abundância de 1970 (Rosenberg et al. 2019). As espécies migratórias dependem de cadeias de locais, e só 9% de 1.451 aves migratórias estão adequadamente cobertas por áreas protegidas em todas as etapas do ciclo anual, contra 45% das não migratórias (Runge et al. 2015).",
        "Este estudo pergunta onde e quando 25 espécies migratórias são registradas, quais estão ameaçadas, por que as migratórias diminuem e o que passa por Sonora e Arizona, ligando isso à poluição luminosa medida no Dia 010.",
      ] },
      { h: "Dados e métodos", p: [
        "Os registros do GBIF com coordenadas, sem problemas geoespaciais, occurrenceStatus PRESENT, anos 2000–2025 e licença CC0 1.0 ou CC BY 4.0 foram lidos sem baixar linhas: contagens mensais das facetas de busca e posições dos agrupamentos dos blocos de mapa ad hoc do GBIF, que o DuckDB atribuiu a células H3 de resolução 3. Foram subtraídos 181.246 registros de 19 conjuntos de dados cuja licença nos metadados é CC BY-NC. Para cada espécie e mês, as contagens H3 igualam as do GBIF.",
        "Todos os registros de aves com os mesmos filtros são a linha de base do esforço. O deslocamento sazonal é a amplitude da latitude mediana mensal dos registros (meses com pelo menos 50) vezes 111,2 km. As categorias da IUCN vêm da lista da IUCN no GBIF; as tendências populacionais exigem um token da API da IUCN e faltam. Declínios e ameaças vêm de Kirby et al. (2008), cuja figura 2 foi digitalizada.",
      ] },
      { h: "Resultados", p: [
        "Das 25 espécies, 4 estão ameaçadas (andorinhão-migrante, rola-brava, maçarico-do-extremo-oriente e maçarico-colhereiro) e 5 quase ameaçadas. 22 espécies deslocam sua latitude mediana mais de 2.000 km num ano e 9 têm medianas mensais que cruzam o equador; o trinta-réis-ártico se desloca 13.978 km.",
        "Os registros brutos têm pico em maio, o mês com mais registros de aves de qualquer tipo; divididos por todos os registros de aves, os picos se espalham por 10 meses e mudam em 19 espécies.",
        "Dezesseis espécies têm registros em Sonora ou no Arizona (693.635 registros). A cada 10.000 registros de aves destaca-se o sanhaço-de-cabeça-vermelha-ocidental; 4 espécies têm pico em março–maio e 10 em agosto–outubro, enquanto o grou-canadense é visitante de inverno.",
      ] },
      { h: "Discussão", p: [
        "O GBIF mostra onde as pessoas veem aves. O deslocamento do trinta-réis-ártico no GBIF é uma fração dos cerca de 90.000 km medidos com geolocalizadores em trinta-réis dos Países Baixos (Fijn et al. 2013), porque os registros se concentram em costas do norte e não em mar aberto. Kirby et al. (2008) apontam a agricultura por trás de cerca de 79% e o uso de recursos biológicos por trás de cerca de 74% das migratórias ameaçadas e quase ameaçadas.",
        "Se a poluição luminosa altera a migração por Sonora e Arizona é uma hipótese: Horton et al. (2019) mapearam onde as aves que migram à noite encontram luz artificial nos Estados Unidos contíguos, mas os registros do GBIF não podem testar um efeito.",
      ] },
      { h: "Limitações", p: [
        "As espécies são uma amostra didática. As posições são centroides de agrupamentos atribuídos a células de cerca de 12.400 km². Sonora tem pouquíssimos registros, então suas taxas são ruidosas. Os polígonos das rotas são unidades administrativas dos EUA; as rotas globais da BirdLife e os rastreamentos do Movebank não estavam disponíveis. Os números da literatura vêm de monitoramentos e períodos diferentes.",
      ] },
      { h: "Conclusão", p: [
        "Os registros de aves seguem tanto os observadores quanto as aves, e corrigir pelo esforço muda quando as migratórias parecem ter seu pico. Os declínios, as ameaças e as lacunas de proteção descritos na literatura são grandes, e o corredor Sonora–Arizona é muito mais bem documentado do lado dos EUA.",
      ] },
    ],
    figure: "Registros do GBIF do trinta-réis-ártico em células H3 em junho e dezembro, ao lado da latitude mediana mensal dos registros do trinta-réis-ártico, do gavião-papa-gafanhoto e da andorinha-de-bando.",
  },
  fr: {
    title: "Où et quand voyagent les oiseaux migrateurs, lesquels déclinent et pourquoi, et à quel point leurs haltes sont-elles protégées ? Vingt-cinq espèces dans 37 millions d'observations GBIF, 2000–2025",
    abstract: "Nous avons cartographié mois par mois 37 088 607 observations GBIF sous licence ouverte (CC0 ou CC BY 4.0, 2000–2025) de 25 espèces d'oiseaux migrateurs sur une grille H3 de résolution 3, à partir d'agrégats uniquement, et les avons divisées par 1 909 353 478 observations de tous les oiseaux pour corriger l'effort d'observation. La latitude médiane des observations s'est déplacée de plus de 2 000 km dans l'année pour 22 espèces et de 13 978 km pour la sterne arctique ; la correction de l'effort a changé le mois de pic de 19 espèces. Au Sonora et en Arizona, 16 espèces ont été observées, avec 53,8 fois plus d'observations d'oiseaux en Arizona qu'au Sonora. Déclins, menaces et protection viennent de la littérature : 62–65 % des migrateurs néarctiques–néotropicaux ont décliné en Amérique du Nord en 1980–2005, l'agriculture touche environ 79 % des migrateurs menacés et quasi menacés, et seuls 9 % des oiseaux migrateurs sont correctement protégés sur tout leur cycle annuel.",
    keywords: ["migration des oiseaux", "voies de migration", "GBIF", "H3", "effort d'observation", "Liste rouge de l'UICN", "sterne arctique", "Sonora", "Arizona"],
    sections: [
      { h: "Introduction", p: [
        "L'Amérique du Nord a perdu près de 3 milliards d'oiseaux depuis 1970, soit 29 % de son abondance de 1970 (Rosenberg et al. 2019). Les espèces migratrices dépendent de chaînes de sites, et seuls 9 % de 1 451 oiseaux migrateurs sont correctement couverts par des aires protégées à chaque étape de leur cycle annuel, contre 45 % des non-migrateurs (Runge et al. 2015).",
        "Cette étude demande où et quand 25 espèces migratrices sont observées, lesquelles sont menacées, pourquoi les migrateurs déclinent et ce qui traverse le Sonora et l'Arizona, en le reliant à la pollution lumineuse mesurée au jour 010.",
      ] },
      { h: "Données et méthodes", p: [
        "Les observations GBIF avec coordonnées, sans problème géospatial, occurrenceStatus PRESENT, années 2000–2025 et licence CC0 1.0 ou CC BY 4.0 ont été lues sans télécharger de lignes : comptes mensuels issus des facettes de recherche et positions issues des regroupements des tuiles ad hoc de GBIF, que DuckDB a attribués à des cellules H3 de résolution 3. 181 246 observations de 19 jeux de données dont les métadonnées indiquent une licence CC BY-NC ont été retirées. Pour chaque espèce et chaque mois, les comptes H3 égalent ceux de GBIF.",
        "Toutes les observations d'oiseaux avec les mêmes filtres servent de référence d'effort. Le déplacement saisonnier est l'étendue de la latitude médiane mensuelle des observations (mois d'au moins 50) multipliée par 111,2 km. Les catégories UICN viennent de la liste UICN dans GBIF ; les tendances de population exigent un jeton de l'API UICN et manquent. Déclins et menaces sont tirés de Kirby et al. (2008), dont la figure 2 a été numérisée.",
      ] },
      { h: "Résultats", p: [
        "Sur les 25 espèces, 4 sont menacées (martinet ramoneur, tourterelle des bois, courlis de Sibérie et bécasseau spatule) et 5 quasi menacées. 22 espèces déplacent leur latitude médiane de plus de 2 000 km dans l'année et 9 ont des médianes mensuelles qui franchissent l'équateur ; la sterne arctique se déplace de 13 978 km.",
        "Les observations brutes culminent en mai, le mois qui compte le plus d'observations d'oiseaux de toutes sortes ; divisés par toutes les observations d'oiseaux, les pics se répartissent sur 10 mois et changent pour 19 espèces.",
        "Seize espèces ont des observations au Sonora ou en Arizona (693 635 observations). Pour 10 000 observations d'oiseaux, le piranga à tête rouge ressort ; 4 espèces culminent en mars–mai et 10 en août–octobre, tandis que la grue du Canada est un hivernant.",
      ] },
      { h: "Discussion", p: [
        "GBIF montre où les gens voient des oiseaux. Le déplacement de la sterne arctique dans GBIF n'est qu'une fraction des quelque 90 000 km mesurés par géolocalisateurs sur des sternes des Pays-Bas (Fijn et al. 2013), car les observations se concentrent sur les côtes du nord plutôt qu'en haute mer. Kirby et al. (2008) placent l'agriculture derrière environ 79 % et l'utilisation des ressources biologiques derrière environ 74 % des migrateurs menacés et quasi menacés.",
        "Que la pollution lumineuse modifie la migration à travers le Sonora et l'Arizona reste une hypothèse : Horton et al. (2019) ont cartographié où les migrateurs nocturnes rencontrent la lumière artificielle dans les États-Unis contigus, mais les observations GBIF ne peuvent pas tester un effet.",
      ] },
      { h: "Limites", p: [
        "Les espèces forment un échantillon pédagogique. Les positions sont des centroïdes de regroupements attribués à des cellules d'environ 12 400 km². Le Sonora compte très peu d'observations, donc ses taux sont bruités. Les polygones de voies sont des unités administratives des États-Unis ; les voies mondiales de BirdLife et les trajets Movebank n'étaient pas disponibles. Les chiffres de la littérature proviennent de suivis et de périodes différents.",
      ] },
      { h: "Conclusion", p: [
        "Les observations d'oiseaux suivent autant les observateurs que les oiseaux, et corriger l'effort change le moment où les migrateurs semblent culminer. Les déclins, les menaces et les lacunes de protection décrits dans la littérature sont importants, et le corridor Sonora–Arizona est bien mieux documenté côté américain.",
      ] },
    ],
    figure: "Observations GBIF de la sterne arctique dans des cellules H3 en juin et en décembre, à côté de la latitude médiane mensuelle des observations de la sterne arctique, de la buse de Swainson et de l'hirondelle rustique.",
  },
  it: {
    title: "Dove e quando viaggiano gli uccelli migratori, quali sono in declino e perché, e quanto sono protetti i luoghi in cui sostano? Venticinque specie in 37 milioni di segnalazioni GBIF, 2000–2025",
    abstract: "Abbiamo mappato mese per mese 37.088.607 segnalazioni GBIF con licenza aperta (CC0 o CC BY 4.0, 2000–2025) di 25 specie di uccelli migratori su una griglia H3 di risoluzione 3, usando solo aggregati, e le abbiamo divise per 1.909.353.478 segnalazioni di tutti gli uccelli per correggere lo sforzo di osservazione. La latitudine mediana delle segnalazioni si è spostata di oltre 2.000 km nell'anno per 22 specie e di 13.978 km per la sterna codalunga; la correzione per lo sforzo ha cambiato il mese di picco di 19 specie. In Sonora e Arizona sono state segnalate 16 specie, con 53,8 volte più segnalazioni di uccelli in Arizona che in Sonora. Declini, minacce e protezione vengono dalla letteratura: il 62–65% dei migratori neartico–neotropicali è diminuito in Nord America nel 1980–2005, l'agricoltura colpisce circa il 79% dei migratori minacciati e quasi minacciati, e solo il 9% degli uccelli migratori è adeguatamente protetto in tutto il ciclo annuale.",
    keywords: ["migrazione degli uccelli", "rotte migratorie", "GBIF", "H3", "sforzo di osservazione", "Lista Rossa IUCN", "sterna codalunga", "Sonora", "Arizona"],
    sections: [
      { h: "Introduzione", p: [
        "Il Nord America ha perso quasi 3 miliardi di uccelli dal 1970, il 29% dell'abbondanza del 1970 (Rosenberg et al. 2019). Le specie migratrici dipendono da catene di siti, e solo il 9% di 1.451 uccelli migratori è adeguatamente coperto da aree protette in ogni fase del ciclo annuale, contro il 45% dei non migratori (Runge et al. 2015).",
        "Questo studio chiede dove e quando vengono segnalate 25 specie migratrici, quali sono minacciate, perché i migratori declinano e che cosa passa per Sonora e Arizona, collegandolo all'inquinamento luminoso misurato nel giorno 010.",
      ] },
      { h: "Dati e metodi", p: [
        "Le segnalazioni GBIF con coordinate, senza problemi geospaziali, occurrenceStatus PRESENT, anni 2000–2025 e licenza CC0 1.0 o CC BY 4.0 sono state lette senza scaricare righe: conteggi mensili dalle faccette di ricerca e posizioni dai raggruppamenti delle tessere ad hoc di GBIF, che DuckDB ha assegnato a celle H3 di risoluzione 3. Sono state sottratte 181.246 segnalazioni di 19 dataset i cui metadati indicano licenza CC BY-NC. Per ogni specie e mese i conteggi H3 coincidono con quelli di GBIF.",
        "Tutte le segnalazioni di uccelli con gli stessi filtri sono la base dello sforzo. Lo spostamento stagionale è l'intervallo della latitudine mediana mensile delle segnalazioni (mesi con almeno 50) per 111,2 km. Le categorie IUCN vengono dalla checklist IUCN in GBIF; le tendenze delle popolazioni richiedono un token dell'API IUCN e mancano. Declini e minacce vengono da Kirby et al. (2008), la cui figura 2 è stata digitalizzata.",
      ] },
      { h: "Risultati", p: [
        "Delle 25 specie, 4 sono minacciate (rondone dei camini, tortora selvatica, chiurlo orientale e gambecchio becco a spatola) e 5 quasi minacciate. 22 specie spostano la latitudine mediana di oltre 2.000 km in un anno e 9 hanno mediane mensili che attraversano l'equatore; la sterna codalunga si sposta di 13.978 km.",
        "Le segnalazioni grezze hanno il picco a maggio, il mese con più segnalazioni di uccelli di qualsiasi tipo; divisi per tutte le segnalazioni di uccelli, i picchi si distribuiscono su 10 mesi e cambiano per 19 specie.",
        "Sedici specie hanno segnalazioni in Sonora o Arizona (693.635 segnalazioni). Ogni 10.000 segnalazioni di uccelli spicca il tanagra occidentale; 4 specie hanno il picco in marzo–maggio e 10 in agosto–ottobre, mentre la gru canadese è un visitatore invernale.",
      ] },
      { h: "Discussione", p: [
        "GBIF mostra dove le persone vedono gli uccelli. Lo spostamento della sterna codalunga in GBIF è una frazione dei circa 90.000 km misurati con geolocalizzatori su sterne dei Paesi Bassi (Fijn et al. 2013), perché le segnalazioni si concentrano sulle coste settentrionali e non in mare aperto. Kirby et al. (2008) collocano l'agricoltura dietro circa il 79% e l'uso delle risorse biologiche dietro circa il 74% dei migratori minacciati e quasi minacciati.",
        "Che l'inquinamento luminoso cambi la migrazione attraverso Sonora e Arizona è un'ipotesi: Horton et al. (2019) hanno mappato dove i migratori notturni incontrano la luce artificiale negli Stati Uniti contigui, ma le segnalazioni GBIF non possono verificare un effetto.",
      ] },
      { h: "Limiti", p: [
        "Le specie sono un campione didattico. Le posizioni sono centroidi di raggruppamenti assegnati a celle di circa 12.400 km². La Sonora ha pochissime segnalazioni, quindi i suoi tassi sono rumorosi. I poligoni delle rotte sono unità amministrative degli USA; le rotte globali di BirdLife e le tracce di Movebank non erano disponibili. Le cifre della letteratura vengono da monitoraggi e periodi diversi.",
      ] },
      { h: "Conclusione", p: [
        "Le segnalazioni di uccelli seguono gli osservatori quanto gli uccelli, e correggere per lo sforzo cambia quando i migratori sembrano raggiungere il picco. I declini, le minacce e le lacune di protezione descritti dalla letteratura sono ampi, e il corridoio Sonora–Arizona è documentato molto meglio sul lato statunitense.",
      ] },
    ],
    figure: "Segnalazioni GBIF della sterna codalunga in celle H3 a giugno e dicembre, accanto alla latitudine mediana mensile delle segnalazioni della sterna codalunga, della poiana di Swainson e della rondine.",
  },
  ja: {
    title: "渡り鳥はどこをいつ旅し、どの種がなぜ減り、立ち寄る場所はどれほど守られているのか？ GBIFの3,700万件の記録に見る25種、2000〜2025年",
    abstract: "オープンライセンス（CC0またはCC BY 4.0、2000〜2025年）のGBIF記録37,088,607件を、集計値だけを使って渡り鳥25種について月ごとに解像度3のH3グリッドに地図化し、観察努力を補正するためにすべての鳥の記録1,909,353,478件で割りました。記録の緯度の中央値は22種で1年に2,000 km以上、キョクアジサシで13,978 km動きました。努力の補正で19種のピーク月が変わりました。ソノラ州とアリゾナ州では16種が記録され、鳥の記録はアリゾナがソノラの53.8倍でした。減少、脅威、保護は文献によります。北米では1980〜2005年に新北区–新熱帯区の渡り鳥の62〜65%が減少し、農業は絶滅危惧・準絶滅危惧の渡り鳥の約79%に影響し、年周期全体で十分に保護されている渡り鳥は9%にすぎません。",
    keywords: ["鳥の渡り", "フライウェイ", "GBIF", "H3", "観察努力", "IUCNレッドリスト", "キョクアジサシ", "ソノラ", "アリゾナ"],
    sections: [
      { h: "はじめに", p: [
        "北米は1970年以降に30億羽近い鳥を失い、1970年の個体数の29%にあたります（Rosenberg et al. 2019）。渡り鳥は一連の場所に依存しており、渡り鳥1,451種のうち年周期のすべての段階で保護区に十分カバーされているのは9%だけで、非渡り鳥では45%です（Runge et al. 2015）。",
        "本研究は、渡り鳥25種がどこでいつ記録されるか、どの種が絶滅の危機にあるか、渡り鳥がなぜ減るのか、ソノラ州とアリゾナ州を何が通るのかを問い、Day 010で測った光害と結びつけます。",
      ] },
      { h: "データと方法", p: [
        "座標があり、地理空間上の問題がなく、occurrenceStatusがPRESENT、2000〜2025年、ライセンスがCC0 1.0またはCC BY 4.0のGBIF記録を、行をダウンロードせずに読み取りました。月別件数は検索のファセットから、位置はGBIFのアドホック地図タイルのビンから得て、DuckDBで解像度3のH3セルに割り当てました。メタデータのライセンスがCC BY-NCである19件のデータセットの181,246件は差し引きました。各種・各月で、H3の件数はGBIFの件数と一致します。",
        "同じ条件のすべての鳥の記録を観察努力の基準としました。季節移動は記録の月別緯度中央値の範囲（50件以上の月）に111.2 kmを掛けた値です。IUCNカテゴリーはGBIF上のIUCNチェックリストによります。個体数の傾向にはIUCN APIのトークンが必要なため欠けています。減少と脅威はKirby et al.（2008）によるもので、その図2をデジタル化しました。",
      ] },
      { h: "結果", p: [
        "25種のうち4種が絶滅危惧（エントツアマツバメ、コキジバト、ホウロクシギ、ヘラシギ）、5種が準絶滅危惧です。22種は1年に緯度の中央値が2,000 km以上動き、9種は月別の中央値が赤道を越えます。キョクアジサシは13,978 km動きます。",
        "生の記録は、あらゆる鳥の記録が最も多い5月にピークを迎えます。すべての鳥の記録で割ると、ピークは10の月に分かれ、19種で変わります。",
        "16種がソノラ州またはアリゾナ州で記録されています（693,635件）。鳥の記録1万件あたりではニシフウキンチョウが目立ち、4種が3〜5月、10種が8〜10月にピークを迎え、カナダヅルは冬鳥です。",
      ] },
      { h: "考察", p: [
        "GBIFは人が鳥を見る場所を示します。GBIFでのキョクアジサシの移動は、オランダのアジサシにジオロケーターで測られた約90,000 km（Fijn et al. 2013）の一部にすぎません。記録が外洋ではなく北の海岸に集まるためです。Kirby et al.（2008）は、絶滅危惧・準絶滅危惧の渡り鳥の約79%に農業、約74%に生物資源の利用が関わるとしています。",
        "光害がソノラ州とアリゾナ州を通る渡りを変えるかどうかは仮説です。Horton et al.（2019）は米国本土で夜に渡る鳥が人工光に出会う場所を地図化しましたが、GBIFの記録では影響を検証できません。",
      ] },
      { h: "限界", p: [
        "種は学習用のサンプルです。位置はビンの重心で、約12,400 km²のセルに割り当てています。ソノラは記録が非常に少なく、率はばらつきます。フライウェイのポリゴンは米国の行政単位で、BirdLifeの世界のフライウェイとMovebankの追跡データは利用できませんでした。文献の数値は異なる調査と期間によるものです。",
      ] },
      { h: "結論", p: [
        "鳥の記録は鳥と同じくらい観察者を追っており、観察努力を補正すると渡り鳥のピークの時期が変わります。文献が示す減少、脅威、保護の空白は大きく、ソノラ・アリゾナの回廊は米国側の方がはるかによく記録されています。",
      ] },
    ],
    figure: "6月と12月のキョクアジサシのGBIF記録（H3セル）と、キョクアジサシ、アレチノスリ、ツバメの記録の月別緯度中央値。",
  },
  zh: {
    title: "候鸟在何时、经由何处迁徙？哪些物种在减少、原因何在？它们停歇的地方受到多大程度的保护？GBIF 3,700万条记录中的25个物种，2000–2025年",
    abstract: "我们仅使用汇总数据，将25种候鸟的37,088,607条开放许可GBIF记录（CC0或CC BY 4.0，2000–2025年）逐月绘制在分辨率3的H3网格上，并除以全部鸟类的1,909,353,478条记录以校正观察努力。22个物种记录的纬度中位数一年内移动超过2,000公里，北极燕鸥移动13,978公里；按观察努力校正后，19个物种的高峰月份发生变化。索诺拉和亚利桑那共记录到16个物种，亚利桑那的鸟类记录是索诺拉的53.8倍。数量下降、威胁和保护来自文献：1980–2005年北美62–65%的新北界–新热带界候鸟数量下降，农业影响约79%的受威胁和近危候鸟，只有9%的候鸟在整个年周期中得到充分保护。",
    keywords: ["鸟类迁徙", "迁飞区", "GBIF", "H3", "观察努力", "IUCN红色名录", "北极燕鸥", "索诺拉", "亚利桑那"],
    sections: [
      { h: "引言", p: [
        "自1970年以来，北美失去了近30亿只鸟，占1970年数量的29%（Rosenberg et al. 2019）。候鸟依赖一系列地点，而在1,451种候鸟中，只有9%在年周期的每个阶段都得到保护区的充分覆盖，非候鸟为45%（Runge et al. 2015）。",
        "本研究探讨25种候鸟在何时何地被记录、哪些物种受到威胁、候鸟为何减少，以及哪些鸟经过索诺拉和亚利桑那，并将其与第010天测量的光污染联系起来。",
      ] },
      { h: "数据与方法", p: [
        "我们在不下载原始行的情况下读取了有坐标、无地理空间问题、occurrenceStatus为PRESENT、年份为2000–2025年、许可为CC0 1.0或CC BY 4.0的GBIF记录：月度计数来自检索分面，位置来自GBIF临时地图瓦片的分箱，再由DuckDB分配到分辨率3的H3单元。扣除了元数据许可为CC BY-NC的19个数据集中的181,246条记录。每个物种和月份的H3计数都与GBIF的计数一致。",
        "以相同筛选条件下的全部鸟类记录作为观察努力的基准。季节位移是记录月度纬度中位数的范围（记录不少于50条的月份）乘以111.2公里。IUCN等级来自GBIF上的IUCN名录；种群趋势需要IUCN API令牌，因此缺失。数量下降和威胁取自Kirby et al.（2008），其图2经过数字化。",
      ] },
      { h: "结果", p: [
        "25个物种中，4个受威胁（烟囱雨燕、欧斑鸠、大杓鹬和勺嘴鹬），5个近危。22个物种的纬度中位数一年内移动超过2,000公里，9个物种的月度中位数跨越赤道；北极燕鸥移动13,978公里。",
        "原始记录在5月达到高峰，这是各类鸟类记录最多的月份；除以全部鸟类记录后，高峰分散到10个月份，19个物种的高峰月份发生变化。",
        "16个物种在索诺拉或亚利桑那有记录（693,635条）。按每1万条鸟类记录计，西唐纳雀最为突出；4个物种在3–5月达到高峰，10个在8–10月达到高峰，而沙丘鹤是冬候鸟。",
      ] },
      { h: "讨论", p: [
        "GBIF显示的是人们在哪里看到鸟。北极燕鸥在GBIF中的位移只是荷兰燕鸥用地理定位器测得的约90,000公里（Fijn et al. 2013）的一小部分，因为记录集中在北方海岸而不是远洋。Kirby et al.（2008）认为，约79%的受威胁和近危候鸟受农业影响，约74%受生物资源利用影响。",
        "光污染是否会改变经过索诺拉和亚利桑那的迁徙仍是假设：Horton et al.（2019）绘制了美国本土夜间迁徙鸟类遇到人工光的地点，但GBIF记录无法检验其影响。",
      ] },
      { h: "局限", p: [
        "这些物种是教学样本。位置是分箱的质心，分配到约12,400平方公里的单元。索诺拉的记录很少，因此其比率波动较大。迁飞区多边形是美国的行政单元；BirdLife的全球迁飞区和Movebank的追踪数据无法获得。文献数字来自不同的调查和时期。",
      ] },
      { h: "结论", p: [
        "鸟类记录追随观鸟者的程度不亚于追随鸟类，按观察努力校正会改变候鸟看似达到高峰的时间。文献描述的数量下降、威胁和保护缺口都很大，而索诺拉—亚利桑那走廊在美国一侧的记录要完整得多。",
      ] },
    ],
    figure: "6月和12月北极燕鸥在H3单元中的GBIF记录，以及北极燕鸥、斯氏鵟和家燕记录的月度纬度中位数。",
  },
};
