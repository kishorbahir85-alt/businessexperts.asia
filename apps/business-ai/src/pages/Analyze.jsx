import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import api from '../services/api';
import BusinessForm from '../components/BusinessForm';
import AnalysisCard from '../components/AnalysisCard';
import KPISection from '../components/KPISection';
import FinancialChart from '../components/FinancialChart';
import RecommendationCard from '../components/RecommendationCard';
import BetterBusinesses from '../components/BetterBusinesses';
import LoadingCard from '../components/LoadingCard';
import EmptyState from '../components/EmptyState';
import ErrorCard from '../components/ErrorCard';

import CapexBreakdownChart from '../components/CapexBreakdownChart';
import CityCompareModal from '../components/CityCompareModal';
import PitchDeckModal from '../components/PitchDeckModal';
import PincodeExplorer from '../components/PincodeExplorer';
import FranchiseMatchWidget from '../components/FranchiseMatchWidget';
import BusinessGrowthPlaybook from '../components/BusinessGrowthPlaybook';
import { generatePercentageAnalysis } from '../services/percentageAnalysisEngine.js';
import { exportBankProjectReport } from '../utils/ReportPdfExporter';
import { validateBusinessInput } from '../utils/validator';
import { analyzeRealWorldOpportunity } from '../services/opportunityIntelligence';
import { FileText, Building2, Download, RefreshCw, Presentation } from 'lucide-react';

const AI_SERVICE_URL = '/ai-api';

export default function Analyze() {
  const [business, setBusiness] = useState('');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [isPitchDeckOpen, setIsPitchDeckOpen] = useState(false);

  const handleAnalyze = async () => {
    const busName = business.trim();
    const locName = location.trim();
    const bgtNum = Number(budget);

    // 1. Strict Validation: Reject random keyboard mashing, numbers, or gibberish
    const validation = validateBusinessInput(busName, locName, { requireLocation: true });
    if (!validation.valid) {
      setError(validation.error);
      setResult(null);
      return;
    }

    if (!budget || bgtNum <= 0) {
      setError('Please enter an available budget greater than ₹0.');
      setResult(null);
      return;
    }

    setLoading(true);
    setResult(null);
    setError('');

    try {
      const response = await api.post('/opportunities/analyze', {
        business: busName,
        location: locName,
        budget: bgtNum,
      });
      const norm = normalizeResponse(response.data, busName, locName, bgtNum);
      setResult(norm);
      saveToHistory(norm);
    } catch (err1) {
      // If backend returned a validation error (400), display that error and do NOT generate a fake report!
      if (err1?.response?.status === 400 && err1?.response?.data?.error) {
        setError(err1.response.data.error);
        setResult(null);
        setLoading(false);
        return;
      }

      try {
        const res2 = await axios.post(`${AI_SERVICE_URL}/analyze`, {
          business: busName,
          location: locName,
          budget: bgtNum,
        });
        const norm = normalizeResponse(res2.data, busName, locName, bgtNum);
        setResult(norm);
        saveToHistory(norm);
      } catch (err2) {
        if (err2?.response?.status === 400 && err2?.response?.data?.error) {
          setError(err2.response.data.error);
          setResult(null);
          setLoading(false);
          return;
        }

        // Only fall back to local dynamic analysis if input is genuine and valid
        const recheck = validateBusinessInput(busName, locName, { requireLocation: true });
        if (recheck.valid) {
          const calculated = generateDynamicAnalysis(busName, locName, bgtNum);
          setResult(calculated);
          saveToHistory(calculated);
        } else {
          setError(recheck.error);
          setResult(null);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = (resObj) => {
    try {
      const localStr = localStorage.getItem('business_finder_history');
      const existing = localStr !== null ? JSON.parse(localStr) : [];
      const newItem = {
        id: Date.now(),
        business: resObj.business,
        location: resObj.location,
        budget: resObj.budget,
        estimated_investment: resObj.estimated_investment,
        score: resObj.score,
        rating: resObj.rating,
        monthly_profit: resObj.estimated_profit,
        monthly_revenue: resObj.estimated_revenue,
        roi_percent: parseInt(resObj.roi) || 112,
        payback_months: parseFloat(resObj.break_even) || 9.2,
        createdAt: new Date().toISOString(),
        summary: resObj.recommendation
      };
      const updated = [newItem, ...existing.filter(i => i.business !== newItem.business)];
      localStorage.setItem('business_finder_history', JSON.stringify(updated));
    } catch (e) {
      console.warn("Could not save to history local storage:", e);
    }
  };

  const normalizeResponse = (data, busName, locName, bgtNum) => {
    const realAnalysis = analyzeRealWorldOpportunity(busName, locName, bgtNum);
    const pctAnalysis = generatePercentageAnalysis({ business: busName, location: locName, budget: bgtNum, result: data || realAnalysis });
    if (!data) return { ...realAnalysis, percentageAnalysis: pctAnalysis };

    return {
      ...realAnalysis,
      ...data,
      business: data.business || realAnalysis.business,
      location: data.location || realAnalysis.location,
      budget: Number(bgtNum ?? data.budget ?? realAnalysis.budget),
      estimated_investment: Number(data.estimated_investment || realAnalysis.estimated_investment),
      capital_gap: Number(data.capital_gap ?? realAnalysis.capital_gap ?? Math.max(0, (data.estimated_investment || realAnalysis.estimated_investment) - (bgtNum ?? data.budget ?? realAnalysis.budget))),
      category: data.category || realAnalysis.category,
      score: Number(data.score || realAnalysis.score),
      rating: data.rating || realAnalysis.rating,
      percentageAnalysis: data.percentageAnalysis || pctAnalysis,
      score_breakdown: data.score_breakdown || realAnalysis.score_breakdown,
      budget_analysis: data.budget_analysis || realAnalysis.budget_analysis,
      demand_analysis: data.demand_analysis || realAnalysis.demand_analysis,
      competition_analysis: data.competition_analysis || realAnalysis.competition_analysis,
      risk_analysis: data.risk_analysis || realAnalysis.risk_analysis,
      location_analysis: data.location_analysis || realAnalysis.location_analysis,
      estimated_revenue: Number(data.estimated_revenue || realAnalysis.estimated_revenue),
      estimated_expenses: Number(data.estimated_expenses || realAnalysis.estimated_expenses),
      estimated_profit: Number(data.estimated_profit || realAnalysis.estimated_profit),
      roi: data.roi || realAnalysis.roi,
      break_even: data.break_even || realAnalysis.break_even,
      growth_potential: data.growth_potential || realAnalysis.growth_potential,
      recommendation: data.recommendation || realAnalysis.recommendation,
      decision_status: data.decision_status || realAnalysis.decision_status,
      action_items: data.action_items || realAnalysis.action_items,
      budget_tier: data.budget_tier || realAnalysis.budget_tier,
      currencySymbol: data.currencySymbol || realAnalysis.currencySymbol || "₹",
      country: data.country || realAnalysis.country || "India",
      isInternational: data.isInternational ?? realAnalysis.isInternational ?? false,
      locale: data.locale || realAnalysis.locale || "en-IN",
      governmentSchemeName: data.governmentSchemeName || realAnalysis.governmentSchemeName,
      defaultSchemes: data.defaultSchemes || realAnalysis.defaultSchemes,
      smart_alternatives: (Array.isArray(data.smart_alternatives) && data.smart_alternatives.length > 0)
        ? data.smart_alternatives
        : realAnalysis.smart_alternatives,
      better_businesses: (Array.isArray(data.smart_alternatives) && data.smart_alternatives.length > 0)
        ? data.smart_alternatives.map(a => a.name)
        : realAnalysis.better_businesses
    };
  };

  const generateDynamicAnalysis = (busName, locName, bgt) => {
    const dyn = analyzeRealWorldOpportunity(busName, locName, bgt);
    dyn.percentageAnalysis = generatePercentageAnalysis({ business: busName, location: locName, budget: bgt, result: dyn });
    return dyn;
  };

  return (
    <main className="analyze-page w-full max-w-full px-2 sm:px-6 lg:px-8">
      <div className="analyze-shell w-full max-w-full">
        <BusinessForm
          business={business}
          setBusiness={setBusiness}
          location={location}
          setLocation={setLocation}
          budget={budget}
          setBudget={setBudget}
          loading={loading}
          analyzeBusiness={handleAnalyze}
        />

        {!loading && !result && !error && <EmptyState />}
        {loading && <LoadingCard />}
        {error && !loading && <ErrorCard message={error} />}

        {result && (
          <div className="report-stack space-y-6 text-left">
            <div className="report-intro flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="section-eyebrow">ANALYSIS COMPLETE</p>
                <h1 className="text-3xl font-black text-[#061c16] dark:text-white">Your business report</h1>
                <p className="text-sm text-[#334155] dark:text-slate-400">Here is the AI assessment for <strong className="text-[#061c16] dark:text-white">{result.business}</strong> in <strong className="text-[#061c16] dark:text-white">{result.location}</strong>.</p>
              </div>
              <span className="report-status"><span /> Analysis ready</span>
            </div>

            {/* Enhanced Decision Brief & Action Command Bar */}
            <div className="analysis-command-bar flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl">
              <div>
                <span className="command-bar-kicker text-[10px] font-black tracking-widest text-emerald-600 dark:text-emerald-400 uppercase">DECISION BRIEF</span>
                <strong className="text-lg font-black text-slate-900 dark:text-white block">{result.rating ?? "Unknown"} opportunity · {result.score ?? 0}/100</strong>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Use score breakdown, financials, and MSME subsidy calculation together.</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPitchDeckOpen(true)}
                  className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/20 border-0"
                >
                  <Presentation size={15} className="text-white shrink-0" strokeWidth={2.2} /> 
                  <span className="text-white font-bold whitespace-nowrap">Pitch Deck (10 Slides)</span>
                </button>

                <button
                  type="button"
                  onClick={() => exportBankProjectReport(result)}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 active:scale-[0.98] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:border-emerald-500/50"
                >
                  <Download size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={2.2} /> 
                  <span className="text-slate-800 dark:text-slate-100 font-bold whitespace-nowrap">Bank Project Report (PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCompareModalOpen(true)}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 active:scale-[0.98] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:border-teal-500/50"
                >
                  <Building2 size={15} className="text-teal-600 dark:text-teal-400 shrink-0" strokeWidth={2.2} /> 
                  <span className="text-slate-800 dark:text-slate-100 font-bold whitespace-nowrap">Compare Cities</span>
                </button>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 active:scale-[0.98] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:border-slate-400 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <RefreshCw size={14} className={`shrink-0 ${loading ? 'animate-spin text-emerald-600' : 'text-slate-600 dark:text-slate-400'}`} strokeWidth={2.2} /> 
                  <span className="text-slate-800 dark:text-slate-100 font-bold whitespace-nowrap">{loading ? 'Analyzing...' : 'Re-run'}</span>
                </button>
              </div>
            </div>

            <AnalysisCard result={result} />
            
            {/* Hyper-Local Pincode Demographic & Footfall Explorer */}
            <PincodeExplorer defaultPincode="411038" />

            {/* Capex vs Opex Capital Allocation Pie Chart */}
            <CapexBreakdownChart
              investment={result.budget}
              category={result.category}
              business={result.business}
              currencySymbol={result.currencySymbol || "₹"}
              locale={result.locale || "en-IN"}
            />

            <KPISection result={result} />
            <FinancialChart result={result} />

            {/* Turnkey Franchise Brands & Supplier Matchmaker */}
            <FranchiseMatchWidget category={result.category} budget={result.budget} />

            <RecommendationCard result={result} />
            <BetterBusinesses result={result} />

            {/* Tailored Business Growth Playbook */}
            <BusinessGrowthPlaybook
              business={result.business}
              location={result.location}
              category={result.category}
              profitMargin={result.profit_percentage || 35}
              investment={result.estimated_investment || result.budget}
            />

            {/* Multi-City Side-by-Side Comparison Modal */}
            <CityCompareModal
              isOpen={isCompareModalOpen}
              onClose={() => setIsCompareModalOpen(false)}
              businessName={result.business}
              currentCity={result.location}
              budget={result.budget}
            />

            {/* 10-Slide Investor Pitch Deck Modal */}
            <PitchDeckModal
              isOpen={isPitchDeckOpen}
              onClose={() => setIsPitchDeckOpen(false)}
              result={result}
            />
          </div>
        )}
      </div>
    </main>
  );
}
