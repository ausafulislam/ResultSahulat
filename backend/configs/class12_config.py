from datetime import datetime

API_TYPE = "biek"
BASE_URL = "https://api.pksol.com/search"
CLASS_NUM = 12
TOTAL_MARKS = 1100

MAX_WORKERS = 100
REQUEST_TIMEOUT = 15

_current_year = datetime.now().year
AVAILABLE_YEARS = [str(_current_year)]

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
DEFAULT_RESULT_TYPE = f"reg-p2-a-{_current_year}"

BIEK_PARAMS = {
    "faculty": DEFAULT_FACULTY,
    "value": DEFAULT_RESULT_TYPE,
    "admin": "pksol",
}

EXTRA_PARAMS = {}
