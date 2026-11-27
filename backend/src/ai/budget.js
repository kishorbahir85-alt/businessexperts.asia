import { getBusinessByName } from "./database.js";
import { parseLocationAndCurrency, formatCurrency } from "./geoCurrency.js";

export function analyzeBudget(business, userBudget, location = "") {
  const profile = getBusinessByName(business);
  const geo = parseLocationAndCurrency(location);

  // Normalize startup capital scale by local currency purchasing power
  let currencyScale = 1.0;
  if (['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD', 'CHF'].includes(geo.currency)) {
    currencyScale = 0.10; // e.g. ₹500,000 INR equivalent to ~$50,000 USD
  } else if (['AED', 'SAR'].includes(geo.currency)) {
    currencyScale = 0.35; // e.g. ₹500,000 INR equivalent to ~AED 175,000
  } else if (geo.currency === 'JPY') {
    currencyScale = 15.0;
  }

  const baseRequired = profile.investment ?? 300000;
  const requiredBudget = Math.round(baseRequired * currencyScale * (geo.costMultiplier || 1.0));
  const bgt = Math.max(Number(userBudget) || 0, 1);
  const capitalRatio = bgt / Math.max(requiredBudget, 1);

  // Transparent 0 to 60 point budget score
  let score = 0;
  if (capitalRatio >= 1.2) {
    score = 60;
  } else if (capitalRatio >= 1.0) {
    score = 52 + Math.round((capitalRatio - 1.0) * 40);
  } else if (capitalRatio >= 0.75) {
    score = 40 + Math.round(((capitalRatio - 0.75) / 0.25) * 11);
  } else if (capitalRatio >= 0.5) {
    score = 24 + Math.round(((capitalRatio - 0.5) / 0.25) * 15);
  } else {
    score = Math.max(8, Math.round(capitalRatio * 46));
  }

  let level = "Budget Shortage";
  let message = `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} is below the estimated ${formatCurrency(requiredBudget, geo.currencySymbol, geo.locale)} required for standard setup.`;

  if (capitalRatio >= 1.2) {
    level = "Surplus Budget";
    message = `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} comfortably exceeds the required ${formatCurrency(requiredBudget, geo.currencySymbol, geo.locale)}, leaving a strong cash reserve.`;
  } else if (capitalRatio >= 1.0) {
    level = "Sufficient Budget";
    message = `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} meets the estimated ${formatCurrency(requiredBudget, geo.currencySymbol, geo.locale)} needed for complete startup deployment.`;
  } else if (capitalRatio >= 0.75) {
    level = "Moderate Budget";
    message = `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} is slightly below the target ${formatCurrency(requiredBudget, geo.currencySymbol, geo.locale)}. A lean or phased launch is advised.`;
  }

  return {
    score,
    max_score: 60,
    level,
    ratio: Number(capitalRatio.toFixed(2)),
    required_budget: requiredBudget,
    user_budget: bgt,
    currencySymbol: geo.currencySymbol,
    country: geo.country,
    message
  };
}
