import { type CableCountry } from "./data";

export function YearChart({ data, msg }: { data: Array<{ year: number; count: number }>; msg: Record<string, string> }) {
  const Wd = 760, Ht = 300, L = 60, R = 20, T = 20, B = 40;
  const max = Math.max(1, ...data.map((d) => d.count));
  const bw = (Wd - L - R) / data.length;
  const y = (v: number) => T + (1 - v / max) * (Ht - T - B);

  return (
    <figure className="chart sc-chart">
      <svg viewBox={`0 0 ${Wd} ${Ht}`} role="img" aria-label={msg.chartYearAria || "Year chart"}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={Wd - R} y1={y(max * f)} y2={y(max * f)} className="grid" stroke="#ccc" strokeWidth="1" />
            <text x={L - 6} y={y(max * f) + 4} className="axis" textAnchor="end" fontSize="12">{Math.round(max * f)}</text>
          </g>
        ))}
        {data.map((d, i) => (
          <g key={d.year}>
            <rect x={L + i * bw + 2} y={y(d.count)} width={bw - 4} height={Math.max(0.5, y(0) - y(d.count))} fill="#8aa8ff" opacity="0.8" />
            {d.year % 2 === 1 && <text x={L + i * bw + bw / 2} y={Ht - 8} className="axis" textAnchor="middle" fontSize="11">{d.year}</text>}
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function LengthChart({ data, msg }: { data: Array<{ bin: string; count: number }>; msg: Record<string, string> }) {
  const Wd = 760, Ht = 300, L = 60, R = 20, T = 20, B = 60;
  const max = Math.max(1, ...data.map((d) => d.count));
  const bw = (Wd - L - R) / data.length;
  const y = (v: number) => T + (1 - v / max) * (Ht - T - B);

  return (
    <figure className="chart sc-chart">
      <svg viewBox={`0 0 ${Wd} ${Ht}`} role="img" aria-label={msg.chartLengthAria || "Length chart"}>
        {data.map((d, i) => (
          <g key={d.bin}>
            <rect x={L + i * bw + 2} y={y(d.count)} width={bw - 4} height={Math.max(0.5, y(0) - y(d.count))} fill="#f2a65a" opacity="0.8" />
            <text x={L + i * bw + bw / 2} y={Ht - 10} className="axis" textAnchor="middle" fontSize="10" transform={`rotate(45 ${L + i * bw + bw / 2} ${Ht - 10})`}>{d.bin}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function CountriesChart({ data, msg }: { data: CableCountry[]; msg: Record<string, string> }) {
  const sorted = [...data].sort((a, b) => b.landingStations - a.landingStations).slice(0, 20);
  const Wd = 760, Ht = 400, L = 160, R = 20, T = 20, B = 20;
  const max = Math.max(1, ...sorted.map((d) => d.landingStations));
  const h = (Ht - T - B) / sorted.length;
  const x = (v: number) => L + (v / max) * (Wd - L - R);

  return (
    <figure className="chart sc-chart">
      <svg viewBox={`0 0 ${Wd} ${Ht}`} role="img" aria-label={msg.chartCountriesAria || "Countries chart"}>
        {sorted.map((d, i) => (
          <g key={d.iso}>
            <rect x={L} y={T + i * h + 2} width={x(d.landingStations) - L} height={h - 4} fill="#7fd3e3" opacity="0.8" />
            <text x={L - 6} y={T + i * h + h / 2 + 4} textAnchor="end" fontSize="11">{d.country}</text>
            <text x={x(d.landingStations) + 4} y={T + i * h + h / 2 + 4} fontSize="11">{d.landingStations}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

export function ScatterChart({ data, msg }: { data: CableCountry[]; msg: Record<string, string> }) {
  const Wd = 760, Ht = 400, L = 60, R = 40, T = 20, B = 40;
  const maxStations = Math.max(1, ...data.map((d) => d.landingStations));
  const maxInternet = 100;

  const x = (v: number) => L + (v / maxInternet) * (Wd - L - R);
  const y = (v: number) => T + (1 - v / maxStations) * (Ht - T - B);

  return (
    <figure className="chart sc-chart">
      <svg viewBox={`0 0 ${Wd} ${Ht}`} role="img" aria-label={msg.chartScatterAria || "Scatter chart"}>
        {/* Grid */}
        {[20, 40, 60, 80, 100].map((v) => (
          <line key={`vgrid-${v}`} x1={x(v)} x2={x(v)} y1={T} y2={Ht - B} stroke="#eee" strokeWidth="1" />
        ))}
        {/* Points */}
        {data.map((d) => (
          <circle key={d.iso} cx={x(d.internetUsers)} cy={y(d.landingStations)} r="4" fill="#c18cff" opacity="0.7" />
        ))}
        {/* Axes */}
        <line x1={L} x2={Wd - R} y1={Ht - B} y2={Ht - B} stroke="#000" strokeWidth="2" />
        <line x1={L} x2={L} y1={T} y2={Ht - B} stroke="#000" strokeWidth="2" />
        <text x={Wd / 2} y={Ht - 4} textAnchor="middle" fontSize="12">Internet users (%)</text>
        <text x={8} y={T + 20} fontSize="12">Landing stations</text>
      </svg>
    </figure>
  );
}

export function RegionsChart({ data, msg }: { data: Array<{ region: string; cables: number; stations: number; countries: number }>; msg: Record<string, string> }) {
  const Wd = 760, Ht = 300, L = 100, R = 20, T = 20, B = 60;
  const max = Math.max(1, ...data.map((d) => d.stations));
  const bw = (Wd - L - R) / data.length;
  const y = (v: number) => T + (1 - v / max) * (Ht - T - B);

  return (
    <figure className="chart sc-chart">
      <svg viewBox={`0 0 ${Wd} ${Ht}`} role="img" aria-label={msg.chartRegionsAria || "Regions chart"}>
        {data.map((d, i) => (
          <g key={d.region}>
            <rect x={L + i * bw + 2} y={y(d.stations)} width={bw - 4} height={Math.max(0.5, y(0) - y(d.stations))} fill="#d9e4f5" opacity="0.8" />
            <text x={L + i * bw + bw / 2} y={Ht - 10} className="axis" textAnchor="middle" fontSize="10" transform={`rotate(45 ${L + i * bw + bw / 2} ${Ht - 10})`}>{d.region}</text>
            <text x={L + i * bw + bw / 2} y={y(d.stations) - 4} textAnchor="middle" fontSize="11" fontWeight="bold">{d.stations}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
