import type { Geometry } from "geojson";

export type PlaceCategory =
  | "PARK"
  | "TRAIL"
  | "PUBLIC_GARDEN"
  | "PUBLIC_PLAZA"
  | "SCENIC_VIEW"
  | "WATERFRONT"
  | "PLAYGROUND"
  | "PUBLIC_ART"
  | "HISTORIC_SITE"
  | "NATURE_RESERVE"
  | "FREE_MUSEUM"
  | "OTHER";

export interface Place {
  id: number;

  name: string;
  slug: string;

  description: string | null;

  category: PlaceCategory;

  latitude: number | null;
  longitude: number | null;

  geometry: Geometry | null;

  address: string | null;
  neighborhood: string | null;

  website: string | null;

  is_free: boolean;
  free_details: string | null;

  source_name: string | null;
}