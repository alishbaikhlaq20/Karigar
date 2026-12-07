"""Pure tax helpers: no database, no web. Easy to test and to explain.

Money is Decimal. Tax is rounded to the nearest whole rupee.
"""
from datetime import date
from decimal import Decimal, ROUND_HALF_UP
from typing import Optional


def compute_tax(income, slabs) -> Decimal:
    """Tax on annual taxable income using slabs shaped like
    {"from": 600000, "to": 1200000 or None, "fixed": 90000, "rate": 0.15}.
    Tax = fixed + rate * (income - from) for the slab the income falls in."""
    income = Decimal(str(income))
    if income <= 0:
        return Decimal("0")
    for s in slabs:
        lo = Decimal(str(s["from"]))
        hi = None if s.get("to") is None else Decimal(str(s["to"]))
        if income > lo and (hi is None or income <= hi):
            tax = Decimal(str(s["fixed"])) + Decimal(str(s["rate"])) * (income - lo)
            return tax.quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    return Decimal("0")


def marginal_rate(income, slabs) -> Decimal:
    income = Decimal(str(income))
    for s in slabs:
        lo = Decimal(str(s["from"]))
        hi = None if s.get("to") is None else Decimal(str(s["to"]))
        if income > lo and (hi is None or income <= hi):
            return Decimal(str(s["rate"]))
    return Decimal("0")


def tax_free_limit(slabs) -> Decimal:
    """Top of the first slab that has a 0% rate."""
    for s in slabs:
        if Decimal(str(s["rate"])) == 0 and Decimal(str(s["fixed"])) == 0 and s.get("to") is not None:
            return Decimal(str(s["to"]))
    return Decimal("0")


def current_tax_year(today: date) -> int:
    """Pakistan's tax year ends on 30 June and is named after that year
    (1 Jul 2026 - 30 Jun 2027 is tax year 2027)."""
    return today.year + 1 if today.month >= 7 else today.year


def tax_year_range(tax_year: int):
    return date(tax_year - 1, 7, 1), date(tax_year, 6, 30)


def next_return_deadline(today: date, month: int = 9, day: int = 30) -> dict:
    """The next normal return date for an individual: 30 September after the
    tax year ends. FBR sometimes extends it, so the app always says to check."""
    cur = current_tax_year(today)
    for ty in (cur - 1, cur, cur + 1):
        due = date(ty, month, day)
        if today <= due:
            return {"tax_year": ty, "due_date": due.isoformat(), "days_left": (due - today).days}
    due = date(cur + 1, month, day)
    return {"tax_year": cur + 1, "due_date": due.isoformat(), "days_left": (due - today).days}


def project_full_year(net_so_far, start: date, end: date, today: date) -> Optional[Decimal]:
    """Rough full-year income if the pace so far continues. None when the year
    is over or there are fewer than 30 days of data."""
    if today > end:
        return None
    elapsed = (today - start).days + 1
    if elapsed < 30:
        return None
    total_days = (end - start).days + 1
    return (Decimal(str(net_so_far)) / Decimal(elapsed) * Decimal(total_days)).quantize(Decimal("1"))
