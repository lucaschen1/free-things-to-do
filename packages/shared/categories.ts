export const PLACE_CATEGORIES = [
  "PARK",
  "TRAIL",
  "PUBLIC_GARDEN",
  "PUBLIC_PLAZA",
  "SCENIC_VIEW",
  "WATERFRONT",
  "PLAYGROUND",
  "PUBLIC_ART",
  "HISTORIC_SITE",
  "NATURE_RESERVE",
  "FREE_MUSEUM",
  "OTHER",
] as const;

export type PlaceCategory = (typeof PLACE_CATEGORIES)[number];