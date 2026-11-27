import { getBusinessByName } from "./database.js";

export function getRisk(businessName) {
  const profile = getBusinessByName(businessName);
  return profile.risk || "Low";
}

export function analyzeRisk(business) {
  const risk = getRisk(business);

  let score = 7;
  let msg = "Moderate capital exposure. Disciplined lease management, inventory controls, and cash reserves recommended.";

  if (risk === "Low") {
    score = 10;
    msg = "Low structural and regulatory risk with resilient operating margins and predictable cash flow.";
  } else if (risk === "Medium" || risk === "Low-Moderate") {
    score = 8;
    msg = "Manageable operational risks. Requires discipline in commercial rent and staff productivity.";
  }

  return {
    score,
    max_score: 10,
    level: risk,
    message: msg
  };
}
