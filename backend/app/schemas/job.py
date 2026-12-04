
from datetime import date
from decimal import Decimal
from typing import Optional, Literal

from pydantic import BaseModel, Field, ConfigDict, field_validator


PaymentMethod = Literal[
    "cash",
    "bank",
    "easypaisa",
    "jazzcash",
    "other"
]

WorkStatus = Literal[
    "planned",
    "in_progress",
    "completed",
    "cancelled"
]


class JobCreate(BaseModel):
    client_name: str = Field(min_length=1, max_length=150)
    client_phone: Optional[str] = Field(default=None, max_length=30)

    trade_type: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None

    job_date: date
    agreed_amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)

    work_status: WorkStatus = "planned"
    notes: Optional[str] = None

    @field_validator("client_name", "trade_type")
    @classmethod
    def validate_required_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value


class JobUpdate(BaseModel):
    client_name: str = Field(min_length=1, max_length=150)
    client_phone: Optional[str] = Field(default=None, max_length=30)

    trade_type: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None

    job_date: date
    agreed_amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)

    work_status: WorkStatus
    notes: Optional[str] = None

    @field_validator("client_name", "trade_type")
    @classmethod
    def validate_required_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value


class JobExpenseCreate(BaseModel):
    category: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None

    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    expense_date: date

    @field_validator("category")
    @classmethod
    def validate_category(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("Expense category cannot be empty.")
        return value


class JobPaymentCreate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    payment_date: date

    payment_method: PaymentMethod = "cash"
    note: Optional[str] = None


class JobExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    job_id: Optional[int]
    category: str
    description: Optional[str]
    amount: Decimal
    expense_date: date
    receipt_filename: Optional[str]


class JobPaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    job_id: int
    amount: Decimal
    payment_date: date
    payment_method: str
    note: Optional[str]


class JobResponse(BaseModel):
    id: int
    client_name: str
    client_phone: Optional[str]
    trade_type: str
    description: Optional[str]
    job_date: date
    agreed_amount: Decimal
    work_status: str
    notes: Optional[str]
    earned: Decimal
    total_expenses: Decimal
    total_received: Decimal
    outstanding_amount: Decimal
    profit: Decimal
    payment_status: str


class JobDetailResponse(JobResponse):
    expenses: list[JobExpenseResponse]
    payments: list[JobPaymentResponse]
