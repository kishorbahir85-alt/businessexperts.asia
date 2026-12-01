/**
 * Business-Specific Financial Model Registry (Layer 9)
 * Provides archetype-specific revenue drivers, fixed/variable cost structures,
 * capacity constraints, capex breakdowns, and ramp-up curves.
 *
 * All baseline figures are in INR and scaled via currencyScale + location costMultiplier
 * in financeCalculator.js. All outputs are clearly labeled as Calculated/Estimated.
 */

export function getCurrencyScale(currency = "INR") {
  if (["USD", "EUR", "GBP", "CAD", "AUD", "SGD", "CHF"].includes(currency)) return 0.10;
  if (["AED", "SAR"].includes(currency)) return 0.35;
  if (currency === "JPY") return 15.0;
  return 1.0;
}

function round(n) {
  return Math.round(Number(n) || 0);
}

/**
 * Selects the appropriate financial model template based on classification.archetype
 * and specific business keywords (e.g., tea stall vs restaurant, ev charging vs car rental).
 */
export function selectFinancialModel(classification = {}, businessName = "") {
  const archetype = classification?.archetype || "custom";
  const lower = (businessName || "").toLowerCase();

  if (archetype === "food_beverage") {
    const isMicroKiosk = /\b(tea|chai|tapri|pani puri|chaat|popcorn|juice|egg|momo|snack)\b/.test(lower);
    const isBakery = /\b(bakery|cake|patisserie|sweet)\b/.test(lower);
    if (isMicroKiosk) {
      return {
        model_id: "food_beverage_micro",
        model_name: "Food & Beverage — Micro Kiosk / Counter",
        operating_days: 28,
        max_daily_capacity: 260,
        base_daily_units: 140,
        unit_price_inr: 45,
        variable_cost_pct: 0.44, // ingredients, cups, gas, wastage
        fixed_costs_inr: {
          rent: 12000,
          base_salaries: 16000,
          utilities: 3500,
          licenses_misc: 1500
        },
        capex_weights: [
          { key: "equipment", label: "Brewing & Counter Equipment", pct: 0.35 },
          { key: "setup", label: "Kiosk Fabrication & Signage", pct: 0.25 },
          { key: "deposit", label: "Space Deposit & Licenses", pct: 0.20 },
          { key: "working_capital", label: "Initial Raw Materials & Working Capital", pct: 0.20 }
        ],
        base_capex_inr: 65000,
        ramp_curve: [0.75, 0.88, 0.96, 1.0, 1.05, 1.10],
        assumptions: [
          "Assumes 28 operating days/month with ~140 daily orders at ₹45 average order value (scaled locally).",
          "Ingredient + packaging + wastage modeled as 44% variable cost; rent and helper wages modeled as fixed."
        ]
      };
    }
    return {
      model_id: isBakery ? "food_beverage_bakery" : "food_beverage_dining",
      model_name: isBakery ? "Food & Beverage — Bakery & Patisserie" : "Food & Beverage — Cafe / Restaurant",
      operating_days: 28,
      max_daily_capacity: 180,
      base_daily_units: 85,
      unit_price_inr: isBakery ? 260 : 320,
      variable_cost_pct: 0.42, // ingredients, packaging, delivery commissions, wastage
      fixed_costs_inr: {
        rent: 45000,
        base_salaries: 68000,
        utilities: 14000,
        licenses_software: 5000
      },
      capex_weights: [
        { key: "equipment", label: "Commercial Kitchen & Baking Equipment", pct: 0.38 },
        { key: "interior", label: "Interior Fitout, Seating & Signage", pct: 0.30 },
        { key: "inventory", label: "Opening Ingredients & Packaging", pct: 0.14 },
        { key: "working_capital", label: "Licenses & 2-Month Working Capital", pct: 0.18 }
      ],
      base_capex_inr: 450000,
      ramp_curve: [0.65, 0.78, 0.90, 1.0, 1.06, 1.12],
      assumptions: [
        `Assumes 28 operating days/month, ~85 daily orders at ₹${isBakery ? 260 : 320} average ticket (scaled locally).`,
        "Food cost, packaging, wastage, and aggregator fees (42%) scale with revenue; rent and core kitchen staff are fixed."
      ]
    };
  }

  if (archetype === "retail" || archetype === "ecommerce") {
    const isEcommerce = archetype === "ecommerce";
    return {
      model_id: isEcommerce ? "ecommerce_d2c" : "retail_store",
      model_name: isEcommerce ? "E-Commerce & D2C Storefront" : "Retail Storefront",
      operating_days: 28,
      max_daily_capacity: 150,
      base_daily_units: isEcommerce ? 35 : 48,
      unit_price_inr: 650,
      variable_cost_pct: isEcommerce ? 0.58 : 0.62, // COGS + packaging + shipping/returns or payment fees
      fixed_costs_inr: isEcommerce
        ? { rent: 8000, base_salaries: 32000, software_platform: 8000, base_marketing: 25000 }
        : { rent: 38000, base_salaries: 42000, utilities: 8000, pos_licenses: 4000 },
      capex_weights: isEcommerce
        ? [
            { key: "inventory", label: "Initial Inventory Stock", pct: 0.45 },
            { key: "tech", label: "Storefront, Photography & Tech Setup", pct: 0.20 },
            { key: "marketing", label: "Launch Performance Marketing", pct: 0.20 },
            { key: "working_capital", label: "Fulfillment & Working Capital", pct: 0.15 }
          ]
        : [
            { key: "inventory", label: "Opening Merchandise & Inventory", pct: 0.44 },
            { key: "fixtures", label: "Shelving, Fixtures & POS System", pct: 0.24 },
            { key: "deposit", label: "Store Lease Deposit & Setup", pct: 0.18 },
            { key: "working_capital", label: "Working Capital Reserve", pct: 0.14 }
          ],
      base_capex_inr: isEcommerce ? 200000 : 350000,
      ramp_curve: [0.68, 0.80, 0.91, 1.0, 1.07, 1.14],
      assumptions: [
        "Revenue modeled as daily transactions × average basket value × 28 operating days (capped by store/fulfillment capacity).",
        "Merchandise COGS, packaging, and payment/shipping fees are variable; rent and base staff are fixed."
      ]
    };
  }

  if (archetype === "subscription") {
    return {
      model_id: "membership_subscription",
      model_name: "Membership & Subscription Facility (Gym / Studio / Club)",
      is_membership_model: true,
      max_member_capacity: 320,
      base_active_members: 185,
      monthly_fee_inr: 1800,
      ancillary_rev_per_member_inr: 250,
      monthly_churn_rate: 0.06,
      variable_cost_pct: 0.18, // trainer commissions, towels/amenities, payment fees
      fixed_costs_inr: {
        rent: 65000,
        base_trainers_staff: 75000,
        utilities: 18000,
        equipment_maintenance_insurance: 12000
      },
      capex_weights: [
        { key: "equipment", label: "Fitness / Studio Equipment", pct: 0.45 },
        { key: "interior", label: "Flooring, Mirrors, AC & Interior", pct: 0.25 },
        { key: "deposit", label: "Facility Lease Deposit", pct: 0.15 },
        { key: "working_capital", label: "Launch Marketing & Working Capital", pct: 0.15 }
      ],
      base_capex_inr: 650000,
      ramp_curve: [0.55, 0.70, 0.85, 0.95, 1.0, 1.06],
      assumptions: [
        "Revenue is strictly monthly recurring: active members × monthly fee + ancillary PT/add-ons (never multiplied by 30).",
        "Assumes 320-member facility capacity, ~185 steady-state active members, and 6% monthly churn."
      ]
    };
  }

  if (archetype === "service_business") {
    const isCarWash = /\b(car wash|detailing|garage|auto)\b/.test(lower);
    return {
      model_id: isCarWash ? "service_auto" : "service_salon_clinic",
      model_name: isCarWash ? "Automotive Care / Car Wash" : "Appointment & Local Consumer Service",
      operating_days: 28,
      max_daily_capacity: isCarWash ? 45 : 36,
      base_daily_units: isCarWash ? 22 : 18,
      unit_price_inr: isCarWash ? 550 : 650,
      variable_cost_pct: 0.26, // consumables, chemicals, technician commission
      fixed_costs_inr: {
        rent: 35000,
        base_staff: 55000,
        utilities: 12000,
        licenses_software: 5000
      },
      capex_weights: [
        { key: "equipment", label: isCarWash ? "Wash Bays, Pressure & Detailing Gear" : "Chairs, Tools & Service Equipment", pct: 0.40 },
        { key: "interior", label: "Site Fitout & Drainage / Interiors", pct: 0.26 },
        { key: "consumables", label: "Initial Consumables & Retail Stock", pct: 0.14 },
        { key: "working_capital", label: "Deposit & Working Capital", pct: 0.20 }
      ],
      base_capex_inr: 300000,
      ramp_curve: [0.65, 0.78, 0.90, 1.0, 1.06, 1.12],
      assumptions: [
        `Capacity-constrained by service bays/chairs (${isCarWash ? 45 : 36} max daily slots).`,
        "Consumables and technician commissions (26%) vary with service volume; rent and base salaries are fixed."
      ]
    };
  }

  if (archetype === "manufacturing") {
    return {
      model_id: "manufacturing_unit",
      model_name: "Manufacturing & Production Unit",
      is_production_model: true,
      max_monthly_units: 60000,
      base_monthly_units: 36000,
      unit_price_inr: 18,
      variable_cost_pct: 0.56, // raw materials, packaging, variable power, freight
      fixed_costs_inr: {
        factory_rent: 55000,
        base_operators: 90000,
        maintenance_contracts: 15000,
        compliance_admin: 12000
      },
      capex_weights: [
        { key: "machinery", label: "Production Machinery & Tooling", pct: 0.48 },
        { key: "facility", label: "Industrial Power, Shed & Setup", pct: 0.20 },
        { key: "raw_materials", label: "Initial Raw Material Batch", pct: 0.16 },
        { key: "working_capital", label: "Receivables & Working Capital", pct: 0.16 }
      ],
      base_capex_inr: 850000,
      ramp_curve: [0.55, 0.72, 0.86, 1.0, 1.05, 1.10],
      assumptions: [
        "Revenue modeled from monthly units produced & sold (capped at machine capacity) × unit wholesale price.",
        "Raw materials, packaging, and freight (56%) are variable; factory lease, base operators, and maintenance are fixed."
      ]
    };
  }

  if (archetype === "agriculture") {
    return {
      model_id: "agriculture_agribusiness",
      model_name: "Agriculture & Protected Farming",
      is_production_model: true,
      max_monthly_units: 2500, // kg equivalent/month
      base_monthly_units: 1650,
      unit_price_inr: 140,
      variable_cost_pct: 0.42, // seeds, nutrients, seasonal labor, cold-chain transport
      fixed_costs_inr: {
        land_lease: 25000,
        base_farm_staff: 36000,
        water_power_base: 14000,
        storage_insurance: 8000
      },
      capex_weights: [
        { key: "infrastructure", label: "Polyhouse / Hydroponic / Irrigation Setup", pct: 0.46 },
        { key: "inputs", label: "Initial Seeds, Substrates & Nutrients", pct: 0.18 },
        { key: "storage", label: "Sorting, Cold Storage & Transport Gear", pct: 0.16 },
        { key: "working_capital", label: "Crop-Cycle Working Capital", pct: 0.20 }
      ],
      base_capex_inr: 450000,
      ramp_curve: [0.35, 0.55, 0.80, 1.0, 1.05, 1.08],
      assumptions: [
        "Monthly revenue represents annualized harvest yield ÷ 12 (actual cash inflow occurs in harvest cycles).",
        "Crop-cycle ramp starts lower in Months 1–2 during planting/maturation before reaching steady yield."
      ]
    };
  }

  if (archetype === "saas") {
    return {
      model_id: "saas_recurring",
      model_name: "Software & SaaS Platform",
      is_membership_model: true,
      max_member_capacity: 500,
      base_active_members: 95,
      monthly_fee_inr: 2500,
      ancillary_rev_per_member_inr: 0,
      monthly_churn_rate: 0.04,
      variable_cost_pct: 0.16, // cloud usage, API/LLM tokens, payment gateway fees
      fixed_costs_inr: {
        engineering_product: 110000,
        base_cloud_tools: 15000,
        marketing_sales: 35000,
        legal_admin: 8000
      },
      capex_weights: [
        { key: "product", label: "MVP Engineering & Cloud Architecture", pct: 0.42 },
        { key: "gtm", label: "Customer Acquisition & Launch GTM", pct: 0.28 },
        { key: "tooling", label: "SaaS Licenses, Security & Legal", pct: 0.12 },
        { key: "working_capital", label: "Operating Runway Buffer", pct: 0.18 }
      ],
      base_capex_inr: 300000,
      ramp_curve: [0.45, 0.62, 0.80, 1.0, 1.12, 1.24],
      assumptions: [
        "Revenue modeled as Active Paying Accounts × Monthly ARPU (MRR) with 4% monthly churn.",
        "Cloud/API usage and payment fees (16%) are variable; engineering and base GTM are fixed."
      ]
    };
  }

  if (archetype === "agency" || archetype === "professional_services") {
    return {
      model_id: "agency_services",
      model_name: "Agency & Professional Retainer Services",
      is_membership_model: true,
      max_member_capacity: 20,
      base_active_members: 8,
      monthly_fee_inr: 30000,
      ancillary_rev_per_member_inr: 5000,
      monthly_churn_rate: 0.05,
      variable_cost_pct: 0.24, // specialist contractors, per-client AI/software seats, referral fees
      fixed_costs_inr: {
        core_delivery_team: 85000,
        office_coworking: 18000,
        software_stack: 12000,
        sales_admin: 10000
      },
      capex_weights: [
        { key: "workstations", label: "Workstations & Core Software Stack", pct: 0.30 },
        { key: "gtm", label: "Brand, Portfolio & Outbound Lead Gen", pct: 0.30 },
        { key: "legal", label: "Company Registration & Contracts", pct: 0.15 },
        { key: "working_capital", label: "3-Month Delivery Runway", pct: 0.25 }
      ],
      base_capex_inr: 150000,
      ramp_curve: [0.55, 0.72, 0.88, 1.0, 1.08, 1.15],
      assumptions: [
        "Revenue modeled as Active Retainer Clients × Monthly Retainer + Project Fees (capped at team delivery capacity).",
        "Contractor overflow and per-client software (24%) are variable; core team and coworking are fixed."
      ]
    };
  }

  if (archetype === "asset_heavy_infrastructure") {
    const isEV = /\b(ev|charging)\b/.test(lower);
    return {
      model_id: isEV ? "asset_ev_charging" : "asset_fleet_infra",
      model_name: isEV ? "EV Charging Infrastructure" : "Asset-Heavy Mobility / Fleet",
      operating_days: 30,
      max_daily_capacity: isEV ? 48 : 25,
      base_daily_units: isEV ? 22 : 14,
      unit_price_inr: isEV ? 320 : 1450,
      variable_cost_pct: isEV ? 0.52 : 0.38, // electricity tariff / fuel + per-session maintenance
      fixed_costs_inr: {
        site_lease: 45000,
        ops_security: 35000,
        insurance_amc: 28000,
        software_network: 10000
      },
      capex_weights: [
        { key: "assets", label: isEV ? "Fast Chargers & Transformer/Grid Hookup" : "Fleet Vehicles / Core Assets", pct: 0.58 },
        { key: "site", label: "Civil Work, Canopy & Site Lease Deposit", pct: 0.18 },
        { key: "tech", label: "CMS / GPS / Billing Software & Permits", pct: 0.10 },
        { key: "working_capital", label: "Maintenance & Power Working Capital", pct: 0.14 }
      ],
      base_capex_inr: isEV ? 2500000 : 1200000,
      ramp_curve: [0.50, 0.65, 0.82, 1.0, 1.08, 1.15],
      assumptions: [
        `Revenue modeled as daily utilized ${isEV ? "charging sessions" : "asset bookings"} × unit tariff × 30 days.`,
        "High upfront Capex results in longer payback; electricity/fuel and wear-and-tear scale with utilization."
      ]
    };
  }

  if (archetype === "franchise") {
    return {
      model_id: "franchise_outlet",
      model_name: "Franchise Outlet",
      operating_days: 28,
      max_daily_capacity: 140,
      base_daily_units: 75,
      unit_price_inr: 220,
      variable_cost_pct: 0.52, // COGS + franchise royalty % + packaging
      fixed_costs_inr: {
        rent: 45000,
        base_staff: 55000,
        utilities: 12000,
        franchise_fixed_fee: 8000
      },
      capex_weights: [
        { key: "franchise_fee", label: "Franchise License & Brand Fee", pct: 0.30 },
        { key: "fitout", label: "Brand-Mandated Fitout & Equipment", pct: 0.40 },
        { key: "inventory", label: "Opening Branded Inventory", pct: 0.15 },
        { key: "working_capital", label: "Lease Deposit & Working Capital", pct: 0.15 }
      ],
      base_capex_inr: 500000,
      ramp_curve: [0.72, 0.85, 0.94, 1.0, 1.05, 1.10],
      assumptions: [
        "Includes ongoing brand royalty inside variable costs (52% combined COGS + royalty + packaging).",
        "Actual franchise fee and royalty % vary significantly by franchisor."
      ]
    };
  }

  // Hybrid / Marketplace / Custom
  return {
    model_id: "custom_unit_model",
    model_name: "Custom / Hybrid Unit Economics Model",
    operating_days: 26,
    max_daily_capacity: 60,
    base_daily_units: 24,
    unit_price_inr: 450,
    variable_cost_pct: 0.40,
    fixed_costs_inr: {
      premises_or_ops: 25000,
      base_staff: 40000,
      utilities_tools: 10000,
      compliance_misc: 5000
    },
    capex_weights: [
      { key: "setup", label: "Core Equipment & Setup", pct: 0.40 },
      { key: "premises", label: "Premises / Platform Infrastructure", pct: 0.25 },
      { key: "launch", label: "Initial Inventory & Launch Marketing", pct: 0.20 },
      { key: "working_capital", label: "Working Capital Reserve", pct: 0.15 }
    ],
    base_capex_inr: 300000,
    ramp_curve: [0.60, 0.75, 0.88, 1.0, 1.06, 1.12],
    assumptions: [
      "Custom concept modeled with conservative baseline unit volume × ticket size; validate actual pricing and customer acquisition cost before investing."
    ]
  };
}

export function computeScenarioMetrics({
  revenue,
  fixedCosts,
  variableCostPct,
  maxRevenueCap
}) {
  const cappedRev = maxRevenueCap > 0 ? Math.min(round(revenue), round(maxRevenueCap)) : round(revenue);
  const varCost = round(cappedRev * variableCostPct);
  const fixCost = round(fixedCosts);
  const totalExp = fixCost + varCost;
  const grossProfit = cappedRev - varCost;
  const operatingProfit = cappedRev - totalExp;
  const profitMarginPct = cappedRev > 0 ? Number(((operatingProfit / cappedRev) * 100).toFixed(1)) : 0;

  return {
    monthly_revenue: cappedRev,
    fixed_costs: fixCost,
    variable_costs: varCost,
    total_expenses: totalExp,
    gross_profit: grossProfit,
    operating_profit: operatingProfit,
    profit_margin_pct: profitMarginPct
  };
}
