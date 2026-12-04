
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.job import Job, JobExpense, JobPayment

ZERO = Decimal("0.00")


def calculate_job_totals(db: Session, job: Job) -> dict:
    """
    Calculate financial totals for one job.

    Earned:
        Agreed amount only when work is completed.

    Received:
        Sum of actual customer payments.

    Outstanding:
        Agreed amount minus payments received.

    Profit:
        Earned amount minus job expenses.
    """

    total_expenses = db.query(
        JobExpense
    ).filter(
        JobExpense.job_id == job.id,
        JobExpense.user_id == job.user_id
    ).with_entities(
        __import__("sqlalchemy").func.coalesce(
            __import__("sqlalchemy").func.sum(JobExpense.amount),
            ZERO
        )
    ).scalar() or ZERO

    total_received = db.query(
        JobPayment
    ).filter(
        JobPayment.job_id == job.id,
        JobPayment.user_id == job.user_id
    ).with_entities(
        __import__("sqlalchemy").func.coalesce(
            __import__("sqlalchemy").func.sum(JobPayment.amount),
            ZERO
        )
    ).scalar() or ZERO

    outstanding = job.agreed_amount - total_received

    earned = (
        job.agreed_amount
        if job.work_status == "completed"
        else ZERO
    )

    profit = earned - total_expenses

    if outstanding <= ZERO:
        payment_status = "paid"
    elif total_received > ZERO:
        payment_status = "partial"
    else:
        payment_status = "unpaid"

    return {
        "total_expenses": total_expenses,
        "total_received": total_received,
        "outstanding_amount": outstanding,
        "earned": earned,
        "profit": profit,
        "payment_status": payment_status,
    }


def format_job(db: Session, job: Job) -> dict:
    """
    Convert a Job model into the response structure.
    """

    totals = calculate_job_totals(db, job)

    return {
        "id": job.id,
        "client_name": job.client_name,
        "client_phone": job.client_phone,
        "trade_type": job.trade_type,
        "description": job.description,
        "job_date": job.job_date,
        "agreed_amount": job.agreed_amount,
        "work_status": job.work_status,
        "notes": job.notes,
        **totals,
    }


def get_job_for_user(db: Session, job_id: int, user_id: int) -> Job:
    """
    Only return jobs belonging to the logged-in user.
    """

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.user_id == user_id
    ).first()

    return job
