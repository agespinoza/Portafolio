"""Day 012 · bird migration flyways: download GBIF aggregates for the selected species (no raw occurrence rows).

Run from daily-data-lab/ (needs `pip install mapbox-vector-tile`):
    python3 -I scripts/day-012/fetch_gbif.py

For every species in scripts/day-012/species.json this writes raw/day-012-birds/species/<key>.json with:
  * the GBIF backbone match, IUCN Red List category (GBIF-hosted IUCN checklist) and the assessment citation;
  * English and Spanish common names from named checklists;
  * monthly record counts worldwide and for Sonora (GADM MEX.26_1) and Arizona (GADM USA.3_1) from occurrence-search
    facets;
  * the ten datasets contributing most records (for attribution);
  * monthly counts in the bins of GBIF's ad-hoc map tiles (zoom 2, EPSG:4326, bin=square, squareSize=8). Each bin is
    placed at the centroid of the records it groups, so bins can shift between queries. The tile totals are checked
    against the facet count for every month and the script stops on any mismatch.

All bird records (class Aves) are fetched the same way into raw/day-012-birds/effort.json, as the observer-effort
baseline.

Filters (same for facets and tiles): coordinates present, no geospatial issue, occurrenceStatus PRESENT, years
2000–2025, and only CC0 1.0 or CC BY 4.0 records (CC BY-NC is excluded, as the brief asks). Records of the datasets in excluded_datasets.json
(dataset metadata CC BY-NC) are fetched the same way into raw/day-012-birds/excluded/ and subtracted in snapshot.mjs.
The bins are aggregated to H3 resolution 3 later, in DuckDB (scripts/day-012/build.sql).
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import mapbox_vector_tile

API = "https://api.gbif.org/v1"
MAPS = "https://api.gbif.org/v2/map/occurrence/adhoc"
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join("raw", "day-012-birds")
FILTERS = [("hasCoordinate", "true"), ("hasGeospatialIssue", "false"), ("occurrenceStatus", "PRESENT"),
           ("year", "2000,2025"), ("license", "CC0_1_0"), ("license", "CC_BY_4_0")]
ZOOM, SQUARE = 2, 8                     # 45° tiles; bins are placed at the centroid of their records
TILE_DEG = 180 / 2 ** ZOOM
REGIONS = {"sonora": "MEX.26_1", "arizona": "USA.3_1"}
UA = {"User-Agent": "daily-data-lab/1.0 (public portfolio; aggregates only)"}
# Preferred sources for common names, in order.
EN_SRC = ["IOC World Bird List", "The Clements Checklist", "The IUCN Red List of Threatened Species", "Catalogue of Life"]
ES_SRC = ["Colaboraciones Americanas Sobre Aves", "Integrated Taxonomic Information System", "Catalogue of Life", "EUNIS"]


def get(url, params=None, raw=False, tries=4):
    if params:
        url += "?" + urllib.parse.urlencode(params)
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                body = r.read()
                if raw:
                    return r.status, body
                return json.loads(body) if body else None
        except urllib.error.HTTPError as e:
            # The map API answers 400 "Tile is missing the expected layer" for some tiles with no records inside;
            # treated as empty. The per-month total check below catches any records lost this way.
            if raw and e.code == 400 and b"missing the expected layer" in e.read():
                return 204, b""
            if i == tries - 1:
                raise RuntimeError(f"{url}: {e}") from e
            time.sleep(2 * (i + 1))
        except Exception as e:  # noqa: BLE001 — retried, then raised
            if i == tries - 1:
                raise RuntimeError(f"{url}: {e}") from e
            time.sleep(2 * (i + 1))


def facet(key, field, extra=(), limit=12):
    d = get(f"{API}/occurrence/search", [("taxonKey", key), *FILTERS, *extra, ("limit", 0), ("facet", field), ("facetLimit", limit)])
    counts = d["facets"][0]["counts"] if d["facets"] else []
    return d["count"], {c["name"]: c["count"] for c in counts}


def months(key, extra=()):
    total, by = facet(key, "month", extra)
    return total, [by.get(str(m), 0) for m in range(1, 13)]


def pick_name(names, lang, sources):
    rows = [n for n in names if n.get("language") == lang]
    for s in sources:
        for n in rows:
            if (n.get("source") or "").startswith(s):
                return n["vernacularName"], s
    return (rows[0]["vernacularName"], rows[0].get("source")) if rows else (None, None)


def tile(key, month, x, y, extra=()):
    params = [("srs", "EPSG:4326"), ("taxonKey", key), *FILTERS, *extra, ("month", month), ("bin", "square"), ("squareSize", SQUARE)]
    status, body = get(f"{MAPS}/{ZOOM}/{x}/{y}.mvt", params, raw=True)
    if status == 204 or not body:
        return []
    layer = mapbox_vector_tile.decode(body, default_options={"y_coord_down": True}).get("occurrence")
    if not layer:
        return []
    ext, out = layer["extent"], []
    for f in layer["features"]:
        ring = f["geometry"]["coordinates"][0]
        px = sum(p[0] for p in ring[:4]) / 4
        py = sum(p[1] for p in ring[:4]) / 4
        lon = -180 + (x + px / ext) * TILE_DEG
        lat = 90 - (y + py / ext) * TILE_DEG
        out.append([round(lon, 4), round(lat, 4), int(f["properties"]["total"])])
    return out


def bins(key, month, extra=()):
    jobs = [(x, y) for x in range(2 ** (ZOOM + 1)) for y in range(2 ** ZOOM)]
    with ThreadPoolExecutor(8) as ex:
        parts = list(ex.map(lambda t: tile(key, month, *t, extra), jobs))
    # 8-px squares tile a 512-px tile exactly, so no square straddles two tiles; the per-month total check confirms it.
    rows = [r for part in parts for r in part]
    return rows


def species(entry):
    out_path = os.path.join(RAW, "species", f"{entry['id']}.json")
    if os.path.exists(out_path):
        return json.load(open(out_path))
    m = get(f"{API}/species/match", {"name": entry["sciName"], "rank": "SPECIES", "class": "Aves"})
    key = m.get("acceptedUsageKey") or m["usageKey"]
    if m.get("matchType") != "EXACT":
        raise RuntimeError(f"{entry['sciName']}: match {m.get('matchType')}")
    acc = get(f"{API}/species/{key}")
    iucn = get(f"{API}/species/{key}/iucnRedListCategory") or {}
    dist = get(f"{API}/species/{iucn['usageKey']}/distributions") if iucn.get("usageKey") else {"results": []}
    names = get(f"{API}/species/{key}/vernacularNames", {"limit": 1000})["results"]
    en, en_src = pick_name(names, "eng", EN_SRC)
    es, es_src = pick_name(names, "spa", ES_SRC)
    total, monthly = months(key)
    regional = {r: months(key, [("gadmGid", g)])[1] for r, g in REGIONS.items()}
    _, ds = facet(key, "datasetKey", limit=10)
    grid = {}
    for mo in range(1, 13):
        rows = bins(key, mo)
        got = sum(r[2] for r in rows)
        if got != monthly[mo - 1]:
            raise RuntimeError(f"{entry['sciName']} month {mo}: tiles {got} ≠ facet {monthly[mo - 1]}")
        grid[mo] = rows
    rec = {
        **entry, "speciesKey": key, "acceptedName": acc["canonicalName"], "family": acc.get("family"), "order": acc.get("order"),
        "iucn": iucn.get("code"), "iucnCategory": iucn.get("category"), "iucnTaxonId": iucn.get("iucnTaxonID"),
        "iucnSource": (dist["results"][0].get("source") if dist["results"] else None),
        "nameEn": en, "nameEnSource": en_src, "nameEs": es, "nameEsSource": es_src,
        "total": total, "monthly": monthly, "regional": regional, "datasets": ds, "bins": grid,
    }
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    json.dump(rec, open(out_path, "w"))
    print(f"{entry['sciName']}: {total:,} records, IUCN {rec['iucn']}", flush=True)
    return rec


def effort():
    """All bird records (class Aves, GBIF key 212) with the same filters: the observer-effort baseline."""
    out_path = os.path.join(RAW, "effort.json")
    if os.path.exists(out_path):
        return
    total, monthly = months(212)
    regional = {r: months(212, [("gadmGid", g)])[1] for r, g in REGIONS.items()}
    grid = {}
    for mo in range(1, 13):
        rows = bins(212, mo)
        if sum(r[2] for r in rows) != monthly[mo - 1]:
            raise RuntimeError(f"Aves month {mo}: tiles ≠ facet")
        grid[mo] = rows
    json.dump({"total": total, "monthly": monthly, "regional": regional, "bins": grid}, open(out_path, "w"))
    print(f"Aves effort: {total:,} records", flush=True)


def excluded(key, name):
    """Records of the same taxon in the datasets listed in excluded_datasets.json (CC BY-NC metadata), to subtract."""
    out_path = os.path.join(RAW, "excluded", f"{key}.json")
    if os.path.exists(out_path):
        return
    ex = [("datasetKey", d["key"]) for d in json.load(open(os.path.join(HERE, "excluded_datasets.json")))["datasets"]]
    total, monthly = months(key, ex)
    regional = {r: months(key, [*ex, ("gadmGid", g)])[1] for r, g in REGIONS.items()}
    _, ds = facet(key, "datasetKey", ex, limit=50)
    grid = {}
    for mo in range(1, 13):
        rows = bins(key, mo, ex) if monthly[mo - 1] else []
        if sum(r[2] for r in rows) != monthly[mo - 1]:
            raise RuntimeError(f"excluded {name} month {mo}: tiles ≠ facet")
        grid[mo] = rows
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    json.dump({"total": total, "monthly": monthly, "regional": regional, "datasets": ds, "bins": grid}, open(out_path, "w"))
    print(f"excluded from {name}: {total:,} records", flush=True)


def main():
    spp = json.load(open(os.path.join(HERE, "species.json")))["species"]
    recs = [species(s) for s in spp]
    effort()
    for r in recs:
        excluded(r["speciesKey"], r["sciName"])
    excluded(212, "Aves")
    keys = sorted({k for r in recs for k in r["datasets"]})
    meta_path = os.path.join(RAW, "datasets.json")
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    for k in keys:
        if k not in meta:
            d = get(f"{API}/dataset/{k}")
            meta[k] = {"title": d.get("title"), "doi": d.get("doi"), "license": d.get("license"),
                       "publisher": get(f"{API}/organization/{d['publishingOrganizationKey']}").get("title")}
    json.dump(meta, open(meta_path, "w"), indent=1)
    json.dump({"capturedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "filters": FILTERS,
               "zoom": ZOOM, "squareDeg": TILE_DEG * SQUARE / 512}, open(os.path.join(RAW, "meta.json"), "w"))
    print(f"{len(recs)} species, {len(meta)} datasets")


if __name__ == "__main__":
    sys.exit(main())
