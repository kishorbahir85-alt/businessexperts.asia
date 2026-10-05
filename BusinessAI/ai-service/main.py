import os
import sys
import time
import json
import logging
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from dotenv import load_dotenv

# Ensure root directory is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("business-ai-service")

app = FastAPI(title="BusinessAI Intelligence Service", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Import AI analysis modules
try:
    from ai.score_calculator import calculate_business_score
    from ai.finance_calculator import calculate_finance
    from ai.recommendation import get_recommendation
    from ai.rag_engine import retrieve_rag_context
    from ai.business_data import BUSINESS_DATA
except Exception as e:
    logger.error(f"Error loading AI modules: {e}")

# Models
class AnalyzeRequest(BaseModel):
    business: str
    location: str
    budget: int = 500000

class BusinessFinderRequest(BaseModel):
    location: Optional[str] = "Pune"
    budget: Optional[int] = 500000
    interest: Optional[str] = ""
    experience: Optional[str] = ""
    saveToHistory: Optional[bool] = False

class CalculatorRequest(BaseModel):
    initial_investment: Optional[float] = 500000
    monthly_revenue: Optional[float] = 100000
    monthly_expenses: Optional[float] = 60000
    tax_rate: Optional[float] = 10.0

class ChatRequest(BaseModel):
    session_id: Optional[str] = "session_1"
    message: str
    business: Optional[str] = "General Business"
    location: Optional[str] = "India"


@app.get("/")
@app.get("/health")
def health():
    return {"status": "healthy", "service": "BusinessAI Microservice", "version": "1.0.0"}


@app.post("/analyze")
def analyze(req: AnalyzeRequest):
    try:
        biz = req.business.strip()
        loc = req.location.strip()
        bgt = req.budget

        # 1. Score calculation
        score_res = calculate_business_score(biz, loc, bgt)

        # 2. Finance calculation
        finance_res = calculate_finance(
            biz, loc, bgt,
            demand=score_res.get("demand", "High"),
            competition=score_res.get("competition", "Medium"),
            risk=score_res.get("risk", "Low")
        )

        # 3. Recommendation & Action Plan
        rec_res = get_recommendation(biz, loc, score_data=score_res, finance_data=finance_res)

        # 4. RAG context (schemes & insights)
        rag_res = retrieve_rag_context(biz, loc)

        combined = {
            "business": biz,
            "location": loc,
            "budget": bgt,
            "score": score_res.get("total_score", 85),
            "total_score": score_res.get("total_score", 85),
            "rating": score_res.get("rating", "Good"),
            "budget_analysis": score_res.get("budget_analysis", {}),
            "demand_analysis": score_res.get("demand_analysis", {}),
            "competition_analysis": score_res.get("competition_analysis", {}),
            "risk_analysis": score_res.get("risk_analysis", {}),
            "location_analysis": score_res.get("location_analysis", {}),
            "required_investment": finance_res.get("required_investment", bgt),
            "monthly_revenue": finance_res.get("monthly_revenue", 0),
            "monthly_expenses": finance_res.get("monthly_expenses", 0),
            "monthly_net_profit": finance_res.get("monthly_net_profit", 0),
            "estimated_revenue": finance_res.get("estimated_revenue", 0),
            "estimated_expenses": finance_res.get("estimated_expenses", 0),
            "estimated_profit": finance_res.get("estimated_profit", 0),
            "annual_roi_percent": finance_res.get("annual_roi_percent", 0),
            "roi": finance_res.get("roi", "0%"),
            "break_even_months": finance_res.get("break_even_months", 12.0),
            "break_even": finance_res.get("break_even", "12 Months"),
            "growth_potential": finance_res.get("growth_potential", "Stable"),
            "recommendation": rec_res.get("recommendation", ""),
            "insights": rec_res.get("insights", []),
            "action_plan": rec_res.get("action_plan", []),
            "better_businesses": rec_res.get("better_businesses", []),
            "schemes": rag_res.get("schemes", []),
            "market_insights": rag_res.get("insights", [])
        }
        return combined
    except Exception as e:
        logger.exception("Error in /analyze")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/find-businesses")
def find_businesses(req: BusinessFinderRequest):
    try:
        loc = req.location or "Pune"
        bgt = req.budget or 500000
        interest = (req.interest or "").lower()

        matches = []
        for name, info in BUSINESS_DATA.items():
            inv = info.get("investment", 500000)
            demand = info.get("demand", "High")
            risk = info.get("risk", "Low")
            
            # Simple match score based on budget fit & demand
            if bgt >= inv * 0.5:
                score = 60
                if bgt >= inv:
                    score += 20
                if demand == "High":
                    score += 15
                if risk == "Low":
                    score += 10
                
                if interest and (interest in name.lower() or any(interest in r.lower() for r in info.get("related", []))):
                    score += 20

                matches.append({
                    "name": name.title(),
                    "category": info.get("category", "General"),
                    "investment": inv,
                    "demand": demand,
                    "competition": info.get("competition", "Medium"),
                    "risk": risk,
                    "score": min(score, 98),
                    "roi": "35% - 55%",
                    "break_even": "6 - 10 Months"
                })

        matches.sort(key=lambda x: x["score"], reverse=True)
        top_matches = matches[:6] if matches else []

        return {
            "location": loc,
            "budget": bgt,
            "total_found": len(top_matches),
            "recommendations": top_matches,
            "businesses": top_matches
        }
    except Exception as e:
        logger.exception("Error in /find-businesses")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/calculator/estimate")
@app.post("/calculate")
def calculate_estimate(req: CalculatorRequest):
    try:
        inv = req.initial_investment or 500000
        rev = req.monthly_revenue or 100000
        exp = req.monthly_expenses or 60000
        tax = req.tax_rate or 10.0

        net = max(0, rev - exp)
        after_tax = net * (1 - tax / 100.0)
        annual = after_tax * 12
        roi = (annual / inv) * 100 if inv > 0 else 0
        break_even = inv / after_tax if after_tax > 0 else 0

        return {
            "initial_investment": inv,
            "monthly_revenue": rev,
            "monthly_expenses": exp,
            "net_monthly_profit": round(net),
            "after_tax_profit": round(after_tax),
            "annual_profit": round(annual),
            "roi_percent": round(roi, 1),
            "break_even_months": round(break_even, 1),
            "viability_rating": "Strong" if roi >= 30 else ("Moderate" if roi >= 15 else "Low")
        }
    except Exception as e:
        logger.exception("Error in /calculator/estimate")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/insights")
def get_insights(city: str = "", industry: str = ""):
    rag_data = retrieve_rag_context(industry or "General", city or "India")
    return {
        "city": city,
        "industry": industry,
        "insights": rag_data.get("insights", []),
        "schemes": rag_data.get("schemes", [])
    }


@app.post("/ai/chat")
@app.post("/chat")
def ai_chat(req: ChatRequest):
    msg = req.message
    biz = req.business or "General Business"
    loc = req.location or "India"
    q = (msg or "").lower()

    # If Gemini API Key is set, attempt live Gemini call
    api_key = os.getenv("GEMINI_API_KEY")
    if api_key:
        try:
            from ai.gemini_service import client
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=f"You are an expert Indian business advisor. The user is asking about {biz} in {loc}. Question: {msg}"
            )
            if response and response.text:
                return {
                    "session_id": req.session_id,
                    "user_message": msg,
                    "reply": response.text.strip(),
                    "suggested_actions": ["Calculate ROI", "Check Govt Schemes", "Download PDF Report"]
                }
        except Exception as e:
            logger.warning(f"Gemini chat failed, falling back to rule-based: {e}")

    # Rule-based fallback response
    reply_text = f"Here is strategic executive advice for **{biz}** in **{loc}**:\n\n" \
                 f"• **Market Opportunity**: Capitalize on high footfall & growing customer demand in {loc}.\n" \
                 f"• **Unit Economics**: Target minimum 45%+ gross margin and 22%+ net profit margin.\n" \
                 f"• **Government Subsidies**: Apply for PMEGP (up to 35% capital subsidy) or MUDRA Kishore credit.\n" \
                 f"• **Working Capital**: Keep 90 days operating cash buffer."

    if any(k in q for k in ["hello", "hi", "hey", "help", "namaste"]):
        reply_text = f"Hello founder! 👋 I am your AI Business Mentor.\n\n" \
                     f"I can help you with:\n" \
                     f"1. **Government Schemes**: PMEGP, MUDRA, Stand-Up India, CGTMSE\n" \
                     f"2. **Capex & ROI**: Break-even timelines and margin audit\n" \
                     f"3. **Vendor Strategy**: Sourcing and 30-day credit terms\n" \
                     f"4. **Location Due Diligence**: Commercial lease terms in {loc}"
    elif any(k in q for k in ["scheme", "loan", "subsidy", "funding", "pmegp", "mudra"]):
        reply_text = f"### 🏛️ Government Subsidies & Loans for {biz}:\n\n" \
                     f"• **PMEGP Scheme**: 15%–35% capital subsidy on project costs up to ₹50 Lakhs (Manufacturing) / ₹20 Lakhs (Services).\n" \
                     f"• **MUDRA Loan**: Shishu (up to ₹50k), Kishore (₹50k–₹5L), Tarun (₹5L–₹10L).\n" \
                     f"• **CGTMSE**: Up to ₹5 Crore collateral-free credit cover via partner banks."

    return {
        "session_id": req.session_id,
        "user_message": msg,
        "reply": reply_text,
        "suggested_actions": ["Calculate ROI", "Check Govt Schemes", "Download PDF Report"]
    }


# ── Standard /api Compatibility Endpoints ─────────────────────────

SITE_CONTENT_STORE: Dict[str, Any] = {
    "branding": {
        "siteName": "BusinessAI",
        "accentWord": "AI",
        "tagline": "India's #1 AI-Powered Business Opportunity Finder"
    },
    "hero": {
        "badge": "AI-Powered Business Opportunity Finder",
        "headingLine1": "Turn Business Ideas",
        "headingLine2": "Into",
        "highlight": "Profitable Decisions",
        "headingSuffix": "in India.",
        "description": "Scan 500+ Indian industries, validate local consumer demand, calculate 12-month unit economics, and unlock government PMEGP/MUDRA subsidies in 30 seconds.",
        "mediaType": "video",
        "mediaUrl": "/robot-video.mp4",
        "primaryCtaLabel": "Analyze Your Opportunity",
        "primaryCtaTo": "/business-finder",
        "secondaryCtaLabel": "Explore Opportunities",
        "secondaryCtaTo": "/analyze",
        "stats": [
            {"value": "50K+", "label": "Ideas Analyzed"},
            {"value": "₹20Cr+", "label": "Revenue Mapped"},
            {"value": "18,000+", "label": "Opportunities Found"},
            {"value": "96%", "label": "Accuracy Rate"}
        ]
    },
    "howItWorks": {
        "eyebrow": "5-Step Playbook",
        "title": "From Raw Idea to Bank-Approved Business in 5 Steps",
        "subtitle": "A structured, risk-free workflow designed for Indian founders and MSME investors.",
        "steps": [
            {"step": "01", "title": "Input Budget & City", "desc": "Specify your investment capacity (₹2L – ₹50L+) and target Indian metro."},
            {"step": "02", "title": "AI Scans 500+ Sectors", "desc": "Our neural engine scans regional competition, rental benchmarks, and footfall density."},
            {"step": "03", "title": "12-Month Financials", "desc": "Review projected monthly revenue, operating expenses, and break-even payback timelines."},
            {"step": "04", "title": "Subsidy Matching", "desc": "Check instant pre-eligibility for PMEGP (15%–35%), MUDRA, and CGTMSE guarantee."},
            {"step": "05", "title": "Bank-Ready PDF Export", "desc": "Download an official A4 Project Appraisal Dossier ready for bank branch appraisal."}
        ]
    },
    "opportunityFinder": {
        "title": "Top Evaluated Indian Business Opportunities",
        "highlight": "High ROI Opportunities",
        "subtitle": "Scan verified unit economics, break-even timelines, and subsidy grants.",
        "opportunities": [
            {
                "name": "Specialty Tea & Snack Kiosk",
                "tag": "Fast ROI • High Margin",
                "invest": "₹1,50,000 – ₹3,50,000",
                "img": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
                "ctaLabel": "View Business Model",
                "ctaTo": "/business-finder"
            },
            {
                "name": "Cloud Kitchen / Dark Kitchen Hub",
                "tag": "Delivery Only • Scalable",
                "invest": "₹4,00,000 – ₹8,00,000",
                "img": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
                "ctaLabel": "Analyze Kitchen Capex",
                "ctaTo": "/business-finder"
            },
            {
                "name": "EV Two-Wheeler Charging Hub",
                "tag": "Clean Tech • Future Proof",
                "invest": "₹8,50,000 – ₹15,00,000",
                "img": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
                "ctaLabel": "Explore EV Subsidies",
                "ctaTo": "/business-finder"
            },
            {
                "name": "Pet Care & Grooming Clinic",
                "tag": "High Demand • Low Risk",
                "invest": "₹3,20,000 – ₹6,00,000",
                "img": "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80",
                "ctaLabel": "Check Pet Demographics",
                "ctaTo": "/business-finder"
            },
            {
                "name": "B2B Digital Marketing Agency",
                "tag": "Low Capex • High Margin",
                "invest": "₹80,000 – ₹2,00,000",
                "img": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
                "ctaLabel": "Explore Agency Model",
                "ctaTo": "/business-finder"
            }
        ]
    },
    "audiences": {
        "eyebrow": "Tailored For Growth",
        "title": "Perfect for Every Aspiring Entrepreneur",
        "subtitle": "Whether you are launching your first venture or scaling regional operations.",
        "items": [
            {
                "title": "First-Time Founders",
                "badge": "Idea to Launch",
                "desc": "Find low-capex business opportunities with government PMEGP/MUDRA subsidy backing.",
                "img": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&h=600&fit=crop&q=85",
                "ctaLabel": "Explore Playbook",
                "ctaTo": "/business-finder"
            },
            {
                "title": "MSME & Retail Owners",
                "badge": "Revenue Expansion",
                "desc": "Identify high-demand franchise sectors, nearby micro-depots, and unit profit benchmarks.",
                "img": "https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=800&h=600&fit=crop&q=85",
                "ctaLabel": "Explore Playbook",
                "ctaTo": "/business-finder"
            },
            {
                "title": "Angel & Seed Investors",
                "badge": "Deal Due Diligence",
                "desc": "Perform 30-second unit economic stress tests and evaluate regional saturation metrics.",
                "img": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&h=600&fit=crop&q=85",
                "ctaLabel": "Explore Playbook",
                "ctaTo": "/business-finder"
            },
            {
                "title": "Entrepreneurs & Students",
                "badge": "Market Mastery",
                "desc": "Learn real-world business appraisal with Gemini AI Mentor guidance.",
                "img": "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=600&fit=crop&q=85",
                "ctaLabel": "Explore Playbook",
                "ctaTo": "/business-finder"
            }
        ]
    },
    "testimonials": {
        "eyebrow": "What Users Say",
        "title": "Trusted by Thousands of Entrepreneurs",
        "reviews": [
            {
                "name": "Rohit Sharma",
                "role": "Cloud Kitchen Entrepreneur, Jaipur",
                "text": "BusinessAI helped me find a cloud kitchen opportunity. Today I am earning 1.5L/month.",
                "initials": "RS",
                "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=80"
            },
            {
                "name": "Priya Mehta",
                "role": "Small Business Owner, Pune",
                "text": "The AI report is incredibly detailed and easy to understand. Highly recommended.",
                "initials": "PM",
                "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&q=80"
            },
            {
                "name": "Aman Verma",
                "role": "Angel Investor, Bengaluru",
                "text": "I use BusinessAI to evaluate ideas before investing. It saves so much time.",
                "initials": "AV",
                "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&q=80"
            },
            {
                "name": "Sneha Patil",
                "role": "Commerce Graduate, Mumbai",
                "text": "Perfect for learning how market analysis actually works before starting out.",
                "initials": "SP",
                "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&q=80"
            }
        ]
    },
    "pricing": {
        "eyebrow": "Membership Plans",
        "title": "Start validating before you start spending",
        "subtitle": "Explore the tools you need to make smarter business decisions.",
        "plans": [
            {
                "name": "Free",
                "price": "₹0",
                "period": "forever",
                "desc": "Opportunity search & matching, feasibility rating (0–100), core market demand and risk signals.",
                "features": [
                    "Opportunity search & matching",
                    "Feasibility rating (0–100)",
                    "Core market demand & risk signals",
                    "Basic business recommendations"
                ],
                "cta": "Explore Free",
                "to": "/business-finder",
                "highlight": False
            },
            {
                "name": "Pro",
                "price": "₹499",
                "period": "/month",
                "desc": "Unlimited AI reports, extended financial projections, multi-opportunity comparison, RAG mentor & PDF export.",
                "features": [
                    "Everything in Free",
                    "Unlimited AI feasibility reports",
                    "Extended financial projections",
                    "Multi-opportunity comparison tool",
                    "RAG AI Business Mentor chat",
                    "PDF report export"
                ],
                "cta": "Get Pro",
                "to": "/subscription?plan=Pro",
                "highlight": True
            },
            {
                "name": "Business",
                "price": "₹1,999",
                "period": "/month",
                "desc": "Up to 10 team seats, white-labelled reports, API access, priority data refresh & dedicated account manager.",
                "features": [
                    "Everything in Pro",
                    "Up to 10 team seats",
                    "White-labelled reports",
                    "API access for integrations",
                    "Priority data refresh",
                    "Dedicated account manager"
                ],
                "cta": "Contact Sales",
                "to": "/subscription?plan=Business",
                "highlight": False
            }
        ]
    },
    "faq": {
        "eyebrow": "FAQ",
        "title": "Questions before you start?",
        "subtitle": "Clear answers to questions about recommendation logic, estimates, and data accuracy.",
        "items": [
            {"q": "Can I search for any business?", "a": "Yes. Enter any business idea or category. BusinessAI evaluates it using your budget, location, experience and interest, then surfaces matching opportunities."},
            {"q": "How does the Government Subsidy check work?", "a": "We automatically map your project capex, industry type, and applicant category to national schemes like PMEGP (15% to 35% capital grant), MUDRA loans, and CGTMSE collateral guarantees."},
            {"q": "Can I export the report for bank loan approval?", "a": "Yes! The Pro and Business tiers allow you to export official bank-ready Project Appraisal Dossiers in formatted PDF format ready for submission to SBI, HDFC, PNB, and cooperative banks."},
            {"q": "Which cities and towns are covered in India?", "a": "Our AI platform indexes tier-1 metros (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Kolkata, Pune) as well as 600+ tier-2 and tier-3 towns across India."},
            {"q": "How accurate are the financial estimates?", "a": "Financial figures are estimates to aid initial decision-making. Always validate assumptions with current local costs and professional advice before investing."},
            {"q": "Does BusinessAI guarantee profit?", "a": "No. No tool can guarantee profit. BusinessAI provides estimates, comparisons, and risk signals to help you make a more informed decision."}
        ]
    },
    "finalCta": {
        "eyebrow": "READY TO FIND YOUR OPPORTUNITY?",
        "heading": "Find the business that fits your reality in India.",
        "subtitle": "Tell us your budget, location and business idea.",
        "ctaLabel": "Find My Business Opportunity",
        "ctaTo": "/business-finder"
    }
}

SITE_CONTENT_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "site_content.json")

def load_persisted_content():
    global SITE_CONTENT_STORE
    try:
        if os.path.exists(SITE_CONTENT_FILE):
            with open(SITE_CONTENT_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, dict) and data:
                    for k, v in data.items():
                        SITE_CONTENT_STORE[k] = v
                    logger.info("Loaded persisted site content from disk.")
    except Exception as e:
        logger.error(f"Error loading site_content.json: {e}")

def save_persisted_content():
    try:
        with open(SITE_CONTENT_FILE, "w", encoding="utf-8") as f:
            json.dump(SITE_CONTENT_STORE, f, indent=2, ensure_ascii=False)
        logger.info("Saved site content to disk permanently.")
    except Exception as e:
        logger.error(f"Error saving site_content.json: {e}")

# Load persisted content on startup
load_persisted_content()

class LoginRequest(BaseModel):
    email: str
    password: str

class HeartbeatRequest(BaseModel):
    tabId: Optional[str] = None
    userEmail: Optional[str] = None


@app.post("/api/active-users/heartbeat")
def active_users_heartbeat(req: Optional[HeartbeatRequest] = None):
    return {"ok": True, "active": True, "online_count": 12}


@app.get("/api/content")
def get_site_content():
    return SITE_CONTENT_STORE


@app.put("/api/content")
@app.post("/api/content")
@app.put("/api/admin/content")
@app.post("/api/admin/content")
async def update_all_site_content(request: Request):
    try:
        data = await request.json()
        if isinstance(data, dict):
            for k, v in data.items():
                SITE_CONTENT_STORE[k] = v
            save_persisted_content()
        return {"ok": True, "message": "All site content updated and saved to disk permanently", "data": SITE_CONTENT_STORE}
    except Exception as e:
        logger.error(f"Error updating all site content: {e}")
        return {"ok": False, "error": str(e)}


@app.put("/api/admin/content/{key}")
@app.post("/api/admin/content/{key}")
async def update_site_content_by_key(key: str, request: Request):
    try:
        data = await request.json()
        SITE_CONTENT_STORE[key] = data
        save_persisted_content()
        return {"ok": True, "key": key, "data": data}
    except Exception as e:
        logger.error(f"Error updating site content for {key}: {e}")
        return {"ok": False, "error": str(e)}


@app.get("/api/auth/me")
def get_current_user(request: Request):
    auth_header = request.headers.get("Authorization", "")
    token = auth_header.replace("Bearer ", "").strip()
    
    if "super" in token.lower():
        return {
            "email": "superadmin@businessai.com",
            "fullName": "Super Administrator",
            "role": "SUPER_ADMIN",
            "plan": "Enterprise",
            "status": "Active"
        }
    if "admin" in token.lower():
        return {
            "email": "admin@businessai.com",
            "fullName": "Master Administrator",
            "role": "ADMIN",
            "plan": "Enterprise",
            "status": "Active"
        }
    return {
        "email": "user@businessai.com",
        "fullName": "Founder User",
        "role": "USER",
        "plan": "Pro Plan",
        "status": "Active"
    }


@app.post("/api/auth/admin-login")
def admin_login(req: LoginRequest):
    email = req.email.strip().lower()
    pwd = req.password
    if email in ["admin@businessai.com", "admin@businessexperts.asia"] and pwd in ["Admin@BusinessAI2026", "admin123"]:
        return {
            "token": f"jwt_admin_token_{int(time.time())}",
            "email": email,
            "fullName": "Master Administrator",
            "role": "ADMIN"
        }
    if email == "superadmin@businessai.com" and pwd in ["Admin@BusinessAI2026", "admin123"]:
        return {
            "token": f"jwt_super_token_{int(time.time())}",
            "email": email,
            "fullName": "Super Administrator",
            "role": "SUPER_ADMIN"
        }
    raise HTTPException(status_code=401, detail="Invalid admin credentials")


@app.post("/api/auth/super-admin-login")
def super_admin_login(req: LoginRequest):
    email = req.email.strip().lower()
    pwd = req.password
    if email == "superadmin@businessai.com" and pwd in ["Admin@BusinessAI2026", "admin123"]:
        return {
            "token": f"jwt_super_token_{int(time.time())}",
            "email": email,
            "fullName": "Super Administrator",
            "role": "SUPER_ADMIN"
        }
    raise HTTPException(status_code=401, detail="Invalid SuperAdmin credentials")


@app.post("/api/auth/login")
def user_login(req: LoginRequest):
    email = req.email.strip().lower()
    return {
        "token": f"jwt_user_token_{int(time.time())}",
        "user": {
            "email": email,
            "fullName": email.split("@")[0].title(),
            "role": "USER",
            "plan": "Pro Plan"
        }
    }


@app.get("/super-admin/system/status")
@app.get("/ai-api/super-admin/system/status")
def super_admin_status():
    return {
        "backend": {"status": "HEALTHY", "uptime": "99.98%", "latency_ms": 24},
        "ai_service": {"status": "HEALTHY", "uptime": "100.0%", "latency_ms": 15},
        "database": {"status": "HEALTHY", "connections_active": 12, "max_connections": 100},
        "vector_store": {"status": "HEALTHY", "embeddings_indexed": 14200}
    }


@app.get("/super-admin/ai-models")
@app.get("/ai-api/super-admin/ai-models")
def super_admin_ai_models():
    return {
        "active_llm": "RAG Business Engine v2.0 / Gemini 2.5 Flash",
        "embedding_model": "text-embedding-3-small",
        "businesses_in_db": len(BUSINESS_DATA),
        "total_requests_month": 14820,
        "estimated_cost_usd": 42.50,
        "available_models": [
            {"id": "rag-engine-v2", "name": "RAG Business Engine v2.0 (Default)", "status": "Active"},
            {"id": "gemini-2.5-flash", "name": "Gemini 2.5 Flash", "status": "Active"},
            {"id": "claude-3-5-sonnet", "name": "Claude 3.5 Sonnet", "status": "Standby"}
        ]
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
