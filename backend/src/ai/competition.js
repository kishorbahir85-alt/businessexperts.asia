import { getBusinessByName } from "./database.js";

export function getCompetition(businessName) {
  const profile = getBusinessByName(businessName);
  return profile.competition || "Medium";
}

export function analyzeCompetition(business) {
  const competition = getCompetition(business);

  let score = 7;
  let msg = "Established competitive presence. Distinctive product quality and service speed required.";

  if (competition === "Low") {
    score = 10;
    msg = "Favorable competitive landscape with strong opportunity for market share capture.";
  } else if (competition === "Medium") {
    score = 8;
    msg = "Moderate competition. Service speed, location, and customer loyalty will drive success.";
  }

  return {
    score,
    max_score: 10,
    level: competition,
    message: msg
  };
}
