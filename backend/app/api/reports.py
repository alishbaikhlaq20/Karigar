"""
Reports API
-----------
One endpoint that calculates the whole financial report on the server,
so the frontend does not need to make hundreds of requests and the
money rules live in one tested place.

Money rules (cash basis for income and expenses):
- Received income  = regular income transactions + job payments
- Expenses         = regular expense transactions + job expenses
                     + standalone business expenses
- Net cash         = received income - expenses
- The full agreed job amount is NEVER added to received income.
- Outstanding money is shown separately and never added to income.
- Old "Udhaar" payments are NOT added to income (they are shown on
  their own) so the same money is not counted twice.
"""

from collections import defaultdict
from datetime import date
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models.job import Job, JobExpense, JobPayment
from app.models.transaction import FinancialTransaction
from app.models.udhaar import UdhaarRecord
from app.models.user import User

router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)

ZERO = Decimal("0.00")


def money(value) -> Decimal:
    if value is None:
        return ZERO
    return Decimal(str(value))


def fmt(value: Decimal) -> str:
    return f"{value.quantize(Decimal('0.01')):.2f}"


def in_range(day: date, start: Optional[date], end: Optional[date]) -> bool:
    if start and day < start:
        return False
    if end and day > end:
        return False
    return True


@router.get("/summary")
def get_report_summary(
    start: Optional[date] = Query(default=None),
    end: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if start and end and start > end:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    uid = current_user.id

    # ------------------------------------------------
    # LOAD THE USER'S OWN DATA ONLY
    # ------------------------------------------------
    transactions = db.query(FinancialTransaction).filter(
        FinancialTransaction.user_id == uid
    ).all()

    jobs = db.query(Job).filter(Job.user_id == uid).all()
    jobs_by_id = {job.id: job for job in jobs}

    payments = db.query(JobPayment).filter(JobPayment.user_id == uid).all()
    expenses = db.query(JobExpense).filter(JobExpense.user_id == uid).all()
    udhaar_records = db.query(UdhaarRecord).filter(
        UdhaarRecord.user_id == uid
    ).all()

    # ------------------------------------------------
    # LIFETIME TOTALS PER JOB (used for job performance)
    # ------------------------------------------------
    received_by_job = defaultdict(lambda: ZERO)
    for p in payments:
        received_by_job[p.job_id] += money(p.amount)

    expenses_by_job = defaultdict(lambda: ZERO)
    for e in expenses:
        if e.job_id is not None:
            expenses_by_job[e.job_id] += money(e.amount)

    # ------------------------------------------------
    # BUILD ONE COMBINED LIST OF CASH RECORDS IN RANGE
    # ------------------------------------------------
    records = []

    for t in transactions:
        if not in_range(t.transaction_date, start, end):
            continue
        records.append({
            "id": f"transaction-{t.id}",
            "source": "transaction",
            "date": t.transaction_date,
            "type": t.transaction_type,
            "category": t.category,
            "description": t.description or "",
            "client_name": None,
            "amount": money(t.amount),
        })

    for p in payments:
        if not in_range(p.payment_date, start, end):
            continue
        job = jobs_by_id.get(p.job_id)
        records.append({
            "id": f"job-payment-{p.id}",
            "source": "job_payment",
            "date": p.payment_date,
            "type": "income",
            "category": "job_payment",
            "description": p.note or "",
            "client_name": job.client_name if job else None,
            "amount": money(p.amount),
        })

    for e in expenses:
        if not in_range(e.expense_date, start, end):
            continue
        job = jobs_by_id.get(e.job_id) if e.job_id else None
        records.append({
            "id": f"{'job' if e.job_id else 'business'}-expense-{e.id}",
            "source": "job_expense" if e.job_id else "business_expense",
            "date": e.expense_date,
            "type": "expense",
            "category": e.category or "Other",
            "description": e.description or "",
            "client_name": job.client_name if job else None,
            "amount": money(e.amount),
        })

    records.sort(key=lambda r: (r["date"], r["id"]), reverse=True)

    # ------------------------------------------------
    # CASH TOTALS, CATEGORIES, MONTHLY
    # ------------------------------------------------
    income_total = ZERO
    expense_total = ZERO
    job_expense_total = ZERO
    business_expense_total = ZERO
    job_payment_total = ZERO

    income_cats = defaultdict(lambda: ZERO)
    expense_cats = defaultdict(lambda: ZERO)
    months = defaultdict(lambda: {"income": ZERO, "expenses": ZERO})

    for r in records:
        month = r["date"].strftime("%Y-%m")
        if r["type"] == "income":
            income_total += r["amount"]
            income_cats[r["category"]] += r["amount"]
            months[month]["income"] += r["amount"]
            if r["source"] == "job_payment":
                job_payment_total += r["amount"]
        elif r["type"] == "expense":
            expense_total += r["amount"]
            expense_cats[r["category"]] += r["amount"]
            months[month]["expenses"] += r["amount"]
            if r["source"] == "job_expense":
                job_expense_total += r["amount"]
            elif r["source"] == "business_expense":
                business_expense_total += r["amount"]

    # ------------------------------------------------
    # JOB PERFORMANCE (jobs whose job date is in range)
    # ------------------------------------------------
    job_rows = []
    agreed_total = ZERO
    earned_total = ZERO
    job_received_total = ZERO
    job_outstanding_total = ZERO
    job_expenses_lifetime_total = ZERO

    for job in sorted(jobs, key=lambda j: (j.job_date, j.id), reverse=True):
        if not in_range(job.job_date, start, end):
            continue

        agreed = money(job.agreed_amount)
        received = received_by_job[job.id]
        job_exp = expenses_by_job[job.id]
        completed = job.work_status == "completed"
        cancelled = job.work_status == "cancelled"

        earned = agreed if completed else ZERO
        outstanding = ZERO if cancelled else max(agreed - received, ZERO)

        if cancelled:
            payment_status = "cancelled"
        elif outstanding <= ZERO:
            payment_status = "paid"
        elif received > ZERO:
            payment_status = "partial"
        else:
            payment_status = "unpaid"

        job_rows.append({
            "id": job.id,
            "client_name": job.client_name,
            "trade_type": job.trade_type,
            "job_date": job.job_date,
            "work_status": job.work_status,
            "payment_status": payment_status,
            "agreed_amount": fmt(agreed),
            "earned": fmt(earned),
            "received": fmt(received),
            "outstanding": fmt(outstanding),
            "expenses": fmt(job_exp),
            # profit only for completed jobs, so in-progress jobs
            # do not show a misleading loss
            "profit": fmt(earned - job_exp) if completed else None,
        })

        if not cancelled:
            agreed_total += agreed
            earned_total += earned
            job_outstanding_total += outstanding
        job_received_total += received
        job_expenses_lifetime_total += job_exp

    # ------------------------------------------------
    # OUTSTANDING MONEY (as of today, not date-filtered)
    # ------------------------------------------------
    all_jobs_outstanding = ZERO
    for job in jobs:
        if job.work_status == "cancelled":
            continue
        all_jobs_outstanding += max(
            money(job.agreed_amount) - received_by_job[job.id], ZERO
        )

    udhaar_total = sum((money(r.amount) for r in udhaar_records), ZERO)
    udhaar_collected = sum((money(r.amount_paid) for r in udhaar_records), ZERO)
    udhaar_outstanding = udhaar_total - udhaar_collected

    # ------------------------------------------------
    # RESPONSE
    # ------------------------------------------------
    def cat_list(data):
        return [
            {"category": k, "amount": fmt(v)}
            for k, v in sorted(data.items(), key=lambda kv: kv[1], reverse=True)
        ]

    return {
        "period": {"start": start, "end": end},
        "overview": {
            "received_income": fmt(income_total),
            "total_expenses": fmt(expense_total),
            "net_cash": fmt(income_total - expense_total),
            "job_payments_received": fmt(job_payment_total),
            "job_expenses": fmt(job_expense_total),
            "business_expenses": fmt(business_expense_total),
            "record_count": len(records),
        },
        "jobs_summary": {
            "job_count": len(job_rows),
            "agreed_total": fmt(agreed_total),
            "earned_total": fmt(earned_total),
            "received_total": fmt(job_received_total),
            "outstanding_total": fmt(job_outstanding_total),
            "expenses_total": fmt(job_expenses_lifetime_total),
        },
        "outstanding": {
            "jobs": fmt(all_jobs_outstanding),
            "udhaar": fmt(udhaar_outstanding),
            "combined": fmt(all_jobs_outstanding + udhaar_outstanding),
            "udhaar_total_credit": fmt(udhaar_total),
            "udhaar_collected": fmt(udhaar_collected),
            "udhaar_record_count": len(udhaar_records),
        },
        "jobs": job_rows,
        "income_categories": cat_list(income_cats),
        "expense_categories": cat_list(expense_cats),
        "monthly": [
            {
                "month": m,
                "income": fmt(v["income"]),
                "expenses": fmt(v["expenses"]),
            }
            for m, v in sorted(months.items())
        ],
        "records": [
            {**r, "amount": fmt(r["amount"])} for r in records
        ],
    }
