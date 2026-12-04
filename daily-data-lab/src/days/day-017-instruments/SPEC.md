# Día 017 · Where do the world's musical instruments come from, and what are they made of?

Modo: COMPLETO (viernes) · fecha 2026-12-04 · tema: Music

## Enfoque
Organología y etnomusicología (con acústica musical). Tres preguntas:
1. ¿Los materiales de los instrumentos siguen al entorno de cada región (bambú, barro, piel, calabaza)?
2. ¿Qué familias de Hornbostel–Sachs (idiófonos, membranófonos, cordófonos, aerófonos) dominan en cada región, y cómo se produce el sonido?
3. ¿Qué tan representativa del mundo es una colección de museo (quién donó, cuándo se hicieron, de quién se recuerda el nombre)?

## Generalización
Del didyeridú, la kora, el shamisen y el charango → los 5,009 instrumentos del Departamento de Instrumentos Musicales del Met, de 118 países y áreas. Caso destacado: México (127 instrumentos, 77% de barro: flautas de Colima de ~200 a. C., silbatos aztecas, un charango mexicano de 1875), Sonora (raspa probablemente seri) y Arizona (violines apaches, tambores hopi). El país del lector se resalta en el globo, el ranking, la tabla y un KPI.

## KPIs (8)
Instrumentos (5,009) · de la donación Crosby Brown (64%) · hechos en el siglo XIX (67%) · el más antiguo (1580 a. C., crótalos egipcios) · fabricante con nombre (44% occidente · 6% resto) · aerófonos (40%) · madera mencionada (59%) · tu país.

## Fuentes y licencias
- The Metropolitan Museum of Art, Open Access (`MetObjects.csv`, github.com/metmuseum/openaccess, último commit 2026-11-30, descargado 2026-12-04): CC0.
- The Met Collection API (collectionapi.metmuseum.org): CC0; CORS abierto; se llama solo para el objeto que el lector elige (bloquea descargas masivas tras ~90 peticiones).
- Natural Earth 1:110m (dominio público) y regiones del Banco Mundial (CC BY 4.0) vía `src/lib`.
- Descartado: Wikidata para usos ceremoniales (los elementos UNESCO no están modelados de forma consultable; solo 212 de 2,398 tipos de instrumento tienen país).

## Referencias
1. von Hornbostel & Sachs (1961, orig. 1914), Galpin Society Journal 14 — 10.2307/842168
2. Conard, Malina & Münzel (2009), Nature 460 — 10.1038/nature08169 (flautas de hueso y marfil, > 35,000 años)
3. Zhang et al. (1999), Nature 401 — 10.1038/43865 (flautas de Jiahu; solo se cita el título)
4. Tarnopolsky et al. (2005), Nature 436 — 10.1038/43639a (tracto vocal y didyeridú; solo se cita el título)
5. Savage et al. (2015), PNAS 112 — 10.1073/pnas.1414495112 (universales estadísticos en 9 regiones)
6. Mehr et al. (2019), Science 366 — 10.1126/science.aax0868 (música en todas las sociedades; cuidado infantil, curación, baile, amor)

## Modelo de datos
- `data/day-017-instruments/day-017.json` (≈ 42 KB, incluido en la página): `meta`, `regions[]` (familias, sonidos, materiales, con nombre, Crosby, año mediano), `countries[]` (ISO3, familias, materiales, el más antiguo, tipos más comunes), `eras[]`, `accYears[]`, `oldest[]`, `featured[]`.
- `public/data/instruments/objects.json` (≈ 280 KB, se pide al abrir la página): `[id, nombre, cultura, iso3, año, familia, sonido, bitmask de materiales, banderas]`.

## Gráficos
| Id | Gráfico | Pregunta que responde |
|---|---|---|
| A | Globo 3D por país (CountryMap) + 10 instrumentos destacados | ¿De dónde vienen? |
| B | Barras 100% familias por región | ¿Qué vibra en cada región? |
| C | Dona de familias | ¿Cuánto pesa cada familia? |
| D | Barras: cómo se produce el sonido | Acústica: cuerda pulsada, frotada, labios, lengüeta, filo… |
| E | Barras: materiales | ¿De qué están hechos? |
| F | Barras: un material por región (selector) | ¿El material sigue al entorno? |
| G | Barras: fabricante con nombre por región (IC 95%) | Sesgo de documentación |
| H | Barras apiladas por época | Antigüedad |
| I | Los 10 más antiguos | ¿Qué tan viejos? |
| J | Top 20 países (MEX/USA/tu país fijados) | Ranking |
| K | Línea: adquisiciones cada 5 años | El peso de 1889 |
| — | Galería en vivo desde la API del Met | Didyeridú, kora, shamisen, charango y ejemplos de México–Sonora–Arizona |
| — | Tabla de países (DataTable) | Todas las filas, fijados MEX/USA |
| — | Tabla de los 5,009 instrumentos (DataTable, carga bajo demanda) | Buscar cualquier instrumento y abrir su ficha |

## Modo familia (3 datos)
1. Casi dos de cada tres instrumentos del Met los regaló una sola señora, Mary Elizabeth Brown, en 1889.
2. Los instrumentos se hacen con lo que hay cerca: bambú en Asia, barro en México y Perú, piel en África y Medio Oriente.
3. El charango de los Andes lleva caparazón de armadillo, y el Met tiene uno hecho en México en 1875.

## Backlog
- [x] Pipeline de datos (#60) · [x] Tablero (#61) · [x] API en vivo del Met (#62) · [x] Investigación, idiomas, previews, insight (#63)
- [ ] Comparar con otras colecciones abiertas (MIMO, Smithsonian).
- [ ] Capa acústica (rango de altura, intensidad) de un dataset abierto.
- [ ] Bosque y clima por país para probar la hipótesis de materiales.
