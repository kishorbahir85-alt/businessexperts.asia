/**
 * Market Data Collector (Layer 4)
 * Uses Google Places API (New) when GOOGLE_PLACES_API_KEY / GOOGLE_MAPS_API_KEY is configured.
 * Handles missing keys, API errors, quota limits, and empty results honestly.
 * Never fabricates businesses or places.
 */

import { calculateDistanceKm } from "./locationResolver.js";

const PLACES_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.types",
  "places.primaryType",
  "places.primaryTypeDisplayName"
].join(",");

function normalizePlace(place, centerCoords) {
  const coords = place.location
    ? { lat: place.location.latitude, lng: place.location.longitude }
    : null;
  const distance_km = calculateDistanceKm(centerCoords, coords);

  return {
    place_id: place.id || null,
    name: place.displayName?.text || place.name || "Unnamed Place",
    category: place.primaryTypeDisplayName?.text || place.primaryType || "Business",
    address: place.formattedAddress || "",
    coordinates: coords,
    rating: typeof place.rating === "number" ? place.rating : null,
    review_count: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
    price_level: place.priceLevel || null,
    types: Array.isArray(place.types) ? place.types : [],
    distance_km
  };
}

async function queryPlacesText({ textQuery, centerCoords, radiusMeters, apiKey, fetchFn }) {
  const body = {
    textQuery,
    maxResultCount: 15
  };
  if (centerCoords) {
    body.locationBias = {
      circle: {
        center: { latitude: centerCoords.lat, longitude: centerCoords.lng },
        radius: Math.min(50000, Math.max(500, radiusMeters || 3000))
      }
    };
  }

  const response = await fetchFn(PLACES_TEXT_SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK
    },
    body: JSON.stringify(body),
    signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(8000) : undefined
  });

  if (response.status === 429) {
    return { status: "quota_exceeded", places: [], error: "Google Places API quota exceeded (429)." };
  }
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    return {
      status: "api_error",
      places: [],
      error: `Google Places API error (${response.status})${errText ? `: ${errText.slice(0, 120)}` : ""}`
    };
  }

  const data = await response.json();
  const rawPlaces = Array.isArray(data?.places) ? data.places : [];
  const normalized = rawPlaces.map((p) => normalizePlace(p, centerCoords));
  return {
    status: normalized.length > 0 ? "live" : "empty",
    places: normalized,
    error: null
  };
}

export async function collectMarketData({
  business = "",
  classification = {},
  locationResolution = {},
  options = {}
} = {}) {
  const apiKey = options.apiKey ?? (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY);
  const fetchFn = options.fetchFn || (typeof fetch === "function" ? fetch : null);

  if (!apiKey || !fetchFn) {
    return {
      status: "unavailable_no_key",
      provenance: "Fallback",
      places: [],
      demand_anchors: [],
      queries_executed: [],
      error_detail: "Google Places API key is not configured; live competitor collection skipped."
    };
  }

  if (locationResolution.resolution_status === "invalid" || locationResolution.resolution_status === "ambiguous") {
    return {
      status: "insufficient_location",
      provenance: "Insufficient Data",
      places: [],
      demand_anchors: [],
      queries_executed: [],
      error_detail: locationResolution.clarification_message || "Location must be clarified before collecting market data."
    };
  }

  const locLabel = locationResolution.resolved_name || locationResolution.requested_location;
  const searchTerms = Array.isArray(classification.competitor_search_terms) && classification.competitor_search_terms.length > 0
    ? classification.competitor_search_terms.slice(0, 2)
    : [business];

  const collectedPlaces = [];
  const queries_executed = [];
  let lastError = null;
  let quotaHit = false;

  for (const term of searchTerms) {
    const q = `${term} in ${locLabel}`;
    queries_executed.push(q);
    try {
      const res = await queryPlacesText({
        textQuery: q,
        centerCoords: locationResolution.coordinates,
        radiusMeters: locationResolution.analytical_radius_meters,
        apiKey,
        fetchFn
      });
      if (res.status === "quota_exceeded") {
        quotaHit = true;
        lastError = res.error;
        break;
      }
      if (res.status === "api_error") {
        lastError = res.error;
        continue;
      }
      collectedPlaces.push(...res.places);
    } catch (err) {
      lastError = err.message;
    }
  }

  if (quotaHit) {
    return {
      status: "quota_exceeded",
      provenance: "Fallback",
      places: [],
      demand_anchors: [],
      queries_executed,
      error_detail: lastError
    };
  }

  if (collectedPlaces.length === 0 && lastError) {
    return {
      status: "api_error",
      provenance: "Fallback",
      places: [],
      demand_anchors: [],
      queries_executed,
      error_detail: lastError
    };
  }

  // Optional demand anchor query (offices/colleges/transit/residential hubs)
  let demand_anchors = [];
  if (options.collectAnchors !== false && locationResolution.coordinates) {
    const anchorQuery = `commercial hub OR college OR office park in ${locLabel}`;
    queries_executed.push(anchorQuery);
    try {
      const anchorRes = await queryPlacesText({
        textQuery: anchorQuery,
        centerCoords: locationResolution.coordinates,
        radiusMeters: locationResolution.analytical_radius_meters,
        apiKey,
        fetchFn
      });
      if (anchorRes.status === "live") {
        demand_anchors = anchorRes.places.slice(0, 8);
      }
    } catch {
      // Non-fatal
    }
  }

  return {
    status: collectedPlaces.length > 0 ? "live" : "empty",
    provenance: collectedPlaces.length > 0 ? "Live API Data" : "Insufficient Data",
    places: collectedPlaces,
    demand_anchors,
    queries_executed,
    error_detail: collectedPlaces.length === 0 ? "No matching places returned for this query." : null
  };
}
