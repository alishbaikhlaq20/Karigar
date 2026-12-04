from datetime import date, datetime
from decimal import Decimal
from typing import Optional, Literal

from pydantic import BaseModel, Field, ConfigDict


class UdhaarCreate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=150)
    customer_phone: Optional[str] = Field(default=None, max_length=30)

    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000
    )

    record_date: date
    due_date: Optional[date] = None


class UdhaarUpdate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=150)
    customer_phone: Optional[str] = Field(default=None, max_length=30)

    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    description: Optional[str] = Field(
        default=None,
        max_length=2000
    )

    record_date: date
    due_date: Optional[date] = None


class UdhaarResponse(BaseModel):
    id: int
    user_id: int

    customer_name: str
    customer_phone: Optional[str]

    amount: Decimal
    amount_paid: Decimal
    remaining_amount: Decimal

    description: Optional[str]

    record_date: date
    due_date: Optional[date]

    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UdhaarPaymentCreate(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    payment_date: date

    payment_method: Optional[
        Literal["cash", "bank", "digital_wallet", "other"]
    ] = None

    notes: Optional[str] = Field(
        default=None,
        max_length=1000
    )


class UdhaarPaymentResponse(BaseModel):
    id: int
    udhaar_id: int
    user_id: int

    amount: Decimal
    payment_date: date
    payment_method: Optional[str]
    notes: Optional[str]

    created_at: datetime

    model_config = ConfigDict(from_attributes=True)