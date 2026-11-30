#!/bin/sh
# Day 013 · downloads the raw files into raw/day-013-scripts/ (not versioned). Run from daily-data-lab/.
#   Unicode Character Database 18.0 (Unicode License v3): Scripts, DerivedAge, PropertyValueAliases, Blocks
#   Unicode release notes (17.0 and 18.0) and publication dates: the checks on the totals and the year of each version
#   UAX #31 (Unicode Identifiers and Syntax), tables 4, 5 and 7: excluded, recommended and limited-use scripts
#   ISO 15924 registry (Unicode, registration authority): unencoded script codes
#   CLDR 49 (Unicode License v3): supplementalData.xml, likelySubtags.xml, scriptMetadata.txt
#   Wikidata SPARQL (CC0): scripts/day-013/wikidata.rq
set -eu
R=raw/day-013-scripts; mkdir -p "$R"; cd "$R"
UCD=https://www.unicode.org/Public/18.0.0/ucd
for f in Scripts.txt DerivedAge.txt PropertyValueAliases.txt Blocks.txt; do curl -sfS -o "$f" "$UCD/$f"; done
curl -sfS -o u18.html https://www.unicode.org/versions/Unicode18.0.0/
curl -sfS -o u17.html https://www.unicode.org/versions/Unicode17.0.0/
curl -sfS -o pubdates.html https://www.unicode.org/history/publicationdates.html
curl -sfS -o tr31.html https://www.unicode.org/reports/tr31/
curl -sfS -o iso15924.txt https://www.unicode.org/iso15924/iso15924.txt
CLDR=https://raw.githubusercontent.com/unicode-org/cldr/release-49/common
curl -sfS -o supplementalData.xml "$CLDR/supplemental/supplementalData.xml"
curl -sfS -o likelySubtags.xml "$CLDR/supplemental/likelySubtags.xml"
curl -sfS -o scriptMetadata.txt "$CLDR/properties/scriptMetadata.txt"
curl -sfS -G https://query.wikidata.org/sparql --data-urlencode "query@../../scripts/day-013/wikidata.rq" \
  -H "Accept: application/sparql-results+json" -H "User-Agent: daily-data-lab/1.0 (public portfolio; aggregates only)" -o wikidata.json
echo "fetched $(ls | wc -l) files"
curl -sfS -G https://query.wikidata.org/sparql --data-urlencode "query@../../scripts/day-013/wikidata_types.rq" \
  -H "Accept: application/sparql-results+json" -H "User-Agent: daily-data-lab/1.0 (public portfolio; aggregates only)" -o wikidata_types.json
cd ../.. && python3 -I scripts/day-013/wd_dates.py
