from pathlib import Path
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
from typing import AsyncGenerator
from sqlalchemy.orm import DeclarativeBase
from dotenv import load_dotenv
import os

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=ENV_FILE, override=False)

db_connection_string = os.getenv("DB_URL")
if not db_connection_string:
    raise RuntimeError(f"DB_URL is not set. Checked: {ENV_FILE}")

engine = create_async_engine(db_connection_string)
AsyncSessionLocal = sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

# Sync engine for Celery
SYNC_DATABASE_URL = os.getenv("SYNC_DB_URL") or os.getenv("DB_URL")
sync_engine = create_engine(SYNC_DATABASE_URL, echo=True)
SyncSessionLocal = sessionmaker(sync_engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

# Correct async dependency for FastAPI
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:  # Create NEW session each time
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        # Session auto-closes when exiting the context manager