from datetime import date
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.api.dependencies import get_current_user

from app.models.user import User
from app.models.udhaar import UdhaarRecord, UdhaarPayment

from app.schemas.udhaar import (
    UdhaarCreate,
    UdhaarUpdate,
    UdhaarResponse,
    UdhaarPaymentCreate,
    UdhaarPaymentResponse,
)


router = APIRouter(
    prefix="/udhaar",
    tags=["Udhaar Management"]
)


def get_record_status(record):
    if record.amount_paid >= record.amount:
        return "paid"

    if record.due_date and record.due_date < date.today():
        return "overdue"

    if record.amount_paid > 0:
        return "partial"

    return "pending"


def format_udhaar(record):
    remaining = record.amount - record.amount_paid

    return {
        "id": record.id,
        "user_id": record.user_id,
        "customer_name": record.customer_name,
        "customer_phone": record.customer_phone,
        "amount": record.amount,
        "amount_paid": record.amount_paid,
        "remaining_amount": remaining,
        "description": record.description,
        "record_date": record.record_date,
        "due_date": record.due_date,
        "status": get_record_status(record),
        "created_at": record.created_at,
    }


def get_user_record(db, record_id, user_id):
    record = db.query(UdhaarRecord).filter(
        UdhaarRecord.id == record_id,
        UdhaarRecord.user_id == user_id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Udhaar record not found."
        )

    return record


# CREATE A NEW CUSTOMER DEBT
@router.post("/", response_model=UdhaarResponse)
def create_udhaar(
    data: UdhaarCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if data.due_date and data.due_date < data.record_date:
        raise HTTPException(
            status_code=400,
            detail="Due date cannot be before the record date."
        )

    record = UdhaarRecord(
        user_id=current_user.id,
        customer_name=data.customer_name.strip(),
        customer_phone=data.customer_phone,
        amount=data.amount,
        amount_paid=Decimal("0.00"),
        description=data.description,
        record_date=data.record_date,
        due_date=data.due_date,
        status="pending"
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return format_udhaar(record)


# GET ALL CUSTOMER DEBTS
@router.get("/", response_model=list[UdhaarResponse])
def get_udhaar_records(
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(UdhaarRecord).filter(
        UdhaarRecord.user_id == current_user.id
    )

    records = query.order_by(
        UdhaarRecord.record_date.desc(),
        UdhaarRecord.id.desc()
    ).all()

    if status:
        allowed_statuses = ["pending", "partial", "paid", "overdue"]

        if status not in allowed_statuses:
            raise HTTPException(
                status_code=400,
                detail="Invalid Udhaar status."
            )

        records = [
            record for record in records
            if get_record_status(record) == status
        ]

    return [format_udhaar(record) for record in records]


# GET UDHAAR SUMMARY
@router.get("/summary")
def get_udhaar_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    records = db.query(UdhaarRecord).filter(
        UdhaarRecord.user_id == current_user.id
    ).all()

    total_debt = sum(
        (record.amount for record in records),
        Decimal("0.00")
    )

    total_collected = sum(
        (record.amount_paid for record in records),
        Decimal("0.00")
    )

    outstanding = total_debt - total_collected

    pending_count = sum(
        1 for record in records
        if get_record_status(record) == "pending"
    )

    partial_count = sum(
        1 for record in records
        if get_record_status(record) == "partial"
    )

    paid_count = sum(
        1 for record in records
        if get_record_status(record) == "paid"
    )

    overdue_count = sum(
        1 for record in records
        if get_record_status(record) == "overdue"
    )

    return {
        "total_debt": total_debt,
        "total_collected": total_collected,
        "outstanding_amount": outstanding,
        "total_records": len(records),
        "pending_count": pending_count,
        "partial_count": partial_count,
        "paid_count": paid_count,
        "overdue_count": overdue_count
    }


# UPDATE CUSTOMER DEBT DETAILS
@router.put("/{record_id}", response_model=UdhaarResponse)
def update_udhaar(
    record_id: int,
    data: UdhaarUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = get_user_record(db, record_id, current_user.id)

    if data.amount < record.amount_paid:
        raise HTTPException(
            status_code=400,
            detail="New amount cannot be less than the amount already paid."
        )

    if data.due_date and data.due_date < data.record_date:
        raise HTTPException(
            status_code=400,
            detail="Due date cannot be before the record date."
        )

    record.customer_name = data.customer_name.strip()
    record.customer_phone = data.customer_phone
    record.amount = data.amount
    record.description = data.description
    record.record_date = data.record_date
    record.due_date = data.due_date

    db.commit()
    db.refresh(record)

    return format_udhaar(record)


# ADD A CUSTOMER REPAYMENT
@router.post(
    "/{record_id}/payments",
    response_model=UdhaarPaymentResponse
)
def add_udhaar_payment(
    record_id: int,
    data: UdhaarPaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = get_user_record(db, record_id, current_user.id)

    remaining = record.amount - record.amount_paid

    if data.amount > remaining:
        raise HTTPException(
            status_code=400,
            detail=f"Payment exceeds the remaining balance of {remaining}."
        )

    if data.payment_date < record.record_date:
        raise HTTPException(
            status_code=400,
            detail="Payment date cannot be before the debt record date."
        )

    payment = UdhaarPayment(
        udhaar_id=record.id,
        user_id=current_user.id,
        amount=data.amount,
        payment_date=data.payment_date,
        payment_method=data.payment_method,
        notes=data.notes
    )

    record.amount_paid += data.amount

    if record.amount_paid >= record.amount:
        record.status = "paid"
    elif record.amount_paid > 0:
        record.status = "partial"

    db.add(payment)
    db.commit()
    db.refresh(payment)

    return payment


# GET PAYMENT HISTORY FOR A CUSTOMER DEBT
@router.get(
    "/{record_id}/payments",
    response_model=list[UdhaarPaymentResponse]
)
def get_udhaar_payments(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = get_user_record(db, record_id, current_user.id)

    return db.query(UdhaarPayment).filter(
        UdhaarPayment.udhaar_id == record.id,
        UdhaarPayment.user_id == current_user.id
    ).order_by(
        UdhaarPayment.payment_date.desc(),
        UdhaarPayment.id.desc()
    ).all()


# DELETE A CUSTOMER DEBT AND ITS PAYMENT HISTORY
@router.delete("/{record_id}")
def delete_udhaar(
    record_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = get_user_record(db, record_id, current_user.id)

    db.query(UdhaarPayment).filter(
        UdhaarPayment.udhaar_id == record.id,
        UdhaarPayment.user_id == current_user.id
    ).delete(synchronize_session=False)

    db.delete(record)
    db.commit()

    return {
        "message": "Udhaar record and its payment history deleted successfully."
    }