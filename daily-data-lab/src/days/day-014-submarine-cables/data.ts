// Day 014 data: TeleGeography published totals, World Bank country indicators (data/day-014-submarine-cables/day-014.json) and two cited events.
import SNAPSHOT from "../../../data/day-014-submarine-cables/day-014.json";

export interface Country {
  iso: string;
  country: string;
  region: string;
  internetUsers: number; // % of population
  usersYear: number;
  population: number;
  popYear: number;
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

export const COUNTRIES: Country[] = SNAPSHOT.countries;

// TeleGeography published totals (the underlying data is licensed, so only the totals are used)
export const TOTALS = {
  y2018: { systems: 366, stations: 1006 },
  y2026: { systems: 694, stations: 1893 },
};

// Major documented events (each with a checked, resolving source)
export const EVENTS: Event[] = [
  {
    date: "2022-01-15",
    event: "Tonga submarine cable disruption",
    cause: "Hunga Tonga–Hunga Haʻapai volcanic eruption",
    affectedCountries: ["Tonga"],
    cableNames: ["Tonga Cable (international and domestic)"],
    downtime: "about five weeks for the international link; the domestic cable was still down in March 2022",
    source: "https://blog.apnic.net/2022/03/01/when-volcanoes-go-bang-submarine-cables-do-what/",
    sourceType: "APNIC Blog (Speidel, 2022)",
  },
  {
    date: "2024-02-24",
    event: "Red Sea submarine cable damage",
    cause: "Believed to be the anchor of the cargo ship Rubymar, hit by a missile on 18 February",
    affectedCountries: ["Tanzania", "Kenya", "Uganda", "Mozambique"],
    cableNames: ["Seacom/Tata", "AAE-1", "EIG"],
    affectedServices: "Reported impact in East Africa; Cloudflare Radar observed no loss of traffic",
    source: "https://blog.cloudflare.com/q1-2024-internet-disruption-summary/",
    sourceType: "Cloudflare Radar, Q1 2024",
  },
];

export const SOURCES = {
  telegeography: "TeleGeography (2026). Global Submarine Cable Map, published totals only – https://www.telegeography.com/research-services/global-submarine-cable-map",
  worldbank: "World Bank Open Data (CC BY 4.0) – IT.NET.USER.ZS (individuals using the Internet, % of population) and SP.POP.TOTL, most recent value 2019–2025 – https://data.worldbank.org",
};
