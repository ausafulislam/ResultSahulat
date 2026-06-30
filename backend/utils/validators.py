from datetime import datetime
from config import SUPPORTED_CLASSES


def validate_roll_range(start_roll, end_roll):
    try:
        start = int(start_roll)
        end = int(end_roll)

        if start < 0 or end < 0:
            return False, "Roll numbers must be positive"

        if start > end:
            return False, "Start roll cannot be greater than end roll"

        if (end - start) > 10000:
            return False, "Range cannot exceed 10000 roll numbers"

        return True, None
    except (ValueError, TypeError):
        return False, "Invalid roll number format"


def validate_search_query(search_type, query):
    if search_type in ["range", "individual"]:
        return True, None

    if not query or not query.strip():
        return False, f"Please enter a {search_type} to search"

    if len(query) > 100:
        return False, "Query is too long"

    return True, None


def validate_year(year, class_num=None):
    try:
        year_int = int(year)
        current = datetime.now().year
        if class_num in [9, 10]:
            from configs import get_class_config
            config = get_class_config(class_num)
            min_year = getattr(config, 'MIN_YEAR', 2011)
        else:
            min_year = 2020
        if min_year <= year_int <= current:
            return True, None
        return False, "Invalid year"
    except (ValueError, TypeError):
        return False, "Invalid year format"


def validate_class(student_class):
    try:
        class_int = int(student_class)
        if class_int in SUPPORTED_CLASSES:
            return True, None
        return False, "Invalid class"
    except (ValueError, TypeError):
        return False, "Invalid class format"
