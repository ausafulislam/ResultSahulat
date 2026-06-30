import logging
import requests
from concurrent.futures import ThreadPoolExecutor, as_completed
from configs import get_class_config

logger = logging.getLogger(__name__)


def fetch_result(roll, year, student_class, faculty=None, result_type=None):
    try:
        config = get_class_config(student_class)

        if config.API_TYPE == "bsek":
            return _fetch_bsek_result(roll, year, config)
        elif config.API_TYPE == "biek":
            return _fetch_biek_result(roll, year, config, faculty, result_type)

        return None
    except Exception:
        return None


def _determine_result_status(data, total_marks):
    original_result = str(data.get("result", "")).strip()

    if original_result and original_result.lower() in ["pass", "fail"]:
        return original_result
    if original_result in ["1", "0"]:
        return "Pass" if original_result == "1" else "Fail"

    grade = str(data.get("grade", "")).upper().strip()
    if grade and grade not in ["N/A", "", "0"]:
        pass_grades = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "P", "PASS"]
        if grade in pass_grades or "PASS" in grade:
            return "Pass"
        return "Fail"

    obt_marks = data.get("obtMarks", 0)
    if total_marks and total_marks != "N/A" and total_marks != 0:
        percentage = (obt_marks / float(total_marks)) * 100
        return "Pass" if percentage >= 33 else "Fail"
    return "Fail"


def _determine_bsek_status(data):
    # Priority 1: Direct Results field from API (uppercase or lowercase)
    for key in ("Results", "results"):
        val = data.get(key)
        if val and str(val).strip().lower() in ("pass", "fail"):
            return str(val).strip()

    # Priority 2: Grade field (any casing or plural)
    for key in ("Grade", "grade", "Grades", "grades"):
        g = str(data.get(key, "")).strip().upper()
        bsek_pass_grades = {"A1", "A-ONE", "A", "B", "C", "D"}
        if g in bsek_pass_grades:
            return "Pass"
        if g == "F":
            return "Fail"
        if g and g not in ("NONE", "NULL", "", "N/A"):
            break

    # Priority 3: Percentage fallback (≥33%)
    obt = data.get("obtmarks", 0)
    total = data.get("totalmarks", 0)
    if obt and total:
        try:
            return "Pass" if (float(obt) / float(total) * 100) >= 33 else "Fail"
        except (ValueError, TypeError, ZeroDivisionError):
            pass

    return "Fail"


def _normalize_failed_subjects(data):
    failed = data.get("failedSubjects")
    if failed is None or failed == "NULL" or failed == "None" or failed == []:
        return []
    if isinstance(failed, str):
        if failed.upper() == "NULL" or failed.strip() == "":
            return []
        return failed
    return failed


def _fetch_bsek_result(roll, year, config):
    try:
        url = f"{config.BASE_URL}/{roll}?year={year}&password={config.PASSWORD}"
        logger.debug("BSEK API Request: %s", url)
        response = requests.get(url, timeout=config.REQUEST_TIMEOUT)

        if response.status_code == 200:
            body = response.json()
            if body.get("status") == "success":
                data_list = body.get("data", [])
                if data_list and len(data_list) > 0:
                    data = data_list[0]
                    student_name = (data.get("name") or "").strip()
                    if student_name:
                        try:
                            obt_marks = float(data.get("obtmarks", 0))
                        except (ValueError, TypeError):
                            obt_marks = 0
                        try:
                            total_marks = float(data.get("totalmarks", config.TOTAL_MARKS))
                        except (ValueError, TypeError):
                            total_marks = config.TOTAL_MARKS
                        result = {
                            "rollNo": data.get("currentrollno", str(roll)),
                            "studentName": student_name,
                            "fatherName": (data.get("fathername") or "").strip(),
                            "dob": data.get("dob", ""),
                            "obtMarks": obt_marks,
                            "totalMarks": total_marks,
                            "grade": data.get("Grade") or data.get("grade") or data.get("grades") or "N/A",
                            "instituteCode": (data.get("schoolcode") or "").strip() or "N/A",
                            "instituteName": data.get("sname", ""),
                            "result": _determine_bsek_status(data),
                            "failedSubjects": [],
                            "classNum": config.CLASS_NUM,
                        }
                        return result
        return None
    except requests.exceptions.RequestException:
        return None


def _fetch_biek_result(roll, year, config, faculty=None, result_type=None):
    try:
        faculty = faculty or config.BIEK_PARAMS.get("faculty", "sm")
        result_type = result_type or config.BIEK_PARAMS.get("value", f"reg-p{config.CLASS_NUM - 10}-a-{year}")

        payload = {
            "faculty": faculty,
            "value": result_type,
            "roll_no": str(roll),
            "matric_roll_no": "",
            "admin": config.BIEK_PARAMS.get("admin", "pksol"),
        }
        headers = {"Content-Type": "application/json"}

        logger.debug("BIEK API Request: %s | Payload: %s", config.BASE_URL, payload)

        response = requests.post(
            config.BASE_URL,
            json=payload,
            headers=headers,
            timeout=config.REQUEST_TIMEOUT,
        )

        if response.status_code == 200:
            data = response.json()
            if data and "detail" in data:
                detail = data["detail"]
                student_name = detail.get("applicant_name", "").strip()
                if student_name:
                    total_marks = config.TOTAL_MARKS

                    secured_total_raw = detail.get("secured_total", "N/A")
                    try:
                        secured_total_num = float(secured_total_raw) if secured_total_raw != "N/A" else 0
                    except (ValueError, TypeError):
                        secured_total_num = 0

                    result_data = {
                        "result": detail.get("result", ""),
                        "grade": detail.get("grade", ""),
                        "obtMarks": secured_total_num,
                    }
                    result_status = _determine_result_status(result_data, total_marks)

                    failed_subjects = detail.get("failed_subjects") or detail.get("failedSubjects")
                    if failed_subjects is None or failed_subjects == "NULL" or failed_subjects == "None" or failed_subjects == []:
                        failed_subjects = []
                    elif isinstance(failed_subjects, str):
                        if failed_subjects.upper() == "NULL" or failed_subjects.strip() == "":
                            failed_subjects = []

                    return {
                        "rollNo": detail.get("roll_no"),
                        "studentName": student_name,
                        "fatherName": detail.get("father_name", ""),
                        "obtMarks": secured_total_num,
                        "totalMarks": total_marks,
                        "grade": detail.get("grade", "N/A"),
                        "instituteCode": "N/A",
                        "result": result_status,
                        "failedSubjects": failed_subjects,
                        "classNum": config.CLASS_NUM,
                    }
        return None
    except requests.exceptions.RequestException:
        return None


def stream_results(roll_range, year, student_class, faculty=None, result_type=None):
    config = get_class_config(student_class)
    start_roll, end_roll = roll_range

    with ThreadPoolExecutor(max_workers=config.MAX_WORKERS) as executor:
        futures = {
            executor.submit(
                fetch_result, roll, year, student_class, faculty, result_type
            ): roll
            for roll in range(start_roll, end_roll + 1)
        }

        completed = 0
        total = len(futures)
        for future in as_completed(futures):
            completed += 1
            result = future.result()
            if result:
                yield result


def filter_results(results, search_type, query):
    if search_type in ["range", "individual"]:
        return results

    filtered = []
    query_lower = query.lower()
    query_upper = query.upper()

    for result in results:
        if search_type == "name":
            if query_lower in result.get("studentName", "").lower():
                filtered.append(result)
        elif search_type == "institute":
            if query_upper == result.get("instituteCode", "").upper():
                filtered.append(result)

    return filtered
