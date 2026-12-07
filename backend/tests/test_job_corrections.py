from datetime import date
from decimal import Decimal

from app.models.job import Job, JobExpense, JobPayment


def make_job(db, user, agreed="10000", status="completed"):
    job = Job(user_id=user.id, client_name="Ahmed", trade_type="Plumber",
              job_date=date(2026, 12, 1), agreed_amount=Decimal(agreed),
              work_status=status)
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


def make_payment(db, user, job, amount):
    p = JobPayment(user_id=user.id, job_id=job.id, amount=Decimal(amount),
                   payment_date=date(2026, 12, 2), payment_method="cash")
    db.add(p)
    db.commit()
    db.refresh(p)
    return p


def make_expense(db, user, amount, job=None):
    e = JobExpense(user_id=user.id, job_id=job.id if job else None,
                   category="Materials", amount=Decimal(amount),
                   expense_date=date(2026, 12, 2))
    db.add(e)
    db.commit()
    db.refresh(e)
    return e


PAY = {"amount": "3000", "payment_date": "2026-12-03", "payment_method": "bank"}


def test_edit_payment_changes_report(env):
    job = make_job(env.db, env.alice)
    p = make_payment(env.db, env.alice, job, "2000")

    r = env.client.put(f"/jobs/payments/{p.id}", json=PAY)
    assert r.status_code == 200
    assert r.json()["amount"] in ("3000.00", "3000")
    assert r.json()["payment_method"] == "bank"

    rep = env.client.get("/reports/summary").json()
    assert rep["overview"]["received_income"] == "3000.00"
    assert rep["outstanding"]["jobs"] == "7000.00"


def test_edit_payment_cannot_exceed_balance(env):
    job = make_job(env.db, env.alice, agreed="10000")
    make_payment(env.db, env.alice, job, "6000")
    p2 = make_payment(env.db, env.alice, job, "2000")

    # others paid 6000, so this one can be at most 4000
    ok = env.client.put(f"/jobs/payments/{p2.id}", json={**PAY, "amount": "4000"})
    assert ok.status_code == 200
    bad = env.client.put(f"/jobs/payments/{p2.id}", json={**PAY, "amount": "4000.01"})
    assert bad.status_code == 400


def test_edit_payment_date_before_job_rejected(env):
    job = make_job(env.db, env.alice)
    p = make_payment(env.db, env.alice, job, "1000")
    r = env.client.put(f"/jobs/payments/{p.id}", json={**PAY, "payment_date": "2026-11-01"})
    assert r.status_code == 400


def test_cancelled_job_payment_cannot_be_edited(env):
    job = make_job(env.db, env.alice, status="cancelled")
    p = make_payment(env.db, env.alice, job, "1000")
    r = env.client.put(f"/jobs/payments/{p.id}", json=PAY)
    assert r.status_code == 400


def test_delete_payment_restores_outstanding(env):
    job = make_job(env.db, env.alice)
    p = make_payment(env.db, env.alice, job, "4000")
    assert env.client.delete(f"/jobs/payments/{p.id}").status_code == 200
    rep = env.client.get("/reports/summary").json()
    assert rep["overview"]["received_income"] == "0.00"
    assert rep["outstanding"]["jobs"] == "10000.00"
    assert env.client.delete(f"/jobs/payments/{p.id}").status_code == 404


def test_edit_and_delete_job_expense_and_standalone(env):
    job = make_job(env.db, env.alice)
    e1 = make_expense(env.db, env.alice, "3000", job=job)
    e2 = make_expense(env.db, env.alice, "500")

    body = {"category": "Transport", "description": "fixed", "amount": "700",
            "expense_date": "2026-12-04"}
    r = env.client.put(f"/jobs/expenses/{e2.id}", json=body)
    assert r.status_code == 200
    assert r.json()["job_id"] is None          # stays standalone

    rep = env.client.get("/reports/summary").json()
    assert rep["overview"]["total_expenses"] == "3700.00"

    assert env.client.delete(f"/jobs/expenses/{e1.id}").status_code == 200
    rep = env.client.get("/reports/summary").json()
    assert rep["overview"]["total_expenses"] == "700.00"


def test_other_users_records_are_404(env):
    job = make_job(env.db, env.bob)
    p = make_payment(env.db, env.bob, job, "1000")
    e = make_expense(env.db, env.bob, "200", job=job)

    # logged in as Alice
    assert env.client.put(f"/jobs/payments/{p.id}", json=PAY).status_code == 404
    assert env.client.delete(f"/jobs/payments/{p.id}").status_code == 404
    body = {"category": "X", "amount": "1", "expense_date": "2026-12-04"}
    assert env.client.put(f"/jobs/expenses/{e.id}", json=body).status_code == 404
    assert env.client.delete(f"/jobs/expenses/{e.id}").status_code == 404

    # Bob's data is untouched
    env.login_as(env.bob)
    rep = env.client.get("/reports/summary").json()
    assert rep["overview"]["received_income"] == "1000.00"
    assert rep["overview"]["total_expenses"] == "200.00"
