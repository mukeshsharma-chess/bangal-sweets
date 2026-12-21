import { NextResponse } from "next/server";

export async function GET(request) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) return NextResponse.json({ success: false, message: "Google Maps key is not configured." }, { status: 503 });

  const url = new URL(request.url);
  const latitude = Number(url.searchParams.get("lat"));
  const longitude = Number(url.searchParams.get("lng"));
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return NextResponse.json({ success: false, message: "A valid location is required." }, { status: 400 });
  }

  try {
    const googleUrl = new URL(`https://geocode.googleapis.com/v4/geocode/location/${latitude},${longitude}`);
    googleUrl.searchParams.set("languageCode", "en");
    googleUrl.searchParams.set("regionCode", "in");
    const response = await fetch(googleUrl, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "results.formattedAddress,results.addressComponents,results.placeId",
      },
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Google Geocoding API v4 returned status:", response.status);
      return NextResponse.json({ success: false, message: "Google could not resolve this location. Enter the address manually." }, { status: 502 });
    }
    const result = await response.json();
    const candidates = result.results || [];
    const componentTypes = (candidate) => new Set((candidate.addressComponents || []).flatMap((component) => component.types || []));
    const score = (candidate) => {
      const types = componentTypes(candidate);
      return (types.has("street_address") ? 8 : 0)
        + (types.has("premise") ? 5 : 0)
        + (types.has("route") ? 4 : 0)
        + (types.has("postal_code") ? 3 : 0)
        + (types.has("locality") ? 2 : 0)
        + (types.has("administrative_area_level_1") ? 1 : 0)
        + (candidate.addressComponents?.length || 0) / 100;
    };
    candidates.sort((left, right) => score(right) - score(left));
    return NextResponse.json({ success: true, result: candidates[0] || null });
  } catch (error) {
    console.error("Unable to reverse geocode storefront location:", error.message);
    return NextResponse.json({ success: false, message: "Google could not resolve this location. Enter the address manually." }, { status: 502 });
  }
}
