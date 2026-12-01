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

        setError('Unable to reach the BusinessAI analysis server. Please ensure the backend service is running and try again.');
        setResult(null);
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
    const pctAnalysis = generatePercentageAnalysis({ business: busName, location: locName, budget: bgtNum, result: data });
    return {
      ...data,
      business: data.business || busName,
      location: data.location || locName,
      budget: Number(data.budget ?? bgtNum),
      percentageAnalysis: data.percentageAnalysis || pctAnalysis,
      currencySymbol: data.currencySymbol || "₹",
      country: data.country || "India",
      isInternational: data.isInternational ?? false,
      locale: data.locale || "en-IN",
    };
  };

  return (
    <main className="analyze-page w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="analyze-shell w-full max-w-full space-y-8">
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
          <div className="report-stack space-y-8 text-left">
            {/* Unified Report Header & Decision Command Bar */}
            <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-[#bbf7d0] dark:border-slate-800 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tracking-wider text-[#047857] dark:text-emerald-400 uppercase">Feasibility Report</span>
                    {result.feasibility_status && (
                      <span className="px-3 py-0.5 rounded-full bg-[#dcfce7] dark:bg-emerald-500/20 border border-[#86efac] dark:border-emerald-500/30 text-[#065f46] dark:text-emerald-300 text-xs font-bold">
                        {result.feasibility_status}
                      </span>
                    )}
                    <span className="px-3 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[#061c16] dark:text-white text-xs font-bold">
                      Score: {result.score ?? 0}/100 ({result.rating ?? "N/A"})
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#061c16] dark:text-white tracking-tight">
                    {result.business} <span className="font-normal text-slate-400">in</span> {result.location_resolution?.resolved_name || result.location}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPitchDeckOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#047857] hover:bg-[#065f46] active:scale-[0.98] text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border-0"
                  >
                    <Presentation size={15} className="text-white shrink-0" strokeWidth={2.2} /> 
                    <span className="text-white font-bold whitespace-nowrap">Pitch Deck</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => exportBankProjectReport(result)}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#f0fdf4] dark:hover:bg-slate-700/80 active:scale-[0.98] text-[#061c16] dark:text-slate-100 border border-[#bbf7d0] dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Download size={15} className="text-[#047857] dark:text-emerald-400 shrink-0" strokeWidth={2.2} /> 
                    <span className="font-bold whitespace-nowrap">Bank PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCompareModalOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#f0fdf4] dark:hover:bg-slate-700/80 active:scale-[0.98] text-[#061c16] dark:text-slate-100 border border-[#bbf7d0] dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Building2 size={15} className="text-teal-600 dark:text-teal-400 shrink-0" strokeWidth={2.2} /> 
                    <span className="font-bold whitespace-nowrap">Compare Cities</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-[#f0fdf4] dark:hover:bg-slate-700/80 active:scale-[0.98] text-[#061c16] dark:text-slate-100 border border-[#bbf7d0] dark:border-slate-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <RefreshCw size={15} className={`shrink-0 ${loading ? 'animate-spin text-[#047857]' : 'text-slate-600 dark:text-slate-400'}`} strokeWidth={2.2} /> 
                    <span className="font-bold whitespace-nowrap">{loading ? 'Analyzing...' : 'Re-run'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span>Use the 7-dimension score breakdown, percentage unit economics, and local competitor evidence together.</span>
                <span className="report-status"><span /> Analysis ready</span>
              </div>
            </div>

            {/* Clarification & Assumptions Transparency (shown when ambiguous or assumptions exist) */}
            {(result.is_ambiguous || (result.clarification_questions && result.clarification_questions.length > 0) || (result.assumptions_disclosure && result.assumptions_disclosure.length > 0)) && (
              <section className="p-5 rounded-3xl bg-[#f0fdf4] dark:bg-[#0b1329] border border-[#bbf7d0] dark:border-slate-800 space-y-3 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#065f46] dark:text-emerald-400">
                    {result.is_ambiguous ? 'CLARIFICATION & ASSUMPTIONS' : 'MODEL ASSUMPTIONS & TRANSPARENCY'}
                  </span>
                  {result.data_quality && (
                    <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-[#bbf7d0] dark:border-slate-700 text-[10px] font-black text-[#047857] dark:text-emerald-300">
                      Data Quality: {result.data_quality}
                    </span>
                  )}
                </div>
                {Array.isArray(result.clarification_questions) && result.clarification_questions.length > 0 && (
                  <div className="bg-white dark:bg-slate-900/80 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-3.5 space-y-1.5">
                    <div className="text-xs font-black text-amber-800 dark:text-amber-300">To refine this analysis, please clarify:</div>
                    <ul className="list-disc pl-5 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      {result.clarification_questions.map((q, i) => <li key={i}>{q}</li>)}
                    </ul>
                  </div>
                )}
                {Array.isArray(result.assumptions_disclosure) && result.assumptions_disclosure.length > 0 && (
                  <ul className="list-disc pl-5 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    {result.assumptions_disclosure.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                )}
              </section>
            )}

            <AnalysisCard result={result} />
            
            {/* Hyper-Local Pincode Demographic & Competitor Radar */}
            <PincodeExplorer result={result} />

            {/* Capex vs Opex Capital Allocation Pie Chart */}
            <CapexBreakdownChart
              result={result}
              investment={result.required_investment ?? result.budget}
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
              financialContext={{
                operating_profit: result.operating_profit,
                funding_gap: result.funding_gap
              }}
              marketContext={{
                competition_intensity: result.competition_indicators?.intensity
              }}
              profitMargin={result.profit_percentage ?? 0}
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
