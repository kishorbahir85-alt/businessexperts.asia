/**
 * Location Resolution Engine (Layer 3)
 * Resolves cities, localities, pincodes, and coordinates accurately.
 * Never silently substitutes another location.
 */

import { parseLocationAndCurrency } from "./geoCurrency.js";

const VERIFIED_PINCODES = {
  "411038": { locality: "Kothrud", city: "Pune", state: "Maharashtra", country: "India", lat: 18.5074, lng: 73.8077 },
  "411057": { locality: "Hinjawadi", city: "Pune", state: "Maharashtra", country: "India", lat: 18.5913, lng: 73.7389 },
  "411004": { locality: "Deccan Gymkhana", city: "Pune", state: "Maharashtra", country: "India", lat: 18.5196, lng: 73.8414 },
  "411014": { locality: "Viman Nagar", city: "Pune", state: "Maharashtra", country: "India", lat: 18.5679, lng: 73.9143 },
  "400050": { locality: "Bandra West", city: "Mumbai", state: "Maharashtra", country: "India", lat: 19.0596, lng: 72.8295 },
  "400001": { locality: "Fort", city: "Mumbai", state: "Maharashtra", country: "India", lat: 18.9322, lng: 72.8330 },
  "560034": { locality: "Koramangala", city: "Bengaluru", state: "Karnataka", country: "India", lat: 12.9352, lng: 77.6245 },
  "560001": { locality: "MG Road", city: "Bengaluru", state: "Karnataka", country: "India", lat: 12.9756, lng: 77.6066 },
  "110001": { locality: "Connaught Place", city: "New Delhi", state: "Delhi", country: "India", lat: 28.6315, lng: 77.2167 },
  "500081": { locality: "HITEC City", city: "Hyderabad", state: "Telangana", country: "India", lat: 17.4435, lng: 78.3772 }
};

const VERIFIED_AREAS = {
  "hinjewadi, pune": { locality: "Hinjewadi", city: "Pune", lat: 18.5913, lng: 73.7389 },
  "kothrud, pune": { locality: "Kothrud", city: "Pune", lat: 18.5074, lng: 73.8077 },
  "viman nagar, pune": { locality: "Viman Nagar", city: "Pune", lat: 18.5679, lng: 73.9143 },
  "baner, pune": { locality: "Baner", city: "Pune", lat: 18.5590, lng: 73.7868 },
  "wakad, pune": { locality: "Wakad", city: "Pune", lat: 18.5987, lng: 73.7688 },
  "bandra, mumbai": { locality: "Bandra", city: "Mumbai", lat: 19.0596, lng: 72.8295 },
  "andheri, mumbai": { locality: "Andheri", city: "Mumbai", lat: 19.1136, lng: 72.8697 },
  "koramangala, bangalore": { locality: "Koramangala", city: "Bengaluru", lat: 12.9352, lng: 77.6245 },
  "koramangala, bengaluru": { locality: "Koramangala", city: "Bengaluru", lat: 12.9352, lng: 77.6245 },
  "indiranagar, bangalore": { locality: "Indiranagar", city: "Bengaluru", lat: 12.9784, lng: 77.6408 },
  "indiranagar, bengaluru": { locality: "Indiranagar", city: "Bengaluru", lat: 12.9784, lng: 77.6408 },
  "pune": { locality: null, city: "Pune", lat: 18.5204, lng: 73.8567 },
  "mumbai": { locality: null, city: "Mumbai", lat: 19.0760, lng: 72.8777 },
  "bangalore": { locality: null, city: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  "bengaluru": { locality: null, city: "Bengaluru", lat: 12.9716, lng: 77.5946 },
  "delhi": { locality: null, city: "New Delhi", lat: 28.6139, lng: 77.2090 },
  "new delhi": { locality: null, city: "New Delhi", lat: 28.6139, lng: 77.2090 },
  "hyderabad": { locality: null, city: "Hyderabad", lat: 17.3850, lng: 78.4867 },
  "chennai": { locality: null, city: "Chennai", lat: 13.0827, lng: 80.2707 },
  "kolkata": { locality: null, city: "Kolkata", lat: 22.5726, lng: 88.3639 },
  "ahmedabad": { locality: null, city: "Ahmedabad", lat: 23.0225, lng: 72.5714 },
  "surat": { locality: null, city: "Surat", lat: 21.1702, lng: 72.8311 },
  "nashik": { locality: null, city: "Nashik", lat: 19.9975, lng: 73.7898 },
  "indore": { locality: null, city: "Indore", lat: 22.7196, lng: 75.8577 },
  "jaipur": { locality: null, city: "Jaipur", lat: 26.9124, lng: 75.7873 },
  "chandigarh": { locality: null, city: "Chandigarh", lat: 30.7333, lng: 76.7794 },
  "kochi": { locality: null, city: "Kochi", lat: 9.9312, lng: 76.2673 },
  "london": { locality: null, city: "London", lat: 51.5072, lng: -0.1276 },
  "dubai": { locality: null, city: "Dubai", lat: 25.2048, lng: 55.2708 },
  "singapore": { locality: null, city: "Singapore", lat: 1.3521, lng: 103.8198 },
  "new york": { locality: null, city: "New York", lat: 40.7128, lng: -74.0060 }
};

const AMBIGUOUS_LOCATIONS = new Set([
  "near me", "here", "anywhere", "global", "worldwide", "india", "usa", "uk", "city", "town", "village", "area"
]);

export function calculateDistanceKm(coordA, coordB) {
  if (!coordA || !coordB || coordA.lat == null || coordA.lng == null || coordB.lat == null || coordB.lng == null) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(coordB.lat - coordA.lat);
  const dLng = toRad(coordB.lng - coordA.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coordA.lat)) * Math.cos(toRad(coordB.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export async function resolveLocation(locationInput = "", options = {}) {
  const raw = (locationInput || "").trim();
  const geo = parseLocationAndCurrency(raw);
  const fetchFn = options.fetchFn || (typeof fetch === "function" ? fetch : null);
  const apiKey = options.apiKey ?? (process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY);

  if (!raw) {
    return {
      requested_location: raw,
      resolved_name: null,
      locality: null,
      city: null,
      pincode: null,
      country: geo.country,
      currencySymbol: geo.currencySymbol,
      locale: geo.locale,
      coordinates: null,
      analytical_radius_meters: 5000,
      resolution_status: "invalid",
      data_provenance: "Insufficient Data",
      clarification_needed: true,
      clarification_message: "Please provide a specific city, locality, or 6-digit pincode."
    };
  }

  const lower = raw.toLowerCase();

  // 1. Ambiguous location check
  if (AMBIGUOUS_LOCATIONS.has(lower)) {
    return {
      requested_location: raw,
      resolved_name: raw,
      locality: null,
      city: null,
      pincode: null,
      country: geo.country,
      currencySymbol: geo.currencySymbol,
      locale: geo.locale,
      coordinates: null,
      analytical_radius_meters: 5000,
      resolution_status: "ambiguous",
      data_provenance: "Insufficient Data",
      clarification_needed: true,
      clarification_message: `"${raw}" is too broad for local market analysis. Please specify a city, neighborhood, or pincode.`
    };
  }

  // 2. Explicit coordinate pair (e.g. "18.5204, 73.8567")
  const coordMatch = raw.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lng = Number(coordMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return {
        requested_location: raw,
        resolved_name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        locality: null,
        city: null,
        pincode: null,
        country: geo.country,
        currencySymbol: geo.currencySymbol,
        locale: geo.locale,
        coordinates: { lat, lng },
        analytical_radius_meters: 3000,
        resolution_status: "resolved_coordinates",
        data_provenance: "User-Provided",
        clarification_needed: false,
        clarification_message: null
      };
    }
  }

  // 3. 6-digit Indian pincode lookup
  const pinMatch = raw.match(/\b(\d{6})\b/);
  if (pinMatch && VERIFIED_PINCODES[pinMatch[1]]) {
    const p = VERIFIED_PINCODES[pinMatch[1]];
    return {
      requested_location: raw,
      resolved_name: `${p.locality}, ${p.city} (${pinMatch[1]})`,
      locality: p.locality,
      city: p.city,
      pincode: pinMatch[1],
      country: p.country,
      currencySymbol: geo.currencySymbol,
      locale: geo.locale,
      coordinates: { lat: p.lat, lng: p.lng },
      analytical_radius_meters: 3000,
      resolution_status: "resolved_reference",
      data_provenance: "Verified Data",
      clarification_needed: false,
      clarification_message: null
    };
  }

  // 4. Verified reference lookup FIRST so known localities/cities resolve without needing billed Geocoding
  if (VERIFIED_AREAS[lower]) {
    const ref = VERIFIED_AREAS[lower];
    return {
      requested_location: raw,
      resolved_name: ref.locality ? `${ref.locality}, ${ref.city}` : ref.city,
      locality: ref.locality,
      city: ref.city,
      pincode: pinMatch ? pinMatch[1] : null,
      country: geo.country,
      currencySymbol: geo.currencySymbol,
      locale: geo.locale,
      coordinates: { lat: ref.lat, lng: ref.lng },
      analytical_radius_meters: ref.locality ? 3000 : 8000,
      resolution_status: "resolved_reference",
      data_provenance: "Verified Data",
      clarification_needed: false,
      clarification_message: null
    };
  }

  // 5. Live Google Geocoding API when key is configured (graceful billing-disabled fallback)
  let geocodingNote = null;
  if (apiKey && fetchFn && options.useLiveGeocode !== false) {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(raw)}&key=${encodeURIComponent(apiKey)}`;
      const res = await fetchFn(url, {
        signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(8000) : undefined
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status === "REQUEST_DENIED" || data.status === "OVER_QUERY_LIMIT") {
          const isBilling = /billing/i.test(data.error_message || "");
          geocodingNote = isBilling
            ? "Google Geocoding skipped (Google Cloud Billing disabled); coordinates unavailable for unmapped locations."
            : `Google Geocoding unavailable (${data.status}).`;
        } else if (data.status === "OK" && Array.isArray(data.results) && data.results.length > 0) {
          const top = data.results[0];
          const loc = top.geometry?.location;
          const comps = top.address_components || [];
          const findComp = (type) => comps.find((c) => c.types?.includes(type))?.long_name || null;
          const locality = findComp("sublocality_level_1") || findComp("sublocality") || findComp("neighborhood");
          const city = findComp("locality") || findComp("administrative_area_level_2");
          const postal = findComp("postal_code") || (pinMatch ? pinMatch[1] : null);

          return {
            requested_location: raw,
            resolved_name: top.formatted_address || raw,
            locality,
            city,
            pincode: postal,
            country: findComp("country") || geo.country,
            currencySymbol: geo.currencySymbol,
            locale: geo.locale,
            coordinates: loc ? { lat: loc.lat, lng: loc.lng } : null,
            analytical_radius_meters: locality || postal ? 3000 : 8000,
            resolution_status: "resolved_live",
            data_provenance: "Live API Data",
            clarification_needed: false,
            clarification_message: null
          };
        }
      }
    } catch (err) {
      geocodingNote = `Google Geocoding fallback (${err.message}).`;
    }
  }

  // 6. Preserve exact user text without silently substituting another location or fabricating coordinates
  const parts = raw.split(",").map((p) => p.trim()).filter(Boolean);
  return {
    requested_location: raw,
    resolved_name: raw,
    locality: parts.length > 1 ? parts[0] : null,
    city: parts.length > 1 ? parts[parts.length - 1] : raw,
    pincode: pinMatch ? pinMatch[1] : null,
    country: geo.country,
    currencySymbol: geo.currencySymbol,
    locale: geo.locale,
    coordinates: null,
    analytical_radius_meters: parts.length > 1 || pinMatch ? 3000 : 8000,
    resolution_status: "text_only",
    data_provenance: "User-Provided",
    resolution_note: geocodingNote || "Coordinates unavailable for this location; using exact user-provided area name.",
    clarification_needed: false,
    clarification_message: null
  };
}
