from datetime import datetime

SUPPORTED_CLASSES = [9, 10, 11, 12]
_current_year = datetime.now().year
AVAILABLE_YEARS = [str(_current_year)]
MAX_WORKERS = 100
REQUEST_TIMEOUT = 15
