from ai.business_data import BUSINESS_DATA

def _get_competition(business_name):
    b = (business_name or "").strip().lower()
    if b in BUSINESS_DATA:
        return BUSINESS_DATA[b].get("competition", "Medium")
    for k, v in BUSINESS_DATA.items():
        if k in b or b in k:
            return v.get("competition", "Medium")
    words = b.split()
    for w in words:
        if len(w) > 2:
            for k, v in BUSINESS_DATA.items():
                if w in k:
                    return v.get("competition", "Medium")
    return "Medium"


def analyze_competition(business):
    competition = _get_competition(business)

    if competition == "Low":
        score = 20
        msg = "Favorable competitive landscape with strong untapped market share."
    elif competition == "Medium":
        score = 15
        msg = "Moderate competition. Differentiation and customer loyalty will drive success."
    else:
        score = 10
        msg = "High concentration of established players. High-quality branding needed."

    return {
        "score": score,
        "level": competition,
        "message": msg
    }