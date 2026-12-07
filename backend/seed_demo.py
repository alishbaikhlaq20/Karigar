"""
Creates a demo worker with realistic sample data for your presentation.

How to use (backend must be running on http://localhost:8000):
    cd backend
    .\\venv\\Scripts\\Activate.ps1
    python seed_demo.py

Demo login after it finishes:
    Phone:    03001112233
    Password: Demo@12345
"""

import sys
from datetime import date, timedelta

import httpx

BASE = "http://localhost:8000"
PHONE = "03001112233"
PASSWORD = "Demo@12345"


def day(days_ago):
    return (date.today() - timedelta(days=days_ago)).isoformat()


def check(response, what):
    if response.status_code >= 400:
        print(f"FAILED: {what} -> {response.status_code} {response.text}")
        sys.exit(1)
    return response.json()


def main():
    client = httpx.Client(base_url=BASE, timeout=20)

    try:
        client.get("/health").raise_for_status()
    except Exception:
        print("The backend is not running. Start it first with: uvicorn app.main:app --reload")
        sys.exit(1)

    reg = client.post("/auth/register", json={
        "full_name": "Usman Plumber",
        "phone": PHONE,
        "password": PASSWORD,
        "language": "en",
        "consent_given": True,
    })
    if reg.status_code not in (200, 201, 400, 409):
        check(reg, "register")
    if reg.status_code in (400, 409):
        print("Demo user already exists. Delete it or use a fresh database to re-seed.")
        print(f"Login: {PHONE} / {PASSWORD}")
        return

    token = check(client.post("/auth/login", json={"phone": PHONE, "password": PASSWORD}), "login")["access_token"]
    client.headers["Authorization"] = f"Bearer {token}"

    check(client.post("/profile/onboarding", json={
        "trade": "Plumber", "city": "Lahore", "province": "Punjab",
        "worker_type": "with_helpers", "helpers_count": 1,
        "monthly_income_band": "50000_100000",
    }), "profile")

    jobs = [
        # client, trade, days ago, agreed, status, [(payment, days ago, method)], [(category, amount, days ago, note)]
        ("Ahmed Khan", "Plumber", 25, 18000, "completed",
         [(10000, 24, "cash"), (8000, 20, "bank")], [("Materials", 4200, 25, "Pipes and fittings"), ("Transport", 600, 25, "")]),
        ("Mrs. Fatima", "Plumber", 18, 12000, "completed",
         [(5000, 17, "easypaisa")], [("Materials", 3100, 18, "Bathroom taps"), ("Helper Wages", 1500, 18, "")]),
        ("Bilal Traders", "Plumber", 11, 30000, "in_progress",
         [(10000, 10, "bank")], [("Materials", 8500, 11, "Water tank line")]),
        ("Hina Salon", "Plumber", 6, 7500, "completed",
         [], [("Materials", 1800, 6, "")]),
        ("Sajid Malik", "Plumber", 3, 4000, "completed",
         [(4000, 3, "cash")], [("Transport", 300, 3, "")]),
    ]

    phones = {
        "Mrs. Fatima": "0300-1234567",
        "Bilal Traders": "03211234567",
        "Hina Salon": "+92 333 1234567",
    }

    for client_name, trade, ago, agreed, status, payments, expenses in jobs:
        job = check(client.post("/jobs/", json={
            "client_name": client_name, "trade_type": trade, "job_date": day(ago),
            "client_phone": phones.get(client_name),
            "agreed_amount": str(agreed), "work_status": status,
        }), f"job {client_name}")
        for amount, p_ago, method in payments:
            check(client.post(f"/jobs/{job['id']}/payments", json={
                "amount": str(amount), "payment_date": day(p_ago), "payment_method": method,
            }), "payment")
        for category, amount, e_ago, note in expenses:
            check(client.post(f"/jobs/{job['id']}/expenses", json={
                "category": category, "amount": str(amount), "expense_date": day(e_ago),
                "description": note or None,
            }), "expense")

    for category, amount, ago, note in [
        ("Tools", 3500, 15, "New pipe wrench set"),
        ("Mobile", 1200, 12, "Monthly mobile package"),
        ("Transport", 2000, 8, "Bike petrol"),
    ]:
        check(client.post("/jobs/expenses/standalone", json={
            "category": category, "amount": str(amount), "expense_date": day(ago), "description": note,
        }), "business expense")

    check(client.post("/udhaar/", json={
        "customer_name": "Haji Rafiq", "amount": "9000", "record_date": day(40),
    }), "udhaar")

    print("Demo data created.")
    print(f"Login: {PHONE} / {PASSWORD}")


if __name__ == "__main__":
    main()
