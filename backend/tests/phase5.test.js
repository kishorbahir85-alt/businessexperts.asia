import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";
import {
  extractCapexChartData,
  extractProjectionChartData,
  extractMarketRadarModel
} from "../../apps/business-ai/src/utils/reportAdapter.js";

test("Report adapter binds food, retail, service, subscription, and manufacturing backend payloads", async () => {
  const cases = [
    { business: "Tea stall", location: "Hinjewadi, Pune", budget: 50000 },
    { business: "Clothing retail store", location: "Nashik", budget: 150000 },
    { business: "Salon", location: "Kothrud, Pune", budget: 300000 },
    { business: "Gym", location: "Pune", budget: 600000 },
    { business: "Paper cup manufacturing unit", location: "Indore", budget: 900000 }
  ];

  for (const tc of cases) {
    const report = await buildAnalysisReport({
      ...tc,
      useAI: false,
      marketOptions: { apiKey: "", useLiveGeocode: false }
    });

    const capex = extractCapexChartData(report);
    const proj = extractProjectionChartData(report);
    const radar = extractMarketRadarModel(report);

    assert.ok(capex.length >= 3, `Expected capex items for ${tc.business}`);
    const capexTotal = capex.reduce((s, i) => s + i.value, 0);
    assert.equal(capexTotal, report.required_investment);

    assert.equal(proj.length, 6);
    for (let i = 0; i < 6; i++) {
      assert.equal(proj[i].revenue, report.projection_series[i].revenue);
      assert.equal(proj[i].expenses, report.projection_series[i].expenses);
      assert.equal(proj[i].profit, report.projection_series[i].profit);
    }

    assert.equal(radar.resolvedName, report.location_resolution.resolved_name);
    assert.equal(radar.competitorProvenance, "Fallback");
    assert.equal(radar.directCount, 0);
  }
});

test("Report adapter preserves underfunded budget, zero/negative profit, and null payback", async () => {
  const report = await buildAnalysisReport({
    business: "Bakery",
    location: "Pune",
    budget: 50000,
    useAI: false,
    overrides: {
      monthly_revenue: 40000,
      fixed_costs: 90000,
      variable_cost_pct: 0.45,
      required_investment: 450000
    },
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  assert.equal(report.budget, 50000);
  assert.equal(report.funding_gap, 400000);
  assert.ok(report.operating_profit < 0);
  assert.equal(report.break_even_months, null);
  assert.equal(report.break_even, "Not achievable at current assumptions");

  const proj = extractProjectionChartData(report);
  assert.ok(proj[0].profit < 0);
});

test("Report adapter binds live competitor data and proxy demand indicators accurately", async () => {
  const mockFetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.textQuery.includes("commercial hub")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          places: [
            {
              id: "a1",
              displayName: { text: "IT Park Hub" },
              primaryType: "corporate_office",
              formattedAddress: "Hinjewadi, Pune",
              location: { latitude: 18.592, longitude: 73.740 },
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
            id: "c1",
            displayName: { text: "Chai Sutta Bar" },
            primaryType: "tea_house",
            formattedAddress: "Hinjewadi Phase 1",
            location: { latitude: 18.593, longitude: 73.741 },
            rating: 4.4,
            userRatingCount: 150,
            types: ["tea_house"]
          },
          {
            id: "irr1",
            displayName: { text: "City Hardware" },
            primaryType: "hardware_store",
            formattedAddress: "Hinjewadi Phase 1",
            location: { latitude: 18.594, longitude: 73.741 },
            types: ["hardware_store"]
          }
        ]
      })
    };
  };

  const report = await buildAnalysisReport({
    business: "Tea stall",
    location: "411057",
    budget: 80000,
    useAI: false,
    marketOptions: { apiKey: "test-key", fetchFn: mockFetch, useLiveGeocode: false }
  });

  const radar = extractMarketRadarModel(report);
  assert.equal(radar.competitorProvenance, "Live API Data");
  assert.equal(radar.directCount, 1);
  assert.equal(radar.excludedIrrelevantCount, 1);
  assert.equal(radar.directCompetitors[0].name, "Chai Sutta Bar");
  assert.equal(radar.anchorsObserved.length, 1);
  assert.ok(radar.demandIndicators.every((d) => d.is_proxy === true));
});
