from datetime import date
from decimal import Decimal

import pytest

import app.api.tax as tax_api
from app.models.job import JobExpense, JobPayment, Job
from app.models.profile import WorkerProfile
from app.services.tax_engine import (
    compute_tax, current_tax_year, next_return_deadline, project_full_year, tax_free_limit,
)

SLABS = [
    {"from": 0, "to": 600000, "fixed": 0, "rate": 0},
    {"from": 600000, "to": 1200000, "fixed": 0, "rate": 0.15},
    {"from": 1200000, "to": 1600000, "fixed": 90000, "rate": 0.20},
    {"from": 1600000, "to": 3200000, "fixed": 170000, "rate": 0.30},
    {"from": 3200000, "to": 5600000, "fixed": 650000, "rate": 0.40},
    {"from": 5600000, "to": None, "fixed": 1610000, "rate": 0.45},
]


@pytest.mark.parametrize("income,expected", [
    (-5000, 0), (0, 0), (600000, 0), (600001, 0), (700000, 15000), (1200000, 90000),
    (1400000, 130000), (1600000, 170000), (3200000, 650000), (5600000, 1610000),
    (6000000, 1790000),
])
def test_compute_tax_matches_slabs(income, expected):
    assert compute_tax(Decimal(income), SLABS) == expected


def test_tax_free_limit():
    assert tax_free_limit(SLABS) == 600000


def test_tax_year_naming():
    assert current_tax_year(date(2026, 12, 7)) == 2027
    assert current_tax_year(date(2027, 6, 30)) == 2027
    assert current_tax_year(date(2027, 7, 1)) == 2028


def test_deadline_is_next_30_september():
    d = next_return_deadline(date(2026, 12, 7))
    assert d["due_date"] == "2027-09-30" and d["tax_year"] == 2027 and d["days_left"] == 297
    # in August 2026 the tax year 2026 return is still the next one due
    assert next_return_deadline(date(2026, 8, 1))["due_date"] == "2026-09-30"


def test_projection_needs_30_days_and_open_year():
    start, end = date(2026, 7, 1), date(2027, 6, 30)
    assert project_full_year(1000, start, end, date(2026, 7, 10)) is None
    assert project_full_year(1000, start, end, date(2027, 7, 5)) is None
    assert project_full_year(181000, start, end, date(2026, 12, 28)) == Decimal("365000")  # 181 days elapsed, 365 in the year


@pytest.fixture(autouse=True)
def fixed_today(monkeypatch):
    monkeypatch.setattr(tax_api, "today_date", lambda: date(2026, 12, 7))


def add_profile(env, ntn=False):
    env.db.add(WorkerProfile(user_id=env.alice.id, trade="Plumber", city="Lahore", province="Punjab",
                             worker_type="solo", helpers_count=0, monthly_income_band="below_50000",
                             has_ntn=ntn))
    env.db.commit()


def add_money(env, received, spent):
    job = Job(user_id=env.alice.id, client_name="A", trade_type="Plumber", job_date=date(2026, 9, 1),
              agreed_amount=Decimal(received), work_status="completed")
    env.db.add(job); env.db.commit(); env.db.refresh(job)
    env.db.add(JobPayment(user_id=env.alice.id, job_id=job.id, amount=Decimal(received),
                          payment_date=date(2026, 9, 2), payment_method="bank"))
    env.db.add(JobExpense(user_id=env.alice.id, job_id=job.id, category="Materials",
                          amount=Decimal(spent), expense_date=date(2026, 9, 2)))
    # outside the tax year, must not count
    env.db.add(JobExpense(user_id=env.alice.id, job_id=None, category="Other",
                          amount=Decimal("99999"), expense_date=date(2026, 6, 15)))
    env.db.commit()


def test_rules_endpoint_is_public_and_labelled(env):
    rules = {r["key"]: r for r in env.client.get("/tax/rules").json()["rules"]}
    s = rules["slabs_business_individual_2027"]
    assert s["verification"] == "cross_checked" and s["last_verified"] == "2026-12-07"
    assert len(s["payload"]["slabs"]) == 6
    assert rules["who_must_file"]["verification"] == "unverified"


def test_estimate_uses_cash_net_inside_tax_year(env):
    add_profile(env)
    add_money(env, "900000", "100000")
    r = env.client.get("/tax/estimate?tax_year=2027").json()
    assert r["income_received"] == 900000 and r["expenses"] == 100000
    assert r["net_profit"] == 800000                       # the Rs 99,999 expense is before 1 July
    assert r["estimate_to_date"]["tax"] == 30000           # 15% of (800,000 - 600,000)
    assert r["estimate_to_date"]["marginal_rate"] == 0.15
    ids = [x["id"] for x in r["reminders"]]
    assert "deadline" in ids and "no_ntn" in ids and "over_limit" in ids


def test_loss_means_no_tax(env):
    add_profile(env, ntn=True)
    add_money(env, "10000", "50000")
    r = env.client.get("/tax/estimate?tax_year=2027").json()
    assert r["net_profit"] == -40000 and r["estimate_to_date"]["tax"] == 0
    assert "no_ntn" not in [x["id"] for x in r["reminders"]]


def test_unknown_year_is_404(env):
    assert env.client.get("/tax/estimate?tax_year=2031").status_code == 404


def test_estimate_only_sees_own_records(env):
    add_profile(env)
    add_money(env, "900000", "1")
    env.login_as(env.bob)
    assert env.client.get("/tax/estimate?tax_year=2027").json()["income_received"] == 0


def test_admin_edit_rules(env, monkeypatch):
    monkeypatch.delenv("TAXREADY_ADMIN_KEY", raising=False)
    assert env.client.put("/tax/rules/atl_info", json={"verification": "official"}).status_code == 403
    monkeypatch.setenv("TAXREADY_ADMIN_KEY", "k")
    h = {"X-Admin-Key": "k"}
    bad = env.client.put("/tax/rules/slabs_business_individual_2027", json={"payload": {"slabs": [{"x": 1}]}}, headers=h)
    assert bad.status_code == 422
    new = {"slabs": [{"from": 0, "to": None, "fixed": 0, "rate": 0.1}]}
    ok = env.client.put("/tax/rules/slabs_business_individual_2027", json={"payload": new}, headers=h).json()
    assert ok["verification"] == "unverified"             # changed numbers lose their verified badge
    ok2 = env.client.put("/tax/rules/slabs_business_individual_2027", json={"verification": "official"}, headers=h).json()
    assert ok2["verification"] == "official" and ok2["last_verified"]


def test_new_rules_present_with_honest_labels(env):
    rules = {r["key"]: r for r in env.client.get("/tax/rules").json()["rules"]}
    assert rules["withholding_services"]["verification"] == "official"
    assert rules["filing_steps"]["verification"] == "official"
    assert rules["atl_info"]["verification"] == "official"
    for key in ("who_must_file", "late_filing_penalty", "small_trader_scheme"):
        assert rules[key]["verification"] == "unverified"
    assert len(rules["filing_steps"]["payload"]["steps"]) == 7


def test_non_atl_withholding_is_double_atl(env):
    rows = {r["key"]: r for r in env.client.get("/tax/rules").json()["rules"]}["withholding_services"]["payload"]["rows"]
    for row in rows:
        assert float(row["b"].rstrip("%")) == 2 * float(row["a"].rstrip("%"))


def test_old_seed_rows_are_refreshed_but_admin_edits_are_kept(env, monkeypatch):
    import json
    from app.models.tax_rule import TaxRule
    from app.services.tax_rules_seed import ensure_tax_seed
    env.client.get("/tax/rules")                       # seeds
    old = env.db.query(TaxRule).filter(TaxRule.key == "atl_info").first()
    old.payload = json.dumps({"text_en": "old text", "text_ur": "x"})      # an old row without seed_rev
    old.verification = "unverified"
    env.db.commit()
    ensure_tax_seed(env.db)
    env.db.refresh(old)
    assert old.verification == "official" and "double" in json.loads(old.payload)["text_en"]

    monkeypatch.setenv("TAXREADY_ADMIN_KEY", "k")
    env.client.put("/tax/rules/atl_info", json={"source_note": "my note"}, headers={"X-Admin-Key": "k"})
    ensure_tax_seed(env.db)
    env.db.refresh(old)
    assert old.source_note == "my note"                # not overwritten by the seed
