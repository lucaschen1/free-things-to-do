import json
import os
import re
from pathlib import Path

import osmium
import psycopg
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]

OSM_FILE = ROOT / "data" / "osm" / "georgia-latest.osm.pbf"

load_dotenv(ROOT / "apps" / "scraper" / ".env")

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not configured")


# Rough Atlanta bounding box
SOUTH = 33.60
WEST = -84.55
NORTH = 33.90
EAST = -84.25


def slugify(value):
    value = value.lower().strip()
    value = re.sub(r"[^a-z0-9]+", "-", value)

    return value.strip("-")


def coordinates_to_geojson(coordinates):
    return {
        "type": "Polygon",
        "coordinates": [
            [
                [lon, lat]
                for lon, lat in coordinates
            ]
        ],
    }


class ParkHandler(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.parks = []

    def way(self, way):
        # Only import OSM ways explicitly tagged as parks.
        if way.tags.get("leisure") != "park":
            return

        name = way.tags.get("name")

        # Skip unnamed features for now.
        if not name:
            return

        coordinates = []

        for node in way.nodes:
            if not node.location.valid():
                return

            coordinates.append(
                (
                    node.location.lon,
                    node.location.lat,
                )
            )

        # A polygon needs at least four coordinate entries,
        # including the repeated first/last coordinate.
        if len(coordinates) < 4:
            return

        # Only import closed ways during this phase.
        if coordinates[0] != coordinates[-1]:
            return

        avg_lon = sum(
            lon for lon, _ in coordinates
        ) / len(coordinates)

        avg_lat = sum(
            lat for _, lat in coordinates
        ) / len(coordinates)

        # Restrict the Georgia extract to the Atlanta area.
        if not (
            SOUTH <= avg_lat <= NORTH
            and WEST <= avg_lon <= EAST
        ):
            return

        geojson = coordinates_to_geojson(coordinates)

        self.parks.append(
            {
                "osm_id": way.id,
                "name": name,
                "latitude": avg_lat,
                "longitude": avg_lon,
                "geometry": geojson,
            }
        )


def get_atlanta_city_id(cursor):
    cursor.execute(
        """
        SELECT id
        FROM cities
        WHERE slug = %s
        """,
        ("atlanta",),
    )

    row = cursor.fetchone()

    if not row:
        raise RuntimeError(
            "Atlanta does not exist in the cities table"
        )

    return row[0]


def upsert_parks(parks):
    with psycopg.connect(DATABASE_URL) as connection:
        with connection.cursor() as cursor:
            city_id = get_atlanta_city_id(cursor)

            for park in parks:
                slug = slugify(park["name"])

                source_id = f"osm-way-{park['osm_id']}"

                source_url = (
                    "https://www.openstreetmap.org/"
                    f"way/{park['osm_id']}"
                )

                cursor.execute(
                    """
                    INSERT INTO places (
                        city_id,
                        name,
                        slug,
                        category,
                        latitude,
                        longitude,
                        geometry,
                        is_free,
                        free_details,
                        source_name,
                        source_url,
                        source_id,
                        verified_at
                    )
                    VALUES (
                        %s,
                        %s,
                        %s,
                        'PARK',
                        %s,
                        %s,
                        ST_SetSRID(
                            ST_GeomFromGeoJSON(%s),
                            4326
                        ),
                        TRUE,
                        %s,
                        'OpenStreetMap',
                        %s,
                        %s,
                        NOW()
                    )
                    ON CONFLICT (city_id, slug)
                    DO UPDATE SET
                        name = EXCLUDED.name,
                        category = EXCLUDED.category,
                        latitude = EXCLUDED.latitude,
                        longitude = EXCLUDED.longitude,
                        geometry = EXCLUDED.geometry,
                        is_free = EXCLUDED.is_free,
                        free_details = EXCLUDED.free_details,
                        source_name = EXCLUDED.source_name,
                        source_url = EXCLUDED.source_url,
                        source_id = EXCLUDED.source_id,
                        verified_at = NOW(),
                        updated_at = NOW();
                    """,
                    (
                        city_id,
                        park["name"],
                        slug,
                        park["latitude"],
                        park["longitude"],
                        json.dumps(park["geometry"]),
                        "General public park access is free.",
                        source_url,
                        source_id,
                    ),
                )

                print(f"Upserted: {park['name']}")

        connection.commit()


def main():
    if not OSM_FILE.exists():
        raise RuntimeError(
            f"OSM file does not exist: {OSM_FILE}"
        )

    print(f"Reading OSM extract: {OSM_FILE}")

    handler = ParkHandler()

    handler.apply_file(
        OSM_FILE,
        locations=True,
        idx="flex_mem",
    )

    print()
    print(
        f"Found {len(handler.parks)} "
        "named closed park ways in the Atlanta area"
    )

    if not handler.parks:
        print("No parks found. Nothing to import.")
        return

    upsert_parks(handler.parks)

    print()
    print(f"Imported {len(handler.parks)} parks")


if __name__ == "__main__":
    main()