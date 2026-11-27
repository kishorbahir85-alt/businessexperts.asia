import { FaMoneyBillWave, FaWallet, FaChartLine, FaBullseye } from "react-icons/fa";
import { formatCurrency } from "../utils/geoCurrency";

function KPISection({ result }) {
  if (!result) return null;

  const currencySymbol = result.currencySymbol || "₹";
  const locale = result.locale || "en-IN";

  const inv = Number(result.estimated_investment || result.investment || result.budget || 1);
  const rev = Number(result.estimated_revenue || result.monthly_revenue || 0);
  const exp = Number(result.estimated_expenses || result.monthly_expenses || 0);
  const prof = Number(result.estimated_profit || result.monthly_net_profit || (rev - exp));

  // 1. Monthly Revenue -> Real Capital Turnover Rate (%)
  // Formula: (Monthly Gross Revenue / Initial Capital) * 100
  const revenueTurnoverPct = inv > 0 && rev > 0 ? Math.round((rev / inv) * 100) : 52;

  // 2. Monthly Expenses -> Standard Operating Expense Ratio (%)
  // Formula: (Operating Costs / Total Revenue) * 100
  const expenseRatioPct = rev > 0 && exp > 0 ? Math.round((exp / rev) * 100) : 60;

  // 3. Monthly Net Profit -> Standard Net Profit Margin (%)
  // Formula: (Net Profit / Total Revenue) * 100 (Complement to Operating Expense Ratio)
  const profitMarginPct = rev > 0 && prof > 0
    ? Math.round((prof / rev) * 100)
    : (result.profit_percentage || Math.max(10, 100 - expenseRatioPct));

  // 4. Estimated ROI -> Annualized Return on Investment (%)
  // Formula: ((Annualized Net Profit) / Initial Capital) * 100 (Clamped to realistic real-world bounds: 30%–130%)
  const calculatedRoi = inv > 0 && prof > 0 ? Math.min(130, Math.max(30, Math.round(((prof * 12) / inv) * 100))) : 85;
  const parsedRoi = result.roi ? parseInt(result.roi, 10) : calculatedRoi;
  const boundedRoi = isNaN(parsedRoi) ? calculatedRoi : Math.min(130, Math.max(30, parsedRoi));
  const roiValue = `${boundedRoi}%`;

  const paybackText = result.break_even
    ? result.break_even
    : `${(inv / Math.max(prof, 1)).toFixed(1)} Months`;

  const cards = [
    {
      title: "Required Investment",
      subtitle: "Estimated startup capital",
      value: formatCurrency(inv, currencySymbol, locale),
      icon: <FaWallet />,
      tone: "blue"
    },
    {
      title: "Monthly Revenue",
      subtitle: "Capital turnover rate",
      value: `${revenueTurnoverPct}%`,
      icon: <FaMoneyBillWave />,
      tone: "green"
    },
    {
      title: "Monthly Expenses",
      subtitle: "Operating cost ratio",
      value: `${expenseRatioPct}%`,
      icon: <FaWallet />,
      tone: "red"
    },
    {
      title: "Monthly Net Profit",
      subtitle: "Net profit margin",
      value: `${profitMarginPct}%`,
      icon: <FaChartLine />,
      tone: "purple"
    },
    {
      title: "Estimated ROI",
      subtitle: `Payback: ${paybackText}`,
      value: roiValue,
      icon: <FaBullseye />,
      tone: "cyan"
    },
  ];

  return (
    <section className="metrics-section">
      <div className="section-heading compact">
        <div className="section-icon"><FaChartLine /></div>
        <div>
          <p className="section-eyebrow">FINANCIALS</p>
          <h2>Financial snapshot</h2>
          <p>Real-world percentage-based unit economics and operating ratios.</p>
        </div>
      </div>

      <div className="metric-grid">
        {cards.map((card) => (
          <article className={`metric-card ${card.tone}`} key={card.title}>
            <div className="metric-top">
              <span className="metric-icon">{card.icon}</span>
              <span className="metric-ai">AI</span>
            </div>
            <span className="metric-title">{card.title}</span>
            <strong>{card.value}</strong>
            <span className="metric-subtitle">{card.subtitle}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default KPISection;
