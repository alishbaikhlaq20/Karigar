from datetime import date
from decimal import Decimal

import pytest

import app.api.receipts as receipts
from app.models.job import JobExpense

JPEG = b"\xff\xd8\xff\xe0" + b"0" * 200
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 200


@pytest.fixture(autouse=True)
def tmp_receipts(tmp_path, monkeypatch):
    """Receipts go to a temp folder, never into your real uploads folder."""
    monkeypatch.setattr(receipts, "RECEIPT_DIR", tmp_path)
    return tmp_path


def make_expense(env, user):
    e = JobExpense(user_id=user.id, job_id=None, category="Tools",
                   amount=Decimal("500"), expense_date=date(2026, 12, 2))
    env.db.add(e)
    env.db.commit()
    env.db.refresh(e)
    return e


def up(env, eid, name="r.jpg", data=JPEG):
    return env.client.post(f"/jobs/expenses/{eid}/receipt", files={"file": (name, data)})


def test_upload_view_and_remove(env, tmp_receipts):
    e = make_expense(env, env.alice)
    r = up(env, e.id)
    assert r.status_code == 200
    stored = r.json()["receipt_filename"]
    assert (tmp_receipts / str(env.alice.id) / stored).exists()

    got = env.client.get(f"/jobs/expenses/{e.id}/receipt")
    assert got.status_code == 200 and got.content == JPEG

    assert env.client.delete(f"/jobs/expenses/{e.id}/receipt").status_code == 200
    assert not (tmp_receipts / str(env.alice.id) / stored).exists()
    assert env.client.get(f"/jobs/expenses/{e.id}/receipt").status_code == 404


def test_replace_deletes_old_file(env, tmp_receipts):
    e = make_expense(env, env.alice)
    first = up(env, e.id).json()["receipt_filename"]
    second = up(env, e.id, "r.png", PNG).json()["receipt_filename"]
    folder = tmp_receipts / str(env.alice.id)
    assert not (folder / first).exists() and (folder / second).exists()


def test_rejects_bad_files(env):
    e = make_expense(env, env.alice)
    assert up(env, e.id, "r.exe", b"MZ....").status_code == 400
    assert up(env, e.id, "r.jpg", b"not really a jpeg").status_code == 400   # content != extension
    assert up(env, e.id, "r.jpg", b"").status_code == 400
    assert up(env, e.id, "r.jpg", JPEG + b"0" * (5 * 1024 * 1024)).status_code == 400


def test_other_users_expense_is_404(env):
    e = make_expense(env, env.alice)
    up(env, e.id)
    env.login_as(env.bob)
    assert up(env, e.id).status_code == 404
    assert env.client.get(f"/jobs/expenses/{e.id}/receipt").status_code == 404
    assert env.client.delete(f"/jobs/expenses/{e.id}/receipt").status_code == 404


def test_deleting_expense_removes_receipt_file(env, tmp_receipts):
    e = make_expense(env, env.alice)
    stored = up(env, e.id).json()["receipt_filename"]
    assert env.client.delete(f"/jobs/expenses/{e.id}").status_code == 200
    assert not (tmp_receipts / str(env.alice.id) / stored).exists()


def test_receipt_raises_evidence_score(env):
    e = make_expense(env, env.alice)
    before = {b["id"]: b for b in env.client.get("/tax-readiness/").json()["breakdown"]}["evidence"]["points"]
    up(env, e.id)
    after = {b["id"]: b for b in env.client.get("/tax-readiness/").json()["breakdown"]}["evidence"]["points"]
    assert after > before
