/**
 * Market, Competitor, Demand & Micro-Location Intelligence (Layers 5, 6, 7, 8)
 * Processes collected Places data with deduplication, geographic filtering,
 * relevance classification, honest demand proxies, and strict provenance.
 */

import { calculateDistanceKm } from "./locationResolver.js";

const ARCHETYPE_PLACE_TYPES = {
  food_beverage: {
    direct: ["restaurant", "cafe", "coffee_shop", "bakery", "tea_house", "fast_food_restaurant", "meal_takeaway", "ice_cream_shop"],
    indirect: ["supermarket", "grocery_store", "convenience_store", "bar", "food_court"]
  },
  retail: {
    direct: ["store", "clothing_store", "shoe_store", "electronics_store", "cell_phone_store", "shopping_mall", "department_store", "book_store", "jewelry_store"],
    indirect: ["supermarket", "convenience_store", "discount_store"]
  },
  service_business: {
    direct: ["beauty_salon", "hair_salon", "spa", "barber_shop", "car_wash", "car_repair", "laundry", "veterinary_care", "dentist", "doctor"],
    indirect: ["pharmacy", "wellness_center", "store"]
  },
  subscription: {
    direct: ["gym", "fitness_center", "yoga_studio", "sports_club", "coworking_space"],
    indirect: ["park", "sports_complex", "spa", "wellness_center"]
  },
  asset_heavy_infrastructure: {
    direct: ["electric_vehicle_charging_station", "car_rental", "parking", "gas_station"],
    indirect: ["car_repair", "car_wash", "transit_station"]
  },
  agency: {
    direct: ["marketing_agency", "consultant", "software_company", "corporate_office"],
    indirect: ["coworking_space", "accounting", "lawyer"]
  },
  saas: {
    direct: ["software_company", "corporate_office"],
    indirect: ["coworking_space", "marketing_agency"]
  },
  professional_services: {
    direct: ["consultant", "accounting", "lawyer", "architect"],
    indirect: ["corporate_office", "real_estate_agency"]
  },
  manufacturing: {
    direct: ["manufacturer", "factory", "industrial_equipment_supplier", "wholesaler"],
    indirect: ["warehouse", "storage", "logistics"]
  },
  agriculture: {
    direct: ["farm", "plant_nursery", "agricultural_service"],
    indirect: ["wholesaler", "grocery_store", "farmers_market"]
  },
  franchise: {
    direct: ["restaurant", "cafe", "store", "bakery", "gym"],
    indirect: ["shopping_mall", "convenience_store"]
  }
};

function deduplicatePlaces(places = []) {
  const seen = new Set();
  const unique = [];
  for (const p of places) {
    const key = p.place_id
      ? `id:${p.place_id}`
      : `na:${(p.name || "").toLowerCase().trim()}|${(p.address || "").toLowerCase().trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(p);
    }
  }
  return unique;
}

function classifyCompetitorRelevance(place, business = "", classification = {}) {
  const archetype = classification?.archetype || "custom";
  const typeRule = ARCHETYPE_PLACE_TYPES[archetype] || { direct: [], indirect: [] };

  const placeTypes = (place.types || []).map((t) => String(t).toLowerCase());
  const placeText = `${place.name || ""} ${place.category || ""}`.toLowerCase();

  const bizTokens = (business || "")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const searchTerms = (classification?.competitor_search_terms || []).map((t) => t.toLowerCase());

  const hasDirectToken =
    bizTokens.some((tok) => placeText.includes(tok)) ||
    searchTerms.some((term) => placeText.includes(term));
  const hasDirectType = placeTypes.some((t) => typeRule.direct.includes(t));

  if (hasDirectToken || hasDirectType) {
    return "direct";
  }

  const hasIndirectType = placeTypes.some((t) => typeRule.indirect.includes(t));
  if (hasIndirectType) {
    return "indirect";
  }

  return "irrelevant";
}

export function analyzeLocalMarket({
  business = "",
  classification = {},
  locationResolution = {},
  collectedData = {}
} = {}) {
  const isLive = collectedData.status === "live";
  const center = locationResolution.coordinates;
  const maxRadiusKm = ((locationResolution.analytical_radius_meters || 5000) / 1000) * 1.5;

  // 1. Deduplicate & geographically filter collected places
  const deduped = deduplicatePlaces(collectedData.places || []).map((p) => ({
    ...p,
    distance_km: p.distance_km != null ? p.distance_km : calculateDistanceKm(center, p.coordinates)
  }));

  const geoFiltered = deduped.filter((p) => {
    if (center && p.distance_km != null) {
      return p.distance_km <= maxRadiusKm;
    }
    return true;
  });

  // 2. Classify into direct, indirect, irrelevant
  const direct_competitors = [];
  const indirect_competitors = [];
  let excluded_irrelevant_count = 0;

  for (const place of geoFiltered) {
    const relevance = classifyCompetitorRelevance(place, business, classification);
    if (relevance === "direct") {
      direct_competitors.push({ ...place, relevance: "direct" });
    } else if (relevance === "indirect") {
      indirect_competitors.push({ ...place, relevance: "indirect" });
    } else {
      excluded_irrelevant_count += 1;
    }
  }

  direct_competitors.sort((a, b) => (a.distance_km ?? 999) - (b.distance_km ?? 999));
  indirect_competitors.sort((a, b) => (a.distance_km ?? 999) - (b.distance_km ?? 999));

  const direct_count = direct_competitors.length;
  const indirect_count = indirect_competitors.length;

  // 3. Distance distribution & density
  const allRelevant = [...direct_competitors, ...indirect_competitors];
  const distance_distribution = {
    within_1km: allRelevant.filter((p) => p.distance_km != null && p.distance_km <= 1).length,
    within_3km: allRelevant.filter((p) => p.distance_km != null && p.distance_km > 1 && p.distance_km <= 3).length,
    beyond_3km: allRelevant.filter((p) => p.distance_km != null && p.distance_km > 3).length
  };

  const radiusKm = (locationResolution.analytical_radius_meters || 3000) / 1000;
  const areaKm2 = Math.PI * radiusKm * radiusKm;
  const competitor_density_per_km2 = isLive && areaKm2 > 0
    ? Number((direct_count / areaKm2).toFixed(2))
    : null;

  let competition_intensity = "Insufficient Data";
  if (isLive) {
    if (direct_count >= 10) competition_intensity = "High";
    else if (direct_count >= 4) competition_intensity = "Moderate";
    else competition_intensity = "Low";
  }

  // 4. Competitor clusters & gaps (strictly derived from live records when available)
  const categoryCounts = {};
  for (const c of allRelevant) {
    const cat = c.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  }
  const competitor_clusters = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, count]) => ({ category, count }));

  const competitive_gaps = [];
  if (isLive) {
    const rated = direct_competitors.filter((c) => typeof c.rating === "number");
    const avgRating = rated.length > 0
      ? Number((rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(2))
      : null;
    if (direct_count === 0) {
      competitive_gaps.push("No direct competitors returned in the immediate search radius; verify whether demand exists before assuming first-mover advantage.");
    } else if (avgRating !== null && avgRating < 4.0) {
      competitive_gaps.push(`Existing direct competitors average ${avgRating}/5 rating, suggesting service-quality or consistency differentiation opportunities.`);
    } else if (distance_distribution.within_1km === 0 && direct_count > 0) {
      competitive_gaps.push("Direct competitors are clustered beyond 1 km, leaving an immediate micro-catchment convenience gap.");
    }
  }

  // 5. Demand Intelligence (NEVER fabricates pedestrian footfall or derives footfall from reviews)
  const demandAnchors = (collectedData.demand_anchors || []).map((a) => ({
    name: a.name,
    category: a.category,
    distance_km: a.distance_km
  }));

  const demand_indicators = [];
  if (demandAnchors.length > 0) {
    demand_indicators.push({
      indicator: "Nearby Commercial & Institutional Anchors",
      value: `${demandAnchors.length} observed anchors within ${radiusKm} km`,
      is_proxy: true,
      provenance: "Live API Data",
      explanation: "Presence of nearby workplaces, colleges, or commercial hubs used as a demand proxy (not a measured pedestrian count)."
    });
  }

  for (const ind of (classification.demand_indicators || []).slice(0, 3)) {
    demand_indicators.push({
      indicator: ind,
      value: isLive ? "Relevant local context observed" : "Unmeasured (proxy indicator)",
      is_proxy: true,
      provenance: "Estimated",
      explanation: "Business-specific demand driver; actual local customer volume requires on-ground observation."
    });
  }

  // 6. Micro-Location Analysis (ranks only when evidence exists; never fabricates rent/traffic/population)
  const micro_location_analysis = {
    evaluated_area: locationResolution.resolved_name || locationResolution.requested_location || "Unspecified",
    analytical_radius_km: radiusKm,
    suitability_summary: isLive
      ? `Evaluated ${direct_count} direct and ${indirect_count} indirect competitors within ${maxRadiusKm.toFixed(1)} km of ${locationResolution.resolved_name || locationResolution.requested_location}.`
      : `Live spatial competitor/anchor data is unavailable (${collectedData.error_detail || "no live API data"}). No micro-location ranking fabricated.`,
    ranked_clusters: isLive && competitor_clusters.length > 0
      ? competitor_clusters.map((cl, idx) => ({
          rank: idx + 1,
          cluster: cl.category,
          observed_count: cl.count,
          rationale: `Observed ${cl.count} relevant ${cl.category} listings in ${locationResolution.resolved_name}.`
        }))
      : [],
    provenance: isLive ? "Derived" : "Insufficient Data"
  };

  // 7. Data Quality & Provenance
  let data_quality = "Insufficient Data";
  if (isLive && (direct_count + indirect_count) >= 3) {
    data_quality = "High";
  } else if (isLive) {
    data_quality = "Moderate";
  } else if (locationResolution.resolution_status === "resolved_reference") {
    data_quality = "Low";
  }

  const provenance = {
    location_resolution: locationResolution.data_provenance || "User-Provided",
    competitors: isLive ? "Live API Data" : (collectedData.provenance || "Fallback"),
    demand_indicators: demandAnchors.length > 0 ? "Derived" : "Estimated",
    micro_location: micro_location_analysis.provenance
  };

  const limitations = [];
  if (!isLive) {
    limitations.push(
      collectedData.error_detail || "Live competitor data unavailable; competitor counts and density are not fabricated."
    );
  }
  limitations.push("Pedestrian footfall is not directly measured; demand indicators represent qualitative/anchor proxies only.");

  return {
    location_resolution: locationResolution,
    coordinates: locationResolution.coordinates || null,
    market_data: {
      collection_status: collectedData.status || "unavailable_no_key",
      queries_executed: collectedData.queries_executed || [],
      total_places_scanned: geoFiltered.length,
      excluded_irrelevant_count
    },
    competitors: {
      direct: direct_competitors,
      indirect: indirect_competitors,
      direct_count,
      indirect_count,
      excluded_irrelevant_count
    },
    competition_indicators: {
      intensity: competition_intensity,
      density_per_km2: competitor_density_per_km2,
      distance_distribution,
      clusters: competitor_clusters,
      competitive_gaps
    },
    demand_indicators,
    catchment_context: {
      radius_km: radiusKm,
      anchors_observed: demandAnchors,
      locality: locationResolution.locality,
      city: locationResolution.city
    },
    micro_location_analysis,
    data_quality,
    provenance,
    limitations
  };
}
