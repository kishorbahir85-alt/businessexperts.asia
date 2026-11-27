import { parseLocationAndCurrency } from "./geoCurrency.js";

function titleCase(str) {
  return (str || "").replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
}

export function analyzeLocation(location) {
  const locRaw = (location || "").trim();
  const formattedLoc = titleCase(locRaw || "Selected City");
  const geo = parseLocationAndCurrency(locRaw);

  const majorGlobalHubs = [
    "new york", "london", "dubai", "singapore", "tokyo", "paris", "berlin",
    "toronto", "sydney", "san francisco", "chicago", "los angeles", "mumbai",
    "bangalore", "delhi", "hyderabad", "pune", "chennai", "zurich", "amsterdam"
  ];

  const locLower = locRaw.toLowerCase();
  const isMajorHub = majorGlobalHubs.some(h => locLower.includes(h));

  let score = 8;
  let level = "Good Market";
  let message = `${formattedLoc} (${geo.country}) offers viable commercial opportunities with solid local purchasing power.`;

  if (isMajorHub) {
    score = 10;
    level = "Prime Metro";
    message = `${formattedLoc} (${geo.country}) is a high-volume economic hub with high footfall density and strong customer spending.`;
  } else if (geo.isInternational) {
    score = 9;
    level = "Established Market";
    message = `${formattedLoc} in ${geo.country} features stable purchasing power and favorable SME regulatory conditions.`;
  }

  return {
    score,
    max_score: 10,
    level,
    country: geo.country,
    currencySymbol: geo.currencySymbol,
    message
  };
}
