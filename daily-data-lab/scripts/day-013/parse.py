# Day 013 · parses the raw Unicode, CLDR, ISO 15924 and Wikidata files into flat CSV tables that
# scripts/day-013/snapshot.mjs loads into DuckDB. Standard library only.
# Run from daily-data-lab/:  python3 -I scripts/day-013/parse.py   (raw files: scripts/day-013/fetch.sh)
import csv
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

RAW = Path("raw/day-013-scripts")
OUT = RAW / "csv"
OUT.mkdir(exist_ok=True)


def write(name, header, rows):
    with open(OUT / name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(f"{name}: {len(rows)} rows")


def ucd_lines(name):
    for line in open(RAW / name, encoding="utf-8"):
        line = line.split("#", 1)[0].strip()
        if line:
            yield [p.strip() for p in line.split(";")]


def rng(s):
    lo, _, hi = s.partition("..")
    return int(lo, 16), int(hi or lo, 16)


# ---- UCD: script and age of every assigned code point (as ranges) ----
# The general category is in the comment of each Scripts.txt line ("# Cc [32] ..."): kept so that the 65 control
# codes, which the release notes do not count as characters, can be left out of the totals.
sr = []
for line in open(RAW / "Scripts.txt", encoding="utf-8"):
    m = re.match(r"^([0-9A-F.]+)\s*;\s*(\w+)\s*#\s*(\S+)", line)
    if m:
        sr.append((*rng(m[1]), m[2], m[3]))
write("script_ranges.csv", ["lo", "hi", "script", "gc"], sr)
write("age_ranges.csv", ["lo", "hi", "age"], [(*rng(c), a) for c, a in ucd_lines("DerivedAge.txt")])
write("sc_alias.csv", ["code", "long"],
      [(p[1], p[2]) for p in ucd_lines("PropertyValueAliases.txt") if p[0] == "sc"])
write("blocks.csv", ["lo", "hi", "block"], [(*rng(c), b) for c, b in ucd_lines("Blocks.txt")])


# ---- Release notes: the totals the build must reproduce ----
def text_of(name):
    t = re.sub(r"<[^>]+>", " ", open(RAW / name, encoding="utf-8").read())
    return re.sub(r"\s+", " ", html.unescape(t))


notes = {}
for v in ("17", "18"):
    t = text_of(f"u{v}.html")
    m = re.search(r"Unicode %s\.0 adds ([\d,]+) characters, for a total of ([\d,]+) characters" % v, t)
    k = re.search(r"There are (\w+) new scripts encoded in Unicode %s\.0" % v, t)
    if not (m and k):
        sys.exit(f"release notes {v}.0: totals not found")
    words = {"three": 3, "four": 4, "five": 5, "two": 2, "one": 1, "six": 6, "seven": 7}
    notes[v] = {"added": int(m[1].replace(",", "")), "total": int(m[2].replace(",", "")), "newScripts": words.get(k[1].lower(), k[1])}
(OUT / "release_notes.json").write_text(json.dumps(notes, indent=1))
print("release notes:", notes)

# ---- Publication year and month of each major.minor version (its first release) ----
t = re.sub(r"<[^>]+>", "|", open(RAW / "pubdates.html", encoding="utf-8").read())
t = re.sub(r"\|[\s|]*", "|", html.unescape(t))
first_table = t[: t.find("Publication Dates for the Unicode")]
vers = {}
# The table lists the newest release first; the last row seen for a major.minor is its first release (2.1 has no
# 2.1.0 row, its first is 2.1.2 of May 1998).
for m in re.finditer(r"\|(\d+)\.(\d+)\.\d+\|(\d{4})\|([A-Za-z]+)", first_table):
    vers[f"{m[1]}.{m[2]}"] = (int(m[3]), m[4])
write("versions.csv", ["version", "year", "month"], [(v, y, mo) for v, (y, mo) in vers.items()])

# ---- ISO 15924 registry ----
iso = []
for line in open(RAW / "iso15924.txt", encoding="utf-8"):
    if line.startswith("#") or ";" not in line:
        continue
    p = line.rstrip("\n").split(";")
    iso.append((p[0], int(p[1]), p[2], p[4], p[5]))
write("iso15924.csv", ["code", "num", "name", "pva", "uniVersion"], iso)

# ---- CLDR scriptMetadata: sample character, origin territory, UAX #31 identifier usage, web rank, RTL ----
meta = []
for p in ucd_lines("scriptMetadata.txt"):
    meta.append((p[0], int(p[1]), p[2], p[3], p[5], p[6]))
write("script_meta.csv", ["code", "webRank", "sampleHex", "originTerritory", "idUsage", "rtl"], meta)

# ---- CLDR supplementalData: territory → UN M49 subregion → continent; language populations ----
sup = ET.parse(RAW / "supplementalData.xml").getroot()
parent = {}
for g in sup.iter("group"):
    if g.get("status") in ("deprecated", "grouping"):
        continue
    for c in g.get("contains", "").split():
        parent.setdefault(c, g.get("type"))
CONT = {"002": "Africa", "019": "Americas", "150": "Europe", "009": "Oceania"}
ASIA = {"145": "Western Asia", "143": "Central Asia", "034": "South Asia", "030": "East Asia", "035": "Southeast Asia"}


def region_of(territory):
    seen, t = [], territory
    while t and t not in seen:
        seen.append(t)
        if t in ASIA:
            return ASIA[t]
        if t in CONT:
            return CONT[t]
        t = parent.get(t)
    return None


likely = {}
for e in ET.parse(RAW / "likelySubtags.xml").getroot().iter("likelySubtag"):
    likely[e.get("from")] = e.get("to")


def script_of(lang_type, territory):
    parts = lang_type.split("_")
    if len(parts) > 1 and len(parts[1]) == 4:
        return parts[1], "tag"
    for key in (f"{parts[0]}_{territory}", parts[0]):
        to = likely.get(key)
        if to:
            sc = [x for x in to.split("_")[1:] if len(x) == 4]
            if sc:
                return sc[0], "likelySubtags " + key
    return None, "none"


pops, terr = [], []
for t in sup.find("territoryInfo"):
    code, pop = t.get("type"), float(t.get("population"))
    lit = t.get("literacyPercent")
    terr.append((code, pop, lit, region_of(code)))
    for lp in t.iter("languagePopulation"):
        sc, how = script_of(lp.get("type"), code)
        pops.append((code, lp.get("type"), sc, how, float(lp.get("populationPercent")), lp.get("writingPercent"),
                     lp.get("literacyPercent"), lp.get("officialStatus") or ""))
write("territories.csv", ["territory", "population", "literacyPercent", "region"], terr)
write("language_populations.csv", ["territory", "lang", "script", "scriptFrom", "populationPercent", "writingPercent", "literacyPercent", "officialStatus"], pops)
regions = sorted({(c, region_of(c)) for c in set(parent) | {m[3] for m in meta} if len(c) == 2})
write("territory_region.csv", ["territory", "region"], regions)

# ---- Wikidata: type, origin year, end year, origin country per ISO 15924 code ----
# Dates come from wd_dates.json (Wikibase API, Wikidata numbering: "-3200" is 3200 BCE), not from SPARQL.
DATES = json.load(open(RAW / "wd_dates.json", encoding="utf-8"))
PREC = {6: "millennium", 7: "century", 8: "decade", 9: "year", 10: "month", 11: "day"}


def years(qids, prop):
    out = []
    for q in qids:
        for d in DATES.get(q, {}).get(prop, []):
            m = re.match(r"^([+-])0*(\d+)-", d["time"])
            if m:
                out.append((int(m[2]) * (-1 if m[1] == "-" else 1), PREC.get(d["precision"], str(d["precision"]))))
    return sorted(out)


TYPES = [  # most specific first
    ("featural", {"featural writing system"}),
    ("logographic", {"logographic writing system", "logosyllabary", "pictographic writing system", "cuneiform", "Chinese characters"}),
    ("abjad", {"abjad"}),
    ("abugida", {"abugida", "Brahmic scripts"}),
    ("syllabary", {"syllabary", "semi-syllabary", "kana"}),
    ("alphabet", {"alphabet", "alphabetic writing system", "bicameral script", "phonetic alphabet", "unicase alphabet"}),
]
NOT_NATURAL = {"constructed writing system", "fictional writing system", "fictional alphabet"}
wd = defaultdict(lambda: {"items": set(), "labels": set(), "classes": set(), "start": [], "end": [], "iso": []})
for b in json.load(open(RAW / "wikidata.json", encoding="utf-8"))["results"]["bindings"]:
    w = wd[b["code"]["value"]]
    w["items"].add(b["item"]["value"].rsplit("/", 1)[1])
    w["labels"].add(b["itemLabel"]["value"])
    p, v = b["p"]["value"].rsplit("/", 1)[1], b.get("vLabel", {}).get("value") or b["v"]["value"]
    if p in ("P31", "P279"):
        w["classes"].add(v)
    elif "iso" in b:
        w["iso"].append((("P495", "P1071", "P17").index(p), b["iso"]["value"]))
PATH_TYPES = defaultdict(set)  # fallback: classes reached through P31/P279 then any chain of P279
for b in json.load(open(RAW / "wikidata_types.json", encoding="utf-8"))["results"]["bindings"]:
    PATH_TYPES[b["code"]["value"]].add(b["tLabel"]["value"])
OVERRIDES = {k: v for k, v in json.load(open("scripts/day-013/type_overrides.json", encoding="utf-8")).items() if not k.startswith("_")}
rows = []
for code, w in sorted(wd.items()):
    typ, src = next((t for t, labels in TYPES if labels & w["classes"]), None), "wikidata"
    # "unicase alphabet" only says the script has no letter case; for an undeciphered script it is not a type.
    if typ == "alphabet" and "undeciphered writing system" in w["classes"] and not (w["classes"] & (TYPES[-1][1] - {"unicase alphabet"})):
        typ = "undeciphered"
    if typ is None:
        typ, src = next((t for t, labels in TYPES if labels & PATH_TYPES[code]), None), "wikidata-path"
    if typ is None and code in OVERRIDES:
        typ, src = OVERRIDES[code]["type"], "editorial"
    if typ is None:
        typ, src = "unclassified", ""
    iso2 = sorted(w["iso"])[0][1] if w["iso"] else ""
    start = years(w["items"], "P571") or years(w["items"], "P580")
    end = years(w["items"], "P582")
    rows.append((code, " ".join(sorted(w["items"])), " | ".join(sorted(w["labels"])), typ, src, " | ".join(sorted(w["classes"])),
                 start[0][0] if start else "", start[0][1] if start else "", end[-1][0] if end else "", iso2,
                 int(bool(w["classes"] & NOT_NATURAL)), int("undeciphered writing system" in w["classes"])))
write("wikidata.csv", ["code", "qids", "label", "type", "typeSource", "classes", "originYear", "originPrecision", "endYear", "originIso2", "constructed", "undeciphered"], rows)

# ---- UAX #31 tables 4, 5 and 7: excluded (not in customary modern use), recommended, limited use ----
t = html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", open(RAW / "tr31.html", encoding="utf-8").read())))
rev = re.search(r"Revision (\d+)", t)[1]
usage = []
for table, label in (("Table 4. Excluded Scripts", "excluded"), ("Table 5. Recommended Scripts", "recommended"), ("Table 7. Limited Use Scripts", "limited")):
    body = t[t.index(table + " Property Notation"):][30:]
    body = body[: re.search(r"Table \d+[a-z]?\. |\b\d+\.\d+ [A-Z]|\.", body).start()]  # rows hold no full stop
    usage += [(c, label) for c in re.findall(r"\\p\{script=(\w{4})\}", body)]
write("uax31.csv", ["code", "usage"], usage)
print("UAX #31 revision", rev)
