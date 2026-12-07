from datetime import date, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user

from app.models.user import User
from app.models.profile import WorkerProfile
from app.models.transaction import FinancialTransaction
from app.models.udhaar import UdhaarRecord
from app.models.job import Job, JobExpense, JobPayment
from app.services.readiness_score import (
    compute_score, evidence_strength, tips_for, OVERDUE_DAYS
)


router = APIRouter(
    prefix="/tax-readiness",
    tags=["Tax Readiness"]
)


def money(value):
    """Convert database numeric values into safe decimal values."""
    if value is None:
        return Decimal("0.00")

    return Decimal(str(value))


@router.get("/")
def get_tax_readiness(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Get the worker's profile
    profile = db.query(WorkerProfile).filter(
        WorkerProfile.user_id == current_user.id
    ).first()

    # 2. Get the worker's financial transactions
    transactions = db.query(FinancialTransaction).filter(
        FinancialTransaction.user_id == current_user.id
    ).all()

    income_records = [
        item for item in transactions
        if (item.transaction_type or "").lower() == "income"
    ]

    expense_records = [
        item for item in transactions
        if (item.transaction_type or "").lower() == "expense"
    ]

    # Job Ledger records count too: customer payments are income
    # received, and job / business expenses are expenses.
    job_payments = db.query(JobPayment).filter(
        JobPayment.user_id == current_user.id
    ).all()

    job_expenses = db.query(JobExpense).filter(
        JobExpense.user_id == current_user.id
    ).all()

    income_total = sum(
        (money(item.amount) for item in income_records),
        Decimal("0.00")
    ) + sum(
        (money(item.amount) for item in job_payments),
        Decimal("0.00")
    )

    expense_total = sum(
        (money(item.amount) for item in expense_records),
        Decimal("0.00")
    ) + sum(
        (money(item.amount) for item in job_expenses),
        Decimal("0.00")
    )

    income_count = len(income_records) + len(job_payments)
    expense_count = len(expense_records) + len(job_expenses)

    # 3. Calculate outstanding Udhaar
    udhaar_records = db.query(UdhaarRecord).filter(
        UdhaarRecord.user_id == current_user.id
    ).all()

    outstanding_udhaar = sum(
        (
            max(
                money(record.amount) - money(record.amount_paid),
                Decimal("0.00")
            )
            for record in udhaar_records
        ),
        Decimal("0.00")
    )

    # Money still owed on Job Ledger jobs (cancelled jobs excluded)
    received_by_job = {}
    for payment in job_payments:
        received_by_job[payment.job_id] = (
            received_by_job.get(payment.job_id, Decimal("0.00"))
            + money(payment.amount)
        )

    jobs = db.query(Job).filter(Job.user_id == current_user.id).all()

    outstanding_jobs = sum(
        (
            max(
                money(job.agreed_amount)
                - received_by_job.get(job.id, Decimal("0.00")),
                Decimal("0.00")
            )
            for job in jobs
            if job.work_status != "cancelled"
        ),
        Decimal("0.00")
    )

    # 4. Build the scored checklist
    profile_completed = profile is not None
    income_started = income_count > 0
    expenses_started = expense_count > 0

    checklist = [
        {
            "id": "profile",
            "title": "Worker profile",
            "description": "Complete your personal and business profile.",
            "status": "completed" if profile_completed else "needs_attention",
            "completed": profile_completed,
            "points": 4
        },
        {
            "id": "income",
            "title": "Income records",
            "description": "Start recording money received from your work.",
            "status": "completed" if income_started else "needs_attention",
            "completed": income_started,
            "points": 3
        },
        {
            "id": "expenses",
            "title": "Expense records",
            "description": "Start recording your business expenses.",
            "status": "completed" if expenses_started else "needs_attention",
            "completed": expenses_started,
            "points": 3
        }
    ]

    # 5. Evidence-weighted score (see app/services/readiness_score.py)
    today = date.today()

    income_dates = (
        [i.transaction_date for i in income_records]
        + [p.payment_date for p in job_payments]
    )

    evidence_values = (
        [evidence_strength(False, i.payment_method) for i in income_records]
        + [evidence_strength(False, i.payment_method) for i in expense_records]
        + [evidence_strength(False, p.payment_method) for p in job_payments]
        + [evidence_strength(bool(e.receipt_filename), None) for e in job_expenses]
    )

    expense_job_ids = {e.job_id for e in job_expenses}
    completed = [j for j in jobs if j.work_status == "completed"]
    cutoff = today - timedelta(days=OVERDUE_DAYS)
    overdue_unpaid = [
        j for j in completed
        if j.job_date <= cutoff
        and money(j.agreed_amount) - received_by_job.get(j.id, Decimal("0.00")) > 0
    ]

    score, breakdown = compute_score(
        today=today,
        profile_done=profile_completed,
        has_cnic=bool(profile and profile.has_cnic),
        has_ntn=bool(profile and profile.has_ntn),
        has_trade_license=bool(profile and profile.has_trade_license),
        income_dates=income_dates,
        evidence_values=evidence_values,
        income_count=income_count,
        expense_count=expense_count,
        completed_jobs=len(completed),
        completed_jobs_with_expense=sum(1 for j in completed if j.id in expense_job_ids),
        overdue_unpaid_jobs=len(overdue_unpaid),
    )

    completed_items = sum(
        1 for item in checklist if item["completed"]
    )

    if score >= 85:
        readiness_status = "well_organized"
    elif score >= 50:
        readiness_status = "in_progress"
    else:
        readiness_status = "needs_attention"

    # 6. Document information (informational, not scored)
    documents = {
        "cnic": {
            "available": bool(profile and profile.has_cnic),
            "label": "CNIC"
        },
        "ntn": {
            "available": bool(profile and profile.has_ntn),
            "label": "NTN"
        },
        "trade_license": {
            "available": bool(profile and profile.has_trade_license),
            "label": "Trade License"
        }
    }

    # 7. Return the complete readiness overview
    return {
        "score": score,
        "status": readiness_status,
        "completed_items": completed_items,
        "total_items": len(checklist),

        "checklist": checklist,
        "breakdown": breakdown,
        "tips": tips_for(breakdown),

        "documents": documents,

        "financial_summary": {
            "income_records": income_count,
            "expense_records": expense_count,
            "total_income": float(income_total),
            "total_expenses": float(expense_total),
            # money owed on jobs + old udhaar records
            "outstanding_udhaar": float(outstanding_udhaar + outstanding_jobs),
            "outstanding_jobs": float(outstanding_jobs),
            "outstanding_old_udhaar": float(outstanding_udhaar)
        },

        "disclaimer": (
            "This score measures how well your records are organised and backed by evidence. "
            "It is not a tax assessment, legal opinion, or confirmation "
            "of tax compliance."
        )
    }