import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.database import Base, get_db
from app.api.dependencies import get_current_user
from app.main import app
from app.models.user import User


@pytest.fixture()
def env():
    """A fresh in-memory database for every test (your real taxready.db is never touched)."""
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine, autocommit=False, autoflush=False)

    db = Session()
    alice = User(full_name="Alice", phone="0300-1", password_hash="x", consent_given=True)
    bob = User(full_name="Bob", phone="0300-2", password_hash="x", consent_given=True)
    db.add_all([alice, bob])
    db.commit()
    db.refresh(alice)
    db.refresh(bob)

    current = {"user": alice}

    def override_db():
        s = Session()
        try:
            yield s
        finally:
            s.close()

    def override_user():
        # re-load so the object belongs to the request session
        return current["user"]

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = override_user

    client = TestClient(app)

    class Env:
        pass

    e = Env()
    e.client = client
    e.db = db
    e.alice = alice
    e.bob = bob
    e.login_as = lambda u: current.__setitem__("user", u)
    yield e

    app.dependency_overrides.clear()
    db.close()
