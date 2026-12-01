import test from "node:test";
import assert from "node:assert/strict";
import { classifyBusinessConcept, classifyBusinessDeterministic } from "../src/ai/businessClassifier.js";
import { validateBusinessInput } from "../src/ai/validator.js";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";

test("Dynamic classifier handles diverse unrestricted business ideas", async () => {
  const cases = [
    { business: "Tea stall", expectedArchetype: "food_beverage" },
    { business: "Bakery", expectedArchetype: "food_beverage" },
    { business: "Salon", expectedArchetype: "service_business" },
    { business: "Gym", expectedArchetype: "subscription" },
    { business: "Restaurant", expectedArchetype: "food_beverage" },
    { business: "Clothing retail store", expectedArchetype: "retail" },
    { business: "Mobile accessories shop", expectedArchetype: "retail" },
    { business: "Car wash", expectedArchetype: "service_business" },
    { business: "EV charging station", expectedArchetype: "asset_heavy_infrastructure" },
    { business: "Paper cup manufacturing unit", expectedArchetype: "manufacturing" },
    { business: "Hydroponic farming", expectedArchetype: "agriculture" },
    { business: "AI automation agency", expectedArchetype: "agency" },
    { business: "B2B SaaS platform", expectedArchetype: "saas" },
    { business: "Coffee franchise outlet", expectedArchetype: "franchise" },
    { business: "Artisan bamboo toothbrush subscription", expectedArchetype: "subscription" }
  ];

  for (const tc of cases) {
    const res = await classifyBusinessConcept({
      business: tc.business,
      location: "Pune",
      budget: 300000,
      useAI: false
    });
    assert.equal(res.archetype, tc.expectedArchetype, `Expected ${tc.business} -> ${tc.expectedArchetype}, got ${res.archetype}`);
    assert.ok(res.revenue_model.length > 10);
    assert.ok(Array.isArray(res.primary_cost_drivers) && res.primary_cost_drivers.length > 0);
    assert.ok(Array.isArray(res.demand_indicators) && res.demand_indicators.length > 0);
    assert.ok(Array.isArray(res.assumptions_disclosure) && res.assumptions_disclosure.length > 0);
    assert.equal(res.classification_source, "Estimated");
  }
});

test("Custom niche business preserves user concept without generic overwrite", () => {
  const res = classifyBusinessDeterministic("Vintage Vinyl Restoration Studio", "Mumbai", 250000);
  assert.equal(res.archetype, "custom");
  assert.equal(res.normalized_name, "Vintage Vinyl Restoration Studio");
  assert.ok(res.competitor_search_terms.includes("Vintage Vinyl Restoration Studio"));
  assert.ok(res.assumptions_disclosure.length >= 2);
});

test("Ambiguous inputs trigger ambiguity flag and clarification questions", () => {
  for (const vague of ["farming", "agency", "business", "franchise", "manufacturing"]) {
    const res = classifyBusinessDeterministic(vague, "Pune", 200000);
    assert.equal(res.is_ambiguous, true, `Expected "${vague}" to be flagged as ambiguous`);
    assert.ok(res.clarification_questions.length >= 2, `Expected clarification questions for "${vague}"`);
    assert.ok(res.ambiguities.length >= 1);
  }
});

test("Invalid and gibberish inputs are rejected by validator", () => {
  assert.equal(validateBusinessInput("", "Pune", { requireLocation: true }).valid, false);
  assert.equal(validateBusinessInput("asdfqwer", "Pune", { requireLocation: true }).valid, false);
  assert.equal(validateBusinessInput("123456", "Pune", { requireLocation: true }).valid, false);
  assert.equal(validateBusinessInput("Tea Stall", "", { requireLocation: true }).valid, false);
  assert.equal(validateBusinessInput("Tea Stall", "Pune", { requireLocation: true }).valid, true);
});

test("Unified backend analysis contract returns all required fields and preserves user budget", async () => {
  const userBudget = 75000;
  const report = await buildAnalysisReport({
    business: "EV charging station",
    location: "Mumbai",
    budget: userBudget,
    useAI: false
  });

  // Exact user budget preserved
  assert.equal(report.budget, userBudget);
  assert.equal(report.business, "EV charging station");
  assert.equal(report.location, "Mumbai");

  // Classification & transparency
  assert.equal(report.archetype, "asset_heavy_infrastructure");
  assert.ok(report.classification);
  assert.ok(report.data_provenance);
  assert.equal(report.data_provenance.input, "User-Provided");
  assert.equal(report.data_provenance.classification, "Estimated");
  assert.equal(report.data_provenance.location_and_competitors, "Fallback");
  assert.ok(Array.isArray(report.data_limitations) && report.data_limitations.length > 0);
  assert.ok(Array.isArray(report.assumptions_disclosure) && report.assumptions_disclosure.length > 0);

  // Existing UI report fields
  assert.ok(typeof report.score === "number");
  assert.ok(Array.isArray(report.score_breakdown) && report.score_breakdown.length >= 5);
  assert.ok(report.decision_status);
  assert.ok(report.budget_tier && report.budget_tier.label);
  assert.ok(Array.isArray(report.action_items) && report.action_items.length > 0);
  assert.ok(Array.isArray(report.smart_alternatives));
});
