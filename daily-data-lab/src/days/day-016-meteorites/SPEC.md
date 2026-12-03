# Día 016 · ¿Dónde caen los meteoritos y dónde se encuentran?

Modo: SENCILLO (jueves) · fecha 2026-12-03 · tema: ciencias planetarias

## Enfoque
Disciplina: meteorítica (ciencias planetarias). Tres preguntas de investigación:
1. ¿Dónde se recuperan los meteoritos y cuánto pesan la Antártida y los desiertos cálidos en el catálogo?
2. ¿Los meteoritos hallados representan a los que caen (composición y masa), o el lugar de búsqueda sesga la muestra?
3. ¿Con qué frecuencia caen, y cuánto de esa frecuencia observada depende de dónde vive la gente?

## Generalización
Caso → todos los casos: de un meteorito famoso (Allende, Chihuahua, 1969) a los 45,641 meteoritos válidos del catálogo, asignados a 124 países y zonas. Caso destacado: México, Estados Unidos y el país del visitante (`highlightSet`), más el recuadro Sonora–Arizona (139 meteoritos; el mayor, Cañón del Diablo, 30 t) como ejemplo resuelto.

## KPIs (5)
| KPI | Valor | Fuente |
|---|---|---|
| Meteoritos conocidos | 45,641 (1,107 caídas, 44,534 hallazgos) | NASA Meteorite Landings |
| Hallados en la Antártida | 67% (30,785) | cálculo propio |
| Hallados en desiertos cálidos | 25% (11,271) | cálculo propio (aproximación por país) |
| Caídas presenciadas al año | 5.9 (353 en 1950–2009) | cálculo propio |
| Tu país | conteo, caídas y el más pesado | cálculo propio |

## Fuentes y licencias
| Institución | URL | Licencia | Descarga |
|---|---|---|---|
| NASA (datos de The Meteoritical Society) | https://data.nasa.gov/dataset/meteorite-landings (CSV: https://data.nasa.gov/docs/legacy/meteorite_landings/Meteorite_Landings.csv) | acceso público; licencia no especificada en el registro | 2026-12-03 |
| Natural Earth | https://www.naturalearthdata.com/ (ya en `src/lib/world.json`) | dominio público | — |
| Banco Mundial | API v2: países, AG.LND.TOTL.K2, SP.POP.TOTL | CC BY 4.0 | 2026-12-03 |

## Referencias (DOI verificados en Crossref, volumen y páginas incluidos; resúmenes leídos)
1. Halliday, Blackwell & Griffin (1989). Meteoritics 24(3), 173–178. 10.1111/j.1945-5100.1989.tb00959.x
2. Bland et al. (1996). MNRAS 283(2), 551–565. 10.1093/mnras/283.2.551
3. Hutzler et al. (2016). Meteoritics & Planetary Science 51(3), 468–482. 10.1111/maps.12607
4. Evatt et al. (2020). Geology 48(7), 683–687. 10.1130/G46733.1
5. Tollenaar et al. (2022). Science Advances 8(4), eabj8138. 10.1126/sciadv.abj8138

Harvey (2003) se descartó: no se pudo leer el resumen.

## Modelo de datos
`data/day-016-meteorites/day-016.json` (≈ 125 KB), generado por `scripts/day-016/build.mjs`:
- `meta`: registros, válidos, reliquias, caídas, hallazgos, cobertura de coordenadas/masa/año, cómo se ubicó cada fila, superficie terrestre del Banco Mundial.
- `settings[]`: caídas y hallazgos por entorno (Antártida, desiertos cálidos, otros, desconocido).
- `groups[]`: 8 grupos de composición con conteos, kg de caídas y hallazgos, y hallazgos por entorno.
- `hShare`: condritas H entre ordinarias (caídas, Antártida, desierto, otros).
- `massBins[]`, `medianMass`, `fallsByDecade[]`, `findsByYear[]`.
- `countries[]`: 124 países y zonas con conteos, masa, el más pesado, grupos, superficie, población, densidad, caídas por millón de km².
- `cells[]`: celdas de 2° `[lon, lat, caídas, hallazgos, entorno, iso3, el más pesado]` para el globo.
- `heaviest[]` (25), `showcase[]` (12 famosos), `sonoraArizona[]`.

Asignación de lugar: coordenadas → país con `scripts/lib/geo.mjs` (nuevo, compartido; ≤ 250 km a la costa); sin coordenadas → país del prefijo del nombre si ≥ 95% de las filas con el mismo prefijo coinciden, o lista de campos de hielo antárticos; Northwest Africa y Sahara → desierto, país desconocido.

## Gráficos
| Id | Gráfico | Pregunta que responde |
|---|---|---|
| A | Globo 3D, celdas de 2° por entorno + famosos | ¿Dónde se recuperan? |
| B | Barras apiladas por entorno | ¿Cuánto aportan hielo y arena? |
| C | Top 20 países (con fijos) | ¿Qué países tienen más? |
| D | Dona de composición | ¿De qué están hechos? |
| E | Masa por grupo | ¿Quién carga el peso? |
| F | Composición 100% por forma de recuperación | ¿La muestra está sesgada? |
| G | Histograma de masa | ¿Qué tamaño tienen? |
| H | Caídas por década | ¿Con qué frecuencia caen? |
| I | Hallazgos por año y entorno | ¿Cuándo empezaron las campañas? |
| J | Los 20 más pesados | ¿Cuáles son los gigantes? |
| K | % de condritas H | ¿Se cumple Hutzler et al. 2016? |
| L | Dispersión caídas/km² vs. densidad | ¿Las caídas siguen a la gente? |
| — | Tabla de países (buscar, filtrar, ordenar, páginas, fijos) | Todos los países |

## Modo familia (3 datos)
1. Dos de cada tres meteoritos conocidos se recogieron sobre el hielo de la Antártida, y nadie los vio caer.
2. Los meteoritos de hierro son solo el 2.3% de las piedras, pero el 85% del peso registrado.
3. Cada año se ven caer y se guardan unos 6 meteoritos; uno famoso, Allende, cayó en Chihuahua en 1969.

## Backlog
- [x] Sprint 1 · Datos: NASA + Natural Earth + Banco Mundial → day-016.json
- [x] Sprint 1 · Tablero: filtros, 5 KPI, globo, 11 gráficos, tabla
- [x] Sprint 1 · Investigación, traducciones, vistas previas, insight entre días
- [ ] Siguiente: actualizar con la Meteoritical Bulletin Database actual (después de 2013) cuando haya exportación con términos claros
- [ ] Siguiente: emparejar fragmentos de una misma caída
- [ ] Siguiente: máscara de desiertos con datos climáticos
- [ ] En espera: bolas de fuego de CNEOS (NASA/JPL) para medir la frecuencia sin sesgo de observadores; licencia de datos sin especificar (la política de JPL solo cubre imágenes, revisada 2026-12-03)
