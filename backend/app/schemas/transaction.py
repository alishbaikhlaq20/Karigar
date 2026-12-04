
from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional

from pydantic import BaseModel, Field, ConfigDict


class TransactionCreate(BaseModel):
    transaction_type: Literal["income", "expense"]

    amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2
    )

    category: str = Field(min_length=1, max_length=100)

    description: Optional[str] = Field(
        default=None,
        max_length=2000
    )

    transaction_date: date

    payment_method: Optional[
        Literal["cash", "bank", "digital_wallet", "other"]
    ] = None


class TransactionResponse(TransactionCreate):
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
