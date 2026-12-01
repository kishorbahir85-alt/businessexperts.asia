import { useState, useEffect } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import {
  Brain,
  BriefcaseBusiness,
  MapPin,
  Wallet,
  Star,
  TrendingUp,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { formatCurrency } from "../utils/geoCurrency";
import { extractFinancialPercentages } from "../utils/reportAdapter";

function getBadge(value = "") {
  const level = String(value).toLowerCase();
  if (level.includes("excellent") || level.includes("high") || level.includes("sufficient") || level.includes("buffer")) return "success";
  if (level.includes("good") || level.includes("medium") || level.includes("moderate") || level.includes("average") || level.includes("aligned")) return "warning";
  if (level.includes("low") || level.includes("poor") || level.includes("below") || level.includes("shortage")) return "danger";
  return "neutral";
}

function AnalysisCard({ result }) {
  const [isLight, setIsLight] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('light') : false
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const checkTheme = () => setIsLight(document.documentElement.classList.contains('light'));
    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  if (!result) return null;

  const budgetMessage = result.budget_analysis?.message ?? "Budget fit was included in the score.";
  const breakdown = Array.isArray(result.score_breakdown)
    ? result.score_breakdown
    : [
        { key: "budget", label: "Budget fit", score: Number(result.budget_analysis?.score ?? 0), max_score: 60 },
        { key: "demand", label: "Market demand", score: Number(result.demand_analysis?.score ?? 0), max_score: 10 },
        { key: "competition", label: "Competition", score: Number(result.competition_analysis?.score ?? 0), max_score: 10 },
        { key: "risk", label: "Risk", score: Number(result.risk_analysis?.score ?? 0), max_score: 10 },
        { key: "location", label: "Location", score: Number(result.location_analysis?.score ?? 0), max_score: 10 },
      ];
  const calculatedScore = breakdown.reduce((sum, item) => sum + Number(item.score || 0), 0);
  const rawScore = Math.max(0, Math.min(100, Math.round(calculatedScore)));
  const derivedRating = result.rating || (rawScore >= 81 ? "Excellent" : rawScore >= 61 ? "Good" : rawScore >= 41 ? "Average" : rawScore >= 21 ? "Poor" : "Very Poor");
  const progressValue = rawScore;
  const scoreText = `${rawScore}%`;

  const budgetTier = result.budget_tier;
  const matchedBiz = result.matched_business;
  const decisionStatus = result.decision_status;

  const pctMetrics = result.percentageAnalysis?.metrics || [];
  const pcts = extractFinancialPercentages(result);
  const netMargin = pcts?.operatingMarginPct ?? null;
  const growthRate = pctMetrics.find(m => m.id === 'market_growth')?.value ?? null;
  const compStrength = pctMetrics.find(m => m.id === 'competitive_strength')?.value ?? null;
  const successPot = pctMetrics.find(m => m.id === 'overall_success')?.value ?? null;

  const decisionColors = isLight ? {
    'Highly Recommended': { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d' },
    'Recommended': { bg: '#eef2ff', border: '#c7d2fe', text: '#4338ca' },
    'Recommended with caution': { bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
    'Not recommended yet': { bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  } : {
    'Highly Recommended': { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.35)', text: '#34d399' },
    'Recommended': { bg: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.35)', text: '#818cf8' },
    'Recommended with caution': { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.35)', text: '#fbbf24' },
    'Not recommended yet': { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', text: '#f87171' },
  };
  const dc = decisionColors[decisionStatus] || decisionColors['Recommended with caution'];

  const details = [
    { icon: <BriefcaseBusiness size={17} />, label: "Business", value: result.business ?? "N/A", type: "text" },
    ...(result.category ? [{ icon: <Brain size={17} />, label: "Category", value: result.category, type: "text" }] : []),
    ...(matchedBiz && matchedBiz.toLowerCase() !== (result.business || '').toLowerCase() ? [{ icon: <Brain size={17} />, label: "Matched to", value: matchedBiz, type: "text" }] : []),
    { icon: <MapPin size={17} />, label: "Location", value: result.location_resolution?.resolved_name || result.location || "N/A", type: "text" },
    { icon: <TrendingUp size={17} />, label: "Est. Net Profit Margin", value: netMargin !== null ? `${netMargin}%` : "N/A", type: "text" },
    ...(growthRate !== null ? [{ icon: <TrendingUp size={17} />, label: "Market Growth Rate", value: `${growthRate}%/yr`, type: "text" }] : []),
    ...(compStrength !== null ? [{ icon: <ShieldAlert size={17} />, label: "Competitive Strength", value: `${compStrength}%`, type: "text" }] : []),
    ...(successPot !== null ? [{ icon: <ShieldCheck size={17} />, label: "Success Potential", value: `${successPot}%`, type: "text" }] : []),
    { icon: <Wallet size={17} />, label: "Your Budget", value: result.budget != null ? formatCurrency(result.budget, result.currencySymbol, result.locale) : "N/A", type: "text" },
    { icon: <Wallet size={17} />, label: "Est. Required", value: result.estimated_investment != null ? formatCurrency(result.estimated_investment, result.currencySymbol, result.locale) : "N/A", type: "text" },
    ...(result.capital_gap > 0 ? [{ icon: <Wallet size={17} />, label: "Funding Gap", value: formatCurrency(result.capital_gap, result.currencySymbol, result.locale), type: "text" }] : []),
    { icon: <Star size={17} />, label: "Market Demand", value: result.demand_analysis?.level ?? "Estimated", type: "badge" },
    { icon: <ShieldAlert size={17} />, label: "Competition", value: result.competition_indicators?.intensity && result.competition_indicators.intensity !== "Insufficient Data" ? result.competition_indicators.intensity : (result.competition_analysis?.level ?? "Insufficient Data"), type: "badge" },
    { icon: <ShieldCheck size={17} />, label: "Data Quality", value: result.data_quality ?? "Estimated", type: "badge" },
  ];

  return (
    <section className="analysis-section">
      <div className="section-heading">
        <div className="section-icon"><Brain size={20} /></div>
        <div>
          <p className="section-eyebrow">AI REPORT</p>
          <h2>Business opportunity score</h2>
          <p>One clear view of the factors behind the AI recommendation.</p>
        </div>
      </div>

      <div className="analysis-main-grid">
        <div className="score-panel">
          <div className="score-ring">
            <CircularProgressbar
              value={progressValue}
              text={scoreText}
              styles={buildStyles({
                textSize: "24px",
                pathColor: isLight ? "#047857" : "#10b981",
                textColor: isLight ? "#061c16" : "#f8fafc",
                trailColor: isLight ? "#dcfce7" : "#16233d",
                strokeLinecap: "round",
              })}
            />
          </div>
          <span className="score-label">FEASIBILITY SCORE</span>
          <div className="score-rating-pill">{result.feasibility_status || derivedRating} · {derivedRating}</div>
          <p>{result.score_methodology?.note || "Calculated from seven weighted feasibility dimensions. This is a deterministic indicator, not a probability of success."}</p>
          <span className="score-budget-note">{budgetMessage}</span>
          <span className="score-formula-note">{result.score_formula}</span>
        </div>

        <div className="overview-panel">
          <div className="overview-title">
            <div>
              <p className="section-eyebrow">BUSINESS SNAPSHOT</p>
              <h3>Key signals</h3>
            </div>
            <span className={`confidence-badge ${getBadge(result.rating)}`}>{derivedRating}</span>
          </div>
          {decisionStatus && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '4px 0', padding: '10px 14px', borderRadius: '10px', background: dc.bg, border: `1px solid ${dc.border}` }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: dc.text }}>Verdict: {decisionStatus}</span>
              {budgetTier && <span style={{ fontSize: '12px', color: isLight ? '#334155' : '#94a3b8', marginLeft: 'auto', fontWeight: 600 }}>{budgetTier.emoji} {budgetTier.label}</span>}
            </div>
          )}

          <div className="overview-grid">
            {details.map((item) => (
              <div className="overview-item" key={item.label}>
                <div className="overview-item-top">
                  <span className="overview-item-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.type === "badge" ? (
                  <span className={`signal-badge ${getBadge(item.value)}`}>{item.value}</span>
                ) : (
                  <strong>{item.value}</strong>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="score-breakdown">
        <div className="score-breakdown-head">
          <div>
            <p className="section-eyebrow">SCORE CALCULATION</p>
            <h3>Why this score?</h3>
          </div>
          <span className="score-total-chip">{rawScore} / 100</span>
        </div>
        <div className="score-breakdown-grid">
          {breakdown.map((item) => {
            const percentage = item.max_score ? Math.min(100, (item.score / item.max_score) * 100) : 0;
            return (
              <div className="score-breakdown-item" key={item.key}>
                <div className="score-breakdown-row">
                  <span>{item.label}</span>
                  <strong>{item.score}/{item.max_score}</strong>
                </div>
                <div className="score-breakdown-track">
                  <span style={{ width: `${percentage}%` }} />
                </div>
                {item.data_availability && (
                  <span style={{ fontSize: '11.5px', color: isLight ? '#475569' : '#94a3b8', fontWeight: 500 }}>
                    {item.data_availability}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="score-breakdown-note">{result.score_methodology?.note || "The final score is the exact sum of the weighted dimension contributions above."}</p>
      </div>
    </section>
  );
}

export default AnalysisCard;
