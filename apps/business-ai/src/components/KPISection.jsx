import { FaMoneyBillWave, FaWallet, FaChartLine, FaBullseye } from "react-icons/fa";
import { extractFinancialPercentages } from "../utils/reportAdapter";

function KPISection({ result }) {
  if (!result) return null;

  const pcts = extractFinancialPercentages(result);
  const paybackText = result.break_even ?? "Not achievable at current assumptions";
  const fundingGap = Number(result.funding_gap ?? result.capital_gap ?? 0);
  const prof = result.operating_profit ?? result.monthly_net_profit ?? result.estimated_profit;

  const cards = [
    {
      title: "Capital Adequacy",
      subtitle: fundingGap > 0
        ? "Shortfall against required capital"
        : "Covers required startup capital",
      value: pcts.formatted.capitalAdequacy,
      icon: <FaWallet />,
      tone: fundingGap > 0 ? "red" : "blue"
    },
    {
      title: "Capacity Utilization",
      subtitle: "Modeled vs. max capacity",
      value: pcts.formatted.capacityUtilization,
      icon: <FaMoneyBillWave />,
      tone: "green"
    },
    {
      title: "Expense Ratio",
      subtitle: `Fixed: ${pcts.formatted.fixedShare} • Var: ${pcts.formatted.variableShare}`,
      value: pcts.formatted.expenseRatio,
      icon: <FaWallet />,
      tone: "red"
    },
    {
      title: "Operating Profit Margin",
      subtitle: "Operating profit / revenue",
      value: pcts.formatted.operatingMargin,
      icon: <FaChartLine />,
      tone: prof != null && prof < 0 ? "red" : "purple"
    },
    {
      title: "Annualized ROI",
      subtitle: `Payback: ${paybackText}`,
      value: pcts.formatted.roi,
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
              <span className="metric-title">{card.title}</span>
              <span className="metric-icon">{card.icon}</span>
            </div>
            <strong>{card.value}</strong>
            <span className="metric-subtitle">{card.subtitle}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default KPISection;
