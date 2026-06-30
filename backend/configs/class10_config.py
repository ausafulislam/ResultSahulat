import os

API_TYPE = os.getenv("BSEK_API_TYPE")
BASE_URL = os.getenv("BSEK_API_URL")
PASSWORD = os.getenv("BSEK_PASSWORD")
if not API_TYPE:
    raise ValueError("BSEK_API_TYPE environment variable is not set")
if not BASE_URL:
    raise ValueError("BSEK_API_URL environment variable is not set")
if not PASSWORD:
    raise ValueError("BSEK_PASSWORD environment variable is not set")

CLASS_NUM = 10
TOTAL_MARKS = 1100
MIN_YEAR = 2011
MAX_WORKERS = 100
REQUEST_TIMEOUT = 15
