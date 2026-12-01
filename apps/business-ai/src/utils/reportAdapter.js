/**
 * Pure adapter helpers for binding the unified Phase 2–4 backend response
 * to the existing BusinessAI UI components without duplicating calculations
 * or fabricating fallback values.
 */

export function getProvenanceBadgeTone(provenance = "") {
  const p = String(provenance).toLowerCase();
  if (p.includes("live")) return "live";
  if (p.includes("verified") || p.includes("user")) return "verified";
  if (p.includes("calculated") || p.includes("derived")) return "calculated";
  if (p.includes("estimated")) return "estimated";
  return "fallback";
}

export function extractCapexChartData(result = {}, colors = ["#16a34a", "#0d9488", "#0284c7", "#8b5cf6"]) {
  const list = Array.isArray(result?.capex_allocation) ? result.capex_allocation : [];
  if (list.length === 0) return [];

  return list.map((item, idx) => ({
    key: item.key || `item_${idx}`,
    name: item.name,
    value: Number(item.amount ?? 0),
    percentage: item.percentage || `${Math.round((Number(item.pct) || 0) * 100)}%`,
    fill: colors[idx % colors.length]
  }));
}

export function extractProjectionChartData(result = {}) {
  const series = Array.isArray(result?.projection_series) ? result.projection_series : [];
  return series.map((m, idx) => ({
    month: m.month || `M${idx + 1}`,
    revenue: Number(m.revenue ?? 0),
    fixed_expenses: Number(m.fixed_expenses ?? 0),
    variable_expenses: Number(m.variable_expenses ?? 0),
    expenses: Number(m.expenses ?? 0),
    profit: Number(m.profit ?? 0),
    cumulative_cash_flow: m.cumulative_cash_flow != null ? Number(m.cumulative_cash_flow) : null
  }));
}

export function extractFinancialPercentages(result = {}) {
  if (!result || typeof result !== "object") return null;

  const rev = result.monthly_revenue ?? result.estimated_revenue;
  const exp = result.monthly_expenses ?? result.estimated_expenses;
  const fixed = result.fixed_costs;
  const variable = result.variable_costs;
  const opProfit = result.operating_profit ?? result.monthly_net_profit ?? result.estimated_profit;
  const reqInv = result.required_investment ?? result.estimated_investment;
  const budget = result.budget;

  const hasRev = rev != null && Number(rev) > 0;

  const capitalAdequacyPct =
    result.capital_adequacy_pct != null
      ? Number(result.capital_adequacy_pct)
      : (reqInv > 0 && budget != null ? Number(((Number(budget) / Number(reqInv)) * 100).toFixed(1)) : null);

  const capacityUtilizationPct =
    result.capacity_utilization_pct != null && Number.isFinite(Number(result.capacity_utilization_pct))
      ? Number(result.capacity_utilization_pct)
      : null;

  const expenseRatioPct =
    result.expense_ratio_pct != null
      ? result.expense_ratio_pct
      : (hasRev && exp != null ? Number(((Number(exp) / Number(rev)) * 100).toFixed(1)) : null);

  const fixedSharePct =
    result.fixed_cost_share_pct != null
      ? result.fixed_cost_share_pct
      : (hasRev && fixed != null ? Number(((Number(fixed) / Number(rev)) * 100).toFixed(1)) : null);

  const variableSharePct =
    result.variable_cost_pct != null
      ? result.variable_cost_pct
      : (hasRev && variable != null ? Number(((Number(variable) / Number(rev)) * 100).toFixed(1)) : null);

  const operatingMarginPct =
    result.profit_percentage !== undefined
      ? result.profit_percentage
      : (hasRev && opProfit != null ? Number(((Number(opProfit) / Number(rev)) * 100).toFixed(1)) : null);

  const roiPct =
    result.annual_roi_percent !== undefined
      ? result.annual_roi_percent
      : (reqInv > 0 && opProfit != null ? Number((((Number(opProfit) * 12) / Number(reqInv)) * 100).toFixed(1)) : null);

  const fmtPct = (v) => (v !== null && v !== undefined && Number.isFinite(Number(v)) ? `${v}%` : "N/A");

  return {
    capitalAdequacyPct,
    capacityUtilizationPct,
    expenseRatioPct,
    fixedSharePct,
    variableSharePct,
    operatingMarginPct,
    roiPct,
    formatted: {
      capitalAdequacy: fmtPct(capitalAdequacyPct),
      capacityUtilization: fmtPct(capacityUtilizationPct),
      expenseRatio: fmtPct(expenseRatioPct),
      fixedShare: fmtPct(fixedSharePct),
      variableShare: fmtPct(variableSharePct),
      operatingMargin: fmtPct(operatingMarginPct),
      roi: fmtPct(roiPct)
    }
  };
}

export function extractMarketRadarModel(result = {}) {
  if (!result || typeof result !== "object") return null;

  const locRes = result.location_resolution || {};
  const competitors = result.competitors || {};
  const compInd = result.competition_indicators || {};
  const catchment = result.catchment_context || {};
  const micro = result.micro_location_analysis || {};
  const provenance = result.data_provenance || {};
  const demandIndicators = Array.isArray(result.demand_indicators) ? result.demand_indicators : [];

  return {
    resolvedName: locRes.resolved_name || result.location || "Unspecified Location",
    city: locRes.city || null,
    locality: locRes.locality || null,
    pincode: locRes.pincode || null,
    coordinates: result.coordinates || locRes.coordinates || null,
    radiusKm: catchment.radius_km || (locRes.analytical_radius_meters ? locRes.analytical_radius_meters / 1000 : null),
    resolutionStatus: locRes.resolution_status || "text_only",
    dataQuality: result.data_quality || "Insufficient Data",
    competitorProvenance: provenance.location_and_competitors || "Fallback",
    demandProvenance: provenance.demand_indicators || "Estimated",
    directCompetitors: Array.isArray(competitors.direct) ? competitors.direct : [],
    indirectCompetitors: Array.isArray(competitors.indirect) ? competitors.indirect : [],
    directCount: Number(competitors.direct_count ?? 0),
    indirectCount: Number(competitors.indirect_count ?? 0),
    excludedIrrelevantCount: Number(competitors.excluded_irrelevant_count ?? 0),
    competitionIntensity: compInd.intensity || "Insufficient Data",
    densityPerKm2: compInd.density_per_km2 ?? null,
    distanceDistribution: compInd.distance_distribution || null,
    clusters: Array.isArray(compInd.clusters) ? compInd.clusters : [],
    competitiveGaps: Array.isArray(compInd.competitive_gaps) ? compInd.competitive_gaps : [],
    demandIndicators,
    anchorsObserved: Array.isArray(catchment.anchors_observed) ? catchment.anchors_observed : [],
    suitabilitySummary: micro.suitability_summary || "",
    rankedClusters: Array.isArray(micro.ranked_clusters) ? micro.ranked_clusters : [],
    limitations: Array.isArray(result.data_limitations) ? result.data_limitations : []
  };
}
