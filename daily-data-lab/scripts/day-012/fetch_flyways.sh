#!/bin/sh
# Day 012 · US Fish and Wildlife Service administrative waterfowl flyway boundaries (Atlantic, Mississippi, Central,
# Pacific), as GeoJSON in WGS 84, simplified on the server (0.05° tolerance, two decimals). US federal data, public
# domain; ArcGIS item 857fe0c9f3fc4e848e905fb24c487d36. Run from daily-data-lab/.
set -e
mkdir -p raw/day-012-birds
curl -sf "https://services.arcgis.com/QVENGdaPbd4LUkLV/arcgis/rest/services/FWS_HQ_MB_Waterfowl_Flyway_Boundaries/FeatureServer/0/query?where=1%3D1&outFields=NAME&outSR=4326&maxAllowableOffset=0.05&geometryPrecision=2&f=geojson" \
  -o raw/day-012-birds/usfws_flyways.geojson
curl -sf "https://www.arcgis.com/sharing/rest/content/items/857fe0c9f3fc4e848e905fb24c487d36?f=json" -o raw/day-012-birds/usfws_flyways_item.json
