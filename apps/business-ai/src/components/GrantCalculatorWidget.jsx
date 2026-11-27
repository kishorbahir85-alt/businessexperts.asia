import React, { useState } from 'react';
import { Landmark, Award, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../utils/geoCurrency';

export default function GrantCalculatorWidget({
  investment = 500000,
  category = "Food & Beverage",
  country = "India",
  currencySymbol = "₹",
  isInternational = false,
  defaultSchemes = [],
  governmentSchemeName = "PMEGP & Govt. Scheme Grant Eligibility"
}) {
  const inv = Number(investment || 500000);
  
  const [applicantCategory, setApplicantCategory] = useState('Special');
  const [locationType, setLocationType] = useState('Urban');

  // Subsidy calculation logic:
  let subsidyPercent = 15;
  let ownContributionPercent = 10;
  let grantTitle = "Estimated Govt. Subsidy Grant";
  let grantSubtitle = "Non-refundable KVIC PMEGP Margin Money";
  let loanTitle = "Required Bank Loan";
  let loanSubtitle = "Sanctioned by Public Sector Banks";
  let schemeBadge = `${subsidyPercent}% Govt Subsidy`;

  if (isInternational) {
    if (country === "United States") {
      subsidyPercent = applicantCategory === 'Special' ? 85 : 75; // SBA 7(a) guarantee coverage
      ownContributionPercent = applicantCategory === 'Special' ? 10 : 20;
      grantTitle = "SBA Federal Loan Guarantee (75-85%)";
      grantSubtitle = "US Small Business Administration Guarantees to Lenders";
      loanTitle = "Direct Bank Financing Portion";
      loanSubtitle = "SBA Preferred Lenders (Live Oak, Chase, BoA)";
      schemeBadge = `${subsidyPercent}% SBA Guarantee`;
    } else if (country === "United Kingdom") {
      subsidyPercent = 25;
      ownContributionPercent = 15;
      grantTitle = "British Business Bank Start Up Loan";
      grantSubtitle = "Government-backed fixed 6% p.a. unsecured funding";
      loanTitle = "Commercial Partner Loan";
      loanSubtitle = "Supported by High Street British Banks";
      schemeBadge = "Fixed 6% Funding";
    } else if (country === "United Arab Emirates") {
      subsidyPercent = applicantCategory === 'Special' ? 40 : 20;
      ownContributionPercent = 10;
      grantTitle = "Dubai SME / Khalifa Fund Facilitation";
      grantSubtitle = "Government seed support and 5-year fee waivers";
      loanTitle = "Emirates Development Bank Facility";
      loanSubtitle = "Competitive SME finance from EDB / FAB";
      schemeBadge = "Dubai SME Eligible";
    } else {
      subsidyPercent = applicantCategory === 'Special' ? 30 : 20;
      ownContributionPercent = 15;
      grantTitle = "National SME Support & Incentive";
      grantSubtitle = `${country} SME Development Administration Support`;
      loanTitle = "Commercial Lending Facility";
      loanSubtitle = "Regulated National Financial Institutions";
      schemeBadge = "National SME Scheme";
    }
  } else {
    // India KVIC PMEGP standard rules:
    const isSpecial = applicantCategory === 'Special';
    const isRural = locationType === 'Rural';
    if (!isSpecial && !isRural) subsidyPercent = 15;
    if (!isSpecial && isRural) subsidyPercent = 25;
    if (isSpecial && !isRural) subsidyPercent = 25;
    if (isSpecial && isRural) subsidyPercent = 35;
    ownContributionPercent = isSpecial ? 5 : 10;
    schemeBadge = `${subsidyPercent}% Govt Subsidy`;
  }

  const eligibleCost = inv;
  const grantAmount = Math.round(eligibleCost * (subsidyPercent / 100));
  const ownContributionAmount = Math.round(eligibleCost * (ownContributionPercent / 100));
  const bankLoanAmount = Math.max(0, eligibleCost - grantAmount - ownContributionAmount);

  // Default regional schemes
  const centralSchemes = isInternational && defaultSchemes && defaultSchemes.length > 0
    ? defaultSchemes
    : [
        "MUDRA Tarun Loan: Up to ₹10 Lakhs Collateral-Free",
        "CGTMSE Credit Guarantee Coverage (Up to 85% cover)"
      ];

  return (
    <section className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 space-y-6 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Landmark size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
              {isInternational ? `${country.toUpperCase()} SME FINANCING ENGINE` : "MSME SUBSIDY CALCULATOR"}
            </span>
            <h3 className="text-lg font-black text-[#0f172a] dark:text-white">
              {governmentSchemeName || "Government Scheme Grant Eligibility"}
            </h3>
          </div>
        </div>
        <span className="text-xs font-black text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-500/20">
          {schemeBadge}
        </span>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Applicant Classification
          </label>
          <select
            value={applicantCategory}
            onChange={e => setApplicantCategory(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-[#0f172a] dark:text-white text-xs font-bold outline-none focus:border-amber-500 transition"
          >
            {isInternational ? (
              <>
                <option value="Special">Priority Founder (Women / Veteran / Innovative SME)</option>
                <option value="General">Standard Commercial Enterprise</option>
              </>
            ) : (
              <>
                <option value="Special">Special Category (Women / SC / ST / OBC / Ex-Serviceman - 25-35%)</option>
                <option value="General">General Category (15-25%)</option>
              </>
            )}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Location Zone
          </label>
          <select
            value={locationType}
            onChange={e => setLocationType(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-[#0f172a] dark:text-white text-xs font-bold outline-none focus:border-amber-500 transition"
          >
            <option value="Urban">Urban / Metro Hub</option>
            <option value="Rural">Regional / Semi-Urban Zone</option>
          </select>
        </div>
      </div>

      {/* Calculation Results Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-1">
          <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
            {grantTitle}
          </span>
          <span className="text-xl font-black text-amber-600 dark:text-amber-400">
            {formatCurrency(grantAmount, currencySymbol)}
          </span>
          <span className="text-[11px] text-amber-700/80 dark:text-amber-300/80 block">
            {grantSubtitle}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 space-y-1">
          <span className="text-[10px] font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wider block">
            {loanTitle}
          </span>
          <span className="text-xl font-black text-indigo-600 dark:text-indigo-300">
            {formatCurrency(bankLoanAmount, currencySymbol)}
          </span>
          <span className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 block">
            {loanSubtitle}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-1">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
            Promoter Contribution ({ownContributionPercent}%)
          </span>
          <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(ownContributionAmount, currencySymbol)}
          </span>
          <span className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 block">
            Your personal founder equity
          </span>
        </div>
      </div>

      {/* Additional Scheme Highlights */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
        <span className="font-bold text-[#0f172a] dark:text-white flex items-center gap-1.5">
          <Award size={15} className="text-amber-500" /> Applicable Regional Government Support:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 dark:text-slate-400 font-medium">
          {centralSchemes.map((scheme, i) => (
            <div key={i} className="flex items-center gap-2">
              <CheckCircle2 size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{scheme}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
