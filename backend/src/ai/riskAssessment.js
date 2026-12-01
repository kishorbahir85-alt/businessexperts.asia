/**
 * Business-Specific Risk Assessment Engine (Phase 6)
 * Generates structured, evidence-grounded risks from Phase 2, 3, and 4 outputs.
 * Never fabricates regulations; explicitly flags where local verification is required.
 */

export function assessBusinessRisks({
  business = "",
  classification = {},
  financeData = {},
  marketIntel = {}
} = {}) {
  const risks = [];
  const archetype = classification?.archetype || "custom";
  const opProfit = Number(financeData?.operating_profit ?? financeData?.monthly_net_profit ?? 0);
  const fundingGap = Number(financeData?.funding_gap ?? financeData?.capital_gap ?? 0);
  const reqInv = Number(financeData?.required_investment ?? 0);
  const conservativeProfit = financeData?.scenarios?.conservative?.operating_profit;
  const utilization = Number(financeData?.capacity_utilization_pct ?? 0);
  const compIntensity = marketIntel?.competition_indicators?.intensity || "Insufficient Data";
  const dataQuality = marketIntel?.data_quality || "Insufficient Data";

  // 1. Financial & Unit Economics Risk
  if (opProfit <= 0) {
    risks.push({
      risk_name: "Negative or Zero Operating Profit",
      category: "Financial",
      severity: "High",
      likelihood: "Heuristic: High",
      impact: "Monthly operating expenses equal or exceed projected revenue, depleting working capital.",
      reason: `Projected operating profit is ${opProfit} under base assumptions.`,
      evidence_or_assumption: "Phase 3 deterministic unit-economics calculation.",
      mitigation: "Increase average ticket/pricing, reduce fixed rent/staffing overhead, or validate higher volume before committing capital.",
      provenance: "Calculated"
    });
  } else if (conservativeProfit != null && conservativeProfit < 0) {
    risks.push({
      risk_name: "Downside Sensitivity (Negative Conservative Scenario)",
      category: "Financial",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "A 25% dip in customer volume turns operating cash flow negative.",
      reason: `Conservative scenario operating profit is ${conservativeProfit}.`,
      evidence_or_assumption: "Phase 3 75%-activity scenario with invariant fixed costs.",
      mitigation: "Maintain at least 3 months of fixed-cost cash reserve and negotiate lower fixed rent.",
      provenance: "Calculated"
    });
  }

  // 2. Capital Adequacy / Funding Gap Risk
  if (fundingGap > 0) {
    const severe = reqInv > 0 && fundingGap > reqInv * 0.4;
    risks.push({
      risk_name: "Startup Capital Shortfall",
      category: "Financial",
      severity: severe ? "High" : "Medium",
      likelihood: "Heuristic: High",
      impact: "Insufficient funds for full equipment, deposit, and working capital buffer.",
      reason: `Funding gap of ${fundingGap} against required investment of ${reqInv}.`,
      evidence_or_assumption: "User-provided budget compared against Phase 3 capex model.",
      mitigation: "Start with a smaller micro-format/pilot, lease equipment, or secure verified SME financing before launch.",
      provenance: "Calculated"
    });
  }

  // 3. Competition Risk (from Phase 4)
  if (compIntensity === "High") {
    risks.push({
      risk_name: "High Local Competitor Saturation",
      category: "Competition",
      severity: "High",
      likelihood: "Heuristic: High",
      impact: "Customer acquisition costs rise and pricing power is compressed.",
      reason: `${marketIntel?.competitors?.direct_count ?? 0} direct competitors observed in the search radius.`,
      evidence_or_assumption: "Phase 4 live Google Places competitor scan.",
      mitigation: "Target an underserved niche, faster turnaround, or micro-location away from dense clusters.",
      provenance: marketIntel?.provenance?.competitors || "Live API Data"
    });
  } else if (compIntensity === "Insufficient Data" || dataQuality === "Insufficient Data" || dataQuality === "Low") {
    risks.push({
      risk_name: "Unverified Local Market & Competitor Evidence",
      category: "Market",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "Actual local demand and competitor density may differ materially from baseline assumptions.",
      reason: `Market data quality is "${dataQuality}" (${marketIntel?.limitations?.[0] || "live competitor scan unavailable"}).`,
      evidence_or_assumption: "Phase 4 data quality & provenance assessment.",
      mitigation: "Conduct an on-ground count of nearby competitors and target customers at peak hours before signing a lease.",
      provenance: marketIntel?.provenance?.competitors || "Fallback"
    });
  }

  // 4. Capacity Bottleneck Risk
  if (utilization >= 90) {
    risks.push({
      risk_name: "Operational Capacity Ceiling",
      category: "Capacity",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "Little headroom for peak-hour demand spikes without adding staff or equipment.",
      reason: `Base case operates at ${utilization}% of modeled physical/delivery capacity.`,
      evidence_or_assumption: "Phase 3 capacity constraint model.",
      mitigation: "Plan shift scheduling, pre-prep, or modular capacity expansion once utilization exceeds 80%.",
      provenance: "Calculated"
    });
  }

  // 5. Archetype-Specific Operational, Supply, Seasonal & Regulatory Risks
  if (archetype === "food_beverage") {
    risks.push({
      risk_name: "Perishable Inventory Wastage & Food Hygiene Compliance",
      category: "Operational",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "Spoilage erodes gross margins; missing food permits can halt operations.",
      reason: `Food & beverage operations (${business}) rely on daily perishable stock and local health compliance.`,
      evidence_or_assumption: "Archetype operational profile (verify exact local FSSAI/municipal rules).",
      mitigation: "Track daily par-levels for perishables and verify local food-safety & municipal permits prior to launch.",
      provenance: "Estimated"
    });
  } else if (archetype === "agriculture") {
    risks.push({
      risk_name: "Crop-Cycle Seasonality & Post-Harvest Loss",
      category: "Seasonal",
      severity: "High",
      likelihood: "Heuristic: Medium",
      impact: "Yield fluctuations, weather/climate events, or cold-chain gaps delay cash inflows.",
      reason: "Agricultural revenue is cyclical rather than uniform monthly cash flow.",
      evidence_or_assumption: "Agriculture archetype seasonality profile.",
      mitigation: "Secure off-take agreements with local buyers/mandis and budget working capital across full harvest cycles.",
      provenance: "Estimated"
    });
  } else if (archetype === "manufacturing" || archetype === "asset_heavy_infrastructure") {
    risks.push({
      risk_name: "Asset Uptime, Utility Sanction & Regulatory Clearances",
      category: "Regulatory",
      severity: "High",
      likelihood: "Heuristic: Medium",
      impact: "Equipment downtime or delayed power/zoning approvals stall revenue while fixed lease costs accrue.",
      reason: `${business} requires heavy equipment/infrastructure and site-specific utility or industrial approvals.`,
      evidence_or_assumption: "Asset-heavy/manufacturing profile (local zoning & safety regulations require verification).",
      mitigation: "Confirm 3-phase power/grid sanction, zoning, and maintenance SLAs before signing long-term leases.",
      provenance: "Estimated"
    });
  } else if (archetype === "saas" || archetype === "subscription" || archetype === "agency") {
    risks.push({
      risk_name: "Customer Churn & Acquisition Cost Payback",
      category: "Market",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "Elevated monthly churn prevents recurring revenue from compounding above fixed team/facility costs.",
      reason: "Recurring/retainer models depend on retention exceeding monthly churn.",
      evidence_or_assumption: "Subscription/agency churn sensitivity assumption.",
      mitigation: "Track 90-day retention closely and lock in quarterly/annual commitments where feasible.",
      provenance: "Estimated"
    });
  } else if (archetype === "franchise") {
    risks.push({
      risk_name: "Royalty Margin Compression & Territory Exclusivity",
      category: "Regulatory",
      severity: "Medium",
      likelihood: "Heuristic: Medium",
      impact: "Ongoing royalties and mandated supplier pricing reduce net operating margin.",
      reason: "Franchise agreements impose fixed brand standards, royalties, and territorial terms.",
      evidence_or_assumption: "Franchise archetype structure (review actual franchisor FDD/agreement).",
      mitigation: "Verify territory protection radius and net unit economics after royalties with existing franchisees.",
      provenance: "Estimated"
    });
  } else {
    risks.push({
      risk_name: "Licensing & Local Operating Permit Verification",
      category: "Regulatory",
      severity: "Low",
      likelihood: "Heuristic: Low",
      impact: "Unexpected municipal or trade-specific compliance delays.",
      reason: `Specific municipal/industry licensing requirements for "${business}" were not provided.`,
      evidence_or_assumption: "General commercial compliance check (verify with local authorities).",
      mitigation: "Verify applicable trade license, tax registration, and municipal permits locally before launch.",
      provenance: "Estimated"
    });
  }

  const highCount = risks.filter((r) => r.severity === "High").length;
  const overall_risk_level = highCount >= 2 ? "High" : highCount === 1 ? "Medium" : "Low";

  return {
    overall_risk_level,
    high_risk_count: highCount,
    risks
  };
}
