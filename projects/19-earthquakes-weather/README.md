# Earthquakes and Weather

A live console that puts the latest earthquakes from the US Geological Survey on a 3D relief map of the city you choose, each one at its real depth, beside the weather right now from Open-Meteo. It then checks 30 days of both to see whether earthquakes come with heat, cold or low pressure, puts up to four places side by side, and ranks the countries with the most earthquakes.

Forty cities in 28 earthquake-prone countries are built in, grouped by region (the Americas; Asia and Oceania; Europe, the Middle East and Africa), and the search box finds any place in the world. On a first visit the page opens on a city in the reader’s own time zone, read from the browser; it never asks for a location.

It uses the same night theme, navigation and seven languages as the portfolio's other consoles (English, Spanish, Japanese, Italian, French, Brazilian Portuguese and Simplified Chinese; choose with `?lang=xx`).

## What it shows

| Panel | What it answers |
| --- | --- |
| Key figures | Latest nearby earthquake, earthquakes in 7 days and in 24 hours, the strongest of the week, and the temperature now. |
| 01 3D map | Real relief and sea floor with satellite imagery; every earthquake of the last 30 days within the radius hangs at its USGS depth, coloured by magnitude. Drag to turn, zoom, change the vertical scale, hover for details, click to open the USGS event page. |
| 02 Seismograph strip | The last 7 days as a seismograph: one line per earthquake, taller for stronger. |
| 03 Weather now | Temperature, feels-like, humidity, pressure, wind, rain and a six-day forecast. |
| 04 30-day check | Each earthquake on the hourly temperature line, and the share of earthquakes in cold, mild and hot hours (and low, medium and high pressure) against the share of hours with that weather. |
| 05 Compare places | Up to four places side by side (any of the 40 cities or any place found by search): earthquakes in 30 days and 7 days, the strongest and the latest, beside the temperature, today’s high and low and the humidity. Two bar charts and one sentence say where it shook most and where it is warmest. Counts start at M2.5, M4.0 or M4.5, and a note warns when a place outside the area the USGS covers closely would come out too low. The places are remembered in the browser. |
| 06 Recent earthquakes | Three tabs: near the city (M1+), by country (M2.5+) and worldwide (M4.5+). The by-country tab ranks the 15 countries with the most earthquakes (M4.5+ for a fair comparison, or M2.5+), over 7 or 30 days, with the strongest of each; choosing a country shows “Where it shook most”, by state in the US and Mexico or by nearest town elsewhere, and its list. |
| 07 What the science says | Why weather does not cause earthquakes, why it can seem to, and what to do if it shakes again. |
| 08 Sources | Publisher, use and licence of every source. |

## Data

All data is public and loaded live in the browser. Nothing is stored in this repository, and the page refreshes itself every 5 minutes.

| Source | Used for |
| --- | --- |
| [USGS FDSN event service](https://earthquake.usgs.gov/fdsnws/event/1/) | Earthquakes near the city (M1 and up) and near each compared place, last 30 days |
| [USGS M2.5+ weekly and monthly feeds](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) | Earthquakes by country and around the world, last 7 or 30 days (the monthly feed loads only when the 30-day period is chosen). Countries are read from the USGS place names and named in the reader’s language. Outside the US, small earthquakes can be missing; national seismological services keep the full record. |
| [Open-Meteo forecast API](https://open-meteo.com/en/docs) | Weather now, 30 days of hourly temperature and pressure, six-day forecast, and the weather of each compared place |
| [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api) | City search, for the main city and the comparison |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen, AWS Open Data) | Relief and sea floor for the 3D map |
| [Esri World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9) | Satellite imagery draped on the relief |

## Files

| File | Role |
| --- | --- |
| `index.html` | Page structure, with English text marked for translation |
| `app.js` | City list, data loading, key figures, charts, comparison, country ranking, list and controls |
| `map3d.js` | The 3D map (three.js): terrain from elevation tiles, imagery, earthquakes at depth |
| `i18n.js`, `messages.js` | Language handling and the six translations (country names come from the browser’s `Intl.DisplayNames`) |
| `styles.css` | The consoles' night theme plus this page's pieces |

## How to open it

- On the site: [agespinoza.github.io/Portafolio/projects/19-earthquakes-weather/](https://agespinoza.github.io/Portafolio/projects/19-earthquakes-weather/index.html)
- Locally: the page uses JavaScript modules, so serve the repository root, for example `python3 -m http.server`, and open `http://localhost:8000/projects/19-earthquakes-weather/`. It needs an internet connection and a browser with WebGL for the 3D map; everything else works without WebGL.
