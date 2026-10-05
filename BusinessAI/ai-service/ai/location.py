HIGH_OPPORTUNITY_CITIES = [
    "mumbai",
    "pune",
    "bangalore",
    "delhi",
    "hyderabad",
    "chennai"
]


def analyze_location(location):
    """
    Analyze whether the location is suitable for starting a business.
    """

    location = location.lower()

    if location in HIGH_OPPORTUNITY_CITIES:
        return {
            "score": 20,
            "message": f"{location.title()} is a high-opportunity city."
        }

    return {
        "score": 15,
        "message": f"{location.title()} has moderate business opportunities."
    }