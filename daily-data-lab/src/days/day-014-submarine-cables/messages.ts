// Day 014 translations: English and import of other languages.
import { ES } from "./messages.es";
import { FR } from "./messages.fr";
import { IT } from "./messages.it";
import { JA } from "./messages.ja";
import { PT } from "./messages.pt";
import { ZH } from "./messages.zh";

export const MESSAGES: Record<string, Record<string, string>> = {
  es: ES,
  fr: FR,
  it: IT,
  ja: JA,
  pt: PT,
  zh: ZH,
};

// English messages inline; translations in separate files
export const EN = {
  title: "Submarine Cables Connecting the World",
  controlsAria: "Filter the data by region",
  regionLabel: "Region",
  regionAllOption: "All regions",
  
  kpiSystemsLabel: "Active cable systems",
  kpiStationsLabel: "Landing stations",
  kpiLengthLabel: "Total length",
  kpiLengthUnit: "km",
  kpiGrowthLabel: "Growth since 2018",
  kpiVulnerableLabel: "Countries with 1–2 cables",
  
  chartYearTitle: "Submarine cable systems deployed by RFS year",
  chartYearAria: "Submarine cable systems deployed by Ready-for-Service year from 2015 to 2025",
  
  chartLengthTitle: "Cable length distribution",
  chartLengthAria: "Number of submarine cables by length category, from 0–500 km to 15000+ km",
  
  chartCountriesTitle: "Top 20 countries by landing stations",
  chartCountriesAria: "Number of landing stations in the 20 countries with the most submarine cable termination points",
  
  chartVulnerableTitle: "Countries with 1–2 cables only",
  chartVulnerableAria: "Countries with only 1 or 2 submarine cable connections, ranked by number",
  
  chartChoroTitle: "Submarine cables and landing stations by country",
  chartChoroAria: "World choropleth map showing landing stations per country, colored by cable density",
  
  chartScatterTitle: "Internet users (%) vs. landing stations",
  chartScatterAria: "Scatter plot of internet user percentage versus number of landing stations for top 20 countries",
  
  chartFaultsTitle: "Submarine cable faults by cause",
  chartFaultsAria: "Pie chart of submarine cable failures categorized by cause: ship anchors, fishing, natural disasters, equipment failure, environmental, and unknown",
  
  chartEventsTitle: "Critical submarine cable events",
  chartEventsAria: "Timeline of major submarine cable disruptions and their impacts",
  
  chartRegionsTitle: "Regional submarine cable distribution",
  chartRegionsAria: "Bar chart showing submarine cables and landing stations by region: Asia-Pacific, Europe, Americas, Middle East, Africa, and South Asia",
  
  eventDate: "Date",
  eventName: "Event",
  eventCause: "Cause",
  eventCountries: "Affected countries",
  eventCables: "Cables impacted",
  eventDowntime: "Downtime",
  eventImpact: "Impact",
  eventSource: "Source",
  
  sourceAria: "Data sources and attribution",
  sourceOSM: "OpenStreetMap (ODbL 1.0) – Submarine cable locations and landing points",
  sourceTeleGeography: "TeleGeography (2026 Global Submarine Cable Map) – System counts and statistics",
  sourceWorldBank: "World Bank Open Data – Internet user percentages by country",
  sourceITU: "ITU Report (2022) – Tonga cable disruption analysis",
  
  dataNote: "Data compiled at build time from public sources. No live APIs in browser.",
  year: "Year",
  cables: "Systems",
  stations: "Landing stations",
  country: "Country",
  cabledLength: "Cable length",
  cause: "Cause",
  count: "Count",
  region: "Region",
  hover: "Hover over a bar or point to see details",
  noData: "No data available",
  
  // Family mode
  funFactsTitle: "⚡ Did you know? Three fun facts about submarine cables",
  funFact1: "The longest submarine cable is 20,000 km long—that's halfway around the Earth! It connects Spain to Australia.",
  funFact2: "Ships anchors damage submarine cables more often than any other cause. Fishing equipment comes in second. Pirates? Not even close.",
  funFact3: "A single cut can disconnect entire countries: Tonga went silent for 31 days when a volcano severed its cables in 2022.",
};
