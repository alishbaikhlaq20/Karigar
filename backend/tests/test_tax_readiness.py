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
    assert data["score"] == 100
    fs = data["financial_summary"]
    assert fs["income_records"] == 1
    assert fs["expense_records"] == 1
    assert fs["total_income"] == 6000.0      # received, not the agreed 10000
    assert fs["total_expenses"] == 3000.0
    assert fs["outstanding_udhaar"] == 4000.0


def test_empty_user_scores_zero(env):
    data = env.client.get("/tax-readiness/").json()
    assert data["score"] == 0
