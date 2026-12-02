# Día 015 · La huella hídrica: el agua invisible detrás de lo que comemos y vestimos

Modo: **SIMPLE** (miércoles 2 de diciembre de 2026). Un JSON precalculado, 5 KPIs, gráficas simples, sin mapas ni APIs en vivo.

## Enfoque
Disciplina: hidrología y evaluación de huella hídrica (Water Footprint Assessment). Preguntas:
1. ¿Cuánta agua hay detrás de un kilo de cada producto cotidiano, y de qué tipo (verde, azul, gris)?
2. ¿Cuánta agua "consume" cada persona según su país, y cuánta viene de fuera (agua virtual importada)?
3. ¿La huella por persona se relaciona con el estrés hídrico del país?

## Generalización
De "el café y los jeans" a **46 productos cotidianos** (alimentos básicos, frutas y verduras, bebidas y gustos, productos animales, fibras) y a **174 países** con huella de consumo por persona. Caso destacado: **México y Estados Unidos**, y **Sonora y Arizona** (columnas subnacionales de Mekonnen y Hoekstra 2010).

## KPIs (5)
| KPI | Valor | Fuente |
|---|---|---|
| Huella media mundial por persona | 1,385 m³/año ≈ 3,795 L/día | Report 50, Apéndice VIII (fila World); PNAS 2012 |
| México por persona | 1,978 m³/año; 42.5% externa | Report 50, Apéndice VIII |
| Estados Unidos por persona | 2,842 m³/año | Report 50; PNAS 2012 |
| Parte agrícola de la huella mundial | 92% | Resumen de Hoekstra y Mekonnen 2012 (PNAS) |
| Producto con mayor huella en el filtro | p. ej. café tostado 18,925 L/kg | Report 47, Apéndice II |

## Fuentes y licencias
| Institución | Datos | Licencia |
|---|---|---|
| 4TU.ResearchData (Mekonnen y Hoekstra) | Report 47 Apéndice II (cultivos, m³/t), DOI 10.4121/uuid:dc22b665-8c86-4ab4-b3ed-d4eb084b4c6e | 4TU General Terms of Use: atribución, uso no comercial |
| 4TU.ResearchData | Report 48 Apéndice V (productos animales), DOI 10.4121/uuid:a1103d8b-765a-42ac-98a3-23a43a4fd122 | ídem |
| 4TU.ResearchData | Report 50 Apéndices VIII–IX (consumo nacional), DOI 10.4121/uuid:b545019e-0336-4593-8d24-bf6be697c971 | ídem |
| Banco Mundial (WDI, vía API sin llave) | ER.H2O.FWST.ZS, ER.H2O.FWAG.ZS, ER.H2O.FWTL.K3, ER.H2O.INTR.PC, SP.POP.TOTL, regiones | CC BY 4.0 |

## Referencias (DOI verificados en Crossref y doi.org, resúmenes leídos)
- Hoekstra, A. Y., y Mekonnen, M. M. (2012). The water footprint of humanity. *PNAS* 109(9), 3232–3237. 10.1073/pnas.1109936109
- Mekonnen, M. M., y Hoekstra, A. Y. (2011). The green, blue and grey water footprint of crops and derived crop products. *HESS* 15, 1577–1600. 10.5194/hess-15-1577-2011
- Mekonnen, M. M., y Hoekstra, A. Y. (2012). A global assessment of the water footprint of farm animal products. *Ecosystems* 15, 401–415. 10.1007/s10021-011-9517-8
- Chapagain, A. K., Hoekstra, A. Y., Savenije, H. H. G., y Gautam, R. (2006). The water footprint of cotton consumption. *Ecological Economics* 60(1), 186–203. 10.1016/j.ecolecon.2005.11.027

## Modelo de datos (`data/day-015-water-footprint/day-015.json`)
- `products[]`: id, etiqueta, categoría (staples, produce, treats, animal, fibre), código HS, `byPlace` {World, Mexico, USA, Sonora, Arizona} → [verde, azul, gris] en L/kg (m³/t = L/kg).
- `systems[]`: producto animal × sistema (pastoreo, mixto, industrial, promedio) → [verde, azul, gris].
- `countries[]`: nombre, ISO3, región BM, población 1996–2005, verde/azul/gris/total (m³/persona/año), agrícola/industrial/doméstica, % externo, estrés hídrico, % de extracciones agrícolas, renovables por persona.
- `world`, `pnas`, `checks`.

## Gráficas
| # | Gráfica | Datos |
|---|---|---|
| A | Litros por kilo de cada producto (verde/azul/gris) | products, filtro de categoría |
| B | De la planta al producto: café, cacao, algodón | products (cadenas) |
| C | Carne y lácteos por sistema de producción | systems |
| D | México, EUA, Sonora y Arizona frente al promedio mundial | products.byPlace |
| E | Colores de la huella mundial (verde, azul, gris) | world |
| F | Agrícola, industrial y doméstica | world |
| G | Top 20 países por huella por persona | countries, filtro de región |
| H | Distribución de la huella por persona | countries |
| I | Huella por persona frente a estrés hídrico | countries + Banco Mundial |
| J | Tabla ordenable de países | countries |

## Modo familia (3 datos)
1. Un kilo de café tostado lleva 18,925 litros de agua; un kilo de jitomate, 214.
2. Cada persona en el mundo usa en promedio unos 3,795 litros al día, casi todo escondido en su comida.
3. Un kilo de tela de algodón necesita 9,982 litros; en Sonora el algodón usa sobre todo agua de riego (azul).

## Backlog (Sprint 1)
- [x] Datos: 4TU + Banco Mundial → parse.py (openpyxl/xlrd) → DuckDB → day-015.json
- [x] Tablero: filtro, 5 KPIs, 9 gráficas, tabla, modo familia, pie con atribuciones
- [x] Bloques de investigación, artículo, traducciones, Excel, vistas previas, conexión entre días
