import React, { useState } from 'react';
import {
  Building2,
  X,
  MapPin,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Plus,
  AlertCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { parseLocationAndCurrency, formatCurrency } from '../utils/geoCurrency';
import { getCityMultiplier, classifyBusinessDomain, DOMAIN_BENCHMARKS } from '../services/opportunityIntelligence';

const REAL_INDIAN_CITIES = [
  {
    city: 'Pune',
    state: 'Maharashtra',
    tier: 'Tier 2 Hub',
    rentIndex: '₹25k–₹45k/mo',
    score: 89,
    roiMultiplier: 1.15,
    payback: '9.0 mos',
    demand: 'Very High',
    recommendation: 'Large student and IT crowd with good daily footfall and manageable shop rents.'
  },
  {
    city: 'Mumbai',
    state: 'Maharashtra',
    tier: 'Tier 1 Metro',
    rentIndex: '₹60k–₹120k/mo',
    score: 82,
    roiMultiplier: 0.92,
    payback: '12.0 mos',
    demand: 'Extremely High',
    recommendation: 'Huge customer volume and sales, but shop rent and upfront deposits are higher.'
  },
  {
    city: 'Bangalore',
    state: 'Karnataka',
    tier: 'Tier 1 Metro',
    rentIndex: '₹40k–₹70k/mo',
    score: 91,
    roiMultiplier: 1.22,
    payback: '8.5 mos',
    demand: 'Very High',
    recommendation: 'High-spending tech professionals with strong demand for quality and branded stores.'
  },
  {
    city: 'Hyderabad',
    state: 'Telangana',
    tier: 'Tier 1 Metro',
    rentIndex: '₹30k–₹55k/mo',
    score: 90,
    roiMultiplier: 1.18,
    payback: '8.8 mos',
    demand: 'Very High',
    recommendation: 'Fast-growing tech corridor with lower commercial operating costs than Mumbai.'
  },
  {
    city: 'Delhi NCR',
    state: 'Delhi NCR',
    tier: 'Tier 1 Metro',
    rentIndex: '₹50k–₹90k/mo',
    score: 84,
    roiMultiplier: 1.05,
    payback: '10.5 mos',
    demand: 'Extremely High',
    recommendation: 'Heavy footfall across major shopping markets and commercial office hubs.'
  },
  {
    city: 'Ahmedabad',
    state: 'Gujarat',
    tier: 'Tier 2 Hub',
    rentIndex: '₹20k–₹35k/mo',
    score: 87,
    roiMultiplier: 1.14,
    payback: '9.2 mos',
    demand: 'High',
    recommendation: 'Strong local business culture with attractive state government subsidies.'
  },
  {
    city: 'Jaipur',
    state: 'Rajasthan',
    tier: 'Tier 2 Hub',
    rentIndex: '₹18k–₹30k/mo',
    score: 85,
    roiMultiplier: 1.10,
    payback: '9.5 mos',
    demand: 'High',
    recommendation: 'Steady year-round flow of domestic and foreign tourists supporting retail and dining.'
  },
  {
    city: 'Chennai',
    state: 'Tamil Nadu',
    tier: 'Tier 1 Metro',
    rentIndex: '₹30k–₹50k/mo',
    score: 86,
    roiMultiplier: 1.08,
    payback: '9.8 mos',
    demand: 'High',
    recommendation: 'Busy commercial corridors with loyal, repeat neighborhood customers.'
  },
  {
    city: 'Kolkata',
    state: 'West Bengal',
    tier: 'Tier 1 Metro',
    rentIndex: '₹22k–₹40k/mo',
    score: 83,
    roiMultiplier: 1.04,
    payback: '10.2 mos',
    demand: 'High',
    recommendation: 'Affordable commercial rents with very dense residential neighborhood traffic.'
  },
  {
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    tier: 'Tier 2 Hub',
    rentIndex: '₹15k–₹28k/mo',
    score: 86,
    roiMultiplier: 1.16,
    payback: '8.9 mos',
    demand: 'High',
    recommendation: 'Rapidly growing city with low competition for quality modern retail and food.'
  },
  {
    city: 'Nagpur',
    state: 'Maharashtra',
    tier: 'Tier 2 Hub',
    rentIndex: '₹15k–₹25k/mo',
    score: 84,
    roiMultiplier: 1.12,
    payback: '9.4 mos',
    demand: 'Moderate-High',
    recommendation: 'Central transport hub with low starting overhead and government subsidy benefits.'
  },
  {
    city: 'Surat',
    state: 'Gujarat',
    tier: 'Tier 2 Hub',
    rentIndex: '₹20k–₹32k/mo',
    score: 88,
    roiMultiplier: 1.15,
    payback: '9.0 mos',
    demand: 'High',
    recommendation: 'High spending families with active local markets and strong purchasing power.'
  },
  {
    city: 'Indore',
    state: 'Madhya Pradesh',
    tier: 'Tier 2 Hub',
    rentIndex: '₹16k–₹28k/mo',
    score: 87,
    roiMultiplier: 1.13,
    payback: '9.1 mos',
    demand: 'High',
    recommendation: 'Clean, booming city with a celebrated food culture and thriving student crowd.'
  },
  {
    city: 'Chandigarh',
    state: 'Punjab/Haryana',
    tier: 'Tier 2 Hub',
    rentIndex: '₹25k–₹45k/mo',
    score: 88,
    roiMultiplier: 1.14,
    payback: '9.0 mos',
    demand: 'High',
    recommendation: 'Planned shopping sectors with high per-family purchasing power.'
  }
];

const REAL_GLOBAL_CITIES = [
  // US
  { city: 'New York', state: 'NY, USA', tier: 'Global Financial Hub', rentIndex: '$4.5k–$9.5k/mo', score: 86, roiMultiplier: 1.05, payback: '11.0 mos', demand: 'Extremely High', recommendation: 'Massive footfall and purchasing power; requires disciplined overhead management.' },
  { city: 'Los Angeles', state: 'CA, USA', tier: 'Major Metro Hub', rentIndex: '$3.5k–$7.5k/mo', score: 84, roiMultiplier: 1.02, payback: '11.5 mos', demand: 'Very High', recommendation: 'Diverse high-spending customer base with strong demand for specialty concepts.' },
  { city: 'Chicago', state: 'IL, USA', tier: 'Commercial Core Hub', rentIndex: '$2.8k–$5.5k/mo', score: 88, roiMultiplier: 1.14, payback: '9.2 mos', demand: 'High', recommendation: 'Established commercial corridors with lower overhead than coastal metros.' },
  { city: 'Austin', state: 'TX, USA', tier: 'High-Growth Tech Hub', rentIndex: '$2.5k–$5.0k/mo', score: 92, roiMultiplier: 1.25, payback: '8.2 mos', demand: 'Very High', recommendation: 'Rapidly growing tech population with high disposable income and business-friendly taxes.' },
  { city: 'Miami', state: 'FL, USA', tier: 'International Gateway', rentIndex: '$3.2k–$6.5k/mo', score: 87, roiMultiplier: 1.12, payback: '9.5 mos', demand: 'High', recommendation: 'Strong tourism and international wealth inflow supporting hospitality and retail.' },
  // UK
  { city: 'London', state: 'Greater London, UK', tier: 'Global Capital Hub', rentIndex: '£3.5k–£8.0k/mo', score: 85, roiMultiplier: 1.04, payback: '11.2 mos', demand: 'Extremely High', recommendation: 'Premier global market with steady daily footfall and established transport links.' },
  { city: 'Manchester', state: 'Greater Manchester, UK', tier: 'Northern Powerhouse', rentIndex: '£1.8k–£3.8k/mo', score: 90, roiMultiplier: 1.18, payback: '8.8 mos', demand: 'Very High', recommendation: 'Vibrant student and young professional population with affordable commercial leases.' },
  { city: 'Birmingham', state: 'West Midlands, UK', tier: 'Regional Commercial Hub', rentIndex: '£1.5k–£3.2k/mo', score: 87, roiMultiplier: 1.15, payback: '9.1 mos', demand: 'High', recommendation: 'Central national transport connectivity with competitive operational overhead.' },
  // UAE & GCC
  { city: 'Dubai', state: 'Emirate of Dubai, UAE', tier: 'Global Business Hub', rentIndex: 'AED 8k–18k/mo', score: 91, roiMultiplier: 1.20, payback: '8.6 mos', demand: 'Very High', recommendation: 'Tax-free business environment, high consumer spending, and strong international tourism.' },
  { city: 'Abu Dhabi', state: 'Emirate of Abu Dhabi, UAE', tier: 'Capital Hub', rentIndex: 'AED 7k–15k/mo', score: 89, roiMultiplier: 1.16, payback: '9.0 mos', demand: 'High', recommendation: 'Substantial government support and high average household discretionary expenditure.' },
  { city: 'Sharjah', state: 'Emirate of Sharjah, UAE', tier: 'Industrial & Cultural Hub', rentIndex: 'AED 4k–9k/mo', score: 86, roiMultiplier: 1.14, payback: '9.3 mos', demand: 'High', recommendation: 'Cost-effective logistics and rental rates within close proximity to Dubai.' },
  // Canada & Australia & Singapore
  { city: 'Toronto', state: 'Ontario, Canada', tier: 'Commercial Capital', rentIndex: 'C$3.2k–$6.5k/mo', score: 87, roiMultiplier: 1.10, payback: '9.8 mos', demand: 'High', recommendation: 'Diverse demographic market with stable consumer demand and strong banking support.' },
  { city: 'Sydney', state: 'NSW, Australia', tier: 'Financial Gateway', rentIndex: 'A$3.5k–$7.0k/mo', score: 86, roiMultiplier: 1.08, payback: '10.0 mos', demand: 'High', recommendation: 'Affluent coastal market with high transaction sizes and established commercial footfall.' },
  { city: 'Singapore', state: 'Singapore', tier: 'Southeast Asia Gateway', rentIndex: 'S$4k–$9k/mo', score: 91, roiMultiplier: 1.18, payback: '8.9 mos', demand: 'Very High', recommendation: 'World-class infrastructure, high spending power, and transparent regulatory frameworks.' }
];

export default function CityCompareModal({
  isOpen,
  onClose,
  businessName = "Business Idea",
  currentCity = "Pune",
  budget = 500000
}) {
  const geo = parseLocationAndCurrency(currentCity);
  const isIntl = geo.isInternational;

  const getInitialCities = () => {
    if (isIntl) {
      if (geo.country === "United Kingdom") return [currentCity || 'London', 'Manchester', 'Birmingham'];
      if (geo.country === "United Arab Emirates") return [currentCity || 'Dubai', 'Abu Dhabi', 'Sharjah'];
      if (geo.country === "United States") return [currentCity || 'New York', 'Chicago', 'Austin'];
      if (geo.country === "Canada") return [currentCity || 'Toronto', 'Vancouver', 'Montreal'];
      if (geo.country === "Australia") return [currentCity || 'Sydney', 'Melbourne', 'Brisbane'];
      return [currentCity || 'London', 'New York', 'Dubai'];
    }
    return [currentCity || 'Pune', 'Mumbai', 'Bangalore'];
  };

  const [activeBiz, setActiveBiz] = useState(businessName || '');
  const [activeBudget, setActiveBudget] = useState(budget || 500000);
  const [selectedCities, setSelectedCities] = useState(getInitialCities);
  const [newCityInput, setNewCityInput] = useState('');
  const [cityError, setCityError] = useState('');

  React.useEffect(() => {
    if (businessName) setActiveBiz(businessName);
  }, [businessName]);

  React.useEffect(() => {
    if (budget) setActiveBudget(budget);
  }, [budget]);

  React.useEffect(() => {
    if (currentCity) {
      setSelectedCities((prev) => {
        const lower = currentCity.toLowerCase();
        const filtered = prev.filter(c => c.toLowerCase() !== lower);
        return [currentCity, ...filtered.slice(0, 2)];
      });
    }
  }, [currentCity]);

  if (!isOpen) return null;

  const bgt = Number(activeBudget || budget || 500000);

  const formatCityName = (str) => {
    return str.trim().replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const addCity = (cityName) => {
    setCityError('');
    if (!cityName || !cityName.trim()) return;

    const raw = cityName.trim();
    const clean = raw.toLowerCase();

    if (clean.length < 3) {
      setCityError('Please enter a valid city name.');
      return;
    }

    if (/^(.)\1+$/.test(clean) || clean === 'asdf' || clean === 'qwerty' || clean === 'xyz') {
      setCityError(`"${raw}" does not look like a real city name.`);
      return;
    }

    const allKnown = [...REAL_INDIAN_CITIES, ...REAL_GLOBAL_CITIES];
    const matchedCityObj = allKnown.find((c) => c.city.toLowerCase() === clean);
    const validCityName = matchedCityObj ? matchedCityObj.city : formatCityName(raw);

    if (selectedCities.map((c) => c.toLowerCase()).includes(clean)) {
      setCityError(`${validCityName} is already added in your comparison.`);
      return;
    }

    if (selectedCities.length >= 4) {
      setCityError('You can compare a maximum of 4 cities at a time.');
      return;
    }

    setSelectedCities((prev) => [...prev, validCityName]);
    setNewCityInput('');
  };

  const removeCity = (cityToRemove) => {
    if (selectedCities.length <= 2) {
      setCityError('Keep at least 2 cities to compare side by side.');
      return;
    }
    setSelectedCities((prev) => prev.filter((c) => c !== cityToRemove));
    setCityError('');
  };

  const getCityMetrics = (cityName) => {
    const allKnown = [...REAL_INDIAN_CITIES, ...REAL_GLOBAL_CITIES];
    const found = allKnown.find((c) => c.city.toLowerCase() === cityName.toLowerCase());

    const cityGeo = parseLocationAndCurrency(cityName);
    const { multiplier: cityMult, tier: cityTier } = getCityMultiplier(cityName);
    const domain = classifyBusinessDomain(activeBiz || businessName);
    const benchmark = DOMAIN_BENCHMARKS[domain] || DOMAIN_BENCHMARKS.general_custom;

    if (found) {
      const adjustedPayback = (benchmark.paybackMonths / (found.roiMultiplier || 1)).toFixed(1);
      return {
        ...found,
        payback: `${adjustedPayback} mos`
      };
    }

    const calculatedScore = Math.min(96, Math.max(72, Math.round(benchmark.feasibilityBase * cityMult)));
    const calculatedRoi = Number(cityMult.toFixed(2));
    const paybackMonths = (benchmark.paybackMonths / cityMult).toFixed(1);

    const rentStr = cityGeo.isInternational
      ? `${cityGeo.currencySymbol}${Math.round(2000 * cityMult)}–${cityGeo.currencySymbol}${Math.round(4500 * cityMult)}/mo`
      : `₹${Math.round(18 * cityMult)}k–₹${Math.round(35 * cityMult)}k/mo`;

    return {
      city: formatCityName(cityName),
      state: cityGeo.country || 'Commercial District',
      tier: cityTier || (calculatedScore >= 88 ? 'Prime Commercial Zone' : 'Developing Commercial Corridor'),
      rentIndex: rentStr,
      score: calculatedScore,
      roiMultiplier: calculatedRoi,
      payback: `${paybackMonths} mos`,
      demand: calculatedScore >= 88 ? 'Very High' : calculatedScore >= 80 ? 'High' : 'Moderate',
      recommendation: `Attractive commercial location with steady customer demand and viable operating ratios for ${benchmark.name || 'this business'}.`
    };
  };

  const quickCities = isIntl
    ? (geo.country === "United Kingdom"
        ? ['Manchester', 'Birmingham', 'Edinburgh', 'Leeds']
        : geo.country === "United Arab Emirates"
        ? ['Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah']
        : ['Chicago', 'Austin', 'Miami', 'Los Angeles', 'London', 'Dubai'])
    : ['Hyderabad', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Indore', 'Surat'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white dark:bg-[#0b1329] border border-slate-200 dark:border-slate-800 rounded-3xl max-w-5xl w-full p-5 sm:p-7 space-y-5 text-slate-900 dark:text-white shadow-2xl relative my-auto text-left transition-all">

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          title="Close comparison"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div className="space-y-1 pr-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#047857] dark:text-emerald-300 text-xs font-black uppercase tracking-wider">
            <Building2 size={12} />
            <span>City Feasibility Comparison</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Compare Cities for <span className="text-[#047857] dark:text-emerald-400">{activeBiz || businessName || 'Your Business Idea'}</span>
          </h2>

          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            See how rent, customer demand, and profit margins compare across cities for a {formatCurrency(bgt, geo.currencySymbol, geo.locale)} budget.
          </p>
        </div>

        {/* Add City Bar & Quick Suggestions */}
        <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white dark:bg-slate-950 rounded-xl px-3 h-10 border border-slate-200 dark:border-slate-700">
              <MapPin size={15} className="text-slate-400 shrink-0" />
              <input
                type="text"
                value={newCityInput}
                onChange={(e) => { setNewCityInput(e.target.value); setCityError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCity(newCityInput))}
                placeholder={isIntl ? "Type a city (e.g. Manchester, Austin, Dubai, Chicago)..." : "Type a city name (e.g. Hyderabad, Jaipur, Indore)..."}
                className="w-full bg-transparent text-xs font-semibold focus:outline-none placeholder-slate-400 text-slate-900 dark:text-white"
              />
            </div>

            <button
              onClick={() => addCity(newCityInput)}
              className="h-10 px-5 rounded-xl bg-[#047857] hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
            >
              <Plus size={15} />
              <span>Add City</span>
            </button>
          </div>

          {/* Quick Suggestions Chips */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs pt-0.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">Quick Add:</span>
            {quickCities.map((quickCity) => (
              <button
                key={quickCity}
                onClick={() => addCity(quickCity)}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold transition cursor-pointer"
              >
                + {quickCity}
              </button>
            ))}
          </div>

          {cityError && (
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0 text-rose-500" />
              <span>{cityError}</span>
            </div>
          )}
        </div>

        {/* City Comparison Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {selectedCities.map((cityName) => {
            const item = getCityMetrics(cityName);
            const domain = classifyBusinessDomain(activeBiz || businessName);
            const benchmark = DOMAIN_BENCHMARKS[domain] || DOMAIN_BENCHMARKS.general_custom;
            const baseMargin = benchmark.profitMargin || 35;
            const profitMarginPct = Math.round(Math.min(65, Math.max(12, baseMargin * (item.roiMultiplier || 1))));
            const isCurrent = item.city.toLowerCase() === (currentCity || '').toLowerCase();

            return (
              <div
                key={item.city}
                className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3.5 relative flex flex-col justify-between ${isCurrent
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500/60 shadow-sm ring-1 ring-emerald-500/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
              >
                {/* Remove button */}
                {selectedCities.length > 2 && (
                  <button
                    onClick={() => removeCity(item.city)}
                    className="absolute top-3.5 right-3.5 p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                    title="Remove city"
                  >
                    <X size={14} />
                  </button>
                )}

                <div className="space-y-3">
                  {/* City Title & Score Header */}
                  <div className="flex items-start justify-between pr-5">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                          {item.city}
                        </h3>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold">
                            Selected
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block mt-0.5">
                        {item.state} • {item.tier}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-baseline gap-0.5 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[#047857] dark:text-emerald-300 font-black text-sm">
                        <span>{item.score}</span>
                        <span className="text-[10px] font-medium text-slate-400">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Clean Metric Blocks (2x2 Grid) */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="p-2 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                        Est. Profit
                      </span>
                      <span className="text-xs sm:text-sm font-black text-[#047857] dark:text-emerald-400">
                        {profitMarginPct}%
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                        Demand
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-teal-700 dark:text-teal-400">
                        {item.demand}
                      </span>
                    </div>
  
                    <div className="p-2 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                        Payback
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-400">
                        {item.payback}
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                        Shop Rent
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                        {item.rentIndex}
                      </span>
                    </div>
                  </div>

                  {/* Recommendation Note */}
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal pt-1">
                    {item.recommendation}
                  </p>
                </div>

                {/* Card Footer: Viability Rating */}
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium text-[10px]">Market Fit:</span>
                  <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-50 dark:bg-emerald-950/50 text-[#047857] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {item.score >= 88 ? 'Prime Location' : 'Good Potential'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-500 dark:text-slate-400 text-[11px]">
            * Estimates account for local commercial shop rent, local purchasing habits, and street footfall.
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2 rounded-xl bg-[#047857] hover:bg-emerald-700 text-white font-bold text-xs transition shadow-xs cursor-pointer"
          >
            Done Comparing
          </button>
        </div>

      </div>
    </div>
  );
}
