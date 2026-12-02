"""Day 015 · step 1: reads the three Mekonnen & Hoekstra spreadsheets in raw/day-015-water-footprint/ into flat CSVs.

Needs openpyxl and xlrd (the national file is the old .xls format), so run it from a virtual environment:
  python3 -m venv /tmp/wf && /tmp/wf/bin/pip install openpyxl==3.1.5 xlrd==2.0.1
  /tmp/wf/bin/python -I scripts/day-015/parse.py
Outputs (raw/, not versioned):
  crops.csv    Report 47 Appendix II, m3/ton, for the global average, Mexico, USA, Sonora and Arizona columns
  animals.csv  Report 48 Appendix V, m3/ton, world / Mexico / USA by production system
  national.csv Report 50 Appendix VIII, m3/cap/yr, water footprint of national consumption by category and colour
"""
import csv, pathlib
import openpyxl, xlrd

R = pathlib.Path("raw/day-015-water-footprint")

# ---------- crops ----------
ws = openpyxl.load_workbook(R / "Report47-Appendix-II.xlsx", read_only=True, data_only=True)["App-II-WF_perTon"]
rows = ws.iter_rows(values_only=True)
next(rows); ccode = next(rows); pcode = next(rows); next(rows); next(rows); next(rows)
WANT = {"ZW999": "World", "MX999": "Mexico", "US999": "USA", "MX26": "Sonora", "US04": "Arizona"}
cols = {}
for j, c in enumerate(pcode):  # ZW999 appears twice (first and last column); keep the first
    if c in WANT and WANT[c] not in cols.values():
        cols[j] = WANT[c]
assert len(cols) == 5, cols
with open(R / "crops.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["order", "fao", "hs", "desc_hs", "desc_fao", "root", "pf", "vf", "place", "green", "blue", "grey"])
    cur, order = None, 0
    for r in rows:
        kind = r[8]
        if kind == "Green":
            order += 1
            cur = {"meta": [order, r[0], r[1], r[3], r[4], r[5], r[6], r[7]], "v": {p: [r[j]] for j, p in cols.items()}}
        elif kind in ("Blue", "Grey") and cur:
            for j, p in cols.items():
                cur["v"][p].append(r[j])
            if kind == "Grey":
                for p, (g, b, y) in cur["v"].items():
                    w.writerow(cur["meta"] + [p, g, b, y])

# ---------- animal products ----------
ws = openpyxl.load_workbook(R / "Report48-Appendix-V.xlsx", read_only=True, data_only=True)["App-V_WF_HS_SITC"]
rows = ws.iter_rows(values_only=True)
next(rows); next(rows); name = next(rows); system = next(rows)
acols = {}
for j in range(9, len(name)):
    country = name[j] or acols.get(j - 1, (None,))[0]
    if j == 9:
        country = "World"
    if country in ("World", "Mexico", "United States of America"):
        acols[j] = ("USA" if country.startswith("United") else country, system[j])
    elif j - 1 in acols and name[j] is None:
        acols[j] = (acols[j - 1][0], system[j])
acols = {j: v for j, v in acols.items() if v[1] in ("Grazing", "Mixed", "Industrial", "Weighted average")}
assert len(acols) == 12, acols
with open(R / "animals.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["order", "hs", "desc_hs", "desc_sitc", "root", "place", "system", "green", "blue", "grey"])
    cur, order = None, 0
    for r in rows:
        kind = r[8]
        if kind == "Green":
            order += 1
            cur = {"meta": [order, r[0], r[2], r[3], r[4]], "v": {j: [r[j]] for j in acols}}
        elif kind in ("Blue", "Grey") and cur:
            for j in acols:
                cur["v"][j].append(r[j])
            if kind == "Grey":
                for j, (g, b, y) in cur["v"].items():
                    w.writerow(cur["meta"] + list(acols[j]) + [g, b, y])

# ---------- national consumption per capita ----------
sh = xlrd.open_workbook(R / "Report50-Appendix-VIIIIX.xls").sheet_by_name("Appendix-VIII")
head = ["country", "pop_thousands",
        "agr_int_green", "agr_int_blue", "agr_int_grey", "agr_ext_green", "agr_ext_blue", "agr_ext_grey",
        "ind_int_blue", "ind_int_grey", "ind_ext_blue", "ind_ext_grey", "dom_blue", "dom_grey",
        "int_green", "int_blue", "int_grey", "ext_green", "ext_blue", "ext_grey", "green", "blue", "grey", "total"]
assert sh.row_values(5)[20:24] == ["Green", "Blue", "Grey", "Total"], sh.row_values(5)
with open(R / "national.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(head)
    for i in range(6, sh.nrows):
        v = sh.row_values(i)
        if str(v[0]).strip():
            w.writerow([str(v[0]).strip()] + v[1:24])
print("wrote crops.csv, animals.csv, national.csv")
