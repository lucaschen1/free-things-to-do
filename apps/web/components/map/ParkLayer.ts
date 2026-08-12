import mapboxgl from "mapbox-gl";

import type { Place } from "@/types/place";


const PARK_SOURCE_ID = "parks";
const PARK_FILL_LAYER_ID = "parks-fill";
const PARK_OUTLINE_LAYER_ID = "parks-outline";


export function addParkLayer(
  map: mapboxgl.Map,
  places: Place[]
) {
  const features: GeoJSON.Feature[] = places
    .filter(
      (place) =>
        place.category === "PARK" &&
        place.geometry !== null
    )
    .map((place) => ({
      type: "Feature",
      geometry: place.geometry!,
      properties: {
        id: place.id,
        name: place.name,
        slug: place.slug,
        category: place.category,
      },
    }));

  const geojson: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features,
  };

  const existingSource = map.getSource(
    PARK_SOURCE_ID
  ) as mapboxgl.GeoJSONSource | undefined;

  if (existingSource) {
    existingSource.setData(geojson);
    return;
  }

  map.addSource(PARK_SOURCE_ID, {
    type: "geojson",
    data: geojson,
  });

  map.addLayer({
    id: PARK_FILL_LAYER_ID,
    type: "fill",
    source: PARK_SOURCE_ID,

    paint: {
      "fill-color": "#22c55e",
      "fill-opacity": 0.25,
    },
  });

  map.addLayer({
    id: PARK_OUTLINE_LAYER_ID,
    type: "line",
    source: PARK_SOURCE_ID,

    paint: {
      "line-color": "#15803d",
      "line-width": 2,
    },
  });
}