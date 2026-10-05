import os
import json
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise Exception("GEMINI_API_KEY not found in .env")

client = genai.Client(api_key=API_KEY)


def analyze_business_with_ai(business, location, budget):

    prompt = f"""
You are an expert business consultant.

Analyse this business opportunity.

Business: {business}
Location: {location}
Budget: ₹{budget}

Return ONLY valid JSON.

Required JSON:

{{
  "business": "{business}",
  "location": "{location}",
  "score": 0,
  "rating": "",
  "budget_analysis": {{
    "score": 0,
    "level": "",
    "message": ""
  }},
  "demand_analysis": {{
    "score": 0,
    "level": "",
    "message": ""
  }},
  "competition_analysis": {{
    "score": 0,
    "level": "",
    "message": ""
  }},
  "risk_analysis": {{
    "score": 0,
    "level": "",
    "message": ""
  }},
  "location_analysis": {{
    "score": 0,
    "message": ""
  }},
  "recommendation": "",
  "better_businesses": [],
  "estimated_revenue": 0,
  "estimated_expenses": 0,
  "estimated_profit": 0,
  "roi": "",
  "break_even": "",
  "growth_potential": ""
}}

Rules:
- Return JSON only.
- No markdown.
- No explanation.
- All keys are mandatory.
"""

    last_error = None

    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt,
            )

            text = response.text.strip()

            if text.startswith("```"):
                text = (
                    text.replace("```json", "")
                    .replace("```", "")
                    .strip()
                )

            return json.loads(text)

        except Exception as e:
            last_error = e
            time.sleep(2)

    raise last_error