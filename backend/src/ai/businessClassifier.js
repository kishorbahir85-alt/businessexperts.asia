/**
 * Dynamic Business Concept Classifier (Layer 2)
 * Supports unrestricted business ideas via:
 *   1. Live LLM structured extraction (Gemini) when GEMINI_API_KEY is configured, validated against schema.
 *   2. Deterministic archetype & concept extraction fallback when AI is unavailable or fails.
 * Never silently forces an unknown business into a generic profile without disclosing assumptions.
 */

const VALID_ARCHETYPES = [
  "food_beverage",
  "retail",
  "service_business",
  "professional_services",
  "agency",
  "saas",
  "subscription",
  "manufacturing",
  "agriculture",
  "franchise",
  "asset_heavy_infrastructure",
  "marketplace",
  "ecommerce",
  "hybrid",
  "custom"
];

const ARCHETYPE_PROFILES = {
  food_beverage: {
    category: "Food & Beverage",
    revenue_model: "Daily unit sales, combo upsells, and repeat local footfall/delivery orders",
    cost_drivers: ["Raw ingredients & dairy/produce", "Kitchen/counter equipment", "Premises rent & utilities", "Staffing & packaging"],
    demand_indicators: ["Residential & office footfall density", "Nearby colleges/transit hubs", "Online food delivery order volume"],
    operational_requirements: ["Food safety license (FSSAI/local health permit)", "Daily perishable inventory procurement", "Hygiene & prep workflow"],
    competitor_terms: ["restaurant", "cafe", "tea stall", "bakery", "fast food", "cloud kitchen"]
  },
  retail: {
    category: "Retail & Commerce",
    revenue_model: "Daily customer transactions, average basket value, and seasonal inventory turnover",
    cost_drivers: ["Opening & replenishment inventory", "Store fixtures & POS", "Commercial rent & security deposit", "Sales staff"],
    demand_indicators: ["Local household income & population", "Shopping street/market proximity", "Product category replacement cycle"],
    operational_requirements: ["Trade license & tax registration", "Supplier credit & inventory management", "Storefront merchandising"],
    competitor_terms: ["retail store", "shop", "boutique", "showroom", "market"]
  },
  service_business: {
    category: "Local Consumer Services",
    revenue_model: "Per-appointment/per-visit service fees, packages, and add-on product sales",
    cost_drivers: ["Specialized service equipment", "Skilled technicians/staff", "Premises rent & utilities", "Consumables"],
    demand_indicators: ["Neighborhood population density", "Target demographic spending power", "Repeat service frequency"],
    operational_requirements: ["Skilled staff retention", "Appointment/queue management", "Local trade & safety permits"],
    competitor_terms: ["salon", "car wash", "repair", "service center", "clinic"]
  },
  professional_services: {
    category: "Professional & B2B Services",
    revenue_model: "Hourly/project consulting fees and monthly retainer contracts",
    cost_drivers: ["Skilled talent & founder time", "Office/coworking & software tools", "Client acquisition & networking"],
    demand_indicators: ["Local SME & enterprise density", "Regulatory/compliance complexity", "B2B outsourcing trends"],
    operational_requirements: ["Professional credentials/registrations", "Client SLA & delivery pipeline", "Invoicing & receivables control"],
    competitor_terms: ["consultancy", "firm", "advisory", "services", "agency"]
  },
  agency: {
    category: "Digital & Creative Agency",
    revenue_model: "Monthly client retainers, setup/implementation fees, and performance milestones",
    cost_drivers: ["Specialist talent/contractors", "AI/SaaS software stack", "Sales & outbound lead generation"],
    demand_indicators: ["SME digital adoption rate", "Active business registrations", "Demand for automation/marketing"],
    operational_requirements: ["Portfolio & case studies", "Repeatable client onboarding", "Scope & margin tracking"],
    competitor_terms: ["digital agency", "marketing agency", "ai agency", "software consultancy"]
  },
  saas: {
    category: "Software & SaaS",
    revenue_model: "Recurring monthly/annual subscriptions (MRR/ARR) and tiered usage plans",
    cost_drivers: ["Engineering & product development", "Cloud hosting & API/LLM usage", "Customer acquisition (CAC) & support"],
    demand_indicators: ["Target industry software spend", "Workflow pain-point urgency", "Online search & B2B adoption"],
    operational_requirements: ["Product-market fit validation", "Cloud reliability & security", "Churn & retention tracking"],
    competitor_terms: ["saas", "software company", "tech startup", "app developer"]
  },
  subscription: {
    category: "Membership & Subscription",
    revenue_model: "Recurring monthly/annual memberships, renewals, and personal/premium add-ons",
    cost_drivers: ["Facility rent & specialized equipment", "Trainers/instructors/staff", "Utilities & member retention marketing"],
    demand_indicators: ["Working professional & youth density", "Health/lifestyle spending", "Residential catchment within 3 km"],
    operational_requirements: ["Capacity & peak-hour management", "Member onboarding & churn control", "Safety & liability coverage"],
    competitor_terms: ["gym", "fitness center", "yoga studio", "club", "coworking"]
  },
  manufacturing: {
    category: "Manufacturing & Production",
    revenue_model: "Unit production volume sold via B2B wholesale, distributors, or OEM contracts",
    cost_drivers: ["Production machinery & tooling", "Raw materials & packaging", "Industrial power, factory rent & labor", "Compliance & logistics"],
    demand_indicators: ["Downstream B2B/retail buyer demand", "Industrial cluster proximity", "Import substitution & local supply gaps"],
    operational_requirements: ["Industrial zoning & pollution/safety clearances", "Quality control & batch consistency", "Working capital for 30-60 day receivables"],
    competitor_terms: ["manufacturer", "factory", "plant", "fabrication", "industrial unit"]
  },
  agriculture: {
    category: "Agriculture & Agribusiness",
    revenue_model: "Harvest yield cycles sold to mandis, B2B buyers, supermarkets, or D2C subscriptions",
    cost_drivers: ["Land lease / greenhouse / polyhouse setup", "Seeds, nutrients, water & power", "Farm labor & cold-chain/storage"],
    demand_indicators: ["Urban fresh-produce & organic demand", "Nearby wholesale/mandi & hotel buyers", "Seasonal price stability"],
    operational_requirements: ["Climate/water & soil/nutrient control", "Post-harvest sorting & cold storage", "Crop cycle & weather risk mitigation"],
    competitor_terms: ["farm", "hydroponic", "dairy", "nursery", "agribusiness"]
  },
  franchise: {
    category: "Franchise Outlet",
    revenue_model: "Established brand unit sales with standardized pricing minus ongoing royalty/supply fees",
    cost_drivers: ["Franchise fee & security deposit", "Brand-mandated interior & equipment", "Royalty/marketing fee & local rent"],
    demand_indicators: ["Brand recognition in target city", "High-street or mall footfall", "Local competitor saturation"],
    operational_requirements: ["Franchise agreement & territory exclusivity review", "Brand SOP compliance", "Royalty-adjusted unit economics"],
    competitor_terms: ["franchise", "outlet", "chain store", "brand store"]
  },
  asset_heavy_infrastructure: {
    category: "Asset-Heavy Infrastructure & Mobility",
    revenue_model: "Asset utilization rate (sessions/bookings/kWh/trips per day) × unit tariff",
    cost_drivers: ["Heavy capital equipment/vehicles/chargers", "Grid/power connection or depot lease", "Maintenance, insurance & depreciation"],
    demand_indicators: ["Vehicle/EV registration growth", "Highway, commercial hub, or fleet density", "Peak-hour utilization"],
    operational_requirements: ["High-voltage/municipal/transport approvals", "Site lease & uptime SLA", "Longer capital payback planning"],
    competitor_terms: ["ev charging station", "car rental", "parking", "logistics hub"]
  },
  marketplace: {
    category: "Marketplace & Platform",
    revenue_model: "Transaction commissions (take-rate), listing fees, and featured placements",
    cost_drivers: ["Platform engineering & cloud", "Dual-sided supply & demand acquisition", "Trust, payments & support"],
    demand_indicators: ["Fragmented local buyers & sellers", "Transaction frequency", "Existing intermediary friction"],
    operational_requirements: ["Solving chicken-and-egg liquidity", "Payment escrow & dispute handling", "Unit economics per transaction"],
    competitor_terms: ["marketplace", "platform", "directory", "aggregator"]
  },
  ecommerce: {
    category: "E-Commerce & D2C",
    revenue_model: "Online product orders, average order value (AOV), and repeat purchase rate",
    cost_drivers: ["Inventory & packaging", "Performance marketing (ROAS/CAC)", "Shipping, COD & return/RTO costs"],
    demand_indicators: ["Online search intent", "Niche differentiation", "Category repeat purchase potential"],
    operational_requirements: ["Storefront & payment gateway", "Fulfillment & reverse logistics", "Return-rate control"],
    competitor_terms: ["online store", "d2c brand", "ecommerce", "retail"]
  },
  hybrid: {
    category: "Hybrid Business",
    revenue_model: "Combined physical/in-person sales and recurring digital/delivery/service revenue",
    cost_drivers: ["Physical setup & inventory", "Digital acquisition & delivery ops", "Staffing & rent"],
    demand_indicators: ["Local walk-in traffic", "Online/delivery catchment", "Cross-channel repeat customers"],
    operational_requirements: ["Unified inventory & order sync", "Channel margin tracking"],
    competitor_terms: ["store", "studio", "center", "hub"]
  },
  custom: {
    category: "Custom / Specialized Venture",
    revenue_model: "Direct product or service sales tailored to the specific niche (requires unit-price & volume validation)",
    cost_drivers: ["Core setup/equipment", "Operating premises or tooling", "Customer acquisition & working capital"],
    demand_indicators: ["Target niche customer density", "Problem urgency & willingness to pay", "Local substitute availability"],
    operational_requirements: ["Small-batch pilot validation", "Regulatory/licensing check for niche", "Unit economics tracking"],
    competitor_terms: []
  }
};

const AMBIGUOUS_SINGLE_TERMS = new Set([
  "business", "startup", "company", "shop", "store", "agency", "service", "services",
  "farming", "agriculture", "manufacturing", "factory", "franchise", "retail",
  "tech", "ai", "software", "food", "product", "online business", "offline business",
  "ventures", "enterprise", "small business", "new business"
]);

function titleCase(str = "") {
  return str.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.substring(1).toLowerCase());
}

function inferScale(budget = 0) {
  const b = Number(budget) || 0;
  if (b <= 0) return "unspecified";
  if (b <= 150000) return "micro";
  if (b <= 1000000) return "small";
  if (b <= 5000000) return "medium";
  return "large";
}

function detectAmbiguity(business = "") {
  const clean = business.trim().toLowerCase();
  const words = clean.split(/\s+/).filter(Boolean);
  const ambiguities = [];
  const clarification_questions = [];

  if (AMBIGUOUS_SINGLE_TERMS.has(clean) || (words.length === 1 && clean.length <= 12 && [
    "farming", "manufacturing", "franchise", "agency", "retail", "food", "tech", "software", "salon", "shop", "store"
  ].includes(clean))) {
    ambiguities.push(`"${business.trim()}" is broad and could represent multiple operating models or scales.`);
    clarification_questions.push(
      `What specific product, service, or format do you plan to offer under "${business.trim()}"?`,
      "Who is your primary target customer (local walk-in consumers, B2B clients, or online buyers)?",
      "Will you operate from a physical storefront/facility, home-based, or online-only?"
    );
  } else if (/\b(franchise)\b/i.test(clean) && words.length <= 2) {
    ambiguities.push("Franchise brand, sector, and royalty structure are not specified.");
    clarification_questions.push(
      "Which industry or brand are you considering for the franchise (e.g., food, retail, education, EV)?",
      "Does your budget include the franchise fee plus store fitout and working capital?"
    );
  } else if (/\b(manufacturing|factory|plant)\b/i.test(clean) && words.length <= 2) {
    ambiguities.push("Specific manufactured product, capacity, and B2B/B2C channel are not specified.");
    clarification_questions.push(
      "What exact product or material will the manufacturing unit produce?",
      "Are you targeting local B2B buyers/distributors or direct retail?"
    );
  } else if (/\b(farm|farming|agriculture)\b/i.test(clean) && words.length <= 2) {
    ambiguities.push("Crop/livestock type, land availability, and farming method (open-field vs. hydroponic/protected) are not specified.");
    clarification_questions.push(
      "Which crop, produce, or livestock will you focus on?",
      "Do you already own or lease the land/facility, or is that included in your budget?"
    );
  }

  return {
    is_ambiguous: ambiguities.length > 0,
    ambiguities,
    clarification_questions
  };
}

export function classifyBusinessDeterministic(business = "", location = "", budget = 0) {
  const raw = (business || "").trim();
  const lower = raw.toLowerCase();
  let archetype = "custom";
  let subCategory = null;

  if (/\b(ev charging|charging station|car rental|vehicle rental|bike rental|fleet|cab service|logistics|courier|warehouse|cold storage)\b/.test(lower)) {
    archetype = "asset_heavy_infrastructure";
  } else if (/\b(franchise)\b/.test(lower)) {
    archetype = "franchise";
  } else if (/\b(tea|chai|tapri|coffee|cafe|bakery|cake|restaurant|dining|juice|food|kitchen|tiffin|burger|pizza|momo|snack|catering|biryani|dosa|ice cream|sweet)\b/.test(lower)) {
    archetype = "food_beverage";
  } else if (/\b(gym|fitness|yoga|pilates|crossfit|coworking|membership|subscription|club|turf)\b/.test(lower)) {
    archetype = "subscription";
  } else if (/\b(ai agency|marketing agency|digital agency|automation agency|creative agency|seo agency|pr agency|web agency)\b/.test(lower)) {
    archetype = "agency";
  } else if (/\b(saas|software|app|platform|cloud|cybersecurity|edtech|fintech)\b/.test(lower)) {
    archetype = "saas";
  } else if (/\b(marketplace|aggregator|directory)\b/.test(lower)) {
    archetype = "marketplace";
  } else if (/\b(ecommerce|e-commerce|d2c|online store|dropshipping)\b/.test(lower)) {
    archetype = "ecommerce";
  } else if (/\b(manufacturing|factory|plant|fabrication|machining|packaging unit|processing unit|mill)\b/.test(lower)) {
    archetype = "manufacturing";
  } else if (/\b(farm|farming|agriculture|agri|hydroponic|aquaponic|dairy|poultry|greenhouse|nursery|horticulture)\b/.test(lower)) {
    archetype = "agriculture";
  } else if (/\b(salon|parlour|spa|barber|car wash|detailing|repair|laundry|dry clean|grooming|vet|clinic|dental|physiotherapy|tuition|coaching|academy)\b/.test(lower)) {
    archetype = "service_business";
  } else if (/\b(consultancy|consulting|accounting|legal|tax|architect|interior design|ca firm)\b/.test(lower)) {
    archetype = "professional_services";
  } else if (/\b(store|shop|boutique|mart|supermarket|grocery|clothing|apparel|footwear|accessories|pharmacy|electronics|hardware|jewellery|stationery|gift)\b/.test(lower)) {
    archetype = "retail";
  }

  const base = ARCHETYPE_PROFILES[archetype] || ARCHETYPE_PROFILES.custom;
  const ambiguity = detectAmbiguity(raw);
  const scale = inferScale(budget);

  const customCompetitorTerms = base.competitor_terms.length > 0
    ? [raw, ...base.competitor_terms.slice(0, 3)]
    : [raw];

  const assumptions_disclosure = [
    `Classified "${raw}" under the "${base.category}" archetype (${archetype}) using rule-based concept matching.`,
    "Unit economics, capital requirements, and market indicators in this phase are baseline estimates until live market and business-specific financial modeling are applied."
  ];
  if (ambiguity.is_ambiguous) {
    assumptions_disclosure.push(
      `Input "${raw}" is broad; assumed a ${scale === "unspecified" ? "small" : scale}-scale standard entry model pending clarification.`
    );
  }

  return {
    normalized_name: titleCase(raw),
    category: subCategory || base.category,
    archetype,
    products_or_services: [titleCase(raw)],
    revenue_model: base.revenue_model,
    target_customers: archetype === "agency" || archetype === "professional_services" || archetype === "manufacturing"
      ? ["Local SMEs", "Commercial buyers", "Regional businesses"]
      : ["Local residents", "Working professionals", "Walk-in & repeat customers"],
    primary_cost_drivers: base.cost_drivers,
    competitor_search_terms: [...new Set(customCompetitorTerms)],
    demand_indicators: base.demand_indicators,
    operational_requirements: base.operational_requirements,
    business_scale: scale,
    is_ambiguous: ambiguity.is_ambiguous,
    ambiguities: ambiguity.ambiguities,
    clarification_questions: ambiguity.clarification_questions,
    assumptions_disclosure,
    classification_source: "Estimated"
  };
}

function validateExtractedConcept(parsed, fallback) {
  if (!parsed || typeof parsed !== "object") return null;

  const archetype = VALID_ARCHETYPES.includes(parsed.archetype)
    ? parsed.archetype
    : fallback.archetype;

  const toStringArray = (val, def) =>
    Array.isArray(val) && val.filter((x) => typeof x === "string" && x.trim()).length > 0
      ? val.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim()).slice(0, 6)
      : def;

  const isAmbiguous = typeof parsed.is_ambiguous === "boolean"
    ? (parsed.is_ambiguous || fallback.is_ambiguous)
    : fallback.is_ambiguous;

  const clarifications = toStringArray(parsed.clarification_questions, fallback.clarification_questions);
  const ambiguities = toStringArray(parsed.ambiguities, fallback.ambiguities);
  const assumptions = toStringArray(parsed.assumptions_disclosure, fallback.assumptions_disclosure);

  return {
    normalized_name: typeof parsed.normalized_name === "string" && parsed.normalized_name.trim()
      ? parsed.normalized_name.trim()
      : fallback.normalized_name,
    category: typeof parsed.category === "string" && parsed.category.trim()
      ? parsed.category.trim()
      : fallback.category,
    archetype,
    products_or_services: toStringArray(parsed.products_or_services, fallback.products_or_services),
    revenue_model: typeof parsed.revenue_model === "string" && parsed.revenue_model.trim()
      ? parsed.revenue_model.trim()
      : fallback.revenue_model,
    target_customers: toStringArray(parsed.target_customers, fallback.target_customers),
    primary_cost_drivers: toStringArray(parsed.primary_cost_drivers, fallback.primary_cost_drivers),
    competitor_search_terms: toStringArray(parsed.competitor_search_terms, fallback.competitor_search_terms),
    demand_indicators: toStringArray(parsed.demand_indicators, fallback.demand_indicators),
    operational_requirements: toStringArray(parsed.operational_requirements, fallback.operational_requirements),
    business_scale: ["micro", "small", "medium", "large", "unspecified"].includes(parsed.business_scale)
      ? parsed.business_scale
      : fallback.business_scale,
    is_ambiguous: isAmbiguous,
    ambiguities,
    clarification_questions: isAmbiguous ? clarifications : [],
    assumptions_disclosure: assumptions,
    classification_source: "Live API Data"
  };
}

export async function classifyBusinessConcept({
  business = "",
  location = "",
  budget = 0,
  useAI = true
} = {}) {
  const deterministic = classifyBusinessDeterministic(business, location, budget);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!useAI || !apiKey || !business.trim()) {
    return deterministic;
  }

  try {
    const prompt = `Analyze this business concept for a feasibility study. Do NOT invent market numbers, revenues, or competitor counts.
Business: "${business.trim()}"
Location: "${(location || "Unspecified").trim()}"
Available Budget: ${Number(budget) || 0}

Return ONLY valid JSON (no markdown) matching this exact schema:
{
  "normalized_name": "Clean business name",
  "category": "Specific industry category",
  "archetype": "One of: ${VALID_ARCHETYPES.join(", ")}",
  "products_or_services": ["item 1", "item 2"],
  "revenue_model": "How this specific business makes money",
  "target_customers": ["segment 1", "segment 2"],
  "primary_cost_drivers": ["cost 1", "cost 2", "cost 3"],
  "competitor_search_terms": ["search term 1", "search term 2"],
  "demand_indicators": ["indicator 1", "indicator 2"],
  "operational_requirements": ["req 1", "req 2"],
  "business_scale": "micro | small | medium | large",
  "is_ambiguous": true or false,
  "ambiguities": ["any missing critical specifics"],
  "clarification_questions": ["question if ambiguous, else empty array"],
  "assumptions_disclosure": ["key assumption 1", "key assumption 2"]
}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 900
          }
        }),
        signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(8000) : undefined
      }
    );

    if (response.ok) {
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && text.trim()) {
        const cleanJson = text
          .replace(/^```json\s*/i, "")
          .replace(/^```\s*/i, "")
          .replace(/\s*```$/i, "")
          .trim();
        const parsed = JSON.parse(cleanJson);
        const validated = validateExtractedConcept(parsed, deterministic);
        if (validated) return validated;
      }
    }
  } catch (err) {
    console.warn("Dynamic classifier AI extraction failed, using deterministic classifier:", err.message);
  }

  return deterministic;
}
