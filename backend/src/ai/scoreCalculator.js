/**
 * Explainable Multi-Dimension Business Feasibility Score (Phase 6)
 * Replaces the legacy 60%-budget formula with a 7-dimension, configurable,
 * deterministic 100-point model that separates business economics from capital adequacy
 * and never conceals missing evidence.
 */

export const DEFAULT_FEASIBILITY_WEIGHTS = {
  financial_viability: 25,
  market_demand: 15,
  competition: 15,
  location_suitability: 15,
  capital_adequacy: 15,
  operational_feasibility: 10,
  data_reliability: 5
};

function evaluateFinancialViability(financeData = {}, capitalAdequacyScore = 15) {
  const rev = Number(financeData.monthly_revenue ?? 0);
  const opProfit = Number(financeData.operating_profit ?? financeData.monthly_net_profit ?? 0);
  const margin = Number(financeData.profit_percentage ?? 0);
  const conservativeProfit = financeData.scenarios?.conservative?.operating_profit;
  const payback = financeData.break_even_months;
  const fundingGap = Number(financeData.funding_gap ?? financeData.capital_gap ?? 0);

  let score = 0;
  let summary = "Negative unit economics";

  if (rev <= 0 || opProfit < 0) {
    score = rev <= 0 ? 2 : 5;
    summary = "Negative unit economics";
  } else if (opProfit === 0) {
    score = 9;
    summary = "Break-even only (no net operating margin)";
  } else {
    // Positive operating profit
    score = 13;
    if (margin >= 25) score += 4;
    else if (margin >= 15) score += 2;
    else if (margin < 8) score -= 2;

    if (conservativeProfit != null && conservativeProfit > 0) score += 4;
    else if (conservativeProfit != null && conservativeProfit < 0) score -= 1;

    if (payback != null && payback <= 12) score += 4;
    else if (payback != null && payback <= 24) score += 2;

    score = Math.min(25, Math.max(8, score));

    if (fundingGap > 0) {
      summary = "Attractive business with insufficient capital";
    } else if (margin < 10 || (conservativeProfit != null && conservativeProfit < 0)) {
      summary = "Adequate capital with thin or sensitive profitability";
    } else {
      summary = "Financially viable and capital-aligned";
    }
  }

  return {
    key: "financial_viability",
    label: "Financial viability",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.financial_viability,
    data_availability: "Calculated",
    summary,
    explanation: opProfit <= 0
      ? `Projected operating profit is ${opProfit} (${margin}% margin); business is not profitable under current assumptions.`
      : `Projected ${margin}% operating margin${payback ? ` with ${payback}-month payback` : ""}${conservativeProfit != null && conservativeProfit < 0 ? " (sensitive to 25% volume drop)" : ""}.`
  };
}

function evaluateMarketDemand(marketIntel = {}) {
  const anchors = marketIntel?.catchment_context?.anchors_observed || [];
  const indicators = marketIntel?.demand_indicators || [];
  const hasLiveAnchors = anchors.length > 0;

  let score = 8; // Neutral-cautious when proxy-only
  let availability = "Estimated";
  let explanation = "Based on business-specific demand proxies; pedestrian footfall is not directly measured.";

  if (hasLiveAnchors) {
    availability = "Derived";
    score = anchors.length >= 5 ? 14 : anchors.length >= 2 ? 12 : 10;
    explanation = `Observed ${anchors.length} nearby commercial/institutional demand anchors (proxy indicator, not measured footfall).`;
  } else if (indicators.length === 0) {
    availability = "Insufficient Data";
    score = 7;
    explanation = "Insufficient local demand data; on-ground validation required.";
  }

  return {
    key: "market_demand",
    label: "Market demand",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.market_demand,
    data_availability: availability,
    explanation
  };
}

function evaluateCompetition(marketIntel = {}) {
  const intensity = marketIntel?.competition_indicators?.intensity || "Insufficient Data";
  const directCount = Number(marketIntel?.competitors?.direct_count ?? 0);
  const gaps = marketIntel?.competition_indicators?.competitive_gaps || [];

  if (intensity === "Insufficient Data") {
    return {
      key: "competition",
      label: "Competition",
      score: 8, // Neutral mid-point — missing data is neither 0 nor 15
      max_score: DEFAULT_FEASIBILITY_WEIGHTS.competition,
      data_availability: "Insufficient Data",
      explanation: "Live competitor scan unavailable; neutral score assigned pending local verification."
    };
  }

  let score = 10;
  if (intensity === "Low") score = 13;
  else if (intensity === "Moderate") score = 10;
  else if (intensity === "High") score = gaps.length > 0 ? 7 : 5;

  return {
    key: "competition",
    label: "Competition",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.competition,
    data_availability: marketIntel?.provenance?.competitors || "Live API Data",
    explanation: `${directCount} direct competitors observed (${intensity} intensity)${gaps.length > 0 ? "; differentiation gap identified" : ""}.`
  };
}

function evaluateLocationSuitability(locationResolution = {}) {
  const status = locationResolution?.resolution_status || "text_only";
  if (status === "invalid" || status === "ambiguous") {
    return {
      key: "location_suitability",
      label: "Location fit",
      score: 4,
      max_score: DEFAULT_FEASIBILITY_WEIGHTS.location_suitability,
      data_availability: "Insufficient Data",
      explanation: locationResolution?.clarification_message || "Location is too broad or invalid for local evaluation."
    };
  }
  if (status === "resolved_live") {
    return {
      key: "location_suitability",
      label: "Location fit",
      score: 13,
      max_score: DEFAULT_FEASIBILITY_WEIGHTS.location_suitability,
      data_availability: "Live API Data",
      explanation: `Resolved "${locationResolution.resolved_name}" via live geocoding.`
    };
  }
  if (status === "resolved_reference" || status === "resolved_coordinates") {
    return {
      key: "location_suitability",
      label: "Location fit",
      score: 12,
      max_score: DEFAULT_FEASIBILITY_WEIGHTS.location_suitability,
      data_availability: locationResolution.data_provenance || "Verified Data",
      explanation: `Resolved "${locationResolution.resolved_name}" with verified coordinates.`
    };
  }
  return {
    key: "location_suitability",
    label: "Location fit",
    score: 9,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.location_suitability,
    data_availability: "User-Provided",
    explanation: `Using user-provided location "${locationResolution.requested_location}" without verified coordinates.`
  };
}

function evaluateCapitalAdequacy(financeData = {}) {
  const budget = Number(financeData.budget ?? 0);
  const required = Number(financeData.required_investment ?? 0);
  const ratio = required > 0 ? budget / required : 1;

  let score = 3;
  let level = "Funding Shortage";
  if (ratio >= 1.2) {
    score = 15;
    level = "Surplus Budget";
  } else if (ratio >= 1.0) {
    score = 13;
    level = "Sufficient Budget";
  } else if (ratio >= 0.75) {
    score = 9;
    level = "Moderate Shortfall";
  } else if (ratio >= 0.5) {
    score = 6;
    level = "Significant Shortfall";
  }

  return {
    key: "capital_adequacy",
    label: "Capital adequacy",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.capital_adequacy,
    data_availability: "Calculated",
    level,
    explanation: ratio >= 1
      ? `Budget covers ${Math.round(ratio * 100)}% of estimated required capital.`
      : `Budget covers ${Math.round(ratio * 100)}% of estimated required capital (funding gap exists).`
  };
}

function evaluateOperationalFeasibility(classification = {}) {
  const archetype = classification?.archetype || "custom";
  const isAmbiguous = Boolean(classification?.is_ambiguous);

  let score = 8;
  if (["food_beverage", "retail", "service_business", "agency"].includes(archetype)) {
    score = 8;
  } else if (["saas", "ecommerce", "subscription", "professional_services", "franchise"].includes(archetype)) {
    score = 7;
  } else if (["manufacturing", "agriculture", "asset_heavy_infrastructure", "marketplace"].includes(archetype)) {
    score = 6;
  } else {
    score = 6;
  }

  if (isAmbiguous) score = Math.max(4, score - 2);

  return {
    key: "operational_feasibility",
    label: "Operational feasibility",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.operational_feasibility,
    data_availability: classification?.classification_source || "Estimated",
    explanation: isAmbiguous
      ? "Concept is broad; operational complexity depends on the specific operating format."
      : `Evaluated operational requirements for the ${classification?.category || archetype} model.`
  };
}

function evaluateDataReliability(marketIntel = {}, classification = {}) {
  const dq = marketIntel?.data_quality || "Insufficient Data";
  let score = 1;
  if (dq === "High") score = 5;
  else if (dq === "Moderate") score = 4;
  else if (dq === "Low") score = 2;

  if (classification?.classification_source === "Live API Data" && score < 5) {
    score = Math.min(5, score + 1);
  }

  return {
    key: "data_reliability",
    label: "Data reliability",
    score,
    max_score: DEFAULT_FEASIBILITY_WEIGHTS.data_reliability,
    data_availability: dq,
    explanation: `Overall market data quality is "${dq}".`
  };
}

/**
 * Computes the explainable Phase 6 feasibility score.
 * Also supports legacy positional calls if invoked without Phase 3/4 objects.
 */
export function calculateBusinessScore(arg1, locationArg, budgetArg) {
  const isOpts = typeof arg1 === "object" && arg1 !== null && ("financeData" in arg1 || "marketIntel" in arg1 || "business" in arg1);

  if (!isOpts) {
    // Legacy signature fallback (used only if called directly with 3 positional args)
    return {
      business: arg1,
      location: locationArg,
      total_score: 55,
      score: 55,
      rating: "Average",
      feasibility_status: "Insufficient data to assess",
      score_breakdown: [],
      score_formula: "Fin 25 + Demand 15 + Competition 15 + Location 15 + Capital 15 + Ops 10 + Data 5 = 100",
      demand: "Medium",
      competition: "Insufficient Data",
      risk: "Medium"
    };
  }

  const {
    business = "",
    location = "",
    classification = {},
    financeData = {},
    marketIntel = {}
  } = arg1;

  const cap = evaluateCapitalAdequacy(financeData);
  const fin = evaluateFinancialViability(financeData, cap.score);
  const dem = evaluateMarketDemand(marketIntel);
  const comp = evaluateCompetition(marketIntel);
  const loc = evaluateLocationSuitability(marketIntel?.location_resolution || { requested_location: location });
  const ops = evaluateOperationalFeasibility(classification);
  const rel = evaluateDataReliability(marketIntel, classification);

  const score_breakdown = [fin, dem, comp, loc, cap, ops, rel];
  const totalScore = Math.min(100, Math.max(0, score_breakdown.reduce((s, d) => s + d.score, 0)));

  let rating = "Poor";
  if (totalScore >= 78) rating = "Excellent";
  else if (totalScore >= 65) rating = "Good";
  else if (totalScore >= 48) rating = "Average";

  const opProfit = Number(financeData.operating_profit ?? financeData.monthly_net_profit ?? 0);
  const fundingGap = Number(financeData.funding_gap ?? financeData.capital_gap ?? 0);
  const reqInv = Number(financeData.required_investment ?? 0);
  const conservativeProfit = financeData.scenarios?.conservative?.operating_profit;
  const dq = marketIntel?.data_quality || "Insufficient Data";

  // 5-state Feasibility Status
  let feasibility_status = "Viable with caution";
  if ((classification?.is_ambiguous && marketIntel?.location_resolution?.clarification_needed) ||
      (classification?.is_ambiguous && dq === "Insufficient Data")) {
    feasibility_status = "Insufficient data to assess";
  } else if (opProfit <= 0 || totalScore < 42) {
    feasibility_status = "Not currently viable";
  } else if (totalScore < 58 || (reqInv > 0 && fundingGap > reqInv * 0.5) || (conservativeProfit != null && conservativeProfit < 0)) {
    feasibility_status = "High risk";
  } else if (totalScore >= 76 && opProfit > 0 && fundingGap === 0 && (conservativeProfit == null || conservativeProfit >= 0) && dq === "High") {
    feasibility_status = "Viable";
  }

  return {
    business,
    location,
    total_score: totalScore,
    score: totalScore,
    rating,
    feasibility_status,
    financial_viability_summary: fin.summary,
    score_breakdown,
    score_formula: "Financial 25 + Demand 15 + Competition 15 + Location 15 + Capital 15 + Operations 10 + Data 5 = 100",
    score_methodology: {
      weights: DEFAULT_FEASIBILITY_WEIGHTS,
      note: "This score is a deterministic feasibility indicator, not a validated probability of business success. Missing market data receives a neutral-cautious score rather than 0 or 100%."
    },
    budget_analysis: {
      score: cap.score,
      max_score: cap.max_score,
      level: cap.level,
      message: cap.explanation
    },
    demand_analysis: {
      score: dem.score,
      max_score: dem.max_score,
      level: dem.data_availability === "Derived" ? "Observed Anchors" : "Estimated Proxy",
      message: dem.explanation
    },
    competition_analysis: {
      score: comp.score,
      max_score: comp.max_score,
      level: marketIntel?.competition_indicators?.intensity || "Insufficient Data",
      message: comp.explanation
    },
    location_analysis: {
      score: loc.score,
      max_score: loc.max_score,
      level: loc.data_availability,
      message: loc.explanation
    },
    demand: dem.data_availability === "Derived" ? "High" : "Medium",
    competition: marketIntel?.competition_indicators?.intensity || "Insufficient Data"
  };
}
