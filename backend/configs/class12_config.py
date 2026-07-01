import os
from datetime import datetime

API_TYPE = os.getenv("BIEK_API_TYPE")
BASE_URL = os.getenv("BIEK_API_URL")
if not API_TYPE:
    raise ValueError("BIEK_API_TYPE environment variable is not set")
if not BASE_URL:
    raise ValueError("BIEK_API_URL environment variable is not set")

CLASS_NUM = 12
TOTAL_MARKS = 1100
MAX_WORKERS = 100
REQUEST_TIMEOUT = 15

FACULTY_OPTIONS = {
    "sm": "Pre-Medical",
    "se": "Pre-Engineering",
    "sg": "Science General",
    "com": "Commerce",
    "hmt": "Humanities",
}

def get_result_type_options(year):
    return {
        f"reg-p2-a-{year}": f"Regular Part II {year} Annual",
        f"pvt-p2-a-{year}": f"Private Part II {year} Annual",
    }

DEFAULT_FACULTY = "sm"

BIEK_ADMIN = os.getenv("BIEK_ADMIN")
if not BIEK_ADMIN:
    raise ValueError("BIEK_ADMIN environment variable is not set")

def get_biek_params(year: str | None = None) -> dict:
    y = year or str(datetime.now().year)
    return {
        "faculty": DEFAULT_FACULTY,
        "value": f"reg-p2-a-{y}",
        "admin": BIEK_ADMIN,
    }
