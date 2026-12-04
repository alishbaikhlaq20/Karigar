
from app.core.database import Base, engine

# Import all models so SQLAlchemy registers their tables
from app.models.user import User
from app.models.profile import WorkerProfile

Base.metadata.create_all(bind=engine)

print("Database initialized successfully!")
print("Users table is ready!")
print("Worker profiles table is ready!")
