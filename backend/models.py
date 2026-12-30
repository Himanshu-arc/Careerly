
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from database import Base
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    ForeignKey,
    Float,
    Text,
    JSON,
    UniqueConstraint
)
from sqlalchemy.sql import func

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    company = Column(String(150), nullable=False)
    role = Column(String(150), nullable=False)
    date = Column(Date, nullable=False)
    status = Column(String(30), nullable=False, default="Applied")

    created_at = Column(DateTime(timezone=True), server_default=func.now())

class JobListing(Base):
    __tablename__ = "job_listings"

    id = Column(Integer, primary_key=True, index=True)

    source = Column(String(100), nullable=False)
    source_job_id = Column(String(255), nullable=False)

    company = Column(String(200), nullable=False)
    title = Column(String(200), nullable=False)
    location = Column(String(255))

    description = Column(Text)
    job_url = Column(Text, nullable=False)

    workplace_type = Column(String(50))
    employment_type = Column(String(50))
    country = Column(String(100))

    posted_at = Column(DateTime(timezone=True))
    last_seen_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    is_active = Column(Integer, default=1)

    __table_args__ = (
        UniqueConstraint(
            "source",
            "source_job_id",
            name="unique_source_job"
        ),
    )


class SavedJob(Base):
    __tablename__ = "saved_jobs"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    job_listing_id = Column(
        Integer,
        ForeignKey("job_listings.id"),
        nullable=False
    )

    saved_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "job_listing_id",
            name="unique_saved_job"
        ),
    )


class JobMatch(Base):
    __tablename__ = "job_matches"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    job_listing_id = Column(
        Integer,
        ForeignKey("job_listings.id"),
        nullable=False
    )

    match_score = Column(Float, nullable=False)

    matched_skills = Column(JSON)
    missing_skills = Column(JSON)

    explanation = Column(Text)

    analyzed_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "job_listing_id",
            name="unique_user_job_match"
        ),
    )