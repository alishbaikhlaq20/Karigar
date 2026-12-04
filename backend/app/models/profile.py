
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    DateTime
)
from sqlalchemy.sql import func

from app.core.database import Base


class WorkerProfile(Base):
    __tablename__ = "worker_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
        index=True
    )

    trade = Column(String(100), nullable=False)
    city = Column(String(100), nullable=False)
    province = Column(String(100), nullable=False)

    worker_type = Column(
        String(30),
        default="solo",
        nullable=False
    )

    helpers_count = Column(Integer, default=0, nullable=False)

    monthly_income_band = Column(
        String(50),
        nullable=False
    )

    has_cnic = Column(Boolean, default=False, nullable=False)
    has_ntn = Column(Boolean, default=False, nullable=False)
    has_trade_license = Column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )
