import test from "node:test";
import assert from "node:assert/strict";
import { classifyBusinessDeterministic } from "../src/ai/businessClassifier.js";
import { calculateFinance, validateFinancialResult } from "../src/ai/financeCalculator.js";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";

test("Selects business-specific financial models across diverse archetypes", () => {
  const cases = [
    { business: "Tea stall", expectedModel: "food_beverage_micro" },
    { business: "Bakery", expectedModel: "food_beverage_bakery" },
    { business: "Clothing retail store", expectedModel: "retail_store" },
    { business: "Gym", expectedModel: "membership_subscription" },
    { business: "Salon", expectedModel: "service_salon_clinic" },
    { business: "Paper cup manufacturing unit", expectedModel: "manufacturing_unit" },
    { business: "Hydroponic farming", expectedModel: "agriculture_agribusiness" },
    { business: "B2B SaaS platform", expectedModel: "saas_recurring" },
    { business: "AI automation agency", expectedModel: "agency_services" },
    { business: "EV charging station", expectedModel: "asset_ev_charging" },
    { business: "Custom 3D Printed Prosthetics", expectedModel: "custom_unit_model" }
  ];

  for (const tc of cases) {
    const classification = classifyBusinessDeterministic(tc.business, "Pune", 500000);
    const fin = calculateFinance({
      business: tc.business,
      location: "Pune",
      budget: 500000,
      classification
    });

    assert.equal(fin.model_id, tc.expectedModel, `Expected ${tc.business} -> ${tc.expectedModel}, got ${fin.model_id}`);
    const check = validateFinancialResult(fin);
    assert.equal(check.valid, true, `Validation failed for ${tc.business}: ${check.errors.join("; ")}`);

    // Capex allocation must sum exactly to required_investment
    const capexSum = fin.capex_allocation.reduce((s, c) => s + c.amount, 0);
    assert.equal(capexSum, fin.required_investment, `Capex sum mismatch for ${tc.business}`);
  }
});

test("Subscription / Gym model calculates monthly recurring revenue without multiplying by 30", () => {
  const classification = classifyBusinessDeterministic("Gym", "Pune", 700000);
  const fin = calculateFinance({
    business: "Gym",
    location: "Pune",
    budget: 700000,
    classification
  });

  const ue = fin.unit_economics;
  const expectedMonthly = ue.active_members_or_clients * (ue.monthly_fee_or_retainer + ue.ancillary_per_member);
  assert.equal(fin.monthly_revenue, expectedMonthly);
  assert.ok(fin.monthly_revenue <= fin.max_revenue_capacity);
});

test("Zero revenue produces negative operating profit and null payback (no forced profit)", () => {
  const classification = classifyBusinessDeterministic("Bakery", "Pune", 500000);
  const fin = calculateFinance({
    business: "Bakery",
    location: "Pune",
    budget: 500000,
    classification,
    overrides: {
      monthly_revenue: 0,
      fixed_costs: 85000
    }
  });

  assert.equal(fin.monthly_revenue, 0);
  assert.equal(fin.variable_costs, 0);
  assert.equal(fin.fixed_costs, 85000);
  assert.equal(fin.operating_profit, -85000);
  assert.equal(fin.break_even_months, null);
  assert.equal(fin.break_even, "Not achievable at current assumptions");
  assert.equal(validateFinancialResult(fin).valid, true);
});

test("Negative profit is preserved without clamping ROI or margin", () => {
  const classification = classifyBusinessDeterministic("Retail Store", "Pune", 400000);
  const fin = calculateFinance({
    business: "Retail Store",
    location: "Pune",
    budget: 400000,
    classification,
    overrides: {
      monthly_revenue: 100000,
      fixed_costs: 70000,
      variable_cost_pct: 0.60,
      required_investment: 400000
    }
  });

  // 100,000 - (70,000 + 60,000) = -30,000
  assert.equal(fin.variable_costs, 60000);
  assert.equal(fin.monthly_expenses, 130000);
  assert.equal(fin.operating_profit, -30000);
  assert.equal(fin.profit_percentage, -30);
  assert.equal(fin.annual_roi_percent, -90);
  assert.equal(fin.break_even_months, null);
  assert.equal(validateFinancialResult(fin).valid, true);
});

test("Insufficient capital preserves exact user budget and reports funding gap", () => {
  const userBudget = 100000;
  const classification = classifyBusinessDeterministic("EV charging station", "Mumbai", userBudget);
  const fin = calculateFinance({
    business: "EV charging station",
    location: "Mumbai",
    budget: userBudget,
    classification
  });

  assert.equal(fin.budget, userBudget);
  assert.ok(fin.required_investment > userBudget);
  assert.equal(fin.funding_gap, fin.required_investment - userBudget);
  assert.ok(fin.underfunded_components.length > 0);
  assert.equal(validateFinancialResult(fin).valid, true);
});

test("Capacity constraints cap optimistic scenario and scenario fixed costs stay invariant", () => {
  const classification = classifyBusinessDeterministic("Salon", "Pune", 350000);
  const fin = calculateFinance({
    business: "Salon",
    location: "Pune",
    budget: 350000,
    classification,
    overrides: {
      monthly_revenue: 200000,
      max_revenue_cap: 215000,
      fixed_costs: 60000,
      variable_cost_pct: 0.25
    }
  });

  assert.equal(fin.scenarios.conservative.monthly_revenue, 150000);
  assert.equal(fin.scenarios.base.monthly_revenue, 200000);
  // 200,000 * 1.20 = 240,000 -> capped at 215,000
  assert.equal(fin.scenarios.optimistic.monthly_revenue, 215000);

  // Fixed costs identical across scenarios
  assert.equal(fin.scenarios.conservative.fixed_costs, 60000);
  assert.equal(fin.scenarios.base.fixed_costs, 60000);
  assert.equal(fin.scenarios.optimistic.fixed_costs, 60000);

  // 6-month projection series reconciles
  assert.equal(fin.projection_series.length, 6);
  for (const m of fin.projection_series) {
    assert.equal(m.fixed_expenses + m.variable_expenses, m.expenses);
    assert.equal(m.revenue - m.expenses, m.profit);
  }
});

test("Unified buildAnalysisReport integrates Phase 3 financial fields", async () => {
  const report = await buildAnalysisReport({
    business: "Gym",
    location: "Pune",
    budget: 600000,
    useAI: false
  });

  assert.equal(report.budget, 600000);
  assert.equal(report.data_provenance.financials, "Calculated");
  assert.equal(report.model_id, "membership_subscription");
  assert.ok(report.fixed_costs > 0);
  assert.ok(report.variable_costs > 0);
  assert.ok(Array.isArray(report.capex_allocation) && report.capex_allocation.length > 0);
  assert.ok(Array.isArray(report.projection_series) && report.projection_series.length === 6);
  assert.ok(report.scenarios?.conservative && report.scenarios?.base && report.scenarios?.optimistic);
});
