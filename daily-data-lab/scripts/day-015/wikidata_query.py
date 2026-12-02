"""Day 015 · prints a SPARQL query for the Wikidata items linked from OSM cables (wikidata=* tag)."""
import json, re, sys

els = json.load(open(sys.argv[1]))["elements"]
qids = sorted({e["tags"]["wikidata"] for e in els if re.fullmatch(r"Q\d+", e.get("tags", {}).get("wikidata", ""))})
print("SELECT ?item ?itemLabel ?service ?inception ?length WHERE {")
print("  VALUES ?item { " + " ".join("wd:" + q for q in qids) + " }")
print("  OPTIONAL { ?item wdt:P729 ?service. } OPTIONAL { ?item wdt:P571 ?inception. }")
print("  OPTIONAL { ?item p:P2043/psn:P2043/wikibase:quantityAmount ?length. }")
print('  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }')
print("}")
