from config.sqlAchemy_db_connection import Base
from datetime import datetime
from sqlalchemy import String, ForeignKey, Enum, Integer, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .users import gen_uuid
from typing import TYPE_CHECKING, List, Optional
import enum

if TYPE_CHECKING:
    from .users import User
    from .task_generation import ClipGeneration
class ClipStatus(str, enum.Enum):
    pending = "pending"
    completed = "completed" or"success"
    failed = "failed" or "error"
class Video(Base):
    __tablename__ = "video"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=gen_uuid)
    video_title: Mapped[str] = mapped_column(String(255), nullable=False)
    thumbnail: Mapped[Optional[str]] = mapped_column(String(500))  # store URL/path
    duration_start: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_end: Mapped[int] = mapped_column(Integer, nullable=False)
    framesize:Mapped[str] = mapped_column(String(255), nullable=False,default='19:6')
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    video_status: Mapped[ClipStatus] = mapped_column(
        Enum(ClipStatus), default=ClipStatus.pending, nullable=False
    )
    # relationships
    user: Mapped["User"] = relationship(back_populates="videos")

    # one video -> many generation jobs
    clip_generations: Mapped[List["ClipGeneration"]] = relationship(
        back_populates="video", cascade="all, delete-orphan"
    )

    # one video -> many clips (across all generations)
    video_clips: Mapped[List["VideoClip"]] = relationship(
        back_populates="video", cascade="all, delete-orphan"
    )
class VideoClip(Base):
    __tablename__ = "video_clips"

    clips_id: Mapped[str] = mapped_column(String(36), primary_key=True, default=gen_uuid)
    clip_title: Mapped[str] = mapped_column(String(500), nullable=False)
    clip_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    clip_duration: Mapped[float] = mapped_column(Numeric(10, 6), nullable=False)
    clip_status: Mapped[ClipStatus] = mapped_column(
        Enum(ClipStatus), default=ClipStatus.pending, nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    video_id: Mapped[str] = mapped_column(ForeignKey("video.id"), nullable=False)
    generation_id: Mapped[str] = mapped_column(ForeignKey("clip_generation.id"), nullable=False)

    # relationships
    video: Mapped["Video"] = relationship(back_populates="video_clips")
    generation: Mapped["ClipGeneration"] = relationship(back_populates="video_clips")
