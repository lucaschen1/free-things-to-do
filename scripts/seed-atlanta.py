import json
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv


ROOT = Path(__file__).resolve().parents[1]

load_dotenv(ROOT / "apps" / "scraper" / ".env")

DATA_FILE = ROOT / "apps" / "scraper" / "data" / "atlanta_places.json"


def main():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError("DATABASE_URL is not configured")

    with open(DATA_FILE, "r", encoding="utf-8") as file:
        places = json.load(file)

    with psycopg.connect(database_url) as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT id
                FROM cities
                WHERE slug = %s
                """,
                ("atlanta",),
            )

            city = cursor.fetchone()

            if not city:
                raise RuntimeError("Atlanta does not exist in cities table")

            city_id = city[0]

            for place in places:
                cursor.execute(
                    """
                    INSERT INTO places (
                        city_id,
                        name,
                        slug,
                        description,
                        category,
                        latitude,
                        longitude,
                        geometry,
                        address,
                        neighborhood,
                        is_free,
                        free_details,
                        source_name,
                        verified_at
                    )
                    VALUES (
                        %s,
                        %s,
                        %s,
                        %s,
                        %s,
                        %s,
                        %s,
                        ST_SetSRID(
                            ST_MakePoint(%s, %s),
                            4326
                        ),
                        %s,
                        %s,
                        %s,
                        %s,
                        %s,
                        NOW()
                    )
                    ON CONFLICT (city_id, slug)
                    DO UPDATE SET
                        name = EXCLUDED.name,
                        description = EXCLUDED.description,
                        category = EXCLUDED.category,
                        latitude = EXCLUDED.latitude,
                        longitude = EXCLUDED.longitude,
                        geometry = EXCLUDED.geometry,
                        address = EXCLUDED.address,
                        neighborhood = EXCLUDED.neighborhood,
                        is_free = EXCLUDED.is_free,
                        free_details = EXCLUDED.free_details,
                        source_name = EXCLUDED.source_name,
                        verified_at = NOW(),
                        updated_at = NOW();
                    """,
                    (
                        city_id,
                        place["name"],
                        place["slug"],
                        place.get("description"),
                        place["category"],
                        place["latitude"],
                        place["longitude"],

                        # PostGIS uses longitude first.
                        place["longitude"],
                        place["latitude"],

                        place.get("address"),
                        place.get("neighborhood"),
                        place["is_free"],
                        place.get("free_details"),
                        place.get("source_name"),
                    ),
                )

                print(f"Upserted: {place['name']}")

        connection.commit()

    print(f"\nImported {len(places)} Atlanta places.")


if __name__ == "__main__":
    main()