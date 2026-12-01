import { getBusinessByName, getBusinessesByNames } from "./database.js";
import { parseLocationAndCurrency, formatCurrency } from "./geoCurrency.js";
import { calculateFinance } from "./financeCalculator.js";
import { classifyBusinessDeterministic } from "./businessClassifier.js";

function titleCase(str) {
  return (str || "").replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
}

const ARCHETYPE_ALTERNATIVES = {
  food_beverage: ["Cloud Kitchen", "Tea Stall", "Juice Shop", "Bakery"],
  retail: ["Online D2C Store", "Mobile Accessories Kiosk", "Stationery Shop", "Grocery Store"],
  service_business: ["Mobile Pet Grooming", "Home Cleaning Service", "Salon", "Laundry Service"],
  subscription: ["Personal Training Studio", "Yoga Studio", "Coworking Space", "CrossFit Box"],
  agency: ["SEO & Content Studio", "Performance Marketing Consultancy", "No-Code Automation Agency"],
  saas: ["Niche B2B Micro-SaaS", "Workflow Automation Tool", "Vertical CRM Plugin"],
  manufacturing: ["Contract Packaging Unit", "Custom Fabrication Workshop", "Private-Label Food Processing"],
  agriculture: ["Hydroponic Microgreens", "Mushroom Cultivation", "Organic Nursery"],
  asset_heavy_infrastructure: ["2-Wheeler EV Charging Hub", "Commercial Fleet Leasing", "Smart Parking Lot"],
  franchise: ["Low-Capex Kiosk Franchise", "Cloud-Kitchen Brand Franchise", "Courier Drop-Point Franchise"],
  custom: []
};

export function getRecommendation(
  business,
  location = "",
  scoreData = {},
  financeData = {},
  classification = null,
  marketIntel = null,
  riskAssessment = null
) {
  const bizName = titleCase(business || "Venture");
  const locName = marketIntel?.location_resolution?.resolved_name || titleCase(location || "Target City");
  const geo = parseLocationAndCurrency(location);
  const userBudget = Number(financeData.budget || 0);
  const reqInv = Number(financeData.required_investment || 0);
  const opProfit = Number(financeData.operating_profit ?? financeData.monthly_net_profit ?? 0);
  const fundingGap = Number(financeData.funding_gap ?? financeData.capital_gap ?? 0);
  const feasibility = scoreData.feasibility_status || "Viable with caution";

  // 1. Decision status aligned with Phase 6 feasibility & profitability (never recommends loss-making businesses just for having budget)
  let decision_status = "Recommended with caution";
  if (feasibility === "Viable") {
    decision_status = "Highly Recommended";
  } else if (feasibility === "Viable with caution" && opProfit > 0 && fundingGap === 0 && (scoreData.score ?? 0) >= 65) {
    decision_status = "Recommended";
  } else if (feasibility === "Not currently viable" || feasibility === "Insufficient data to assess" || opProfit <= 0) {
    decision_status = "Not recommended yet";
  }

  // 2. Explainable Decision Reasoning
  const reasons_for = [];
  const reasons_against = [];
  const financial_constraints = [];
  const market_constraints = [];
  const conditions_to_change_decision = [];

  if (opProfit > 0) {
    reasons_for.push(`Positive projected operating profit (${formatCurrency(opProfit, geo.currencySymbol, geo.locale)}/mo at ${financeData.profit_percentage}% margin).`);
  } else {
    reasons_against.push(`Operating profit is ${formatCurrency(opProfit, geo.currencySymbol, geo.locale)}/mo — unit economics do not break even under current assumptions.`);
    financial_constraints.push("Revenue does not cover fixed + variable operating costs.");
    conditions_to_change_decision.push("Increase unit pricing/volume or cut fixed rent/staffing costs until operating profit turns positive.");
  }

  if (fundingGap === 0 && reqInv > 0) {
    reasons_for.push(`Entered budget (${formatCurrency(userBudget, geo.currencySymbol, geo.locale)}) covers estimated startup capital (${formatCurrency(reqInv, geo.currencySymbol, geo.locale)}).`);
  } else if (fundingGap > 0) {
    reasons_against.push(`Capital shortfall of ${formatCurrency(fundingGap, geo.currencySymbol, geo.locale)} against estimated ${formatCurrency(reqInv, geo.currencySymbol, geo.locale)} required.`);
    financial_constraints.push(`Funding gap: ${formatCurrency(fundingGap, geo.currencySymbol, geo.locale)}.`);
    conditions_to_change_decision.push(`Secure additional ${formatCurrency(fundingGap, geo.currencySymbol, geo.locale)} or launch a lower-capex micro format.`);
  }

  const compIntensity = marketIntel?.competition_indicators?.intensity || "Insufficient Data";
  if (compIntensity === "Low" || compIntensity === "Moderate") {
    reasons_for.push(`Observed ${compIntensity.toLowerCase()} competition (${marketIntel?.competitors?.direct_count ?? 0} direct competitors) in ${locName}.`);
  } else if (compIntensity === "High") {
    reasons_against.push(`High local competition (${marketIntel?.competitors?.direct_count ?? 0} direct competitors) in ${locName}.`);
    market_constraints.push("Dense local competition requires clear differentiation or micro-location repositioning.");
    conditions_to_change_decision.push("Identify a less saturated micro-location or niche differentiation angle.");
  } else {
    market_constraints.push("Live local competitor and footfall data unavailable; market demand relies on proxy/estimated assumptions.");
    conditions_to_change_decision.push("Validate local competitor count and customer demand on-ground before committing capital.");
  }

  if (classification?.is_ambiguous) {
    market_constraints.push("Business concept is broad/ambiguous; specific operating format needs clarification.");
  }

  const critical_risks = (riskAssessment?.risks || [])
    .filter((r) => r.severity === "High")
    .map((r) => `${r.risk_name}: ${r.reason}`);

  // 3. Constraint-driven Action Plan
  const actionPlan = [];
  if (opProfit <= 0 || fundingGap > 0) {
    actionPlan.push({
      step: 1,
      title: "Restructure Unit Economics & Pilot Format",
      description: fundingGap > 0
        ? `Your budget (${formatCurrency(userBudget, geo.currencySymbol, geo.locale)}) is below the standard ${formatCurrency(reqInv, geo.currencySymbol, geo.locale)} setup. Validate a lean/micro pilot before committing fixed lease deposits.`
        : "Validate higher-margin product/service pricing or lower fixed rent before signing any lease."
    });
  } else {
    actionPlan.push({
      step: 1,
      title: "On-Ground Location & Licensing Verification",
      description: `Verify local demand, lease terms, and required municipal/industry permits for ${bizName} in ${locName}.`
    });
  }

  actionPlan.push({
    step: 2,
    title: "Supplier Quotes & Fixed-Cost Lock",
    description: `Obtain 3 vendor quotes for ${classification?.primary_cost_drivers?.[0] || "core equipment & inventory"} and keep fixed rent within sustainable operating margins.`
  });

  actionPlan.push({
    step: 3,
    title: "Controlled Launch & Early Retention Tracking",
    description: `Launch with a 60-day cash reserve, track actual daily volume against break-even (${financeData.break_even_revenue ? formatCurrency(financeData.break_even_revenue, geo.currencySymbol, geo.locale) + "/mo" : "target"}), and collect customer feedback.`
  });

  // 4. Budget-Respecting, Context-Relevant Alternatives (using Phase 3 financeCalculator, labeled Estimated)
  const businessInfo = getBusinessByName(business);
  let candidateNames = [];
  if (businessInfo && businessInfo.related_businesses && businessInfo.category !== "Commercial Business") {
    candidateNames = businessInfo.related_businesses.split(",").map((r) => r.trim()).filter(Boolean);
  }
  if (candidateNames.length === 0) {
    candidateNames = ARCHETYPE_ALTERNATIVES[classification?.archetype] || [];
  }
  if (candidateNames.length === 0 && classification?.competitor_search_terms?.length > 0) {
    candidateNames = classification.competitor_search_terms
      .filter((t) => t.toLowerCase() !== (business || "").toLowerCase())
      .map((t) => titleCase(t));
  }

  const uniqueCandidates = [...new Set(candidateNames)]
    .filter((n) => n.toLowerCase() !== (business || "").toLowerCase())
    .slice(0, 4);

  const betterBusinesses = [];
  for (const candName of uniqueCandidates) {
    const candCls = classifyBusinessDeterministic(candName, location, userBudget);
    const candFin = calculateFinance({
      business: candName,
      location,
      budget: userBudget,
      classification: candCls,
      demand: "High",
      competition: "Medium"
    });

    const withinBudget = userBudget > 0 && userBudget >= candFin.required_investment;
    // Prefer alternatives that fit budget or have better operating margin
    const candItem = getBusinessesByNames([candName])[0];
    let altScore = 60;
    if (withinBudget) altScore += 18;
    if (candFin.operating_profit > 0) altScore += 12;
    if (candFin.profit_percentage > (financeData.profit_percentage ?? 0)) altScore += 6;

    const reasonParts = [];
    if (withinBudget) reasonParts.push(`Fits within your ${formatCurrency(userBudget, geo.currencySymbol, geo.locale)} budget`);
    else reasonParts.push(`Requires ${formatCurrency(candFin.required_investment, geo.currencySymbol, geo.locale)} (above current budget)`);
    reasonParts.push(`est. ${candFin.profit_percentage}% margin (Estimated)`);

    betterBusinesses.push({
      name: titleCase(candName),
      category: candCls.category,
      investment: candFin.required_investment,
      budget_fit: withinBudget ? "Within budget" : "Above budget",
      demand: candItem?.demand || "Estimated",
      competition: candItem?.competition || "Estimated",
      risk: candItem?.risk || "Medium",
      score: Math.min(95, altScore),
      ai_score: Math.min(95, altScore),
      estimated_roi: candFin.roi,
      estimated_monthly_revenue: candFin.monthly_revenue,
      estimated_monthly_profit: candFin.operating_profit,
      profit_percentage: candFin.profit_percentage,
      payback_months: candFin.break_even_months,
      reason: `${reasonParts.join("; ")}.`,
      provenance: "Estimated",
      related: []
    });
  }

  betterBusinesses.sort((a, b) => b.ai_score - a.ai_score);

  const netProfStr = formatCurrency(opProfit, geo.currencySymbol, geo.locale);
  const revStr = formatCurrency(financeData.monthly_revenue || 0, geo.currencySymbol, geo.locale);
  const budgetStr = formatCurrency(userBudget, geo.currencySymbol, geo.locale);
  const reqStr = formatCurrency(reqInv, geo.currencySymbol, geo.locale);

  const insights = [
    `Feasibility Verdict: ${feasibility} (${scoreData.total_score ?? 0}/100) — ${scoreData.financial_viability_summary || "See score breakdown"}.`,
    fundingGap > 0
      ? `Capital Assessment: Budget ${budgetStr} is short by ${formatCurrency(fundingGap, geo.currencySymbol, geo.locale)} against estimated ${reqStr} required.`
      : `Capital Assessment: Budget ${budgetStr} covers estimated ${reqStr} startup capital.`,
    `Unit Economics: Projected operating profit of ${netProfStr}/mo on ${revStr}/mo revenue (${financeData.profit_percentage ?? 0}% margin).`,
    `Market Evidence: ${marketIntel?.data_quality || "Insufficient Data"} quality in ${locName} (${compIntensity} competition).`
  ];

  const action_items = actionPlan.map((s) => `${s.title}: ${s.description}`);

  return {
    decision_status,
    feasibility_status: feasibility,
    decision_reasoning: {
      viability_summary: scoreData.financial_viability_summary || feasibility,
      reasons_for,
      reasons_against,
      financial_constraints,
      market_constraints,
      critical_risks,
      conditions_to_change_decision
    },
    insights,
    action_plan: actionPlan,
    action_items,
    better_businesses: betterBusinesses,
    smart_alternatives: betterBusinesses,
    recommendation: insights.join("\n")
  };
}
