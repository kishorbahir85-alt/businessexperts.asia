import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";
import { generateGrowthPlaybook } from "../src/ai/growthEngine.js";

function makeLivePlacesFetch({ directCount = 3, avgRating = 4.2, anchorsCount = 3 } = {}) {
  return async (_url, init) => {
    const body = JSON.parse(init.body);
    if (body.textQuery.includes("commercial hub")) {
      const anchors = Array.from({ length: anchorsCount }, (_, i) => ({
        id: `a${i}`,
        displayName: { text: `Tech Park ${i + 1}` },
        primaryType: "corporate_office",
        formattedAddress: "Hinjewadi, Pune",
        location: { latitude: 18.592 + i * 0.001, longitude: 73.740 },
        types: ["corporate_office"]
      }));
      return { ok: true, status: 200, json: async () => ({ places: anchors }) };
    }
    const places = Array.from({ length: directCount }, (_, i) => ({
      id: `c${i}`,
      displayName: { text: `Tea Spot ${i + 1}` },
      primaryType: "tea_house",
      formattedAddress: "Hinjewadi, Pune",
      location: { latitude: 18.593 + i * 0.002, longitude: 73.741 },
      rating: avgRating,
      userRatingCount: 100,
      types: ["tea_house"]
    }));
    return { ok: true, status: 200, json: async () => ({ places }) };
  };
}

test("Highly profitable business with strong live market evidence is rated Viable", async () => {
  const report = await buildAnalysisReport({
    business: "Tea stall",
    location: "411057",
    budget: 150000,
    useAI: false,
    marketOptions: {
      apiKey: "test-key",
      fetchFn: makeLivePlacesFetch({ directCount: 3, avgRating: 3.7, anchorsCount: 5 }),
      useLiveGeocode: false
    }
  });

  assert.equal(report.feasibility_status, "Viable");
  assert.equal(report.decision_status, "Highly Recommended");
  assert.ok(report.score >= 76);
  assert.equal(report.score_breakdown.length, 7);
  const sum = report.score_breakdown.reduce((s, d) => s + d.score, 0);
  assert.equal(sum, report.score);
  assert.ok(report.score_methodology.note.includes("not a validated probability"));
});

test("Adequately funded business with negative profit is NOT recommended", async () => {
  const report = await buildAnalysisReport({
    business: "Bakery",
    location: "411038",
    budget: 2000000, // Huge budget, but negative unit economics
    useAI: false,
    overrides: {
      monthly_revenue: 50000,
      fixed_costs: 90000,
      variable_cost_pct: 0.42
    },
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  assert.ok(report.operating_profit < 0);
  assert.equal(report.feasibility_status, "Not currently viable");
  assert.equal(report.decision_status, "Not recommended yet");
  assert.ok(report.decision_reasoning.reasons_against.length > 0);
  assert.ok(report.risk_assessment.risks.some((r) => r.risk_name.includes("Negative or Zero Operating Profit")));
});

test("Profitable business with insufficient budget separates economics from capital adequacy", async () => {
  const report = await buildAnalysisReport({
    business: "Bakery",
    location: "Pune",
    budget: 100000, // Low budget vs ~450k required
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  assert.ok(report.funding_gap > 0);
  assert.equal(report.financial_viability.summary, "Attractive business with insufficient capital");
  const finDim = report.score_breakdown.find((d) => d.key === "financial_viability");
  const capDim = report.score_breakdown.find((d) => d.key === "capital_adequacy");
  assert.ok(finDim.score > capDim.score);
  assert.ok(report.risk_assessment.risks.some((r) => r.risk_name.includes("Capital Shortfall")));
  assert.ok(report.risk_assessment.risks.some((r) => r.category === "Operational"));
});

test("Insufficient market evidence gives neutral competition score (not 0 or 15) and discloses gap", async () => {
  const report = await buildAnalysisReport({
    business: "Salon",
    location: "Nashik",
    budget: 400000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  const compDim = report.score_breakdown.find((d) => d.key === "competition");
  assert.equal(compDim.score, 8);
  assert.equal(compDim.data_availability, "Insufficient Data");
  assert.ok(report.risk_assessment.risks.some((r) => r.risk_name.includes("Unverified Local Market")));
});

test("Ambiguous business + vague location produces Insufficient data to assess", async () => {
  const report = await buildAnalysisReport({
    business: "farming",
    location: "near me",
    budget: 300000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  assert.equal(report.feasibility_status, "Insufficient data to assess");
  assert.equal(report.decision_status, "Not recommended yet");
  assert.ok(report.clarification_questions.length >= 2);
});

test("High competition lowers competition score and identifies differentiation gap when ratings < 4.0", async () => {
  const report = await buildAnalysisReport({
    business: "Tea stall",
    location: "411057",
    budget: 100000,
    useAI: false,
    marketOptions: {
      apiKey: "test-key",
      fetchFn: makeLivePlacesFetch({ directCount: 12, avgRating: 3.6, anchorsCount: 2 }),
      useLiveGeocode: false
    }
  });

  const compDim = report.score_breakdown.find((d) => d.key === "competition");
  assert.equal(report.competition_indicators.intensity, "High");
  assert.equal(compDim.score, 7);
  assert.ok(report.risk_assessment.risks.some((r) => r.risk_name.includes("High Local Competitor Saturation")));
});

test("Growth playbook suppresses expansion advice when operating profit <= 0", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const playbook = await generateGrowthPlaybook({
    business: "Bakery",
    location: "Pune",
    category: "Food & Beverage",
    financialContext: { operating_profit: -15000, funding_gap: 100000 }
  });

  if (originalKey) process.env.GEMINI_API_KEY = originalKey;

  assert.equal(playbook.tips.length, 8);
  const growthTip = playbook.tips.find((t) => t.badge === "08");
  assert.ok(growthTip.title.includes("Stabilize Unit Economics"));
  assert.ok(playbook.tips.every((t) => t.priority && t.basis));
});
