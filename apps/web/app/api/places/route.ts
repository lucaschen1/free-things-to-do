import { NextResponse } from "next/server";

import { supabase } from "@/lib/supabase";


export async function GET() {
  const {
    data: city,
    error: cityError,
  } = await supabase
    .from("cities")
    .select("id")
    .eq("slug", "atlanta")
    .single();

  if (
    cityError ||
    !city
  ) {
    console.error(cityError);

    return NextResponse.json(
      {
        error:
          "Atlanta city record not found",
      },
      {
        status: 500,
      }
    );
  }

  const {
    data: places,
    error: placesError,
  } = await supabase
    .from("places")
    .select(`
      id,
      name,
      slug,
      description,
      category,
      latitude,
      longitude,
      geometry,
      address,
      neighborhood,
      website,
      is_free,
      free_details,
      source_name
    `)
    .eq("city_id", city.id);

  if (placesError) {
    console.error(placesError);

    return NextResponse.json(
      {
        error:
          "Failed to fetch places",
      },
      {
        status: 500,
      }
    );
  }

  return NextResponse.json(
    places
  );
}