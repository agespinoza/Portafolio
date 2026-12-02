#!/bin/sh
# Day 015 · downloads into raw/day-015-submarine-cables-osm/ (not versioned). Run from daily-data-lab/.
#   World Bank API (CC BY 4.0, no key) · OpenStreetMap via Overpass (ODbL) · Natural Earth (public domain) · Wikidata (CC0)
# The public Overpass servers are often at capacity: the query is retried with backoff on two instances.
set -eu
R=raw/day-015-submarine-cables-osm; mkdir -p "$R"
UA="daily-data-lab-build/1.0"
B=https://api.worldbank.org/v2
curl -sfS -o "$R/countries.json" "$B/country?format=json&per_page=400"
curl -sfS -o "$R/users.json" "$B/country/all/indicator/IT.NET.USER.ZS?format=json&per_page=20000&date=2019:2024&mrnev=1"
curl -sfS -o "$R/pop.json" "$B/country/all/indicator/SP.POP.TOTL?format=json&per_page=20000&date=2019:2024&mrnev=1"

NE=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
curl -sfS -o "$R/ne_50m.geojson" "$NE/ne_50m_admin_0_countries.geojson"
curl -sfS -o "$R/ne_110m.geojson" "$NE/ne_110m_admin_0_countries.geojson"

# Submarine telecom cables as mapped in OSM (ways and cable relations), with geometry.
Q='[out:json][timeout:180];(way["communication"="line"]["submarine"="yes"];way["communication"="line"]["location"="underwater"];way["telecom"="line"]["location"="underwater"];relation["communication"="line"];);out tags geom;'
ok=""; w=20
for i in 1 2 3 4 5 6; do
  for u in https://overpass-api.de/api/interpreter https://maps.mail.ru/osm/tools/overpass/api/interpreter; do
    code=$(curl -sS -m 200 -o "$R/osm_cables.json" -w "%{http_code}" -A "$UA" --data-urlencode "data=$Q" "$u" || true)
    [ "$code" = 200 ] && { ok=1; break 2; }
    echo "overpass $code $u, retrying"
  done
  sleep $w; w=$((w * 2))
done
[ -n "$ok" ] || { echo "Overpass failed"; exit 1; }

# Wikidata items linked from the OSM cables: service entry (P729), inception (P571), length (P2043).
python3 -I scripts/day-015/wikidata_query.py "$R/osm_cables.json" > "$R/wikidata.rq"
curl -sfS -A "$UA" -H "Accept: application/sparql-results+json" --data-urlencode "query@$R/wikidata.rq" \
  -o "$R/wikidata.json" https://query.wikidata.org/sparql

python3 -I scripts/day-015/build.py
