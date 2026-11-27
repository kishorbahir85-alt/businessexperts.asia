import { analyzeBudget } from "./budget.js";
import { analyzeDemand } from "./demand.js";
import { analyzeCompetition } from "./competition.js";
import { analyzeRisk } from "./risk.js";
import { analyzeLocation } from "./location.js";

export function calculateBusinessScore(business, location, budget) {
  const budgetResult = analyzeBudget(business, budget, location);
  const demandResult = analyzeDemand(business);
  const competitionResult = analyzeCompetition(business);
  const riskResult = analyzeRisk(business);
  const locationResult = analyzeLocation(location);

  // Exact 100-point transparent formula: Budget 60 + Demand 10 + Competition 10 + Risk 10 + Location 10
  const totalScore = Math.min(100, Math.max(15,
    budgetResult.score +
    demandResult.score +
    competitionResult.score +
    riskResult.score +
    locationResult.score
  ));

  let rating = "Poor";
  if (totalScore >= 80) {
    rating = "Excellent";
  } else if (totalScore >= 68) {
    rating = "Good";
  } else if (totalScore >= 50) {
    rating = "Average";
  }

  const score_breakdown = [
    { key: "budget", label: "Budget fit", score: budgetResult.score, max_score: 60 },
    { key: "demand", label: "Market demand", score: demandResult.score, max_score: 10 },
    { key: "competition", label: "Competition", score: competitionResult.score, max_score: 10 },
    { key: "risk", label: "Risk factor", score: riskResult.score, max_score: 10 },
    { key: "location", label: "Location fit", score: locationResult.score, max_score: 10 }
  ];

  return {
    business,
    location,
    total_score: totalScore,
    score: totalScore,
    rating,
    score_breakdown,
    score_formula: "Budget 60 + demand 10 + competition 10 + risk 10 + location 10 = 100 points",
    budget_analysis: budgetResult,
    demand_analysis: demandResult,
    competition_analysis: competitionResult,
    risk_analysis: riskResult,
    location_analysis: locationResult,
    demand: demandResult.level,
    competition: competitionResult.level,
    risk: riskResult.level
  };
}
