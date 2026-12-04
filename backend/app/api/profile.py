
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.models.profile import WorkerProfile
from app.schemas.profile import (
    WorkerProfileCreate,
    WorkerProfileResponse
)
from app.api.dependencies import get_current_user

router = APIRouter(prefix="/profile", tags=["Worker Profile"])


@router.post(
    "/onboarding",
    response_model=WorkerProfileResponse
)
def create_profile(
    data: WorkerProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(WorkerProfile).filter(
        WorkerProfile.user_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Worker profile already exists. Use PUT to update it."
        )

    if data.worker_type == "solo" and data.helpers_count != 0:
        raise HTTPException(
            status_code=400,
            detail="A solo worker cannot have helpers."
        )

    profile = WorkerProfile(
        user_id=current_user.id,
        **data.model_dump()
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


@router.get(
    "/me",
    response_model=WorkerProfileResponse
)
def get_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(WorkerProfile).filter(
        WorkerProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Worker profile not created yet."
        )

    return profile


@router.put(
    "/me",
    response_model=WorkerProfileResponse
)
def update_profile(
    data: WorkerProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(WorkerProfile).filter(
        WorkerProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Worker profile not found."
        )

    if data.worker_type == "solo" and data.helpers_count != 0:
        raise HTTPException(
            status_code=400,
            detail="A solo worker cannot have helpers."
        )

    for key, value in data.model_dump().items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)

    return profile
