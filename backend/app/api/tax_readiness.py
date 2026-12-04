from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user

from app.models.user import User
from app.models.profile import WorkerProfile
from app.models.transaction import FinancialTransaction
from app.models.udhaar import UdhaarRecord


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

    income_total = sum(
        (money(item.amount) for item in income_records),
        Decimal("0.00")
    )

    expense_total = sum(
        (money(item.amount) for item in expense_records),
        Decimal("0.00")
    )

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

    # 4. Build the scored checklist
    profile_completed = profile is not None
    income_started = len(income_records) > 0
    expenses_started = len(expense_records) > 0

    checklist = [
        {
            "id": "profile",
            "title": "Worker profile",
            "description": "Complete your personal and business profile.",
            "status": "completed" if profile_completed else "needs_attention",
            "completed": profile_completed,
            "points": 30
        },
        {
            "id": "income",
            "title": "Income records",
            "description": "Start recording money received from your work.",
            "status": "completed" if income_started else "needs_attention",
            "completed": income_started,
            "points": 35
        },
        {
            "id": "expenses",
            "title": "Expense records",
            "description": "Start recording your business expenses.",
            "status": "completed" if expenses_started else "needs_attention",
            "completed": expenses_started,
            "points": 35
        }
    ]

    # 5. Calculate record preparation score
    score = sum(
        item["points"]
        for item in checklist
        if item["completed"]
    )

    completed_items = sum(
        1 for item in checklist if item["completed"]
    )

    if score == 100:
        readiness_status = "well_organized"
    elif score >= 60:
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

        "documents": documents,

        "financial_summary": {
            "income_records": len(income_records),
            "expense_records": len(expense_records),
            "total_income": float(income_total),
            "total_expenses": float(expense_total),
            "outstanding_udhaar": float(outstanding_udhaar)
        },

        "disclaimer": (
            "This score measures financial record organization only. "
            "It is not a tax assessment, legal opinion, or confirmation "
            "of tax compliance."
        )
    }