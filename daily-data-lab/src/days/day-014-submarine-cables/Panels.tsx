import { KPI, EVENTS } from "./data";
import { tr } from "./text";

export function KPICards({ msg }: { msg: Record<string, string> }) {
  return (
    <div className="sc-kpi-row">
      <article className="kpi-card">
        <div className="kpi-value">{KPI.systems}</div>
        <div className="kpi-label">{tr(msg, "kpiSystemsLabel", "Active cable systems")}</div>
      </article>
      <article className="kpi-card">
        <div className="kpi-value">{KPI.landingStations}</div>
        <div className="kpi-label">{tr(msg, "kpiStationsLabel", "Landing stations")}</div>
      </article>
      <article className="kpi-card">
        <div className="kpi-value">{KPI.cableLength}</div>
        <div className="kpi-label">{tr(msg, "kpiLengthLabel", "Total length")} ({tr(msg, "kpiLengthUnit", "km")})</div>
      </article>
      <article className="kpi-card">
        <div className="kpi-value">{KPI.growthSince2018.systems}</div>
        <div className="kpi-label">{tr(msg, "kpiGrowthLabel", "Growth since 2018")} (systems)</div>
      </article>
      <article className="kpi-card">
        <div className="kpi-value">{KPI.countriesWithSingleCable}</div>
        <div className="kpi-label">{tr(msg, "kpiVulnerableLabel", "Countries with 1–2 cables")}</div>
      </article>
    </div>
  );
}

export function EventCard({ event, msg }: { event: typeof EVENTS[0]; msg: Record<string, string> }) {
  return (
    <article className="sc-event-card">
      <div className="sc-event-date">{event.date}</div>
      <div className="sc-event-title">{event.event}</div>
      <dl className="sc-event-details">
        <div>
          <dt>{tr(msg, "eventCause", "Cause")}:</dt>
          <dd>{event.cause}</dd>
        </div>
        <div>
          <dt>{tr(msg, "eventCountries", "Affected countries")}:</dt>
          <dd>{event.affectedCountries.join(", ")}</dd>
        </div>
        <div>
          <dt>{tr(msg, "eventCables", "Cables impacted")}:</dt>
          <dd>{event.cableNames.join(", ")}</dd>
        </div>
        {event.downtime && (
          <div>
            <dt>{tr(msg, "eventDowntime", "Downtime")}:</dt>
            <dd>{event.downtime}</dd>
          </div>
        )}
        {event.affectedServices && (
          <div>
            <dt>{tr(msg, "eventImpact", "Impact")}:</dt>
            <dd>{event.affectedServices}</dd>
          </div>
        )}
      </dl>
      <p className="sc-event-source">
        <strong>{tr(msg, "eventSource", "Source")}:</strong>{" "}
        <a href={event.source} target="_blank" rel="noopener">{event.sourceType}</a>
      </p>
    </article>
  );
}

export function FamilyFacts({ msg }: { msg: Record<string, string> }) {
  return (
    <div className="sc-family-mode">
      <h2>{tr(msg, "funFactsTitle", "⚡ Did you know? Three fun facts about submarine cables")}</h2>
      <div className="sc-facts-grid">
        <article className="sc-fact-card">
          <div className="sc-fact-icon">🌍</div>
          <p>{tr(msg, "funFact1", "The longest submarine cable is 20,000 km long—that's halfway around the Earth! It connects Spain to Australia.")}</p>
        </article>
        <article className="sc-fact-card">
          <div className="sc-fact-icon">⚓</div>
          <p>{tr(msg, "funFact2", "Ships anchors damage submarine cables more often than any other cause. Fishing equipment comes in second. Pirates? Not even close.")}</p>
        </article>
        <article className="sc-fact-card">
          <div className="sc-fact-icon">🌋</div>
          <p>{tr(msg, "funFact3", "A single cut can disconnect entire countries: Tonga went silent for 31 days when a volcano severed its cables in 2022.")}</p>
        </article>
      </div>
      <p className="sc-facts-cta">
        <button onClick={() => window.location.href = "#"} className="cta-button">Learn more in expert mode →</button>
      </p>
    </div>
  );
}
