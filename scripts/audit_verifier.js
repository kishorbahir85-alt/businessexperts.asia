import { calculateBusinessScore } from "../backend/src/ai/scoreCalculator.js";
import { calculateFinance } from "../backend/src/ai/financeCalculator.js";
import { getRecommendation } from "../backend/src/ai/recommendation.js";
import { retrieveRagContext } from "../backend/src/ai/ragEngine.js";
import { parseLocationAndCurrency } from "../backend/src/ai/geoCurrency.js";
import { getBusinessByName } from "../backend/src/ai/database.js";

const testCases = [
  { name: "Tea Stall", location: "Pune", budget: 100000, expectedCountry: "India", expectedSymbol: "₹" },
  { name: "Mobile Food Business", location: "Austin, Texas", budget: 45000, expectedCountry: "United States", expectedSymbol: "$" },
  { name: "Clothing Retail Shop", location: "Manchester", budget: 35000, expectedCountry: "United Kingdom", expectedSymbol: "£" },
  { name: "IT Startup", location: "London", budget: 50000, expectedCountry: "United Kingdom", expectedSymbol: "£" },
  { name: "Manufacturing Business", location: "Dubai", budget: 250000, expectedCountry: "United Arab Emirates", expectedSymbol: "AED " },
  { name: "Service Business", location: "Sydney", budget: 60000, expectedCountry: "Australia", expectedSymbol: "A$" }
];

console.log("================================================================================");
console.log("       BUSINESS AI COMPREHENSIVE PIPELINE AUDIT & VERIFICATION REPORT          ");
console.log("================================================================================\n");

let allPassed = true;

for (const tc of testCases) {
  console.log(`>>> TESTING: "${tc.name}" in "${tc.location}" (Budget: ${tc.expectedSymbol}${tc.budget})`);

  // 1. Geography & Currency
  const geo = parseLocationAndCurrency(tc.location);
  const geoPass = geo.country === tc.expectedCountry && geo.currencySymbol === tc.expectedSymbol;
  console.log(`  [Geo/Currency] Country: ${geo.country} (${geoPass ? "✓ MATCH" : "✗ MISMATCH"}) | Symbol: ${geo.currencySymbol}`);
  if (!geoPass) allPassed = false;

  // 2. Business Profiling & Classification
  const profile = getBusinessByName(tc.name);
  console.log(`  [Domain Profile] Category: ${profile.category} | Exp Ratio: ${profile.expense_ratio} | Related: ${profile.related_businesses.split(",").slice(0, 2).join(", ")}`);

  // 3. Opportunity Score & Breakdown
  const scoreRes = calculateBusinessScore(tc.name, tc.location, tc.budget);
  const breakdownSum = scoreRes.score_breakdown.reduce((sum, item) => sum + item.score, 0);
  const scorePass = scoreRes.total_score === breakdownSum;
  console.log(`  [Score Integrity] Total: ${scoreRes.total_score}/100 | Breakdown Sum: ${breakdownSum} (${scorePass ? "✓ EXACT MATCH" : "✗ RECONCILIATION ERROR"}) | Rating: ${scoreRes.rating}`);
  if (!scorePass) allPassed = false;

  // 4. Financial Calculations & Reconciliation
  const fin = calculateFinance(
    tc.name,
    tc.location,
    tc.budget,
    scoreRes.demand,
    scoreRes.competition,
    scoreRes.risk
  );

  const profitDiff = fin.monthly_revenue - fin.monthly_expenses;
  const profitPass = fin.monthly_net_profit === profitDiff;
  const marginCheck = Math.round((fin.monthly_net_profit / fin.monthly_revenue) * 100);
  const marginPass = fin.profit_percentage === marginCheck;
  console.log(`  [Financial Reconciliation]`);
  console.log(`    Revenue: ${fin.currencySymbol}${fin.monthly_revenue}`);
  console.log(`    Expenses: ${fin.currencySymbol}${fin.monthly_expenses}`);
  console.log(`    Net Profit: ${fin.currencySymbol}${fin.monthly_net_profit} (Rev - Exp = ${profitDiff}) -> ${profitPass ? "✓ STRICT EQUALITY" : "✗ MATH ERROR"}`);
  console.log(`    Net Margin: ${fin.profit_percentage}% (Calculated: ${marginCheck}%) -> ${marginPass ? "✓ CONSISTENT" : "✗ MARGIN MISMATCH"}`);
  console.log(`    Estimated ROI: ${fin.roi} | Payback: ${fin.break_even}`);
  if (!profitPass || !marginPass) allPassed = false;

  // 5. Recommendations & Non-Contradiction
  const rec = getRecommendation(tc.name, tc.location, scoreRes, fin);
  console.log(`  [Action Plan] Step 1: "${rec.action_plan[0].title}"`);
  console.log(`    Detail: ${rec.action_plan[0].description}`);

  // 6. Regional RAG & Schemes
  const rag = retrieveRagContext(tc.name, tc.location);
  console.log(`  [Gov Scheme Scheme Name] ${rag.governmentSchemeName}`);
  console.log(`  [Top Scheme] ${rag.schemes[0]?.title || "N/A"}: ${rag.schemes[0]?.max_subsidy || ""}`);
  console.log("--------------------------------------------------------------------------------\n");
}

if (allPassed) {
  console.log("🎉 ALL PIPELINE AUDIT VERIFICATIONS PASSED WITH 100% MATHEMATICAL RECONCILIATION!");
} else {
  console.log("⚠️ SOME AUDIT CHECKS FAILED - REVIEW OUTPUT ABOVE");
}
