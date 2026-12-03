// Day 001 map: every crossing with CBP history on the 3-D globe, one point per port (crossings of the same port share
// BTS coordinates), raised and coloured by the live wait for the chosen lane. The outlines of the United States, Mexico
// and Canada (Natural Earth, from Day 014) show where each border runs. Clicking a point selects that crossing; clicking
// again cycles through the crossings of the same port.
import { useMemo, useState } from "react";
import DataGlobe, { type GLine, type GPoint, type LonLat, viewOf } from "../globe/DataGlobe";
import { SHAPES } from "../day-014-submarine-cables/data";

export interface MapCrossing { id: string; port: string; portCode?: string | null; border: string; state: string; label: string; lat?: number | null; lon?: number | null }
export interface LiveWait { closed: boolean; delay: number | null }

const VIEW: Record<string, [number, number, number, number]> = { mexico: [-118, 25, -96, 33], canada: [-124, 42, -67, 50] };
const OUTLINES: GLine[] = (["USA", "MEX", "CAN"] as const).flatMap((iso) => ((SHAPES as Record<string, LonLat[][]>)[iso] ?? [])
  .map((ring, i) => ({ id: `${iso}${i}`, coords: ring, color: iso === "USA" ? "#e9eef5" : "#9fb4d6", closed: true, opacity: iso === "USA" ? 0.55 : 0.35 })));

export default function BorderMap({ crossings, border, selected, onPick, live, color, labels, fallback }: {
  crossings: MapCrossing[]; border: string; selected: string; onPick: (id: string) => void;
  live: (c: MapCrossing) => LiveWait | null; color: (minutes: number) => string;
  labels: { aria: string; hint: string; closed: string; noLive: string; minutes: (v: number) => string }; fallback: JSX.Element;
}) {
  const [hover, setHover] = useState("");
  const groups = useMemo(() => {
    const m = new Map<string, MapCrossing[]>();
    for (const c of crossings) if (c.lat != null && c.lon != null && c.border === border) {
      const k = c.portCode ?? c.port; m.set(k, [...(m.get(k) ?? []), c]);
    }
    return [...m.values()];
  }, [crossings, border]);
  const text = (c: MapCrossing) => { const w = live(c); return `${c.label} (${c.state}): ${!w ? labels.noLive : w.closed ? labels.closed : w.delay == null ? labels.noLive : labels.minutes(w.delay)}`; };
  const points: GPoint[] = groups.map((g) => {
    const waits = g.map(live).filter((w): w is LiveWait => !!w && !w.closed && w.delay != null);
    const v = waits.length ? Math.max(...waits.map((w) => w.delay!)) : null;
    const closed = g.every((c) => live(c)?.closed);
    const on = g.some((c) => c.id === selected);
    return {
      id: g[0].portCode ?? g[0].port, lon: g[0].lon!, lat: g[0].lat!, size: on ? 5 : 3.4,
      color: closed ? "var(--h0)" : v == null ? "#8390a5" : color(v), height: v ? 0.015 + 0.2 * Math.min(1, v / 120) : undefined,
      label: g.map(text).join(" · "),
    };
  });
  const selectedPort = groups.find((g) => g.some((c) => c.id === selected));
  return (
    <figure className="chart">
      <DataGlobe points={points} lines={OUTLINES} view={viewOf(VIEW[border] ?? VIEW.mexico)} spin={false}
        selected={selectedPort ? selectedPort[0].portCode ?? selectedPort[0].port : null} ariaLabel={labels.aria}
        onHover={(h) => setHover(h?.label ?? "")}
        onPick={(h) => {
          const g = groups.find((x) => (x[0].portCode ?? x[0].port) === h.id);
          if (!g) return;
          const i = g.findIndex((c) => c.id === selected);
          onPick(g[(i + 1) % g.length].id);
        }}
        fallback={fallback} />
      <p className="readout" aria-live="polite">{hover || labels.hint}</p>
    </figure>
  );
}
