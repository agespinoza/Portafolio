"""Day 015 · step 2: builds data/day-015-water-footprint/day-015.json from the CSVs of parse.py and the World Bank API files.

Joins and aggregates run in DuckDB (CLI, `duckdb -json`); Python only flattens inputs and assembles the JSON.
- products: 46 everyday products chosen by hand (list below, HS codes from the reports), global average water footprint
  in litres per kg (m3/ton = L/kg), green / blue / grey, plus Mexico, USA, Sonora and Arizona for crops.
- animalSystems: world average by production system (grazing, mixed, industrial) for five animal products.
- countries: water footprint of national consumption per capita (Mekonnen & Hoekstra 2011, 1996–2005) joined to World
  Bank regions and the most recent 2015–2024 values of water stress, agricultural share of withdrawals and renewable
  internal freshwater per capita.
"""
import csv, json, pathlib, re, subprocess, unicodedata

R = pathlib.Path("raw/day-015-water-footprint")
OUT = pathlib.Path("data/day-015-water-footprint/day-015.json")

# (id, label, category, source sheet, HS code or description key)
PRODUCTS = [
    ("bread", "Wheat bread", "staples", "crop", "110100a"), ("pasta", "Dry pasta", "staples", "crop", "110100b"),
    ("rice", "Rice, milled", "staples", "crop", "100630"), ("maize", "Maize (corn)", "staples", "crop", "1005"),
    ("potatoes", "Potatoes", "staples", "crop", "070190"), ("sugar", "Refined cane sugar", "staples", "crop", "170199"),
    ("beans", "Dry beans", "staples", "crop", "071333"), ("lentils", "Lentils", "staples", "crop", "071340"),
    ("chickpeas", "Chickpeas", "staples", "crop", "071320"), ("soybeans", "Soybeans", "staples", "crop", "120100"),
    ("soymilk", "Soy milk", "staples", "crop", "120100d"),
    ("tomatoes", "Tomatoes", "produce", "crop", "070200"), ("lettuce", "Lettuce", "produce", "crop", "070511"),
    ("cucumbers", "Cucumbers", "produce", "crop", "070700"), ("onions", "Onions", "produce", "crop", "070310"),
    ("bananas", "Bananas", "produce", "crop", "080300"), ("apples", "Apples", "produce", "crop", "080810"),
    ("oranges", "Oranges", "produce", "crop", "080510"), ("orangejuice", "Orange juice", "produce", "crop", "200919"),
    ("avocados", "Avocados", "produce", "crop", "080440"), ("grapes", "Grapes", "produce", "crop", "080610"),
    ("mangoes", "Mangoes and guavas", "produce", "crop", "080450"),
    ("coffeegreen", "Coffee, green beans", "treats", "crop", "090111"), ("coffee", "Coffee, roasted", "treats", "crop", "090121"),
    ("tea", "Tea", "treats", "crop", "0902"), ("cocoa", "Cocoa beans", "treats", "crop", "180100"),
    ("chocolate", "Chocolate", "treats", "crop", "180500a"), ("beer", "Beer", "treats", "crop", "220300"),
    ("wine", "Wine", "treats", "crop", "220421"), ("almonds", "Almonds, shelled", "treats", "crop", "080212"),
    ("oliveoil", "Olive oil, virgin", "treats", "crop", "150910"),
    ("beef", "Beef, boneless", "animal", "animal", "020130"), ("pork", "Pork", "animal", "animal", "020311"),
    ("mutton", "Sheep meat", "animal", "animal", "020421"), ("goat", "Goat meat", "animal", "animal", "020450"),
    ("poultry", "Chicken and poultry meat", "animal", "animal", "160239"), ("eggs", "Eggs", "animal", "animal", "040700"),
    ("milk", "Milk", "animal", "animal", "040120"), ("butter", "Butter", "animal", "animal", "040510"),
    ("cheese", "Cheese", "animal", "animal", "040690"), ("yogurt", "Yogurt", "animal", "animal", "040310"),
    ("seedcotton", "Seed cotton", "fibre", "crop", "120720a"), ("cottonlint", "Cotton lint", "fibre", "crop", "120720b"),
    ("cottonfabric", "Cotton fabric and finished textiles", "fibre", "crop", "Cotton fabric and finished textiles"),
    ("leather", "Bovine leather", "fibre", "animal", "410410"), ("cottonseedoil", "Cotton-seed oil", "fibre", "crop", "151229"),
]
SYSTEM_PRODUCTS = [("beef", "020130"), ("pork", "020311"), ("poultry", "160239"), ("milk", "040120"), ("eggs", "040700")]
ALIAS = {"Bahamas": "BHS", "Cape Verde": "CPV", "Congo, Dem Republic": "COD", "Congo, Republic": "COG", "Czech Republic": "CZE",
         "East Timor": "TLS", "Egypt": "EGY", "Fiji Islands": "FJI", "Gambia": "GMB", "Iran": "IRN", "Korea, Republic": "KOR",
         "Kyrgyzstan": "KGZ", "Laos": "LAO", "Macedonia": "MKD", "Occ. Palestinian Terr.": "PSE", "Saint Kitts and Nevis": "KNA",
         "Saint Lucia": "LCA", "Saint Vincent/Grenadines": "VCT", "Slovakia": "SVK", "Swaziland": "SWZ", "Syria": "SYR",
         "Turkey": "TUR", "UK": "GBR", "USA": "USA", "Venezuela": "VEN", "Yemen": "YEM"}
WB_IND = {"ER.H2O.FWST.ZS": "waterStress", "ER.H2O.FWAG.ZS": "agriWithdrawalPct", "ER.H2O.FWTL.K3": "withdrawalBm3",
          "ER.H2O.INTR.PC": "renewablePerCap", "SP.POP.TOTL": "population"}

def duck(sql):
    r = subprocess.run(["duckdb", "-no-agent", "-json", "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    out = r.stdout.strip()
    return json.loads(out) if out else []

# ---------- inputs for DuckDB ----------
with open(R / "products_pick.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["id", "label", "category", "sheet", "code", "rank"])
    for i, p in enumerate(PRODUCTS):
        w.writerow(list(p) + [i])
wbc = [c for c in json.load(open(R / "countries.json"))[1] if c["region"]["value"].strip() != "Aggregates"]
with open(R / "wb_countries.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["iso", "name", "region", "income"])
    for c in wbc:
        w.writerow([c["id"], c["name"], c["region"]["value"].strip(), c["incomeLevel"]["value"].strip()])
with open(R / "wb_long.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["iso", "indicator", "year", "value"])
    for ind in WB_IND:
        for r in json.load(open(R / f"wb_{ind}.json"))[1]:
            if r["value"] is not None:
                w.writerow([r["countryiso3code"], WB_IND[ind], r["date"], r["value"]])
norm = lambda s: re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
by_name = {norm(c["name"]): c["id"] for c in wbc}
with open(R / "national_iso.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["country", "iso"])
    for r in csv.DictReader(open(R / "national.csv")):
        n = r["country"]
        w.writerow([n, ALIAS.get(n) or by_name.get(norm(n)) or ("SCG" if n == "Serbia and Montenegro" else "WLD" if n == "World" else "")])

RP = str(R)
products = duck(f"""
WITH pick AS (SELECT * FROM read_csv('{RP}/products_pick.csv', all_varchar=true)),
crop AS (SELECT coalesce(nullif(hs, ''), desc_hs) code, coalesce(nullif(desc_hs, ''), desc_fao) name, place,
           try_cast(green AS DOUBLE) g, try_cast(blue AS DOUBLE) b, try_cast(grey AS DOUBLE) y, "order"
         FROM read_csv('{RP}/crops.csv', all_varchar=true)),
crop1 AS (SELECT * FROM crop QUALIFY row_number() OVER (PARTITION BY code, place ORDER BY "order"::INT) = 1),
anim AS (SELECT hs code, desc_hs name, place, try_cast(green AS DOUBLE) g, try_cast(blue AS DOUBLE) b, try_cast(grey AS DOUBLE) y
         FROM read_csv('{RP}/animals.csv', all_varchar=true) WHERE system = 'Weighted average'),
v AS (SELECT p.id, p.label, p.category, p.sheet, p.code, p.rank::INT rank, c.name, c.place, c.g, c.b, c.y
        FROM pick p JOIN crop1 c ON p.sheet = 'crop' AND c.code = p.code
      UNION ALL
      SELECT p.id, p.label, p.category, p.sheet, p.code, p.rank::INT, a.name, a.place, a.g, a.b, a.y
        FROM pick p JOIN anim a ON p.sheet = 'animal' AND a.code = p.code)
SELECT id, any_value(label) label, any_value(category) category, any_value(sheet) sheet, any_value(code) code, any_value(name) sourceName, min(rank) rank,
  map_from_entries(list({{'k': place, 'v': CASE WHEN g IS NULL AND b IS NULL AND y IS NULL THEN NULL ELSE [round(coalesce(g,0),1), round(coalesce(b,0),1), round(coalesce(y,0),1)] END}} ORDER BY place)) byPlace
FROM v GROUP BY id ORDER BY rank""")
assert len(products) == len(PRODUCTS), [p for p in PRODUCTS if p[0] not in {x["id"] for x in products}]

systems = duck(f"""
SELECT hs code, system, round(sum(try_cast(green AS DOUBLE)),1) g, round(sum(try_cast(blue AS DOUBLE)),1) b, round(sum(try_cast(grey AS DOUBLE)),1) y
FROM read_csv('{RP}/animals.csv', all_varchar=true)
WHERE place = 'World' AND system IN ('Grazing','Mixed','Industrial','Weighted average') AND hs IN ({",".join(f"'{c}'" for _, c in SYSTEM_PRODUCTS)})
GROUP BY ALL ORDER BY code, system""")

countries = duck(f"""
WITH n AS (SELECT * FROM read_csv('{RP}/national.csv')),
iso AS (SELECT * FROM read_csv('{RP}/national_iso.csv', all_varchar=true)),
wbc AS (SELECT * FROM read_csv('{RP}/wb_countries.csv', all_varchar=true)),
wl AS (SELECT iso, indicator, value, year FROM read_csv('{RP}/wb_long.csv', columns={{'iso':'VARCHAR','indicator':'VARCHAR','year':'INT','value':'DOUBLE'}})
       QUALIFY row_number() OVER (PARTITION BY iso, indicator ORDER BY year DESC) = 1),
wp AS (SELECT iso,
         max(value) FILTER (indicator = 'waterStress') waterStress, max(year) FILTER (indicator = 'waterStress') waterStressYear,
         max(value) FILTER (indicator = 'agriWithdrawalPct') agriWithdrawalPct, max(value) FILTER (indicator = 'withdrawalBm3') withdrawalBm3,
         max(value) FILTER (indicator = 'renewablePerCap') renewablePerCap, max(value) FILTER (indicator = 'population') population
       FROM wl GROUP BY iso)
SELECT coalesce(wbc.name, n.country) name, n.country sourceName, iso.iso, coalesce(wbc.region, CASE WHEN iso.iso = 'SCG' THEN 'Europe & Central Asia' END) region, wbc.income,
  round(n.pop_thousands * 1000) pop9605,
  round(n.green, 1) green, round(n.blue, 1) blue, round(n.grey, 1) grey, round(n.total, 1) total,
  round(n.agr_int_green + n.agr_int_blue + n.agr_int_grey + n.agr_ext_green + n.agr_ext_blue + n.agr_ext_grey, 1) agri,
  round(n.ind_int_blue + n.ind_int_grey + n.ind_ext_blue + n.ind_ext_grey, 1) industrial,
  round(n.dom_blue + n.dom_grey, 1) domestic,
  round(100 * (n.ext_green + n.ext_blue + n.ext_grey) / n.total, 1) externalPct,
  round(wp.waterStress, 1) waterStress, wp.waterStressYear, round(wp.agriWithdrawalPct, 1) agriWithdrawalPct,
  round(wp.withdrawalBm3, 2) withdrawalBm3, round(wp.renewablePerCap) renewablePerCap, wp.population population
FROM n JOIN iso ON iso.country = n.country LEFT JOIN wbc ON wbc.iso = iso.iso LEFT JOIN wp ON wp.iso = iso.iso
ORDER BY n.country""")
world = next(c for c in countries if c["iso"] == "WLD")
countries = [c for c in countries if c["iso"] != "WLD"]
assert all(c["iso"] for c in countries), [c["name"] for c in countries if not c["iso"]]

# Check: the population-weighted mean of the country rows reproduces the published world value (1,385 m3/cap/yr).
wmean = sum(c["total"] * c["pop9605"] for c in countries) / sum(c["pop9605"] for c in countries)

# Global shares quoted in the PNAS abstract (Hoekstra & Mekonnen 2012); checked against the abstract text.
pnas = {"globalGm3": 9087, "green": 74, "blue": 11, "grey": 15, "agriculture": 92, "export": 20, "cereals": 27, "meat": 22, "milk": 7}

out = {
    "capturedAt": "2026-12-02",
    "period": "1996–2005",
    "products": [{k: p[k] for k in ("id", "label", "category", "sheet", "code", "sourceName")} | {"byPlace": {k: v for k, v in p["byPlace"].items() if v and sum(v) > 0}} for p in products],
    "systems": [{"product": next(i for i, c in SYSTEM_PRODUCTS if c == s["code"]), "system": s["system"], "wf": [s["g"], s["b"], s["y"]]} for s in systems],
    "world": {k: world[k] for k in ("green", "blue", "grey", "total", "agri", "industrial", "domestic", "externalPct", "pop9605")},
    "pnas": pnas,
    "countries": countries,
    "checks": {"products": len(products), "countries": len(countries), "worldTotal": world["total"], "popWeightedMean": round(wmean, 1),
               "countriesWithStress": sum(1 for c in countries if c["waterStress"] is not None)},
}
OUT.parent.mkdir(parents=True, exist_ok=True)
json.dump(out, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
print(json.dumps(out["checks"]), OUT.stat().st_size, "bytes")
