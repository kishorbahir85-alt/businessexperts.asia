import { getBusinessByName } from "./database.js";

export function getDemand(businessName) {
  const profile = getBusinessByName(businessName);
  return profile.demand || "High";
}

export function analyzeDemand(business) {
  const demand = getDemand(business);

  let score = 7;
  let msg = "Niche market demand requiring targeted marketing and brand positioning.";

  if (demand === "High" || demand === "Very High") {
    score = 10;
    msg = "Strong consumer search volume, frequent repeat transactions, and sustained market demand.";
  } else if (demand === "Medium") {
    score = 8;
    msg = "Consistent moderate consumer interest with stable recurring transactions.";
  }

  return {
    score,
    max_score: 10,
    level: demand,
    message: msg
  };
}
