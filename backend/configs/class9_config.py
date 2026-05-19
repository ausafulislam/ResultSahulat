from datetime import datetime

API_TYPE = "bsek"
BASE_URL = "https://www.boardsahulat.com/api/results/search"
BOARD = "bsek"
CLASS_NUM = 9
TOTAL_MARKS = 550

MAX_WORKERS = 100
REQUEST_TIMEOUT = 15

_current_year = datetime.now().year
AVAILABLE_YEARS = [str(_current_year)]

BSEK_PARAMS = {"board": "bsek", "class": 9}

EXTRA_PARAMS = {}
