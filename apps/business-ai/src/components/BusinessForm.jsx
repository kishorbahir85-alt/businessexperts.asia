import React from "react";
import {
  BriefcaseBusiness, MapPin, IndianRupee, Rocket, Sparkles,
  BarChart3, ShieldCheck, TrendingUp, Loader2
} from "lucide-react";

function BusinessForm({ business, setBusiness, location, setLocation, budget, setBudget, loading, analyzeBusiness }) {
  return (
    <div className="space-y-5 max-w-full">
      
      {/* Compact Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#f0fdf4] dark:bg-[#06101e] border border-[#bbf7d0] dark:border-emerald-500/30 p-6 sm:p-7 text-[#061c16] dark:text-white transition-colors duration-200">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          <div className="lg:col-span-8 space-y-2.5 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dcfce7] dark:bg-emerald-500/20 border border-[#86efac] dark:border-emerald-400/30 text-[#065f46] dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} className="text-[#059669] dark:text-emerald-400" /> AI Business Intelligence
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#061c16] dark:text-white tracking-tight leading-snug">
              Validate your business idea <span className="text-[#047857] dark:text-emerald-400">before you invest.</span>
            </h1>

            <p className="text-sm text-[#334155] dark:text-slate-300 max-w-2xl leading-relaxed font-normal">
              Enter any business concept, target location, and available budget for a transparent feasibility score, unit economics, and local market analysis.
            </p>
          </div>

          {/* Aligned Key Metrics Strip */}
          <div className="lg:col-span-4 grid grid-cols-3 divide-x divide-[#bbf7d0] dark:divide-slate-700 py-3 px-2 rounded-xl bg-white dark:bg-slate-900/90 border border-[#bbf7d0] dark:border-slate-700/80 text-center">
            <div className="space-y-1 px-2">
              <BarChart3 size={18} className="mx-auto text-emerald-600 dark:text-emerald-400" />
              <div className="text-xl font-extrabold text-[#0f172a] dark:text-white leading-tight">7</div>
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Dimensions</div>
            </div>

            <div className="space-y-1 px-2">
              <ShieldCheck size={18} className="mx-auto text-emerald-600 dark:text-emerald-400" />
              <div className="text-xl font-extrabold text-[#0f172a] dark:text-white leading-tight">100</div>
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Score Pts</div>
            </div>

            <div className="space-y-1 px-2">
              <TrendingUp size={18} className="mx-auto text-emerald-600 dark:text-emerald-400" />
              <div className="text-xl font-extrabold text-[#0f172a] dark:text-white leading-tight">Live</div>
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Places API</div>
            </div>
          </div>

        </div>
      </section>

      {/* Structured Input Form */}
      <section className="p-6 sm:p-7 rounded-2xl bg-[#f0fdf4] dark:bg-[#0b1329] border border-[#bbf7d0] dark:border-slate-800 space-y-5 transition-colors duration-200">
        <div className="flex flex-wrap items-center justify-between gap-2 text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#047857] flex items-center justify-center text-white shrink-0">
              <Sparkles size={18} color="#ffffff" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#061c16] dark:text-white leading-tight">Analyze your business idea</h2>
              <p className="text-sm text-[#334155] dark:text-slate-300 font-normal mt-0.5">Use your real available budget — capital adequacy is evaluated separately from unit economics.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-4">
            <Field
              label="Business idea"
              icon={<BriefcaseBusiness size={17} className="text-[#047857]" />}
              value={business}
              onChange={setBusiness}
              placeholder="e.g. Tea Stall, EV Charging, AI Agency"
            />
          </div>

          <div className="lg:col-span-3">
            <Field
              label="Location"
              icon={<MapPin size={17} className="text-[#047857]" />}
              value={location}
              onChange={setLocation}
              placeholder="e.g. Hinjewadi, Pune"
            />
          </div>

          <div className="lg:col-span-3">
            <Field
              label="Available budget"
              icon={<IndianRupee size={17} className="text-[#047857]" />}
              value={budget}
              onChange={setBudget}
              placeholder="e.g. 50000"
              type="number"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              onClick={analyzeBusiness}
              disabled={loading}
              style={{ backgroundColor: '#047857', color: '#ffffff' }}
              className="w-full h-12 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer border-0"
            >
              {loading ? (
                <><Loader2 size={17} className="animate-spin" color="#ffffff" /> Analyzing...</>
              ) : (
                <><Rocket size={17} color="#ffffff" /> Analyze</>
              )}
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

function Field({ label, icon, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="space-y-1.5 text-left">
      <span className="text-xs font-bold uppercase tracking-wider text-[#065f46] dark:text-slate-200 block">{label}</span>
      <div className="relative flex items-center">
        <span className="absolute left-3.5 pointer-events-none">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full h-12 pl-10 pr-3.5 rounded-xl bg-white dark:bg-slate-950 border border-[#bbf7d0] dark:border-slate-700 text-[#061c16] dark:text-white text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none transition font-medium placeholder:text-slate-400"
          min={type === "number" ? "1" : undefined}
        />
      </div>
    </div>
  );
}

export default BusinessForm;
