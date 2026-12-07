import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.api.documents import ALLOWED_FILES, MAX_FILE_SIZE, BASE_DIR
from app.core.database import get_db
from app.models.job import JobExpense
from app.models.user import User

router = APIRouter(prefix="/jobs/expenses", tags=["Expense Receipts"])

RECEIPT_DIR = BASE_DIR / "uploads" / "receipts"


def get_owned_expense(db: Session, expense_id: int, user_id: int) -> JobExpense:
    expense = db.query(JobExpense).filter(
        JobExpense.id == expense_id,
        JobExpense.user_id == user_id,
    ).first()
    if not expense:
        # same answer for "missing" and "someone else's" so ids cannot be probed
        raise HTTPException(status_code=404, detail="Expense not found.")
    return expense


def receipt_path(user_id: int, stored_name: str) -> Path:
    # Path(...).name blocks any "../" trick even if the database value were edited
    return RECEIPT_DIR / str(user_id) / Path(stored_name).name


def delete_receipt_file(user_id: int, stored_name):
    if stored_name:
        path = receipt_path(user_id, stored_name)
        if path.exists():
            path.unlink()


@router.post("/{expense_id}/receipt")
async def upload_receipt(
    expense_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = get_owned_expense(db, expense_id, current_user.id)

    extension = Path(file.filename or "").suffix.lower()
    if extension not in ALLOWED_FILES:
        raise HTTPException(status_code=400, detail="Only PDF, JPG, JPEG, and PNG files are allowed.")

    data = await file.read(MAX_FILE_SIZE + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size cannot exceed 5 MB.")
    if not ALLOWED_FILES[extension]["signature"](data):
        raise HTTPException(status_code=400, detail="The file content does not match its extension.")

    folder = RECEIPT_DIR / str(current_user.id)
    folder.mkdir(parents=True, exist_ok=True)
    stored = f"{uuid.uuid4().hex}{extension}"
    new_path = folder / stored
    old_name = expense.receipt_filename

    try:
        new_path.write_bytes(data)
        expense.receipt_filename = stored
        db.commit()
    except Exception:
        db.rollback()
        if new_path.exists():
            new_path.unlink()
        raise HTTPException(status_code=500, detail="Could not save the receipt.")

    if old_name and old_name != stored:
        delete_receipt_file(current_user.id, old_name)

    return {"message": "Receipt saved.", "receipt_filename": stored}


@router.get("/{expense_id}/receipt")
def download_receipt(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = get_owned_expense(db, expense_id, current_user.id)
    if not expense.receipt_filename:
        raise HTTPException(status_code=404, detail="No receipt attached.")
    path = receipt_path(current_user.id, expense.receipt_filename)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Receipt file not found.")
    return FileResponse(path)


@router.delete("/{expense_id}/receipt")
def remove_receipt(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expense = get_owned_expense(db, expense_id, current_user.id)
    old_name = expense.receipt_filename
    expense.receipt_filename = None
    db.commit()
    delete_receipt_file(current_user.id, old_name)
    return {"message": "Receipt removed."}
