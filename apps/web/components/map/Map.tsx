"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";

import "mapbox-gl/dist/mapbox-gl.css";

import { addParkLayer } from "@/components/map/ParkLayer";
import type { Place } from "@/types/place";

export default function Map() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      return;
    }

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

    if (!token) {
      console.error("Mapbox token is missing");
      return;
    }

    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [-84.388, 33.749],
      zoom: 11,
    });

    mapRef.current = map;

    map.addControl(
      new mapboxgl.NavigationControl(),
      "top-right"
    );

    map.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true,
        },
        trackUserLocation: true,
        showUserHeading: true,
      }),
      "top-right"
    );

    map.on("load", async () => {
      try {
        const response = await fetch("/api/places");

        if (!response.ok) {
          throw new Error(
            `Failed to fetch places: ${response.status}`
          );
        }

        const places: Place[] = await response.json();

        console.log(`Loaded ${places.length} places`);

        addParkLayer(map, places);

        map.on("click", "parks-fill", (event) => {
          const feature = event.features?.[0];

          if (!feature) {
            return;
          }

          console.log(
            "Clicked park:",
            feature.properties
          );
        });

        map.on("mouseenter", "parks-fill", () => {
          map.getCanvas().style.cursor = "pointer";
        });

        map.on("mouseleave", "parks-fill", () => {
          map.getCanvas().style.cursor = "";
        });
      } catch (error) {
        console.error(
          "Failed to load places:",
          error
        );
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div
      ref={mapContainerRef}
      className="h-full w-full"
    />
  );
}