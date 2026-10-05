from ai.database import get_business_by_name, get_businesses_by_names

def get_recommendation(business, location="", score_data=None, finance_data=None, *args, **kwargs):
    if score_data is None:
        score_data = {}
    if finance_data is None:
        finance_data = {}

    total_score = score_data.get("total_score", 85)
    biz_name = (business or "Venture").title()
    loc_name = (location or "Target City").title()

    business_info = get_business_by_name(business)
    related_names = []
    if business_info and business_info.get("related_businesses"):
        raw = business_info["related_businesses"]
        related_names = [r.strip() for r in raw.split(",") if r.strip()]
    
    if not related_names:
        related_names = ["Cloud Kitchen", "Cafe & Bistro", "Bakery", "Juice Shop"]

    related_data = get_businesses_by_names(related_names)
    better_businesses = []

    for item in related_data:
        d = item.get("demand", "High")
        c = item.get("competition", "Medium")
        r = item.get("risk", "Low")

        score = 50
        if d == "High": score += 25
        elif d == "Medium": score += 15
        if c == "Low": score += 15
        elif c == "Medium": score += 10
        if r == "Low": score += 15
        elif r == "Medium": score += 10

        better_businesses.append({
            "name": item.get("name", "Alternative"),
            "investment": item.get("investment", 500000),
            "demand": d,
            "competition": c,
            "risk": r,
            "ai_score": min(score, 98)
        })

    better_businesses.sort(key=lambda x: x["ai_score"], reverse=True)

    # Actionable 3-stage roadmap
    action_plan = [
        {
            "step": 1,
            "title": "Setup & Compliance (Days 1–15)",
            "description": f"Obtain Udyam MSME certificate, GST registration, local Shop Act (Gumasta) license in {loc_name}, and open a current bank account."
        },
        {
            "step": 2,
            "title": "Supplier Sourcing & Capex Deployment (Days 16–30)",
            "description": f"Procure initial equipment and raw inventory through wholesale channels; negotiate 15–30 day vendor credit terms."
        },
        {
            "step": 3,
            "title": "Hyper-Local Launch & Customer Acquisition (Days 31–60)",
            "description": f"Claim Google Business Profile, run geo-targeted local promotions, and introduce a customer referral cashback mechanism."
        }
    ]

    insights = [
        f"Location Advantage: Setting up {biz_name} in {loc_name} gives strong access to targeted high-spend demographics.",
        f"Margin Benchmark: Maintain healthy 55%+ gross margins by consolidating primary suppliers.",
        f"Financial Payback: Projected break-even timeline is {finance_data.get('break_even', '6.5 Months')} with diligent overhead control."
    ]

    return {
        "insights": insights,
        "action_plan": action_plan,
        "better_businesses": better_businesses[:4],
        "recommendation": "\n".join(insights)
    }