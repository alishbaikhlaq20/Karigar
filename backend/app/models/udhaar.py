from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Numeric,
    Date,
    DateTime,
    ForeignKey,
)
from sqlalchemy.sql import func

from app.core.database import Base


class UdhaarRecord(Base):
    __tablename__ = "udhaar_records"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    customer_name = Column(String(150), nullable=False)
    customer_phone = Column(String(30), nullable=True)

    amount = Column(Numeric(12, 2), nullable=False)
    amount_paid = Column(
        Numeric(12, 2),
        nullable=False,
        default=0
    )

    description = Column(Text, nullable=True)

    record_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=True)

    status = Column(
        String(20),
        nullable=False,
        default="pending"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class UdhaarPayment(Base):
    __tablename__ = "udhaar_payments"

    id = Column(Integer, primary_key=True, index=True)

    udhaar_id = Column(
        Integer,
        ForeignKey("udhaar_records.id"),
        nullable=False,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    amount = Column(Numeric(12, 2), nullable=False)

    payment_date = Column(Date, nullable=False)

    payment_method = Column(String(30), nullable=True)

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )