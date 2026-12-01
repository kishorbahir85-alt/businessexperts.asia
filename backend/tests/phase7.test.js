import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";
import { validateFinancialResult } from "../src/ai/financeCalculator.js";

function makeLivePlaces(directCount, avgRating = 4.1, anchorsCount = 3) {
  return async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.textQuery.includes("commercial hub")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          places: Array.from({ length: anchorsCount }, (_, i) => ({
            id: `a${i}`,
            displayName: { text: `Commercial Hub ${i + 1}` },
            primaryType: "corporate_office",
            formattedAddress: "Target Locality",
            location: { latitude: 18.592 + i * 0.001, longitude: 73.740 },
            types: ["corporate_office"]
          }))
        })
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        places: Array.from({ length: directCount }, (_, i) => ({
          id: `c${i}`,
          displayName: { text: `Competitor ${i + 1}` },
          primaryType: "store",
          formattedAddress: "Target Locality",
          location: { latitude: 18.593 + i * 0.001, longitude: 73.741 },
          rating: avgRating,
          userRatingCount: 80,
          types: ["store", "tea_house", "cafe", "bakery"]
        }))
      })
    };
  };
}

test("Scenario A: Small Food Business (small budget, high competition, limited capacity)", async () => {
  const report = await buildAnalysisReport({
    business: "Tea stall",
    location: "411057",
    budget: 50000,
    useAI: false,
    marketOptions: { apiKey: "k", fetchFn: makeLivePlaces(11, 4.3, 4), useLiveGeocode: false }
  });
  assert.equal(report.model_id, "food_beverage_micro");
  assert.equal(report.competition_indicators.intensity, "High");
  assert.ok(report.unit_economics.max_daily_capacity > 0);
  assert.equal(validateFinancialResult(report).valid, true);
});

test("Scenario B: Retail Business (moderate budget, local competitors, inventory COGS)", async () => {
  const report = await buildAnalysisReport({
    business: "Mobile accessories shop",
    location: "411038",
    budget: 350000,
    useAI: false,
    marketOptions: { apiKey: "k", fetchFn: makeLivePlaces(4, 4.0, 2), useLiveGeocode: false }
  });
  assert.equal(report.model_id, "retail_store");
  assert.ok(report.capex_allocation.some((c) => c.key === "inventory"));
  assert.equal(validateFinancialResult(report).valid, true);
});

test("Scenario C: Service Business (capacity constrained appointment model)", async () => {
  const report = await buildAnalysisReport({
    business: "Salon",
    location: "Kothrud, Pune",
    budget: 300000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.model_id, "service_salon_clinic");
  assert.ok(report.unit_economics.max_daily_capacity > 0);
  assert.equal(validateFinancialResult(report).valid, true);
});

test("Scenario D: Subscription Business (MRR without x30 daily multiplication)", async () => {
  const report = await buildAnalysisReport({
    business: "Gym",
    location: "Pune",
    budget: 650000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.model_id, "membership_subscription");
  assert.ok(report.unit_economics.monthly_churn_rate_pct > 0);
  assert.equal(validateFinancialResult(report).valid, true);
});

test("Scenario E: Manufacturing (equipment capex, production capacity, working capital)", async () => {
  const report = await buildAnalysisReport({
    business: "Paper cup manufacturing unit",
    location: "Indore",
    budget: 900000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.model_id, "manufacturing_unit");
  assert.ok(report.working_capital > 0);
  assert.ok(report.unit_economics.max_monthly_capacity_units > 0);
  assert.equal(validateFinancialResult(report).valid, true);
});

test("Scenario F: Underfunded Business (preserves budget, shows funding gap & shortfall risks)", async () => {
  const report = await buildAnalysisReport({
    business: "Bakery",
    location: "Pune",
    budget: 80000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.budget, 80000);
  assert.ok(report.funding_gap > 0);
  assert.ok(report.underfunded_components.length > 0);
  assert.ok(report.risk_assessment.risks.some((r) => r.risk_name.includes("Capital Shortfall")));
});

test("Scenario G: Negative Profit (loss preserved, not viable, stabilization action)", async () => {
  const report = await buildAnalysisReport({
    business: "Restaurant",
    location: "Mumbai",
    budget: 1000000,
    useAI: false,
    overrides: { monthly_revenue: 60000, fixed_costs: 120000, variable_cost_pct: 0.42 },
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.ok(report.operating_profit < 0);
  assert.equal(report.break_even_months, null);
  assert.equal(report.feasibility_status, "Not currently viable");
  assert.equal(report.decision_status, "Not recommended yet");
  assert.ok(report.action_plan[0].title.includes("Restructure Unit Economics"));
});

test("Scenario H: Insufficient Market Data (no fabricated competitors, neutral competition score)", async () => {
  const report = await buildAnalysisReport({
    business: "Custom Robotics Repair",
    location: "Nashik",
    budget: 400000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.data_provenance.location_and_competitors, "Fallback");
  assert.equal(report.competitors.direct_count, 0);
  assert.equal(report.score_breakdown.find((d) => d.key === "competition").score, 8);
});

test("Scenario I: Ambiguous Business & Location (clarification required)", async () => {
  const report = await buildAnalysisReport({
    business: "agency",
    location: "near me",
    budget: 100000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });
  assert.equal(report.is_ambiguous, true);
  assert.equal(report.feasibility_status, "Insufficient data to assess");
  assert.ok(report.clarification_questions.length >= 3);
});

