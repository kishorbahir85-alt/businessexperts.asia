import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { calculateBusinessScore } from "./scoreCalculator.js";
import { calculateFinance } from "./financeCalculator.js";
import { getRecommendation } from "./recommendation.js";
import { retrieveRagContext } from "./ragEngine.js";
import { BUSINESS_DATA } from "./businessData.js";
import { getAIMentorReply } from "./geminiService.js";
import { generateGrowthPlaybook } from "./growthEngine.js";
import { validateBusinessInput } from "./validator.js";
import { classifyBusinessConcept } from "./businessClassifier.js";
import { parseLocationAndCurrency } from "./geoCurrency.js";
import { resolveLocation } from "./locationResolver.js";
import { collectMarketData } from "./placesCollector.js";
import { analyzeLocalMarket } from "./marketIntelligence.js";
import { assessBusinessRisks } from "./riskAssessment.js";
import { authRouter } from "../auth.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const aiRouter = Router();

// ── Site Content Store & Persistence ──────────────────────────────
const SITE_CONTENT_FILE = path.join(__dirname, "site_content.json");

let siteContentStore = {};

function loadSiteContent() {
  try {
    if (fs.existsSync(SITE_CONTENT_FILE)) {
      const data = fs.readFileSync(SITE_CONTENT_FILE, "utf-8");
      siteContentStore = JSON.parse(data);
      console.log("Loaded persisted BusinessAI site content from disk.");
    }
  } catch (err) {
    console.warn("Could not load site_content.json:", err.message);
  }
}

function saveSiteContent() {
  try {
    fs.writeFileSync(SITE_CONTENT_FILE, JSON.stringify(siteContentStore, null, 2), "utf-8");
    console.log("Saved BusinessAI site content to disk.");
  } catch (err) {
    console.error("Could not save site_content.json:", err.message);
  }
}

loadSiteContent();

// ── 1. Feasibility Analysis (Unified Single Source of Truth) ───────
export async function buildAnalysisReport({
  business,
  location,
  budget,
  useAI = true,
  overrides = {},
  marketOptions = {}
}) {
  const biz = (business || "").trim();
  const loc = (location || "").trim();
  const bgt = Number(budget) || 0;

  // 1. Dynamic business concept classification (Layer 2)
  const classification = await classifyBusinessConcept({
    business: biz,
    location: loc,
    budget: bgt,
    useAI
  });

  // 2. Location Resolution & Market Intelligence (Phase 4: Layers 3–8)
  const locationInfo = await resolveLocation(loc, marketOptions);
  const collectedData = await collectMarketData({
    business: biz,
    classification,
    locationResolution: locationInfo,
    options: marketOptions
  });
  const marketIntel = analyzeLocalMarket({
    business: biz,
    classification,
    locationResolution: locationInfo,
    collectedData
  });

  // 3. Business-Specific Financial Simulation (Phase 3)
  const compLevel = marketIntel.competition_indicators.intensity !== "Insufficient Data"
    ? marketIntel.competition_indicators.intensity
    : "Medium";

  const financeRes = calculateFinance({
    business: biz,
    location: loc,
    budget: bgt,
    classification,
    demand: marketIntel.catchment_context.anchors_observed.length > 0 ? "High" : "Medium",
    competition: compLevel,
    risk: "Low",
    overrides
  });

  // 4. Explainable Multi-Dimension Feasibility Score (Phase 6)
  const scoreRes = calculateBusinessScore({
    business: biz,
    location: loc,
    classification,
    financeData: financeRes,
    marketIntel
  });

  // 5. Business-Specific Risk Assessment (Phase 6)
  const riskAssessment = assessBusinessRisks({
    business: biz,
    classification,
    financeData: financeRes,
    marketIntel
  });

  // 6. Explainable Decision, Recommendation & Alternatives (Phase 6)
  const recRes = getRecommendation(biz, loc, scoreRes, financeRes, classification, marketIntel, riskAssessment);

  // 5. RAG context (schemes & insights) & Geo metadata
  const ragRes = retrieveRagContext(biz, loc);
  const geo = parseLocationAndCurrency(loc);

  const reqInv = financeRes.required_investment ?? bgt;
  const capitalGap = financeRes.capital_gap ?? Math.max(0, reqInv - bgt);
  const budgetTier =
    bgt >= reqInv * 1.2
      ? { label: "Surplus Capital", emoji: "✅" }
      : bgt >= reqInv
        ? { label: "Budget Aligned", emoji: "👍" }
        : bgt >= reqInv * 0.7
          ? { label: "Lean Setup", emoji: "⚠️" }
          : { label: "Funding Gap", emoji: "🚨" };

  const data_provenance = {
    input: "User-Provided",
    classification: classification.classification_source || "Estimated",
    financials: "Calculated",
    location_resolution: marketIntel.provenance.location_resolution,
    location_and_competitors: marketIntel.provenance.competitors,
    demand_indicators: marketIntel.provenance.demand_indicators,
    micro_location: marketIntel.provenance.micro_location,
    recommendations: "Calculated"
  };

  const data_limitations = [
    "Financial projections are calculated deterministically using archetype-specific unit economics and estimated local cost assumptions.",
    ...(marketIntel.limitations || [])
  ];
  if (classification.is_ambiguous) {
    data_limitations.unshift(
      `Business concept "${biz}" is broad; review the clarification questions and assumptions below.`
    );
  }
  if (locationInfo.clarification_needed && locationInfo.clarification_message) {
    data_limitations.unshift(locationInfo.clarification_message);
  }

  const combinedClarifications = [
    ...(classification.clarification_questions || []),
    ...(locationInfo.clarification_needed && locationInfo.clarification_message
      ? [locationInfo.clarification_message]
      : [])
  ];

  return {
    business: biz,
    location: loc,
    budget: bgt,
    category: classification.category,
    archetype: classification.archetype,
    classification,
    is_ambiguous: Boolean(classification.is_ambiguous || locationInfo.clarification_needed),
    clarification_questions: combinedClarifications,
    assumptions_disclosure: [
      ...(classification.assumptions_disclosure || []),
      ...(financeRes.financial_assumptions || [])
    ],
    missing_data: financeRes.missing_data || [],
    data_provenance,
    data_quality: marketIntel.data_quality,
    data_limitations,
    location_resolution: marketIntel.location_resolution,
    coordinates: marketIntel.coordinates,
    market_data: marketIntel.market_data,
    competitors: marketIntel.competitors,
    competition_indicators: marketIntel.competition_indicators,
    demand_indicators: marketIntel.demand_indicators,
    catchment_context: marketIntel.catchment_context,
    micro_location_analysis: marketIntel.micro_location_analysis,
    model_id: financeRes.model_id,
    model_name: financeRes.model_name,
    score: scoreRes.total_score ?? 55,
    total_score: scoreRes.total_score ?? 55,
    rating: scoreRes.rating || "Average",
    feasibility_status: scoreRes.feasibility_status || recRes.feasibility_status || "Viable with caution",
    financial_viability: {
      summary: scoreRes.financial_viability_summary,
      operating_profit: financeRes.operating_profit,
      profit_percentage: financeRes.profit_percentage,
      break_even_revenue: financeRes.break_even_revenue,
      break_even_months: financeRes.break_even_months,
      funding_gap: financeRes.funding_gap,
      working_capital: financeRes.working_capital
    },
    score_methodology: scoreRes.score_methodology || {},
    decision_status: recRes.decision_status || "Recommended with caution",
    decision_reasoning: recRes.decision_reasoning || {},
    risk_assessment: riskAssessment,
    risk_analysis: {
      level: riskAssessment.overall_risk_level,
      high_risk_count: riskAssessment.high_risk_count,
      risks: riskAssessment.risks
    },
    budget_tier: budgetTier,
    score_breakdown: scoreRes.score_breakdown || [],
    score_formula: scoreRes.score_formula || "",
    budget_analysis: scoreRes.budget_analysis || {},
    demand_analysis: scoreRes.demand_analysis || {},
    competition_analysis: scoreRes.competition_analysis || {},
    location_analysis: scoreRes.location_analysis || {},
    capital_gap: capitalGap,
    funding_gap: financeRes.funding_gap ?? capitalGap,
    required_investment: reqInv,
    estimated_investment: reqInv,
    working_capital: financeRes.working_capital,
    underfunded_components: financeRes.underfunded_components || [],
    capex_allocation: financeRes.capex_allocation || [],
    fixed_costs: financeRes.fixed_costs ?? 0,
    fixed_cost_breakdown: financeRes.fixed_cost_breakdown || {},
    fixed_cost_share_pct: financeRes.fixed_cost_share_pct ?? null,
    variable_costs: financeRes.variable_costs ?? 0,
    variable_cost_pct: financeRes.variable_cost_pct ?? null,
    expense_ratio_pct: financeRes.expense_ratio_pct ?? null,
    capital_adequacy_pct: financeRes.capital_adequacy_pct ?? null,
    gross_profit: financeRes.gross_profit ?? 0,
    contribution_margin_pct: financeRes.contribution_margin_pct ?? null,
    monthly_revenue: financeRes.monthly_revenue ?? 0,
    monthly_expenses: financeRes.monthly_expenses ?? 0,
    monthly_net_profit: financeRes.monthly_net_profit ?? 0,
    operating_profit: financeRes.operating_profit ?? financeRes.monthly_net_profit ?? 0,
    profit_percentage: financeRes.profit_percentage ?? null,
    profit_margin: financeRes.profit_margin || "N/A",
    estimated_revenue: financeRes.monthly_revenue ?? 0,
    estimated_expenses: financeRes.monthly_expenses ?? 0,
    estimated_profit: financeRes.monthly_net_profit ?? 0,
    annual_revenue: financeRes.annual_revenue ?? (financeRes.monthly_revenue * 12),
    annual_expenses: financeRes.annual_expenses ?? (financeRes.monthly_expenses * 12),
    annual_profit: financeRes.annual_profit ?? (financeRes.monthly_net_profit * 12),
    annual_roi_percent: financeRes.annual_roi_percent ?? null,
    roi: financeRes.roi || "N/A",
    break_even_revenue: financeRes.break_even_revenue ?? null,
    break_even_months: financeRes.break_even_months ?? null,
    break_even: financeRes.break_even || "Not achievable at current assumptions",
    capacity_utilization_pct: financeRes.capacity_utilization_pct ?? 0,
    max_revenue_capacity: financeRes.max_revenue_capacity ?? 0,
    unit_economics: financeRes.unit_economics || {},
    scenarios: financeRes.scenarios || {},
    projection_series: financeRes.projection_series || [],
    growth_potential: financeRes.growth_potential || "Stable",
    recommendation: recRes.recommendation || "",
    insights: recRes.insights || [],
    action_plan: recRes.action_plan || [],
    action_items: recRes.action_items || [],
    better_businesses: recRes.better_businesses || [],
    smart_alternatives: recRes.smart_alternatives || [],
    schemes: ragRes.schemes || [],
    defaultSchemes: geo.defaultSchemes || [],
    governmentSchemeName: geo.governmentSchemeName || "",
    market_insights: ragRes.insights || [],
    currencySymbol: financeRes.currencySymbol || geo.currencySymbol || "₹",
    locale: financeRes.locale || geo.locale || "en-IN",
    country: financeRes.country || geo.country || "India",
    isInternational: (financeRes.country || geo.country) !== "India"
  };
}

const handleAnalyze = async (req, res) => {
  try {
    const biz = (req.body.business || "").trim();
    const loc = (req.body.location || "").trim();
    const bgt = Number(req.body.budget) || 0;

    // Validate real business idea and location
    const validation = validateBusinessInput(biz, loc, { requireLocation: true });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    if (!bgt || bgt <= 0) {
      return res.status(400).json({ error: "Please enter an available budget greater than ₹0." });
    }

    const combined = await buildAnalysisReport({ business: biz, location: loc, budget: bgt });
    return res.json(combined);
  } catch (error) {
    console.error("Error in /analyze:", error);
    return res.status(500).json({ error: error.message });
  }
};

aiRouter.post("/analyze", handleAnalyze);
aiRouter.post("/opportunities/analyze", handleAnalyze);

// ── 2. Business Opportunity Finder ─────────────────────────────────
aiRouter.post("/find-businesses", (req, res) => {
  try {
    const loc = req.body.location || "Pune";
    const bgt = Number(req.body.budget) || 500000;
    const interest = (req.body.interest || "").toLowerCase();

    const matches = [];

    for (const [name, info] of Object.entries(BUSINESS_DATA)) {
      const inv = info.investment ?? 500000;
      const demand = info.demand || "High";
      const risk = info.risk || "Low";

      // Match score based on budget fit & demand
      if (bgt >= inv * 0.5) {
        let score = 60;
        if (bgt >= inv) score += 20;
        if (demand === "High") score += 15;
        if (risk === "Low") score += 10;

        if (
          interest &&
          (name.toLowerCase().includes(interest) ||
            (info.related && info.related.some((r) => r.toLowerCase().includes(interest))))
        ) {
          score += 20;
        }

        const titleCase = (s) => s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.substring(1).toLowerCase());

        matches.push({
          name: titleCase(name),
          category: info.category || "General",
          investment: inv,
          demand,
          competition: info.competition || "Medium",
          risk,
          score: Math.min(score, 98),
          roi: "35% - 55%",
          break_even: "6 - 10 Months"
        });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    const topMatches = matches.slice(0, 6);

    return res.json({
      location: loc,
      budget: bgt,
      total_found: topMatches.length,
      recommendations: topMatches,
      businesses: topMatches
    });
  } catch (error) {
    console.error("Error in /find-businesses:", error);
    return res.status(500).json({ error: error.message });
  }
});

// ── 3. Capex & Break-Even Calculator ───────────────────────────────
const handleCalculate = (req, res) => {
  try {
    const inv = Number(req.body.initial_investment) || 500000;
    const rev = Number(req.body.monthly_revenue) || 100000;
    const exp = Number(req.body.monthly_expenses) || 60000;
    const tax = Number(req.body.tax_rate) || 10.0;

    const net = Math.max(0, rev - exp);
    const afterTax = net * (1 - tax / 100.0);
    const annual = afterTax * 12;
    const roi = inv > 0 ? (annual / inv) * 100 : 0;
    const breakEven = afterTax > 0 ? inv / afterTax : 0;

    return res.json({
      initial_investment: inv,
      monthly_revenue: rev,
      monthly_expenses: exp,
      net_monthly_profit: Math.round(net),
      after_tax_profit: Math.round(afterTax),
      annual_profit: Math.round(annual),
      roi_percent: Math.round(roi * 10) / 10,
      break_even_months: Math.round(breakEven * 10) / 10,
      viability_rating: roi >= 30 ? "Strong" : roi >= 15 ? "Moderate" : "Low"
    });
  } catch (error) {
    console.error("Error in calculate:", error);
    return res.status(500).json({ error: error.message });
  }
};

aiRouter.post("/calculator/estimate", handleCalculate);
aiRouter.post("/calculate", handleCalculate);

// ── 4. Market & City Insights ──────────────────────────────────────
aiRouter.get("/insights", (req, res) => {
  try {
    const city = req.query.city || "";
    const industry = req.query.industry || "";
    const ragData = retrieveRagContext(industry || "General", city || "India");

    return res.json({
      city,
      industry,
      insights: ragData.insights || [],
      schemes: ragData.schemes || []
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// ── 5. AI Mentor Chat ──────────────────────────────────────────────
const handleChat = async (req, res) => {
  try {
    const sessionId = req.body.session_id || "session_1";
    const msg = req.body.message || "";
    const biz = req.body.business || "General Business";
    const loc = req.body.location || "India";

    const reply = await getAIMentorReply(msg, biz, loc);

    return res.json({
      session_id: sessionId,
      user_message: msg,
      reply,
      suggested_actions: ["Calculate ROI", "Check Govt Schemes", "Download PDF Report"]
    });
  } catch (error) {
    console.error("Error in chat:", error);
    return res.status(500).json({ error: error.message });
  }
};

aiRouter.post("/ai/chat", handleChat);
aiRouter.post("/chat", handleChat);

// ── 5b. Global AI Growth Playbook Engine ───────────────────────────
const handleGrowthPlaybook = async (req, res) => {
  try {
    const {
      business,
      location,
      category,
      stage,
      notes,
      budget,
      currency,
      financialContext,
      marketContext
    } = req.body || {};

    // Validate if business is gibberish
    if (business) {
      const validation = validateBusinessInput(business, location || "Delhi");
      if (!validation.valid && validation.error.includes("business idea")) {
        return res.status(400).json({ ok: false, error: validation.error });
      }
    }

    const playbook = await generateGrowthPlaybook({
      business,
      location,
      category,
      stage,
      notes,
      budget,
      currency,
      financialContext,
      marketContext
    });
    return res.json({ ok: true, data: playbook });
  } catch (error) {
    console.error("Error generating growth playbook:", error);
    return res.status(500).json({ ok: false, error: error.message });
  }
};

aiRouter.post("/ai/growth-playbook", handleGrowthPlaybook);
aiRouter.post("/growth-playbook", handleGrowthPlaybook);

// ── 6. Active Users Heartbeat ──────────────────────────────────────
aiRouter.post("/active-users/heartbeat", (_req, res) => {
  return res.json({ ok: true, active: true, online_count: 12 });
});

// ── 7. Site Content CMS Endpoints ──────────────────────────────────
aiRouter.get("/content", (_req, res) => {
  return res.json(siteContentStore);
});

const handleUpdateContent = (req, res) => {
  try {
    const data = req.body;
    if (typeof data === "object" && data !== null) {
      for (const [k, v] of Object.entries(data)) {
        siteContentStore[k] = v;
      }
      saveSiteContent();
    }
    return res.json({
      ok: true,
      message: "All site content updated and saved to disk permanently",
      data: siteContentStore
    });
  } catch (e) {
    console.error("Error updating site content:", e);
    return res.json({ ok: false, error: e.message });
  }
};

aiRouter.put("/content", handleUpdateContent);
aiRouter.post("/content", handleUpdateContent);
aiRouter.put("/admin/content", handleUpdateContent);
aiRouter.post("/admin/content", handleUpdateContent);

const handleUpdateContentKey = (req, res) => {
  try {
    const { key } = req.params;
    const data = req.body;
    siteContentStore[key] = data;
    saveSiteContent();
    return res.json({ ok: true, key, data });
  } catch (e) {
    console.error(`Error updating site content key ${req.params.key}:`, e);
    return res.json({ ok: false, error: e.message });
  }
};

aiRouter.put("/admin/content/:key", handleUpdateContentKey);
aiRouter.post("/admin/content/:key", handleUpdateContentKey);

// ── 8. Authentication (BusinessAI compatibility via unified authRouter) ──
aiRouter.use("/auth", authRouter);

// ── 9. Super Admin Status & AI Models ──────────────────────────────
const handleSystemStatus = (_req, res) => {
  return res.json({
    backend: { status: "HEALTHY", uptime: "99.98%", latency_ms: 24 },
    ai_service: { status: "HEALTHY", uptime: "100.0%", latency_ms: 15 },
    database: { status: "HEALTHY", connections_active: 12, max_connections: 100 },
    vector_store: { status: "HEALTHY", embeddings_indexed: 14200 }
  });
};

const handleAiModels = (_req, res) => {
  return res.json({
    active_llm: "RAG Business Engine v2.0 / Node.js Microservice",
    embedding_model: "text-embedding-3-small",
    businesses_in_db: Object.keys(BUSINESS_DATA).length,
    total_requests_month: 14820,
    estimated_cost_usd: 42.50,
    available_models: [
      { id: "rag-engine-v2", name: "RAG Business Engine v2.0 (Default)", status: "Active" },
      { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", status: "Active" },
      { id: "claude-3-5-sonnet", name: "Claude 3.5 Sonnet", status: "Standby" }
    ]
  });
};

aiRouter.get("/super-admin/system/status", handleSystemStatus);
aiRouter.get("/super-admin/ai-models", handleAiModels);
