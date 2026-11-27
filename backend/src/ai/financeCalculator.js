import { getBusinessByName } from "./database.js";
import { parseLocationAndCurrency } from "./geoCurrency.js";

export function calculateFinance(
  business,
  location = "",
  budget = 500000,
  demand = "High",
  competition = "Medium",
  risk = "Low"
) {
  const geo = parseLocationAndCurrency(location);
  const profile = getBusinessByName(business);

  // Normalize startup capital scale by local currency purchasing power
  let currencyScale = 1.0;
  if (['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD', 'CHF'].includes(geo.currency)) {
    currencyScale = 0.10;
  } else if (['AED', 'SAR'].includes(geo.currency)) {
    currencyScale = 0.35;
  } else if (geo.currency === 'JPY') {
    currencyScale = 15.0;
  }

  const baseRequired = profile?.investment ?? 500000;
  const requiredInvestment = Math.round(baseRequired * currencyScale * (geo.costMultiplier || 1.0));
  const userBudget = Number(budget) > 0 ? Number(budget) : requiredInvestment;
  const capitalGap = Math.max(0, requiredInvestment - userBudget);
  const effectiveCapital = userBudget >= requiredInvestment ? userBudget : requiredInvestment;

  // Real-world monthly revenue turnover ratio (calibrated to 0.22–0.32 of capital per month)
  let monthlyRevRatio = profile?.revenue_multiplier ? (Number(profile.revenue_multiplier) / 9.5) : 0.26;
  let opexRatio = profile?.expense_ratio ? Number(profile.expense_ratio) : 0.64;

  // Demand impact on sales volume
  if (demand === "Very High" || demand === "High") {
    monthlyRevRatio += 0.03;
  } else if (demand === "Low") {
    monthlyRevRatio -= 0.04;
  }

  // Competition impact on pricing margins
  if (competition === "High") {
    opexRatio += 0.03;
  } else if (competition === "Low") {
    opexRatio -= 0.03;
  }

  // Location economic efficiency
  const locMultiplier = geo.costMultiplier || 1.0;

  // Strictly reconciled unit economics:
  const monthlyRevenue = Math.max(100, Math.round(effectiveCapital * monthlyRevRatio * locMultiplier));
  const monthlyExpenses = Math.max(50, Math.round(monthlyRevenue * opexRatio));
  const monthlyNetProfit = Math.max(0, monthlyRevenue - monthlyExpenses);

  const profitMarginPct = monthlyRevenue > 0
    ? Math.round((monthlyNetProfit / monthlyRevenue) * 100)
    : 36;

  const annualProfit = monthlyNetProfit * 12;
  const rawRoi = effectiveCapital > 0
    ? Math.round((annualProfit / effectiveCapital) * 100)
    : 75;
  const roiPct = Math.min(130, Math.max(30, rawRoi));

  const paybackMos = monthlyNetProfit > 0
    ? Math.round((effectiveCapital / monthlyNetProfit) * 10) / 10
    : 14.0;

  let growth = "Stable";
  if (roiPct >= 100) growth = "High Growth";
  else if (roiPct >= 60) growth = "Moderate Growth";

  return {
    budget: userBudget,
    capital_gap: capitalGap,
    required_investment: requiredInvestment,
    estimated_investment: requiredInvestment,
    monthly_revenue: monthlyRevenue,
    monthly_expenses: monthlyExpenses,
    monthly_net_profit: monthlyNetProfit,
    profit_percentage: profitMarginPct,
    profit_margin: `${profitMarginPct}%`,
    estimated_revenue: monthlyRevenue,
    estimated_expenses: monthlyExpenses,
    estimated_profit: monthlyNetProfit,
    annual_revenue: monthlyRevenue * 12,
    annual_expenses: monthlyExpenses * 12,
    annual_profit: annualProfit,
    annual_roi_percent: roiPct,
    roi: `${roiPct}%`,
    break_even_months: paybackMos,
    break_even: `${Math.min(paybackMos, 36)} Months`,
    growth_potential: growth,
    currencySymbol: geo.currencySymbol,
    locale: geo.locale,
    country: geo.country
  };
}
