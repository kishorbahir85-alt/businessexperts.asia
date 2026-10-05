from ai.business_data import BUSINESS_DATA

def _get_risk(business_name):
    b = (business_name or "").strip().lower()
    if b in BUSINESS_DATA:
        return BUSINESS_DATA[b].get("risk", "Low")
    for k, v in BUSINESS_DATA.items():
        if k in b or b in k:
            return v.get("risk", "Low")
    words = b.split()
    for w in words:
        if len(w) > 2:
            for k, v in BUSINESS_DATA.items():
                if w in k:
                    return v.get("risk", "Low")
    return "Low"


def analyze_risk(business):
    risk = _get_risk(business)

    if risk == "Low":
        score = 20
        msg = "Low structural and regulatory risk with steady cash flow."
    elif risk == "Medium":
        score = 15
        msg = "Manageable operational risks. Requires discipline in inventory and rent control."
    else:
        score = 8
        msg = "Elevated capital risk. Tight supplier agreements and cash reserves recommended."

    return {
        "score": score,
        "level": risk,
        "message": msg
    }