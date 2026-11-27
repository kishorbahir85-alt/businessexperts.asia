import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { formatCurrency } from '../utils/geoCurrency';

const COLORS = ['#16a34a', '#0d9488', '#0284c7', '#8b5cf6'];

function CustomCapexTooltip({ active, payload, currencySymbol = "₹", locale = "en-IN" }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0];
  const item = data.payload || {};

  return (
    <div
      style={{
        backgroundColor: '#0f172a',
        border: '1px solid #334155',
        borderRadius: '12px',
        padding: '10px 14px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.3)',
        color: '#ffffff',
        fontFamily: 'inherit',
        minWidth: '180px',
        maxWidth: '260px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: item.fill || data.color || '#10b981',
            display: 'inline-block',
            flexShrink: 0
          }}
        />
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: '#cbd5e1',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
        >
          {data.name || item.name}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ fontSize: '15px', fontWeight: 900, color: '#34d399' }}>
          {item.percentage}
        </span>
        <span style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8' }}>
          of total capital
        </span>
      </div>
    </div>
  );
}

export default function CapexBreakdownChart({
  investment = 500000,
  category = "",
  business = "",
  currencySymbol = "₹",
  locale = "en-IN"
}) {
  const inv = Number(investment || 500000);
  const cat = (category || business || "").toLowerCase();

  let dataConfig;
  if (cat.includes("tech") || cat.includes("software") || cat.includes("saas") || cat.includes("digital") || cat.includes("it agency") || cat.includes("app")) {
    dataConfig = [
      { name: 'Software, Servers & Cloud Infrastructure', pct: 0.40, label: '40%' },
      { name: 'Marketing & Digital Customer Acquisition', pct: 0.30, label: '30%' },
      { name: 'Professional Tooling, Licenses & Legal', pct: 0.15, label: '15%' },
      { name: 'Working Capital & Runway Reserve', pct: 0.15, label: '15%' },
    ];
  } else if (cat.includes("food") || cat.includes("cafe") || cat.includes("restaurant") || cat.includes("bakery") || cat.includes("tea") || cat.includes("coffee") || cat.includes("cloud kitchen")) {
    dataConfig = [
      { name: 'Commercial Kitchen & Brewing Equipment', pct: 0.38, label: '38%' },
      { name: 'Interior Fitout, Counters & Signage', pct: 0.32, label: '32%' },
      { name: 'Initial Raw Materials, Dairy & Inventory', pct: 0.18, label: '18%' },
      { name: 'Operating Liquidity & Cash Float', pct: 0.12, label: '12%' },
    ];
  } else if (cat.includes("retail") || cat.includes("store") || cat.includes("shop") || cat.includes("grocery") || cat.includes("clothing") || cat.includes("ecommerce")) {
    dataConfig = [
      { name: 'Initial Merchandise & Inventory Stock', pct: 0.42, label: '42%' },
      { name: 'Store Fixtures, Display Shelving & POS System', pct: 0.26, label: '26%' },
      { name: 'Lease Security Deposit & Shop Preparation', pct: 0.18, label: '18%' },
      { name: 'Working Capital & Unforeseen Reserve', pct: 0.14, label: '14%' },
    ];
  } else if (cat.includes("car rental") || cat.includes("fleet") || cat.includes("logistics") || cat.includes("transport") || cat.includes("courier")) {
    dataConfig = [
      { name: 'Fleet Asset Acquisition / Down-Payments', pct: 0.50, label: '50%' },
      { name: 'Commercial Insurance, Licensing & GPS Fleet Tech', pct: 0.20, label: '20%' },
      { name: 'Facility Hub Setup & Parking Depot', pct: 0.15, label: '15%' },
      { name: 'Fuel Buffer & Operating Liquidity Reserve', pct: 0.15, label: '15%' },
    ];
  } else if (cat.includes("manufactur") || cat.includes("plant") || cat.includes("factory") || cat.includes("processing") || cat.includes("fabrication")) {
    dataConfig = [
      { name: 'Production Machinery & Setup Equipment', pct: 0.45, label: '45%' },
      { name: 'Industrial Premises & Electrical Infrastructure', pct: 0.25, label: '25%' },
      { name: 'Raw Material Buffer & Tooling', pct: 0.18, label: '18%' },
      { name: 'Statutory Compliance & Working Capital', pct: 0.12, label: '12%' },
    ];
  } else {
    dataConfig = [
      { name: 'Equipment, Hardware & Initial Setup', pct: 0.40, label: '40%' },
      { name: 'Premises Lease Advance & Interior Fitout', pct: 0.30, label: '30%' },
      { name: 'Initial Stock, Licenses & Marketing Launch', pct: 0.18, label: '18%' },
      { name: 'Working Capital Reserve Buffer', pct: 0.12, label: '12%' },
    ];
  }

  const data = dataConfig.map((item, idx) => ({
    name: item.name,
    value: Math.round(inv * item.pct),
    percentage: item.label,
    fill: COLORS[idx % COLORS.length]
  }));

  return (
    <section className="p-6 rounded-3xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800/80 space-y-5 shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <PieIcon size={20} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">FINANCIAL ALLOCATION</span>
            <h3 className="text-lg font-black text-[#0f172a] dark:text-white">Capex vs. Opex Capital Allocation</h3>
          </div>
        </div>
        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-950 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800">
          Total Investment: <strong className="text-[#0f172a] dark:text-white font-black">{formatCurrency(inv, currencySymbol, locale)}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Recharts Pie */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                content={<CustomCapexTooltip currencySymbol={currencySymbol} locale={locale} />}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Breakdown Legend Cards */}
        <div className="space-y-2.5">
          {data.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx] }} />
                <span className="font-bold text-[#0f172a] dark:text-slate-300">{item.name}</span>
              </div>
              <div className="text-right shrink-0">
                <span className="font-black text-sm text-[#047857] dark:text-emerald-400 block">{item.percentage}</span>
                <span className="text-[10px] text-slate-500 font-semibold">of capital</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
