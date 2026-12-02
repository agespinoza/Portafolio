"""Day 015 · draws ../assets/img/lab-day-015.svg (night) and lab-day-015-light.svg (light), 792 x 346, from day-014.json:
an Equal Earth map shaded by OSM landing points of international cables, and TeleGeography's published totals."""
import json, math, pathlib

D = json.load(open("data/day-015-submarine-cables-osm/day-015.json"))
OUT = pathlib.Path("../assets/img")
A1, A2, A3, A4, M = 1.340264, -0.081106, 0.000893, 0.003796, math.sqrt(3) / 2

def ee(lon, lat):
    l, p = math.radians(lon), math.radians(lat)
    t = math.asin(M * math.sin(p)); t2 = t * t; t6 = t2 ** 3
    x = l * math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)))
    y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))
    return x, y

XM, YM = ee(180, 0)[0], ee(0, 90)[1]
MX, MY, MW = 28, 106, 440  # map box
MH = MW * YM / XM
sx = lambda x: MX + (x + XM) / (2 * XM) * MW
sy = lambda y: MY + (YM - y) / (2 * YM) * MH
cls = lambda n: sum(n >= e for e in (1, 2, 4, 10))
by = {c["iso"]: c for c in D["countries"]}
tg = D["telegeography"]["rows"]
intl = sum(1 for c in D["cables"] if c["international"])
last, first = tg[-1], tg[0]

THEMES = {
    "": dict(bg0="#10283a", bg1="#0a0f1a", eyebrow="#f2a65a", ink="#eef2f7", ink2="rgba(238,242,247,.72)", grid="rgba(238,242,247,.12)", axis="rgba(238,242,247,.5)",
             sea="#121a28", edge="#0b111c", c=["#283244", "#2f5d63", "#3f8a8f", "#5cb8b8", "#a6e3dc"], sys="#6cb8d6", st="#f0a060"),
    "-light": dict(bg0="#ffffff", bg1="#eef3f4", eyebrow="#95551e", ink="#0b1424", ink2="#3d4a5f", grid="rgba(11,20,36,.1)", axis="#6f7a8c",
                   sea="#f3efe6", edge="#fbf9f4", c=["#e6e1d6", "#b9d6d3", "#7fb5b4", "#3f8f92", "#1d5f6b"], sys="#1f6f8b", st="#b4632a"),
}
for suffix, T in THEMES.items():
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 792 346" role="img" aria-label="{last[1]} submarine cable systems on TeleGeography\'s {last[0]} map; OpenStreetMap maps {intl} international cables">',
         f'<defs><radialGradient id="bg" cx="25%" cy="0%" r="95%"><stop offset="0" stop-color="{T["bg0"]}"/><stop offset="1" stop-color="{T["bg1"]}"/></radialGradient></defs>',
         '<rect width="792" height="346" fill="url(#bg)"/>',
         f'<text x="28" y="40" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2" fill="{T["eyebrow"]}">DAY 015 · OPENSTREETMAP · TELEGEOGRAPHY · SUBMARINE CABLES</text>',
         f'<text x="28" y="68" font-family="Instrument Serif, Georgia, serif" font-size="24" fill="{T["ink"]}">{last[1]} cable systems, and where OSM sees them land</text>',
         f'<text x="28" y="88" font-family="Inter, sans-serif" font-size="11" fill="{T["ink2"]}">TeleGeography {last[0]}: {last[1]} systems, {last[2]:,} landing stations · OSM maps {intl} international cables (≈ {round(100 * intl / last[1])}%)</text>']
    pts = [f"{sx(ee(180, la)[0]):.1f},{sy(ee(180, la)[1]):.1f}" for la in range(-90, 91, 5)] + [f"{sx(ee(-180, la)[0]):.1f},{sy(ee(-180, la)[1]):.1f}" for la in range(90, -91, -5)]
    o.append(f'<path d="M{"L".join(pts)}Z" fill="{T["sea"]}" stroke="{T["grid"]}"/>')
    for iso, rings in D["shapes"].items():
        if iso == "ATA":
            continue
        n = by.get(iso, {}).get("osmLandingsIntl", 0)
        d = "".join("M" + "L".join(f"{sx(ee(x, y)[0]):.1f},{sy(ee(x, y)[1]):.1f}" for x, y in r) + "Z" for r in rings)
        o.append(f'<path d="{d}" fill="{T["c"][cls(n)]}" stroke="{T["edge"]}" stroke-width=".3"/>')
    # growth line
    L, R, TOP, BOT = 560, 760, 130, 300
    x0, x1, ymax = first[0], last[0], 2000
    gx = lambda v: L + (v - x0) / (x1 - x0) * (R - L)
    gy = lambda v: BOT - v / ymax * (BOT - TOP)
    for v in (0, 500, 1000, 1500, 2000):
        o.append(f'<line x1="{L}" x2="{R}" y1="{gy(v):.1f}" y2="{gy(v):.1f}" stroke="{T["grid"]}"/><text x="{L - 6}" y="{gy(v) + 3:.1f}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{T["axis"]}">{v:,}</text>')
    for yr in (2014, 2018, 2022, 2026):
        o.append(f'<text x="{gx(yr):.1f}" y="{BOT + 14}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{T["axis"]}">{yr}</text>')
    for idx, col, lab in ((1, T["sys"], "systems"), (2, T["st"], "landing stations")):
        rows = [r for r in tg if r[idx] is not None]
        o.append(f'<path d="M{"L".join(f"{gx(r[0]):.1f},{gy(r[idx]):.1f}" for r in rows)}" fill="none" stroke="{col}" stroke-width="2.2"/>')
        o += [f'<circle cx="{gx(r[0]):.1f}" cy="{gy(r[idx]):.1f}" r="2.6" fill="{col}"/>' for r in rows]
        e = rows[-1]
        o.append(f'<text x="{gx(e[0]) - 4:.1f}" y="{gy(e[idx]) - 8:.1f}" text-anchor="end" font-family="Inter, sans-serif" font-size="10" fill="{col}">{e[idx]:,} {lab}</text>')
    o.append(f'<text x="{L}" y="{TOP - 10}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{T["axis"]}">TELEGEOGRAPHY MAP TOTALS, {x0}–{x1}</text>')
    lx = 28
    o.append(f'<text x="{lx}" y="334" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{T["axis"]}">OSM LANDING POINTS OF INTERNATIONAL CABLES</text>')
    for i, lab in enumerate(["0", "1", "2–3", "4–9", "10+"]):
        x = 268 + i * 46
        o.append(f'<rect x="{x}" y="326" width="10" height="10" rx="2" fill="{T["c"][i]}"/><text x="{x + 14}" y="334" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{T["axis"]}">{lab}</text>')
    o.append("</svg>")
    (OUT / f"lab-day-015{suffix}.svg").write_text("\n".join(o))
    print("wrote", OUT / f"lab-day-015{suffix}.svg")
