
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    UniqueConstraint
)
from sqlalchemy.sql import func

from app.core.database import Base


class WorkerDocument(Base):
    __tablename__ = "worker_documents"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "document_type",
            name="uq_worker_document_type"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    document_type = Column(String(30), nullable=False)

    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(100), nullable=False)

    content_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)

    uploaded_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
