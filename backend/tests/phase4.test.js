import test from "node:test";
import assert from "node:assert/strict";
import { resolveLocation, calculateDistanceKm } from "../src/ai/locationResolver.js";
import { collectMarketData } from "../src/ai/placesCollector.js";
import { analyzeLocalMarket } from "../src/ai/marketIntelligence.js";
import { classifyBusinessDeterministic } from "../src/ai/businessClassifier.js";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";

test("Location resolver handles city, locality, pincode, coordinates, and never substitutes", async () => {
  const pinRes = await resolveLocation("411038", { useLiveGeocode: false });
  assert.equal(pinRes.locality, "Kothrud");
  assert.equal(pinRes.city, "Pune");
  assert.equal(pinRes.pincode, "411038");
  assert.ok(pinRes.coordinates && pinRes.coordinates.lat > 18);
  assert.equal(pinRes.data_provenance, "Verified Data");

  const locRes = await resolveLocation("Hinjewadi, Pune", { useLiveGeocode: false });
  assert.equal(locRes.locality, "Hinjewadi");
  assert.equal(locRes.city, "Pune");

  const coordRes = await resolveLocation("18.5204, 73.8567", { useLiveGeocode: false });
  assert.equal(coordRes.resolution_status, "resolved_coordinates");
  assert.deepEqual(coordRes.coordinates, { lat: 18.5204, lng: 73.8567 });

  // Unlisted city must NOT be silently replaced with Pune/Mumbai
  const customCity = await resolveLocation("Aurangabad", { useLiveGeocode: false });
  assert.equal(customCity.city, "Aurangabad");
  assert.equal(customCity.resolved_name, "Aurangabad");
  assert.equal(customCity.coordinates, null);
  assert.equal(customCity.resolution_status, "text_only");
});

test("Ambiguous and invalid locations trigger clarification without fabrication", async () => {
  const empty = await resolveLocation("", { useLiveGeocode: false });
  assert.equal(empty.resolution_status, "invalid");
  assert.equal(empty.clarification_needed, true);

  const vague = await resolveLocation("near me", { useLiveGeocode: false });
  assert.equal(vague.resolution_status, "ambiguous");
  assert.equal(vague.clarification_needed, true);
  assert.equal(vague.data_provenance, "Insufficient Data");
});

test("Haversine distance calculation is accurate", () => {
  const hinjewadi = { lat: 18.5913, lng: 73.7389 };
  const kothrud = { lat: 18.5074, lng: 73.8077 };
  const dist = calculateDistanceKm(hinjewadi, kothrud);
  assert.ok(dist > 10 && dist < 14, `Expected ~11.8km, got ${dist}`);
});

test("Missing API key, API error, quota exceeded, and empty results never fabricate competitors", async () => {
  const loc = await resolveLocation("411057", { useLiveGeocode: false });
  const cls = classifyBusinessDeterministic("Tea stall", "Hinjewadi, Pune", 50000);

  // 1. Missing API key
  const noKey = await collectMarketData({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    options: { apiKey: "" }
  });
  assert.equal(noKey.status, "unavailable_no_key");
  assert.equal(noKey.provenance, "Fallback");
  assert.equal(noKey.places.length, 0);

  // 2. API error (500)
  const apiErr = await collectMarketData({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    options: {
      apiKey: "test-key",
      fetchFn: async () => ({ ok: false, status: 500, text: async () => "Internal Error" })
    }
  });
  assert.equal(apiErr.status, "api_error");
  assert.equal(apiErr.provenance, "Fallback");
  assert.equal(apiErr.places.length, 0);

  // 3. Quota exceeded (429)
  const quota = await collectMarketData({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    options: {
      apiKey: "test-key",
      fetchFn: async () => ({ ok: false, status: 429, text: async () => "Quota" })
    }
  });
  assert.equal(quota.status, "quota_exceeded");
  assert.equal(quota.places.length, 0);

  // 4. Empty results
  const empty = await collectMarketData({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    options: {
      apiKey: "test-key",
      collectAnchors: false,
      fetchFn: async () => ({ ok: true, status: 200, json: async () => ({ places: [] }) })
    }
  });
  assert.equal(empty.status, "empty");
  assert.equal(empty.provenance, "Insufficient Data");
});

test("Live Places data: deduplicates, filters by radius, classifies direct/indirect/irrelevant", async () => {
  const loc = await resolveLocation("411057", { useLiveGeocode: false }); // Hinjewadi 18.5913, 73.7389 (3km radius -> 4.5km max)
  const cls = classifyBusinessDeterministic("Tea stall", "Hinjewadi, Pune", 50000);

  const mockFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.textQuery.includes("commercial hub")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          places: [
            {
              id: "anchor-1",
              displayName: { text: "Rajiv Gandhi Infotech Park" },
              primaryType: "corporate_office",
              formattedAddress: "Hinjewadi Phase 1, Pune",
              location: { latitude: 18.5920, longitude: 73.7400 },
              types: ["corporate_office"]
            }
          ]
        })
      };
    }

    return {
      ok: true,
      status: 200,
      json: async () => ({
        places: [
          {
            id: "p1",
            displayName: { text: "Amrutulya Chai Point" },
            primaryType: "tea_house",
            formattedAddress: "Phase 1, Hinjewadi",
            location: { latitude: 18.5930, longitude: 73.7410 },
            rating: 4.3,
            userRatingCount: 210,
            types: ["tea_house", "cafe"]
          },
          // Duplicate p1
          {
            id: "p1",
            displayName: { text: "Amrutulya Chai Point" },
            primaryType: "tea_house",
            formattedAddress: "Phase 1, Hinjewadi",
            location: { latitude: 18.5930, longitude: 73.7410 },
            types: ["tea_house"]
          },
          // Indirect competitor (supermarket)
          {
            id: "p2",
            displayName: { text: "FreshMart Supermarket" },
            primaryType: "supermarket",
            formattedAddress: "Phase 1, Hinjewadi",
            location: { latitude: 18.5950, longitude: 73.7420 },
            types: ["supermarket"]
          },
          // Irrelevant business (hardware store) -> must be excluded
          {
            id: "p3",
            displayName: { text: "Apex Hardware & Tools" },
            primaryType: "hardware_store",
            formattedAddress: "Phase 1, Hinjewadi",
            location: { latitude: 18.5940, longitude: 73.7400 },
            types: ["hardware_store"]
          },
          // Far outside radius (~12km away in Kothrud) -> must be geo-filtered
          {
            id: "p4",
            displayName: { text: "Far Away Chai" },
            primaryType: "tea_house",
            formattedAddress: "Kothrud, Pune",
            location: { latitude: 18.5074, longitude: 73.8077 },
            types: ["tea_house"]
          }
        ]
      })
    };
  };

  const collected = await collectMarketData({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    options: { apiKey: "test-key", fetchFn: mockFetch }
  });

  // Verify business-specific search terms used
  assert.ok(collected.queries_executed.some((q) => q.toLowerCase().includes("tea stall")));

  const intel = analyzeLocalMarket({
    business: "Tea stall",
    classification: cls,
    locationResolution: loc,
    collectedData: collected
  });

  assert.equal(intel.competitors.direct_count, 1);
  assert.equal(intel.competitors.indirect_count, 1);
  assert.equal(intel.competitors.excluded_irrelevant_count, 1);
  assert.equal(intel.provenance.competitors, "Live API Data");
  assert.ok(intel.demand_indicators.every((d) => d.is_proxy === true));
  assert.ok(intel.catchment_context.anchors_observed.length === 1);
});

test("Unified buildAnalysisReport integrates Phase 4 fields for unusual business without API key", async () => {
  const report = await buildAnalysisReport({
    business: "Hydroponic Saffron Micro-Farm",
    location: "Nashik",
    budget: 500000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  assert.equal(report.location_resolution.city, "Nashik");
  assert.equal(report.data_provenance.location_and_competitors, "Fallback");
  assert.equal(report.competitors.direct_count, 0);
  assert.equal(report.competition_indicators.intensity, "Insufficient Data");
  assert.ok(report.micro_location_analysis.suitability_summary.length > 10);
  assert.ok(report.data_limitations.length >= 2);
});
