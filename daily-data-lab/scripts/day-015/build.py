"""Day 015 · builds data/day-015-submarine-cables-osm/day-015.json from raw/day-015-submarine-cables-osm/ (see fetch.sh).

Inputs: World Bank country metadata, IT.NET.USER.ZS and SP.POP.TOTL (most recent value 2019-2024); OpenStreetMap
submarine telecom cables (Overpass, ODbL); Natural Earth admin-0 countries 1:50m (assigning landings) and 1:110m (the
static map); Wikidata service-entry / inception years of the cables OSM links to.

Method (OSM is volunteer-mapped and incomplete, so every OSM number is "as mapped in OSM", not an official count):
- cables: ways tagged communication=line (or telecom=line) under water; power cables are dropped. Ways are grouped into one
  cable by their wikidata tag, else by the cable relation they belong to, else by exact name; unnamed ways stay alone.
- mapped length: geodesic (haversine) length of each cable's ways, summed.
- landing points: way endpoints within LAND_KM of a Natural Earth 1:50m country (or inside it), merged when closer than
  MERGE_KM; each takes the country of the nearest polygon. Endpoints farther out at sea are joints between segments.
- year in service: Wikidata P729 (service entry), else P571 (inception), else the OSM start_date tag.
"""
import json, math, pathlib, re

R = pathlib.Path("raw/day-015-submarine-cables-osm")
OUT = pathlib.Path("data/day-015-submarine-cables-osm/day-015.json")
LAND_KM, MERGE_KM = 3.0, 1.0
load = lambda n: json.load(open(R / n))


def hav(a, b):
    (lon1, lat1), (lon2, lat2) = a, b
    p1, p2 = math.radians(lat1), math.radians(lat2)
    h = math.sin((p2 - p1) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(lon2 - lon1) / 2) ** 2
    return 2 * 6371.0088 * math.asin(math.sqrt(h))


# ---------- World Bank ----------
wb = lambda n: load(n)[1]
users = {r["countryiso3code"]: r for r in wb("users.json") if r["value"] is not None and int(r["date"]) >= 2019}
pop = {r["countryiso3code"]: r for r in wb("pop.json") if r["value"] is not None}
meta = {c["id"]: c for c in wb("countries.json") if c["region"]["value"].strip() != "Aggregates"}

# ---------- Natural Earth ----------
def iso_of(p):
    for k in ("ISO_A3_EH", "ISO_A3", "ADM0_A3"):
        if p.get(k) and p[k] != "-99":
            return p[k]
    return None

def polys(feature):
    g = feature["geometry"]
    return [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]

NE50 = []  # (iso, name, rings, bbox)
for f in load("ne_50m.geojson")["features"]:
    iso = iso_of(f["properties"])
    if not iso:
        continue
    for poly in polys(f):
        xs = [x for x, _ in poly[0]]; ys = [y for _, y in poly[0]]
        NE50.append((iso, f["properties"]["NAME"], poly, (min(xs), min(ys), max(xs), max(ys))))
NE_NAME = {iso: name for iso, name, _, _ in NE50}

def inside(pt, ring):
    x, y = pt; c = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c

def seg_km(pt, a, b):
    k = math.cos(math.radians(pt[1]))
    px, py = pt[0] * k * 111.32, pt[1] * 110.57
    ax, ay, bx, by = a[0] * k * 111.32, a[1] * 110.57, b[0] * k * 111.32, b[1] * 110.57
    dx, dy = bx - ax, by - ay
    t = 0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)

def nearest_country(pt):
    best = (math.inf, None)
    pad = 0.1
    for iso, _, poly, (x0, y0, x1, y1) in NE50:
        if not (x0 - pad <= pt[0] <= x1 + pad and y0 - pad <= pt[1] <= y1 + pad):
            continue
        if inside(pt, poly[0]) and not any(inside(pt, h) for h in poly[1:]):
            return 0.0, iso
        for ring in poly:
            for a, b in zip(ring, ring[1:]):
                d = seg_km(pt, a, b)
                if d < best[0]:
                    best = (d, iso)
    return best

# ---------- OSM cables ----------
osm = load("osm_cables.json")
els = osm["elements"]
ways = {e["id"]: e for e in els if e["type"] == "way"}
rel_of = {}
for r in (e for e in els if e["type"] == "relation"):
    key = r["tags"].get("wikidata") or "rel:" + (r["tags"].get("name") or str(r["id"]))
    for m in r.get("members", []):
        if m["type"] == "way":
            rel_of[m["ref"]] = (key, r["tags"].get("name"))
            if m["ref"] not in ways and m.get("geometry"):  # member way not matched by the way filters
                ways[m["ref"]] = {"id": m["ref"], "type": "way", "tags": {"communication": "line"}, "geometry": m["geometry"]}

def is_power(t):
    cat = t.get("seamark:cable_submarine:category", "")
    return "power" in t or cat == "power"

wd = {}
for b in load("wikidata.json")["results"]["bindings"]:
    q = b["item"]["value"].rsplit("/", 1)[1]
    year = lambda k: int(b[k]["value"][:4]) if k in b and re.match(r"\d{4}", b[k]["value"]) else None
    wd[q] = {"label": b["itemLabel"]["value"], "service": year("service"), "inception": year("inception"),
             "lengthKm": round(float(b["length"]["value"]) / 1000) if "length" in b else None}

groups, power = {}, 0
for w in ways.values():
    t = w["tags"]
    if is_power(t):
        power += 1
        continue
    if not w.get("geometry") or len(w["geometry"]) < 2:
        continue
    name = t.get("name") or t.get("seamark:cable_submarine:name") or t.get("seamark:name")
    if t.get("wikidata"):
        key = t["wikidata"]
    elif w["id"] in rel_of:
        key, name = rel_of[w["id"]][0], name or rel_of[w["id"]][1]
    elif name:
        key = "name:" + name.strip().lower()
    else:
        key = f"way:{w['id']}"
    g = groups.setdefault(key, {"key": key, "names": set(), "ways": [], "start": set(), "disused": False})
    if name:
        g["names"].add(name.strip())
    g["ways"].append(w)
    if re.match(r"\d{4}", t.get("start_date", "")):
        g["start"].add(int(t["start_date"][:4]))
    g["disused"] |= t.get("disused") == "yes" or t.get("seamark:cable_submarine:status") == "disused"

# Landing points from endpoints
cands = []  # (pt, cable key, iso)
endpoints = 0
for g in groups.values():
    for w in g["ways"]:
        for node in (w["geometry"][0], w["geometry"][-1]):
            endpoints += 1
            pt = (node["lon"], node["lat"])
            d, iso = nearest_country(pt)
            if iso and d <= LAND_KM:
                cands.append((pt, g["key"], iso))
landings = []  # {"pt", "iso", "cables"}
for pt, key, iso in cands:
    for L in landings:
        if hav(pt, L["pt"]) < MERGE_KM:
            L["cables"].add(key)
            break
    else:
        landings.append({"pt": pt, "iso": iso, "cables": {key}})

cables = []
for g in groups.values():
    q = g["key"] if re.fullmatch(r"Q\d+", g["key"]) else None
    w = wd.get(q, {}) if q else {}
    year, ysrc = None, None
    if w.get("service"):
        year, ysrc = w["service"], "wikidata-P729"
    elif w.get("inception"):
        year, ysrc = w["inception"], "wikidata-P571"
    elif g["start"]:
        year, ysrc = min(g["start"]), "osm-start_date"
    length = sum(hav((a["lon"], a["lat"]), (b["lon"], b["lat"])) for x in g["ways"] for a, b in zip(x["geometry"], x["geometry"][1:]))
    isos = sorted({L["iso"] for L in landings if g["key"] in L["cables"]})
    cables.append({
        "id": g["key"], "name": w.get("label") or (sorted(g["names"], key=len)[0] if g["names"] else None),
        "lengthKm": round(length, 1), "ways": len(g["ways"]), "countries": isos, "landings": sum(g["key"] in L["cables"] for L in landings),
        "year": year, "yearSource": ysrc, "wikidata": q, "wikidataLengthKm": w.get("lengthKm"), "disused": g["disused"],
    })
cables.sort(key=lambda c: -c["lengthKm"])

# International = the cable lands in two or more countries (OSM also maps many short domestic, lake and archipelago links).
intl = {c["id"] for c in cables if len(c["countries"]) >= 2}
for c in cables:
    c["international"] = c["id"] in intl
land_by, cab_by, land_i, cab_i = {}, {}, {}, {}
for L in landings:
    land_by[L["iso"]] = land_by.get(L["iso"], 0) + 1
    if L["cables"] & intl:
        land_i[L["iso"]] = land_i.get(L["iso"], 0) + 1
for c in cables:
    for iso in c["countries"]:
        cab_by[iso] = cab_by.get(iso, 0) + 1
        if c["international"]:
            cab_i[iso] = cab_i.get(iso, 0) + 1

countries = []
for iso, c in meta.items():
    if iso not in users or iso not in pop:
        continue
    countries.append({
        "iso": iso, "country": c["name"], "region": c["region"]["value"].strip(),
        "internetUsers": round(users[iso]["value"], 1), "usersYear": int(users[iso]["date"]),
        "population": int(pop[iso]["value"]), "popYear": int(pop[iso]["date"]),
        "osmLandings": land_by.get(iso, 0), "osmCables": cab_by.get(iso, 0),
        "osmLandingsIntl": land_i.get(iso, 0), "osmCablesIntl": cab_i.get(iso, 0),
    })
known = {c["iso"] for c in countries}
for iso in sorted(set(land_by) - known):  # landings in places without World Bank internet data
    countries.append({"iso": iso, "country": NE_NAME.get(iso, iso), "region": None, "internetUsers": None, "usersYear": None,
                      "population": None, "popYear": None, "osmLandings": land_by[iso], "osmCables": cab_by.get(iso, 0),
                      "osmLandingsIntl": land_i.get(iso, 0), "osmCablesIntl": cab_i.get(iso, 0)})
countries.sort(key=lambda r: r["country"])

# Static map: Natural Earth 1:110m rings, 0.1° precision.
shapes = {}
for f in load("ne_110m.geojson")["features"]:
    iso = iso_of(f["properties"])
    if not iso:
        continue
    rings = [[[round(x, 1), round(y, 1)] for x, y in poly[0]] for poly in polys(f)]
    shapes.setdefault(iso, []).extend(r for r in rings if len(r) >= 4)

out = {
    "capturedAt": osm["osm3s"]["timestamp_osm_base"][:10],
    "osmBase": osm["osm3s"]["timestamp_osm_base"],
    # TeleGeography's published map totals (the underlying dataset is licensed, so only these totals are used), all quoted on
    # https://resources.telegeography.com/submarine-cables-over-time-through-the-years; 2026 also on the 2026 map page.
    # Each edition counts systems active, under construction or expected to be funded ~2 years ahead; 2015 says "cables".
    "telegeography": {"url": "https://resources.telegeography.com/submarine-cables-over-time-through-the-years",
        "url2026": "https://resources.telegeography.com/2026-submarine-cable-map", "rows": [
        [2014, 285, None], [2015, 299, None], [2016, 321, None], [2018, 366, 1006], [2020, 447, 1194],
        [2022, 486, 1306], [2023, 529, 1444], [2024, 559, 1636], [2025, 597, 1712], [2026, 694, 1893]]},
    # Carter et al. (2009), Figure 7.4, p. 45: proportion of cable faults by cause, 2,162 records, 1959-2006 (Tyco data).
    "faultCauses": {"records": 2162, "span": "1959–2006", "page": 45, "rows": [
        ["Fishing", 44.4], ["Anchor", 14.6], ["Component", 7.2], ["Abrasion", 3.7], ["Geological", 2.6],
        ["Dredge/drill/pipeline", 0.9], ["Fish bite", 0.5], ["Iceberg", 0.1], ["Other", 4.8], ["Unknown", 21.3]]},
    "checks": {
        "osmWays": sum(1 for e in els if e["type"] == "way"), "osmRelations": sum(1 for e in els if e["type"] == "relation"),
        "powerWaysDropped": power, "cables": len(cables), "endpoints": endpoints, "landingEndpoints": len(cands),
        "landings": len(landings), "landKm": LAND_KM, "mergeKm": MERGE_KM,
        "cablesWithYear": sum(1 for c in cables if c["year"]), "cablesNoLanding": sum(1 for c in cables if not c["countries"]),
        "international": len(intl), "landingsIntl": sum(1 for L in landings if L["cables"] & intl),
        "wikidataItems": len(wd), "wbCountries": len(known),
    },
    "countries": countries,
    "cables": cables,
    "shapes": shapes,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
json.dump(out, open(OUT, "w"), ensure_ascii=False, separators=(",", ":"))
print(json.dumps(out["checks"]), OUT.stat().st_size, "bytes")
