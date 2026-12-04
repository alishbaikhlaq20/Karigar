
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user

from app.models.user import User
from app.models.job import Job, JobExpense, JobPayment

from app.schemas.job import (
    JobCreate,
    JobUpdate,
    JobResponse,
    JobDetailResponse,
    JobExpenseCreate,
    JobExpenseResponse,
    JobPaymentCreate,
    JobPaymentResponse,
)

from app.services.job_service import format_job, get_job_for_user


router = APIRouter(
    prefix="/jobs",
    tags=["Job Ledger"]
)


ZERO = Decimal("0.00")


def get_job_or_404(db: Session, job_id: int, user_id: int):
    job = get_job_for_user(db, job_id, user_id)

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    return job


def get_total_received(db: Session, job: Job) -> Decimal:
    total = db.query(
        func.coalesce(func.sum(JobPayment.amount), ZERO)
    ).filter(
        JobPayment.job_id == job.id,
        JobPayment.user_id == job.user_id
    ).scalar()

    return total or ZERO


# --------------------------------------------------
# CREATE JOB
# --------------------------------------------------

@router.post("/", response_model=JobResponse, status_code=201)
def create_job(
    data: JobCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = Job(
        user_id=current_user.id,
        **data.model_dump()
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    return format_job(db, job)


# --------------------------------------------------
# GET ALL JOBS
# --------------------------------------------------

@router.get("/", response_model=list[JobResponse])
def get_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    jobs = db.query(Job).filter(
        Job.user_id == current_user.id
    ).order_by(
        Job.job_date.desc(),
        Job.id.desc()
    ).all()

    return [
        format_job(db, job)
        for job in jobs
    ]


# --------------------------------------------------
# GET ONE JOB WITH EXPENSES AND PAYMENT HISTORY
# --------------------------------------------------

@router.post("/expenses/standalone", response_model=JobExpenseResponse, status_code=201)
def create_standalone_expense(
    data: JobExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = JobExpense(
        user_id=current_user.id,
        job_id=None,
        **data.model_dump()
    )

    db.add(expense)
    db.commit()
    db.refresh(expense)

    return expense


@router.get("/expenses/standalone", response_model=list[JobExpenseResponse])
def get_standalone_expenses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(JobExpense)
        .filter(
            JobExpense.user_id == current_user.id,
            JobExpense.job_id.is_(None)
        )
        .order_by(
            JobExpense.expense_date.desc(),
            JobExpense.id.desc()
        )
        .all()
    )

@router.get("/{job_id}", response_model=JobDetailResponse)
def get_job_details(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    result = format_job(db, job)

    result["expenses"] = job.expenses
    result["payments"] = job.payments

    return result


# --------------------------------------------------
# UPDATE JOB
# --------------------------------------------------

@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    data: JobUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    total_received = get_total_received(db, job)

    if data.agreed_amount < total_received:
        raise HTTPException(
            status_code=400,
            detail=(
                "Agreed amount cannot be less than "
                "the payments already received."
            )
        )

    for key, value in data.model_dump().items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)

    return format_job(db, job)


# --------------------------------------------------
# ADD EXPENSE TO A JOB
# --------------------------------------------------

@router.post(
    "/{job_id}/expenses",
    response_model=JobExpenseResponse,
    status_code=201
)
def add_job_expense(
    job_id: int,
    data: JobExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    expense = JobExpense(
        user_id=current_user.id,
        job_id=job.id,
        **data.model_dump()
    )

    db.add(expense)
    db.commit()
    db.refresh(expense)

    return expense


# --------------------------------------------------
# GET EXPENSES FOR A JOB
# --------------------------------------------------

@router.get(
    "/{job_id}/expenses",
    response_model=list[JobExpenseResponse]
)
def get_job_expenses(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    return db.query(JobExpense).filter(
        JobExpense.job_id == job.id,
        JobExpense.user_id == current_user.id
    ).order_by(
        JobExpense.expense_date.desc(),
        JobExpense.id.desc()
    ).all()


# --------------------------------------------------
# ADD CUSTOMER PAYMENT
# --------------------------------------------------

@router.post(
    "/{job_id}/payments",
    response_model=JobPaymentResponse,
    status_code=201
)
def add_job_payment(
    job_id: int,
    data: JobPaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    if job.work_status == "cancelled":
        raise HTTPException(
            status_code=400,
            detail="Cannot record a payment for a cancelled job."
        )

    if data.payment_date < job.job_date:
        raise HTTPException(
            status_code=400,
            detail="Payment date cannot be before the job date."
        )

    total_received = get_total_received(db, job)
    remaining = job.agreed_amount - total_received

    if data.amount > remaining:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Payment exceeds the outstanding balance "
                f"of Rs. {remaining}."
            )
        )

    payment = JobPayment(
        user_id=current_user.id,
        job_id=job.id,
        **data.model_dump()
    )

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment


# --------------------------------------------------
# GET PAYMENT HISTORY
# --------------------------------------------------

@router.get(
    "/{job_id}/payments",
    response_model=list[JobPaymentResponse]
)
def get_job_payments(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    return db.query(JobPayment).filter(
        JobPayment.job_id == job.id,
        JobPayment.user_id == current_user.id
    ).order_by(
        JobPayment.payment_date.desc(),
        JobPayment.id.desc()
    ).all()


# --------------------------------------------------
# DELETE JOB
# --------------------------------------------------

@router.delete("/{job_id}")
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    job = get_job_or_404(
        db,
        job_id,
        current_user.id
    )

    db.delete(job)
    db.commit()

    return {
        "message": "Job and its linked expenses and payments deleted successfully."
    }
