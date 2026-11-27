import { BUSINESS_DATA } from "./businessData.js";

function titleCase(str) {
  return (str || "").replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
}

export function classifyDomain(name = "") {
  const b = (name || "").toLowerCase().trim();

  if (/\b(tea|chai|tapri|bubble tea)\b/.test(b)) return 'tea_chai';
  if (/\b(coffee|cafe|espresso|roastery|bistro)\b/.test(b)) return 'coffee_cafe';
  if (/\b(restaurant|dining|bakery|cake|sweet|juice|smoothie|food|kitchen|tiffin|burger|pizza|momo|snack|catering|biryani|dosa|fast food|shawarma)\b/.test(b)) {
    return 'food_dining';
  }
  if (/\b(cloth|clothing|apparel|fashion|boutique|garment|shoe|footwear|dress|wear|tailor|textile|outfit)\b/.test(b)) {
    return 'fashion_retail';
  }
  if (/\b(software|tech|saas|coding|digital agency|web dev|developer|cybersecurity)\b/.test(b) || /\b(ai|app|it)\b/.test(b) || /\b(it company|ai startup)\b/.test(b)) {
    return 'software_tech';
  }
  if (/\b(car rental|vehicle rental|bike rental|car hire|rent a car|cab service|taxi rental|fleet|chauffeur)\b/.test(b)) {
    return 'car_rental';
  }
  if (/\b(gym|fitness|yoga|pilates|crossfit|workout|sports|turf|boxing|martial arts|swimming)\b/.test(b)) {
    return 'fitness_sports';
  }
  if (/\b(salon|parlour|spa|beauty|makeup|hair|nail|skin|cosmetic|barber|aesthetic)\b/.test(b)) {
    return 'beauty_wellness';
  }
  if (/\b(clinic|pharmacy|medical|dental|doctor|diagnostic|pathology|ayurveda|physiotherapy|hospital|nursing|health)\b/.test(b)) {
    return 'healthcare_medical';
  }
  if (/\b(coaching|tuition|school|education|academy|institute|training|ielts|edtech)\b/.test(b)) {
    return 'education_skills';
  }
  if (/\b(logistics|courier|delivery|transport|warehouse|storage|freight|fulfillment)\b/.test(b)) {
    return 'logistics_supply';
  }
  if (/\b(solar|renewable|waste|recycle|manufacturing|factory|packaging plant|machining|fabrication)\b/.test(b)) {
    return 'manufacturing_solar';
  }
  if (/\b(agri|agriculture|farm|farming|crop|dairy|poultry|cattle|hydroponic|greenhouse|harvest|cultivation|horticulture)\b/.test(b)) {
    return 'agriculture_farming';
  }
  if (/\b(pet|pets|dog|cat|grooming|vet|animal|puppy|aquarium)\b/.test(b)) {
    return 'pet_care';
  }

  return 'general_custom';
}

const DOMAIN_DEFAULTS = {
  tea_chai: {
    category: "Food & Beverage",
    investment: 50000,
    revenue_multiplier: 2.5,
    expense_ratio: 0.60,
    demand: "Very High",
    competition: "Medium",
    risk: "Low",
    related: ["Specialty Coffee Bar", "Artisan Bakery", "Fresh Juice Bar", "Quick-Service Snack Kiosk"]
  },
  coffee_cafe: {
    category: "Food & Beverage",
    investment: 350000,
    revenue_multiplier: 2.2,
    expense_ratio: 0.62,
    demand: "High",
    competition: "Medium",
    risk: "Low",
    related: ["Artisan Bakery", "Tea Lounge", "Breakfast Bistro", "Dessert Bar"]
  },
  food_dining: {
    category: "Food & Beverage",
    investment: 400000,
    revenue_multiplier: 2.2,
    expense_ratio: 0.64,
    demand: "High",
    competition: "Medium",
    risk: "Low",
    related: ["Cloud Kitchen", "Pizzeria & Italian Kitchen", "Burger Bar", "Healthy Salad Bar"]
  },
  software_tech: {
    category: "Technology & Software",
    investment: 300000,
    revenue_multiplier: 2.6,
    expense_ratio: 0.55,
    demand: "Very High",
    competition: "Low",
    risk: "Low",
    related: ["Cloud SaaS Product", "Mobile App Studio", "AI Automation Agency", "Cybersecurity Consultancy"]
  },
  car_rental: {
    category: "Transport & Automotive",
    investment: 500000,
    revenue_multiplier: 2.1,
    expense_ratio: 0.65,
    demand: "High",
    competition: "Medium",
    risk: "Moderate",
    related: ["Commercial Van Fleet", "Luxury Chauffeur Fleet", "Airport Transfer Service", "EV Car Sharing"]
  },
  fashion_retail: {
    category: "Retail & Apparel",
    investment: 250000,
    revenue_multiplier: 2.0,
    expense_ratio: 0.65,
    demand: "High",
    competition: "Medium",
    risk: "Moderate",
    related: ["Designer Footwear Store", "Accessories Boutique", "Custom Tailoring Studio", "Activewear Label"]
  },
  fitness_sports: {
    category: "Fitness & Wellness",
    investment: 500000,
    revenue_multiplier: 2.0,
    expense_ratio: 0.60,
    demand: "High",
    competition: "Medium",
    risk: "Moderate",
    related: ["CrossFit Box", "Pilates Studio", "Personal Training Club", "Sports Turf & Arena"]
  },
  beauty_wellness: {
    category: "Personal Care & Beauty",
    investment: 180000,
    revenue_multiplier: 2.3,
    expense_ratio: 0.60,
    demand: "Very High",
    competition: "Medium",
    risk: "Low",
    related: ["Nail Art Studio", "Organic Hair Salon", "Unisex Day Spa", "Aesthetic Skin Clinic"]
  },
  healthcare_medical: {
    category: "Healthcare & Medical",
    investment: 350000,
    revenue_multiplier: 2.0,
    expense_ratio: 0.66,
    demand: "Very High",
    competition: "Low",
    risk: "Low",
    related: ["Dental Clinic", "Diagnostic Pathology Lab", "Physical Therapy Center", "Wellness Pharmacy"]
  },
  education_skills: {
    category: "Education & Training",
    investment: 150000,
    revenue_multiplier: 2.4,
    expense_ratio: 0.58,
    demand: "High",
    competition: "Low",
    risk: "Low",
    related: ["Coding Academy", "Language Institute", "Early Childhood Daycare", "Professional Test Prep"]
  },
  logistics_supply: {
    category: "Logistics & Supply Chain",
    investment: 350000,
    revenue_multiplier: 2.1,
    expense_ratio: 0.68,
    demand: "High",
    competition: "Medium",
    risk: "Moderate",
    related: ["Last-Mile Delivery Depot", "Cold-Chain Transport", "B2B Freight Brokerage", "Fulfillment Center"]
  },
  manufacturing_solar: {
    category: "Manufacturing & Industrial",
    investment: 600000,
    revenue_multiplier: 2.0,
    expense_ratio: 0.70,
    demand: "High",
    competition: "Medium",
    risk: "Moderate",
    related: ["Solar Panel Installation", "Sheet Metal Fabrication", "Industrial Packaging Plant", "Precision Machining Workshop"]
  },
  agriculture_farming: {
    category: "Agriculture & Agribusiness",
    investment: 200000,
    revenue_multiplier: 2.0,
    expense_ratio: 0.65,
    demand: "Very High",
    competition: "Low",
    risk: "Moderate",
    related: ["Hydroponic Greenhouse", "Fresh Dairy Farm", "Cold Storage Facility", "Farm-to-Market Produce Hub"]
  },
  pet_care: {
    category: "Pet Care & Services",
    investment: 150000,
    revenue_multiplier: 2.3,
    expense_ratio: 0.60,
    demand: "High",
    competition: "Low",
    risk: "Low",
    related: ["Mobile Pet Grooming Van", "Pet Daycare & Boarding", "Premium Pet Food Store", "Veterinary Clinic"]
  },
  general_custom: {
    category: "Commercial Business",
    investment: 300000,
    revenue_multiplier: 2.1,
    expense_ratio: 0.65,
    demand: "High",
    competition: "Medium",
    risk: "Low",
    related: ["Specialty Retail Store", "B2B Professional Services", "Franchise Outlet", "Digital Consultancy"]
  }
};

export function getBusinessByName(name) {
  const cleanName = (name || "").trim().toLowerCase();

  // 1. Direct match in BUSINESS_DATA
  if (cleanName in BUSINESS_DATA) {
    const item = BUSINESS_DATA[cleanName];
    return {
      name: titleCase(name),
      category: item.category || "Commercial Business",
      investment: item.investment ?? 300000,
      revenue_multiplier: 2.2,
      expense_ratio: 0.65,
      demand: item.demand || "High",
      competition: item.competition || "Medium",
      risk: item.risk || "Low",
      related_businesses: (item.related || ["Specialty Retail Store", "Digital Consultancy"]).join(",")
    };
  }

  // 2. Fuzzy match in BUSINESS_DATA
  for (const [key, item] of Object.entries(BUSINESS_DATA)) {
    if (key.includes(cleanName) || cleanName.includes(key)) {
      return {
        name: titleCase(key),
        category: item.category || "Commercial Business",
        investment: item.investment ?? 300000,
        revenue_multiplier: 2.2,
        expense_ratio: 0.65,
        demand: item.demand || "High",
        competition: item.competition || "Medium",
        risk: item.risk || "Low",
        related_businesses: (item.related || ["Specialty Retail Store", "Digital Consultancy"]).join(",")
      };
    }
  }

  // 3. Intelligent Domain Profile Match
  const domain = classifyDomain(cleanName);
  const def = DOMAIN_DEFAULTS[domain] || DOMAIN_DEFAULTS.general_custom;

  return {
    name: titleCase(name || "Venture"),
    category: def.category,
    investment: def.investment,
    revenue_multiplier: def.revenue_multiplier,
    expense_ratio: def.expense_ratio,
    demand: def.demand,
    competition: def.competition,
    risk: def.risk,
    related_businesses: def.related.join(",")
  };
}

export function getBusinessesByNames(names) {
  const businesses = [];
  if (Array.isArray(names)) {
    for (const n of names) {
      if (typeof n === "string" && n.trim()) {
        const b = getBusinessByName(n.trim());
        if (b) {
          businesses.push(b);
        }
      }
    }
  }
  return businesses;
}
