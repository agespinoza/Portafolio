"""Day 015 · draws ../assets/img/lab-day-015.svg (night) and lab-day-015-light.svg (light), 792 x 346, from day-015.json:
litres per kilo for ten everyday products (green, blue, grey) and the footprint per person of the world, Mexico and the USA."""
import json, pathlib

D = json.load(open("data/day-015-water-footprint/day-015.json"))
OUT = pathlib.Path("../assets/img")
P = {p["id"]: p for p in D["products"]}
PICK = ["cocoa", "coffee", "leather", "beef", "cottonfabric", "cheese", "rice", "bread", "avocados", "tomatoes"]
C = {c["iso"]: c for c in D["countries"]}
PEOPLE = [("World", D["world"]), ("Mexico", C["MEX"]), ("United States", C["USA"])]
T = lambda v: sum(v)

THEMES = {
    "": dict(bg0="#10283a", bg1="#0a0f1a", eyebrow="#f2a65a", ink="#eef2f7", ink2="rgba(238,242,247,.72)", grid="rgba(238,242,247,.12)", axis="rgba(238,242,247,.5)",
             c=["#8fcf7a", "#6cb8d6", "#a7a29a"]),
    "-light": dict(bg0="#ffffff", bg1="#eef3f4", eyebrow="#95551e", ink="#0b1424", ink2="#3d4a5f", grid="rgba(11,20,36,.1)", axis="#6f7a8c",
                   c=["#4f8f4a", "#1f6f8b", "#9a968c"]),
}
for suffix, th in THEMES.items():
    w = D["world"]
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 792 346" role="img" aria-label="Water footprint per kilo of everyday products and per person: world {round(w["total"]):,} cubic metres a year">',
         f'<defs><radialGradient id="bg" cx="25%" cy="0%" r="95%"><stop offset="0" stop-color="{th["bg0"]}"/><stop offset="1" stop-color="{th["bg1"]}"/></radialGradient></defs>',
         '<rect width="792" height="346" fill="url(#bg)"/>',
         f'<text x="28" y="40" font-family="JetBrains Mono, monospace" font-size="10.5" letter-spacing="1.2" fill="{th["eyebrow"]}">DAY 015 · MEKONNEN &amp; HOEKSTRA · WORLD BANK · WATER FOOTPRINT</text>',
         f'<text x="28" y="68" font-family="Instrument Serif, Georgia, serif" font-size="24" fill="{th["ink"]}">The water hidden in a kilo of coffee, jeans and beef</text>',
         f'<text x="28" y="88" font-family="Inter, sans-serif" font-size="11" fill="{th["ink2"]}">Litres per kilo, global averages 1996–2005 · green = rain, blue = rivers and aquifers, grey = pollution</text>']
    L, R, top, rh = 150, 470, 106, 20
    vmax = 20000
    sx = lambda v: L + v / vmax * (R - L)
    for v in (0, 5000, 10000, 15000, 20000):
        o.append(f'<line x1="{sx(v):.1f}" x2="{sx(v):.1f}" y1="{top - 6}" y2="{top + rh * len(PICK)}" stroke="{th["grid"]}"/><text x="{sx(v):.1f}" y="{top + rh * len(PICK) + 12}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{th["axis"]}">{v // 1000}k</text>')
    for i, pid in enumerate(PICK):
        v = P[pid]["byPlace"]["World"]; y = top + i * rh; x = L
        o.append(f'<text x="{L - 8}" y="{y + 11}" text-anchor="end" font-family="Inter, sans-serif" font-size="10" fill="{th["ink2"]}">{P[pid]["label"].replace("Cotton fabric and finished textiles", "Cotton fabric")}</text>')
        for k, part in enumerate(v):
            wpx = part / vmax * (R - L)
            o.append(f'<rect x="{x:.1f}" y="{y + 2}" width="{wpx:.1f}" height="{rh - 6}" rx="2" fill="{th["c"][k]}"/>')
            x += wpx
        o.append(f'<text x="{x + 5:.1f}" y="{y + 11}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{th["axis"]}">{round(T(v)):,}</text>')
    # per person
    L2, R2 = 600, 760
    o.append(f'<text x="{L2 - 70}" y="{top - 4}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{th["axis"]}">M³ PER PERSON A YEAR</text>')
    pmax = 3000
    for i, (name, c) in enumerate(PEOPLE):
        y = top + 20 + i * 48; x = L2
        o.append(f'<text x="{L2 - 8}" y="{y + 13}" text-anchor="end" font-family="Inter, sans-serif" font-size="10.5" fill="{th["ink"]}">{name}</text>')
        for k, part in enumerate((c["green"], c["blue"], c["grey"])):
            wpx = part / pmax * (R2 - L2)
            o.append(f'<rect x="{x:.1f}" y="{y}" width="{wpx:.1f}" height="18" rx="2" fill="{th["c"][k]}"/>')
            x += wpx
        o.append(f'<text x="{L2}" y="{y + 32}" font-family="JetBrains Mono, monospace" font-size="9" fill="{th["axis"]}">{c["total"]:,.1f} m³ · {round(c["total"] * 1000 / 365):,} L/day</text>')
    for i, lab in enumerate(["Green (rain)", "Blue (rivers, aquifers)", "Grey (pollution)"]):
        x = 150 + i * 150
        o.append(f'<rect x="{x}" y="328" width="10" height="10" rx="2" fill="{th["c"][i]}"/><text x="{x + 14}" y="336" font-family="JetBrains Mono, monospace" font-size="8.5" fill="{th["axis"]}">{lab}</text>')
    o.append("</svg>")
    (OUT / f"lab-day-015{suffix}.svg").write_text("\n".join(o))
    print("wrote", OUT / f"lab-day-015{suffix}.svg")
