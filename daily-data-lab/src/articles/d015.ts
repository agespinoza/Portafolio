import type { ArticleSet } from "./types";

// Day 015 article. Every number is recomputed from data/day-015-water-footprint/day-015.json (scripts/day-015, Mekonnen &
// Hoekstra 1996–2005 via 4TU.ResearchData; World Bank WDI): 46 products, 174 countries, world 1,385.2 m3/person/yr
// (3,795 L/day), Mexico 1,978.0 (42.5% external), USA 2,842.5 (20.2%), median 1,571 m3, Spearman ρ = 0.15 with water
// stress over 164 countries, cotton lint blue share 32% (world), 71% (Sonora), 78% (Arizona). Literature claims come
// from the abstracts of the four DOI-checked references in Research.tsx.
export const D015: ArticleSet = {
  en: {
    title: "How much water is hidden in what we eat and wear, and how much does each country consume?",
    abstract: "Using Mekonnen and Hoekstra's open water footprint accounts for 1996–2005, this study compares 46 everyday products and the consumption of 174 countries. A kilo of roasted coffee carries about 18,925 litres of water, cotton fabric 9,982, beef 15,414 and tomatoes 214. The world average consumer used 1,385 m³ a year, about 3,795 litres a day; Mexico 1,978 m³, 42.5% of it from other countries, and the United States 2,842.5 m³. Across 164 countries the rank correlation between footprint per person and the World Bank's water stress is weak (ρ = 0.15). Irrigation shapes the desert: blue water is 71% of cotton lint's footprint in Sonora and 78% in Arizona, against 32% worldwide.",
    keywords: ["water footprint", "virtual water", "green water", "blue water", "consumption", "Mexico", "Sonora–Arizona"],
    sections: [
      { h: "Introduction", p: [
        "Most of the water a person uses never comes out of a tap. Hoekstra and Mekonnen (2012) estimate humanity's water footprint at 9,087 Gm³ a year (1996–2005), 74% green rainwater, 11% blue surface and groundwater and 15% grey water needed to dilute pollution, with agriculture contributing 92%.",
        "This study asks three questions with their open data: how much water stands behind a kilo of everyday products, how much each country consumes per person and how much of it comes from abroad, and whether people in water-stressed countries have smaller footprints.",
      ] },
      { h: "Data and methods", p: [
        "Product footprints come from Report 47 Appendix II (crops and derived products, Mekonnen and Hoekstra 2011) and Report 48 Appendix V (animal products by production system, Mekonnen and Hoekstra 2012), downloaded from 4TU.ResearchData. Forty-six everyday products were chosen by hand; values are global averages in m³ per ton, equal to litres per kilo, with the national columns for Mexico and the United States and the sub-national columns for Sonora and Arizona.",
        "National footprints per person are the consumption accounts of Report 50 Appendix VIII, which include the virtual water of imports. They were joined in DuckDB to World Bank regions and to the most recent 2015–2024 values of water stress (SDG 6.4.2), with names matched by hand for 27 countries. Association is measured with Spearman's rank correlation.",
      ] },
      { h: "Results", p: [
        "Among the 46 products, cocoa beans (19,928 L/kg), roasted coffee (18,925), chocolate (17,196), bovine leather (17,093) and shelled almonds (16,095) carry the most water; tomatoes (214), lettuce (237) and onions (272) the least. Processing concentrates water: roasted coffee carries more than green coffee (15,897) and cotton fabric (9,982) more than twice seed cotton (4,029). Beef needs 2.6 times the water of lentils per kilo; grazing beef needs 21,829 L/kg, 97% of it green, and industrial beef 10,244.",
        "The world average consumer used 1,385.2 m³ a year: 1,267.5 for agricultural products, 65.0 for industrial products and 52.6 for household water. The median of 174 countries is 1,571 m³, from 552 in the Democratic Republic of Congo to 3,775 in Mongolia. Mexico consumed 1,978.0 m³ per person, 42.5% of it virtual water from abroad; the United States 2,842.5 m³, 20.2% external. Across 164 countries with both values, Spearman's ρ between footprint per person and water stress is 0.15.",
        "Blue water is 32% of cotton lint's footprint worldwide, 28% in the United States as a whole, 71% in Sonora and 78% in Arizona.",
      ] },
      { h: "Discussion", p: [
        "Diets dominate the footprint, as Hoekstra and Mekonnen (2012) report for cereals (27%), meat (22%) and milk products (7%). Mekonnen and Hoekstra (2012) attribute the large footprint of animal products to feed: nearly one-third of agriculture's water footprint relates to animal products. The weak link with water stress fits the consumption perspective: footprints include water used abroad, so scarcity at home does not cap consumption.",
        "In the Sonora–Arizona desert, crops rely on rivers and aquifers instead of rain, which is why their blue share is high even when the total per kilo is lower than the world average. Chapagain et al. (2006) showed the same cross-border logic for cotton: 84% of the EU25's cotton water footprint lies outside Europe.",
      ] },
      { h: "Limitations", p: [
        "All footprints are model estimates for 1996–2005; diets, trade and yields have changed since. The 46 products are a hand-picked sample, not all consumption. Derived products inherit the crop's water through product and value fractions, which are assumptions of the accounting method. World Bank water stress is about 20 years newer than the footprints, so the comparison is descriptive only.",
      ] },
      { h: "Conclusion", p: [
        "About 3,795 litres a day per person are embedded in what people eat, drink and use, and most of it is rain on distant fields. Choices of product matter more than taps, and in the Sonoran Desert the same crop draws mostly on rivers and aquifers.",
      ] },
    ],
    figure: "Figure 1. Water footprint per kilo of everyday products (green, blue and grey water, global averages, 1996–2005) and water footprint of consumption per person for the world, Mexico and the United States.",
  },
  es: {
    title: "¿Cuánta agua hay escondida en lo que comemos y vestimos, y cuánta consume cada país?",
    abstract: "Con las cuentas abiertas de huella hídrica de Mekonnen y Hoekstra para 1996–2005, este estudio compara 46 productos cotidianos y el consumo de 174 países. Un kilo de café tostado carga unos 18,925 litros de agua, la tela de algodón 9,982, la carne de res 15,414 y el jitomate 214. El consumidor promedio del mundo usó 1,385 m³ al año, unos 3,795 litros al día; México 1,978 m³, el 42.5% de otros países, y Estados Unidos 2,842.5 m³. En 164 países la correlación de rangos entre la huella por persona y el estrés hídrico del Banco Mundial es débil (ρ = 0.15). El riego define el desierto: el agua azul es el 71% de la huella de la fibra de algodón en Sonora y el 78% en Arizona, frente al 32% en el mundo.",
    keywords: ["huella hídrica", "agua virtual", "agua verde", "agua azul", "consumo", "México", "Sonora–Arizona"],
    sections: [
      { h: "Introducción", p: [
        "Casi toda el agua que usa una persona nunca sale de una llave. Hoekstra y Mekonnen (2012) estiman la huella hídrica de la humanidad en 9,087 Gm³ al año (1996–2005): 74% agua verde de lluvia, 11% agua azul superficial y subterránea y 15% agua gris para diluir la contaminación; la agricultura aporta el 92%.",
        "Este estudio plantea tres preguntas con sus datos abiertos: cuánta agua hay detrás de un kilo de productos cotidianos, cuánta consume cada país por persona y cuánta viene del extranjero, y si las personas en países con estrés hídrico tienen huellas más pequeñas.",
      ] },
      { h: "Datos y métodos", p: [
        "Las huellas de los productos vienen del Report 47 Apéndice II (cultivos y derivados, Mekonnen y Hoekstra 2011) y del Report 48 Apéndice V (productos animales por sistema de producción, Mekonnen y Hoekstra 2012), descargados de 4TU.ResearchData. Se eligieron a mano 46 productos cotidianos; los valores son promedios mundiales en m³ por tonelada, igual a litros por kilo, con las columnas nacionales de México y Estados Unidos y las subnacionales de Sonora y Arizona.",
        "Las huellas nacionales por persona son las cuentas de consumo del Report 50 Apéndice VIII, que incluyen el agua virtual de las importaciones. Se unieron en DuckDB con las regiones del Banco Mundial y con los valores más recientes de 2015–2024 del estrés hídrico (ODS 6.4.2), con nombres emparejados a mano para 27 países. La asociación se mide con la correlación de rangos de Spearman.",
      ] },
      { h: "Resultados", p: [
        "Entre los 46 productos, el cacao en grano (19,928 L/kg), el café tostado (18,925), el chocolate (17,196), el cuero de res (17,093) y la almendra sin cáscara (16,095) cargan más agua; el jitomate (214), la lechuga (237) y la cebolla (272), la menor. Procesar concentra el agua: el café tostado carga más que el verde (15,897) y la tela de algodón (9,982) más del doble que el algodón en hueso (4,029). La res necesita 2.6 veces el agua de las lentejas por kilo; la res de pastoreo necesita 21,829 L/kg, 97% verde, y la industrial 10,244.",
        "El consumidor promedio del mundo usó 1,385.2 m³ al año: 1,267.5 en productos agrícolas, 65.0 en productos industriales y 52.6 en agua doméstica. La mediana de 174 países es 1,571 m³, de 552 en la República Democrática del Congo a 3,775 en Mongolia. México consumió 1,978.0 m³ por persona, el 42.5% agua virtual del extranjero; Estados Unidos 2,842.5 m³, 20.2% externa. En 164 países con ambos valores, la ρ de Spearman entre la huella por persona y el estrés hídrico es 0.15.",
        "El agua azul es el 32% de la huella de la fibra de algodón en el mundo, el 28% en Estados Unidos en conjunto, el 71% en Sonora y el 78% en Arizona.",
      ] },
      { h: "Discusión", p: [
        "La dieta domina la huella, como reportan Hoekstra y Mekonnen (2012) para cereales (27%), carne (22%) y lácteos (7%). Mekonnen y Hoekstra (2012) atribuyen la gran huella de los productos animales al alimento: casi un tercio de la huella hídrica de la agricultura se relaciona con productos animales. El vínculo débil con el estrés hídrico es coherente con la perspectiva del consumo: la huella incluye agua usada en el extranjero, así que la escasez en casa no limita el consumo.",
        "En el desierto de Sonora y Arizona los cultivos dependen de ríos y acuíferos en lugar de la lluvia; por eso su proporción azul es alta aunque el total por kilo sea menor que el promedio mundial. Chapagain et al. (2006) mostraron la misma lógica transfronteriza para el algodón: el 84% de la huella hídrica del algodón de la UE-25 está fuera de Europa.",
      ] },
      { h: "Limitaciones", p: [
        "Todas las huellas son estimaciones de modelo para 1996–2005; dietas, comercio y rendimientos han cambiado desde entonces. Los 46 productos son una muestra elegida a mano, no todo el consumo. Los productos derivados heredan el agua del cultivo mediante fracciones de producto y de valor, que son supuestos del método contable. El estrés hídrico del Banco Mundial es unos 20 años más reciente que las huellas, así que la comparación es solo descriptiva.",
      ] },
      { h: "Conclusión", p: [
        "Unos 3,795 litros al día por persona van incorporados en lo que se come, se bebe y se usa, y casi todos son lluvia en campos lejanos. Elegir productos pesa más que cerrar la llave, y en el desierto de Sonora el mismo cultivo depende sobre todo de ríos y acuíferos.",
      ] },
    ],
    figure: "Figura 1. Huella hídrica por kilo de productos cotidianos (agua verde, azul y gris, promedios mundiales, 1996–2005) y huella hídrica del consumo por persona en el mundo, México y Estados Unidos.",
  },
  pt: {
    title: "Quanta água está escondida no que comemos e vestimos, e quanto cada país consome?",
    abstract: "Com as contas abertas de pegada hídrica de Mekonnen e Hoekstra para 1996–2005, este estudo compara 46 produtos do dia a dia e o consumo de 174 países. Um quilo de café torrado carrega cerca de 18.925 litros de água, o tecido de algodão 9.982, a carne bovina 15.414 e o tomate 214. O consumidor médio do mundo usou 1.385 m³ por ano, cerca de 3.795 litros por dia; o México 1.978 m³, 42,5% vindos de outros países, e os Estados Unidos 2.842,5 m³. Em 164 países, a correlação de postos entre a pegada por pessoa e o estresse hídrico do Banco Mundial é fraca (ρ = 0,15). A irrigação molda o deserto: a água azul é 71% da pegada da pluma de algodão em Sonora e 78% no Arizona, contra 32% no mundo.",
    keywords: ["pegada hídrica", "água virtual", "água verde", "água azul", "consumo", "México", "Sonora–Arizona"],
    sections: [
      { h: "Introdução", p: [
        "Quase toda a água que uma pessoa usa nunca sai de uma torneira. Hoekstra e Mekonnen (2012) estimam a pegada hídrica da humanidade em 9.087 Gm³ por ano (1996–2005): 74% água verde da chuva, 11% água azul superficial e subterrânea e 15% água cinza para diluir a poluição; a agricultura responde por 92%.",
        "Este estudo faz três perguntas com seus dados abertos: quanta água há por trás de um quilo de produtos do dia a dia, quanto cada país consome por pessoa e quanto disso vem do exterior, e se quem vive em países com estresse hídrico tem pegada menor.",
      ] },
      { h: "Dados e métodos", p: [
        "As pegadas dos produtos vêm do Report 47 apêndice II (culturas e derivados, Mekonnen e Hoekstra 2011) e do Report 48 apêndice V (produtos animais por sistema de produção, Mekonnen e Hoekstra 2012), baixados do 4TU.ResearchData. Quarenta e seis produtos foram escolhidos à mão; os valores são médias mundiais em m³ por tonelada, igual a litros por quilo, com as colunas nacionais do México e dos Estados Unidos e as subnacionais de Sonora e do Arizona.",
        "As pegadas nacionais por pessoa são as contas de consumo do Report 50 apêndice VIII, que incluem a água virtual das importações. Foram unidas no DuckDB às regiões do Banco Mundial e aos valores mais recentes de 2015–2024 do estresse hídrico (ODS 6.4.2), com nomes casados à mão para 27 países. A associação é medida pela correlação de postos de Spearman.",
      ] },
      { h: "Resultados", p: [
        "Entre os 46 produtos, o cacau em amêndoa (19.928 L/kg), o café torrado (18.925), o chocolate (17.196), o couro bovino (17.093) e a amêndoa sem casca (16.095) carregam mais água; o tomate (214), a alface (237) e a cebola (272), menos. O processamento concentra a água: o café torrado carrega mais que o verde (15.897) e o tecido de algodão (9.982) mais que o dobro do algodão em caroço (4.029). A carne bovina precisa de 2,6 vezes a água da lentilha por quilo; a bovina a pasto precisa de 21.829 L/kg, 97% verde, e a industrial de 10.244.",
        "O consumidor médio do mundo usou 1.385,2 m³ por ano: 1.267,5 em produtos agrícolas, 65,0 em produtos industriais e 52,6 em água doméstica. A mediana de 174 países é 1.571 m³, de 552 na República Democrática do Congo a 3.775 na Mongólia. O México consumiu 1.978,0 m³ por pessoa, 42,5% água virtual do exterior; os Estados Unidos 2.842,5 m³, 20,2% externa. Em 164 países com os dois valores, o ρ de Spearman entre pegada por pessoa e estresse hídrico é 0,15.",
        "A água azul é 32% da pegada da pluma de algodão no mundo, 28% nos Estados Unidos como um todo, 71% em Sonora e 78% no Arizona.",
      ] },
      { h: "Discussão", p: [
        "A dieta domina a pegada, como relatam Hoekstra e Mekonnen (2012) para cereais (27%), carne (22%) e laticínios (7%). Mekonnen e Hoekstra (2012) atribuem a grande pegada dos produtos animais à ração: quase um terço da pegada hídrica da agricultura está ligado a produtos animais. A ligação fraca com o estresse hídrico condiz com a perspectiva do consumo: a pegada inclui água usada no exterior, então a escassez em casa não limita o consumo.",
        "No deserto de Sonora e do Arizona as culturas dependem de rios e aquíferos em vez da chuva, por isso a proporção azul é alta mesmo quando o total por quilo é menor que a média mundial. Chapagain et al. (2006) mostraram a mesma lógica transfronteiriça para o algodão: 84% da pegada hídrica do algodão da UE-25 está fora da Europa.",
      ] },
      { h: "Limitações", p: [
        "Todas as pegadas são estimativas de modelo para 1996–2005; dietas, comércio e produtividade mudaram desde então. Os 46 produtos são uma amostra escolhida à mão, não todo o consumo. Produtos derivados herdam a água da cultura por frações de produto e de valor, que são suposições do método contábil. O estresse hídrico do Banco Mundial é cerca de 20 anos mais recente que as pegadas, então a comparação é apenas descritiva.",
      ] },
      { h: "Conclusão", p: [
        "Cerca de 3.795 litros por dia por pessoa vêm embutidos no que se come, bebe e usa, e quase todos são chuva em campos distantes. Escolher produtos pesa mais que fechar a torneira, e no deserto de Sonora a mesma cultura depende sobretudo de rios e aquíferos.",
      ] },
    ],
    figure: "Figura 1. Pegada hídrica por quilo de produtos do dia a dia (água verde, azul e cinza, médias mundiais, 1996–2005) e pegada hídrica do consumo por pessoa no mundo, no México e nos Estados Unidos.",
  },
  fr: {
    title: "Combien d'eau se cache dans ce que nous mangeons et portons, et combien chaque pays consomme-t-il ?",
    abstract: "À partir des comptes ouverts d'empreinte eau de Mekonnen et Hoekstra pour 1996–2005, cette étude compare 46 produits du quotidien et la consommation de 174 pays. Un kilo de café torréfié porte environ 18 925 litres d'eau, le tissu de coton 9 982, le bœuf 15 414 et la tomate 214. Le consommateur moyen mondial utilisait 1 385 m³ par an, environ 3 795 litres par jour ; le Mexique 1 978 m³, dont 42,5 % venus d'autres pays, et les États-Unis 2 842,5 m³. Sur 164 pays, la corrélation de rangs entre l'empreinte par personne et le stress hydrique de la Banque mondiale est faible (ρ = 0,15). L'irrigation façonne le désert : l'eau bleue représente 71 % de l'empreinte de la fibre de coton au Sonora et 78 % en Arizona, contre 32 % dans le monde.",
    keywords: ["empreinte eau", "eau virtuelle", "eau verte", "eau bleue", "consommation", "Mexique", "Sonora–Arizona"],
    sections: [
      { h: "Introduction", p: [
        "L'essentiel de l'eau qu'utilise une personne ne sort jamais d'un robinet. Hoekstra et Mekonnen (2012) estiment l'empreinte eau de l'humanité à 9 087 Gm³ par an (1996–2005) : 74 % d'eau verte de pluie, 11 % d'eau bleue de surface et souterraine et 15 % d'eau grise pour diluer la pollution ; l'agriculture en représente 92 %.",
        "Cette étude pose trois questions avec leurs données ouvertes : combien d'eau se trouve derrière un kilo de produits du quotidien, combien chaque pays consomme par personne et quelle part vient de l'étranger, et si les habitants des pays en stress hydrique ont une empreinte plus faible.",
      ] },
      { h: "Données et méthodes", p: [
        "Les empreintes des produits viennent du Report 47 annexe II (cultures et dérivés, Mekonnen et Hoekstra 2011) et du Report 48 annexe V (produits animaux par système de production, Mekonnen et Hoekstra 2012), téléchargés sur 4TU.ResearchData. Quarante-six produits du quotidien ont été choisis à la main ; les valeurs sont des moyennes mondiales en m³ par tonne, soit des litres par kilo, avec les colonnes nationales du Mexique et des États-Unis et les colonnes infranationales du Sonora et de l'Arizona.",
        "Les empreintes nationales par personne sont les comptes de consommation du Report 50 annexe VIII, qui incluent l'eau virtuelle des importations. Elles ont été jointes dans DuckDB aux régions de la Banque mondiale et aux valeurs les plus récentes (2015–2024) du stress hydrique (ODD 6.4.2), avec des noms appariés à la main pour 27 pays. L'association est mesurée par la corrélation de rangs de Spearman.",
      ] },
      { h: "Résultats", p: [
        "Parmi les 46 produits, les fèves de cacao (19 928 L/kg), le café torréfié (18 925), le chocolat (17 196), le cuir de bovin (17 093) et les amandes décortiquées (16 095) portent le plus d'eau ; la tomate (214), la laitue (237) et l'oignon (272) le moins. La transformation concentre l'eau : le café torréfié en porte plus que le café vert (15 897) et le tissu de coton (9 982) plus du double du coton graine (4 029). Le bœuf demande 2,6 fois l'eau des lentilles par kilo ; le bœuf au pâturage 21 829 L/kg, dont 97 % d'eau verte, et le bœuf industriel 10 244.",
        "Le consommateur moyen mondial utilisait 1 385,2 m³ par an : 1 267,5 pour les produits agricoles, 65,0 pour les produits industriels et 52,6 pour l'eau domestique. La médiane de 174 pays est de 1 571 m³, de 552 en République démocratique du Congo à 3 775 en Mongolie. Le Mexique consommait 1 978,0 m³ par personne, dont 42,5 % d'eau virtuelle de l'étranger ; les États-Unis 2 842,5 m³, dont 20,2 % externe. Sur 164 pays ayant les deux valeurs, le ρ de Spearman entre l'empreinte par personne et le stress hydrique vaut 0,15.",
        "L'eau bleue représente 32 % de l'empreinte de la fibre de coton dans le monde, 28 % pour l'ensemble des États-Unis, 71 % au Sonora et 78 % en Arizona.",
      ] },
      { h: "Discussion", p: [
        "Le régime alimentaire domine l'empreinte, comme le montrent Hoekstra et Mekonnen (2012) pour les céréales (27 %), la viande (22 %) et les produits laitiers (7 %). Mekonnen et Hoekstra (2012) attribuent la forte empreinte des produits animaux à l'alimentation animale : près d'un tiers de l'empreinte eau de l'agriculture est lié aux produits animaux. Le lien faible avec le stress hydrique concorde avec la perspective de la consommation : l'empreinte inclut l'eau utilisée à l'étranger, donc la pénurie locale ne plafonne pas la consommation.",
        "Dans le désert du Sonora et de l'Arizona, les cultures dépendent des rivières et des nappes plutôt que de la pluie, d'où une part bleue élevée même lorsque le total par kilo est inférieur à la moyenne mondiale. Chapagain et al. (2006) ont montré la même logique transfrontalière pour le coton : 84 % de l'empreinte eau du coton de l'UE-25 se situe hors d'Europe.",
      ] },
      { h: "Limites", p: [
        "Toutes les empreintes sont des estimations de modèle pour 1996–2005 ; régimes, commerce et rendements ont changé depuis. Les 46 produits sont un échantillon choisi à la main, pas toute la consommation. Les produits dérivés héritent de l'eau de la culture via des fractions de produit et de valeur, qui sont des hypothèses de la méthode comptable. Le stress hydrique de la Banque mondiale est environ 20 ans plus récent que les empreintes : la comparaison reste descriptive.",
      ] },
      { h: "Conclusion", p: [
        "Environ 3 795 litres par jour et par personne sont incorporés dans ce que l'on mange, boit et utilise, et l'essentiel est de la pluie tombée sur des champs lointains. Le choix des produits pèse plus que le robinet, et dans le désert du Sonora la même culture puise surtout dans les rivières et les nappes.",
      ] },
    ],
    figure: "Figure 1. Empreinte eau par kilo de produits du quotidien (eau verte, bleue et grise, moyennes mondiales, 1996–2005) et empreinte eau de la consommation par personne pour le monde, le Mexique et les États-Unis.",
  },
  it: {
    title: "Quanta acqua è nascosta in ciò che mangiamo e indossiamo, e quanta ne consuma ogni paese?",
    abstract: "Con i conti aperti dell'impronta idrica di Mekonnen e Hoekstra per il 1996–2005, questo studio confronta 46 prodotti quotidiani e il consumo di 174 paesi. Un chilo di caffè tostato porta circa 18.925 litri d'acqua, il tessuto di cotone 9.982, il manzo 15.414 e il pomodoro 214. Il consumatore medio mondiale usava 1.385 m³ all'anno, circa 3.795 litri al giorno; il Messico 1.978 m³, il 42,5% da altri paesi, e gli Stati Uniti 2.842,5 m³. Su 164 paesi la correlazione di rango tra impronta a persona e stress idrico della Banca Mondiale è debole (ρ = 0,15). L'irrigazione plasma il deserto: l'acqua blu è il 71% dell'impronta della fibra di cotone in Sonora e il 78% in Arizona, contro il 32% nel mondo.",
    keywords: ["impronta idrica", "acqua virtuale", "acqua verde", "acqua blu", "consumo", "Messico", "Sonora–Arizona"],
    sections: [
      { h: "Introduzione", p: [
        "Quasi tutta l'acqua che una persona usa non esce mai da un rubinetto. Hoekstra e Mekonnen (2012) stimano l'impronta idrica dell'umanità in 9.087 Gm³ all'anno (1996–2005): 74% acqua verde piovana, 11% acqua blu superficiale e sotterranea e 15% acqua grigia per diluire l'inquinamento; l'agricoltura contribuisce per il 92%.",
        "Questo studio pone tre domande con i loro dati aperti: quanta acqua c'è dietro un chilo di prodotti quotidiani, quanta ne consuma ogni paese a persona e quanta viene dall'estero, e se chi vive in paesi con stress idrico ha un'impronta più piccola.",
      ] },
      { h: "Dati e metodi", p: [
        "Le impronte dei prodotti provengono dal Report 47 appendice II (colture e derivati, Mekonnen e Hoekstra 2011) e dal Report 48 appendice V (prodotti animali per sistema di produzione, Mekonnen e Hoekstra 2012), scaricati da 4TU.ResearchData. Quarantasei prodotti quotidiani sono stati scelti a mano; i valori sono medie mondiali in m³ per tonnellata, pari a litri per chilo, con le colonne nazionali di Messico e Stati Uniti e quelle subnazionali di Sonora e Arizona.",
        "Le impronte nazionali a persona sono i conti del consumo del Report 50 appendice VIII, che includono l'acqua virtuale delle importazioni. Sono state unite in DuckDB alle regioni della Banca Mondiale e ai valori più recenti (2015–2024) dello stress idrico (SDG 6.4.2), con nomi abbinati a mano per 27 paesi. L'associazione è misurata con la correlazione di rango di Spearman.",
      ] },
      { h: "Risultati", p: [
        "Tra i 46 prodotti, le fave di cacao (19.928 L/kg), il caffè tostato (18.925), il cioccolato (17.196), il cuoio bovino (17.093) e le mandorle sgusciate (16.095) portano più acqua; il pomodoro (214), la lattuga (237) e la cipolla (272) meno. La lavorazione concentra l'acqua: il caffè tostato ne porta più del verde (15.897) e il tessuto di cotone (9.982) più del doppio del cotone con seme (4.029). Il manzo richiede 2,6 volte l'acqua delle lenticchie per chilo; il manzo al pascolo 21.829 L/kg, per il 97% verde, e quello industriale 10.244.",
        "Il consumatore medio mondiale usava 1.385,2 m³ all'anno: 1.267,5 per i prodotti agricoli, 65,0 per quelli industriali e 52,6 per l'acqua domestica. La mediana di 174 paesi è 1.571 m³, da 552 nella Repubblica Democratica del Congo a 3.775 in Mongolia. Il Messico consumava 1.978,0 m³ a persona, il 42,5% acqua virtuale dall'estero; gli Stati Uniti 2.842,5 m³, il 20,2% esterna. Su 164 paesi con entrambi i valori, il ρ di Spearman tra impronta a persona e stress idrico è 0,15.",
        "L'acqua blu è il 32% dell'impronta della fibra di cotone nel mondo, il 28% negli Stati Uniti nel complesso, il 71% in Sonora e il 78% in Arizona.",
      ] },
      { h: "Discussione", p: [
        "La dieta domina l'impronta, come riportano Hoekstra e Mekonnen (2012) per cereali (27%), carne (22%) e latticini (7%). Mekonnen e Hoekstra (2012) attribuiscono la grande impronta dei prodotti animali ai mangimi: quasi un terzo dell'impronta idrica dell'agricoltura è legato ai prodotti animali. Il legame debole con lo stress idrico è coerente con la prospettiva del consumo: l'impronta include l'acqua usata all'estero, quindi la scarsità in casa non limita il consumo.",
        "Nel deserto di Sonora e Arizona le colture dipendono da fiumi e falde invece che dalla pioggia, per questo la quota blu è alta anche quando il totale per chilo è inferiore alla media mondiale. Chapagain et al. (2006) hanno mostrato la stessa logica transfrontaliera per il cotone: l'84% dell'impronta idrica del cotone dell'UE-25 si trova fuori dall'Europa.",
      ] },
      { h: "Limiti", p: [
        "Tutte le impronte sono stime di modello per il 1996–2005; diete, commercio e rese sono cambiati da allora. I 46 prodotti sono un campione scelto a mano, non tutto il consumo. I prodotti derivati ereditano l'acqua della coltura tramite frazioni di prodotto e di valore, che sono ipotesi del metodo contabile. Lo stress idrico della Banca Mondiale è circa 20 anni più recente delle impronte, quindi il confronto è solo descrittivo.",
      ] },
      { h: "Conclusione", p: [
        "Circa 3.795 litri al giorno a persona sono incorporati in ciò che si mangia, beve e usa, e quasi tutti sono pioggia caduta su campi lontani. La scelta dei prodotti pesa più del rubinetto, e nel deserto di Sonora la stessa coltura attinge soprattutto a fiumi e falde.",
      ] },
    ],
    figure: "Figura 1. Impronta idrica per chilo di prodotti quotidiani (acqua verde, blu e grigia, medie mondiali, 1996–2005) e impronta idrica del consumo a persona per il mondo, il Messico e gli Stati Uniti.",
  },
  ja: {
    title: "私たちが食べ、着るものにはどれだけの水が隠れ、各国はどれだけ消費しているのか？",
    abstract: "Mekonnen と Hoekstra による 1996–2005 年の公開ウォーターフットプリント勘定を使い、身近な 46 製品と 174 か国の消費を比較しました。焙煎コーヒー 1 kg には約 18,925 リットル、綿の布には 9,982、牛肉には 15,414、トマトには 214 リットルの水が含まれます。世界の平均的な消費者は年 1,385 m³、1 日約 3,795 リットルを使い、メキシコは 1,978 m³（42.5% が他国由来）、米国は 2,842.5 m³ でした。164 か国で、1 人あたりフットプリントと世界銀行の水ストレスの順位相関は弱い値です（ρ = 0.15）。灌漑が砂漠の姿を決めています：綿繊維のフットプリントに占めるブルーの水はソノラで 71%、アリゾナで 78%、世界では 32% です。",
    keywords: ["ウォーターフットプリント", "仮想水", "グリーンウォーター", "ブルーウォーター", "消費", "メキシコ", "ソノラ・アリゾナ"],
    sections: [
      { h: "はじめに", p: [
        "人が使う水のほとんどは蛇口から出てきません。Hoekstra と Mekonnen（2012）は人類のウォーターフットプリントを年 9,087 Gm³（1996–2005 年）と推計しています。74% がグリーン（雨水）、11% がブルー（地表水・地下水）、15% が汚染を薄めるためのグレーで、農業が 92% を占めます。",
        "本研究はその公開データで 3 つの問いに答えます：身近な製品 1 kg の裏にどれだけの水があるのか、各国は 1 人あたりどれだけ消費し、そのうちどれだけが国外由来なのか、そして水ストレスの高い国の人ほどフットプリントは小さいのか。",
      ] },
      { h: "データと方法", p: [
        "製品のフットプリントは 4TU.ResearchData から取得した Report 47 付録 II（作物と加工品、Mekonnen & Hoekstra 2011）と Report 48 付録 V（生産システム別の畜産物、Mekonnen & Hoekstra 2012）によります。身近な 46 製品を手作業で選びました。値は 1 トンあたり m³（＝1 kg あたりリットル）の世界平均で、メキシコと米国の国別列、ソノラとアリゾナの州別列を併用しています。",
        "国の 1 人あたりフットプリントは Report 50 付録 VIII の消費勘定で、輸入品の仮想水を含みます。DuckDB で世界銀行の地域区分と水ストレス（SDG 6.4.2）の 2015–2024 年の最新値に結合し、27 か国は名前を手作業で対応付けました。関連はスピアマンの順位相関で測ります。",
      ] },
      { h: "結果", p: [
        "46 製品のうち、カカオ豆（19,928 L/kg）、焙煎コーヒー（18,925）、チョコレート（17,196）、牛革（17,093）、殻なしアーモンド（16,095）が最も多くの水を含み、トマト（214）、レタス（237）、タマネギ（272）が最も少ない製品でした。加工は水を濃縮します：焙煎コーヒーは生豆（15,897）より多く、綿の布（9,982）は実綿（4,029）の 2 倍以上です。牛肉は 1 kg あたりレンズ豆の 2.6 倍の水を必要とし、放牧の牛肉は 21,829 L/kg（97% がグリーン）、工業的な牛肉は 10,244 L/kg です。",
        "世界の平均的な消費者は年 1,385.2 m³ を使い、その内訳は農産物 1,267.5、工業製品 65.0、家庭の水 52.6 でした。174 か国の中央値は 1,571 m³ で、コンゴ民主共和国の 552 からモンゴルの 3,775 まで幅があります。メキシコは 1 人あたり 1,978.0 m³ で 42.5% が国外の仮想水、米国は 2,842.5 m³ で 20.2% が国外由来です。両方の値がある 164 か国で、1 人あたりフットプリントと水ストレスのスピアマンの ρ は 0.15 です。",
        "綿繊維のフットプリントに占めるブルーの水は、世界で 32%、米国全体で 28%、ソノラで 71%、アリゾナで 78% です。",
      ] },
      { h: "考察", p: [
        "Hoekstra と Mekonnen（2012）が穀物（27%）、肉（22%）、乳製品（7%）について示すように、食生活がフットプリントの大部分を決めます。Mekonnen と Hoekstra（2012）は畜産物のフットプリントの大きさを飼料に帰しており、農業のウォーターフットプリントのほぼ 3 分の 1 が畜産物に関係します。水ストレスとの弱い関係は消費の視点と一致します：フットプリントには国外で使われた水が含まれるため、国内の水不足が消費を制限するわけではありません。",
        "ソノラとアリゾナの砂漠では作物が雨ではなく河川と帯水層に頼るため、1 kg あたりの合計が世界平均より小さくてもブルーの割合が高くなります。Chapagain et al.（2006）は綿について同じ国境を越える構図を示しました：EU25 の綿のウォーターフットプリントの 84% がヨーロッパの外にあります。",
      ] },
      { h: "限界", p: [
        "すべてのフットプリントは 1996–2005 年のモデル推計で、その後食生活、貿易、収量は変化しています。46 製品は手作業で選んだ標本で、消費のすべてではありません。加工品は製品率と価値率を通じて作物の水を引き継ぎますが、これは勘定方法の仮定です。世界銀行の水ストレスはフットプリントより約 20 年新しいため、比較は記述にとどまります。",
      ] },
      { h: "結論", p: [
        "1 人 1 日あたり約 3,795 リットルの水が、食べ、飲み、使うものに含まれており、そのほとんどは遠くの畑に降る雨です。蛇口よりも製品の選び方が重要で、ソノラ砂漠では同じ作物が主に河川と帯水層に頼っています。",
      ] },
    ],
    figure: "図 1. 身近な製品 1 kg あたりのウォーターフットプリント（グリーン、ブルー、グレー、世界平均、1996–2005 年）と、世界・メキシコ・米国の 1 人あたり消費のウォーターフットプリント。",
  },
  zh: {
    title: "我们吃的和穿的东西里藏着多少水，每个国家又消费多少水？",
    abstract: "本研究利用 Mekonnen 和 Hoekstra 公开的 1996–2005 年水足迹账户，比较了 46 种日常产品和 174 个国家的消费。一公斤烘焙咖啡约含 18,925 升水，棉布 9,982 升，牛肉 15,414 升，番茄 214 升。世界平均消费者每年用水 1,385 立方米，约每天 3,795 升；墨西哥为 1,978 立方米，其中 42.5% 来自其他国家；美国为 2,842.5 立方米。在 164 个国家中，人均足迹与世界银行水压力的秩相关很弱（ρ = 0.15）。灌溉塑造了沙漠：蓝水在索诺拉皮棉足迹中占 71%，在亚利桑那占 78%，而全球为 32%。",
    keywords: ["水足迹", "虚拟水", "绿水", "蓝水", "消费", "墨西哥", "索诺拉—亚利桑那"],
    sections: [
      { h: "引言", p: [
        "一个人使用的大部分水从不流出水龙头。Hoekstra 和 Mekonnen（2012）估计人类的水足迹为每年 9,087 十亿立方米（1996–2005 年）：74% 是绿水（雨水），11% 是蓝水（地表水和地下水），15% 是稀释污染所需的灰水；农业占 92%。",
        "本研究用他们的公开数据回答三个问题：一公斤日常产品背后有多少水；每个国家人均消费多少水，其中多少来自国外；以及水压力大的国家的人足迹是否更小。",
      ] },
      { h: "数据与方法", p: [
        "产品足迹来自从 4TU.ResearchData 下载的 Report 47 附录 II（作物及衍生产品，Mekonnen & Hoekstra 2011）和 Report 48 附录 V（按生产系统的动物产品，Mekonnen & Hoekstra 2012）。手工挑选了 46 种日常产品；数值是以每吨立方米（等于每公斤升）表示的世界平均值，并使用墨西哥和美国的国家列以及索诺拉和亚利桑那的次国家列。",
        "国家人均足迹是 Report 50 附录 VIII 的消费账户，包括进口商品中的虚拟水。在 DuckDB 中将其与世界银行地区以及 2015–2024 年最新的水压力（可持续发展目标 6.4.2）连接，27 个国家的名称为手工匹配。关联用斯皮尔曼秩相关衡量。",
      ] },
      { h: "结果", p: [
        "在 46 种产品中，可可豆（19,928 升/公斤）、烘焙咖啡（18,925）、巧克力（17,196）、牛皮革（17,093）和去壳杏仁（16,095）含水最多；番茄（214）、生菜（237）和洋葱（272）最少。加工让水更集中：烘焙咖啡比咖啡生豆（15,897）含水更多，棉布（9,982）是籽棉（4,029）的两倍多。每公斤牛肉需要的水是扁豆的 2.6 倍；放牧牛肉需要 21,829 升/公斤，其中 97% 是绿水，工业化牛肉需要 10,244 升。",
        "世界平均消费者每年用水 1,385.2 立方米：农产品 1,267.5，工业产品 65.0，家庭用水 52.6。174 个国家的中位数为 1,571 立方米，从刚果民主共和国的 552 到蒙古的 3,775。墨西哥人均消费 1,978.0 立方米，其中 42.5% 是来自国外的虚拟水；美国为 2,842.5 立方米，20.2% 来自国外。在两个数值都有的 164 个国家中，人均足迹与水压力的斯皮尔曼 ρ 为 0.15。",
        "蓝水在皮棉足迹中的比例：全球 32%，美国整体 28%，索诺拉 71%，亚利桑那 78%。",
      ] },
      { h: "讨论", p: [
        "正如 Hoekstra 和 Mekonnen（2012）对谷物（27%）、肉类（22%）和奶制品（7%）的报告，饮食主导着水足迹。Mekonnen 和 Hoekstra（2012）把动物产品的大足迹归因于饲料：农业水足迹中近三分之一与动物产品有关。与水压力的弱关联符合消费视角：足迹包括在国外使用的水，所以国内缺水并不会限制消费。",
        "在索诺拉和亚利桑那的沙漠中，作物依赖河流和含水层而不是雨水，因此即使每公斤总量低于世界平均，蓝水比例也很高。Chapagain et al.（2006）对棉花展示了同样的跨境逻辑：欧盟 25 国棉花水足迹的 84% 位于欧洲以外。",
      ] },
      { h: "局限", p: [
        "所有足迹都是 1996–2005 年的模型估计；此后饮食、贸易和单产都已变化。46 种产品是手工挑选的样本，不代表全部消费。衍生产品通过产品比例和价值比例继承作物的水，这是核算方法的假设。世界银行的水压力比足迹数据新约 20 年，因此这一比较仅是描述性的。",
      ] },
      { h: "结论", p: [
        "每人每天约 3,795 升水包含在人们吃、喝和使用的东西中，其中大部分是落在远方农田上的雨水。选择什么产品比关水龙头更重要；在索诺拉沙漠，同样的作物主要依靠河流和含水层。",
      ] },
    ],
    figure: "图 1. 日常产品每公斤的水足迹（绿水、蓝水和灰水，世界平均，1996–2005 年），以及世界、墨西哥和美国的人均消费水足迹。",
  },
};
