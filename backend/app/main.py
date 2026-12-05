
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine

# Import all database models before creating tables
from app.models.user import User
from app.models.profile import WorkerProfile
from app.models.transaction import FinancialTransaction
from app.models.udhaar import UdhaarRecord, UdhaarPayment
from app.models.document import WorkerDocument
from app.models.job import Job, JobExpense, JobPayment

# Import existing API routers
from app.api.auth import router as auth_router
from app.api.profile import router as profile_router
from app.api.transactions import router as transactions_router
from app.api.udhaar import router as udhaar_router
from app.api.tax_readiness import router as tax_readiness_router
from app.api.documents import router as documents_router

# Import new Job Ledger router
from app.api.jobs import router as jobs_router
from app.api.job_corrections import router as job_corrections_router
from app.api.reports import router as reports_router


# Create missing database tables.
# Existing tables and their records are preserved.
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="TaxReady AI",
    description=(
        "Financial Record Management and Tax Readiness "
        "Platform for Independent Workers in Pakistan."
    ),
    version="1.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register existing routers
app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(transactions_router)
app.include_router(udhaar_router)
app.include_router(tax_readiness_router)
app.include_router(documents_router)

# Register Job Ledger
app.include_router(jobs_router)
app.include_router(job_corrections_router)

# Register Reports
app.include_router(reports_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to TaxReady AI!",
        "status": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "TaxReady AI"
    }
