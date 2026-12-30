
from database import engine, Base
from database import engine, Base
from models import User, Application, JobListing, SavedJob, JobMatch


Base.metadata.create_all(bind=engine)

print("SUCCESS! Careerly database tables are ready.")
# Create all tables defined in models.py
Base.metadata.create_all(bind=engine)

print("SUCCESS! Careerly database tables created.")
print("Users table is ready!")
