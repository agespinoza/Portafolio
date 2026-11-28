# Mexicali Earthquakes and Weather

A single HTML page, in Spanish ("Temblores y clima"), that puts live earthquakes and live weather side by side for Mexicali, Baja California. Eight cities are built in, and the search box finds any city in the world.

## What it shows

| Section | What it answers |
| --- | --- |
| Latest nearby earthquake | Magnitude, place, time, distance and depth of the latest earthquake in the chosen radius (100, 250 or 500 km), counts for the last 24 hours and 7 days, and a seismograph-style strip of the past week. |
| Weather now | Temperature, feels-like, humidity, pressure, wind and rain, plus a six-day forecast. |
| Does the weather have anything to do with earthquakes? | Places each earthquake from the last 30 days on the hourly temperature line, and compares the share of earthquakes in cold, mild and hot hours (and low, medium and high pressure) with the share of hours in each band. Explains why weather does not cause earthquakes and why it can look as if it does. |
| Recent earthquakes | A list for the chosen city, Mexico, the United States, or the world (M4.5+) over the last 7 days, with links to each USGS event page. |
| If it shakes again | Basic safety steps and official sources. |

The page refreshes itself every 5 minutes. It saves the chosen city and radius in the browser.

## Data

All data is public and loaded live from the browser. Nothing is stored in this repository.

| Source | Used for |
| --- | --- |
| [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/fdsnws/event/1/): FDSN event query and the [M2.5+ weekly feed](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) | Earthquakes near the city (30 days, M1+) and across the world (7 days, M2.5+) |
| [Open-Meteo](https://open-meteo.com/) forecast API | Current weather, 30 past days of hourly temperature and pressure, and the six-day forecast |
| [Open-Meteo](https://open-meteo.com/en/docs/geocoding-api) geocoding API | The city search |

## How to open it

- On the site: [agespinoza.github.io/Portafolio/projects/19-mexicali-quake-weather/](https://agespinoza.github.io/Portafolio/projects/19-mexicali-quake-weather/index.html)
- Locally: open `index.html` in Chrome, Edge, Safari or Firefox. It needs an internet connection and no build or server.
