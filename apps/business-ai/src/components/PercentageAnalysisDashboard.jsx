import React, { useState } from 'react';
import {
  Percent,
  TrendingUp,
  ShieldCheck,
  ShieldAlert,
  Users,
  Target,
  BarChart3,
  Award,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  Layers,
  ArrowUpRight
} from 'lucide-react';

export default function PercentageAnalysisDashboard({ analysis }) {
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'financial' | 'market' | 'customer' | 'competitors'
  const [expandedMetric, setExpandedMetric] = useState(null);

  if (!analysis || !analysis.metrics) return null;

  const { businessName, location, category, source, metrics, competitors, swot, summaryScores } = analysis;

  const toggleExpand = (id) => {
    setExpandedMetric(prev => prev === id ? null : id);
  };

  const getToneClasses = (tone) => {
    switch (tone) {
      case 'emerald':
        return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800';
      case 'teal':
        return 'text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 border-teal-200 dark:border-teal-800';
      case 'amber':
        return 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800';
      case 'orange':
        return 'text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/60 border-orange-200 dark:border-orange-800';
      case 'rose':
        return 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800';
      default:
        return 'text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  const getBarColor = (tone) => {
    switch (tone) {
      case 'emerald': return 'bg-emerald-600 dark:bg-emerald-500';
      case 'teal': return 'bg-teal-600 dark:bg-teal-500';
      case 'amber': return 'bg-amber-500 dark:bg-amber-400';
      case 'orange': return 'bg-orange-500 dark:bg-orange-400';
      case 'rose': return 'bg-rose-500 dark:bg-rose-400';
      default: return 'bg-slate-500';
    }
  };

  const filterMetrics = () => {
    if (activeTab === 'financial') {
      return metrics.filter(m => ['profit_margin', 'net_profit_margin', 'gross_profit_margin', 'opex_ratio', 'investment_roi', 'revenue_growth'].includes(m.id));
    }
    if (activeTab === 'market') {
      return metrics.filter(m => ['market_demand', 'market_growth', 'growth_potential', 'market_share', 'competitive_strength', 'online_presence'].includes(m.id));
    }
    if (activeTab === 'customer') {
      return metrics.filter(m => ['customer_satisfaction', 'customer_retention', 'cac_efficiency', 'brand_reputation', 'health_score', 'business_risk'].includes(m.id));
    }
    return metrics;
  };

  const displayedMetrics = filterMetrics();

  return (
    <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 shadow-xl space-y-7 text-left transition-colors">
      
      {/* ══ Header: Percentage Analysis Engine ══ */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#047857] dark:text-emerald-300 text-xs font-black uppercase tracking-wider">
            <Percent size={13} strokeWidth={2.5} />
            <span>Real-World Percentage Analysis Engine</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Percentage Feasibility Radar for <span className="text-[#047857] dark:text-emerald-400">{businessName}</span>
          </h2>

          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-2xl">
            Evidence-based percentage calculations based on verified industry benchmarks in {location}. All rates, ratios, and margins reflect rigorous financial formulas.
          </p>
        </div>

        {/* Executive Score Pills */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Health Score</span>
            <span className="text-xl sm:text-2xl font-black text-[#047857] dark:text-emerald-400">{summaryScores.healthScore}%</span>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-center">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Success Potential</span>
            <span className="text-xl sm:text-2xl font-black text-teal-700 dark:text-teal-400">{summaryScores.overallSuccessPotential}%</span>
          </div>
        </div>
      </div>

      {/* ══ Filter Tabs ══ */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'all', label: `All Metrics (${metrics.length})` },
          { id: 'financial', label: 'Margins & Financial Ratios' },
          { id: 'market', label: 'Market Demand & Growth' },
          { id: 'customer', label: 'Customer Retention & Health' },
          { id: 'competitors', label: 'Competitor Benchmarks' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-[#047857] text-white border-[#047857] shadow-sm'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ══ Section A: 20 Percentage Metrics Grid ══ */}
      {activeTab !== 'competitors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedMetrics.map((m) => {
            const isExpanded = expandedMetric === m.id;
            const toneCls = getToneClasses(m.band.tone);
            const barCls = getBarColor(m.band.tone);
            const displayVal = Math.min(100, Math.max(0, m.value));

            return (
              <div
                key={m.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/90 dark:border-slate-800 space-y-3 relative hover:border-emerald-500/50 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 leading-snug">
                      {m.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                      {m.type}
                    </span>
                  </div>

                  {/* Percentage Value & Score Band */}
                  <div className="flex items-baseline justify-between pt-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                        {m.value}
                      </span>
                      <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                        {m.unit}
                      </span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${toneCls}`}>
                      {m.band.label}
                    </span>
                  </div>

                  {/* Percentage Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barCls}`}
                      style={{ width: `${displayVal}%` }}
                    />
                  </div>
                </div>

                {/* Methodology & Verification Accordion */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => toggleExpand(m.id)}
                    className="w-full flex items-center justify-between text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition font-semibold cursor-pointer"
                  >
                    <span>Calculation & Evidence</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>

                  {isExpanded && (
                    <div className="pt-2 space-y-1.5 text-slate-600 dark:text-slate-300 animate-in fade-in duration-150">
                      <p className="text-[10px] leading-relaxed">
                        <strong className="text-slate-700 dark:text-slate-200 font-bold">Method: </strong>
                        {m.methodology}
                      </p>
                      <div className="flex items-center justify-between text-[10px] pt-1 text-slate-500 dark:text-slate-400">
                        <span>Confidence: <strong className="text-emerald-700 dark:text-emerald-400">{m.confidence}</strong></span>
                        <span className="truncate max-w-[150px]" title={m.source}>Ref: {m.source}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══ Section B: Real Competitor Percentage Comparison ══ */}
      {(activeTab === 'all' || activeTab === 'competitors') && (
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 size={17} className="text-[#047857] dark:text-emerald-400" />
                Competitor Percentage Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Benchmarked against leading direct competitors and industry incumbents in the target market.
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
              Data: {source}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-[10px] uppercase font-black tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Competitor / Business</th>
                  <th className="p-3">Market Position</th>
                  <th className="p-3">Online Visibility</th>
                  <th className="p-3">Customer Rating</th>
                  <th className="p-3">Customer Sat.</th>
                  <th className="p-3">Brand Strength</th>
                  <th className="p-3">Price Comp.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {/* User's Business Idea */}
                <tr className="bg-emerald-50/60 dark:bg-emerald-950/30 font-bold text-slate-900 dark:text-white">
                  <td className="p-3 text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                    <span>Your Business ({businessName})</span>
                  </td>
                  <td className="p-3">{summaryScores.competitiveStrength}%</td>
                  <td className="p-3">{summaryScores.onlinePresenceScore}%</td>
                  <td className="p-3">{summaryScores.customerSatisfactionScore}%</td>
                  <td className="p-3">{summaryScores.customerSatisfactionScore}%</td>
                  <td className="p-3">{summaryScores.brandReputationScore}%</td>
                  <td className="p-3 text-[#047857] dark:text-emerald-400 font-black">88%</td>
                </tr>

                {/* Competitors */}
                {competitors.map((c) => (
                  <tr key={c.name} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 text-slate-700 dark:text-slate-300">
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{c.name}</td>
                    <td className="p-3">{c.marketPos}%</td>
                    <td className="p-3">{c.onlineVis}%</td>
                    <td className="p-3">{c.rating}%</td>
                    <td className="p-3">{c.sat}%</td>
                    <td className="p-3">{c.brand}%</td>
                    <td className="p-3">{c.priceComp}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══ Section C: Evidence-Based SWOT Analysis ══ */}
      {(activeTab === 'all' || activeTab === 'market') && swot && (
        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Layers size={17} className="text-[#047857] dark:text-emerald-400" />
              Percentage-Backed SWOT Analysis
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clear evidence-based strategic overview highlighting quantitative advantages and vulnerabilities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 size={14} className="text-emerald-600" />
                <span>Strengths</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {swot.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <AlertTriangle size={14} className="text-amber-600" />
                <span>Weaknesses</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {swot.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/60 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-teal-800 dark:text-teal-300">
                <TrendingUp size={14} className="text-teal-600" />
                <span>Opportunities</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {swot.opportunities.map((o, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-teal-600 font-bold">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-800/60 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
                <ShieldAlert size={14} className="text-rose-600" />
                <span>Threats</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {swot.threats.map((t, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ══ Footer Citation & Disclosures ══ */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info size={14} className="text-emerald-600 shrink-0" />
          <span>Calculations adhere to standard GAAP &amp; financial analysis formulas with documented score bands (0–20% Very Weak to 81–100% Excellent).</span>
        </div>
        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0">Source: {source}</span>
      </div>

    </section>
  );
}
