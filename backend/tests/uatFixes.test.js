import test from "node:test";
import assert from "node:assert/strict";
import { buildAnalysisReport } from "../src/ai/aiRoutes.js";
import { resolveLocation } from "../src/ai/locationResolver.js";
import { extractFinancialPercentages } from "../../apps/business-ai/src/utils/reportAdapter.js";

test("Percentage calculations match exact backend formulas", async () => {
  const report = await buildAnalysisReport({
    business: "Tea stall",
    location: "411057",
    budget: 50000,
    useAI: false,
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  const pcts = extractFinancialPercentages(report);
  const expectedCapAd = Number(((50000 / report.required_investment) * 100).toFixed(1));
  const expectedExpRatio = Number(((report.monthly_expenses / report.monthly_revenue) * 100).toFixed(1));
  const expectedMargin = Number(((report.operating_profit / report.monthly_revenue) * 100).toFixed(1));

  assert.equal(pcts.capitalAdequacyPct, expectedCapAd);
  assert.equal(pcts.expenseRatioPct, expectedExpRatio);
  assert.equal(pcts.operatingMarginPct, expectedMargin);
  assert.equal(pcts.capacityUtilizationPct, report.capacity_utilization_pct);
  assert.equal(pcts.roiPct, report.annual_roi_percent);
});

test("Zero revenue returns N/A for revenue-denominator ratios instead of fabricated percentages", async () => {
  const report = await buildAnalysisReport({
    business: "Bakery",
    location: "Pune",
    budget: 300000,
    useAI: false,
    overrides: { monthly_revenue: 0, fixed_costs: 50000 },
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  const pcts = extractFinancialPercentages(report);
  assert.equal(pcts.expenseRatioPct, null);
  assert.equal(pcts.operatingMarginPct, null);
  assert.equal(pcts.fixedSharePct, null);
  assert.equal(pcts.formatted.expenseRatio, "N/A");
  assert.equal(pcts.formatted.operatingMargin, "N/A");
  assert.ok(pcts.roiPct < 0);
});

test("Negative profit preserves negative margin and negative ROI without clamping", async () => {
  const report = await buildAnalysisReport({
    business: "Retail store",
    location: "Pune",
    budget: 350000,
    useAI: false,
    overrides: {
      monthly_revenue: 100000,
      fixed_costs: 80000,
      variable_cost_pct: 0.50,
      required_investment: 350000
    },
    marketOptions: { apiKey: "", useLiveGeocode: false }
  });

  const pcts = extractFinancialPercentages(report);
  assert.equal(pcts.expenseRatioPct, 130);
  assert.equal(pcts.operatingMarginPct, -30);
  assert.equal(pcts.formatted.operatingMargin, "-30%");
  assert.ok(pcts.roiPct < 0);
});

test("Missing or invalid percentage values format as N/A", () => {
  const pcts = extractFinancialPercentages({
    monthly_revenue: null,
    monthly_expenses: undefined,
    operating_profit: null,
    required_investment: 0,
    budget: 10000,
    capacity_utilization_pct: "invalid"
  });

  assert.equal(pcts.formatted.capitalAdequacy, "N/A");
  assert.equal(pcts.formatted.capacityUtilization, "N/A");
  assert.equal(pcts.formatted.expenseRatio, "N/A");
  assert.equal(pcts.formatted.operatingMargin, "N/A");
  assert.equal(pcts.formatted.roi, "N/A");
});

test("Invalid Google Geocoding API key (REQUEST_DENIED) falls back without fabricating coordinates", async () => {
  const res = await resolveLocation("Aurangabad", {
    apiKey: "invalid-key",
    useLiveGeocode: true,
    fetchFn: async () => ({
      ok: true,
      json: async () => ({ status: "REQUEST_DENIED", error_message: "API key invalid" })
    })
  });

  assert.equal(res.city, "Aurangabad");
  assert.equal(res.coordinates, null);
  assert.equal(res.resolution_status, "text_only");
  assert.equal(res.data_provenance, "User-Provided");
});

test("Billing-disabled Geocoding falls back cleanly for unknown locations and resolves known localities via verified data", async () => {
  const known = await resolveLocation("Baner, Pune", { useLiveGeocode: false });
  assert.equal(known.resolution_status, "resolved_reference");
  assert.equal(known.data_provenance, "Verified Data");
  assert.ok(known.coordinates && known.coordinates.lat > 18);

  const unknown = await resolveLocation("Smalltown Xyz", {
    apiKey: "test-key",
    useLiveGeocode: true,
    fetchFn: async () => ({
      ok: true,
      json: async () => ({
        status: "REQUEST_DENIED",
        error_message: "You must enable Billing on the Google Cloud Project"
      })
    })
  });
  assert.equal(unknown.city, "Smalltown Xyz");
  assert.equal(unknown.coordinates, null);
  assert.equal(unknown.resolution_status, "text_only");
  assert.equal(unknown.data_provenance, "User-Provided");
  assert.ok(unknown.resolution_note.includes("Billing disabled"));
});
