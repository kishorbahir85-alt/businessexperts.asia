import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Rocket,
  Search,
  Sparkles,
  MapPin,
  Briefcase,
  AlertCircle,
  Users,
  DollarSign,
  Target,
  TrendingUp,
  X,
  ArrowRight
} from 'lucide-react';
import BusinessGrowthPlaybook from '../components/BusinessGrowthPlaybook';
import { validateBusinessInput } from '../utils/validator';

// Quick Global Inspiration Presets
const PRESETS = [
  { name: 'Tea & Snacks Kiosk', location: 'Pune, India', category: 'Food & Hospitality' },
  { name: 'Specialty Coffee Cafe', location: 'Tokyo, Japan', category: 'Food & Hospitality' },
  { name: 'IT Solutions & Software Company', location: 'London, UK', category: 'Technology & IT' },
  { name: 'B2B AI Automation Agency', location: 'San Francisco, USA', category: 'Technology & IT' },
  { name: 'Fashion & Apparel Retail Boutique', location: 'Berlin, Germany', category: 'Retail & Commerce' },
  { name: 'Doorstep Mobile Pet Spa & Grooming', location: 'Dubai, UAE', category: 'Pet Care & Services' }
];

export default function GrowBusiness() {
  const locationState = useLocation();

  // No default search or pre-filled outputs on load
  const [businessName, setBusinessName] = useState(() => {
    return locationState.state?.business || '';
  });

  const [businessLocation, setBusinessLocation] = useState(() => {
    return locationState.state?.location || '';
  });

  const [category, setCategory] = useState(() => {
    return locationState.state?.category || '';
  });

  const [searchError, setSearchError] = useState('');

  // Starts null so no output is shown until user searches
  const [appliedParams, setAppliedParams] = useState(() => {
    if (locationState.state?.business) {
      return {
        business: locationState.state.business.trim(),
        location: (locationState.state.location || '').trim(),
        category: locationState.state.category || ''
      };
    }
    return null;
  });

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    setSearchError('');

    const trimmedBiz = businessName.trim();
    const trimmedLoc = businessLocation.trim();

    if (!trimmedBiz) {
      setSearchError('Please enter a business idea to get tailored growth advice.');
      return;
    }

    const validation = validateBusinessInput(trimmedBiz, trimmedLoc || 'Global');
    if (!validation.valid && validation.error.toLowerCase().includes('business idea')) {
      setSearchError(validation.error);
      return;
    }

    setAppliedParams({
      business: trimmedBiz,
      location: trimmedLoc,
      category
    });
  };

  const handleSelectPreset = (preset) => {
    setSearchError('');
    setBusinessName(preset.name);
    setBusinessLocation(preset.location);
    setCategory(preset.category);

    setAppliedParams({
      business: preset.name,
      location: preset.location,
      category: preset.category
    });
  };

  const handleResetSearch = () => {
    setBusinessName('');
    setBusinessLocation('');
    setCategory('');
    setSearchError('');
    setAppliedParams(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#060b17] py-6 sm:py-8 px-3 sm:px-6 lg:px-8 text-left transition-colors">
      <div className="max-w-5xl mx-auto space-y-5">

        {/* ══ Modern Clean Banner & Global Search Bar ══ */}
        <div className="p-5 sm:p-6 lg:p-7 rounded-3xl bg-gradient-to-br from-[#061c16] via-[#047857] to-[#064e3b] text-white space-y-4 sm:space-y-5 shadow-xl shadow-[#047857]/20 relative overflow-hidden">
          
          {/* Subtle Background Glow Elements */}
          <div className="absolute -top-16 -right-16 w-56 h-56 bg-emerald-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-1 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-emerald-200 text-[11px] font-bold tracking-wide uppercase">
              <Sparkles size={12} className="text-emerald-300" />
              Strategic Growth Advisor
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
              How to Grow Your Business
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 font-medium max-w-xl leading-relaxed">
              Get 8 clean, practical, and highly relevant growth tips tailored specifically to your business type and location.
            </p>
          </div>

          {/* Clean, Floating Search Form */}
          <form onSubmit={handleSearch} className="bg-white dark:bg-slate-900 p-1.5 sm:p-2 rounded-2xl shadow-xl shadow-black/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 relative z-10">
            <div className="flex-1 flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/70 rounded-xl px-3.5 h-11 sm:h-12 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 transition">
              <Briefcase size={16} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter any business (e.g. Tea Stall, Cafe, Salon, Apparel, IT Services)"
                className="w-full bg-transparent text-xs sm:text-sm font-semibold focus:outline-none placeholder-slate-400 text-slate-900 dark:text-white"
                required
              />
              {businessName && (
                <button
                  type="button"
                  onClick={() => setBusinessName('')}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  title="Clear input"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="sm:w-56 md:w-64 flex items-center gap-2.5 bg-slate-50 dark:bg-slate-950/70 rounded-xl px-3.5 h-11 sm:h-12 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-500/20 transition">
              <MapPin size={16} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
              <input
                type="text"
                value={businessLocation}
                onChange={(e) => setBusinessLocation(e.target.value)}
                placeholder="City / Country (e.g. Pune, London)"
                className="w-full bg-transparent text-xs sm:text-sm font-semibold focus:outline-none placeholder-slate-400 text-slate-900 dark:text-white"
              />
              {businessLocation && (
                <button
                  type="button"
                  onClick={() => setBusinessLocation('')}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  title="Clear input"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="h-11 sm:h-12 px-6 rounded-xl bg-[#047857] hover:bg-emerald-800 active:scale-95 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition shadow-md cursor-pointer shrink-0 border-0"
            >
              <Search size={15} className="text-white" strokeWidth={2.5} />
              <span>Get Growth Tips</span>
            </button>
          </form>

          {searchError && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-100 text-xs font-semibold flex items-center gap-2 relative z-10">
              <AlertCircle size={15} className="text-rose-300 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {/* Preset Chips - Clean Wrapping & Accessible */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5 text-xs relative z-10">
            <span className="text-[11px] font-bold text-emerald-200/90 shrink-0 mr-1">Popular Ideas:</span>
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPreset(p)}
                className="px-2.5 sm:px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-white/15 text-emerald-100 hover:text-white text-[11px] font-semibold whitespace-nowrap transition cursor-pointer backdrop-blur-xs flex items-center gap-1.5"
              >
                <span>{p.name.split('&')[0].trim()}</span>
                <span className="text-emerald-300/80 text-[10px]">({p.location.split(',')[0].trim()})</span>
              </button>
            ))}
          </div>

        </div>

        {/* ══ CONDITIONAL OUTPUT: Empty State vs. Generated Growth Playbook ══ */}
        {!appliedParams ? (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 text-center space-y-5 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
              <Rocket size={28} />
            </div>

            <div className="space-y-1 max-w-lg mx-auto">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Search Any Business to Get Real Growth Tips
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                Type your business idea and location above, or click any popular suggestion to generate a tailor-made 8-step growth playbook.
              </p>
            </div>

            {/* 4 Strategy Pillars Preview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto pt-1 text-left">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
                <div className="size-7 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-xs">
                  <Users size={15} />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">[01] Get Customers</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Direct channels, footfall hacks, and B2B client acquisition tailored to your sector.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
                <div className="size-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-xs">
                  <DollarSign size={15} />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">[02] Increase Profit</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Margin expansion, high-value combo packaging, and supplier cost controls.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
                <div className="size-7 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-black text-xs">
                  <Target size={15} />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">[03] Keep Customers</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Prepaid memberships, loyalty loops, and stellar service that guarantees repeat visits.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5">
                <div className="size-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs">
                  <TrendingUp size={15} />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">[04] Scale Up</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Asset-light expansion, multi-location licensing, and corporate subscription contracts.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Displaying real-world growth playbook for: <strong className="text-slate-900 dark:text-white">{appliedParams.business}</strong> {appliedParams.location ? `in ${appliedParams.location}` : ''}
              </span>
              <button
                type="button"
                onClick={handleResetSearch}
                className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Search size={13} className="text-emerald-600 dark:text-emerald-400" />
                <span>New Search</span>
              </button>
            </div>

            {/* ══ Generated Business Growth Playbook ══ */}
            <BusinessGrowthPlaybook
              business={appliedParams.business}
              location={appliedParams.location}
              category={appliedParams.category}
              standalone={false}
              showSearch={false}
            />
          </div>
        )}

      </div>
    </div>
  );
}
