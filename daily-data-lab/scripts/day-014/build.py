"""Day 014 · joins World Bank country metadata, internet users (IT.NET.USER.ZS) and population (SP.POP.TOTL).
Keeps real countries only (aggregates removed) and the most recent value published for 2019-2024."""
import json, pathlib

R = pathlib.Path("raw/day-014-submarine-cables")
load = lambda n: json.load(open(R / n))[1]
users = {r["countryiso3code"]: r for r in load("users.json") if r["value"] is not None and int(r["date"]) >= 2019}
pop = {r["countryiso3code"]: r for r in load("pop.json") if r["value"] is not None}
rows = []
for c in load("countries.json"):
    region = c["region"]["value"].strip()
    if region == "Aggregates" or c["id"] not in users or c["id"] not in pop:
        continue
    rows.append({
        "iso": c["id"], "country": c["name"], "region": region,
        "internetUsers": round(users[c["id"]]["value"], 1), "usersYear": int(users[c["id"]]["date"]),
        "population": int(pop[c["id"]]["value"]), "popYear": int(pop[c["id"]]["date"]),
    })
rows.sort(key=lambda r: r["country"])
out = {"source": "World Bank Open Data (CC BY 4.0): IT.NET.USER.ZS, SP.POP.TOTL, country metadata", "countries": rows}
json.dump(out, open("data/day-014-submarine-cables/day-014.json", "w"), ensure_ascii=False, indent=1)
print(len(rows), "countries")
