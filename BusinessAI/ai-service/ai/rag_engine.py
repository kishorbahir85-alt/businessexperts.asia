# Simple RAG retrieval module for Business Opportunity Finder AI

GOVERNMENT_SCHEMES_DB = [
    {
        "title": "Prime Minister Employment Generation Programme (PMEGP)",
        "max_subsidy": "Up to ₹25 Lakhs (35% capital subsidy for rural area)",
        "eligibility": "First-time entrepreneurs, age 18+, MSME manufacturing or service ventures.",
        "link": "https://kviconline.gov.in"
    },
    {
        "title": "MUDRA Loan Scheme (Kishor / Tarun)",
        "max_subsidy": "Collateral-free business credit up to ₹10 Lakhs",
        "eligibility": "Small business enterprises, vendors, traders, food service operators.",
        "link": "https://www.mudra.org.in"
    },
    {
        "title": "Stand-Up India Scheme",
        "max_subsidy": "Bank loans from ₹10 Lakhs to ₹1 Crore",
        "eligibility": "Women entrepreneurs or SC/ST founders setting up greenfield units.",
        "link": "https://www.standupmitra.in"
    }
]

MARKET_INSIGHTS_DB = [
    {
        "id": 1,
        "title": "Rising Demand for Cloud Kitchens in Tier 1 & Tier 2 Cities",
        "category": "Food & Beverage",
        "growth": "+24% YoY",
        "summary": "Online food delivery adoption is creating high-margin opportunities for low-rent cloud kitchens with lower initial capex.",
        "recommended_cities": ["Mumbai", "Pune", "Bangalore", "Delhi", "Hyderabad"]
    },
    {
        "id": 2,
        "title": "Electronics & Mobile Repair Services Surge in Commercial Hubs",
        "category": "Services & Repair",
        "growth": "+18% YoY",
        "summary": "High device ownership combined with rising refurbishment demand makes local repair hubs low-risk, high-ROI ventures.",
        "recommended_cities": ["Pune", "Bangalore", "Hyderabad", "Delhi"]
    },
    {
        "id": 3,
        "title": "Specialty Coffee Shops Outperforming Traditional Cafes",
        "category": "Food & Beverage",
        "growth": "+31% YoY",
        "summary": "Young professionals favor premium artisanal coffee and comfortable working ambiances in tech hubs.",
        "recommended_cities": ["Bangalore", "Mumbai", "Pune", "Hyderabad"]
    }
]

def retrieve_rag_context(business: str, location: str) -> dict:
    """Retrieve relevant government schemes and market insights context based on query."""
    business_lower = business.lower()
    location_lower = location.lower()

    relevant_schemes = GOVERNMENT_SCHEMES_DB
    relevant_insights = [
        item for item in MARKET_INSIGHTS_DB
        if any(c.lower() in location_lower for c in item["recommended_cities"]) or
        item["category"].lower() in business_lower
    ]
    if not relevant_insights:
        relevant_insights = MARKET_INSIGHTS_DB[:2]

    return {
        "schemes": relevant_schemes,
        "insights": relevant_insights
    }
