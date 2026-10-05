from ai.budget import analyze_budget
from ai.demand import analyze_demand
from ai.competition import analyze_competition
from ai.risk import analyze_risk
from ai.location import analyze_location


def calculate_business_score(business, location, budget):
    """
    Calculate the overall business score out of 100.
    """

    budget_result = analyze_budget(business, budget)
    demand_result = analyze_demand(business)
    competition_result = analyze_competition(business)
    risk_result = analyze_risk(business)
    location_result = analyze_location(location)

    total_score = (
        budget_result["score"]
        + demand_result["score"]
        + competition_result["score"]
        + risk_result["score"]
        + location_result["score"]
    )

    # Budget penalty
    if budget_result["score"] == 0:
        total_score -= 30
    elif budget_result["score"] == 5:
        total_score -= 20
    elif budget_result["score"] == 10:
        total_score -= 10

    # Keep between 0 and 100
    if total_score < 0:
        total_score = 0

    if total_score > 100:
        total_score = 100

    if total_score >= 85:
        rating = "Excellent"
    elif total_score >= 70:
        rating = "Good"
    elif total_score >= 50:
        rating = "Average"
    else:
        rating = "Poor"

    return {
    "business": business,
    "location": location,
    "total_score": total_score,
    "rating": rating,

    "budget_analysis": budget_result,
    "demand_analysis": demand_result,
    "competition_analysis": competition_result,
    "risk_analysis": risk_result,
    "location_analysis": location_result,

    # Values needed for finance calculations
    "demand": demand_result["level"],
    "competition": competition_result["level"],
    "risk": risk_result["level"]
}