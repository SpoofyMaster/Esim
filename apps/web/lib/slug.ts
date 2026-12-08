import type { Country } from "@bleusim/geospatial";
// Shared by server pages and client components so the globe panel links to the same URL the page lives at.
// The name people search for, not the formal one ("china", not "people-s-republic-of-china"). An address that
// changes gets a 301 from its old form: lib/slug-renames.json, read by scripts/build-static.mjs.
const SLUG_OVERRIDES: Record<string, string> = {
  US: "united-states", GB: "united-kingdom", AE: "united-arab-emirates", KR: "south-korea", CZ: "czechia",
  TR: "turkey",
  CN: "china",
  MO: "macau",
  LA: "laos",
  MD: "moldova",
  CG: "republic-of-congo",
  CD: "dr-congo",
  GM: "gambia",
  RU: "russia",
  MK: "north-macedonia",
  TZ: "tanzania",
  VA: "vatican-city",
  MF: "saint-martin",
  VG: "british-virgin-islands",
};
export const slugOf = (c: Country) => (c.iso2 && SLUG_OVERRIDES[c.iso2]) || c.names.en.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
