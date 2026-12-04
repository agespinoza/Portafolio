import BorderDay from "./day-001-border/BorderDay.jsx";
import GlowwormDay from "./day-002-glowworms/GlowwormDay.jsx";
import LightPillarsDay from "./day-003-light-pillars/LightPillarsDay.tsx";
import AbrahamLakeDay from "./day-004-abraham-lake/AbrahamLakeDay.tsx";
import EndangeredLanguagesDay from "./day-005-endangered-languages/EndangeredLanguagesDay.tsx";
import FoodWasteDay from "./day-006-food-waste/FoodWasteDay.tsx";
import SpaceDebrisDay from "./day-007-space-debris/SpaceDebrisDay.tsx";
import SeedBanksDay from "./day-008-seed-banks/SeedBanksDay.tsx";
import LongevityDay from "./day-009-longevity/LongevityDay.tsx";
import DarkSkiesDay from "./day-010-dark-skies/DarkSkiesDay.tsx";
import SpicesDay from "./day-011-spices/SpicesDay.tsx";
import BirdsDay from "./day-012-birds/BirdsDay.tsx";
import ScriptsDay from "./day-013-scripts/ScriptsDay.tsx";
import SubmarineCablesDay from "./day-014-submarine-cables/SubmarineCablesDay.tsx";
import WaterFootprintDay from "./day-015-water-footprint/WaterFootprintDay.tsx";
import MeteoritesDay from "./day-016-meteorites/MeteoritesDay.tsx";
import InstrumentsDay from "./day-017-instruments/InstrumentsDay.tsx";
import { DAILY_DATA_LAB_DAYS } from "../../../assets/daily-data-lab-days.js";

const COMPONENTS = {
  "border-wait-times": BorderDay,
  "waitomo-glowworms": GlowwormDay,
  "light-pillars": LightPillarsDay,
  "abraham-lake": AbrahamLakeDay,
  "endangered-languages": EndangeredLanguagesDay,
  "food-waste": FoodWasteDay,
  "space-debris": SpaceDebrisDay,
  "seed-banks": SeedBanksDay,
  longevity: LongevityDay,
  "dark-skies": DarkSkiesDay,
  spices: SpicesDay,
  "bird-flyways": BirdsDay,
  "writing-systems": ScriptsDay,
  "submarine-cables": SubmarineCablesDay,
  "water-footprint": WaterFootprintDay,
  meteorites: MeteoritesDay,
  instruments: InstrumentsDay,
};

// Days that highlight the visitor's country (kit/home: highlightSet, useHome, homeName). Only these show the
// "Your country" picker; a study about one place (Day 001, US–Mexico border crossings) or with no countries has none.
// npm run check:days fails when this list and the day's code disagree.
export const USES_HOME = new Set([6, 8, 9, 10, 11, 13, 14, 15, 16, 17]);

export const DAYS = DAILY_DATA_LAB_DAYS.map((day) => ({
  ...day,
  component: COMPONENTS[day.slug],
  usesHome: USES_HOME.has(day.day),
}));
