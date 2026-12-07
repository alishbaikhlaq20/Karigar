import json
from datetime import date
from decimal import Decimal
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.api.guidance import require_admin
from app.api.reports import get_report_summary
from app.core.database import get_db
from app.models.profile import WorkerProfile
from app.models.tax_rule import TaxRule
from app.models.user import User
from app.services.tax_engine import (
    compute_tax, current_tax_year, marginal_rate, next_return_deadline,
    project_full_year, tax_free_limit, tax_year_range,
)
from app.services.tax_rules_seed import ADMIN_EDITED, ensure_tax_seed

router = APIRouter(prefix="/tax", tags=["Tax Rules and Estimate"])

DISCLAIMER = (
    "This is a rough estimate from your recorded income and expenses. It is not a tax assessment "
    "or tax advice. Your real tax depends on your full situation, deductions, tax already deducted "
    "from your payments, and FBR rules. Please confirm with FBR or a tax adviser before filing."
)


def today_date() -> date:
    """Separate function so tests can set a fixed date."""
    return date.today()


def rule_to_dict(r: TaxRule) -> dict:
    return {
        "key": r.key, "kind": r.kind, "tax_year": r.tax_year,
        "title_en": r.title_en, "title_ur": r.title_ur,
        "payload": json.loads(r.payload),
        "source_url": r.source_url, "source_note": r.source_note,
        "last_verified": r.last_verified.isoformat() if r.last_verified else None,
        "verification": r.verification,
    }


@router.get("/rules")
def list_rules(db: Session = Depends(get_db)):
    ensure_tax_seed(db)
    return {"rules": [rule_to_dict(r) for r in db.query(TaxRule).order_by(TaxRule.id).all()]}


@router.get("/estimate")
def tax_estimate(
    tax_year: Optional[int] = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ensure_tax_seed(db)
    today = today_date()
    ty = tax_year or current_tax_year(today)

    slab_rule = db.query(TaxRule).filter(TaxRule.kind == "slabs", TaxRule.tax_year == ty).first()
    if not slab_rule:
        raise HTTPException(status_code=404, detail=f"No tax rates are stored for tax year {ty}.")
    slabs = json.loads(slab_rule.payload)["slabs"]

    start, end = tax_year_range(ty)
    summary = get_report_summary(start=start, end=end, db=db, current_user=current_user)
    ov = summary["overview"]
    income = Decimal(ov["received_income"])
    expenses = Decimal(ov["total_expenses"])
    net = income - expenses
    taxable = max(net, Decimal("0"))

    limit = tax_free_limit(slabs)
    tax_now = compute_tax(taxable, slabs)

    projection = None
    projected_net = project_full_year(net, start, end, today)
    if projected_net is not None:
        projection = {
            "net_income": float(projected_net),
            "tax": float(compute_tax(max(projected_net, Decimal("0")), slabs)),
        }

    deadline_rule = db.query(TaxRule).filter(TaxRule.key == "return_deadline").first()
    dp = json.loads(deadline_rule.payload) if deadline_rule else {}
    deadline = next_return_deadline(today, dp.get("month", 9), dp.get("day", 30))
    if deadline_rule:
        deadline["verification"] = deadline_rule.verification

    profile = db.query(WorkerProfile).filter(WorkerProfile.user_id == current_user.id).first()

    # Reminder ids are translated by the app; "params" fill in the numbers.
    reminders = [{"id": "deadline", "level": "info", "params": deadline}]
    if profile is None or not profile.has_ntn:
        reminders.append({"id": "no_ntn", "level": "warn", "params": {}})
    if income == 0:
        reminders.append({"id": "no_income", "level": "warn", "params": {}})
    if limit > 0:
        ref = projected_net if projected_net is not None else net
        if net > limit:
            reminders.append({"id": "over_limit", "level": "warn", "params": {"limit": float(limit)}})
        elif ref > limit or net >= limit * Decimal("0.8"):
            reminders.append({"id": "near_limit", "level": "warn", "params": {"limit": float(limit)}})

    return {
        "tax_year": ty,
        "period": {"start": start.isoformat(), "end": end.isoformat()},
        "in_progress": today <= end,
        "income_received": float(income),
        "expenses": float(expenses),
        "net_profit": float(net),
        "tax_free_limit": float(limit),
        "tax_free_used_percent": float(min(Decimal("100"), (taxable / limit * 100))) if limit > 0 else 0.0,
        "estimate_to_date": {
            "taxable_income": float(taxable),
            "tax": float(tax_now),
            "marginal_rate": float(marginal_rate(taxable, slabs)),
        },
        "projection": projection,
        "slabs": rule_to_dict(slab_rule),
        "deadline": deadline,
        "reminders": reminders,
        "rules": [rule_to_dict(r) for r in db.query(TaxRule).filter(TaxRule.kind == "info").order_by(TaxRule.id).all()],
        "disclaimer": DISCLAIMER,
    }


class TaxRuleUpdate(BaseModel):
    payload: Optional[dict] = None
    source_url: Optional[str] = None
    source_note: Optional[str] = None
    last_verified: Optional[date] = None
    verification: Optional[str] = None


@router.put("/rules/{key}", dependencies=[Depends(require_admin)])
def update_rule(key: str, body: TaxRuleUpdate, db: Session = Depends(get_db)):
    ensure_tax_seed(db)
    rule = db.query(TaxRule).filter(TaxRule.key == key).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    data = body.model_dump(exclude_unset=True)
    if "verification" in data and data["verification"] not in ("official", "cross_checked", "unverified"):
        raise HTTPException(status_code=422, detail="verification must be official, cross_checked or unverified")
    if "payload" in data:
        if rule.kind == "slabs":
            slabs = data["payload"].get("slabs")
            ok = isinstance(slabs, list) and slabs and all(
                {"from", "fixed", "rate"} <= set(s) for s in slabs)
            if not ok:
                raise HTTPException(status_code=422, detail="slabs need a list of {from, to, fixed, rate}")
        rule.payload = json.dumps(data.pop("payload"), ensure_ascii=False)
        # changed numbers must be re-checked before they are trusted again
        if "verification" not in data:
            rule.verification = "unverified"
    for k, v in data.items():
        setattr(rule, k, v)
    # remember that a person edited this rule, so a later app update never overwrites it
    edited = json.loads(rule.payload)
    edited["seed_rev"] = ADMIN_EDITED
    rule.payload = json.dumps(edited, ensure_ascii=False)
    if data.get("verification") in ("official", "cross_checked") and "last_verified" not in data:
        rule.last_verified = date.today()
    db.commit()
    db.refresh(rule)
    return rule_to_dict(rule)
