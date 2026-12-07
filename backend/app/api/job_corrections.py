"""
Job corrections API
-------------------
Lets a worker FIX a mistake without deleting the whole job:

  PUT    /jobs/payments/{payment_id}    change a payment
  DELETE /jobs/payments/{payment_id}    remove a payment
  PUT    /jobs/expenses/{expense_id}    change an expense (job or standalone)
  DELETE /jobs/expenses/{expense_id}    remove an expense (job or standalone)

Every call only works on the logged-in user's own records.
Another user's record always answers "not found".
"""

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models.job import Job, JobExpense, JobPayment
from app.models.user import User
from app.schemas.job import (
    JobExpenseCreate,
    JobExpenseResponse,
    JobPaymentCreate,
    JobPaymentResponse,
)

router = APIRouter(
    prefix="/jobs",
    tags=["Job Corrections"]
)

ZERO = Decimal("0.00")


def get_payment_or_404(db: Session, payment_id: int, user_id: int) -> JobPayment:
    payment = db.query(JobPayment).filter(
        JobPayment.id == payment_id,
        JobPayment.user_id == user_id
    ).first()

    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found.")

    return payment


def get_expense_or_404(db: Session, expense_id: int, user_id: int) -> JobExpense:
    expense = db.query(JobExpense).filter(
        JobExpense.id == expense_id,
        JobExpense.user_id == user_id
    ).first()

    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found.")

    return expense


# --------------------------------------------------
# PAYMENTS
# --------------------------------------------------

@router.put("/payments/{payment_id}", response_model=JobPaymentResponse)
def update_payment(
    payment_id: int,
    data: JobPaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    payment = get_payment_or_404(db, payment_id, current_user.id)

    job = db.query(Job).filter(
        Job.id == payment.job_id,
        Job.user_id == current_user.id
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")

    if job.work_status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Cannot change a payment of a cancelled job."
        )

    if data.payment_date < job.job_date:
        raise HTTPException(
            status_code=400,
            detail="Payment date cannot be before the job date."
        )

    # Money received by the OTHER payments of this job
    others = db.query(
        func.coalesce(func.sum(JobPayment.amount), ZERO)
    ).filter(
        JobPayment.job_id == job.id,
        JobPayment.user_id == current_user.id,
        JobPayment.id != payment.id
    ).scalar() or ZERO

    allowed = job.agreed_amount - others

    if data.amount > allowed:
        raise HTTPException(
            status_code=400,
            detail=f"Payment exceeds the outstanding balance of Rs. {allowed}."
        )

    payment.amount = data.amount
    payment.payment_date = data.payment_date
    payment.payment_method = data.payment_method
    payment.note = data.note

    db.commit()
    db.refresh(payment)

    return payment


@router.delete("/payments/{payment_id}")
def delete_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    payment = get_payment_or_404(db, payment_id, current_user.id)

    db.delete(payment)
    db.commit()

    return {"message": "Payment deleted successfully."}


# --------------------------------------------------
# EXPENSES (job expenses and standalone business expenses)
# --------------------------------------------------

@router.put("/expenses/{expense_id}", response_model=JobExpenseResponse)
def update_expense(
    expense_id: int,
    data: JobExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = get_expense_or_404(db, expense_id, current_user.id)

    expense.category = data.category
    expense.description = data.description
    expense.amount = data.amount
    expense.expense_date = data.expense_date

    db.commit()
    db.refresh(expense)

    return expense


@router.delete("/expenses/{expense_id}")
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = get_expense_or_404(db, expense_id, current_user.id)
    receipt_name = expense.receipt_filename

    db.delete(expense)
    db.commit()

    # also remove the receipt file so no orphan files are left on disk
    from app.api.receipts import delete_receipt_file
    delete_receipt_file(current_user.id, receipt_name)

    return {"message": "Expense deleted successfully."}
