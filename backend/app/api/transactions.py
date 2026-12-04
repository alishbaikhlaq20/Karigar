
from typing import Optional
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.user import User
from app.models.transaction import FinancialTransaction
from app.schemas.transaction import (
    TransactionCreate,
    TransactionResponse
)
from app.api.dependencies import get_current_user

router = APIRouter(
    prefix="/transactions",
    tags=["Financial Transactions"]
)

# --------------------------------------------------
# HELPER: Get transactions belonging to current user
# --------------------------------------------------

def get_user_transactions(db: Session, user_id: int):
    return db.query(FinancialTransaction).filter(
        FinancialTransaction.user_id == user_id
    )

# --------------------------------------------------
# HELPER: Apply report date filters
# --------------------------------------------------

def apply_date_filters(query, start_date, end_date):

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    if start_date:
        query = query.filter(
            FinancialTransaction.transaction_date >= start_date
        )

    if end_date:
        query = query.filter(
            FinancialTransaction.transaction_date <= end_date
        )

    return query

# --------------------------------------------------
# CREATE TRANSACTION
# --------------------------------------------------

@router.post("/", response_model=TransactionResponse)
def create_transaction(
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = FinancialTransaction(
        user_id=current_user.id,
        **data.model_dump()
    )

    db.add(transaction)
    db.commit()
    db.refresh(transaction)

    return transaction

# --------------------------------------------------
# GET ALL TRANSACTIONS
# --------------------------------------------------

@router.get("/", response_model=list[TransactionResponse])
def get_transactions(
    transaction_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_transactions(db, current_user.id)

    if transaction_type is not None:

        if transaction_type not in ["income", "expense"]:
            raise HTTPException(
                status_code=400,
                detail="Transaction type must be income or expense."
            )

        query = query.filter(
            FinancialTransaction.transaction_type == transaction_type
        )

    return query.order_by(
        FinancialTransaction.transaction_date.desc(),
        FinancialTransaction.id.desc()
    ).all()

# --------------------------------------------------
# DASHBOARD FINANCIAL SUMMARY
# --------------------------------------------------

@router.get("/summary")
def get_transaction_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()
    month_start = today.replace(day=1)

    user_transactions = get_user_transactions(
        db,
        current_user.id
    )

    total_income = user_transactions.filter(
        FinancialTransaction.transaction_type == "income"
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar()

    total_expenses = user_transactions.filter(
        FinancialTransaction.transaction_type == "expense"
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar()

    monthly_income = user_transactions.filter(
        FinancialTransaction.transaction_type == "income",
        FinancialTransaction.transaction_date >= month_start
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar()

    monthly_expenses = user_transactions.filter(
        FinancialTransaction.transaction_type == "expense",
        FinancialTransaction.transaction_date >= month_start
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar()

    transaction_count = user_transactions.count()

    total_income = total_income or 0
    total_expenses = total_expenses or 0
    monthly_income = monthly_income or 0
    monthly_expenses = monthly_expenses or 0

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": total_income - total_expenses,
        "monthly_income": monthly_income,
        "monthly_expenses": monthly_expenses,
        "monthly_balance": monthly_income - monthly_expenses,
        "transaction_count": transaction_count,
        "current_month": today.strftime("%B %Y")
    }

# --------------------------------------------------
# REPORT 1: FINANCIAL SUMMARY FOR SELECTED PERIOD
# --------------------------------------------------

@router.get("/reports/summary")
def get_report_summary(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_transactions(db, current_user.id)

    query = apply_date_filters(
        query,
        start_date,
        end_date
    )

    income = query.filter(
        FinancialTransaction.transaction_type == "income"
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar() or 0

    expenses = query.filter(
        FinancialTransaction.transaction_type == "expense"
    ).with_entities(
        func.coalesce(
            func.sum(FinancialTransaction.amount), 0
        )
    ).scalar() or 0

    count = query.count()

    return {
        "start_date": start_date,
        "end_date": end_date,
        "total_income": income,
        "total_expenses": expenses,
        "net_balance": income - expenses,
        "transaction_count": count
    }

# --------------------------------------------------
# REPORT 2: CATEGORY-WISE BREAKDOWN
# --------------------------------------------------

@router.get("/reports/categories")
def get_category_report(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_transactions(db, current_user.id)

    query = apply_date_filters(
        query,
        start_date,
        end_date
    )

    results = query.with_entities(
        FinancialTransaction.transaction_type,
        FinancialTransaction.category,
        func.sum(FinancialTransaction.amount).label("total"),
        func.count(FinancialTransaction.id).label("count")
    ).group_by(
        FinancialTransaction.transaction_type,
        FinancialTransaction.category
    ).order_by(
        FinancialTransaction.transaction_type,
        func.sum(FinancialTransaction.amount).desc()
    ).all()

    return {
        "start_date": start_date,
        "end_date": end_date,
        "categories": [
            {
                "transaction_type": row.transaction_type,
                "category": row.category,
                "total": row.total,
                "transaction_count": row.count
            }
            for row in results
        ]
    }

# --------------------------------------------------
# REPORT 3: MONTHLY INCOME AND EXPENSE COMPARISON
# --------------------------------------------------

@router.get("/reports/monthly")
def get_monthly_report(
    year: int = Query(
        default_factory=lambda: date.today().year,
        ge=2000,
        le=2100
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = get_user_transactions(db, current_user.id)

    results = query.filter(
        func.strftime(
            "%Y",
            FinancialTransaction.transaction_date
        ) == str(year)
    ).with_entities(
        func.strftime(
            "%m",
            FinancialTransaction.transaction_date
        ).label("month"),
        FinancialTransaction.transaction_type,
        func.sum(FinancialTransaction.amount).label("total")
    ).group_by(
        "month",
        FinancialTransaction.transaction_type
    ).all()

    monthly_data = {}

    for month in range(1, 13):
        monthly_data[month] = {
            "month": month,
            "income": 0,
            "expenses": 0,
            "balance": 0
        }

    for row in results:
        month_number = int(row.month)

        if row.transaction_type == "income":
            monthly_data[month_number]["income"] = float(row.total)
        else:
            monthly_data[month_number]["expenses"] = float(row.total)

    for month in monthly_data.values():
        month["balance"] = (
            month["income"] - month["expenses"]
        )

    return {
        "year": year,
        "monthly_data": list(monthly_data.values())
    }

# --------------------------------------------------
# UPDATE TRANSACTION
# --------------------------------------------------

@router.put("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: int,
    data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(FinancialTransaction).filter(
        FinancialTransaction.id == transaction_id,
        FinancialTransaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found."
        )

    for key, value in data.model_dump().items():
        setattr(transaction, key, value)

    db.commit()
    db.refresh(transaction)

    return transaction

# --------------------------------------------------
# DELETE TRANSACTION
# --------------------------------------------------

@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transaction = db.query(FinancialTransaction).filter(
        FinancialTransaction.id == transaction_id,
        FinancialTransaction.user_id == current_user.id
    ).first()

    if not transaction:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found."
        )

    db.delete(transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully."
    }