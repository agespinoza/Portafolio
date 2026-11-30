import type { ArticleSet } from "./types";

// Figures from data/day-013-scripts/day-013.json (Unicode Character Database 18.0.0, UAX #31 revision 45, CLDR 49,
// ISO 15924 and Wikidata, read 2026-11-30), recomputed by scripts/day-013/snapshot.mjs. Literature claims are limited to
// the references in src/days/day-013-scripts/Research.tsx: Daniels & Bright (1996) for the typology, Coulmas (2003) for
// mixed scripts, Houston (2004) for the independent inventions of writing, Schmandt-Besserat (1996) for clay tokens.
export const D013: ArticleSet = {
  en: {
    title: "How many writing systems exist, of what type, how many people read each, and when did each reach Unicode? 175 encoded scripts and 14 unencoded ones",
    abstract: "We counted every script in the Unicode Character Database 18.0 with DuckDB: 175 scripts and 172,808 characters, exactly the totals of the Unicode 17.0 and 18.0 release notes. Wikidata classes give 73 abugidas, 49 alphabets, 24 abjads, 13 logographic scripts, 12 syllabaries and 4 featural scripts; UAX #31 places 63 in modern use and 111 among historic or not customarily used scripts. CLDR 49 language populations, multiplied by writing or literacy rates, give about 3.97 billion readers for Latin, 1.68 billion for Han and 1.00 billion for Arabic: 80.2% of 8.21 billion language-readers, an estimate in which people count once per language. Only 52 scripts have any CLDR population. Han alone holds 59.8% of all encoded characters. Unicode 1.1 (1993) held 24 scripts; 85 were added in 2010 or later, and cuneiform waited about 5,000 years to be encoded.",
    keywords: ["writing systems", "Unicode", "CLDR", "Wikidata", "ISO 15924", "typology", "cuneiform", "Braille", "DuckDB"],
    sections: [
      { h: "Introduction", p: [
        "Writing was invented more than once, in Mesopotamia, Egypt, China and Mesoamerica (Houston 2004), and the cuneiform branch grew out of clay accounting tokens (Schmandt-Besserat 1996). Daniels & Bright (1996) gave the modern typology of alphabets, abjads, abugidas, syllabaries and logographies.",
        "This study asks how many writing systems exist, of what type, how many people read each today, and when each reached the digital world, using the Unicode Standard as the census of scripts.",
      ] },
      { h: "Data and methods", p: [
        "Scripts.txt, DerivedAge.txt and PropertyValueAliases.txt from the Unicode Character Database 18.0.0 were expanded into one row per character with DuckDB. The build stops unless the characters, without the 65 control codes, equal 172,808 (18.0 release notes) and 159,801 up to 17.0 (17.0 notes), and unless the scripts equal the 172 of 17.0 plus the 3 new in 18.0. Common and Inherited characters (9,211 and 695) are counted as characters but not as scripts.",
        "Status follows UAX #31 revision 45: recommended and limited-use scripts are in modern use, excluded scripts are historic or not in customary use. Readers are CLDR 49 estimates: territory population × populationPercent × writingPercent (else the language's or the territory's literacyPercent), with the script from likelySubtags; Japanese counts in Han, Hiragana and Katakana and Korean in Hangul and Han. Types, origin years and places come from Wikidata; 4 encoded scripts with no Wikidata type were typed editorially. Fourteen ISO 15924 codes for unencoded natural scripts complete the list.",
      ] },
      { h: "Results", p: [
        "Unicode 18.0 encodes 175 scripts: 73 abugidas, 49 alphabets, 24 abjads, 13 logographic scripts, 12 syllabaries and 4 featural scripts. 63 are in modern use and 111 are historic or not in customary use; Braille is not classified by UAX #31.",
        "Latin has about 3.97 billion estimated readers, Han 1.68 billion and Arabic 1.00 billion; with one script per language they account for 80.2% of 8.21 billion language-readers. Only 52 scripts have a CLDR population, and 15 scripts in modern use have none.",
        "Han holds 103,352 characters, 59.8% of Unicode; Latin needs 1,653. Unicode 1.1 (1993) held 24 scripts; Unicode 7.0 (2014) added the most of any later release, 23, all historic or not in customary use; 85 scripts were added in 2010 or later. By origin, 59 encoded scripts began in South Asia. Cuneiform (about 3000 BCE) was encoded in 2006, Egyptian hieroglyphs (about 3200 BCE) in 2009 and Braille (1824) in 1999.",
      ] },
      { h: "Discussion", p: [
        "Abugidas lead by number because the Brahmic family split into many regional scripts, while alphabets lead by readers because of Latin. Real scripts often mix principles (Coulmas 2003), as Japanese does with Han and kana, so any single type per script simplifies.",
        "Scripts with a CLDR population reached Unicode earlier (median version year 1999 for 52 scripts) than scripts without one (2014 for 123), but the early versions encoded national standards, which were also the scripts of large populations; the difference does not show that demand caused earlier encoding.",
      ] },
      { h: "Limitations", p: [
        "Reader counts are estimates from language populations and literacy rates, not surveys; people who read several languages count several times. Wikidata types are uneven and its dates are often approximate to the century; 7 encoded scripts have no origin year. 'Script' here means a Unicode Script property value, so variants such as Fraktur or simplified Han are not counted separately.",
      ] },
      { h: "Conclusion", p: [
        "The digital record of writing now reaches from Proto-Cuneiform numerals to Braille, but readers are concentrated: three scripts cover four in five language-readers, while most encoded scripts are historic and many living ones have no population data at all.",
      ] },
    ],
    figure: "Cumulative number of scripts in Unicode by version year, 1993–2026, and the number of encoded scripts of each type.",
  },
  es: {
    title: "¿Cuántos sistemas de escritura existen, de qué tipo, cuántas personas leen cada uno y cuándo llegó cada uno a Unicode? 175 escrituras codificadas y 14 sin codificar",
    abstract: "Contamos con DuckDB todas las escrituras de la Unicode Character Database 18.0: 175 escrituras y 172,808 caracteres, exactamente los totales de las notas de las versiones 17.0 y 18.0. Las clases de Wikidata dan 73 abugidas, 49 alfabetos, 24 abyads, 13 escrituras logográficas, 12 silabarios y 4 escrituras rasgales; la UAX #31 sitúa 63 en uso moderno y 111 entre las históricas o sin uso habitual. Las poblaciones por lengua de CLDR 49, multiplicadas por tasas de escritura o alfabetización, dan unos 3,970 millones de lectores para el latín, 1,680 millones para el han y 1,000 millones para el árabe: el 80.2% de 8,210 millones de lectores por lengua, una estimación en la que cada persona cuenta una vez por lengua. Solo 52 escrituras tienen población en CLDR. Solo el han tiene el 59.8% de todos los caracteres codificados. Unicode 1.1 (1993) tenía 24 escrituras; 85 se añadieron en 2010 o después, y la cuneiforme esperó unos 5,000 años para codificarse.",
    keywords: ["sistemas de escritura", "Unicode", "CLDR", "Wikidata", "ISO 15924", "tipología", "cuneiforme", "braille", "DuckDB"],
    sections: [
      { h: "Introducción", p: [
        "La escritura se inventó más de una vez, en Mesopotamia, Egipto, China y Mesoamérica (Houston 2004), y la rama cuneiforme surgió de fichas contables de barro (Schmandt-Besserat 1996). Daniels y Bright (1996) dieron la tipología moderna de alfabetos, abyads, abugidas, silabarios y logografías.",
        "Este estudio pregunta cuántos sistemas de escritura existen, de qué tipo, cuántas personas leen cada uno hoy y cuándo llegó cada uno al mundo digital, usando el estándar Unicode como censo de escrituras.",
      ] },
      { h: "Datos y métodos", p: [
        "Scripts.txt, DerivedAge.txt y PropertyValueAliases.txt de la Unicode Character Database 18.0.0 se expandieron con DuckDB en una fila por carácter. La construcción se detiene si los caracteres, sin los 65 códigos de control, no suman 172,808 (notas de 18.0) y 159,801 hasta 17.0 (notas de 17.0), o si las escrituras no son las 172 de 17.0 más las 3 nuevas de 18.0. Los caracteres Common e Inherited (9,211 y 695) cuentan como caracteres, no como escrituras.",
        "El estado sigue la UAX #31 revisión 45: las escrituras recomendadas y de uso limitado están en uso moderno; las excluidas son históricas o sin uso habitual. Los lectores son estimaciones de CLDR 49: población del territorio × populationPercent × writingPercent (si no, el literacyPercent de la lengua o del territorio), con la escritura según likelySubtags; el japonés cuenta en han, hiragana y katakana, y el coreano en hangul y han. Tipos, años y lugares de origen vienen de Wikidata; 4 escrituras codificadas sin tipo en Wikidata se clasificaron editorialmente. Catorce códigos ISO 15924 de escrituras naturales sin codificar completan la lista.",
      ] },
      { h: "Resultados", p: [
        "Unicode 18.0 codifica 175 escrituras: 73 abugidas, 49 alfabetos, 24 abyads, 13 logográficas, 12 silabarios y 4 rasgales. 63 están en uso moderno y 111 son históricas o sin uso habitual; la UAX #31 no clasifica el braille.",
        "El latín tiene unos 3,970 millones de lectores estimados, el han 1,680 millones y el árabe 1,000 millones; con una escritura por lengua suman el 80.2% de 8,210 millones de lectores por lengua. Solo 52 escrituras tienen población en CLDR, y 15 escrituras en uso moderno no tienen ninguna.",
        "El han tiene 103,352 caracteres, el 59.8% de Unicode; el latín necesita 1,653. Unicode 1.1 (1993) tenía 24 escrituras; Unicode 7.0 (2014) añadió más que cualquier versión posterior, 23, todas históricas o sin uso habitual; 85 escrituras se añadieron en 2010 o después. Por origen, 59 escrituras codificadas nacieron en el sur de Asia. La cuneiforme (hacia 3000 a. C.) se codificó en 2006, los jeroglíficos egipcios (hacia 3200 a. C.) en 2009 y el braille (1824) en 1999.",
      ] },
      { h: "Discusión", p: [
        "Los abugidas ganan en número porque la familia bráhmica se dividió en muchas escrituras regionales, y los alfabetos ganan en lectores por el latín. Las escrituras reales suelen mezclar principios (Coulmas 2003), como el japonés con han y kana, así que un solo tipo por escritura simplifica.",
        "Las escrituras con población en CLDR llegaron antes a Unicode (año mediano de versión 1999 para 52 escrituras) que las que no la tienen (2014 para 123), pero las primeras versiones codificaron normas nacionales, que también eran las escrituras de poblaciones grandes; la diferencia no muestra que la demanda causara una codificación más temprana.",
      ] },
      { h: "Limitaciones", p: [
        "Los lectores son estimaciones a partir de poblaciones por lengua y tasas de alfabetización, no encuestas; quien lee varias lenguas cuenta varias veces. Los tipos de Wikidata son desiguales y sus fechas suelen ser aproximadas al siglo; 7 escrituras codificadas no tienen año de origen. Aquí «escritura» es un valor de la propiedad Script de Unicode, así que variantes como la fraktur o el han simplificado no cuentan aparte.",
      ] },
      { h: "Conclusión", p: [
        "El registro digital de la escritura ya va de los numerales protocuneiformes al braille, pero los lectores están concentrados: tres escrituras cubren cuatro de cada cinco lectores por lengua, mientras que la mayoría de las escrituras codificadas son históricas y muchas vivas no tienen ningún dato de población.",
      ] },
    ],
    figure: "Número acumulado de escrituras en Unicode por año de versión, 1993–2026, y número de escrituras codificadas de cada tipo.",
  },
  pt: {
    title: "Quantos sistemas de escrita existem, de que tipo, quantas pessoas leem cada um e quando cada um chegou ao Unicode? 175 escritas codificadas e 14 não codificadas",
    abstract: "Contamos com o DuckDB todas as escritas da Unicode Character Database 18.0: 175 escritas e 172.808 caracteres, exatamente os totais das notas das versões 17.0 e 18.0. As classes do Wikidata dão 73 abugidas, 49 alfabetos, 24 abjads, 13 escritas logográficas, 12 silabários e 4 escritas featurais; o UAX #31 coloca 63 em uso moderno e 111 entre as históricas ou sem uso habitual. As populações por língua do CLDR 49, multiplicadas por taxas de escrita ou alfabetização, dão cerca de 3,97 bilhões de leitores para o latim, 1,68 bilhão para o han e 1,00 bilhão para o árabe: 80,2% de 8,21 bilhões de leitores por língua, uma estimativa em que cada pessoa conta uma vez por língua. Só 52 escritas têm população no CLDR. Só o han tem 59,8% de todos os caracteres codificados. O Unicode 1.1 (1993) tinha 24 escritas; 85 foram adicionadas em 2010 ou depois, e a cuneiforme esperou cerca de 5.000 anos para ser codificada.",
    keywords: ["sistemas de escrita", "Unicode", "CLDR", "Wikidata", "ISO 15924", "tipologia", "cuneiforme", "braile", "DuckDB"],
    sections: [
      { h: "Introdução", p: [
        "A escrita foi inventada mais de uma vez, na Mesopotâmia, no Egito, na China e na Mesoamérica (Houston 2004), e o ramo cuneiforme nasceu de fichas contábeis de barro (Schmandt-Besserat 1996). Daniels e Bright (1996) deram a tipologia moderna de alfabetos, abjads, abugidas, silabários e logografias.",
        "Este estudo pergunta quantos sistemas de escrita existem, de que tipo, quantas pessoas leem cada um hoje e quando cada um chegou ao mundo digital, usando o padrão Unicode como censo das escritas.",
      ] },
      { h: "Dados e métodos", p: [
        "Scripts.txt, DerivedAge.txt e PropertyValueAliases.txt da Unicode Character Database 18.0.0 foram expandidos com o DuckDB em uma linha por caractere. A construção para se os caracteres, sem os 65 códigos de controle, não somarem 172.808 (notas da 18.0) e 159.801 até a 17.0 (notas da 17.0), ou se as escritas não forem as 172 da 17.0 mais as 3 novas da 18.0. Os caracteres Common e Inherited (9.211 e 695) contam como caracteres, não como escritas.",
        "A situação segue o UAX #31 revisão 45: escritas recomendadas e de uso limitado estão em uso moderno; as excluídas são históricas ou sem uso habitual. Os leitores são estimativas do CLDR 49: população do território × populationPercent × writingPercent (senão o literacyPercent da língua ou do território), com a escrita segundo o likelySubtags; o japonês conta em han, hiragana e katakana, e o coreano em hangul e han. Tipos, anos e lugares de origem vêm do Wikidata; 4 escritas codificadas sem tipo no Wikidata foram classificadas editorialmente. Catorze códigos ISO 15924 de escritas naturais não codificadas completam a lista.",
      ] },
      { h: "Resultados", p: [
        "O Unicode 18.0 codifica 175 escritas: 73 abugidas, 49 alfabetos, 24 abjads, 13 logográficas, 12 silabários e 4 featurais. 63 estão em uso moderno e 111 são históricas ou sem uso habitual; o braile não é classificado pelo UAX #31.",
        "O latim tem cerca de 3,97 bilhões de leitores estimados, o han 1,68 bilhão e o árabe 1,00 bilhão; com uma escrita por língua, somam 80,2% de 8,21 bilhões de leitores por língua. Só 52 escritas têm população no CLDR, e 15 escritas em uso moderno não têm nenhuma.",
        "O han tem 103.352 caracteres, 59,8% do Unicode; o latim precisa de 1.653. O Unicode 1.1 (1993) tinha 24 escritas; o Unicode 7.0 (2014) adicionou mais do que qualquer versão posterior, 23, todas históricas ou sem uso habitual; 85 escritas foram adicionadas em 2010 ou depois. Por origem, 59 escritas codificadas surgiram no Sul da Ásia. A cuneiforme (por volta de 3000 a.C.) foi codificada em 2006, os hieróglifos egípcios (por volta de 3200 a.C.) em 2009 e o braile (1824) em 1999.",
      ] },
      { h: "Discussão", p: [
        "Os abugidas lideram em número porque a família brâmica se dividiu em muitas escritas regionais, e os alfabetos lideram em leitores por causa do latim. Escritas reais costumam misturar princípios (Coulmas 2003), como o japonês com han e kana, então um único tipo por escrita simplifica.",
        "Escritas com população no CLDR chegaram antes ao Unicode (ano mediano da versão 1999 para 52 escritas) do que as sem população (2014 para 123), mas as primeiras versões codificaram normas nacionais, que também eram as escritas de grandes populações; a diferença não mostra que a demanda causou a codificação mais cedo.",
      ] },
      { h: "Limitações", p: [
        "Os leitores são estimativas a partir de populações por língua e taxas de alfabetização, não pesquisas; quem lê várias línguas conta várias vezes. Os tipos do Wikidata são desiguais e suas datas muitas vezes aproximadas ao século; 7 escritas codificadas não têm ano de origem. Aqui, «escrita» é um valor da propriedade Script do Unicode, então variantes como a fraktur ou o han simplificado não contam à parte.",
      ] },
      { h: "Conclusão", p: [
        "O registro digital da escrita já vai dos numerais protocuneiformes ao braile, mas os leitores estão concentrados: três escritas cobrem quatro em cada cinco leitores por língua, enquanto a maioria das escritas codificadas é histórica e muitas vivas não têm nenhum dado de população.",
      ] },
    ],
    figure: "Número acumulado de escritas no Unicode por ano de versão, 1993–2026, e número de escritas codificadas de cada tipo.",
  },
  fr: {
    title: "Combien de systèmes d’écriture existe-t-il, de quel type, combien de personnes lisent chacun, et quand chacun est-il entré dans Unicode ? 175 écritures codées et 14 non codées",
    abstract: "Nous avons compté avec DuckDB toutes les écritures de l’Unicode Character Database 18.0 : 175 écritures et 172 808 caractères, exactement les totaux des notes des versions 17.0 et 18.0. Les classes de Wikidata donnent 73 abugidas, 49 alphabets, 24 abjads, 13 écritures logographiques, 12 syllabaires et 4 écritures featurales ; l’UAX #31 en place 63 en usage moderne et 111 parmi les écritures historiques ou sans usage courant. Les populations par langue du CLDR 49, multipliées par les taux d’écriture ou d’alphabétisation, donnent environ 3,97 milliards de lecteurs pour le latin, 1,68 milliard pour le han et 1,00 milliard pour l’arabe : 80,2 % de 8,21 milliards de lecteurs par langue, une estimation où chaque personne compte une fois par langue. Seules 52 écritures ont une population CLDR. Le han à lui seul représente 59,8 % de tous les caractères codés. Unicode 1.1 (1993) comptait 24 écritures ; 85 ont été ajoutées en 2010 ou après, et le cunéiforme a attendu environ 5 000 ans pour être codé.",
    keywords: ["systèmes d’écriture", "Unicode", "CLDR", "Wikidata", "ISO 15924", "typologie", "cunéiforme", "braille", "DuckDB"],
    sections: [
      { h: "Introduction", p: [
        "L’écriture a été inventée plusieurs fois, en Mésopotamie, en Égypte, en Chine et en Mésoamérique (Houston 2004), et la branche cunéiforme est issue de jetons comptables en argile (Schmandt-Besserat 1996). Daniels et Bright (1996) ont donné la typologie moderne des alphabets, abjads, abugidas, syllabaires et logographies.",
        "Cette étude demande combien de systèmes d’écriture existent, de quel type, combien de personnes lisent chacun aujourd’hui et quand chacun est entré dans le monde numérique, en prenant la norme Unicode comme recensement des écritures.",
      ] },
      { h: "Données et méthodes", p: [
        "Scripts.txt, DerivedAge.txt et PropertyValueAliases.txt de l’Unicode Character Database 18.0.0 ont été développés avec DuckDB en une ligne par caractère. La construction s’arrête si les caractères, sans les 65 codes de commande, ne font pas 172 808 (notes de la 18.0) et 159 801 jusqu’à la 17.0 (notes de la 17.0), ou si les écritures ne sont pas les 172 de la 17.0 plus les 3 nouvelles de la 18.0. Les caractères Common et Inherited (9 211 et 695) comptent comme caractères, pas comme écritures.",
        "Le statut suit l’UAX #31 révision 45 : les écritures recommandées et d’usage limité sont en usage moderne ; les exclues sont historiques ou sans usage courant. Les lecteurs sont des estimations du CLDR 49 : population du territoire × populationPercent × writingPercent (sinon le literacyPercent de la langue ou du territoire), avec l’écriture donnée par likelySubtags ; le japonais compte en han, hiragana et katakana, le coréen en hangul et han. Types, années et lieux d’origine viennent de Wikidata ; 4 écritures codées sans type dans Wikidata ont été typées éditorialement. Quatorze codes ISO 15924 d’écritures naturelles non codées complètent la liste.",
      ] },
      { h: "Résultats", p: [
        "Unicode 18.0 code 175 écritures : 73 abugidas, 49 alphabets, 24 abjads, 13 logographiques, 12 syllabaires et 4 featurales. 63 sont en usage moderne et 111 historiques ou sans usage courant ; l’UAX #31 ne classe pas le braille.",
        "Le latin compte environ 3,97 milliards de lecteurs estimés, le han 1,68 milliard et l’arabe 1,00 milliard ; avec une écriture par langue, ils représentent 80,2 % de 8,21 milliards de lecteurs par langue. Seules 52 écritures ont une population CLDR, et 15 écritures en usage moderne n’en ont aucune.",
        "Le han compte 103 352 caractères, 59,8 % d’Unicode ; le latin en utilise 1 653. Unicode 1.1 (1993) comptait 24 écritures ; Unicode 7.0 (2014) en a ajouté plus que toute version ultérieure, 23, toutes historiques ou sans usage courant ; 85 écritures ont été ajoutées en 2010 ou après. Par origine, 59 écritures codées sont nées en Asie du Sud. Le cunéiforme (vers 3000 av. J.-C.) a été codé en 2006, les hiéroglyphes égyptiens (vers 3200 av. J.-C.) en 2009 et le braille (1824) en 1999.",
      ] },
      { h: "Discussion", p: [
        "Les abugidas l’emportent en nombre parce que la famille brahmique s’est divisée en nombreuses écritures régionales, et les alphabets en lecteurs grâce au latin. Les écritures réelles mêlent souvent plusieurs principes (Coulmas 2003), comme le japonais avec le han et les kana : un seul type par écriture simplifie.",
        "Les écritures ayant une population CLDR sont entrées plus tôt dans Unicode (année médiane de version 1999 pour 52 écritures) que celles qui n’en ont pas (2014 pour 123), mais les premières versions ont codé des normes nationales, qui étaient aussi les écritures des grandes populations ; l’écart ne montre pas que la demande a causé un codage plus précoce.",
      ] },
      { h: "Limites", p: [
        "Les lecteurs sont des estimations fondées sur les populations par langue et les taux d’alphabétisation, pas des enquêtes ; qui lit plusieurs langues compte plusieurs fois. Les types de Wikidata sont inégaux et ses dates souvent approximatives au siècle ; 7 écritures codées n’ont pas d’année d’origine. Ici, « écriture » désigne une valeur de la propriété Script d’Unicode : des variantes comme la fraktur ou le han simplifié ne comptent pas à part.",
      ] },
      { h: "Conclusion", p: [
        "La mémoire numérique de l’écriture va désormais des chiffres proto-cunéiformes au braille, mais les lecteurs sont concentrés : trois écritures couvrent quatre lecteurs par langue sur cinq, tandis que la plupart des écritures codées sont historiques et que beaucoup d’écritures vivantes n’ont aucune donnée de population.",
      ] },
    ],
    figure: "Nombre cumulé d’écritures dans Unicode par année de version, 1993–2026, et nombre d’écritures codées de chaque type.",
  },
  it: {
    title: "Quanti sistemi di scrittura esistono, di che tipo, quante persone leggono ciascuno e quando ciascuno è entrato in Unicode? 175 scritture codificate e 14 non codificate",
    abstract: "Abbiamo contato con DuckDB tutte le scritture della Unicode Character Database 18.0: 175 scritture e 172.808 caratteri, esattamente i totali delle note delle versioni 17.0 e 18.0. Le classi di Wikidata danno 73 abugida, 49 alfabeti, 24 abjad, 13 scritture logografiche, 12 sillabari e 4 scritture featurali; l’UAX #31 ne colloca 63 in uso moderno e 111 tra le storiche o non in uso corrente. Le popolazioni per lingua del CLDR 49, moltiplicate per i tassi di scrittura o alfabetizzazione, danno circa 3,97 miliardi di lettori per il latino, 1,68 miliardi per l’han e 1,00 miliardo per l’arabo: l’80,2% di 8,21 miliardi di lettori per lingua, una stima in cui ogni persona conta una volta per lingua. Solo 52 scritture hanno una popolazione CLDR. Il solo han contiene il 59,8% di tutti i caratteri codificati. Unicode 1.1 (1993) aveva 24 scritture; 85 sono state aggiunte dal 2010 in poi, e il cuneiforme ha atteso circa 5.000 anni per essere codificato.",
    keywords: ["sistemi di scrittura", "Unicode", "CLDR", "Wikidata", "ISO 15924", "tipologia", "cuneiforme", "braille", "DuckDB"],
    sections: [
      { h: "Introduzione", p: [
        "La scrittura è stata inventata più volte, in Mesopotamia, Egitto, Cina e Mesoamerica (Houston 2004), e il ramo cuneiforme nacque da gettoni contabili d’argilla (Schmandt-Besserat 1996). Daniels e Bright (1996) hanno dato la tipologia moderna di alfabeti, abjad, abugida, sillabari e logografie.",
        "Questo studio chiede quanti sistemi di scrittura esistono, di che tipo, quante persone leggono ciascuno oggi e quando ciascuno è entrato nel mondo digitale, usando lo standard Unicode come censimento delle scritture.",
      ] },
      { h: "Dati e metodi", p: [
        "Scripts.txt, DerivedAge.txt e PropertyValueAliases.txt della Unicode Character Database 18.0.0 sono stati espansi con DuckDB in una riga per carattere. La build si ferma se i caratteri, senza i 65 codici di controllo, non sono 172.808 (note della 18.0) e 159.801 fino alla 17.0 (note della 17.0), o se le scritture non sono le 172 della 17.0 più le 3 nuove della 18.0. I caratteri Common e Inherited (9.211 e 695) contano come caratteri, non come scritture.",
        "Lo stato segue l’UAX #31 revisione 45: le scritture raccomandate e a uso limitato sono in uso moderno; le escluse sono storiche o non in uso corrente. I lettori sono stime del CLDR 49: popolazione del territorio × populationPercent × writingPercent (altrimenti il literacyPercent della lingua o del territorio), con la scrittura da likelySubtags; il giapponese conta in han, hiragana e katakana, il coreano in hangul e han. Tipi, anni e luoghi di origine vengono da Wikidata; 4 scritture codificate senza tipo in Wikidata sono state classificate redazionalmente. Quattordici codici ISO 15924 di scritture naturali non codificate completano l’elenco.",
      ] },
      { h: "Risultati", p: [
        "Unicode 18.0 codifica 175 scritture: 73 abugida, 49 alfabeti, 24 abjad, 13 logografiche, 12 sillabari e 4 featurali. 63 sono in uso moderno e 111 storiche o non in uso corrente; l’UAX #31 non classifica il braille.",
        "Il latino ha circa 3,97 miliardi di lettori stimati, l’han 1,68 miliardi e l’arabo 1,00 miliardo; con una scrittura per lingua raccolgono l’80,2% di 8,21 miliardi di lettori per lingua. Solo 52 scritture hanno una popolazione CLDR, e 15 scritture in uso moderno non ne hanno alcuna.",
        "L’han ha 103.352 caratteri, il 59,8% di Unicode; il latino ne usa 1.653. Unicode 1.1 (1993) aveva 24 scritture; Unicode 7.0 (2014) ne ha aggiunte più di qualsiasi versione successiva, 23, tutte storiche o non in uso corrente; 85 scritture sono state aggiunte dal 2010 in poi. Per origine, 59 scritture codificate sono nate in Asia meridionale. Il cuneiforme (intorno al 3000 a.C.) è stato codificato nel 2006, i geroglifici egizi (intorno al 3200 a.C.) nel 2009 e il braille (1824) nel 1999.",
      ] },
      { h: "Discussione", p: [
        "Gli abugida vincono per numero perché la famiglia brahmica si è divisa in molte scritture regionali, e gli alfabeti vincono per lettori grazie al latino. Le scritture reali mescolano spesso più principi (Coulmas 2003), come il giapponese con han e kana, quindi un solo tipo per scrittura semplifica.",
        "Le scritture con una popolazione CLDR sono entrate prima in Unicode (anno mediano di versione 1999 per 52 scritture) di quelle senza (2014 per 123), ma le prime versioni codificarono norme nazionali, che erano anche le scritture delle grandi popolazioni; la differenza non dimostra che la domanda abbia causato una codifica più precoce.",
      ] },
      { h: "Limiti", p: [
        "I lettori sono stime ricavate da popolazioni per lingua e tassi di alfabetizzazione, non indagini; chi legge più lingue conta più volte. I tipi di Wikidata sono disomogenei e le date spesso approssimate al secolo; 7 scritture codificate non hanno anno di origine. Qui «scrittura» è un valore della proprietà Script di Unicode, quindi varianti come la fraktur o l’han semplificato non contano a parte.",
      ] },
      { h: "Conclusione", p: [
        "La memoria digitale della scrittura va ormai dai numerali protocuneiformi al braille, ma i lettori sono concentrati: tre scritture coprono quattro lettori per lingua su cinque, mentre la maggior parte delle scritture codificate è storica e molte scritture vive non hanno alcun dato di popolazione.",
      ] },
    ],
    figure: "Numero cumulativo di scritture in Unicode per anno di versione, 1993–2026, e numero di scritture codificate di ciascun tipo.",
  },
  ja: {
    title: "文字体系はいくつあり、どんな類型で、それぞれ何人が読み、いつUnicodeに入ったのか？ 符号化済み175、未符号化14の文字体系",
    abstract: "Unicode Character Database 18.0のすべての文字体系をDuckDBで数えました。175の文字体系と172,808文字で、17.0と18.0のリリースノートの合計と完全に一致します。Wikidataのクラスでは、アブギダ73、アルファベット49、アブジャド24、表語文字13、音節文字12、素性文字4です。UAX #31では63が現用、111が歴史的または常用外です。CLDR 49の言語人口に書記率または識字率を掛けると、ラテン文字の読み手は約39億7000万、漢字は約16億8000万、アラビア文字は約10億で、言語別読み手82億1000万の80.2%にあたります（1人を言語ごとに1回数える推計）。CLDRに人口がある文字体系は52だけです。漢字だけで符号化文字全体の59.8%を占めます。Unicode 1.1（1993年）には24の文字体系があり、2010年以降に85が追加され、楔形文字は符号化まで約5000年かかりました。",
    keywords: ["文字体系", "Unicode", "CLDR", "Wikidata", "ISO 15924", "類型論", "楔形文字", "点字", "DuckDB"],
    sections: [
      { h: "はじめに", p: [
        "文字はメソポタミア、エジプト、中国、メソアメリカで複数回発明され（Houston 2004）、楔形文字の系統は粘土の計算具から生まれました（Schmandt-Besserat 1996）。Daniels & Bright（1996）はアルファベット、アブジャド、アブギダ、音節文字、表語文字という現代の類型論を示しました。",
        "本研究は、Unicode規格を文字体系の台帳として、文字体系がいくつあり、どんな類型で、今それぞれ何人が読み、いつデジタル世界に入ったのかを問います。",
      ] },
      { h: "データと方法", p: [
        "Unicode Character Database 18.0.0のScripts.txt、DerivedAge.txt、PropertyValueAliases.txtをDuckDBで1文字1行に展開しました。65の制御文字を除いた文字数が172,808（18.0のノート）、17.0までが159,801（17.0のノート）と一致しない場合、また文字体系数が17.0の172に18.0の新規3を足した数と一致しない場合は処理を止めます。Common（9,211）とInherited（695）は文字として数え、文字体系には数えません。",
        "状態はUAX #31改訂45に従い、推奨・限定使用を現用、除外を歴史的または常用外とします。読み手はCLDR 49の推計で、地域人口×populationPercent×writingPercent（なければ言語または地域のliteracyPercent）を掛け、文字はlikelySubtagsで決めます。日本語は漢字・ひらがな・カタカナ、韓国語はハングルと漢字に数えます。類型、成立年、成立地はWikidataにより、Wikidataに類型のない符号化済み4文字体系は編集判断で分類しました。未符号化の自然文字のISO 15924コード14件で一覧を補います。",
      ] },
      { h: "結果", p: [
        "Unicode 18.0は175の文字体系を収録しています：アブギダ73、アルファベット49、アブジャド24、表語文字13、音節文字12、素性文字4。現用63、歴史的または常用外111で、点字はUAX #31で分類されていません。",
        "推計読み手はラテン文字約39億7000万、漢字約16億8000万、アラビア文字約10億で、言語ごとに一つの文字とすると言語別読み手82億1000万の80.2%です。CLDRに人口があるのは52の文字体系だけで、現用の15文字体系には人口がありません。",
        "漢字は103,352文字でUnicodeの59.8%、ラテン文字は1,653文字です。Unicode 1.1（1993年）には24の文字体系があり、その後の版で最も多く追加したのはUnicode 7.0（2014年）の23で、すべて歴史的または常用外です。2010年以降に85が追加されました。成立地では、符号化済みの59が南アジア生まれです。楔形文字（紀元前3000年ごろ）は2006年、エジプト聖刻文字（紀元前3200年ごろ）は2009年、点字（1824年）は1999年に符号化されました。",
      ] },
      { h: "考察", p: [
        "アブギダが数で上回るのはブラーフミー系が多くの地域文字に分かれたためで、アルファベットが読み手で上回るのはラテン文字のためです。実際の文字はしばしば複数の原理を混ぜており（Coulmas 2003）、日本語の漢字と仮名のように、一つの文字に一つの類型を当てるのは単純化です。",
        "CLDRに人口がある文字体系は、ない文字体系より早くUnicodeに入りました（版の年の中央値は52文字体系で1999年、123文字体系で2014年）。しかし初期の版は各国規格を収録しており、それは大きな人口の文字でもありました。この差は、需要が早い符号化をもたらしたことを示すものではありません。",
      ] },
      { h: "限界", p: [
        "読み手は言語人口と識字率からの推計で、調査ではありません。複数の言語を読む人は複数回数えられます。Wikidataの類型にはばらつきがあり、年代は多くが世紀単位の概数で、符号化済みの7文字体系には成立年がありません。ここでの「文字体系」はUnicodeのScriptプロパティ値なので、フラクトゥールや簡体字などの変種は別に数えません。",
      ] },
      { h: "結論", p: [
        "文字のデジタルな記録は原楔形文字の数字から点字にまで及びますが、読み手は集中しています。三つの文字体系が言語別読み手の5人に4人を占める一方、符号化済みの文字体系の多くは歴史的で、現用でも人口データのないものが少なくありません。",
      ] },
    ],
    figure: "版の年ごとのUnicodeの累積文字体系数（1993〜2026年）と、類型別の符号化済み文字体系数。",
  },
  zh: {
    title: "世界上有多少种书写系统，属于哪些类型，各有多少读者，又各在何时进入 Unicode？175 种已编码文字与 14 种未编码文字",
    abstract: "我们用 DuckDB 统计了 Unicode Character Database 18.0 中的全部文字：175 种文字、172,808 个字符，与 17.0 和 18.0 发布说明中的总数完全一致。按 Wikidata 的类别，有 73 种元音附标文字、49 种全音素文字、24 种辅音音素文字、13 种语素文字、12 种音节文字和 4 种特征文字；UAX #31 将其中 63 种列为现代通用，111 种为历史文字或非日常使用。CLDR 49 的语言人口乘以书写率或识字率，得出拉丁字母约 39.7 亿读者、汉字约 16.8 亿、阿拉伯字母约 10.0 亿，占 82.1 亿语言读者的 80.2%（每人按每种语言计一次的估计）。只有 52 种文字在 CLDR 中有人口数据。仅汉字就占全部已编码字符的 59.8%。Unicode 1.1（1993 年）收录了 24 种文字；2010 年及以后新增 85 种，楔形文字等了约 5,000 年才被编码。",
    keywords: ["书写系统", "Unicode", "CLDR", "Wikidata", "ISO 15924", "类型学", "楔形文字", "盲文", "DuckDB"],
    sections: [
      { h: "引言", p: [
        "文字曾在美索不达米亚、埃及、中国和中美洲多次独立发明（Houston 2004），楔形文字一支源于记账用的陶筹（Schmandt-Besserat 1996）。Daniels 和 Bright（1996）提出了全音素文字、辅音音素文字、元音附标文字、音节文字和语素文字的现代类型学。",
        "本研究以 Unicode 标准作为文字的普查，探讨世界上有多少种书写系统、属于哪些类型、今天各有多少人阅读，以及各自何时进入数字世界。",
      ] },
      { h: "数据与方法", p: [
        "用 DuckDB 把 Unicode Character Database 18.0.0 的 Scripts.txt、DerivedAge.txt 和 PropertyValueAliases.txt 展开为每个字符一行。若去掉 65 个控制字符后的字符数不等于 172,808（18.0 说明）及 17.0 以前的 159,801（17.0 说明），或文字数不等于 17.0 的 172 种加 18.0 新增的 3 种，构建就会停止。Common 和 Inherited 字符（9,211 和 695 个）计为字符，不计为文字。",
        "状态依据 UAX #31 第 45 版：推荐和有限使用的文字为现代通用，排除的文字为历史文字或非日常使用。读者是 CLDR 49 的估计：地区人口 × populationPercent × writingPercent（否则用该语言或该地区的 literacyPercent），文字取自 likelySubtags；日语计入汉字、平假名和片假名，韩语计入谚文和汉字。类型、起源年份和起源地来自 Wikidata；4 种在 Wikidata 中没有类型的已编码文字由编辑判定。另有 14 个未编码自然文字的 ISO 15924 代码补全列表。",
      ] },
      { h: "结果", p: [
        "Unicode 18.0 编码了 175 种文字：73 种元音附标文字、49 种全音素文字、24 种辅音音素文字、13 种语素文字、12 种音节文字和 4 种特征文字。63 种现代通用，111 种为历史文字或非日常使用；UAX #31 未对盲文分类。",
        "拉丁字母约有 39.7 亿估计读者，汉字 16.8 亿，阿拉伯字母 10.0 亿；每种语言只算一种文字时，三者占 82.1 亿语言读者的 80.2%。只有 52 种文字在 CLDR 中有人口数据，15 种现代通用文字没有任何人口数据。",
        "汉字有 103,352 个字符，占 Unicode 的 59.8%；拉丁字母需要 1,653 个。Unicode 1.1（1993 年）收录 24 种文字；此后单版新增最多的是 Unicode 7.0（2014 年）的 23 种，全部为历史文字或非日常使用；2010 年及以后共新增 85 种。按起源地，59 种已编码文字起源于南亚。楔形文字（约公元前 3000 年）于 2006 年编码，埃及圣书字（约公元前 3200 年）于 2009 年，盲文（1824 年）于 1999 年。",
      ] },
      { h: "讨论", p: [
        "元音附标文字在数量上领先，是因为婆罗米家族分化成许多地区文字；全音素文字在读者上领先，则是因为拉丁字母。真实的文字常混合多种原则（Coulmas 2003），如日语兼用汉字和假名，所以每种文字只给一个类型是一种简化。",
        "在 CLDR 中有人口数据的文字比没有的更早进入 Unicode（52 种文字的版本年份中位数为 1999 年，123 种为 2014 年），但早期版本收录的是各国标准，而这些也正是人口众多的文字；这一差异并不说明需求导致了更早的编码。",
      ] },
      { h: "局限", p: [
        "读者人数是根据语言人口和识字率得出的估计，并非调查；读多种语言的人会被计算多次。Wikidata 的类型不均衡，年代多为精确到世纪的约数；7 种已编码文字没有起源年份。这里的“文字”指 Unicode 的 Script 属性值，因此尖角体或简体汉字等变体不单独计算。",
      ] },
      { h: "结论", p: [
        "文字的数字记录如今已从原始楔形文字的数字符号延伸到盲文，但读者高度集中：三种文字覆盖了五分之四的语言读者，而大多数已编码文字是历史文字，许多现行文字也没有任何人口数据。",
      ] },
    ],
    figure: "按版本年份累计的 Unicode 文字数（1993–2026 年），以及各类型已编码文字的数量。",
  },
};
