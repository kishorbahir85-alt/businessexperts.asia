from ai.business_data import BUSINESS_DATA

def _get_demand(business_name):
    b = (business_name or "").strip().lower()
    if b in BUSINESS_DATA:
        return BUSINESS_DATA[b].get("demand", "High")
    for k, v in BUSINESS_DATA.items():
        if k in b or b in k:
            return v.get("demand", "High")
    words = b.split()
    for w in words:
        if len(w) > 2:
            for k, v in BUSINESS_DATA.items():
                if w in k:
                    return v.get("demand", "High")
    return "High"


def analyze_demand(business):
    demand = _get_demand(business)

    if demand == "High":
        score = 20
        msg = "Strong consumer search volume and sustained demand."
    elif demand == "Medium":
        score = 15
        msg = "Consistent moderate consumer interest with stable recurring transactions."
    else:
        score = 10
        msg = "Niche market demand requiring focused targeted promotion."

    return {
        "score": score,
        "level": demand,
        "message": msg
    }