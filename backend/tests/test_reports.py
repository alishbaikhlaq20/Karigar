from datetime import date
from decimal import Decimal

from app.models.job import Job, JobExpense, JobPayment
from app.models.transaction import FinancialTransaction
from app.models.udhaar import UdhaarRecord


def add_job(db, user, agreed, status="completed", day=date(2026, 12, 1), client="Ahmed"):
    job = Job(user_id=user.id, client_name=client, trade_type="Plumber",
              job_date=day, agreed_amount=Decimal(agreed), work_status=status)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


def add_payment(db, user, job, amount, day=date(2026, 12, 2)):
    db.add(JobPayment(user_id=user.id, job_id=job.id, amount=Decimal(amount),
                      payment_date=day, payment_method="cash"))
    db.commit()


def add_expense(db, user, amount, job=None, day=date(2026, 12, 2), cat="Materials"):
    db.add(JobExpense(user_id=user.id, job_id=job.id if job else None,
                      category=cat, amount=Decimal(amount), expense_date=day))
    db.commit()


def test_main_example_numbers(env):
    """Rs 10,000 job, Rs 2,000 + 4,000 paid, Rs 3,000 job expense."""
    job = add_job(env.db, env.alice, "10000")
    add_payment(env.db, env.alice, job, "2000")
    add_payment(env.db, env.alice, job, "4000")
    add_expense(env.db, env.alice, "3000", job=job)

    data = env.client.get("/reports/summary").json()

    # Only the money actually received counts as income, NOT the 10,000
    assert data["overview"]["received_income"] == "6000.00"
    assert data["overview"]["total_expenses"] == "3000.00"
    assert data["overview"]["net_cash"] == "3000.00"
    assert data["outstanding"]["jobs"] == "4000.00"
    assert data["jobs_summary"]["agreed_total"] == "10000.00"
    assert data["jobs_summary"]["earned_total"] == "10000.00"

    row = data["jobs"][0]
    assert row["payment_status"] == "partial"
    assert row["outstanding"] == "4000.00"
    assert row["profit"] == "7000.00"


def test_all_sources_combined_without_double_counting(env):
    job = add_job(env.db, env.alice, "10000")
    add_payment(env.db, env.alice, job, "6000")
    add_expense(env.db, env.alice, "3000", job=job)
    add_expense(env.db, env.alice, "500")  # standalone business expense
    env.db.add(FinancialTransaction(user_id=env.alice.id, transaction_type="income",
                                    amount=Decimal("1000"), category="Other",
                                    transaction_date=date(2026, 12, 3)))
    env.db.add(FinancialTransaction(user_id=env.alice.id, transaction_type="expense",
                                    amount=Decimal("200"), category="Tools",
                                    transaction_date=date(2026, 12, 3)))
    env.db.commit()

    o = env.client.get("/reports/summary").json()["overview"]
    assert o["received_income"] == "7000.00"      # 6000 payments + 1000 income
    assert o["total_expenses"] == "3700.00"       # 3000 + 500 + 200
    assert o["net_cash"] == "3300.00"
    assert o["job_expenses"] == "3000.00"
    assert o["business_expenses"] == "500.00"
    assert o["record_count"] == 5


def test_udhaar_is_not_income_but_is_outstanding(env):
    env.db.add(UdhaarRecord(user_id=env.alice.id, customer_name="Bilal",
                            amount=Decimal("8000"), amount_paid=Decimal("3000"),
                            record_date=date(2026, 11, 1)))
    job = add_job(env.db, env.alice, "5000")
    env.db.commit()

    data = env.client.get("/reports/summary").json()
    assert data["overview"]["received_income"] == "0.00"
    assert data["outstanding"]["udhaar"] == "5000.00"
    assert data["outstanding"]["jobs"] == "5000.00"
    assert data["outstanding"]["combined"] == "10000.00"


def test_date_filter(env):
    job = add_job(env.db, env.alice, "10000", day=date(2026, 11, 1))
    add_payment(env.db, env.alice, job, "1000", day=date(2026, 11, 5))
    add_payment(env.db, env.alice, job, "2000", day=date(2026, 12, 5))

    data = env.client.get("/reports/summary?start=2026-12-01&end=2026-12-31").json()
    assert data["overview"]["received_income"] == "2000.00"
    # job itself was dated November, so it is not in the December job list
    assert data["jobs"] == []
    # but money still owed is "as of today" and not date filtered
    assert data["outstanding"]["jobs"] == "7000.00"


def test_bad_date_range(env):
    r = env.client.get("/reports/summary?start=2026-12-31&end=2026-12-01")
    assert r.status_code == 400


def test_cancelled_job_not_outstanding(env):
    add_job(env.db, env.alice, "9000", status="cancelled")
    data = env.client.get("/reports/summary").json()
    assert data["outstanding"]["jobs"] == "0.00"
    assert data["jobs"][0]["payment_status"] == "cancelled"


def test_in_progress_job_has_no_profit_and_no_earned(env):
    job = add_job(env.db, env.alice, "9000", status="in_progress")
    add_expense(env.db, env.alice, "1000", job=job)
    data = env.client.get("/reports/summary").json()
    assert data["jobs"][0]["profit"] is None
    assert data["jobs_summary"]["earned_total"] == "0.00"


def test_users_never_see_each_others_data(env):
    job = add_job(env.db, env.bob, "50000", client="BobClient")
    add_payment(env.db, env.bob, job, "50000")
    add_expense(env.db, env.bob, "999")

    data = env.client.get("/reports/summary").json()  # logged in as Alice
    assert data["overview"]["received_income"] == "0.00"
    assert data["overview"]["total_expenses"] == "0.00"
    assert data["jobs"] == []
    assert data["records"] == []

    env.login_as(env.bob)
    data = env.client.get("/reports/summary").json()
    assert data["overview"]["received_income"] == "50000.00"
    assert data["outstanding"]["jobs"] == "0.00"


def test_monthly_and_categories(env):
    job = add_job(env.db, env.alice, "10000")
    add_payment(env.db, env.alice, job, "1000", day=date(2026, 11, 10))
    add_payment(env.db, env.alice, job, "2000", day=date(2026, 12, 10))
    add_expense(env.db, env.alice, "300", day=date(2026, 12, 11), cat="Transport")

    data = env.client.get("/reports/summary").json()
    assert [m["month"] for m in data["monthly"]] == ["2026-11", "2026-12"]
    assert data["monthly"][1]["income"] == "2000.00"
    assert data["expense_categories"][0] == {"category": "Transport", "amount": "300.00"}
    assert data["income_categories"][0]["category"] == "job_payment"
