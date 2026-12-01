import { parseLocationAndCurrency } from "./geoCurrency.js";
import {
  getCurrencyScale,
  selectFinancialModel,
  computeScenarioMetrics
} from "./financialModels.js";

/**
 * Business-Specific Financial Simulation Engine (Layer 9)
 * Supports both positional legacy args and structured options object.
 */
export function calculateFinance(
  businessOrOpts,
  location = "",
  budget = 0,
  demand = "High",
  competition = "Medium",
  risk = "Low"
) {
  const opts =
    typeof businessOrOpts === "object" && businessOrOpts !== null
      ? businessOrOpts
      : { business: businessOrOpts, location, budget, demand, competition, risk };

  const biz = opts.business || "";
  const loc = opts.location || "";
  const userBudget = Math.max(0, Number(opts.budget) || 0);
  const demandLevel = opts.demand || "High";
  const competitionLevel = opts.competition || "Medium";
  const classification = opts.classification || {};
  const overrides = opts.overrides || {};

  const geo = parseLocationAndCurrency(loc);
  const currencyScale = getCurrencyScale(geo.currency);
  const locMult = geo.costMultiplier || 1.0;
  const scaleFactor = currencyScale * locMult;

  const model = selectFinancialModel(classification, biz);

  // 1. Required Startup Capital & Capex Allocation (never mutates userBudget)
  const requiredInvestment =
    overrides.required_investment != null
      ? Math.max(0, Math.round(Number(overrides.required_investment)))
      : Math.max(1000, Math.round(model.base_capex_inr * scaleFactor));

  const capex_allocation = model.capex_weights.map((w) => ({
    key: w.key,
    name: w.label,
    pct: w.pct,
    percentage: `${Math.round(w.pct * 100)}%`,
    amount: Math.round(requiredInvestment * w.pct)
  }));

  // Reconcile rounding difference onto largest item so sum(capex_allocation) === requiredInvestment
  const capexSum = capex_allocation.reduce((s, c) => s + c.amount, 0);
  if (capex_allocation.length > 0 && capexSum !== requiredInvestment) {
    capex_allocation[0].amount += requiredInvestment - capexSum;
  }

  const workingCapItem = capex_allocation.find((c) => c.key === "working_capital");
  const working_capital = workingCapItem ? workingCapItem.amount : Math.round(requiredInvestment * 0.15);

  const funding_gap = Math.max(0, requiredInvestment - userBudget);
  const fundingRatio = requiredInvestment > 0 ? Math.min(1, userBudget / requiredInvestment) : 1;

  const underfunded_components =
    funding_gap > 0
      ? capex_allocation.map((c) => ({
          name: c.name,
          required: c.amount,
          allocated_at_current_budget: Math.round(c.amount * fundingRatio),
          shortfall: Math.max(0, c.amount - Math.round(c.amount * fundingRatio))
        }))
      : [];

  // 2. Fixed Costs Breakdown (independent of sales volume)
  const fixed_cost_breakdown = {};
  let fixedCosts = 0;

  if (overrides.fixed_costs != null) {
    fixedCosts = Math.max(0, Math.round(Number(overrides.fixed_costs)));
    fixed_cost_breakdown.total_fixed = fixedCosts;
  } else {
    for (const [k, v] of Object.entries(model.fixed_costs_inr)) {
      const scaled = Math.round(v * scaleFactor);
      fixed_cost_breakdown[k] = scaled;
      fixedCosts += scaled;
    }
  }

  // 3. Demand & Competition Volume Multipliers (activity drivers, not profit manipulation)
  let demandFactor = 1.0;
  if (demandLevel === "Very High") demandFactor = 1.12;
  else if (demandLevel === "Medium") demandFactor = 0.90;
  else if (demandLevel === "Low") demandFactor = 0.72;

  let competitionFactor = 1.0;
  if (competitionLevel === "High") competitionFactor = 0.88;
  else if (competitionLevel === "Low") competitionFactor = 1.08;

  const activityMultiplier = demandFactor * competitionFactor;

  // 4. Business-Specific Revenue & Capacity Calculation
  let baseRevenue = 0;
  let maxRevenueCap = 0;
  let capacityUtilizationPct = 0;
  let unitEconomics = {};

  if (overrides.monthly_revenue != null) {
    baseRevenue = Math.max(0, Math.round(Number(overrides.monthly_revenue)));
    maxRevenueCap = overrides.max_revenue_cap != null ? Math.round(Number(overrides.max_revenue_cap)) : baseRevenue;
    capacityUtilizationPct = maxRevenueCap > 0 ? Math.min(100, Math.round((baseRevenue / maxRevenueCap) * 100)) : 0;
    unitEconomics = { mode: "override", monthly_revenue: baseRevenue };
  } else if (model.is_membership_model) {
    const monthlyFee = Math.round(model.monthly_fee_inr * scaleFactor);
    const ancillary = Math.round((model.ancillary_rev_per_member_inr || 0) * scaleFactor);
    const maxMembers = model.max_member_capacity;
    const activeMembers = Math.min(maxMembers, Math.max(1, Math.round(model.base_active_members * activityMultiplier)));
    baseRevenue = activeMembers * (monthlyFee + ancillary);
    maxRevenueCap = maxMembers * (monthlyFee + ancillary);
    capacityUtilizationPct = maxMembers > 0 ? Math.round((activeMembers / maxMembers) * 100) : 0;
    unitEconomics = {
      active_members_or_clients: activeMembers,
      max_capacity: maxMembers,
      monthly_fee_or_retainer: monthlyFee,
      ancillary_per_member: ancillary,
      monthly_churn_rate_pct: Math.round((model.monthly_churn_rate || 0) * 100)
    };
  } else if (model.is_production_model) {
    const unitPrice = Math.max(1, Math.round(model.unit_price_inr * scaleFactor));
    const maxUnits = model.max_monthly_units;
    const unitsSold = Math.min(maxUnits, Math.max(1, Math.round(model.base_monthly_units * activityMultiplier)));
    baseRevenue = unitsSold * unitPrice;
    maxRevenueCap = maxUnits * unitPrice;
    capacityUtilizationPct = maxUnits > 0 ? Math.round((unitsSold / maxUnits) * 100) : 0;
    unitEconomics = {
      monthly_units_sold: unitsSold,
      max_monthly_capacity_units: maxUnits,
      unit_selling_price: unitPrice
    };
  } else {
    const unitPrice = Math.max(1, Math.round(model.unit_price_inr * scaleFactor));
    const maxDaily = model.max_daily_capacity;
    const dailyUnits = Math.min(maxDaily, Math.max(1, Math.round(model.base_daily_units * activityMultiplier)));
    const opDays = model.operating_days || 28;
    baseRevenue = dailyUnits * unitPrice * opDays;
    maxRevenueCap = maxDaily * unitPrice * opDays;
    capacityUtilizationPct = maxDaily > 0 ? Math.round((dailyUnits / maxDaily) * 100) : 0;
    unitEconomics = {
      daily_transactions: dailyUnits,
      max_daily_capacity: maxDaily,
      average_ticket_value: unitPrice,
      operating_days: opDays
    };
  }

  const variableCostPct =
    overrides.variable_cost_pct != null
      ? Math.max(0, Math.min(1, Number(overrides.variable_cost_pct)))
      : model.variable_cost_pct;

  // 5. Base, Conservative, and Optimistic Scenarios (fixed costs invariant; variable costs scale with revenue)
  const baseScenario = computeScenarioMetrics({
    revenue: baseRevenue,
    fixedCosts,
    variableCostPct,
    maxRevenueCap
  });

  const conservativeScenario = computeScenarioMetrics({
    revenue: baseRevenue * 0.75,
    fixedCosts,
    variableCostPct,
    maxRevenueCap
  });

  const optimisticScenario = computeScenarioMetrics({
    revenue: baseRevenue * 1.20,
    fixedCosts,
    variableCostPct,
    maxRevenueCap
  });

  const profitMarginPct = baseScenario.monthly_revenue > 0
    ? baseScenario.profit_margin_pct
    : null;

  const expenseRatioPct = baseScenario.monthly_revenue > 0
    ? Number(((baseScenario.total_expenses / baseScenario.monthly_revenue) * 100).toFixed(1))
    : null;

  const fixedCostSharePct = baseScenario.monthly_revenue > 0
    ? Number(((baseScenario.fixed_costs / baseScenario.monthly_revenue) * 100).toFixed(1))
    : null;

  const capitalAdequacyPct = requiredInvestment > 0
    ? Number(((userBudget / requiredInvestment) * 100).toFixed(1))
    : null;
  const contributionMarginRatio = baseScenario.monthly_revenue > 0
    ? baseScenario.gross_profit / baseScenario.monthly_revenue
    : (1 - variableCostPct);
  const contributionMarginPct = Number((contributionMarginRatio * 100).toFixed(1));

  const break_even_revenue =
    contributionMarginRatio > 0 ? Math.round(fixedCosts / contributionMarginRatio) : null;

  const payback_months =
    baseScenario.operating_profit > 0
      ? Math.round((requiredInvestment / baseScenario.operating_profit) * 10) / 10
      : null;

  const break_even_text =
    payback_months !== null
      ? `${payback_months} Months`
      : "Not achievable at current assumptions";

  const annual_profit = baseScenario.operating_profit * 12;
  const annual_roi_percent =
    requiredInvestment > 0
      ? Math.round((annual_profit / requiredInvestment) * 1000) / 10
      : null;

  let growth = "Negative / Loss-Making";
  if (annual_roi_percent !== null) {
    if (annual_roi_percent >= 60) growth = "High Growth";
    else if (annual_roi_percent >= 25) growth = "Moderate Growth";
    else if (annual_roi_percent > 0) growth = "Low / Gradual Growth";
  }

  // 7. 6-Month Cash Flow & Projection Series (business-specific ramp curve)
  let cumulativeCashFlow = -requiredInvestment;
  const projection_series = model.ramp_curve.map((ratio, idx) => {
    const mMetrics = computeScenarioMetrics({
      revenue: baseScenario.monthly_revenue * ratio,
      fixedCosts,
      variableCostPct,
      maxRevenueCap
    });
    cumulativeCashFlow += mMetrics.operating_profit;
    return {
      month: `M${idx + 1}`,
      ramp_factor: ratio,
      revenue: mMetrics.monthly_revenue,
      fixed_expenses: mMetrics.fixed_costs,
      variable_expenses: mMetrics.variable_costs,
      expenses: mMetrics.total_expenses,
      profit: mMetrics.operating_profit,
      cumulative_cash_flow: cumulativeCashFlow
    };
  });

  const missing_data = [];
  if (classification?.is_ambiguous) {
    missing_data.push("Specific business sub-model, exact pricing, and target volume are unspecified; using archetype defaults.");
  }
  if (funding_gap > 0) {
    missing_data.push(`Available budget is short by ${geo.currencySymbol}${funding_gap.toLocaleString(geo.locale)} against estimated startup capital.`);
  }

  return {
    model_id: model.model_id,
    model_name: model.model_name,
    budget: userBudget, // Strictly preserved
    required_investment: requiredInvestment,
    estimated_investment: requiredInvestment,
    working_capital,
    capital_gap: funding_gap,
    funding_gap,
    underfunded_components,
    capex_allocation,
    fixed_costs: baseScenario.fixed_costs,
    fixed_cost_breakdown,
    fixed_cost_share_pct: fixedCostSharePct,
    variable_costs: baseScenario.variable_costs,
    variable_cost_pct: baseScenario.monthly_revenue > 0 ? Number((variableCostPct * 100).toFixed(1)) : null,
    expense_ratio_pct: expenseRatioPct,
    capital_adequacy_pct: capitalAdequacyPct,
    gross_profit: baseScenario.gross_profit,
    contribution_margin_pct: baseScenario.monthly_revenue > 0 ? contributionMarginPct : null,
    monthly_revenue: baseScenario.monthly_revenue,
    monthly_expenses: baseScenario.total_expenses,
    monthly_net_profit: baseScenario.operating_profit,
    operating_profit: baseScenario.operating_profit,
    profit_percentage: profitMarginPct,
    profit_margin: profitMarginPct !== null ? `${profitMarginPct}%` : "N/A",
    estimated_revenue: baseScenario.monthly_revenue,
    estimated_expenses: baseScenario.total_expenses,
    estimated_profit: baseScenario.operating_profit,
    annual_revenue: baseScenario.monthly_revenue * 12,
    annual_expenses: baseScenario.total_expenses * 12,
    annual_profit,
    annual_roi_percent,
    roi: annual_roi_percent !== null ? `${annual_roi_percent}%` : "N/A",
    break_even_revenue,
    break_even_months: payback_months,
    break_even: break_even_text,
    capacity_utilization_pct: capacityUtilizationPct,
    max_revenue_capacity: maxRevenueCap,
    unit_economics: unitEconomics,
    scenarios: {
      conservative: { ...conservativeScenario, assumption: "75% of base customer/unit activity; fixed costs unchanged" },
      base: { ...baseScenario, assumption: "100% of estimated baseline activity within capacity" },
      optimistic: { ...optimisticScenario, assumption: "120% of base activity (capped at physical/delivery capacity); fixed costs unchanged" }
    },
    projection_series,
    financial_assumptions: model.assumptions || [],
    missing_data,
    growth_potential: growth,
    currencySymbol: geo.currencySymbol,
    locale: geo.locale,
    country: geo.country
  };
}

/**
 * Validates mathematical consistency of a financial simulation result.
 */
export function validateFinancialResult(fin) {
  const errors = [];
  if (!fin || typeof fin !== "object") return { valid: false, errors: ["Missing financial object"] };

  if (fin.monthly_revenue - fin.variable_costs !== fin.gross_profit) {
    errors.push(`Gross profit mismatch: ${fin.monthly_revenue} - ${fin.variable_costs} !== ${fin.gross_profit}`);
  }
  if (fin.fixed_costs + fin.variable_costs !== fin.monthly_expenses) {
    errors.push(`Total expenses mismatch: ${fin.fixed_costs} + ${fin.variable_costs} !== ${fin.monthly_expenses}`);
  }
  if (fin.monthly_revenue - fin.monthly_expenses !== fin.operating_profit) {
    errors.push(`Operating profit mismatch: ${fin.monthly_revenue} - ${fin.monthly_expenses} !== ${fin.operating_profit}`);
  }
  if (Math.max(0, fin.required_investment - fin.budget) !== fin.funding_gap) {
    errors.push("Funding gap mismatch");
  }
  if (fin.scenarios) {
    const { conservative, base, optimistic } = fin.scenarios;
    if (conservative.fixed_costs !== base.fixed_costs || base.fixed_costs !== optimistic.fixed_costs) {
      errors.push("Scenario fixed costs must remain consistent");
    }
    if (conservative.monthly_revenue > base.monthly_revenue || base.monthly_revenue > optimistic.monthly_revenue) {
      errors.push("Scenario revenue ordering violated");
    }
  }
  if (fin.operating_profit <= 0 && fin.break_even_months !== null) {
    errors.push("Payback months must be null when operating profit is <= 0");
  }

  return { valid: errors.length === 0, errors };
}
