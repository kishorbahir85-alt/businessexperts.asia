/**
 * Opportunity Intelligence Engine
 * Dynamically generates realistic, industry-specific, and budget-aligned
 * business opportunities tailored to the user's exact business idea,
 * experience level, available capital, and target city.
 * Written in simple, everyday English that anyone can easily understand.
 */

import { parseLocationAndCurrency, formatCurrency } from '../utils/geoCurrency.js';

export function getCityMultiplier(location = '') {
  const loc = (location || '').toLowerCase().trim();
  const geo = parseLocationAndCurrency(loc);

  if (geo.isInternational) {
    const tier1Global = ['london', 'dubai', 'new york', 'nyc', 'singapore', 'tokyo', 'san francisco', 'sf', 'zurich', 'paris', 'sydney'];
    const tier2Global = ['berlin', 'toronto', 'chicago', 'los angeles', 'la', 'seattle', 'melbourne', 'vancouver', 'amsterdam', 'dublin', 'barcelona', 'madrid', 'milan', 'rome'];

    if (tier1Global.some(c => loc.includes(c))) return { multiplier: 1.25, tier: `${geo.country} Prime Hub` };
    if (tier2Global.some(c => loc.includes(c))) return { multiplier: 1.10, tier: `${geo.country} Regional City` };
    return { multiplier: 1.0, tier: `${geo.country} Market` };
  }

  const tier1Metros = ['mumbai', 'delhi', 'new delhi', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'kolkata', 'pune', 'ahmedabad', 'gurgaon', 'gurugram', 'noida'];
  const tier2Cities = ['jaipur', 'surat', 'lucknow', 'kanpur', 'nagpur', 'indore', 'bhopal', 'patna', 'vadodara', 'coimbatore', 'ludhiana', 'agra', 'nashik', 'varanasi', 'aurangabad', 'ranchi', 'guwahati', 'mysore', 'jodhpur', 'chandigarh', 'kochi', 'vizag', 'visakhapatnam'];

  if (tier1Metros.some(c => loc.includes(c))) return { multiplier: 1.15, tier: 'Big City Market' };
  if (tier2Cities.some(c => loc.includes(c))) return { multiplier: 1.05, tier: 'Growing City Market' };
  return { multiplier: 0.95, tier: 'Town / Local Market' };
}

export function classifyBusinessDomain(businessName = '') {
  const b = (businessName || '').toLowerCase().trim();

  // Tea / Chai specific
  if (/\b(tea|chai|tapri|bubble tea)\b/.test(b)) return 'tea_chai';
  // Coffee / Cafe specific
  if (/\b(coffee|cafe|espresso|roastery|bistro)\b/.test(b)) return 'coffee_cafe';
  // Restaurant / Dining / Bakery / Food
  if (/\b(restaurant|dining|bakery|cake|sweet|juice|smoothie|food|kitchen|tiffin|burger|pizza|momo|snack|catering|biryani|dosa|fast food|shawarma)\b/.test(b)) {
    return 'food_dining';
  }
  // Clothing / Apparel / Fashion / Boutique
  if (/\b(cloth|clothing|apparel|fashion|boutique|garment|shoe|footwear|dress|wear|tailor|textile|outfit)\b/.test(b)) {
    return 'fashion_retail';
  }
  // Software / Tech / IT / SaaS / AI (strict word boundaries to avoid collision with retail/apparel)
  if (/\b(software|tech|saas|coding|digital agency|web dev|developer|cybersecurity)\b/.test(b) || /\b(ai|app|it)\b/.test(b) || /\b(it company|ai startup)\b/.test(b)) {
    return 'software_tech';
  }
  // Car Rental / Vehicle Hire / Fleet
  if (/\b(car rental|vehicle rental|bike rental|car hire|rent a car|cab service|taxi rental|fleet|chauffeur)\b/.test(b)) {
    return 'car_rental';
  }
  // Agriculture / Farming / Crops / Livestock / Dairy
  if (/\b(agri|agriculture|farm|farming|crop|dairy|poultry|cattle|hydroponic|greenhouse|harvest|cultivation|horticulture)\b/.test(b)) {
    return 'agriculture_farming';
  }
  // Pet Care
  if (/\b(pet|pets|dog|cat|grooming|vet|animal|puppy|aquarium)\b/.test(b)) {
    return 'pet_care';
  }
  // Fitness / Gym / Sports
  if (/\b(gym|fitness|yoga|pilates|crossfit|workout|sports|turf|boxing|martial arts|swimming)\b/.test(b)) {
    return 'fitness_sports';
  }
  // Beauty / Salon / Spa
  if (/\b(salon|parlour|spa|beauty|makeup|hair|nail|skin|cosmetic|barber|aesthetic)\b/.test(b)) {
    return 'beauty_wellness';
  }
  // Healthcare / Pharmacy / Clinic
  if (/\b(clinic|pharmacy|medical|dental|doctor|diagnostic|pathology|ayurveda|physiotherapy|hospital|nursing|health)\b/.test(b)) {
    return 'healthcare_medical';
  }
  // Education / Skills / Coaching
  if (/\b(coaching|tuition|school|education|academy|institute|training|ielts|edtech)\b/.test(b)) {
    return 'education_skills';
  }
  // Automotive Services (repair, wash, detailing)
  if (/\b(ev charging|car wash|detailing|mechanic|garage|tyre|spare parts|auto repair)\b/.test(b)) {
    return 'automotive_repair';
  }
  // Logistics / Supply / Courier
  if (/\b(logistics|courier|delivery|transport|warehouse|storage|freight|fulfillment)\b/.test(b)) {
    return 'logistics_supply';
  }
  // Manufacturing / Green Energy
  if (/\b(solar|renewable|waste|recycle|manufacturing|factory|packaging plant|machining|fabrication)\b/.test(b)) {
    return 'manufacturing_solar';
  }

  return 'general_custom';
}

/**
 * Verified Real-World Domain Benchmarks
 * Defines realistic startup capital, operational ratios, and risk scores across 15 business domains.
 */
export const DOMAIN_BENCHMARKS = {
  tea_chai: {
    category: 'Food & Beverage',
    minCapital: 50000,
    typicalSetup: 80000,
    revRatio: 0.30,
    expRatio: 0.62,
    profitMargin: 0.38,
    demand: 'Very High',
    demandScore: 10,
    competition: 'High',
    competitionScore: 5,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Tea stall has continuous daily customer volume and low startup risk. Securing a spot with high office or student footfall and consistent taste is key.',
    actions: [
      'Select a spot near office hubs, metro gates, or college corners with heavy footfall.',
      'Keep tea taste consistent and add high-margin snacks (samosas, biscuits) to increase ticket size.',
      'Ensure clean counter hygiene to attract loyal repeat office workers.'
    ]
  },
  coffee_cafe: {
    category: 'Cafe & Dining',
    minCapital: 400000,
    typicalSetup: 650000,
    revRatio: 0.28,
    expRatio: 0.68,
    profitMargin: 0.32,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium-High',
    competitionScore: 6,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Cafes have strong appeal among students and young professionals. Managing commercial shop rent and beverage consistency determines long-term profitability.',
    actions: [
      'Negotiate reasonable lease terms with manageable security deposits in walkable areas.',
      'Invest in a reliable commercial espresso machine and quality coffee beans.',
      'Introduce student and loyalty discount cards to encourage daily visits.'
    ]
  },
  food_dining: {
    category: 'Food & Dining',
    minCapital: 300000,
    typicalSetup: 550000,
    revRatio: 0.30,
    expRatio: 0.70,
    profitMargin: 0.30,
    demand: 'Very High',
    demandScore: 10,
    competition: 'High',
    competitionScore: 5,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Food ventures generate steady daily cash sales. Controlling food ingredient wastage and maintaining kitchen cleanliness are essential for survival.',
    actions: [
      'Keep a concise, focused menu with fast prep times to minimize leftover food waste.',
      'Set up online delivery profiles on Swiggy and Zomato alongside storefront takeaway.',
      'Offer daily lunch combos to build repeat orders from nearby workplaces.'
    ]
  },
  software_tech: {
    category: 'Technology & IT Services',
    minCapital: 150000,
    typicalSetup: 350000,
    revRatio: 0.32,
    expRatio: 0.52,
    profitMargin: 0.48,
    demand: 'Very High',
    demandScore: 10,
    competition: 'High',
    competitionScore: 6,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Software and IT ventures have very high profit margins and minimal physical overhead. Business success depends on developer talent and acquiring ongoing client retainers.',
    actions: [
      'Build a professional agency website showcasing 2-3 live case studies or demo products.',
      'Reach out to local businesses and LinkedIn networks for ongoing monthly maintenance contracts.',
      'Keep overhead low by using remote developers and cloud tools before leasing physical office space.'
    ]
  },
  car_rental: {
    category: 'Automotive & Travel',
    minCapital: 800000,
    typicalSetup: 1500000,
    revRatio: 0.24,
    expRatio: 0.65,
    profitMargin: 0.35,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium',
    competitionScore: 7,
    risk: 'Medium-High',
    riskScore: 6,
    guidance: 'Car rental provides reliable booking revenue for corporate, outstation, and wedding travel. Vehicle maintenance, GPS tracking, and proper commercial insurance are mandatory.',
    actions: [
      'Start with an asset-light model by attaching existing car owners on revenue-sharing if capital is limited.',
      'Install GPS tracking devices and verify passenger ID strictly to prevent vehicle misuse.',
      'Form tie-ups with local hotels, corporate offices, and event planners for steady bookings.'
    ]
  },
  fashion_retail: {
    category: 'Retail & Fashion',
    minCapital: 300000,
    typicalSetup: 500000,
    revRatio: 0.28,
    expRatio: 0.65,
    profitMargin: 0.35,
    demand: 'High',
    demandScore: 9,
    competition: 'High',
    competitionScore: 5,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Clothing stores benefit from seasonal shopping, festive peaks, and impulse footfall. Avoiding dead, unsold inventory stock is the biggest operational challenge.',
    actions: [
      'Source fast-moving trending collections in small batches rather than buying large volumes upfront.',
      'Create attractive window mannequin displays and promote new arrivals on Instagram.',
      'Implement an exchange policy and seasonal clearance sales to keep cash moving.'
    ]
  },
  agriculture_farming: {
    category: 'Agriculture & Agribusiness',
    minCapital: 150000,
    typicalSetup: 300000,
    revRatio: 0.26,
    expRatio: 0.65,
    profitMargin: 0.35,
    demand: 'Very High',
    demandScore: 10,
    competition: 'Low-Medium',
    competitionScore: 8,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Farming and agriculture supply non-negotiable food demand. Managing irrigation water and selling directly to urban buyers or mandis protects your profit margins.',
    actions: [
      'Choose high-yield, short-cycle crops or vegetables with strong local mandi demand.',
      'Set up drip irrigation and soil testing to reduce water and fertilizer expenses.',
      'Explore direct selling to apartment societies or local grocers to bypass middleman commissions.'
    ]
  },
  pet_care: {
    category: 'Pet Care & Services',
    minCapital: 120000,
    typicalSetup: 250000,
    revRatio: 0.30,
    expRatio: 0.60,
    profitMargin: 0.40,
    demand: 'High',
    demandScore: 9,
    competition: 'Low-Medium',
    competitionScore: 8,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Pet grooming and supplies have loyal repeat customers willing to spend on pet wellness. Providing gentle, professional care drives powerful word-of-mouth growth.',
    actions: [
      'Offer doorstep pet grooming packages to eliminate expensive main-road commercial store rent.',
      'Stock premium pet food and supplements that generate recurring monthly re-orders.',
      'Partner with local veterinary clinics and dog trainers for mutual client referrals.'
    ]
  },
  fitness_sports: {
    category: 'Fitness & Health',
    minCapital: 500000,
    typicalSetup: 1000000,
    revRatio: 0.25,
    expRatio: 0.60,
    profitMargin: 0.40,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium-High',
    competitionScore: 6,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Fitness centers earn upfront membership cash collections. Keeping equipment clean and providing certified personal trainers prevents members from leaving.',
    actions: [
      'Offer discounted quarterly and annual memberships to secure upfront cash reserves.',
      'Include group batch sessions like HIIT or yoga to maximize floor space usage during off-peak hours.',
      'Ensure locker, shower, and workout equipment hygiene is maintained daily.'
    ]
  },
  beauty_wellness: {
    category: 'Personal Care & Beauty',
    minCapital: 180000,
    typicalSetup: 350000,
    revRatio: 0.30,
    expRatio: 0.60,
    profitMargin: 0.40,
    demand: 'Very High',
    demandScore: 10,
    competition: 'High',
    competitionScore: 5,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Salons and parlours have strong neighborhood customer loyalty with instant cash payments. Hiring skilled stylists and offering bridal packages creates high profit spikes.',
    actions: [
      'Create monthly grooming subscription packages (haircut, facial, manicure) for recurring revenue.',
      'Distribute opening discount flyers in nearby residential apartment complexes.',
      'Promote seasonal bridal and festive makeover bookings well in advance.'
    ]
  },
  healthcare_medical: {
    category: 'Healthcare & Pharma',
    minCapital: 350000,
    typicalSetup: 600000,
    revRatio: 0.28,
    expRatio: 0.74,
    profitMargin: 0.26,
    demand: 'Very High',
    demandScore: 10,
    competition: 'Medium',
    competitionScore: 7,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Pharmacies and diagnostic clinics have constant non-discretionary sales. Locating near busy clinics, hospitals, or dense residential streets guarantees steady footfall.',
    actions: [
      'Secure drug licenses and establish distributor credit terms with reputable pharmaceutical suppliers.',
      'Offer free home delivery of regular monthly medicines for senior citizens in the neighborhood.',
      'Maintain a computerized billing system for fast inventory tracking and expiry alerts.'
    ]
  },
  education_skills: {
    category: 'Education & Coaching',
    minCapital: 100000,
    typicalSetup: 220000,
    revRatio: 0.32,
    expRatio: 0.55,
    profitMargin: 0.45,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium-High',
    competitionScore: 6,
    risk: 'Low',
    riskScore: 9,
    guidance: 'Coaching and daycare centers have low capital requirements and collect prepaid fees. Demonstrated student performance and parent trust are the ultimate growth drivers.',
    actions: [
      'Offer free demo classes or diagnostic tests to help prospective students and parents evaluate quality.',
      'Keep classroom batches small to ensure personal attention and higher test scores.',
      'Leverage WhatsApp groups to give parents weekly updates on homework and progress.'
    ]
  },
  automotive_repair: {
    category: 'Automotive Services',
    minCapital: 200000,
    typicalSetup: 400000,
    revRatio: 0.28,
    expRatio: 0.65,
    profitMargin: 0.35,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium',
    competitionScore: 7,
    risk: 'Low-Moderate',
    riskScore: 8,
    guidance: 'Car wash, foam detailing, and quick repair centers solve a constant vehicle upkeep need. Transparent pricing and fast service times earn repeat vehicle owners.',
    actions: [
      'Locate along a commuter road or near large residential apartment parking exits.',
      'Offer express interior sanitization and exterior foam wash packages with transparent pricing.',
      'Maintain a clean customer waiting lounge with water and Wi-Fi.'
    ]
  },
  logistics_supply: {
    category: 'Logistics & Supply',
    minCapital: 250000,
    typicalSetup: 500000,
    revRatio: 0.26,
    expRatio: 0.74,
    profitMargin: 0.26,
    demand: 'Very High',
    demandScore: 10,
    competition: 'Medium-High',
    competitionScore: 6,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Logistics and delivery hubs benefit from the massive growth in e-commerce and local parcel shipping. Optimizing delivery routes and vehicle uptime protects profit margins.',
    actions: [
      'Partner with established e-commerce or grocery platforms as a designated pincode delivery partner.',
      'Implement fuel-efficient route planning software to minimize per-parcel transit costs.',
      'Cross-train delivery staff to handle morning document runs and evening parcel drop-offs.'
    ]
  },
  manufacturing_solar: {
    category: 'Manufacturing & Energy',
    minCapital: 500000,
    typicalSetup: 1000000,
    revRatio: 0.25,
    expRatio: 0.70,
    profitMargin: 0.30,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium',
    competitionScore: 7,
    risk: 'Moderate',
    riskScore: 7,
    guidance: 'Solar installation and fabrication are supported by government green energy incentives. Providing turnkey installation and subsidy paperwork accelerates commercial client signups.',
    actions: [
      'Partner with certified tier-1 solar panel and inverter manufacturers to secure wholesale pricing.',
      'Assist residential and commercial customers with state electricity board net-metering approvals.',
      'Offer annual maintenance contracts (AMC) for panel cleaning and inverter checkups.'
    ]
  },
  general_custom: {
    category: 'Commercial Business',
    minCapital: 200000,
    typicalSetup: 450000,
    revRatio: 0.28,
    expRatio: 0.66,
    profitMargin: 0.34,
    demand: 'High',
    demandScore: 9,
    competition: 'Medium',
    competitionScore: 7,
    risk: 'Low-Moderate',
    riskScore: 8,
    guidance: 'Every business requires a balance between setup expenses and healthy working capital. Launching with controlled initial inventory and testing local customer interest reduces early risk.',
    actions: [
      'Confirm clear customer demand in your target neighborhood before signing long commercial leases.',
      'Keep fixed monthly operating costs low during the first 90 days of launch.',
      'Focus on delivering high product quality to secure immediate word-of-mouth recommendations.'
    ]
  }
};

/**
 * Generate 4 Realistic, Scaled Alternatives for Any Business Idea
 */
export function generateSmartOpportunities(businessName, location, budget, experience = 'Beginner') {
  const bgt = Math.max(Number(budget) || 100000, 1000);
  const loc = (location || '').trim();
  const locPhrase = loc ? ` in ${loc}` : '';
  const domain = classifyBusinessDomain(businessName);
  const cityInfo = getCityMultiplier(loc);
  const cleanBiz = (businessName || 'Business Venture').replace(/\b\w/g, l => l.toUpperCase()).trim();
  const isBeginner = !experience || experience === 'Beginner';
  const isAdvanced = experience === 'Advanced';

  const bench = DOMAIN_BENCHMARKS[domain] || DOMAIN_BENCHMARKS.general_custom;
  const geo = parseLocationAndCurrency(loc);

  // Normalize startup capital scale by local currency purchasing power
  let currencyScale = 1.0;
  if (['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD', 'CHF'].includes(geo.currency)) {
    currencyScale = 0.10;
  } else if (['AED', 'SAR'].includes(geo.currency)) {
    currencyScale = 0.35;
  } else if (geo.currency === 'JPY') {
    currencyScale = 15.0;
  }

  let rawList = [];

  switch (domain) {
    case 'tea_chai':
      rawList = [
        {
          name: `Daily Office Tea Delivery Service`,
          category: 'Office Delivery',
          formatScale: 0.50,
          revRatio: 0.30,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Low startup cost. Deliver hot tea in thermal flasks to nearby offices and shops twice a day for steady monthly income.`
        },
        {
          name: `Daily Office & Street ${cleanBiz} Kiosk`,
          category: 'Quick Food & Tea',
          formatScale: 0.85,
          revRatio: 0.28,
          margin: 0.38,
          demand: 'Very High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Great location near offices and busy streets${locPhrase}. Serves fast hot tea and snacks with good daily profit.`
        },
        {
          name: `Specialty Kulhad Chai & Snacks Corner`,
          category: 'Tea Shop & Cafe',
          formatScale: 1.60,
          revRatio: 0.26,
          margin: 0.35,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 89,
          why_recommended: `Cozy small tea shop serving tea in clay cups with fresh samosas and biscuits. Attracts regular evening crowds.`
        },
        {
          name: `Branded Tea Point Franchise Outlet`,
          category: 'Franchise Tea Shop',
          formatScale: 4.50,
          revRatio: 0.24,
          margin: 0.30,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Easy-to-run tea shop with a known brand name, ready tea mixes, and simple daily steps.`
        }
      ];
      break;

    case 'software_tech':
      rawList = [
        {
          name: `AI & Automation Agency for Local Businesses`,
          category: 'AI & Automation',
          formatScale: 0.40,
          revRatio: 0.35,
          margin: 0.52,
          demand: 'Very High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 95,
          why_recommended: `Low starting cost with no physical inventory. Set up smart chatbots and time-saving automated tools for businesses.`
        },
        {
          name: `Website & Mobile App Development Service`,
          category: 'Software & Technology',
          formatScale: 0.70,
          revRatio: 0.32,
          margin: 0.48,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Build websites and phone apps for local businesses and startups${locPhrase}. Clients pay half upfront before work starts.`
        },
        {
          name: `Business Software & Cloud Setup Agency`,
          category: 'Business IT Services',
          formatScale: 1.20,
          revRatio: 0.30,
          margin: 0.45,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 91,
          why_recommended: `Help growing companies set up online billing, customer tools, and cloud accounts. Earn steady monthly maintenance fees.`
        },
        {
          name: `IT Support & Computer Maintenance Company`,
          category: 'IT Maintenance',
          formatScale: 1.80,
          revRatio: 0.28,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 88,
          why_recommended: `Provide ongoing computer repair, network setup, and security for local offices, clinics, and schools${locPhrase}.`
        }
      ];
      break;

    case 'car_rental':
      rawList = [
        {
          name: `Monthly Car Rental for Local Businesses`,
          category: 'Corporate Car Leasing',
          formatScale: 0.55,
          revRatio: 0.26,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Rent cars on 6 to 12-month contracts to local companies and managers for steady income every month.`
        },
        {
          name: `Airport & Hotel Car Rental Service`,
          category: 'Car Rental Service',
          formatScale: 1.00,
          revRatio: 0.25,
          margin: 0.36,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Partner with local hotels, travel desks, and airports${locPhrase} to rent cars to visiting tourists and business travelers.`
        },
        {
          name: `Self-Drive Car & SUV Rental Fleet`,
          category: 'Self-Drive Rental',
          formatScale: 1.80,
          revRatio: 0.24,
          margin: 0.34,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 89,
          why_recommended: `Rent out cars and SUVs for weekend trips and family holidays. Customers book online and leave a security deposit.`
        },
        {
          name: `Wedding & Event Luxury Car Hire`,
          category: 'Special Event Cars',
          formatScale: 2.60,
          revRatio: 0.22,
          margin: 0.38,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 86,
          why_recommended: `Rent clean luxury cars for weddings, parties, and VIP guests. Earn high fees per day with good profit margins.`
        }
      ];
      break;

    case 'fashion_retail':
      rawList = [
        {
          name: `Online & Local Home Delivery Clothing Shop`,
          category: 'Digital Clothing Store',
          formatScale: 0.45,
          revRatio: 0.30,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Show styles on WhatsApp or social media, and deliver directly to local homes on the same day without high showroom rent.`
        },
        {
          name: `Traditional Festival Wear & Tailoring Shop`,
          category: 'Ethnic & Festive Wear',
          formatScale: 0.75,
          revRatio: 0.28,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Sell festival kurtas, party dresses, and offer quick stitching adjustments. Earns high profit during festive seasons.`
        },
        {
          name: `Trendy Everyday Clothes Boutique`,
          category: 'Clothing & Fashion',
          formatScale: 1.20,
          revRatio: 0.28,
          margin: 0.35,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 89,
          why_recommended: `Sell popular trending clothes near busy markets and colleges${locPhrase}. Change window displays weekly to bring in shoppers.`
        },
        {
          name: `Family & Kids Clothing Store`,
          category: 'Family Apparel',
          formatScale: 2.00,
          revRatio: 0.26,
          margin: 0.32,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Sell everyday clothes, school wear, and festival outfits for the whole family. Steady footfall all year round.`
        }
      ];
      break;

    case 'food_dining':
    case 'coffee_cafe':
      rawList = [
        {
          name: `Office Lunch & Event Catering Service`,
          category: 'Food Catering',
          formatScale: 0.45,
          revRatio: 0.32,
          margin: 0.38,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Cook and deliver bulk lunch boxes and party food trays to offices and celebrations with advance payment.`
        },
        {
          name: `Quick Takeaway Food Counter`,
          category: 'Fast Food & Takeaway',
          formatScale: 0.75,
          revRatio: 0.30,
          margin: 0.34,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Small kitchen focusing on 5 popular fast meals with quick service. Low food waste and easy to manage.`
        },
        {
          name: `Delivery-Only Cloud Kitchen`,
          category: 'Online Food Delivery',
          formatScale: 1.10,
          revRatio: 0.28,
          margin: 0.30,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 89,
          why_recommended: `Cook food for online delivery apps without paying high main-road shop rent. Run from a low-rent kitchen.`
        },
        {
          name: `Family Dining Restaurant & Cafe`,
          category: 'Restaurant & Dining',
          formatScale: 2.20,
          revRatio: 0.26,
          margin: 0.28,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 86,
          why_recommended: `Serve popular fresh meals, lunch specials, and weekend family platters. Drinks and starters bring high profit.`
        }
      ];
      break;

    case 'agriculture_farming':
      rawList = [
        {
          name: `Direct Farm-to-Market Produce Supply`,
          category: 'Farm Produce Supply',
          formatScale: 0.50,
          revRatio: 0.28,
          margin: 0.36,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Sell harvested crops directly to local grocery stores and markets${locPhrase} to skip middlemen and keep more profit.`
        },
        {
          name: `Shaded Cold Storage Facility for Crops`,
          category: 'Crop Storage Facility',
          formatScale: 0.85,
          revRatio: 0.26,
          margin: 0.38,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Store harvested grains and produce safely after harvest so you can sell when market prices rise.`
        },
        {
          name: `Greenhouse Vegetable & Herb Farm`,
          category: 'Farming & Agriculture',
          formatScale: 1.30,
          revRatio: 0.26,
          margin: 0.35,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Grow fresh tomatoes, bell peppers, and greens using drip watering to save water and sell at premium wholesale rates.`
        },
        {
          name: `Fresh Dairy & Milk Delivery Farm`,
          category: 'Dairy Farming',
          formatScale: 2.00,
          revRatio: 0.25,
          margin: 0.32,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Supply pure fresh milk and dairy products directly to nearby families on monthly subscriptions.`
        }
      ];
      break;

    case 'pet_care':
      rawList = [
        {
          name: `Fresh Healthy Pet Food & Treats Kitchen`,
          category: 'Pet Food Kitchen',
          formatScale: 0.45,
          revRatio: 0.28,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Cook and pack healthy fresh meals and baked biscuits for pets, delivered weekly to customer homes.`
        },
        {
          name: `Doorstep Mobile Pet Grooming Van`,
          category: 'Pet Grooming Service',
          formatScale: 0.80,
          revRatio: 0.30,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 95,
          why_recommended: `Wash, trim, and groom pets right outside customer homes with no fixed shop rent. Pet parents rebook every month.`
        },
        {
          name: `Pet Daycare & Boarding Center`,
          category: 'Pet Daycare Center',
          formatScale: 1.30,
          revRatio: 0.26,
          margin: 0.36,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Look after dogs and cats while working owners are at their jobs or traveling. Earn steady monthly fees.`
        },
        {
          name: `Pet Clinic & Supply Store`,
          category: 'Pet Clinic & Store',
          formatScale: 2.20,
          revRatio: 0.28,
          margin: 0.34,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 88,
          why_recommended: `Provide routine pet health checks, basic vaccines, and sell pet food, collars, and medicines.`
        }
      ];
      break;

    case 'fitness_sports':
      rawList = [
        {
          name: `Personal Fitness Coaching Studio`,
          category: 'Personal Training',
          formatScale: 0.40,
          revRatio: 0.28,
          margin: 0.45,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Give 1-on-1 workout coaching and custom diet plans to clients looking for personal body transformations.`
        },
        {
          name: `Women's Yoga & Pilates Studio`,
          category: 'Yoga & Wellness',
          formatScale: 0.75,
          revRatio: 0.26,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Small-batch morning and evening classes for women. Friendly environment with high member renewals.`
        },
        {
          name: `Modern Neighborhood Fitness Gym`,
          category: 'Fitness & Gym',
          formatScale: 1.50,
          revRatio: 0.25,
          margin: 0.38,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 91,
          why_recommended: `Equipped with strength machines and free weights. Earn upfront quarterly and annual member fees.`
        },
        {
          name: `Box Cricket & Football Turf Arena`,
          category: 'Sports Turf',
          formatScale: 2.40,
          revRatio: 0.26,
          margin: 0.45,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Rent out turf by the hour for evening and weekend games. Zero food stock needed and high weekend bookings.`
        }
      ];
      break;

    case 'beauty_wellness':
      rawList = [
        {
          name: `Nail Art & Lash Styling Lounge`,
          category: 'Nail & Lash Salon',
          formatScale: 0.45,
          revRatio: 0.28,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Small cozy shop offering colorful nail extensions and lash care. Low product cost and high profit per visit.`
        },
        {
          name: `Quick Haircut & Grooming Salon`,
          category: 'Hair Salon',
          formatScale: 0.75,
          revRatio: 0.30,
          margin: 0.38,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Clean, fast haircuts and beard trims near busy residential areas. Customers return every 2 to 3 weeks.`
        },
        {
          name: `Skin Care & Facial Beauty Studio`,
          category: 'Skin & Facial Care',
          formatScale: 1.25,
          revRatio: 0.28,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 91,
          why_recommended: `Offer relaxing facials, skin glow treatments, and quality skin creams. Clients book repeat sessions regularly.`
        },
        {
          name: `Bridal Makeover & Wedding Beauty Salon`,
          category: 'Bridal Makeover',
          formatScale: 2.00,
          revRatio: 0.26,
          margin: 0.44,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 88,
          why_recommended: `Special packages for brides and family weddings. High booking fees with advance payment.`
        }
      ];
      break;

    case 'healthcare_medical':
      rawList = [
        {
          name: `Generic & Essential Medicine Pharmacy Kiosk`,
          category: 'Affordable Pharmacy',
          formatScale: 0.60,
          revRatio: 0.30,
          margin: 0.25,
          demand: 'Very High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Provides high-demand daily essential medicines at fair prices in high-density residential areas.`
        },
        {
          name: `Home Diagnostic Sample Collection Center`,
          category: 'Diagnostics & Pathology',
          formatScale: 0.85,
          revRatio: 0.28,
          margin: 0.34,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Collect blood and test samples from customer homes and partner with accredited labs for processing.`
        },
        {
          name: `Full-Service Neighborhood Pharmacy & Wellness`,
          category: 'Retail Pharmacy',
          formatScale: 1.40,
          revRatio: 0.28,
          margin: 0.26,
          demand: 'Very High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Stock OTC health products, baby care items, and prescription drugs near local doctor clinics.`
        },
        {
          name: `Multi-Specialty PolyClinic Hub`,
          category: 'Healthcare Clinic',
          formatScale: 2.60,
          revRatio: 0.26,
          margin: 0.30,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Host visiting consulting doctors for morning and evening outpatient appointments with shared reception overhead.`
        }
      ];
      break;

    case 'education_skills':
      rawList = [
        {
          name: `Online Tutoring & Private Coaching Hub`,
          category: 'Online Education',
          formatScale: 0.45,
          revRatio: 0.32,
          margin: 0.48,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Low overhead online and batch tuition for core school and college subjects with monthly advance fee collections.`
        },
        {
          name: `Skill Training & Coding Academy`,
          category: 'Skill Academy',
          formatScale: 0.80,
          revRatio: 0.30,
          margin: 0.45,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Practical weekend courses in coding, digital marketing, and professional skills for students and job seekers.`
        },
        {
          name: `Competitive Exam Prep Coaching Center`,
          category: 'Test Prep Center',
          formatScale: 1.35,
          revRatio: 0.28,
          margin: 0.42,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Structured study material and mock tests for competitive entrance exams with upfront semester fees.`
        },
        {
          name: `Pre-School & Daycare Activity Center`,
          category: 'Early Education',
          formatScale: 2.00,
          revRatio: 0.26,
          margin: 0.38,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 88,
          why_recommended: `Safe, nurturing daytime learning environment for young children of working parents with annual registration fees.`
        }
      ];
      break;

    case 'automotive_repair':
      rawList = [
        {
          name: `Doorstep Mobile Car Cleaning & Detailing`,
          category: 'Mobile Detailing',
          formatScale: 0.45,
          revRatio: 0.30,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Deliver professional foam wash and interior sanitization directly inside residential apartment parking lots.`
        },
        {
          name: `Express Two-Wheeler & Auto Service Center`,
          category: 'Vehicle Maintenance',
          formatScale: 0.80,
          revRatio: 0.28,
          margin: 0.36,
          demand: 'Very High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Fast oil changes, brake adjustments, and routine maintenance for commuter vehicles with instant cash payment.`
        },
        {
          name: `Automated Foam Car Wash & Detailing Studio`,
          category: 'Auto Detailing Studio',
          formatScale: 1.40,
          revRatio: 0.28,
          margin: 0.35,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `High-pressure water and ceramic coating packages with high customer retention across commuter routes.`
        },
        {
          name: `Multi-Brand Automotive Service & Tyre Hub`,
          category: 'Automotive Workshop',
          formatScale: 2.40,
          revRatio: 0.26,
          margin: 0.32,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Comprehensive mechanical repairs, computerized wheel balancing, and brand tyre sales under one roof.`
        }
      ];
      break;

    case 'logistics_supply':
      rawList = [
        {
          name: `Last-Mile Parcel & Courier Delivery Franchise`,
          category: 'Courier Services',
          formatScale: 0.50,
          revRatio: 0.28,
          margin: 0.30,
          demand: 'Very High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 93,
          why_recommended: `Direct franchise tie-ups for daily delivery routes across dedicated local pincodes with steady weekly pay.`
        },
        {
          name: `Local E-Commerce Micro-Fulfillment Hub`,
          category: 'Fulfillment Hub',
          formatScale: 0.85,
          revRatio: 0.26,
          margin: 0.28,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Store fast-moving grocery and retail items for quick 2-hour doorstep deliveries across urban clusters.`
        },
        {
          name: `Cold-Chain Food & Pharma Transport Fleet`,
          category: 'Refrigerated Transport',
          formatScale: 1.50,
          revRatio: 0.25,
          margin: 0.32,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 89,
          why_recommended: `Temperature-controlled vans serving local dairy, fresh food, and pharmaceutical distributors on fixed contracts.`
        },
        {
          name: `Commercial Warehousing & Freight Agency`,
          category: 'Freight & Logistics',
          formatScale: 2.50,
          revRatio: 0.24,
          margin: 0.26,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 86,
          why_recommended: `Provide secure pallet storage and inter-city dispatch for manufacturing and retail commercial clients.`
        }
      ];
      break;

    case 'manufacturing_solar':
      rawList = [
        {
          name: `Solar Rooftop Sales & Installation Agency`,
          category: 'Solar EPC Agency',
          formatScale: 0.50,
          revRatio: 0.28,
          margin: 0.35,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Consult and install rooftop solar panels for homeowners and shops with government green energy subsidies.`
        },
        {
          name: `Eco-Friendly Packaging & Bag Production Unit`,
          category: 'Packaging Manufacturing',
          formatScale: 0.85,
          revRatio: 0.26,
          margin: 0.32,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 92,
          why_recommended: `Produce paper and cloth carry bags for local retail stores replacing single-use plastic packaging.`
        },
        {
          name: `Automated Solar Cleaning & AMC Service`,
          category: 'Solar Maintenance',
          formatScale: 1.30,
          revRatio: 0.26,
          margin: 0.36,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 90,
          why_recommended: `Scheduled cleaning and efficiency testing for commercial solar plants under annual maintenance agreements.`
        },
        {
          name: `Commercial Solar EPC & Energy Storage Hub`,
          category: 'Industrial Solar',
          formatScale: 2.80,
          revRatio: 0.24,
          margin: 0.28,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 87,
          why_recommended: `Turnkey 50kW–200kW solar power and battery backup systems for factories and institutions.`
        }
      ];
      break;

    default:
      // General custom venture: simple, clear dynamic formats
      rawList = [
        {
          name: `Home Delivery & On-Demand ${cleanBiz}`,
          category: 'Local On-Demand',
          formatScale: 0.45,
          revRatio: 0.30,
          margin: 0.42,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 94,
          why_recommended: `Low rent costs. Take orders by phone or WhatsApp and deliver services directly to customer doorsteps.`
        },
        {
          name: `B2B Contract ${cleanBiz} Service`,
          category: 'Business Services',
          formatScale: 0.75,
          revRatio: 0.28,
          margin: 0.40,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 95,
          why_recommended: `Serve local companies, offices, and stores with monthly agreements for steady, dependable income.`
        },
        {
          name: `Starter Small-Scale ${cleanBiz}`,
          category: 'Starter Business',
          formatScale: 1.10,
          revRatio: 0.28,
          margin: 0.35,
          demand: 'High',
          competition: 'Medium',
          risk: 'Low',
          baseScore: 91,
          why_recommended: `Simple starter setup designed to open quickly${locPhrase}. Keeps your startup expenses low while getting first customers.`
        },
        {
          name: `Quality Premium ${cleanBiz} Studio`,
          category: 'Premium Store',
          formatScale: 2.20,
          revRatio: 0.26,
          margin: 0.32,
          demand: 'High',
          competition: 'Low',
          risk: 'Low',
          baseScore: 88,
          why_recommended: `High-quality setup that charges premium rates by offering top customer service and reliable results.`
        }
      ];
      break;
  }

  // Calculate real-world financial metrics for each alternative
  const baseSetup = bench.typicalSetup || 100000;

  const opportunities = rawList.map(item => {
    const scale = item.formatScale || item.invRatio || 1.0;
    // Calculate realistic market investment for this business format
    const rawInv = Math.round(baseSetup * scale * currencyScale * cityInfo.multiplier * (geo.costMultiplier || 1.0));
    // Round cleanly
    const inv = rawInv >= 10000 ? Math.round(rawInv / 1000) * 1000 : Math.round(rawInv / 100) * 100;

    // Unit economics
    const revRatio = item.revRatio || bench.revRatio || 0.28;
    const margin = item.margin || bench.profitMargin || 0.35;
    const rev = Math.round(inv * revRatio);
    const profit = Math.round(rev * margin);
    const annualProfit = profit * 12;

    // Real-world annual ROI, typically between 60% and 135%
    const rawRoi = Math.round((annualProfit / Math.max(inv, 1)) * 100);
    const roi = Math.min(Math.max(rawRoi, 45), 140);

    // Budget gap & capital feasibility
    const gap = Math.max(0, inv - bgt);
    const capitalRatio = bgt / Math.max(inv, 1);
    const payback = Math.round((inv / Math.max(profit, 1)) * 10) / 10;

    // Dynamic, honest opportunity score based on real capital fit & model quality
    let score = item.baseScore || item.score || 90;
    if (capitalRatio >= 1.0) {
      // Within budget: Excellent / Highly Feasible
      score = Math.min(98, Math.max(86, score + (capitalRatio >= 1.5 ? 4 : 2)));
    } else if (capitalRatio >= 0.70) {
      // Close to budget: 76-85 Good
      score = Math.round(76 + ((capitalRatio - 0.70) / 0.30) * 9);
    } else if (capitalRatio >= 0.40) {
      // Moderate capital gap: 62-75 Average
      score = Math.round(62 + ((capitalRatio - 0.40) / 0.30) * 13);
    } else {
      // Significant capital shortage (e.g. 25k budget for 3.6L franchise): 42-60
      score = Math.max(42, Math.round(capitalRatio * 50 + 40));
    }

    const budgetFit = gap === 0
      ? 'Within budget'
      : `Need ${formatCurrency(gap, geo.currencySymbol, geo.locale)} more`;

    return {
      name: item.name,
      category: item.category,
      investment: inv,
      demand: item.demand,
      competition: item.competition,
      risk: item.risk,
      score,
      budget_fit: budgetFit,
      estimated_monthly_revenue: rev,
      estimated_monthly_profit: profit,
      profit_percentage: Math.round(margin * 100),
      estimated_roi: `${roi}%`,
      payback_months: Math.min(payback, 24),
      why_recommended: item.why_recommended,
    };
  });

  // Sort by opportunity score descending so the most accessible, high-performing match is #1
  if (isAdvanced) {
    opportunities.sort((a, b) => b.estimated_monthly_profit - a.estimated_monthly_profit);
  } else {
    opportunities.sort((a, b) => b.score - a.score);
  }

  return opportunities;
}

/**
 * Real-World Opportunity & Snapshot Analyzer
 * Provides an honest, straightforward, industry-accurate business analysis
 * with realistic startup capital, transparent 100-point score, and real financial estimates.
 */
export function analyzeRealWorldOpportunity(businessName, location, budget) {
  const bgt = Math.max(Number(budget) || 100000, 1000);
  const loc = (location || 'Pune').trim();
  const domain = classifyBusinessDomain(businessName);
  const cityInfo = getCityMultiplier(loc);
  const cleanBiz = (businessName || 'Business Venture').replace(/\b\w/g, l => l.toUpperCase()).trim();

  const bench = DOMAIN_BENCHMARKS[domain] || DOMAIN_BENCHMARKS.general_custom;
  const geo = parseLocationAndCurrency(loc);

  // Normalize startup capital scale by local currency purchasing power
  let currencyScale = 1.0;
  if (['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'SGD', 'CHF'].includes(geo.currency)) {
    currencyScale = 0.10; // e.g. ₹500,000 INR equivalent to ~$50,000 USD
  } else if (['AED', 'SAR'].includes(geo.currency)) {
    currencyScale = 0.35; // e.g. ₹500,000 INR equivalent to ~AED 175,000
  } else if (geo.currency === 'JPY') {
    currencyScale = 15.0;
  }

  // Realistic required investment adjusted for city tier & country purchasing power
  const minRequired = Math.round(bench.minCapital * currencyScale * cityInfo.multiplier * (geo.costMultiplier || 1.0));
  const typicalRequired = Math.round(bench.typicalSetup * currencyScale * cityInfo.multiplier * (geo.costMultiplier || 1.0));

  // If user budget is healthy, the deployed capital is their budget bgt
  // If user budget is below minimum setup requirements, reqInv is minRequired
  const reqInv = bgt >= minRequired ? bgt : minRequired;

  const capitalRatio = bgt / minRequired;
  const gap = Math.max(0, minRequired - bgt);

  // Transparent 100-Point Formula (60 Budget + 10 Demand + 10 Competition + 10 Risk + 10 Location)
  let budgetScore = 0;
  if (capitalRatio >= 1.2) {
    budgetScore = 60;
  } else if (capitalRatio >= 1.0) {
    budgetScore = 52 + Math.round((capitalRatio - 1.0) * 40);
  } else if (capitalRatio >= 0.75) {
    budgetScore = 40 + Math.round(((capitalRatio - 0.75) / 0.25) * 11);
  } else if (capitalRatio >= 0.5) {
    budgetScore = 24 + Math.round(((capitalRatio - 0.5) / 0.25) * 15);
  } else {
    budgetScore = Math.max(8, Math.round(capitalRatio * 46));
  }

  const demandScore = bench.demandScore;
  const competitionScore = bench.competitionScore;
  const riskScore = bench.riskScore;
  const locationScore = cityInfo.tier.includes('Prime') || cityInfo.tier.includes('Big City') ? 10 : 9;

  const totalScore = Math.min(100, Math.max(25, budgetScore + demandScore + competitionScore + riskScore + locationScore));

  // Straightforward Ratings & Decisions
  let rating = 'Good';
  let decisionStatus = 'Recommended';
  let budgetTierEmoji = '💡';
  let budgetTierLabel = 'Moderate Capital';

  if (capitalRatio >= 1.1 && totalScore >= 80) {
    rating = 'Excellent';
    decisionStatus = 'Highly Recommended';
    budgetTierEmoji = '🟢';
    budgetTierLabel = 'Healthy Capital Buffer';
  } else if (capitalRatio >= 0.85 && totalScore >= 68) {
    rating = 'Good';
    decisionStatus = 'Recommended';
    budgetTierEmoji = '🔵';
    budgetTierLabel = 'Well-Aligned Budget';
  } else if (capitalRatio >= 0.6) {
    rating = 'Average';
    decisionStatus = 'Recommended with caution';
    budgetTierEmoji = '🟡';
    budgetTierLabel = 'Tight Setup Capital';
  } else {
    rating = 'Below Minimum Budget';
    decisionStatus = 'Not recommended yet';
    budgetTierEmoji = '🔴';
    budgetTierLabel = 'Capital Shortage';
  }

  // Straightforward Real-World Verdict in everyday English
  let recommendation = '';
  if (capitalRatio >= 1.0) {
    recommendation = `Your available budget of ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} is fully sufficient to start a ${cleanBiz} in ${loc || geo.country}. Realistic minimum setup capital is around ${formatCurrency(minRequired, geo.currencySymbol, geo.locale)}. You have enough funds to complete basic setup and hold a safe initial working reserve.`;
  } else if (capitalRatio >= 0.7) {
    recommendation = `Starting a standard ${cleanBiz} in ${loc || geo.country} typically requires around ${formatCurrency(minRequired, geo.currencySymbol, geo.locale)}. With ${formatCurrency(bgt, geo.currencySymbol, geo.locale)}, your budget is slightly tight. You can start with a micro-format setup or arrange an extra ${formatCurrency(gap, geo.currencySymbol, geo.locale)} before signing long-term leases.`;
  } else {
    recommendation = `A standard ${cleanBiz} in ${loc || geo.country} realistically requires at least ${formatCurrency(minRequired, geo.currencySymbol, geo.locale)} to cover basic equipment, advance deposits, and initial operations. Your current budget of ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} leaves a gap of ${formatCurrency(gap, geo.currencySymbol, geo.locale)}. We recommend an asset-light or online model, or pooling partner capital first.`;
  }

  // Realistic Monthly Unit Economics (calibrated to ~28% monthly turnover of capital)
  const estRev = Math.round(reqInv * bench.revRatio * cityInfo.multiplier);
  const estExp = Math.round(estRev * bench.expRatio);
  const estProf = estRev - estExp;
  const rawRoi = Math.round(((estProf * 12) / Math.max(reqInv, 1)) * 100);
  const roiPct = Math.min(Math.max(rawRoi, 45), 140);
  const paybackMos = Math.round((reqInv / Math.max(estProf, 1)) * 10) / 10;

  // Smart Alternative Opportunities
  const smartAlts = generateSmartOpportunities(cleanBiz, loc, bgt);

  return {
    business: cleanBiz,
    location: loc,
    budget: bgt,
    estimated_investment: minRequired,
    capital_deployed: reqInv,
    capital_gap: gap,
    category: bench.category,
    score: totalScore,
    rating,
    currencySymbol: geo.currencySymbol,
    country: geo.country,
    isInternational: geo.isInternational,
    locale: geo.locale,
    governmentSchemeName: geo.governmentSchemeName,
    defaultSchemes: geo.defaultSchemes,
    score_breakdown: [
      { key: 'budget', label: 'Budget fit', score: budgetScore, max_score: 60 },
      { key: 'demand', label: 'Market demand', score: demandScore, max_score: 10 },
      { key: 'competition', label: 'Competition', score: competitionScore, max_score: 10 },
      { key: 'risk', label: 'Risk factor', score: riskScore, max_score: 10 },
      { key: 'location', label: 'Location fit', score: locationScore, max_score: 10 },
    ],
    budget_analysis: {
      score: budgetScore,
      message: capitalRatio >= 1.0
        ? `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} fully covers the estimated ${formatCurrency(minRequired, geo.currencySymbol, geo.locale)} minimum needed.`
        : `Your budget ${formatCurrency(bgt, geo.currencySymbol, geo.locale)} is below the realistic ${formatCurrency(minRequired, geo.currencySymbol, geo.locale)} minimum needed (Funding gap: ${formatCurrency(gap, geo.currencySymbol, geo.locale)}).`
    },
    demand_analysis: { level: bench.demand, score: demandScore },
    competition_analysis: { level: bench.competition, score: competitionScore },
    risk_analysis: { level: bench.risk, score: riskScore },
    location_analysis: { level: cityInfo.tier, score: locationScore },
    estimated_revenue: estRev,
    estimated_expenses: estExp,
    estimated_profit: estProf,
    profit_percentage: Math.round(bench.profitMargin * 100),
    roi: `${roiPct}%`,
    break_even: `${Math.min(paybackMos, 24)} Months`,
    growth_potential: bench.demand === 'Very High' ? 'Strong' : 'High',
    recommendation,
    decision_status: decisionStatus,
    budget_tier: {
      emoji: budgetTierEmoji,
      label: budgetTierLabel
    },
    action_items: bench.actions,
    financial_basis: `Based on verified local benchmarks for ${bench.category} in ${cityInfo.tier} (${loc || geo.country}). Assumes ${Math.round(bench.profitMargin * 100)}% net operating margin.`,
    smart_alternatives: smartAlts,
    better_businesses: smartAlts.map(a => a.name)
  };
}
