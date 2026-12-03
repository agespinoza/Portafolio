// Day 012 species photos: one openly licensed iNaturalist photo per species (CC0, CC BY or CC BY-SA), saved with the
// page by scripts/day-012/photos.mjs (public/data/birds/<id>.jpg) and credited with author, licence and source link.
import PHOTOS from "./photos.json";
import { tr } from "./text";

interface PhotoMeta { taxonId: number; photoId: number; license: string; attribution: string; page: string; observation: number | null }
const META = (PHOTOS as unknown as { photos: Record<string, PhotoMeta> }).photos;

const LICENCE: Record<string, [string, string]> = {
  cc0: ["CC0", "https://creativecommons.org/publicdomain/zero/1.0/"],
  "cc-by": ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"],
  "cc-by-sa": ["CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"],
};
/** "(c) Name, some rights reserved (CC BY)" → "Name"; "no rights reserved, uploaded by Name" → "Name". */
const authorOf = (a: string) => a.match(/^\(c\)\s*(.+?),\s*(?:some|all) rights/)?.[1]?.trim() ?? a.match(/uploaded by\s+(.+)$/)?.[1]?.trim() ?? "iNaturalist";
const src = (id: string) => `data/birds/${id}.jpg`;
export const hasPhoto = (id: string) => !!META[id];

export function SpeciesPhoto({ id, name, language }: { id: string; name: string; language: string }) {
  const m = META[id];
  if (!m) return null;
  const [lic, licUrl] = LICENCE[m.license] ?? [m.license.toUpperCase(), ""];
  return (
    <figure className="bd-photo">
      <img src={src(id)} alt={name} loading="lazy" decoding="async" />
      <figcaption>
        {tr(language, "photoBy", "Photo: {who}", { who: authorOf(m.attribution) })} ·{" "}
        {licUrl ? <a href={licUrl} target="_blank" rel="noopener noreferrer license">{lic}</a> : lic} ·{" "}
        <a href={m.page} target="_blank" rel="noopener noreferrer">iNaturalist</a>
      </figcaption>
    </figure>
  );
}

export function SpeciesThumb({ id }: { id: string }) {
  return META[id] ? <img className="bd-thumb" src={src(id)} alt="" loading="lazy" decoding="async" /> : null;
}
