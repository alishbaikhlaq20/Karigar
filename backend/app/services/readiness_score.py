"""Evidence-weighted record-readiness score (0-100).

This measures how well a worker's records are organised and backed by evidence.
It is NOT a tax assessment. Every weight is listed in WEIGHTS so it can be
explained to a worker, a teacher or a bank.

Evidence strength of one record:
    receipt attached ............ 1.0
    traceable (bank / wallet) ... 0.7
    typed in by the worker ...... 0.4   (cash / no proof)
"""
from datetime import date
from decimal import Decimal

WEIGHTS = {
    "consistency": 25,   # records in each of the last 3 months
    "evidence": 25,      # average evidence strength of all records
    "expense_completeness": 15,  # completed jobs that have expenses logged
    "documents": 20,     # CNIC 8 + NTN 8 + trade licence 4
    "followup": 5,       # old completed jobs still unpaid
    "checklist": 10,     # profile 4 + income 3 + expenses 3
}
DIGITAL_METHODS = {"bank", "easypaisa", "jazzcash", "digital_wallet", "cheque", "card", "online"}
OVERDUE_DAYS = 30


def evidence_strength(has_receipt: bool, method) -> float:
    if has_receipt:
        return 1.0
    if (method or "").lower() in DIGITAL_METHODS:
        return 0.7
    return 0.4


def _month_back(today: date, n: int):
    y, m = today.year, today.month - n
    while m <= 0:
        m += 12
        y -= 1
    return (y, m)


def compute_score(*, today, profile_done, has_cnic, has_ntn, has_trade_license,
                  income_dates, evidence_values, income_count, expense_count,
                  completed_jobs, completed_jobs_with_expense, overdue_unpaid_jobs):
    """Pure function: every input is a plain value so it is easy to test."""
    parts = []

    # 1. Consistency: did money come in during each of the last 3 months?
    wanted = {_month_back(today, i) for i in range(3)}
    seen = {(d.year, d.month) for d in income_dates} & wanted
    consistency = WEIGHTS["consistency"] * len(seen) / 3
    parts.append(("consistency", consistency, f"{len(seen)}/3"))

    # 2. Evidence strength
    if evidence_values:
        avg = sum(evidence_values) / len(evidence_values)
    else:
        avg = 0.0
    parts.append(("evidence", WEIGHTS["evidence"] * avg, f"{round(avg * 100)}%"))

    # 3. Expense completeness
    if completed_jobs:
        ratio = completed_jobs_with_expense / completed_jobs
        detail = f"{completed_jobs_with_expense}/{completed_jobs}"
    else:
        ratio = 1.0 if expense_count > 0 else 0.0
        detail = "-"
    parts.append(("expense_completeness", WEIGHTS["expense_completeness"] * ratio, detail))

    # 4. Documents
    docs = (8 if has_cnic else 0) + (8 if has_ntn else 0) + (4 if has_trade_license else 0)
    n_docs = int(has_cnic) + int(has_ntn) + int(has_trade_license)
    parts.append(("documents", docs, f"{n_docs}/3"))

    # 5. Unpaid follow-up
    if completed_jobs:
        fu = WEIGHTS["followup"] * max(0, completed_jobs - overdue_unpaid_jobs) / completed_jobs
        detail = f"{overdue_unpaid_jobs} overdue"
    else:
        fu, detail = (float(WEIGHTS["followup"]) if income_count > 0 else 0.0), "-"
    parts.append(("followup", fu, detail))

    # 6. Checklist
    cl = (4 if profile_done else 0) + (3 if income_count > 0 else 0) + (3 if expense_count > 0 else 0)
    parts.append(("checklist", cl, ""))

    breakdown = [
        {"id": k, "points": round(v, 1), "max": WEIGHTS[k], "detail": d}
        for k, v, d in parts
    ]
    total = round(sum(v for _, v, _ in parts))
    return min(100, max(0, total)), breakdown


def tips_for(breakdown):
    """Ids of the three weakest areas (by share of points missed), for friendly tips."""
    gaps = sorted(breakdown, key=lambda b: (b["points"] - b["max"]))
    return [b["id"] for b in gaps if b["points"] < b["max"]][:3]
