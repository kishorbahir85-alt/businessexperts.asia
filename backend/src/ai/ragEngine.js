import { parseLocationAndCurrency } from "./geoCurrency.js";

export const MARKET_INSIGHTS_DB = [
  {
    id: 1,
    title: "Rising Demand for Quick-Service & Cloud Formats in Metro Hubs",
    category: "Food & Beverage",
    growth: "+22% YoY",
    summary: "High customer delivery density enables asset-light food formats to generate fast payback on controlled startup capital.",
    recommended_cities: ["Mumbai", "Pune", "Bangalore", "Delhi", "London", "Dubai", "New York", "Singapore"]
  },
  {
    id: 2,
    title: "Specialized B2B Digital & Software Consultancies Expanding Fast",
    category: "Technology & Software",
    growth: "+28% YoY",
    summary: "SMB digital transformation drives high-margin repeat retainer revenue with minimal physical capex.",
    recommended_cities: ["Bangalore", "Pune", "Hyderabad", "London", "San Francisco", "Austin", "Berlin", "Toronto"]
  },
  {
    id: 3,
    title: "Local Specialty Services Outperforming Generic Chains",
    category: "Services & Retail",
    growth: "+19% YoY",
    summary: "Personalized customer loyalty and localized service speed build strong defensive moats against national incumbents.",
    recommended_cities: ["Pune", "Mumbai", "Jaipur", "Dubai", "Chicago", "Melbourne", "Tokyo"]
  }
];

export function retrieveRagContext(business = "", location = "") {
  const businessLower = (business || "").toLowerCase();
  const locationLower = (location || "").toLowerCase();
  const geo = parseLocationAndCurrency(location);

  const relevantSchemes = geo.defaultSchemes.map(s => ({
    title: s.name,
    max_subsidy: s.benefit,
    eligibility: `Eligible for registered ${geo.country} SMEs and startup ventures in ${business || 'qualifying sectors'}.`,
    link: geo.isInternational ? "https://www.sba.gov" : "https://kviconline.gov.in"
  }));

  let relevantInsights = MARKET_INSIGHTS_DB.filter(
    (item) =>
      item.recommended_cities.some((c) => locationLower.includes(c.toLowerCase())) ||
      businessLower.includes(item.category.toLowerCase())
  );

  if (relevantInsights.length === 0) {
    relevantInsights = MARKET_INSIGHTS_DB.slice(0, 2);
  }

  return {
    schemes: relevantSchemes,
    insights: relevantInsights,
    governmentSchemeName: geo.governmentSchemeName,
    country: geo.country,
    currencySymbol: geo.currencySymbol
  };
}
