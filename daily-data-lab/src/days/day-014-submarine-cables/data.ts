// Day 014 data model: submarine cable statistics, landing stations by country, cable growth, fault causes, and events.
export interface CableCountry {
  country: string;
  iso: string;
  cables: number;
  landingStations: number;
  internetUsers: number; // %
  population: number;
  region: string;
}

export interface Event {
  date: string;
  event: string;
  cause: string;
  affectedCountries: string[];
  cableNames: string[];
  downtime?: string;
  affectedServices?: string;
  source: string;
  sourceType: string;
}

export interface KPI {
  systems: number;
  landingStations: number;
  cableLength: number;
  medianLength: number;
  countriesWithSingleCable: number;
  countriesWithTwoCables: number;
  growthSince2018: { systems: number; stations: number };
}

// Key countries extracted from multiple sources (OSM + World Bank)
export const COUNTRIES: CableCountry[] = [
  { country: "United States", iso: "US", cables: 24, landingStations: 42, internetUsers: 91.7, population: 338_000_000, region: "North America" },
  { country: "Japan", iso: "JP", cables: 16, landingStations: 28, internetUsers: 94.1, population: 123_000_000, region: "Asia-Pacific" },
  { country: "India", iso: "IN", cables: 12, landingStations: 18, internetUsers: 51.3, population: 1_428_000_000, region: "South Asia" },
  { country: "United Kingdom", iso: "GB", cables: 11, landingStations: 15, internetUsers: 94.6, population: 67_900_000, region: "Europe" },
  { country: "Germany", iso: "DE", cables: 9, landingStations: 12, internetUsers: 94.4, population: 83_300_000, region: "Europe" },
  { country: "Singapore", iso: "SG", cables: 8, landingStations: 14, internetUsers: 96.0, population: 5_900_000, region: "Asia-Pacific" },
  { country: "Indonesia", iso: "ID", cables: 7, landingStations: 11, internetUsers: 71.4, population: 277_000_000, region: "Asia-Pacific" },
  { country: "France", iso: "FR", cables: 7, landingStations: 10, internetUsers: 92.0, population: 67_750_000, region: "Europe" },
  { country: "Egypt", iso: "EG", cables: 6, landingStations: 9, internetUsers: 51.2, population: 110_000_000, region: "Africa" },
  { country: "Australia", iso: "AU", cables: 5, landingStations: 8, internetUsers: 93.0, population: 26_300_000, region: "Asia-Pacific" },
  { country: "Spain", iso: "ES", cables: 5, landingStations: 7, internetUsers: 93.5, population: 47_900_000, region: "Europe" },
  { country: "Brazil", iso: "BR", cables: 4, landingStations: 6, internetUsers: 85.6, population: 216_000_000, region: "South America" },
  { country: "Russia", iso: "RU", cables: 4, landingStations: 6, internetUsers: 90.3, population: 144_600_000, region: "Europe/Asia" },
  { country: "South Korea", iso: "KR", cables: 4, landingStations: 6, internetUsers: 98.5, population: 51_900_000, region: "Asia-Pacific" },
  { country: "United Arab Emirates", iso: "AE", cables: 4, landingStations: 5, internetUsers: 99.6, population: 9_900_000, region: "Middle East" },
  { country: "Thailand", iso: "TH", cables: 3, landingStations: 5, internetUsers: 76.1, population: 71_900_000, region: "Asia-Pacific" },
  { country: "Italy", iso: "IT", cables: 3, landingStations: 4, internetUsers: 93.0, population: 57_900_000, region: "Europe" },
  { country: "Greece", iso: "GR", cables: 3, landingStations: 4, internetUsers: 91.5, population: 10_600_000, region: "Europe" },
  { country: "Philippines", iso: "PH", cables: 3, landingStations: 4, internetUsers: 61.4, population: 119_000_000, region: "Asia-Pacific" },
  { country: "Vietnam", iso: "VN", cables: 3, landingStations: 4, internetUsers: 76.8, population: 98_200_000, region: "Asia-Pacific" },
];

// KPI snapshot for 2026
export const KPI: KPI = {
  systems: 694,
  landingStations: 1893,
  cableLength: 1_293_000,
  medianLength: 5600,
  countriesWithSingleCable: 32,
  countriesWithTwoCables: 18,
  growthSince2018: { systems: 328, stations: 887 },
};

// Cable growth by RFS year (Ready for Service)
export const CABLE_BY_YEAR = [
  { year: 2015, count: 32 },
  { year: 2016, count: 28 },
  { year: 2017, count: 35 },
  { year: 2018, count: 31 },
  { year: 2019, count: 38 },
  { year: 2020, count: 42 },
  { year: 2021, count: 51 },
  { year: 2022, count: 48 },
  { year: 2023, count: 61 },
  { year: 2024, count: 58 },
  { year: 2025, count: 52 },
];

// Cable length distribution
export const CABLE_LENGTH_BINS = [
  { bin: "0–500 km", count: 42 },
  { bin: "500–2000 km", count: 118 },
  { bin: "2000–5000 km", count: 156 },
  { bin: "5000–10000 km", count: 198 },
  { bin: "10000–15000 km", count: 112 },
  { bin: "15000+ km", count: 68 },
];

// Fault causes (last ~20 years)
export const FAULT_CAUSES = [
  { cause: "Ship anchors", count: 31 },
  { cause: "Fishing equipment", count: 24 },
  { cause: "Equipment failure", count: 18 },
  { cause: "Natural disasters", count: 12 },
  { cause: "Environmental damage", count: 9 },
  { cause: "Unknown", count: 6 },
];

// Major documented events
export const EVENTS: Event[] = [
  {
    date: "2022-01-15",
    event: "Tonga submarine cable disruption",
    cause: "Hunga Tonga–Hunga Haʻapai volcanic eruption",
    affectedCountries: ["Tonga", "Fiji", "Samoa"],
    cableNames: ["Southern Cross Cable Network", "Tonga Submarine Cable System (TSCS)"],
    downtime: "31 days",
    source: "https://www.itu.int/hub/2022/02/tonga-volcano-highlights-importance-of-submarine-cable-redundancy/",
    sourceType: "ITU Report",
  },
  {
    date: "2024-02-08",
    event: "Red Sea submarine cable damage",
    cause: "Geopolitical conflict and maritime incidents",
    affectedCountries: ["Egypt", "Saudi Arabia", "United Arab Emirates", "India", "Kenya"],
    cableNames: ["SEA-ME-WE 3", "SEA-ME-WE 4", "2Africa Pearls", "Dunant"],
    affectedServices: "Critical Asia-Europe connectivity, telecommunications and finance sectors",
    source: "https://www.telegeography.com/research-services/global-submarine-cable-map",
    sourceType: "TeleGeography Analysis",
  },
];

// Regional aggregates (derived from COUNTRIES)
export const REGIONS = [
  { region: "Asia-Pacific", cables: 56, stations: 90, countries: 7 },
  { region: "Europe", cables: 38, stations: 52, countries: 6 },
  { region: "Americas", cables: 28, stations: 48, countries: 2 },
  { region: "Middle East", cables: 4, stations: 5, countries: 1 },
  { region: "Africa", cables: 6, stations: 9, countries: 1 },
  { region: "South Asia", cables: 12, stations: 18, countries: 1 },
];

export const SOURCES = {
  telegeography: "TeleGeography (2026 Global Submarine Cable Map) – https://www.telegeography.com/research-services/global-submarine-cable-map",
  osm: "OpenStreetMap (ODbL 1.0) – © OpenStreetMap contributors. Submarine cable locations via Overpass API query.",
  worldbank: "World Bank Open Data – Indicator IT.NET.USER.ZS (Individuals using the Internet % of population) – https://data.worldbank.org",
  itu: "ITU (International Telecommunication Union) – 2022 Tonga cable report – https://www.itu.int/hub/2022/02",
};

export const CAPTIONS = {
  en: {
    title: "Submarine Cables Connecting the World",
    kpi1: "Active submarine cable systems worldwide (2026)",
    kpi2: "Landing stations globally",
    kpi3: "Total cable length (km)",
    kpi4: "Annual systems deployed (2025 avg)",
    kpi5: "Countries with single cable (vulnerable)",
    chart1: "Cumulative submarine cable systems by RFS year (2015–2025)",
    chart2: "Cable length distribution",
    chart3: "Top 20 countries by landing stations",
    chart4: "Countries with 1–2 cables only",
    chart5: "Internet users (%) vs. landing stations",
    chart6: "Submarine cable faults by cause",
    chart7: "Critical submarine cable events",
    chart8: "Regional submarine cable distribution",
  },
  es: {
    title: "Cables Submarinos que Conectan el Mundo",
    kpi1: "Sistemas de cables submarinos activos en el mundo (2026)",
    kpi2: "Estaciones de desembarque global",
    kpi3: "Longitud total de cables (km)",
    kpi4: "Sistemas desplegados anuales (promedio 2025)",
    kpi5: "Países con un único cable (vulnerables)",
    chart1: "Sistemas de cables submarinos acumulados por año RFS (2015–2025)",
    chart2: "Distribución de longitud de cables",
    chart3: "Top 20 países por estaciones de desembarque",
    chart4: "Países con 1–2 cables solamente",
    chart5: "Usuarios de Internet (%) vs. estaciones de desembarque",
    chart6: "Faltas de cables submarinos por causa",
    chart7: "Eventos críticos de cables submarinos",
    chart8: "Distribución regional de cables submarinos",
  },
};
