
import os
import uuid
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.profile import WorkerProfile
from app.models.document import WorkerDocument
from sqlalchemy.sql import func


router = APIRouter(
    prefix="/documents",
    tags=["Document Management"]
)

BASE_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BASE_DIR / "uploads" / "documents"

MAX_FILE_SIZE = 5 * 1024 * 1024

DOCUMENT_TYPES = {
    "cnic": {
        "label": "CNIC",
        "profile_field": "has_cnic"
    },
    "ntn": {
        "label": "NTN",
        "profile_field": "has_ntn"
    },
    "trade_license": {
        "label": "Trade License",
        "profile_field": "has_trade_license"
    }
}

ALLOWED_FILES = {
    ".pdf": {
        "content_type": "application/pdf",
        "signature": lambda data: data.startswith(b"%PDF-")
    },
    ".jpg": {
        "content_type": "image/jpeg",
        "signature": lambda data: data.startswith(b"\xff\xd8\xff")
    },
    ".jpeg": {
        "content_type": "image/jpeg",
        "signature": lambda data: data.startswith(b"\xff\xd8\xff")
    },
    ".png": {
        "content_type": "image/png",
        "signature": lambda data: data.startswith(
            b"\x89PNG\r\n\x1a\n"
        )
    }
}


def get_document_type(document_type: str):
    document_type = document_type.lower().strip()

    if document_type not in DOCUMENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid document type. Use cnic, ntn, or trade_license."
        )

    return document_type


def get_profile(db: Session, user_id: int):
    profile = db.query(WorkerProfile).filter(
        WorkerProfile.user_id == user_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Worker profile not found."
        )

    return profile


def get_owned_document(
    db: Session,
    user_id: int,
    document_type: str
):
    document = db.query(WorkerDocument).filter(
        WorkerDocument.user_id == user_id,
        WorkerDocument.document_type == document_type
    ).first()

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    return document


def get_document_path(document: WorkerDocument):
    path = (
        UPLOAD_DIR
        / str(document.user_id)
        / document.stored_filename
    )

    if not path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Stored document file is missing."
        )

    return path


def sync_profile_flag(
    profile: WorkerProfile,
    document_type: str,
    available: bool
):
    field = DOCUMENT_TYPES[document_type]["profile_field"]
    setattr(profile, field, available)


@router.post("/{document_type}")
async def upload_document(
    document_type: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document_type = get_document_type(document_type)

    profile = get_profile(db, current_user.id)

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_FILES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG, JPEG, and PNG files are allowed."
        )

    file_data = await file.read(MAX_FILE_SIZE + 1)

    if not file_data:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    if len(file_data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="File size cannot exceed 5 MB."
        )

    file_config = ALLOWED_FILES[extension]

    if not file_config["signature"](file_data):
        raise HTTPException(
            status_code=400,
            detail="The file content does not match its extension."
        )

    user_directory = UPLOAD_DIR / str(current_user.id)
    user_directory.mkdir(parents=True, exist_ok=True)

    stored_filename = f"{uuid.uuid4().hex}{extension}"
    new_path = user_directory / stored_filename

    old_document = db.query(WorkerDocument).filter(
        WorkerDocument.user_id == current_user.id,
        WorkerDocument.document_type == document_type
    ).first()

    old_path = None

    if old_document:
        old_path = (
            user_directory / old_document.stored_filename
        )

    try:
        new_path.write_bytes(file_data)

        if old_document:
            old_document.original_filename = (
                Path(file.filename).name[:255]
            )
            old_document.stored_filename = stored_filename
            old_document.content_type = file_config["content_type"]
            old_document.file_size = len(file_data)
            old_document.uploaded_at = func.now()
        else:
            document = WorkerDocument(
                user_id=current_user.id,
                document_type=document_type,
                original_filename=Path(file.filename).name[:255],
                stored_filename=stored_filename,
                content_type=file_config["content_type"],
                file_size=len(file_data)
            )
            db.add(document)

        sync_profile_flag(profile, document_type, True)

        db.commit()

    except Exception:
        db.rollback()

        if new_path.exists():
            new_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Could not save the uploaded document."
        )

    if old_path and old_path.exists() and old_path != new_path:
        old_path.unlink()

    return {
        "message": "Document uploaded successfully.",
        "document_type": document_type,
        "filename": Path(file.filename).name,
        "file_size": len(file_data)
    }


@router.get("/")
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    documents = db.query(WorkerDocument).filter(
        WorkerDocument.user_id == current_user.id
    ).order_by(WorkerDocument.uploaded_at.desc()).all()

    return {
        "documents": [
            {
                "id": document.id,
                "document_type": document.document_type,
                "label": DOCUMENT_TYPES[document.document_type]["label"],
                "filename": document.original_filename,
                "content_type": document.content_type,
                "file_size": document.file_size,
                "uploaded_at": document.uploaded_at
            }
            for document in documents
        ]
    }


@router.get("/{document_type}/download")
def download_document(
    document_type: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document_type = get_document_type(document_type)

    document = get_owned_document(
        db,
        current_user.id,
        document_type
    )

    path = get_document_path(document)

    return FileResponse(
        path=str(path),
        filename=document.original_filename,
        media_type=document.content_type
    )


@router.delete("/{document_type}")
def delete_document(
    document_type: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document_type = get_document_type(document_type)

    document = get_owned_document(
        db,
        current_user.id,
        document_type
    )

    profile = get_profile(db, current_user.id)
    path = get_document_path(document)

    sync_profile_flag(profile, document_type, False)

    db.delete(document)
    db.commit()

    if path.exists():
        path.unlink()

    return {
        "message": "Document deleted successfully.",
        "document_type": document_type
    }
