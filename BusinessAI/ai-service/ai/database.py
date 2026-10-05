import os
import mysql.connector
from ai.business_data import BUSINESS_DATA

def get_connection():
    try:
        return mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=os.getenv("DB_USER", "businessuser"),
            password=os.getenv("DB_PASSWORD", "Business@123"),
            database=os.getenv("DB_NAME", "business_opportunity_finder"),
            port=int(os.getenv("DB_PORT", 3306)),
            connection_timeout=3
        )
    except Exception as e:
        return None


def get_business_by_name(name):
    clean_name = (name or "").strip().lower()
    
    # 1. Try MySQL Database
    conn = get_connection()
    if conn:
        try:
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                "SELECT * FROM businesses WHERE LOWER(name)=LOWER(%s) OR %s LIKE CONCAT('%%', LOWER(name), '%%') LIMIT 1",
                (clean_name, clean_name)
            )
            business = cursor.fetchone()
            cursor.close()
            conn.close()
            if business:
                return business
        except Exception:
            pass

    # 2. Fallback to rich in-memory BUSINESS_DATA dataset
    if clean_name in BUSINESS_DATA:
        item = BUSINESS_DATA[clean_name]
        return {
            "name": name.title(),
            "investment": item.get("investment", 500000),
            "revenue_multiplier": 2.2,
            "expense_ratio": 0.65,
            "demand": item.get("demand", "High"),
            "competition": item.get("competition", "Medium"),
            "risk": item.get("risk", "Low"),
            "related_businesses": ",".join(item.get("related", ["Coffee Shop", "Bakery"]))
        }

    # 3. Fuzzy search in BUSINESS_DATA
    for key, item in BUSINESS_DATA.items():
        if key in clean_name or clean_name in key:
            return {
                "name": key.title(),
                "investment": item.get("investment", 500000),
                "revenue_multiplier": 2.2,
                "expense_ratio": 0.65,
                "demand": item.get("demand", "High"),
                "competition": item.get("competition", "Medium"),
                "risk": item.get("risk", "Low"),
                "related_businesses": ",".join(item.get("related", ["Coffee Shop", "Bakery"]))
            }

    # 4. Default smart heuristic profile
    return {
        "name": (name or "Venture").title(),
        "investment": 500000,
        "revenue_multiplier": 2.1,
        "expense_ratio": 0.65,
        "demand": "High",
        "competition": "Medium",
        "risk": "Low",
        "related_businesses": "Coffee Shop,Bakery,Tea Shop"
    }


def get_businesses_by_names(names):
    businesses = []
    for n in names:
        if isinstance(n, str) and n.strip():
            b = get_business_by_name(n.strip())
            if b:
                businesses.append(b)
    return businesses