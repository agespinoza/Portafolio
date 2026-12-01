#!/bin/sh
# Day 014 · World Bank API (CC BY 4.0, no key) into raw/day-014-submarine-cables/ (not versioned). Run from daily-data-lab/.
set -eu
R=raw/day-014-submarine-cables; mkdir -p "$R"
B=https://api.worldbank.org/v2
curl -sfS -o "$R/countries.json" "$B/country?format=json&per_page=400"
curl -sfS -o "$R/users.json" "$B/country/all/indicator/IT.NET.USER.ZS?format=json&per_page=20000&date=2019:2024&mrnev=1"
curl -sfS -o "$R/pop.json" "$B/country/all/indicator/SP.POP.TOTL?format=json&per_page=20000&date=2019:2024&mrnev=1"
python3 -I scripts/day-014/build.py
