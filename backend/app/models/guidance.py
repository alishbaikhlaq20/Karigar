from sqlalchemy import Column, Integer, String, Text, Boolean, Date, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class GuidanceRule(Base):
    """A government-guidance link (e.g. where to apply for a trade licence).

    Nothing legal is hard-coded in the app: every link lives here with its
    source and the date someone last checked it. Unverified rules are shown
    to the worker with a 'please confirm on the official site' warning.
    """
    __tablename__ = "guidance_rules"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(80), unique=True, nullable=False, index=True)   # e.g. trade_license_punjab
    topic = Column(String(40), nullable=False, index=True)              # ntn | trade_license
    province = Column(String(40), nullable=True, index=True)            # punjab | sindh | ... | None = national

    label = Column(String(200), nullable=False)
    button_en = Column(String(120), nullable=False)
    button_ur = Column(String(120), nullable=False)
    note_en = Column(Text, nullable=False, default="")
    note_ur = Column(Text, nullable=False, default="")

    url = Column(String(500), nullable=False)
    source_url = Column(String(500), nullable=True)      # page that proves the link is official
    last_verified = Column(Date, nullable=True)
    verified = Column(Boolean, nullable=False, default=False)

    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
