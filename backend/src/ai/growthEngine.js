// Global Business Growth Tips Engine
// Generates exactly 8 clean, practical, unique, and business-specific growth tips worldwide.

import {
  tokenizeTip,
  computeTokenSimilarity,
  isTipSimilar,
  deduplicateTipList,
  getHistoryForBusiness,
  recordHistoryForBusiness
} from "./growthTipStore.js";

export async function generateGrowthPlaybook({
  business = "",
  location = "",
  category = "",
  stage = "",
  notes = "",
  budget = "",
  currency = "",
  financialContext = null,
  marketContext = null
}) {
  const biz = (business || "").trim();
  const rawLoc = (location || "").trim();
  const isGenericLoc = !rawLoc || /^(global|worldwide|your city|target city|anywhere|n\/a|none)$/i.test(rawLoc);
  const loc = isGenericLoc ? "" : rawLoc;
  const cat = (category || "").trim();
  const apiKey = process.env.GEMINI_API_KEY;

  // Retrieve previous strategies for deduplication
  const recentHistory = getHistoryForBusiness(biz, loc);
  const previousTitles = recentHistory.map((h) => h.title).slice(0, 16);

  // 1. Try Gemini Live API if key is present
  if (apiKey && biz) {
    try {
      const locInstruction = loc
        ? `The business is located in "${loc}". Consider local market conditions, customer habits, and realistic environment for this area.`
        : `No specific location was provided. Provide globally practical advice without pretending to know local secrets.`;

      const historyNote = previousTitles.length > 0
        ? `AVOID repeating these recently suggested strategies:\n- ${previousTitles.join("\n- ")}`
        : "";

      const prompt = `You are a practical, world-class business growth advisor.
Generate exactly 8 UNIQUE, practical, and highly relevant growth tips for:
Business Idea: "${biz}"
${locInstruction}

${historyNote}

CRITICAL RULES:
1. Use clear, simple, everyday English that any small business owner understands immediately.
2. DO NOT use corporate jargon, academic theories, or buzzwords (no "hyper-local footfall", "synergy", "omnichannel funnel", "value proposition re-engineering").
3. Tips MUST match the exact business idea "${biz}". Never mix advice from unrelated industries (e.g. NEVER mention kitchens or recipes for a tech, gym, or rental business!).
4. For this business, generate exactly 8 distinct tips covering these key improvement areas:
   - [01] Customer Acquisition (category: "Get More Customers"): finding and attracting new customers.
   - [02] Increase Sales (category: "Increase Sales"): getting higher order values and faster conversions.
   - [03] Customer Retention (category: "Keep Customers"): making customers return again and again.
   - [04] Local Marketing (category: "Local Marketing"): visible, practical marketing tactics that work for this business.
   - [05] Pricing & Profit (category: "Pricing & Profit"): improving margins, smart bundles, and reducing waste.
   - [06] Operations (category: "Daily Operations"): daily operational discipline, speed, and reliability.
   - [07] Local Opportunities (category: "Local Opportunities"): partnerships, B2B tie-ups, or institutional demand.
   - [08] Business Expansion (category: "Expand Business"): realistic expansion, licensing, or new revenue streams.
5. Each tip must have a clear short title (3-6 words) and 1-2 realistic, practical sentences explaining what the owner should actually do.
6. Return pure valid JSON with NO markdown backticks or commentary.

JSON Schema:
{
  "business": "${biz}",
  "location": "${loc}",
  "heading": "Business Growth Tips",
  "summary": "1 short sentence about growing ${biz}${loc ? ` in ${loc}` : ''}.",
  "tips": [
    { "id": "acquisition", "badge": "01", "category": "Get More Customers", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "sales", "badge": "02", "category": "Increase Sales", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "retention", "badge": "03", "category": "Keep Customers", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "marketing", "badge": "04", "category": "Local Marketing", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "profit", "badge": "05", "category": "Pricing & Profit", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "operations", "badge": "06", "category": "Daily Operations", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "local_opportunity", "badge": "07", "category": "Local Opportunities", "title": "Short title", "tip": "1-2 practical sentences." },
    { "id": "growth", "badge": "08", "category": "Expand Business", "title": "Short title", "tip": "1-2 practical sentences." }
  ]
}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 1600
            }
          })
        }
      );

      if (response.ok) {
        const data = await response.json();
        const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (candidateText && candidateText.trim()) {
          const cleanJson = candidateText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();
          const parsed = JSON.parse(cleanJson);
          if (parsed && Array.isArray(parsed.tips)) {
            // Deduplicate incoming tips
            const uniqueTips = deduplicateTipList(parsed.tips);
            if (uniqueTips.length === 8) {
              const finalized = formatResult(
                biz,
                loc,
                cat || "General Business",
                parsed.summary || `Practical steps to grow your ${biz}${loc ? ` in ${loc}` : ""}.`,
                uniqueTips
              );
              recordHistoryForBusiness(biz, loc, finalized.tips);
              return finalized;
            }
          }
        }
      }
    } catch (e) {
      console.warn("Gemini call failed or incomplete, using tailored engine:", e.message);
    }
  }

  // 2. High-Accuracy Semantic & Industry Engine with 8 distinct pillars & rotation
  const result = buildTailoredTips(biz, loc, cat, recentHistory);

  // Phase 6: Enrich tips with priority, basis, and financial-stability guard
  const isUnstable =
    (financialContext?.operating_profit != null && financialContext.operating_profit <= 0) ||
    (financialContext?.funding_gap != null && financialContext.funding_gap > 0);

  result.tips = result.tips.map((t, idx) => {
    let updated = { ...t };
    if (isUnstable && (t.id === "growth" || t.badge === "08")) {
      updated = {
        ...t,
        title: `Stabilize Unit Economics Before Expanding ${biz}`,
        tip: `Focus on achieving positive monthly cash flow and closing any funding gap before adding new outlets or capacity.`
      };
    }
    return {
      ...updated,
      priority: idx < 3 || (isUnstable && t.id === "profit") ? "High" : "Medium",
      basis: marketContext?.competition_intensity === "High" && t.id === "marketing"
        ? `High competition in ${loc || "target market"}`
        : `${cat || "Business"} operational & financial profile`
    };
  });

  recordHistoryForBusiness(biz, loc, result.tips);
  return result;
}

function buildTailoredTips(bizName, loc, cat, recentHistory = []) {
  const biz = bizName || "your business";
  const lower = biz.toLowerCase();
  const lowerLoc = (loc || "").toLowerCase();
  const locPhrase = loc ? ` in ${loc}` : "";
  const inLoc = loc ? ` in ${loc}` : "";

  let rawPool = [];
  let industryCategory = "Business & Commerce";

  // ── 1. TEA SHOP / CHAI STALL / TAPRI / BEVERAGE COUNTER ──
  if (
    lower.includes("tea shop") ||
    lower.includes("tea stall") ||
    lower.includes("chai") ||
    lower.includes("tapri") ||
    lower.includes("tea counter") ||
    lower.includes("tea point") ||
    lower.includes("bubble tea")
  ) {
    industryCategory = "Food & Beverage";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Offer Morning Sample Cups to Nearby Offices",
        tip: `Hand small, fresh sample cups of hot cutting chai to nearby shopkeepers and office workers${inLoc} during morning rush hours to win daily regular drinkers.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Display High-Margin Snacks in Front of Counter",
        tip: `Stock fresh samosas, bun maska, biscuits, and toast right in front of the payment counter so customers naturally add a snack to every cup of tea.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Start a 30-Day Prepaid Office Tea Pass",
        tip: `Offer a simple prepaid punch card or monthly pass (e.g., pay for 25 cups and get 30) for local office workers so they never buy chai from competitors.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Put Up a High-Contrast Signature Menu Board",
        tip: `Display a clean board highlighting signature brews (Adrak, Masala, Cardamom, Lemon Chai) and your neighborhood WhatsApp number for group takeaway orders.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Secure Direct Weekly Dairy Supply Contracts",
        tip: `Partner directly with local milk dairies and wholesale tea leaf distributors on weekly accounts to lock in lower costs and protect profit margins.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Maintain Boiling Water Washing & Glass Cleanliness",
        tip: `Wash glass tumblers in boiling water visibly in front of customers to establish a spotless hygiene reputation that draws premium crowds.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Deliver Thermal Flasks Twice Daily to Nearby Banks & Clinics",
        tip: `Deliver filled 1-liter thermal flasks with paper cups directly to local offices, banks, and clinics at 11 AM and 4 PM for guaranteed daily bulk turnover.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Cater Tea Stations for Local Events & Coaching Hubs",
        tip: `Provide tea-station setups for local morning coaching centers, seminars, and community events to generate lucrative lump-sum weekend earnings.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Introduce an Evening Digestive & Green Tea Menu",
        tip: `Introduce lemon, ginger, and green tea options between 4 PM and 7 PM for health-conscious office workers seeking light evening refreshments.`
      }
    ];
  }

  // ── 2. COFFEE SHOP / CAFE / ROASTERY ──
  else if (
    lower.includes("coffee") ||
    lower.includes("cafe") ||
    lower.includes("espresso") ||
    lower.includes("roastery") ||
    lower.includes("bistro")
  ) {
    industryCategory = "Hospitality & Cafe";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Morning Commuter Grab-and-Go Combos",
        tip: `Offer a fast 2-minute morning combo (specialty coffee + croissant or muffin) near transit and office corridors${inLoc} to capture busy morning commuters.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Upsell Cold Brew & Custom Flavor Syrups",
        tip: `Train baristas to suggest house cold brew upgrades, oat milk, and natural vanilla or caramel syrups, which carry over 75% gross profit margins.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Digital Loyalty Pass (Buy 5 Cups, Get 6th Free)",
        tip: `Use a simple mobile stamp pass or number lookup to reward regular coffee drinkers with a free beverage every 6th visit to build a strong daily habit.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Photo-Friendly Seating Corner & Google Maps Photos",
        tip: `Create one beautifully lit signature wall with your cafe name, and invite guests to tag your location on Instagram in exchange for an extra espresso shot.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Retail Packaged Whole Beans & Branded Tumblers",
        tip: `Display 250g retail bags of roasted beans and branded travel cups beside the cash register to generate high-profit retail sales without kitchen labor.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Calibrate Espresso Extraction Every Morning",
        tip: `Taste and calibrate the grinder and espresso machine every morning before opening to ensure identical taste consistency across all shifts.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Afternoon Remote-Work Pass with High-Speed Wi-Fi",
        tip: `Introduce an afternoon pass (unlimited filter coffee + dedicated plug points) to monetize empty tables between 2 PM and 6 PM with remote professionals.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Supply Roasted Beans & Cold Brew to Co-Working Spaces",
        tip: `Partner with local co-working spaces and tech offices to supply weekly fresh roasted coffee beans and chilled kegs for predictable monthly revenue.`
      }
    ];
  }

  // ── 3. SOFTWARE / IT AGENCY / WEB DEV / SAAS / TECH ──
  else if (
    lower.includes("software") ||
    lower.includes("it company") ||
    lower.includes("it solutions") ||
    lower.includes("web dev") ||
    lower.includes("saas") ||
    lower.includes("tech startup") ||
    lower.includes("mobile app") ||
    lower.includes("agency")
  ) {
    industryCategory = "Technology & IT";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Post 90-Second Video Demos of Solved Client Problems",
        tip: `Record short screen walkthroughs showing exactly how your custom software or automation solved a real workflow bottleneck for a recent client on LinkedIn.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Package Fixed-Scope 2-Week Sprints Over Hourly Bidding",
        tip: `Sell clearly defined 2-week implementation sprints with concrete deliverables rather than competing in race-to-the-bottom hourly rate wars.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Offer Monthly Retainers for Maintenance & Security",
        tip: `Bundle ongoing server uptime monitoring, bug fixes, performance tuning, and minor enhancements into an auto-renewing monthly retainer contract.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Provide Free 30-Minute Tech Audits to Local Firms",
        tip: `Offer complimentary technical architecture and security reviews to local mid-sized businesses${inLoc}, discovering issues that convert into paid contracts.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Enforce 50% Upfront Advance on All Project Scopes",
        tip: `Always collect a 50% deposit before kickoff and tie remaining payments to milestone staging approvals to completely eliminate cash flow stress.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Build an Internal Reusable Component Library",
        tip: `Standardize internal boilerplate modules for authentication, payments, and dashboards to cut custom project delivery time by over 35%.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Partner with Non-Technical Branding & Marketing Agencies",
        tip: `Form white-label partnerships with local marketing, PR, and creative agencies that require a reliable engineering team to build complex client web apps.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Productize Custom Solutions into Modular Micro-SaaS",
        tip: `Identify repetitive client requests (e.g. portal, booking, or report generator) and package them into an industry-specific subscription software product.`
      }
    ];
  }

  // ── 4. CLOTHING / APPAREL / FASHION BOUTIQUE ──
  else if (
    lower.includes("clothing") ||
    lower.includes("apparel") ||
    lower.includes("fashion") ||
    lower.includes("garment") ||
    lower.includes("boutique") ||
    lower.includes("dress") ||
    lower.includes("wear") ||
    lower.includes("tailor")
  ) {
    industryCategory = "Retail & Fashion";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Dress Mannequins in Trending Statement Outfits",
        tip: `Style your window mannequins with complete matching outfits, and post short 15-second try-on reels weekly on Instagram and WhatsApp status.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Place Coordinated Accessories Outside Trial Rooms",
        tip: `Display matching scarves, belts, jewelry, and bags right beside the fitting rooms so shoppers naturally try on accessories with their chosen clothing.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Give a 30-Day Return Discount Voucher on Billing",
        tip: `Hand every shopper a voucher for 10% off their next purchase valid for 30 days to accelerate their return shopping cycle.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Host VIP Preview Evenings for Top Regular Buyers",
        tip: `Invite your top 50 repeat customers to an exclusive private preview of new collections before general public release with light refreshments.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Stock High-Margin Accessories Near Checkout Counter",
        tip: `Keep high-margin impulse items (hair accessories, socks, innerwear, wallets) directly at the payment counter to raise average bill values effortlessly.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Steam Press & Organize Strictly by Size Daily",
        tip: `Keep all display garments crisply steam-pressed and organized strictly by size so shoppers can easily find and try their fit without frustration.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Organize Weekend Festive Pop-Ups in Residential Societies",
        tip: `Partner with local gated societies and women's clubs${inLoc} to set up curated weekend clothing pop-up stalls during festival and wedding seasons.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Launch a WhatsApp Catalog with Same-Day Local Delivery",
        tip: `Create a clean digital WhatsApp catalog of your bestsellers and offer neighborhood customers try-and-buy doorstep delivery with instant UPI payments.`
      }
    ];
  }

  // ── 5. RESTAURANT / DINING / BAKERY / CLOUD KITCHEN ──
  else if (
    lower.includes("restaurant") ||
    lower.includes("dining") ||
    lower.includes("bakery") ||
    lower.includes("kitchen") ||
    lower.includes("pizzeria") ||
    lower.includes("burger") ||
    lower.includes("biryani") ||
    lower.includes("catering") ||
    lower.includes("sweet shop")
  ) {
    industryCategory = "Food & Hospitality";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Feature Signature Dishes with Photos on Google Maps",
        tip: `Upload clean, appetizing photos of your top 3 signature dishes to Google Maps, and offer a quick weekday lunch menu for local office workers.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Train Servers to Recommend Drink & Dessert Pairings",
        tip: `Train staff to suggest a specific house beverage or specialty dessert before the main meal ends, boosting average table spend by 20%.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Collect Customer Phone Numbers for Automated Birthday Treats",
        tip: `Capture customer phone numbers at billing and send an automated birthday greeting with a complimentary dessert to turn casual diners into lifetime regulars.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Offer a Table Discount for Location Tags on Social Media",
        tip: `Give guests a 5% instant discount or free appetizer if they post a photo of their meal and tag your restaurant location on Instagram.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Standardize Recipe Portions with Scales to Cut Food Cost",
        tip: `Weigh all meat, cheese, and sauce portions with digital kitchen scales to eliminate food waste and keep food cost strictly below 32% of sales.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Pre-Portion Ingredients for Rush Hour Table Speed",
        tip: `Chop, marinate, and pre-portion high-volume ingredients before lunch and dinner rushes so orders reach tables in under 12 minutes.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Distribute Corporate Lunch Platters to Nearby Offices",
        tip: `Drop off sample menus and business lunch packs to corporate offices, banks, and IT parks within 3 km for daily executive orders.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Launch a Focused Delivery-Only Brand from Your Kitchen",
        tip: `Use existing kitchen equipment and idle afternoon burner capacity to launch a virtual delivery-only specialty brand on major delivery apps.`
      }
    ];
  }

  // ── 6. SALON / SPA / BARBERSHOP / BEAUTY / GROOMING ──
  else if (
    lower.includes("salon") ||
    lower.includes("spa") ||
    lower.includes("beauty") ||
    lower.includes("barber") ||
    lower.includes("haircut") ||
    lower.includes("grooming") ||
    lower.includes("parlour")
  ) {
    industryCategory = "Beauty & Wellness";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Offer an Introductory First-Visit Grooming Package",
        tip: `Promote an attractive introductory combo (e.g. haircut + head wash + quick facial) at a friendly price to turn local walk-ins into repeat clients.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Suggest Head Massages & Beard Conditioning in Chair",
        tip: `Train stylists to recommend targeted scalp massages, hair spas, or deep beard grooming while clients are already relaxed in the service chair.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Pre-Book Next Appointment Before Leaving the Counter",
        tip: `Offer a 10% discount on the next visit if the customer books their 4-week appointment before walking out the door, locking in regular revenue.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Keep a Quick Google Review QR Code at Every Mirror",
        tip: `Place an elegant QR code stand right at the styling stations and invite satisfied clients to drop a 5-star Google review before leaving.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Retail Professional Hair & Skincare Products",
        tip: `Stock professional serums, styling waxes, and shampoos used during appointments, earning 40%+ retail margins with zero added labor.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Open Sanitized Tools Directly in Front of Clients",
        tip: `Open freshly sterilized scissors and clean towels directly in front of each customer to build immediate trust in your hygiene standards.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Partner with Banquet Halls & Boutiques for Bridal Bookings",
        tip: `Form referral partnerships with local wedding banquet halls, photographers, and apparel boutiques for lucrative group event packages.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Introduce a Prepaid Annual Grooming Membership",
        tip: `Sell upfront yearly membership packages (e.g., 12 haircuts + 4 seasonal facials) to generate immediate lump-sum cash flow and customer retention.`
      }
    ];
  }

  // ── 7. FITNESS / GYM / SPORTS / YOGA ──
  else if (
    lower.includes("gym") ||
    lower.includes("fitness") ||
    lower.includes("yoga") ||
    lower.includes("crossfit") ||
    lower.includes("workout") ||
    lower.includes("pilates")
  ) {
    industryCategory = "Fitness & Health";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Offer a Free 3-Day Workout Pass with Fitness Check",
        tip: `Give prospective members a complimentary 3-day guest pass including a body composition analysis to let them experience the gym pressure-free.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Bundle 3 Personal Training Sessions with Signups",
        tip: `Offer discounted 3-session personal coaching bundles to every new member to build confidence on the gym floor and increase immediate signup revenue.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Assign a Trainer Check-In During Member's First 30 Days",
        tip: `Have a trainer check in weekly with new members during their first month so they feel supported and don't stop coming due to intimidation.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Showcase Real Member Before/After Transformations",
        tip: `Celebrate real member fitness progress on wall boards and Instagram with permission, inspiring local neighbors to start their own journey.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Add a Clean Protein Shake & Healthy Snack Bar",
        tip: `Install a small smoothie and supplement counter near the entrance selling post-workout shakes and protein bars for easy 50%+ profit margins.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Sanitize Equipment & Re-Rack Dumbbells Every 2 Hours",
        tip: `Ensure trainers wipe down cardio handles and re-rack weights every 2 hours so members enjoy a clean, clutter-free training environment.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Offer Corporate Health Discounts to Local IT & Bank Staff",
        tip: `Contact HR managers of nearby corporate offices with discounted annual employee gym passes to enroll batches of 15+ members at once.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Run Weekend Outdoor Bootcamps in Community Parks",
        tip: `Host paid weekend morning conditioning camps in local parks for non-members, creating an accessible low-cost gateway into full gym memberships.`
      }
    ];
  }

  // ── 8. CAR RENTAL / FLEET / TRANSPORT / LOGISTICS ──
  else if (
    lower.includes("car rental") ||
    lower.includes("vehicle rental") ||
    lower.includes("bike rental") ||
    lower.includes("car hire") ||
    lower.includes("fleet") ||
    lower.includes("taxi rental")
  ) {
    industryCategory = "Transportation & Rental";
    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Partner with Hotel Front Desks & Airport Concierges",
        tip: `Place your vehicle rental rate cards with hotel receptionists and travel desks${inLoc} offering a clean referral fee for booked guests.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Offer All-Inclusive Packages with Zero Hidden Fees",
        tip: `Bundle basic insurance, unlimited mileage, and clean child seats into upfront package rates so customers book with confidence without fee anxiety.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Refund Security Deposits Promptly & Hand Over Clean Cars",
        tip: `Inspect and refund security deposits within 24 hours of vehicle return, building the trusted reputation that earns repeat bookings and 5-star reviews.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Keep Real Fleet Photos & 24/7 Rates on Google Maps",
        tip: `Maintain an updated Google Profile with clear photos of your actual vehicle interiors, clean exteriors, and transparent 24-hour rate cards.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Secure Long-Term Monthly Leases for Local Businesses",
        tip: `Lease vehicles on monthly contracts to corporate clients for executive commutes, ensuring steady guaranteed cash flow throughout off-peak seasons.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Install GPS Fleet Tracking & Stick to Service Schedules",
        tip: `Equip every vehicle with live GPS tracking and enforce oil and tire inspections after every 5,000 km to prevent expensive roadside breakdowns.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Introduce Flat-Rate Airport & Intercity Business Transfers",
        tip: `Provide reliable fixed-rate airport pickup and intercity business routes for local corporate executives seeking dependable transport.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Provide Luxury Vehicles for Local Wedding & VIP Events",
        tip: `Partner with local wedding planners and event coordinators to supply decorated luxury sedans and family vans on premium weekend day-rates.`
      }
    ];
  }

  // ── 9. DYNAMIC UNIVERSAL ENGINE (Handles ANY business worldwide) ──
  else {
    industryCategory = cat || "Local & International Business";
    const cleanBiz = biz.replace(/\b(company|business|services?|store|shop|startup)\b/gi, "").trim() || biz;

    rawPool = [
      {
        id: "acquisition",
        category: "Get More Customers",
        title: "Show Real Results & Photos of Completed Work",
        tip: `Share clear photos or examples of completed ${cleanBiz} work on Google Maps and social media${inLoc}, showing tangible proof of quality.`
      },
      {
        id: "sales",
        category: "Increase Sales",
        title: "Bundle Core Services with Helpful Add-Ons",
        tip: `Offer complete packages combining primary ${cleanBiz} work with essential setup, priority turnaround, or maintenance to raise average order values.`
      },
      {
        id: "retention",
        category: "Keep Customers",
        title: "Follow Up 48 Hours After Delivery to Ensure Satisfaction",
        tip: `Contact clients 2 days after completing ${cleanBiz} services to verify complete satisfaction, proving you care and cementing repeat loyalty.`
      },
      {
        id: "marketing",
        category: "Local Marketing",
        title: "Ask Satisfied Customers for Immediate 5-Star Reviews",
        tip: `Send a direct Google review link to happy clients immediately upon job completion when their satisfaction is at its peak.`
      },
      {
        id: "profit",
        category: "Pricing & Profit",
        title: "Price by Value Delivered & Collect Upfront Advances",
        tip: `Price your ${cleanBiz} services based on the quality and time you save the customer rather than competing in destructive discount wars.`
      },
      {
        id: "operations",
        category: "Daily Operations",
        title: "Standardize Daily Intake, Delivery & Quality Checklists",
        tip: `Write down simple step-by-step checklists for daily client onboarding, job execution, and quality checks so service remains consistently excellent.`
      },
      {
        id: "local_opportunity",
        category: "Local Opportunities",
        title: "Form Mutual Referral Partnerships with Nearby Businesses",
        tip: `Partner with non-competing businesses that serve the same target customer${inLoc} to exchange trusted client referrals.`
      },
      {
        id: "growth",
        category: "Expand Business",
        title: "Introduce Recurring Monthly Maintenance Retainers",
        tip: `Package ongoing checks, periodic maintenance, or recurring replenishment into an automatic monthly service plan for predictable revenue.`
      }
    ];
  }

  // Deduplicate against history and in-batch duplicates
  const finalTips = selectUniqueEightTips(rawPool, recentHistory, biz, loc);

  return formatResult(
    biz,
    loc,
    industryCategory,
    `8 practical, tailored growth steps to increase customers and revenue for your ${biz}${locPhrase}.`,
    finalTips
  );
}

function selectUniqueEightTips(pool, recentHistory, biz, loc) {
  const selected = [];
  const historySet = new Set(recentHistory.map((h) => (h.title || "").toLowerCase().trim()));

  // Pass 1: Select items from pool that are not in recent history and not duplicated
  for (const item of pool) {
    if (selected.length === 8) break;
    const isHistorical = historySet.has((item.title || "").toLowerCase().trim());
    const isDup = selected.some((s) => isTipSimilar(s, item));
    if (!isHistorical && !isDup) {
      selected.push(item);
    }
  }

  // Pass 2: If we need more to reach 8, accept unselected pool items that aren't duplicates within batch
  if (selected.length < 8) {
    for (const item of pool) {
      if (selected.length === 8) break;
      const isDup = selected.some((s) => isTipSimilar(s, item));
      if (!isDup) {
        selected.push(item);
      }
    }
  }

  // Pass 3: If still under 8, generate complementary tailored tips to guarantee exactly 8
  const categoriesNeeded = [
    { id: "acquisition", cat: "Get More Customers", title: `Targeted Local Outreach for ${biz}`, tip: `Identify where your target customers spend time${loc ? ` in ${loc}` : ""} and offer an introductory deal to earn their first visit.` },
    { id: "sales", cat: "Increase Sales", title: `Package Premium Bundles for ${biz}`, tip: `Group popular services into an all-in-one bundle to help customers choose higher-value options easily.` },
    { id: "retention", cat: "Keep Customers", title: `VIP Repeat Loyalty Rewards for ${biz}`, tip: `Reward your top customers with a small unexpected bonus or discount on their regular orders to lock in long-term loyalty.` },
    { id: "marketing", cat: "Local Marketing", title: `Optimized Google Business & Local Visibility`, tip: `Keep your contact number, operating hours, and customer photos up to date on Google to capture nearby searchers.` },
    { id: "profit", cat: "Pricing & Profit", title: `Review Supplier Expenses & Cut Waste`, tip: `Review monthly material and overhead costs, negotiating better terms with primary vendors to improve take-home margin.` },
    { id: "operations", cat: "Daily Operations", title: `Consistent Service Quality & Speed`, tip: `Train your staff on a simple 5-step service standard so every customer receives the exact same reliable experience.` },
    { id: "local_opportunity", cat: "Local Opportunities", title: `Community Tie-Ups in ${loc || "Your Area"}`, tip: `Partner with neighboring shops or local associations${loc ? ` in ${loc}` : ""} to co-promote each other's services.` },
    { id: "growth", cat: "Expand Business", title: `Develop Corporate & Group Accounts`, tip: `Reach out to local corporate offices, schools, or community clubs with specialized bulk rates for steady monthly volume.` }
  ];

  for (const fallback of categoriesNeeded) {
    if (selected.length === 8) break;
    const isDup = selected.some((s) => isTipSimilar(s, fallback));
    if (!isDup) {
      selected.push({
        id: fallback.id,
        category: fallback.cat,
        title: fallback.title,
        tip: fallback.tip
      });
    }
  }

  // Ensure badges 01 through 08 are assigned cleanly
  return selected.slice(0, 8).map((t, idx) => ({
    ...t,
    badge: `0${idx + 1}`
  }));
}

function formatResult(biz, loc, category, summary, tips) {
  return {
    business: biz,
    location: loc || "",
    category: category,
    heading: "Business Growth Tips",
    summary: summary,
    tips: tips
  };
}
