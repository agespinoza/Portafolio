# Day 013 · reads P571 (inception), P580 (start) and P582 (end) of every Wikidata item in wikidata.json from the
# Wikibase API, because the SPARQL endpoint shifts BCE years by one for year-precision dates only (XSD 1.1: 0 = 1 BCE)
# and not for century-precision ones. The API keeps Wikidata's own numbering: "-3200" is 3200 BCE. CC0.
# Run from daily-data-lab/:  python3 -I scripts/day-013/wd_dates.py
import json
import urllib.parse
import urllib.request
from pathlib import Path

RAW = Path("raw/day-013-scripts")
qids = sorted({b["item"]["value"].rsplit("/", 1)[1] for b in json.load(open(RAW / "wikidata.json"))["results"]["bindings"]})
out = {}
for i in range(0, len(qids), 50):
    url = "https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "wbgetentities", "ids": "|".join(qids[i:i + 50]), "props": "claims", "format": "json"})
    req = urllib.request.Request(url, headers={"User-Agent": "daily-data-lab/1.0 (public portfolio; aggregates only)"})
    for q, e in json.load(urllib.request.urlopen(req, timeout=60))["entities"].items():
        out[q] = {p: [{"time": c["mainsnak"]["datavalue"]["value"]["time"], "precision": c["mainsnak"]["datavalue"]["value"]["precision"]}
                      for c in e.get("claims", {}).get(p, []) if c["mainsnak"].get("datavalue") and c.get("rank") != "deprecated"]
                  for p in ("P571", "P580", "P582")}
(RAW / "wd_dates.json").write_text(json.dumps(out, indent=0))
print(f"wd_dates.json: {len(out)} items")
