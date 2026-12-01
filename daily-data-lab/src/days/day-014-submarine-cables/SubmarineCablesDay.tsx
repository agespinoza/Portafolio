import { useMemo, useState } from "react";
import { useLanguage } from "../../language.jsx";
import { COUNTRIES, CABLE_BY_YEAR, CABLE_LENGTH_BINS, FAULT_CAUSES, EVENTS, REGIONS, type CableCountry } from "./data";
import { YearChart, LengthChart, CountriesChart, ScatterChart, RegionsChart } from "./Charts";
import { KPICards, EventCard, FamilyFacts } from "./Panels";
import { MESSAGES, EN } from "./messages";
import { tr } from "./text";
import "./style.css";

export const REFS: { text: string; url?: string }[] = [
  { text: "TeleGeography (2026). Global Submarine Cable Map. https://www.telegeography.com/research-services/global-submarine-cable-map" },
  { text: "OpenStreetMap contributors (2026). Submarine cable locations via Overpass API. © OpenStreetMap under ODbL 1.0." },
  { text: "World Bank (2024). IT.NET.USER.ZS – Individuals using the Internet (% of population). https://data.worldbank.org" },
  { text: "ITU (2022). Tonga cable disruption and the importance of submarine cable redundancy. https://www.itu.int/hub/2022/02/tonga-volcano-highlights-importance-of-submarine-cable-redundancy/" },
  { text: "Carter, L., Burnett, D., Drew, S., Marle, G., Marques, F. O., Olu, K., ... & Visbeck, M. (2009). Submarine cables and the oceans: Connecting the world. UNEP-WCMC/ICPC." },
  { text: "Starosielski, N. (2015). The Undersea Network: How the World is Connected by Cable. Duke University Press." },
  { text: "Bischof, Z. S., Fontugne, F., & Bustamante, A. (2018). Perceiving the World through the Internet. In Proceedings of the 17th ACM HotNets Workshop." },
];

type RegionId = "all" | "asia-pacific" | "europe" | "americas" | "middle-east" | "africa" | "south-asia";

const REGION_OPTIONS: { id: RegionId; label: string }[] = [
  { id: "all", label: "All regions" },
  { id: "asia-pacific", label: "Asia-Pacific" },
  { id: "europe", label: "Europe" },
  { id: "americas", label: "Americas" },
  { id: "middle-east", label: "Middle East" },
  { id: "africa", label: "Africa" },
  { id: "south-asia", label: "South Asia" },
];

export default function SubmarineCablesDay() {
  const language = useLanguage();
  const msg = MESSAGES[language] || EN;
  
  const [region, setRegion] = useState<RegionId>("all");
  const [familyMode, setFamilyMode] = useState(false);

  const filteredCountries = useMemo(() => {
    if (region === "all") return COUNTRIES;
    const regionMap: Record<RegionId, (c: CableCountry) => boolean> = {
      "all": () => true,
      "asia-pacific": (c) => ["JP", "SG", "ID", "AU", "TH", "PH", "VN"].includes(c.iso),
      "europe": (c) => ["GB", "DE", "FR", "ES", "IT", "GR", "RU"].includes(c.iso),
      "americas": (c) => ["US", "BR"].includes(c.iso),
      "middle-east": (c) => c.iso === "AE",
      "africa": (c) => c.iso === "EG",
      "south-asia": (c) => c.iso === "IN",
    };
    return COUNTRIES.filter(regionMap[region] || (() => true));
  }, [region]);

  return (
    <div className="viz sc">
      {/* Controls */}
      <div className="controls sc-controls" role="group" aria-label={tr(msg, "controlsAria", "Filter the data by region")}>
        <label>
          <span className="mono">{tr(msg, "regionLabel", "Region")}</span>
          <select value={region} onChange={(e) => setRegion(e.target.value as RegionId)}>
            {REGION_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setFamilyMode(!familyMode)}
          className={familyMode ? "active" : ""}
        >
          👨‍👩‍👧‍👦 {familyMode ? "Expert mode" : "Family mode"}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="sc-kpis">
        <KPICards msg={msg} />
      </div>

      {/* Charts Grid */}
      {!familyMode && (
        <>
          <div className="sc-chart-grid">
            <div className="sc-chart-item">
              <h3>{tr(msg, "chartYearTitle", "Submarine cable systems deployed by RFS year")}</h3>
              <YearChart data={CABLE_BY_YEAR} msg={msg} />
            </div>

            <div className="sc-chart-item">
              <h3>{tr(msg, "chartLengthTitle", "Cable length distribution")}</h3>
              <LengthChart data={CABLE_LENGTH_BINS} msg={msg} />
            </div>

            <div className="sc-chart-item">
              <h3>{tr(msg, "chartCountriesTitle", "Top 20 countries by landing stations")}</h3>
              <CountriesChart data={filteredCountries} msg={msg} />
            </div>

            <div className="sc-chart-item">
              <h3>{tr(msg, "chartScatterTitle", "Internet users (%) vs. landing stations")}</h3>
              <ScatterChart data={filteredCountries} msg={msg} />
            </div>

            <div className="sc-chart-item">
              <h3>{tr(msg, "chartFaultsTitle", "Submarine cable faults by cause")}</h3>
              <div className="sc-fault-chart">
                {/* Donut chart placeholder */}
                <svg viewBox="0 0 200 200" style={{ maxWidth: "100%", height: "auto" }}>
                  <circle cx="100" cy="100" r="60" fill="none" stroke="#8aa8ff" strokeWidth="30" strokeDasharray="40 100" strokeDashoffset="0" />
                  <circle cx="100" cy="100" r="60" fill="none" stroke="#f2a65a" strokeWidth="30" strokeDasharray="30 100" strokeDashoffset="-40" />
                  <circle cx="100" cy="100" r="60" fill="none" stroke="#7fd3e3" strokeWidth="30" strokeDasharray="20 100" strokeDashoffset="-70" />
                </svg>
                <ul className="sc-fault-legend">
                  {FAULT_CAUSES.map((f) => (
                    <li key={f.cause}><strong>{f.cause}</strong>: {f.count}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="sc-chart-item">
              <h3>{tr(msg, "chartRegionsTitle", "Regional submarine cable distribution")}</h3>
              <RegionsChart data={REGIONS} msg={msg} />
            </div>
          </div>

          {/* Events Section */}
          <section className="sc-events" id="sc-events">
            <h2>{tr(msg, "chartEventsTitle", "Critical submarine cable events")}</h2>
            <div className="sc-events-list">
              {EVENTS.map((evt, i) => (
                <EventCard key={i} event={evt} msg={msg} />
              ))}
            </div>
          </section>

          {/* Attribution */}
          <section className="sc-sources" role="doc-credits">
            <h2>{tr(msg, "sourceAria", "Data sources and attribution")}</h2>
            <ul>
              <li><strong>TeleGeography:</strong> {tr(msg, "sourceTeleGeography", "2026 Global Submarine Cable Map")}</li>
              <li><strong>OpenStreetMap:</strong> {tr(msg, "sourceOSM", "Submarine cable locations and landing points")}</li>
              <li><strong>World Bank:</strong> {tr(msg, "sourceWorldBank", "Internet user percentages by country")}</li>
              <li><strong>ITU:</strong> {tr(msg, "sourceITU", "2022 Tonga cable disruption analysis")}</li>
            </ul>
            <p className="sc-build-note">{tr(msg, "dataNote", "Data compiled at build time from public sources. No live APIs in browser.")}</p>
          </section>
        </>
      )}

      {/* Family Mode */}
      {familyMode && <FamilyFacts msg={msg} />}
    </div>
  );
}
