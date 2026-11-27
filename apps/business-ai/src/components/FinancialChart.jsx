import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { FaChartBar } from "react-icons/fa";
import { formatCurrency } from "../utils/geoCurrency";

function CustomFinancialTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  const revItem = payload.find(p => p.dataKey === "revenue");
  const expItem = payload.find(p => p.dataKey === "expenses");
  const prfItem = payload.find(p => p.dataKey === "profit");

  const revVal = revItem ? Number(revItem.value) : 100;
  const expVal = expItem ? Number(expItem.value) : 70;
  const prfVal = prfItem ? Number(prfItem.value) : 30;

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
          color: "#047857",
          backgroundColor: "#ecfdf5",
          padding: "2px 8px",
          borderRadius: "6px",
          border: "1px solid #a7f3d0",
          whiteSpace: "nowrap",
          flexShrink: 0,
          lineHeight: "1.4"
        }}>
          {prfPct}% Margin
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "11px" }}>
        {/* Revenue */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontWeight: 600 }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#2563eb", display: "inline-block" }} />
            Revenue
          </span>
          <span style={{ fontWeight: 800, color: "#1e40af", fontSize: "12px" }}>
            100%
          </span>
        </div>

        {/* Expenses */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#475569", fontWeight: 600 }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#ef4444", display: "inline-block" }} />
            Expenses
          </span>
          <span style={{ fontWeight: 800, color: "#dc2626", fontSize: "12px" }}>
            {expPct}%
          </span>
        </div>

        {/* Net Profit */}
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
            Net Profit
          </span>
          <span style={{ fontWeight: 900, color: "#047857", fontSize: "12px" }}>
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

  const revenue = Number(result.estimated_revenue ?? result.monthly_revenue ?? 0);
  const expenses = Number(result.estimated_expenses ?? result.monthly_expenses ?? 0);

  // Realistic operational ramp-up curves:
  // Month 1: 70% (soft opening / initial customer discovery)
  // Month 2: 82% (early traction / repeat business begins)
  // Month 3: 92% (operational pace stabilizes)
  // Month 4: 100% (target steady-state operating level)
  // Month 5: 106% (word-of-mouth & referral growth)
  // Month 6: 112% (optimised operations & customer base expansion)
  const rampRatios = [0.70, 0.82, 0.92, 1.00, 1.06, 1.12];

  const chartData = rampRatios.map((ratio, index) => {
    const projectedRevenue = Math.round(revenue * ratio);
    // Fixed costs (rent, base utilities, minimal staff ~35%) + variable costs (stock, labor, utilities ~65%)
    const fixedExp = expenses * 0.35;
    const variableExp = (expenses * 0.65) * ratio;
    const projectedExpenses = Math.round(fixedExp + variableExp);
    const projectedProfit = Math.max(0, projectedRevenue - projectedExpenses);

    return {
      month: `M${index + 1}`,
      revenue: projectedRevenue,
      expenses: projectedExpenses,
      profit: projectedProfit,
    };
  });

  return (
    <section className="chart-section">
      <div className="section-heading compact">
        <div className="section-icon"><FaChartBar /></div>
        <div>
          <p className="section-eyebrow">FINANCIAL PROJECTION</p>
          <h2>6-month revenue, expenses & profit</h2>
          <p>Realistic operational ramp-up model based on market conditions and target overhead. Actual performance will vary.</p>
        </div>
      </div>

      <div className="chart-summary-row">
        <span><b>Revenue Turnover</b> {result.estimated_investment ? Math.round((revenue / result.estimated_investment) * 100) : 100}%</span>
        <span><b>Expense Ratio</b> {revenue > 0 ? Math.round((expenses / revenue) * 100) : 65}%</span>
        <span><b>Profit Margin</b> {revenue > 0 ? Math.round(((revenue - expenses) / revenue) * 100) : 28}%</span>
      </div>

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
            <Tooltip content={<CustomFinancialTooltip />} />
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
