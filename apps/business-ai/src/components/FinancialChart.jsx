import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { FaChartBar } from "react-icons/fa";
import { formatCurrency } from "../utils/geoCurrency";
import { extractProjectionChartData, extractFinancialPercentages } from "../utils/reportAdapter";

function CustomFinancialTooltip({ active, payload, label, currencySymbol = "₹", locale = "en-IN" }) {
  if (!active || !payload || !payload.length) return null;

  const row = payload[0]?.payload || {};
  const revVal = Number(row.revenue ?? 0);
  const expVal = Number(row.expenses ?? 0);
  const prfVal = Number(row.profit ?? 0);
  const expPct = revVal > 0 ? Math.round((expVal / revVal) * 100) : 0;
  const prfPct = revVal > 0 ? Math.round((prfVal / revVal) * 100) : 0;

  return (
    <div style={{
      backgroundColor: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      padding: "10px 14px",
      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.08)",
      minWidth: "220px",
      fontFamily: "inherit"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        borderBottom: "1px solid #f1f5f9",
        paddingBottom: "6px",
        marginBottom: "8px"
      }}>
        <span style={{ fontWeight: 800, fontSize: "12px", color: "#0f172a", whiteSpace: "nowrap" }}>
          Month {label ? label.replace("M", "") : ""} Projections
        </span>
        <span style={{
          fontSize: "10px",
          fontWeight: 700,
          color: prfVal < 0 ? "#b91c1c" : "#047857",
          backgroundColor: prfVal < 0 ? "#fef2f2" : "#ecfdf5",
          padding: "2px 8px",
          borderRadius: "6px",
          border: `1px solid ${prfVal < 0 ? "#fecaca" : "#a7f3d0"}`,
          whiteSpace: "nowrap",
          flexShrink: 0,
          lineHeight: "1.4"
        }}>
          {prfPct}% Margin
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "11px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontWeight: 600 }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#2563eb", display: "inline-block" }} />
            Revenue
          </span>
          <span style={{ fontWeight: 800, color: "#1e40af", fontSize: "12px" }}>
            {revVal > 0 ? "100%" : "0%"}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontWeight: 600 }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#ef4444", display: "inline-block" }} />
            Expenses (Fixed + Var)
          </span>
          <span style={{ fontWeight: 800, color: "#dc2626", fontSize: "12px" }}>
            {expPct}%
          </span>
        </div>

        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
          paddingTop: "6px",
          borderTop: "1px solid #f1f5f9"
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#065f46", fontWeight: 700 }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#10b981", display: "inline-block" }} />
            Operating Profit
          </span>
          <span style={{ fontWeight: 900, color: prfVal < 0 ? "#dc2626" : "#047857", fontSize: "12px" }}>
            {prfPct}%
          </span>
        </div>
      </div>
    </div>
  );
}

function FinancialChart({ result }) {
  if (!result) return null;

  const currencySymbol = result.currencySymbol || "₹";
  const locale = result.locale || "en-IN";

  const chartData = extractProjectionChartData(result);
  if (chartData.length === 0) return null;

  const pcts = extractFinancialPercentages(result);
  const scenarios = result.scenarios;

  return (
    <section className="chart-section">
      <div className="section-heading compact">
        <div className="section-icon"><FaChartBar /></div>
        <div>
          <p className="section-eyebrow">FINANCIAL PROJECTION • {result.model_name || 'Calculated Model'}</p>
          <h2>6-month revenue, expenses &amp; profit</h2>
          <p>Business-specific ramp-up model separating fixed and variable costs. Actual performance will vary.</p>
        </div>
      </div>

      <div className="chart-summary-row">
        <span><b>Fixed Cost Share</b> {pcts.formatted.fixedShare}</span>
        <span><b>Variable Cost Share</b> {pcts.formatted.variableShare}</span>
        <span><b>Expense Ratio</b> {pcts.formatted.expenseRatio}</span>
        <span><b>Profit Margin</b> {pcts.formatted.operatingMargin}</span>
      </div>

      {scenarios?.conservative && scenarios?.base && scenarios?.optimistic && (
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#bbf7d0] dark:divide-slate-800 rounded-xl bg-[#f0fdf4] dark:bg-slate-900/70 border border-[#bbf7d0] dark:border-slate-800">
          {[
            { key: 'conservative', label: 'Conservative (75%)' },
            { key: 'base', label: 'Base Case (100%)' },
            { key: 'optimistic', label: 'Optimistic (120% cap)' }
          ].map(({ key, label }) => {
            const sc = scenarios[key];
            const scExpPct = sc.monthly_revenue > 0
              ? `${Number(((sc.total_expenses / sc.monthly_revenue) * 100).toFixed(1))}%`
              : "N/A";
            const scMargin = sc.monthly_revenue > 0 ? `${sc.profit_margin_pct}%` : "N/A";
            return (
              <div key={key} className="p-4 text-left space-y-1">
                <div className="font-bold text-[#065f46] dark:text-emerald-400 uppercase text-xs tracking-wide">{label}</div>
                <div className="text-sm font-medium text-[#061c16] dark:text-white">
                  Expense Ratio: <strong>{scExpPct}</strong>
                </div>
                <div className={`text-sm font-bold ${sc.operating_profit < 0 ? 'text-rose-600' : 'text-[#047857] dark:text-emerald-400'}`}>
                  Profit Margin: {scMargin}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="chart-frame">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 18, right: 18, left: 8, bottom: 8 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="rgba(110,140,190,.14)" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#8ea0bc" }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: "#8ea0bc" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => {
                if (v >= 1000000) return `${currencySymbol}${(v / 1000000).toFixed(1)}M`;
                if (v >= 100000 && currencySymbol === "₹") return `${currencySymbol}${(v / 100000).toFixed(1)}L`;
                if (v >= 1000) return `${currencySymbol}${Math.round(v / 1000)}k`;
                return `${currencySymbol}${v}`;
              }}
            />
            <Tooltip content={<CustomFinancialTooltip currencySymbol={currencySymbol} locale={locale} />} />
            <Legend
              wrapperStyle={{ paddingTop: 10, fontSize: 12 }}
              formatter={(value) => {
                if (value === "revenue") return <span style={{ color: "#2563eb", fontWeight: 700 }}>Revenue</span>;
                if (value === "expenses") return <span style={{ color: "#ef4444", fontWeight: 700 }}>Expenses</span>;
                if (value === "profit") return <span style={{ color: "#059669", fontWeight: 700 }}>Net Profit</span>;
                return value;
              }}
            />
            <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} dot={{ r: 3.5, fill: "#2563eb" }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} dot={{ r: 3.5, fill: "#ef4444" }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={{ r: 3.5, fill: "#10b981" }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default FinancialChart;
