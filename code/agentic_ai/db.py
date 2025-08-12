import os
import redis
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base


# Prefer PostgreSQL in production. Fall back to SQLite for local/dev.
# Example PostgreSQL URL: postgresql+psycopg://user:password@localhost:5432/eag_ecommerce
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{os.path.abspath(os.path.join(os.path.dirname(__file__), 'ecommerce_dev.sqlite'))}"
)
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
S3_BUCKET = os.getenv("S3_BUCKET", "")
S3_REGION = os.getenv("S3_REGION", "us-east-1")

# Engine & session factory
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    future=True,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)

# Declarative base for ORM models
Base = declarative_base()


def get_db_session():
    """Context manager-like helper for sessions.
    Usage:
        with get_db_session() as db:
            db.add(obj)
            db.commit()
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Redis client (lazy connect)
redis_client = redis.Redis.from_url(REDIS_URL, decode_responses=True)



