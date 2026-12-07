from sqlalchemy import Column, Integer, String, Text, Date, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class TaxRule(Base):
    """One tax rule (slabs, deadline, info note) with its source and check date.

    No tax figure is hard-coded in the app. Everything the calculator uses is
    stored here, with where it came from and how well it was checked:
        official      - read from an FBR / government page
        cross_checked - agrees across independent reliable sources, not yet
                        read from an FBR primary page
        unverified    - found but not confirmed; the app says so on screen
    """
    __tablename__ = "tax_rules"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(80), unique=True, nullable=False, index=True)
    kind = Column(String(20), nullable=False, index=True)     # slabs | deadline | info
    tax_year = Column(Integer, nullable=True, index=True)     # e.g. 2027 = 1 Jul 2026 - 30 Jun 2027

    title_en = Column(String(200), nullable=False)
    title_ur = Column(String(200), nullable=False)
    payload = Column(Text, nullable=False)                    # JSON text

    source_url = Column(String(500), nullable=True)
    source_note = Column(Text, nullable=True)
    last_verified = Column(Date, nullable=True)
    verification = Column(String(20), nullable=False, default="unverified")

    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
