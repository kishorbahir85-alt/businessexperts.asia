import { getBusinessByName, getBusinessesByNames } from "./database.js";
import { parseLocationAndCurrency, formatCurrency } from "./geoCurrency.js";

function titleCase(str) {
  return (str || "").replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
}

export function getRecommendation(business, location = "", scoreData = {}, financeData = {}) {
  const bizName = titleCase(business || "Venture");
  const locName = titleCase(location || "Target City");
  const geo = parseLocationAndCurrency(location);

  const businessInfo = getBusinessByName(business);
  let relatedNames = [];
  if (businessInfo && businessInfo.related_businesses) {
    relatedNames = businessInfo.related_businesses
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
  }

  if (relatedNames.length === 0) {
    relatedNames = ["Specialty Retail Store", "B2B Professional Services", "Franchise Outlet", "Digital Consultancy"];
  }

  const relatedData = getBusinessesByNames(relatedNames);
  const betterBusinesses = [];

  for (const item of relatedData) {
    const d = item.demand || "High";
    const c = item.competition || "Medium";
    const r = item.risk || "Low";

    let score = 50;
    if (d === "High" || d === "Very High") score += 25;
    else if (d === "Medium") score += 15;

    if (c === "Low") score += 15;
    else if (c === "Medium") score += 10;

    if (r === "Low") score += 15;
    else if (r === "Medium") score += 10;

    betterBusinesses.push({
      name: item.name || "Alternative",
      investment: item.investment ?? 300000,
      demand: d,
      competition: c,
      risk: r,
      ai_score: Math.min(score, 98)
    });
  }

  betterBusinesses.sort((a, b) => b.ai_score - a.ai_score);

  // Nation-specific actionable 3-stage roadmap
  let actionPlan = [];
  if (geo.country === "United States") {
    actionPlan = [
      {
        step: 1,
        title: "Formation & Federal Compliance (Days 1–15)",
        description: `Form LLC or C-Corp with the Secretary of State, obtain federal EIN from the IRS, acquire local municipal permits in ${locName}, and open an FDIC-insured business bank account.`
      },
      {
        step: 2,
        title: "Commercial Procurement & Fitout (Days 16–30)",
        description: `Source commercial equipment and inventory from verified domestic distributors; establish Net-30 vendor trade accounts to preserve cash float.`
      },
      {
        step: 3,
        title: "Targeted Launch & Client Acquisition (Days 31–60)",
        description: "Set up Google Business Profile, deploy geo-targeted Google/Meta local marketing, and launch introductory promotions to build repeat footfall."
      }
    ];
  } else if (geo.country === "United Kingdom") {
    actionPlan = [
      {
        step: 1,
        title: "Company Incorporation & HMRC Filing (Days 1–15)",
        description: `Register Private Limited Company with Companies House, obtain UTR from HMRC, register for VAT (if threshold applicable), and set up a dedicated UK business account.`
      },
      {
        step: 2,
        title: "Commercial Leases & Sourcing (Days 16–30)",
        description: "Secure premises or virtual office, procure trade equipment from verified UK suppliers, and obtain mandatory public liability coverage."
      },
      {
        step: 3,
        title: "Local Market Rollout & Loyalty (Days 31–60)",
        description: "Optimize local digital directory listings, engage neighborhood business associations, and launch initial member retention programs."
      }
    ];
  } else if (geo.country === "United Arab Emirates") {
    actionPlan = [
      {
        step: 1,
        title: "Commercial Licensing & Corporate Setup (Days 1–15)",
        description: `Obtain DED mainland or Free Zone commercial license in ${locName}, secure initial corporate approvals, and open a UAE corporate bank account.`
      },
      {
        step: 2,
        title: "Ejari Registration & Operations (Days 16–30)",
        description: "Finalize commercial lease with Ejari attestation, complete interior setup, and establish contracts with verified regional distributors."
      },
      {
        step: 3,
        title: "Market Activation & Outreach (Days 31–60)",
        description: "Execute targeted digital campaigns across local expat and resident communities, and establish initial commercial supplier partnerships."
      }
    ];
  } else if (geo.country === "India") {
    actionPlan = [
      {
        step: 1,
        title: "Setup & Statutory Registration (Days 1–15)",
        description: `Obtain Udyam MSME certificate, GST registration, local municipal Shop Act license in ${locName}, and open a current bank account.`
      },
      {
        step: 2,
        title: "Supplier Sourcing & Procurement (Days 16–30)",
        description: "Procure initial setup inventory through wholesale channels; negotiate 15–30 day vendor credit terms to protect working capital."
      },
      {
        step: 3,
        title: "Hyper-Local Launch (Days 31–60)",
        description: "Claim Google Business Profile, run geo-targeted local promotions, and introduce a customer referral cashback mechanism."
      }
    ];
  } else {
    actionPlan = [
      {
        step: 1,
        title: "Legal Registration & Banking (Days 1–15)",
        description: `Complete national entity registration in ${geo.country}, obtain commercial tax ID, secure local operating permits in ${locName}, and set up a business bank account.`
      },
      {
        step: 2,
        title: "Supply Chain & Asset Procurement (Days 16–30)",
        description: "Procure necessary operating equipment and inventory, establish vendor credit lines, and secure required commercial insurance."
      },
      {
        step: 3,
        title: "Go-to-Market Execution (Days 31–60)",
        description: "Deploy targeted customer outreach, establish localized online visibility, and introduce launch promotions to secure early revenue."
      }
    ];
  }

  const netProfStr = formatCurrency(financeData.monthly_net_profit || 0, geo.currencySymbol, geo.locale);
  const revStr = formatCurrency(financeData.monthly_revenue || 0, geo.currencySymbol, geo.locale);
  const budgetStr = formatCurrency(financeData.budget || 0, geo.currencySymbol, geo.locale);
  const reqStr = formatCurrency(financeData.required_investment || 0, geo.currencySymbol, geo.locale);
  const gapStr = financeData.capital_gap > 0 ? formatCurrency(financeData.capital_gap, geo.currencySymbol, geo.locale) : null;

  const insights = [
    gapStr
      ? `Budget Assessment: Entered budget is ${budgetStr} against estimated initial requirement of ${reqStr} (Funding Gap: ${gapStr}). Consider micro-scale operations or phased rollout.`
      : `Budget Assessment: Entered capital of ${budgetStr} is well-aligned with the estimated setup investment of ${reqStr}.`,
    `Location Advantage: Setting up ${bizName} in ${locName} (${geo.country}) provides direct access to addressable consumer and commercial demand.`,
    `Operating Margin Target: Target net profit of ${netProfStr}/mo on ${revStr}/mo gross turnover (${financeData.profit_percentage || 35}% net margin).`,
    `Financial Payback: Projected break-even timeline is ${financeData.break_even || "6.5 Months"} with disciplined working-capital control.`
  ];

  return {
    insights,
    action_plan: actionPlan,
    better_businesses: betterBusinesses.slice(0, 4),
    recommendation: insights.join("\n")
  };
}
