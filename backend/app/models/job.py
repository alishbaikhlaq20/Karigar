
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    Date,
    DateTime,
    ForeignKey,
    CheckConstraint,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"

    __table_args__ = (
        CheckConstraint(
            "agreed_amount > 0",
            name="check_job_agreed_amount_positive"
        ),
        Index("ix_jobs_user_date", "user_id", "job_date"),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    client_name = Column(String(150), nullable=False)
    client_phone = Column(String(30), nullable=True)

    trade_type = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)

    job_date = Column(Date, nullable=False)

    agreed_amount = Column(Numeric(12, 2), nullable=False)

    # planned, in_progress, completed, cancelled
    work_status = Column(
        String(30),
        nullable=False,
        default="planned"
    )

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )

    expenses = relationship(
        "JobExpense",
        back_populates="job",
        cascade="all, delete-orphan"
    )

    payments = relationship(
        "JobPayment",
        back_populates="job",
        cascade="all, delete-orphan"
    )


class JobExpense(Base):
    __tablename__ = "job_expenses"

    __table_args__ = (
        CheckConstraint(
            "amount > 0",
            name="check_job_expense_amount_positive"
        ),
        Index("ix_job_expenses_user_date", "user_id", "expense_date"),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # NULL means this is a standalone business expense.
    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable=True,
        index=True
    )

    category = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)

    amount = Column(Numeric(12, 2), nullable=False)

    expense_date = Column(Date, nullable=False)

    # Optional receipt filename; evidence upload will be implemented separately.
    receipt_filename = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    job = relationship(
        "Job",
        back_populates="expenses"
    )


class JobPayment(Base):
    __tablename__ = "job_payments"

    __table_args__ = (
        CheckConstraint(
            "amount > 0",
            name="check_job_payment_amount_positive"
        ),
        Index("ix_job_payments_user_date", "user_id", "payment_date"),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable=False,
        index=True
    )

    amount = Column(Numeric(12, 2), nullable=False)

    payment_date = Column(Date, nullable=False)

    # cash, bank, easypaisa, jazzcash, other
    payment_method = Column(
        String(30),
        nullable=False,
        default="cash"
    )

    note = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    job = relationship(
        "Job",
        back_populates="payments"
    )
