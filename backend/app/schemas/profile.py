
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class WorkerProfileCreate(BaseModel):
    trade: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=100)
    province: str = Field(min_length=2, max_length=100)

    worker_type: Literal["solo", "with_helpers"] = "solo"

    helpers_count: int = Field(default=0, ge=0, le=100)

    monthly_income_band: Literal[
        "below_50000",
        "50000_100000",
        "100000_200000",
        "above_200000",
        "prefer_not_to_say"
    ]

    has_cnic: bool = False
    has_ntn: bool = False
    has_trade_license: bool = False


class WorkerProfileResponse(WorkerProfileCreate):
    id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)
