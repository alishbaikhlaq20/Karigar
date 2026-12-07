from datetime import date
from decimal import Decimal

from app.models.job import Job, JobExpense, JobPayment
from app.models.profile import WorkerProfile


def make_profile(db, user):
    db.add(WorkerProfile(user_id=user.id, trade="Plumber", city="Lahore",
                         province="Punjab", worker_type="solo", helpers_count=0,
                         monthly_income_band="below_50000"))
    db.commit()


def test_job_ledger_counts_for_readiness(env):
    make_profile(env.db, env.alice)
    job = Job(user_id=env.alice.id, client_name="Ahmed", trade_type="Plumber",
              job_date=date(2026, 12, 1), agreed_amount=Decimal("10000"),
              work_status="completed")
    env.db.add(job)
    env.db.commit()
    env.db.refresh(job)
    env.db.add(JobPayment(user_id=env.alice.id, job_id=job.id, amount=Decimal("6000"),
                          payment_date=date(2026, 12, 2), payment_method="cash"))
    env.db.add(JobExpense(user_id=env.alice.id, job_id=job.id, category="Materials",
                          amount=Decimal("3000"), expense_date=date(2026, 12, 2)))
    env.db.commit()

    data = env.client.get("/tax-readiness/").json()
    assert 0 < data["score"] < 100          # evidence-weighted, not all-or-nothing
    assert {b["id"] for b in data["breakdown"]} >= {"consistency", "evidence", "documents"}
    fs = data["financial_summary"]
    assert fs["income_records"] == 1
    assert fs["expense_records"] == 1
    assert fs["total_income"] == 6000.0      # received, not the agreed 10000
    assert fs["total_expenses"] == 3000.0
    assert fs["outstanding_udhaar"] == 4000.0


def test_empty_user_scores_zero(env):
    data = env.client.get("/tax-readiness/").json()
    assert data["score"] == 0


from datetime import date as _d
from app.services.readiness_score import compute_score, evidence_strength


def _base(**kw):
    args = dict(today=_d(2026, 12, 7), profile_done=True, has_cnic=True, has_ntn=True,
                has_trade_license=True,
                income_dates=[_d(2026, 12, 1), _d(2026, 11, 5), _d(2026, 10, 9)],
                evidence_values=[1.0, 1.0], income_count=3, expense_count=2,
                completed_jobs=2, completed_jobs_with_expense=2, overdue_unpaid_jobs=0)
    args.update(kw)
    return compute_score(**args)


def test_perfect_records_score_100():
    assert _base()[0] == 100


def test_receipts_beat_typed_records():
    strong, _ = _base(evidence_values=[1.0] * 4)
    weak, _ = _base(evidence_values=[0.4] * 4)
    assert strong - weak == 15          # 25 * (1.0 - 0.4)


def test_evidence_levels():
    assert evidence_strength(True, "cash") == 1.0
    assert evidence_strength(False, "bank") == 0.7
    assert evidence_strength(False, "cash") == 0.4


def test_missing_months_and_documents_cost_points():
    s, b = _base(income_dates=[_d(2026, 12, 1)], has_ntn=False)
    assert s == 100 - 17 - 8            # 2 of 3 months missing = 16.67, NTN = 8
    assert next(x for x in b if x["id"] == "consistency")["detail"] == "1/3"


def test_overdue_unpaid_reduces_followup_only():
    s, _ = _base(overdue_unpaid_jobs=1)
    assert s == 98                      # 5 * 1/2 = 2.5 lost, rounded


def test_old_months_do_not_count():
    s, _ = _base(income_dates=[_d(2026, 6, 1)])
    assert s == 100 - 25
