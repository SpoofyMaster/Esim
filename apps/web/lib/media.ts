// Generated imagery (Higgsfield, 2026-11-25; destination photos 2026-11-27, shared with the app). Originals + job ids: /mnt/project-files/bleusim/higgsfield/MANIFEST.tsv,
// registry: assets/REGISTRY.md. These are AI-generated illustrations, never presented as photos of a specific moment.
import { DESTINATION_PHOTOS } from "./destination-photos";

/** Files live at /media/<base>-<w>.webp for each width (default 1200 and 2400). */
export interface MediaImage { base: string; alt: string; widths?: readonly [number, number] }

/**
 * Keyed by ISO2, "region:<id>" or "global". Countries and regions use exactly the same photos as the
 * mobile app (generated into ./destination-photos.ts); "global" matches the app's global banner.
 */
export const DESTINATION_IMAGES: Record<string, MediaImage> = {
  ...DESTINATION_PHOTOS,
  global: { base: "brand-earth-network-21x9", alt: "The Earth from orbit with glowing network lines linking cities" },
};

/** Extra Morocco imagery for marketing sections. */
export const MOROCCO_GALLERY: MediaImage[] = [
  { base: "sahara-dunes-traveller-16x9", alt: "A traveller on golden Saharan dunes in southern Morocco at sunset" },
  { base: "dakhla-lagoon-aerial-16x9", alt: "The Dakhla lagoon where the desert meets the Atlantic" },
  { base: "marrakech-dusk-16x9", alt: "Marrakech's main square and the Koutoubia minaret at dusk" },
  { base: "morocco-blue-medina-16x9", alt: "Blue-painted medina alleys in a Rif mountain town" },
];

export interface MediaVideo { src: string; poster: string; label: string }
/**
 * Decorative destination videos (muted, looped, hidden under reduced motion). A video covers the hero
 * photo, so none is set: every destination page shows the same photo as the app. The Morocco flight
 * (/media/morocco-sahara-dakhla-aerial-16x9-720.mp4) is still available to reuse elsewhere.
 */
export const DESTINATION_VIDEOS: Record<string, MediaVideo> = {};

const widthsOf = (m: MediaImage) => m.widths ?? ([1200, 2400] as const);
// Images whose first width is 1200 also have a 640 px copy for phones (scripts/make-small-images.mjs).
export const srcSet = (m: MediaImage) => [...(widthsOf(m)[0] === 1200 ? [640] : []), ...widthsOf(m)].map((w) => `/media/${m.base}-${w}.webp ${w}w`).join(", ");
export const src = (m: MediaImage) => `/media/${m.base}-${widthsOf(m)[0]}.webp`;
