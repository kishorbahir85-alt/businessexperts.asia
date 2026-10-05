from ai.business_data import BUSINESS_DATA

def _find_business_profile(business_name):
    b = (business_name or "").strip().lower()
    if b in BUSINESS_DATA:
        return BUSINESS_DATA[b]
    for k, v in BUSINESS_DATA.items():
        if k in b or b in k:
            return v
    # Category / keyword fallback
    words = b.split()
    for w in words:
        if len(w) > 2:
            for k, v in BUSINESS_DATA.items():
                if w in k:
                    return v
    return {"investment": 500000, "demand": "High", "competition": "Medium", "risk": "Low"}


def analyze_budget(business, user_budget):
    """
    Compare user budget with required business capex investment.
    """
    profile = _find_business_profile(business)
    required_budget = profile.get("investment", 500000)

    percentage = (user_budget / required_budget) * 100 if required_budget > 0 else 100

    if percentage >= 100:
        return {
            "score": 20,
            "required_investment": required_budget,
            "message": "Your allocated budget is fully sufficient for launch."
        }
    elif percentage >= 80:
        return {
            "score": 15,
            "required_investment": required_budget,
            "message": "Budget is slightly low. Consider bootstrapping equipment or leasing."
        }
    elif percentage >= 60:
        return {
            "score": 10,
            "required_investment": required_budget,
            "message": "Budget is low. You may need working capital assistance or a MUDRA loan."
        }
    elif percentage >= 40:
        return {
            "score": 5,
            "required_investment": required_budget,
            "message": "Budget is very low compared to standard industry Capex."
        }
    else:
        return {
            "score": 0,
            "required_investment": required_budget,
            "message": "Budget is insufficient for full-scale standalone setup."
        }