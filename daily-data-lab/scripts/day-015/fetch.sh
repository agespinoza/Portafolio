#!/bin/sh
# Day 015 · downloads into raw/day-015-water-footprint/ (not versioned). Run from daily-data-lab/.
#   4TU.ResearchData (Mekonnen & Hoekstra, 1996–2005; 4TU General Terms of Use: attribution, non-commercial)
#   World Bank API (CC BY 4.0, no key): freshwater withdrawals, water stress, renewable resources, population, regions
set -eu
R=raw/day-015-water-footprint; mkdir -p "$R"
F=https://data.4tu.nl/file
curl -sfSL -o "$R/Report47-Appendix-II.xlsx" "$F/a8d1b398-853e-46e2-b0d1-83dfc424153c/8ae42612-590b-4697-8d31-9616db9b17e3"   # crops, m3/ton (≈ 32 MB)
curl -sfSL -o "$R/Report48-Appendix-V.xlsx" "$F/37031c95-23e0-4449-9eaf-3eee6628f8c9/bd1ca4dd-5250-40b9-87f2-e9d55f551944"     # animal products, m3/ton
curl -sfSL -o "$R/Report50-Appendix-VIIIIX.xls" "$F/6e36489f-e779-4526-9b05-aba6edd74ca2/28f70685-9c7c-4ea7-ab9a-f78371c0c186" # consumption, m3/cap/yr

B=https://api.worldbank.org/v2
curl -sfS -o "$R/countries.json" "$B/country?format=json&per_page=400"
for ind in ER.H2O.FWST.ZS ER.H2O.FWAG.ZS ER.H2O.FWTL.K3 ER.H2O.INTR.PC SP.POP.TOTL; do
  curl -sfS -o "$R/wb_$ind.json" "$B/country/all/indicator/$ind?format=json&per_page=20000&date=2015:2024&mrnev=1"
done
