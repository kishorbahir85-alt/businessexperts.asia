from ai.database import get_business_by_name

def calculate_finance(business, location, budget, demand="High", competition="Medium", risk="Low"):
    location = (location or "").strip().lower()

    # Location multiplier for metropolitan hubs
    location_multiplier = 1.0
    if "mumbai" in location:
        location_multiplier = 1.18
    elif "bangalore" in location or "bengaluru" in location:
        location_multiplier = 1.15
    elif "pune" in location:
        location_multiplier = 1.10
    elif "delhi" in location or "ncr" in location:
        location_multiplier = 1.12
    elif "hyderabad" in location:
        location_multiplier = 1.08

    profile = get_business_by_name(business)

    if profile:
        revenue_multiplier = float(profile.get("revenue_multiplier", 2.2))
        expense_ratio = float(profile.get("expense_ratio", 0.65))
        required_investment = int(profile.get("investment", budget or 500000))
    else:
        revenue_multiplier = 2.1
        expense_ratio = 0.65
        required_investment = budget or 500000

    # Demand modifier
    if demand == "High":
        revenue_multiplier += 0.3
    elif demand == "Medium":
        revenue_multiplier += 0.1

    # Competition modifier
    if competition == "High":
        revenue_multiplier -= 0.15

    # Risk modifier
    if risk == "High":
        revenue_multiplier -= 0.1

    effective_budget = max(budget or 0, 50000)

    # Annual calculations
    annual_revenue = int(effective_budget * revenue_multiplier * location_multiplier)
    annual_expenses = int(annual_revenue * expense_ratio)
    annual_profit = max(0, annual_revenue - annual_expenses)

    # Monthly calculations
    monthly_revenue = int(annual_revenue / 12)
    monthly_expenses = int(annual_expenses / 12)
    monthly_net_profit = int(annual_profit / 12)

    roi_pct = round((annual_profit / effective_budget) * 100) if effective_budget > 0 else 0
    break_even_months = round(effective_budget / monthly_net_profit, 1) if monthly_net_profit > 0 else 12.0

    if roi_pct >= 100:
        growth = "High Growth"
    elif roi_pct >= 60:
        growth = "Moderate Growth"
    else:
        growth = "Stable"

    return {
        "required_investment": required_investment,
        "monthly_revenue": monthly_revenue,
        "monthly_expenses": monthly_expenses,
        "monthly_net_profit": monthly_net_profit,
        "estimated_revenue": annual_revenue,
        "estimated_expenses": annual_expenses,
        "estimated_profit": annual_profit,
        "annual_roi_percent": roi_pct,
        "roi": f"{roi_pct}%",
        "break_even_months": break_even_months,
        "break_even": f"{break_even_months} Months",
        "growth_potential": growth
    }