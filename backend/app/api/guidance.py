import os
import secrets
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.guidance import GuidanceRule
from app.services.guidance_seed import ensure_seed

router = APIRouter(prefix="/guidance", tags=["Guidance"])


def rule_to_dict(r: GuidanceRule) -> dict:
    return {
        "key": r.key, "topic": r.topic, "province": r.province,
        "label": r.label,
        "button_en": r.button_en, "button_ur": r.button_ur,
        "note_en": r.note_en, "note_ur": r.note_ur,
        "url": r.url, "source_url": r.source_url,
        "last_verified": r.last_verified.isoformat() if r.last_verified else None,
        "verified": bool(r.verified),
    }


@router.get("/rules")
def list_rules(topic: Optional[str] = None, province: Optional[str] = None,
               db: Session = Depends(get_db)):
    """Public guidance links. With ?province= you get that province plus national rules."""
    ensure_seed(db)
    q = db.query(GuidanceRule)
    if topic:
        q = q.filter(GuidanceRule.topic == topic)
    if province:
        p = province.strip().lower()
        q = q.filter((GuidanceRule.province == p) | (GuidanceRule.province.is_(None)))
    return {"rules": [rule_to_dict(r) for r in q.order_by(GuidanceRule.id).all()]}


class RuleUpdate(BaseModel):
    url: Optional[str] = Field(None, min_length=8, max_length=500)
    source_url: Optional[str] = Field(None, max_length=500)
    label: Optional[str] = Field(None, max_length=200)
    note_en: Optional[str] = None
    note_ur: Optional[str] = None
    verified: Optional[bool] = None
    last_verified: Optional[date] = None


def require_admin(x_admin_key: Optional[str] = Header(None)):
    """Admin edits need the TAXREADY_ADMIN_KEY environment variable. If it is not set, editing is off."""
    expected = os.getenv("TAXREADY_ADMIN_KEY")
    if not expected:
        raise HTTPException(status_code=403, detail="Admin editing is disabled")
    if not x_admin_key or not secrets.compare_digest(x_admin_key, expected):
        raise HTTPException(status_code=403, detail="Invalid admin key")


@router.put("/rules/{key}", dependencies=[Depends(require_admin)])
def update_rule(key: str, body: RuleUpdate, db: Session = Depends(get_db)):
    ensure_seed(db)
    rule = db.query(GuidanceRule).filter(GuidanceRule.key == key).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    data = body.model_dump(exclude_unset=True) if hasattr(body, "model_dump") else body.dict(exclude_unset=True)
    if data.get("url") and not data["url"].startswith(("https://", "http://")):
        raise HTTPException(status_code=422, detail="URL must start with http(s)://")
    for k, v in data.items():
        setattr(rule, k, v)
    # A changed link is unverified until someone re-checks it, unless the admin says otherwise.
    if "url" in data and "verified" not in data:
        rule.verified = False
    if data.get("verified") and "last_verified" not in data:
        rule.last_verified = date.today()
    db.commit()
    db.refresh(rule)
    return rule_to_dict(rule)
