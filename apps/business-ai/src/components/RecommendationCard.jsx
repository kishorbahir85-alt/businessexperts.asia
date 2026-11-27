import { FaRobot, FaChartLine, FaClock, FaStar, FaWallet, FaLightbulb } from "react-icons/fa";
import { formatCurrency } from "../utils/geoCurrency";

function RecommendationCard({ result }) {
  if (!result) return null;

  const currencySymbol = result.currencySymbol || "₹";
  const locale = result.locale || "en-IN";

  const budget = Number(result.budget ?? 0);
  const required = Number(result.estimated_investment ?? 0);
  const score = Number(result.score ?? 0);
  const affordable = required > 0 && budget >= required;
  const statusText = result.decision_status || (affordable ? "Recommended" : "Not recommended yet");
  const statusClass = statusText.toLowerCase().includes("highly") || statusText.toLowerCase() === "recommended"
    ? "positive"
    : statusText.toLowerCase().includes("caution")
    ? "caution"
    : "negative";
  const actionItems = Array.isArray(result.action_items) && result.action_items.length > 0
    ? result.action_items
    : (affordable
      ? ["Validate the location footfall before committing capital", "Keep a 90-day working-capital reserve buffer", "Start with a controlled launch and track daily margins"]
      : [
          `Increase available startup capital toward ${formatCurrency(required, currencySymbol, locale)}`,
          "Consider a smaller kiosk, home-based or lower-capital micro format",
          "Keep a separate working-capital reserve after setup costs",
        ]);

  return (
    <section className="insights-section">
      <div className="insights-header">
        <div className="insights-brand">
          <div className="insights-icon"><FaRobot /></div>
          <div>
            <p className="section-eyebrow">AI DECISION SUPPORT</p>
            <h2>AI Recommendation</h2>
            <p>What the numbers suggest before you commit your money.</p>
          </div>
        </div>
        <span className={`recommendation-status ${statusClass}`}>
          {statusText}
        </span>
      </div>

      <div className="insight-grid">
        <Insight icon={<FaChartLine />} title="Growth" value={result.growth_potential} />
        <Insight icon={<FaClock />} title="Break-even" value={result.break_even} />
        <Insight icon={<FaStar />} title="Rating" value={result.rating} />
        <Insight
          icon={<FaWallet />}
          title="Budget"
          value={formatCurrency(budget, currencySymbol, locale)}
        />
      </div>

      <div className="recommendation-box">
        <div className="recommendation-label">RECOMMENDATION</div>
        <p>{result.recommendation}</p>
      </div>

      <div className="recommendation-actions">
        <div className="recommendation-actions-title"><FaLightbulb /> What you should do next</div>
        <ul>
          {actionItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>

      <p className="financial-basis">{result.financial_basis}</p>
    </section>
  );
}

function Insight({ icon, title, value }) {
  return (
    <div className="insight-card">
      <span className="insight-icon">{icon}</span>
      <span>{title}</span>
      <strong>{value ?? "N/A"}</strong>
    </div>
  );
}
export default RecommendationCard;
