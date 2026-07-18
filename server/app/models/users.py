import uuid
from datetime import datetime
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import String, ForeignKey, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from config.sqlAchemy_db_connection import Base
import enum

if TYPE_CHECKING:
    from .task_generation import ClipGeneration
    from .videos import Video


def gen_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=gen_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)

    # one user -> many videos
    videos: Mapped[List["Video"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )

    # one user -> many generation jobs
    clip_generations: Mapped[List["ClipGeneration"]] = relationship(
        back_populates="user", cascade="all, delete-orphan"
    )



