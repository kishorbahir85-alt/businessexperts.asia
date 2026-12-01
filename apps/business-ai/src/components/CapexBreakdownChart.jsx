import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { formatCurrency } from '../utils/geoCurrency';
import { extractCapexChartData } from '../utils/reportAdapter';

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
  result = null,
  investment = 500000,
  category = "",
  business = "",
  currencySymbol = "₹",
  locale = "en-IN"
}) {
  const reqInv = Number(result?.required_investment ?? result?.estimated_investment ?? investment ?? 0);
  const fundingGap = Number(result?.funding_gap ?? result?.capital_gap ?? 0);
  const backendData = result ? extractCapexChartData(result, COLORS) : [];

  if (backendData.length === 0 && reqInv <= 0) {
    return null;
  }

  const data = backendData.length > 0
    ? backendData
    : [
        { name: 'Core Equipment & Setup', value: Math.round(reqInv * 0.40), percentage: '40%', fill: COLORS[0] },
        { name: 'Premises Lease & Interior', value: Math.round(reqInv * 0.30), percentage: '30%', fill: COLORS[1] },
        { name: 'Initial Stock & Licenses', value: Math.round(reqInv * 0.15), percentage: '15%', fill: COLORS[2] },
        { name: 'Working Capital Reserve', value: Math.round(reqInv * 0.15), percentage: '15%', fill: COLORS[3] },
      ];

  return (
    <section className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/70 border border-[#bbf7d0] dark:border-slate-800/80 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <PieIcon size={20} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
              Financial Allocation • {result?.data_provenance?.financials || 'Calculated'}
            </span>
            <h3 className="text-xl font-extrabold text-[#0f172a] dark:text-white">Capex vs. Opex Capital Allocation</h3>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 bg-[#f0fdf4] dark:bg-slate-950 px-3.5 py-1.5 rounded-full border border-[#bbf7d0] dark:border-slate-800">
            Required Capital: <strong className="text-[#061c16] dark:text-white font-extrabold">{formatCurrency(reqInv, currencySymbol, locale)}</strong>
          </span>
          {fundingGap > 0 && (
            <span className="text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-1.5 rounded-full border border-amber-200 dark:border-amber-800">
              Funding Gap: <strong>{formatCurrency(fundingGap, currencySymbol, locale)}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Recharts Pie */}
        <div className="md:col-span-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={92}
                paddingAngle={3}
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

        {/* Clean Hairline-Separated Allocation List */}
        <div className="md:col-span-7 divide-y divide-slate-100 dark:divide-slate-800">
          {data.map((item, idx) => (
            <div
              key={idx}
              className="py-3.5 flex items-center justify-between gap-4 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx] }} />
                <span className="font-semibold text-[#0f172a] dark:text-slate-200">{item.name}</span>
              </div>
              <div className="text-right shrink-0 flex items-baseline gap-2">
                <span className="font-extrabold text-base text-[#047857] dark:text-emerald-400">{item.percentage}</span>
                <span className="text-xs text-slate-500 font-medium">of capital</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
