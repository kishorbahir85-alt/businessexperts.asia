import { useState, useEffect } from "react";
import {
  TrendingUp, ShieldCheck, Sparkles,
  ArrowRight, ChevronDown, ChevronUp, CheckCircle2,
  Tag, Lightbulb, BarChart2, X
} from "lucide-react";
import { formatCurrency } from "../utils/geoCurrency";

const demandColor = { High: '#10b981', 'Very High': '#10b981', Medium: '#f59e0b', Low: '#ef4444' };
const riskColor   = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' };

function ScoreBadge({ score, isLight }) {
  const numScore = Math.min(Math.max(Number(score) || 0, 0), 100);
  const color = numScore >= 75 ? (isLight ? '#15803d' : '#10b981') : numScore >= 55 ? (isLight ? '#4338ca' : '#6366f1') : numScore >= 35 ? (isLight ? '#b45309' : '#f59e0b') : (isLight ? '#b91c1c' : '#ef4444');
  const label = numScore >= 75 ? 'Excellent' : numScore >= 55 ? 'Good' : numScore >= 35 ? 'Average' : 'Low';
  const radius = 13;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - numScore / 100);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexShrink: 0 }}>
      <svg width="36" height="36" viewBox="0 0 36 36" style={{ flexShrink: 0, display: 'block', overflow: 'visible' }}>
        {/* Track circle */}
        <circle cx="18" cy="18" r={radius} fill="none" stroke={isLight ? '#e2e8f0' : 'rgba(51,65,85,0.6)'} strokeWidth="3.2" />
        {/* Progress circle rotated around center (18, 18) */}
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="3.2"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
        {/* Number text perfectly centered inside SVG */}
        <text
          x="18"
          y="18.5"
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize="10"
          fontWeight="900"
          fontFamily="system-ui, -apple-system, sans-serif"
        >
          {numScore}
        </text>
      </svg>
      <span style={{ fontSize: '11px', fontWeight: 800, color, whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  );
}

function AlternativeCard({ alt, index, isLight, currencySymbol = "₹", locale = "en-IN" }) {
  const [expanded, setExpanded] = useState(false);
  const inv = Number(alt.investment || 0);
  const withinBudget = (alt.budget_fit || '').toLowerCase().includes('within');
  const roi = alt.estimated_roi || '0%';
  const profit = alt.estimated_monthly_profit || 0;
  const profitMarginPct = alt.profit_percentage ?? (alt.profit_margin ? parseInt(alt.profit_margin) : null) ?? (alt.estimated_monthly_revenue && profit ? Math.round((Number(profit) / Number(alt.estimated_monthly_revenue)) * 100) : "N/A");

  const cardBg = isLight ? '#ffffff' : 'rgba(10,15,30,0.7)';
  const cardBorder = expanded
    ? (isLight ? '#8b5cf6' : 'rgba(139,92,246,0.6)')
    : (isLight ? '#cbd5e1' : 'rgba(30,41,59,0.8)');
  const titleColor = isLight ? '#0f172a' : '#f1f5f9';
  const subtextColor = isLight ? '#475569' : '#64748b';
  const innerBg = isLight ? '#f8fafc' : 'rgba(15,23,42,0.6)';
  const innerBorder = isLight ? '#e2e8f0' : 'rgba(30,41,59,0.7)';

  return (
    <div style={{
      background: cardBg,
      border: `1px solid ${cardBorder}`,
      borderRadius: '16px',
      transition: 'all 0.25s ease',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      overflow: 'hidden',
      boxShadow: isLight ? '0 4px 14px rgba(15, 23, 42, 0.05)' : 'none',
    }}>
      <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', minWidth: 0, flex: 1 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: isLight ? '#f3e8ff' : 'linear-gradient(135deg, rgba(139,92,246,0.25), rgba(99,102,241,0.15))',
              border: isLight ? '1px solid #d8b4fe' : '1px solid rgba(139,92,246,0.3)', flexShrink: 0,
              fontSize: '13px', fontWeight: 900, color: isLight ? '#6b21a8' : '#a78bfa', marginTop: '1px'
            }}>
              {index + 1}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '14px', color: titleColor, lineHeight: 1.25, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {alt.name}
              </div>
              {alt.category && (
                <div style={{ fontSize: '10px', color: subtextColor, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                  <Tag size={9} />{alt.category}
                </div>
              )}
            </div>
          </div>
          <ScoreBadge score={alt.score || 0} isLight={isLight} />
        </div>

        {/* Metrics Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
          {[
            {
              label: 'Investment',
              value: formatCurrency(inv, currencySymbol, locale),
              sub: alt.budget_fit || 'Within budget',
              color: withinBudget ? (isLight ? '#15803d' : '#10b981') : (isLight ? '#b45309' : '#f59e0b'),
              subColor: withinBudget ? (isLight ? '#166534' : '#34d399') : (isLight ? '#b45309' : '#f59e0b')
            },
            {
              label: 'Profit Margin',
              value: `${profitMarginPct}%`,
              sub: 'est. margin',
              color: isLight ? '#4338ca' : '#818cf8',
              subColor: subtextColor
            },
            {
              label: 'Annual ROI',
              value: roi,
              sub: alt.payback_months ? `${alt.payback_months}m payback` : 'est. return',
              color: isLight ? '#0369a1' : '#38bdf8',
              subColor: subtextColor
            },
          ].map((m, i) => (
            <div key={i} style={{
              background: innerBg,
              borderRadius: '10px',
              padding: '10px 8px',
              border: `1px solid ${innerBorder}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '66px'
            }}>
              <div style={{ fontSize: '12px', color: m.color, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {m.value}
              </div>
              <div style={{ fontSize: '9px', color: subtextColor, fontWeight: 700, marginTop: '2px' }}>
                {m.label}
              </div>
              <div style={{ fontSize: '8.5px', color: m.subColor || subtextColor, marginTop: '2px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {m.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Signals */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
          {alt.demand && (
            <span style={{
              fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px',
              background: isLight ? '#dcfce7' : `${demandColor[alt.demand] || '#10b981'}18`,
              color: isLight ? '#15803d' : (demandColor[alt.demand] || '#10b981'),
              border: isLight ? '1px solid #86efac' : `1px solid ${demandColor[alt.demand] || '#10b981'}30`
            }}>
              Demand: {alt.demand}
            </span>
          )}
          {alt.risk && (
            <span style={{
              fontSize: '10px', fontWeight: 800, padding: '3px 8px', borderRadius: '6px',
              background: isLight ? '#e0e7ff' : 'rgba(99,102,241,0.1)',
              color: isLight ? '#4338ca' : '#818cf8',
              border: isLight ? '1px solid #c7d2fe' : '1px solid rgba(99,102,241,0.2)'
            }}>
              Risk: {alt.risk}
            </span>
          )}
        </div>

        {/* Why Recommended */}
        {alt.why_recommended && (
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 12px', borderRadius: '10px',
            background: isLight ? '#f5f3ff' : 'rgba(139,92,246,0.08)',
            border: isLight ? '1px solid #ddd6fe' : '1px solid rgba(139,92,246,0.2)',
            flex: 1
          }}>
            <Lightbulb size={13} style={{ color: isLight ? '#7c3aed' : '#a78bfa', marginTop: '1px', flexShrink: 0 }} />
            <span style={{ fontSize: '11px', color: isLight ? '#334155' : '#cbd5e1', lineHeight: 1.45, fontWeight: 600 }}>
              {alt.why_recommended}
            </span>
          </div>
        )}

        {/* Expand Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            marginTop: '12px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
            fontSize: '11px', fontWeight: 800, color: isLight ? '#6b21a8' : '#a78bfa', background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px'
          }}>
          {expanded ? <><ChevronUp size={13} /> Less detail</> : <><ChevronDown size={13} /> More detail</>}
        </button>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div style={{ padding: '12px 18px 16px', borderTop: `1px solid ${cardBorder}`, background: isLight ? '#f8fafc' : 'rgba(7,10,20,0.5)' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: subtextColor, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <BarChart2 size={12} style={{ color: isLight ? '#4338ca' : '#6366f1' }} /> Financial Overview
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {[
              { label: 'Est. Monthly Revenue', value: formatCurrency(alt.estimated_monthly_revenue || 0, currencySymbol, locale) },
              { label: 'Est. Profit Margin',  value: `${profitMarginPct}%` },
              { label: 'Est. Annual Profit',   value: formatCurrency((alt.estimated_monthly_profit || 0) * 12, currencySymbol, locale) },
              { label: 'Estimated ROI',        value: alt.estimated_roi || '0%' },
            ].map((f, i) => (
              <div key={i} style={{ background: isLight ? '#ffffff' : 'rgba(15,23,42,0.7)', borderRadius: '8px', padding: '8px 10px', border: `1px solid ${innerBorder}` }}>
                <div style={{ fontSize: '12px', fontWeight: 900, color: titleColor }}>{f.value}</div>
                <div style={{ fontSize: '9px', color: subtextColor, marginTop: '2px', fontWeight: 700 }}>{f.label}</div>
              </div>
            ))}
          </div>

          {Array.isArray(alt.related) && alt.related.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <div style={{ fontSize: '10px', fontWeight: 800, color: subtextColor, marginBottom: '5px' }}>Related businesses</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {alt.related.slice(0, 4).map((r, i) => (
                  <span key={i} style={{
                    fontSize: '10px', padding: '2px 8px', borderRadius: '6px', fontWeight: 700,
                    background: isLight ? '#f1f5f9' : 'rgba(30,41,59,0.6)', color: subtextColor, border: `1px solid ${innerBorder}`
                  }}>
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function BetterBusinesses({ result }) {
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

  const currencySymbol = result?.currencySymbol || "₹";
  const locale = result?.locale || "en-IN";

  const smartAlts = result?.smart_alternatives;
  const legacyList = result?.better_businesses;

  const cardBg = isLight ? '#ffffff' : 'rgba(10,15,30,0.7)';
  const cardBorder = isLight ? '#cbd5e1' : 'rgba(30,41,59,0.8)';
  const titleColor = isLight ? '#0f172a' : '#f1f5f9';
  const subtextColor = isLight ? '#475569' : '#64748b';

  if (Array.isArray(smartAlts) && smartAlts.length > 0) {
    return (
      <section className="better-section">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', minWidth: 0, textAlign: 'left' }}>
            <div className="section-icon" style={{ flexShrink: 0, marginTop: '2px' }}><Sparkles size={20} /></div>
            <div style={{ textAlign: 'left' }}>
              <p className="section-eyebrow" style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em', color: isLight ? '#7c3aed' : '#a78bfa', margin: '0 0 3px', textTransform: 'uppercase' }}>
                AI SMART ALTERNATIVES
              </p>
              <h2 style={{ fontSize: '20px', fontWeight: 900, color: titleColor, margin: '0 0 4px', lineHeight: 1.25 }}>
                Better Business Opportunities
              </h2>
              <p style={{ fontSize: '12.5px', color: subtextColor, margin: 0, lineHeight: 1.45, fontWeight: 500 }}>
                Personalised suggestions based on your budget, location, and business idea — ranked by market opportunity score.
              </p>
            </div>
          </div>
          <span className="ai-picks" style={{ flexShrink: 0, marginTop: '2px' }}>AI PICKS</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          {smartAlts.map((alt, i) => (
            <AlternativeCard
              key={alt.name + i}
              alt={alt}
              index={i}
              isLight={isLight}
              currencySymbol={currencySymbol}
              locale={locale}
            />
          ))}
        </div>
      </section>
    );
  }

  if (Array.isArray(legacyList) && legacyList.length > 0) {
    return (
      <section className="better-section">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', minWidth: 0, textAlign: 'left' }}>
            <div className="section-icon" style={{ flexShrink: 0, marginTop: '2px' }}><Sparkles size={20} /></div>
            <div style={{ textAlign: 'left' }}>
              <p className="section-eyebrow" style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.05em', color: isLight ? '#7c3aed' : '#a78bfa', margin: '0 0 3px', textTransform: 'uppercase' }}>
                ALTERNATIVES
              </p>
              <h2 style={{ fontSize: '20px', fontWeight: 900, color: titleColor, margin: '0 0 4px', lineHeight: 1.25 }}>
                Better Business Opportunities
              </h2>
              <p style={{ fontSize: '12.5px', color: subtextColor, margin: 0, lineHeight: 1.45, fontWeight: 500 }}>
                Other ideas the AI considers promising in this market.
              </p>
            </div>
          </div>
          <span className="ai-picks" style={{ flexShrink: 0, marginTop: '2px' }}>AI PICKS</span>
        </div>
        <div className="business-grid">
          {legacyList.map((name, i) => (
            <div key={i} style={{
              background: cardBg, border: `1px solid ${cardBorder}`,
              borderRadius: '14px', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ width: 32, height: 32, borderRadius: '10px', background: isLight ? '#f3e8ff' : 'rgba(139,92,246,0.15)',
                border: isLight ? '1px solid #d8b4fe' : '1px solid rgba(139,92,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: 900, color: isLight ? '#6b21a8' : '#a78bfa', flexShrink: 0 }}>{i + 1}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '14px', color: titleColor }}>{name}</div>
                <div style={{ fontSize: '10px', color: subtextColor, marginTop: '2px' }}>Recommended alternative</div>
              </div>
              <ArrowRight size={14} style={{ color: isLight ? '#6b21a8' : '#7c3aed', marginLeft: 'auto', flexShrink: 0 }} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return null;
}
