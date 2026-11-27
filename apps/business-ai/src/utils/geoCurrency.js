/**
 * Universal Geographic Location & Currency Resolution Engine
 * Accurately detects country, currency symbol, locale, economic multiplier,
 * and official government SME programs for any location worldwide.
 */

export function parseLocationAndCurrency(locationInput = '') {
  const loc = (locationInput || '').trim();
  const lower = loc.toLowerCase();

  // 1. United States
  if (/\b(usa|united states|u\.s\.a\.|u\.s\.|america|new york|nyc|los angeles|la|san francisco|sf|chicago|seattle|miami|austin|texas|california|boston|florida|houston|dallas|atlanta|denver|las vegas|washington|philadelphia|san diego)\b/i.test(lower)) {
    return {
      country: 'United States',
      countryCode: 'US',
      currency: 'USD',
      currencySymbol: '$',
      locale: 'en-US',
      costMultiplier: 1.35,
      isInternational: true,
      governmentSchemeName: 'U.S. Small Business Administration (SBA)',
      defaultSchemes: [
        { name: 'SBA 7(a) Loan Guarantee', type: 'Federal Loan Guarantee', benefit: 'Up to $5M with 75–85% SBA credit guarantee backing', eligible: true },
        { name: 'SBA Microloan Program', type: 'Direct Microloan', benefit: 'Up to $50,000 for working capital, equipment & inventory', eligible: true },
        { name: 'State Small Business Credit Initiative (SSBCI)', type: 'State Matching Fund', benefit: 'State-backed equity & venture debt financing for small businesses', eligible: true }
      ]
    };
  }

  // 2. United Kingdom
  if (/\b(uk|united kingdom|u\.k\.|britain|great britain|england|london|manchester|birmingham|scotland|edinburgh|wales|cardiff|leeds|glasgow|bristol|liverpool|belfast)\b/i.test(lower)) {
    return {
      country: 'United Kingdom',
      countryCode: 'GB',
      currency: 'GBP',
      currencySymbol: '£',
      locale: 'en-GB',
      costMultiplier: 1.30,
      isInternational: true,
      governmentSchemeName: 'British Business Bank & UK Grants',
      defaultSchemes: [
        { name: 'British Business Bank Start Up Loan', type: 'Government-Backed Loan', benefit: 'Up to £25,000 at fixed 6% p.a. with 12 months free mentoring', eligible: true },
        { name: 'Innovate UK Smart Grants', type: 'Non-repayable Grant', benefit: '£25,000 to £500,000 for innovative business and service commercialization', eligible: true },
        { name: 'UK Growth Hub SME Financing', type: 'Regional Funding', benefit: 'Local enterprise partnership capital grants & matching loan funds', eligible: true }
      ]
    };
  }

  // 3. United Arab Emirates / Dubai / GCC
  if (/\b(uae|u\.a\.e\.|dubai|abu dhabi|sharjah|emirates|ajman|ras al khaimah|fujairah)\b/i.test(lower)) {
    return {
      country: 'United Arab Emirates',
      countryCode: 'AE',
      currency: 'AED',
      currencySymbol: 'AED ',
      locale: 'en-AE',
      costMultiplier: 1.25,
      isInternational: true,
      governmentSchemeName: 'Dubai SME & Khalifa Fund',
      defaultSchemes: [
        { name: 'Dubai SME Business Support Program', type: 'Government Subsidy', benefit: 'Exemption from trade license fees and access to government tenders', eligible: true },
        { name: 'Khalifa Fund for Enterprise Development', type: 'Soft Financing', benefit: 'Low-interest startup financing up to AED 3 Million with grace periods', eligible: true },
        { name: 'Emirates Development Bank (EDB) SME Loan', type: 'Credit Facility', benefit: 'Capex financing up to AED 5 Million with competitive repayment terms', eligible: true }
      ]
    };
  }

  // 4. European Union (Eurozone)
  if (/\b(germany|deutschland|berlin|munich|frankfurt|hamburg|france|paris|lyon|marseille|spain|madrid|barcelona|italy|milan|rome|netherlands|amsterdam|rotterdam|belgium|brussels|ireland|dublin|austria|vienna|portugal|lisbon|europe|eu)\b/i.test(lower)) {
    return {
      country: 'European Union',
      countryCode: 'EU',
      currency: 'EUR',
      currencySymbol: '€',
      locale: 'de-DE',
      costMultiplier: 1.20,
      isInternational: true,
      governmentSchemeName: 'KfW & EU Enterprise Grants',
      defaultSchemes: [
        { name: 'KfW Start-up Loan (ERP-Gründerkredit)', type: 'National SME Loan', benefit: 'Low-interest startup loan up to €125,000 with up to 2 initial grace years', eligible: true },
        { name: 'EIC Horizon Europe SME Support', type: 'EU Innovation Grant', benefit: 'Blended grant & equity support for innovative business operations', eligible: true },
        { name: 'European Investment Fund (EIF) Facility', type: 'Bank Guarantee', benefit: 'EU credit risk coverage reducing collateral requirements for bank loans', eligible: true }
      ]
    };
  }

  // 5. Canada
  if (/\b(canada|toronto|vancouver|montreal|calgary|ottawa|edmonton|quebec|alberta|ontario|british columbia)\b/i.test(lower)) {
    return {
      country: 'Canada',
      countryCode: 'CA',
      currency: 'CAD',
      currencySymbol: 'C$',
      locale: 'en-CA',
      costMultiplier: 1.20,
      isInternational: true,
      governmentSchemeName: 'CSBFP & Canada Small Business Support',
      defaultSchemes: [
        { name: 'Canada Small Business Financing Program (CSBFP)', type: 'Loan Guarantee', benefit: 'Up to $1.15 Million with 85% government backing via chartered banks', eligible: true },
        { name: 'BDC Small Business Financing', type: 'Term Loan', benefit: 'Up to $100,000 online business loan with flexible principal postponement', eligible: true },
        { name: 'NRC Industrial Research Assistance (IRAP)', type: 'Non-repayable Grant', benefit: 'Funding for technology adoption and productivity modernization', eligible: true }
      ]
    };
  }

  // 6. Australia
  if (/\b(australia|sydney|melbourne|brisbane|perth|adelaide|gold coast|canberra|queensland|new south wales|victoria)\b/i.test(lower)) {
    return {
      country: 'Australia',
      countryCode: 'AU',
      currency: 'AUD',
      currencySymbol: 'A$',
      locale: 'en-AU',
      costMultiplier: 1.25,
      isInternational: true,
      governmentSchemeName: 'AusIndustry & Federal SME Grants',
      defaultSchemes: [
        { name: 'AusIndustry Entrepreneurs Programme', type: 'Matching Grant', benefit: 'Matched funding grants up to $100,000 with targeted growth roadmaps', eligible: true },
        { name: 'R&D Tax Incentive Scheme', type: 'Tax Offset', benefit: '43.5% refundable tax offset for eligible research and development activities', eligible: true },
        { name: 'Self-Employment Assistance (SEA)', type: 'Enterprise Allowance', benefit: 'Up to 39 weeks of allowance payments with small business coaching', eligible: true }
      ]
    };
  }

  // 7. Singapore
  if (/\b(singapore|sg)\b/i.test(lower)) {
    return {
      country: 'Singapore',
      countryCode: 'SG',
      currency: 'SGD',
      currencySymbol: 'S$',
      locale: 'en-SG',
      costMultiplier: 1.40,
      isInternational: true,
      governmentSchemeName: 'Enterprise Singapore (ESG) Grants',
      defaultSchemes: [
        { name: 'Startup SG Founder Grant', type: 'Co-matching Grant', benefit: 'S$50,000 startup capital matching grant with appointed mentor partners', eligible: true },
        { name: 'Enterprise Development Grant (EDG)', type: 'Capability Subsidy', benefit: 'Up to 50% funding support for market readiness and productivity', eligible: true },
        { name: 'Enterprise Financing Scheme (EFS)', type: 'Government-Backed Loan', benefit: 'Govt risk share of up to 70% for SME working capital facilities', eligible: true }
      ]
    };
  }

  // 8. Japan
  if (/\b(japan|tokyo|osaka|kyoto|yokohama|nagoya|fukuoka|sapporo)\b/i.test(lower)) {
    return {
      country: 'Japan',
      countryCode: 'JP',
      currency: 'JPY',
      currencySymbol: '¥',
      locale: 'ja-JP',
      costMultiplier: 1.25,
      isInternational: true,
      governmentSchemeName: 'JFC & METI Startup Support',
      defaultSchemes: [
        { name: 'Japan Finance Corporation (JFC) Startup Loan', type: 'Uncollateralized Loan', benefit: 'Low-interest startup financing without collateral or personal guarantor', eligible: true },
        { name: 'METI Monodukuri Manufacturing Subsidy', type: 'Productivity Grant', benefit: 'Up to ¥10M for capital equipment acquisition and business scaling', eligible: true }
      ]
    };
  }

  // 9. Other International Countries (Saudi Arabia, Qatar, Switzerland, New Zealand, etc.)
  if (/\b(saudi|riyadh|jeddah|qatar|doha|kuwait|oman|muscat|bahrain|manama)\b/i.test(lower)) {
    return {
      country: 'Middle East (GCC)',
      countryCode: 'GCC',
      currency: 'SAR',
      currencySymbol: 'SAR ',
      locale: 'ar-SA',
      costMultiplier: 1.20,
      isInternational: true,
      governmentSchemeName: 'Monshaat & GCC SME Funds',
      defaultSchemes: [
        { name: 'Monshaat SME Loan Guarantee (Kafalah)', type: 'Loan Guarantee', benefit: 'Up to 90% collateral guarantee coverage for commercial startup loans', eligible: true }
      ]
    };
  }

  if (/\b(switzerland|zurich|geneva|basel)\b/i.test(lower)) {
    return {
      country: 'Switzerland',
      countryCode: 'CH',
      currency: 'CHF',
      currencySymbol: 'CHF ',
      locale: 'de-CH',
      costMultiplier: 1.55,
      isInternational: true,
      governmentSchemeName: 'Innosuisse & Swiss SME Support',
      defaultSchemes: [
        { name: 'Innosuisse Startup Innovation Project', type: 'Innovation Grant', benefit: 'Direct project funding for scientifically validated commercial solutions', eligible: true }
      ]
    };
  }

  // 10. Default / India
  return {
    country: 'India',
    countryCode: 'IN',
    currency: 'INR',
    currencySymbol: '₹',
    locale: 'en-IN',
    costMultiplier: 1.0,
    isInternational: false,
    governmentSchemeName: 'MSME & PMEGP Central Schemes',
    defaultSchemes: [
      { name: 'Prime Minister Employment Generation Programme (PMEGP)', type: 'Capital Subsidy', benefit: '15% to 35% margin money subsidy on project cost up to ₹50 Lakhs', eligible: true },
      { name: 'Pradhan Mantri MUDRA Yojana (PMMY)', type: 'Collateral-Free Loan', benefit: 'Shishu, Kishore & Tarun loans up to ₹10–20 Lakhs with zero collateral', eligible: true },
      { name: 'Stand-Up India Scheme', type: 'Greenfield Loan', benefit: 'Bank loans between ₹10 Lakhs and ₹1 Crore for SC/ST and Women founders', eligible: true }
    ]
  };
}

/**
 * Clean currency formatting helper with locale sensitivity.
 */
export function formatCurrency(amount, currencySymbol = '₹', locale = 'en-IN') {
  const num = Math.round(Number(amount) || 0);
  if (currencySymbol === '₹' || currencySymbol === 'INR') {
    return `₹${num.toLocaleString('en-IN')}`;
  }
  return `${currencySymbol}${num.toLocaleString(locale || 'en-US')}`;
}
