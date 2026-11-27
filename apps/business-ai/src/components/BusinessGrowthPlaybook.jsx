import React, { useState, useEffect, useCallback } from 'react';
import {
  Rocket,
  Users,
  DollarSign,
  Target,
  Sparkles,
  MapPin,
  Check,
  Copy,
  TrendingUp,
  Briefcase
} from 'lucide-react';

const ICON_MAP = {
  acquisition: Users,
  sales: TrendingUp,
  retention: Target,
  marketing: Sparkles,
  profit: DollarSign,
  pricing: DollarSign,
  operations: Briefcase,
  local_opportunity: MapPin,
  growth: Rocket,
  expansion: Rocket
};

const COLOR_MAP = {
  acquisition: {
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
  },
  sales: {
    badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 border-teal-200 dark:border-teal-800',
    iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400'
  },
  retention: {
    badge: 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800',
    iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400'
  },
  marketing: {
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
  },
  profit: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  },
  pricing: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  },
  operations: {
    badge: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/50 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
    iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
  },
  local_opportunity: {
    badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 border-orange-200 dark:border-orange-800',
    iconBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400'
  },
  growth: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
  },
  expansion: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
  }
};

export default function BusinessGrowthPlaybook({
  business = "",
  location = "",
  category = "",
  standalone = false,
  playbookData = null
}) {
  const cleanBiz = (business || "").trim() || "Your Business";
  const cleanLoc = (location || "").trim();
  const isGenericLoc = !cleanLoc || /^(global|worldwide|your city|target city|anywhere|n\/a|none)$/i.test(cleanLoc);
  const validLoc = isGenericLoc ? "" : cleanLoc;

  const [data, setData] = useState(playbookData);
  const [loading, setLoading] = useState(!playbookData);
  const [copied, setCopied] = useState(false);

  const fetchTips = useCallback(async (targetBiz, targetLoc) => {
    if (!targetBiz) return;

    setLoading(true);

    try {
      const response = await fetch('/ai-api/growth-playbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: targetBiz,
          location: targetLoc,
          category
        })
      });

      if (response.ok) {
        const res = await response.json();
        if (res.ok && res.data && res.data.tips && res.data.tips.length >= 8) {
          setData(res.data);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not fetch remote growth tips, using smart local engine:", e);
    }

    // High quality deterministic fallback
    setData(buildLocalFallbackTips(targetBiz, targetLoc, category));
    setLoading(false);
  }, [category]);

  useEffect(() => {
    if (playbookData && playbookData.tips && playbookData.tips.length >= 8) {
      setData(playbookData);
      setLoading(false);
      return;
    }

    fetchTips(cleanBiz, validLoc);
  }, [cleanBiz, validLoc, playbookData, fetchTips]);

  const handleCopy = () => {
    if (!data || !data.tips) return;
    const locText = validLoc ? ` (${validLoc})` : '';
    const text = `8 Business Growth Tips for ${data.business || cleanBiz}${locText}\n\n` +
      data.tips.map((t) => `[${t.badge || 'Tip'}] ${t.category}: ${t.title}\n${t.tip}`).join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tips = data?.tips || [];

  return (
    <section className={`rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-xs text-left ${standalone ? 'max-w-4xl mx-auto my-6' : ''}`}>
      
      {/* ══ Header: Clean Title & Quick Actions ══ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-black text-[#061c16] dark:text-white tracking-tight flex items-center gap-2">
              <TrendingUp size={17} className="text-[#047857] dark:text-emerald-400" />
              Business Growth Tips
            </h2>
            {data?.business && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200/80 dark:border-emerald-800/60">
                {data.business}
              </span>
            )}
            {validLoc && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium flex items-center gap-1">
                <MapPin size={10} className="text-emerald-600" />
                {validLoc}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {data?.summary || `8 practical, business-specific steps to grow your ${data?.business || cleanBiz}${validLoc ? ` in ${validLoc}` : ''}.`}
          </p>
        </div>

        {/* Small Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
            title="Copy tips to clipboard"
          >
            {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* ══ Loading State ══ */}
      {loading && (
        <div className="p-6 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 text-center space-y-2">
          <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold animate-pulse">
            <Sparkles size={16} />
            <span>Generating 8 tailored growth tips for {cleanBiz}...</span>
          </div>
        </div>
      )}

      {/* ══ Exactly 8 Compact, Industry-Specific Tips (2-Column Grid) ══ */}
      {!loading && tips.length >= 8 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tips.slice(0, 8).map((item, idx) => {
            const Icon = ICON_MAP[item.id] || Sparkles;
            const colors = COLOR_MAP[item.id] || COLOR_MAP.profit;
            const badgeNumber = item.badge || `0${idx + 1}`;

            return (
              <div
                key={item.id || idx}
                className="p-3 sm:p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80 space-y-1.5 hover:border-emerald-500/40 transition flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${colors.badge}`}>
                      [{badgeNumber}] {item.category}
                    </span>
                    <div className={`size-6 rounded-md flex items-center justify-center shrink-0 ${colors.iconBg}`}>
                      <Icon size={12} />
                    </div>
                  </div>

                  <h3 className="text-xs sm:text-[13px] font-bold text-[#061c16] dark:text-white leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 font-normal leading-relaxed">
                    {item.tip}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </section>
  );
}

// Local Fallback Builder (8 Practical, Non-Jargon Tips)
function buildLocalFallbackTips(biz, loc, cat) {
  const lower = (biz || "").toLowerCase();
  const inLoc = loc ? ` in ${loc}` : "";

  // 1. Tea stall / chai kiosk
  if (lower.includes("tea") || lower.includes("chai") || lower.includes("tapri")) {
    return {
      business: biz,
      location: loc,
      heading: "Business Growth Tips",
      summary: `8 practical steps to attract daily customers and grow your ${biz}${inLoc}.`,
      tips: [
        { id: "acquisition", badge: "01", category: "Get More Customers", title: "Offer Morning Sample Cups to Nearby Offices", tip: `Hand small, fresh sample cups of hot cutting chai to nearby shopkeepers and office workers${inLoc} during rush hours to build daily regular customers.` },
        { id: "sales", badge: "02", category: "Increase Sales", title: "Display High-Margin Snacks in Front of Counter", tip: `Stock fresh samosas, bun maska, biscuits, and toast right in front of the payment counter so customers naturally add a snack to every cup of tea.` },
        { id: "retention", badge: "03", category: "Keep Customers", title: "Start a 30-Day Prepaid Office Tea Pass", tip: `Offer a simple prepaid punch card or monthly pass (e.g., pay for 25 cups and get 30) for local office workers so they never buy chai from competitors.` },
        { id: "marketing", badge: "04", category: "Local Marketing", title: "Put Up a High-Contrast Signature Menu Board", tip: `Display a clean board highlighting signature brews (Adrak, Masala, Cardamom, Lemon Chai) and your neighborhood WhatsApp number for group takeaway orders.` },
        { id: "profit", badge: "05", category: "Pricing & Profit", title: "Secure Direct Weekly Dairy Supply Contracts", tip: `Partner directly with local milk dairies and wholesale tea leaf distributors on weekly accounts to lock in lower costs and protect profit margins.` },
        { id: "operations", badge: "06", category: "Daily Operations", title: "Maintain Boiling Water Washing & Glass Cleanliness", tip: `Wash glass tumblers in boiling water visibly in front of customers to establish a spotless hygiene reputation that draws premium crowds.` },
        { id: "local_opportunity", badge: "07", category: "Local Opportunities", title: "Deliver Thermal Flasks Twice Daily to Nearby Banks & Clinics", tip: `Deliver filled 1-liter thermal flasks with paper cups directly to local offices, banks, and clinics at 11 AM and 4 PM for guaranteed daily bulk turnover.` },
        { id: "growth", badge: "08", category: "Expand Business", title: "Cater Tea Stations for Local Events & Coaching Hubs", tip: `Provide tea-station setups for local morning coaching centers, seminars, and community events to generate lucrative lump-sum weekend earnings.` }
      ]
    };
  }

  // 2. Coffee shop / cafe
  if (lower.includes("coffee") || lower.includes("cafe") || lower.includes("roastery")) {
    return {
      business: biz,
      location: loc,
      heading: "Business Growth Tips",
      summary: `8 practical steps to increase visits and grow your ${biz}${inLoc}.`,
      tips: [
        { id: "acquisition", badge: "01", category: "Get More Customers", title: "Morning Commuter Grab-and-Go Combos", tip: `Offer a fast 2-minute morning combo (specialty coffee + croissant or muffin) near transit and office corridors${inLoc} to capture busy commuters.` },
        { id: "sales", badge: "02", category: "Increase Sales", title: "Upsell Cold Brew & Custom Flavor Syrups", tip: `Train baristas to suggest house cold brew upgrades, oat milk, and natural vanilla or caramel syrups, which carry over 75% gross profit margins.` },
        { id: "retention", badge: "03", category: "Keep Customers", title: "Digital Loyalty Pass (Buy 5 Cups, Get 6th Free)", tip: `Use a simple mobile stamp pass or number lookup to reward regular coffee drinkers with a free beverage every 6th visit to build a strong daily habit.` },
        { id: "marketing", badge: "04", category: "Local Marketing", title: "Photo-Friendly Seating Corner & Google Maps Photos", tip: `Create one beautifully lit signature wall with your cafe name, and invite guests to tag your location on Instagram in exchange for an extra espresso shot.` },
        { id: "profit", badge: "05", category: "Pricing & Profit", title: "Retail Packaged Whole Beans & Branded Tumblers", tip: `Display 250g retail bags of roasted beans and branded travel cups beside the cash register to generate high-profit retail sales without kitchen labor.` },
        { id: "operations", badge: "06", category: "Daily Operations", title: "Calibrate Espresso Extraction Every Morning", tip: `Taste and calibrate the grinder and espresso machine every morning before opening to ensure identical taste consistency across all shifts.` },
        { id: "local_opportunity", badge: "07", category: "Local Opportunities", title: "Afternoon Remote-Work Pass with High-Speed Wi-Fi", tip: `Introduce an afternoon pass (unlimited filter coffee + dedicated plug points) to monetize empty tables between 2 PM and 6 PM with remote professionals.` },
        { id: "growth", badge: "08", category: "Expand Business", title: "Supply Roasted Beans & Cold Brew to Co-Working Spaces", tip: `Partner with local co-working spaces and tech offices to supply weekly fresh roasted coffee beans and chilled kegs for predictable monthly revenue.` }
      ]
    };
  }

  // 3. Software / IT / Agency
  if (lower.includes("software") || lower.includes("tech") || lower.includes("saas") || lower.includes("it") || lower.includes("app") || lower.includes("agency")) {
    return {
      business: biz,
      location: loc,
      heading: "Business Growth Tips",
      summary: `8 practical steps to win high-paying clients and grow your ${biz}${inLoc}.`,
      tips: [
        { id: "acquisition", badge: "01", category: "Get More Customers", title: "Post 90-Second Video Demos of Solved Client Problems", tip: `Record short screen walkthroughs showing exactly how your custom software or automation solved a real workflow bottleneck for a recent client on LinkedIn.` },
        { id: "sales", badge: "02", category: "Increase Sales", title: "Package Fixed-Scope 2-Week Sprints Over Hourly Bidding", tip: `Sell clearly defined 2-week implementation sprints with concrete deliverables rather than competing in race-to-the-bottom hourly rate wars.` },
        { id: "retention", badge: "03", category: "Keep Customers", title: "Offer Monthly Retainers for Maintenance & Security", tip: `Bundle ongoing server uptime monitoring, bug fixes, performance tuning, and minor enhancements into an auto-renewing monthly retainer contract.` },
        { id: "marketing", badge: "04", category: "Local Marketing", title: "Provide Free 30-Minute Tech Audits to Local Firms", tip: `Offer complimentary technical architecture and security reviews to local mid-sized businesses${inLoc}, discovering issues that convert into paid contracts.` },
        { id: "profit", badge: "05", category: "Pricing & Profit", title: "Enforce 50% Upfront Advance on All Project Scopes", tip: `Always collect a 50% deposit before kickoff and tie remaining payments to milestone staging approvals to completely eliminate cash flow stress.` },
        { id: "operations", badge: "06", category: "Daily Operations", title: "Build an Internal Reusable Component Library", tip: `Standardize internal boilerplate modules for authentication, payments, and dashboards to cut custom project delivery time by over 35%.` },
        { id: "local_opportunity", badge: "07", category: "Local Opportunities", title: "Partner with Non-Technical Branding & Marketing Agencies", tip: `Form white-label partnerships with local marketing, PR, and creative agencies that require a reliable engineering team to build complex client web apps.` },
        { id: "growth", badge: "08", category: "Expand Business", title: "Productize Custom Solutions into Modular Micro-SaaS", tip: `Identify repetitive client requests (e.g. portal, booking, or report generator) and package them into an industry-specific subscription software product.` }
      ]
    };
  }

  // 4. Default Universal 8-Tip Builder (Covers Any Business Idea)
  const cleanNoun = biz.replace(/\b(company|business|services?|store|shop|startup)\b/gi, "").trim() || biz;

  return {
    business: biz,
    location: loc,
    heading: "Business Growth Tips",
    summary: `8 practical steps to increase clients and revenue for your ${biz}${inLoc}.`,
    tips: [
      { id: "acquisition", badge: "01", category: "Get More Customers", title: `Show Real Proof & Results of Completed Work`, tip: `Share clear photos or video examples of completed ${cleanNoun} work on Google Maps and social media${inLoc}, proving your quality to new customers.` },
      { id: "sales", badge: "02", category: "Increase Sales", title: `Bundle Core Services with Helpful Add-Ons`, tip: `Offer complete packages combining primary ${cleanNoun} work with essential setup, priority turnaround, or maintenance to raise average order values.` },
      { id: "retention", badge: "03", category: "Keep Customers", title: `Follow Up 48 Hours After Delivery to Ensure Satisfaction`, tip: `Contact clients 2 days after completing ${cleanNoun} services to verify complete satisfaction, proving you care and cementing repeat loyalty.` },
      { id: "marketing", badge: "04", category: "Local Marketing", title: `Ask Satisfied Customers for Immediate 5-Star Reviews`, tip: `Send a direct Google review link to happy clients immediately upon job completion when their satisfaction is at its peak.` },
      { id: "profit", badge: "05", category: "Pricing & Profit", title: `Price by Value Delivered & Collect Upfront Advances`, tip: `Price your ${cleanNoun} services based on the quality and time you save the customer rather than competing in destructive discount wars.` },
      { id: "operations", badge: "06", category: "Daily Operations", title: `Standardize Daily Intake, Delivery & Quality Checklists`, tip: `Write down simple step-by-step checklists for daily client onboarding, job execution, and quality checks so service remains consistently excellent.` },
      { id: "local_opportunity", badge: "07", category: "Local Opportunities", title: `Form Mutual Referral Partnerships with Nearby Businesses`, tip: `Partner with non-competing businesses that serve the same target customer${inLoc} to exchange trusted client referrals.` },
      { id: "growth", badge: "08", category: "Expand Business", title: `Introduce Recurring Monthly Maintenance Retainers`, tip: `Package ongoing checks, periodic maintenance, or recurring replenishment into an automatic monthly service plan for predictable revenue.` }
    ]
  };
}
