BUSINESS_PROFILES = {

    "tea stall": {
        "investment": 100000,
        "revenue_multiplier": 2.2,
        "expense_ratio": 0.65,
        "demand": "High",
        "competition": "Low",
        "risk": "Low",
        "related": [
            "coffee shop",
            "bakery"
        ]
    },

    "coffee shop": {
        "investment": 800000,
        "revenue_multiplier": 1.8,
        "expense_ratio": 0.75,
        "demand": "High",
        "competition": "High",
        "risk": "Medium",
        "related": [
            "tea stall",
            "bakery"
        ]
    },

    "bakery": {
        "investment": 600000,
        "revenue_multiplier": 2.0,
        "expense_ratio": 0.70,
        "demand": "High",
        "competition": "Medium",
        "risk": "Medium",
        "related": [
            "tea stall",
            "coffee shop"
        ]
    }
}