# Karigar (کاریگر)

Money management for independent skilled workers in Pakistan: plumbers, electricians, carpenters,
painters and other tradespeople.

Karigar helps a worker keep clear records of their work and money, in English and Urdu:

- **Job Ledger**: jobs, customer payments, job expenses, edit and delete with history
- **Business Expenses** with receipt upload
- **Udhaar**: money owed by customers, with payment reminders
- **Reports** and **Dashboard**: cash-basis income, expenses, outstanding money, Excel export
- **Voice Entry**: say or type "paanch hazar rupay Ahmed se mile" and confirm before saving
- **Documents**: CNIC, NTN and trade licence, with verified government links
- **Tax Readiness**: an evidence-weighted record score
- **Tax Estimate**: rough income tax estimate, filing reminders and a filing guide
- **Trust Passport**: a printable income summary for banks, landlords and shops

Karigar is a record-keeping aid. It does not give tax or legal advice. Every tax rule shows its source,
the date it was checked, and whether it is official, cross-checked or not verified.

## Stack

FastAPI, SQLAlchemy and SQLite (Python 3.10+) for the backend. React 19, Vite and Tailwind 4 for the frontend.

## Run it on your computer

Backend (PowerShell):

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Frontend (a second PowerShell window):

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

Optional demo data (with the backend running): `python seed_demo.py` in `backend`, then log in with
03001112233 and Demo@12345.

## Tests

```
cd backend
python -m pytest
```

## Settings

| Name | Where | What it does |
|---|---|---|
| `VITE_API_URL` | frontend | Address of the backend (default `http://localhost:8000`) |
| `TAXREADY_ADMIN_KEY` | backend | Switches on editing of tax rules and government links. Editing is off if it is not set. |
