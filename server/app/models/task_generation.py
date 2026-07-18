from config.sqlAchemy_db_connection import Base
from datetime import datetime
from sqlalchemy import String, ForeignKey, Enum, Integer, Numeric,Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from models.users import gen_uuid
from typing import TYPE_CHECKING, List, Optional
import enum

if TYPE_CHECKING:
    from .users import User
    from .videos import Video, VideoClip

class GenerationStatus(str, enum.Enum):
    pending = "pending"
    downloading_video = "Downloading video"
    video_downloaded = "Downloaded"
    transcribing = "Transcribing"
    transcribed = "Transcribed"
    ai_processing = "AI Processing"
    ai_processed = "AI Processed"
    generating_clips = "Generating Clips"
    processing = "processing"
    partially_completed = "Partially Completed"
    completed = "completed"
    failed = "failed"



class CurrentStages(str, enum.Enum):
    """Current stage messages shown to the user"""
    
    PENDING = "Preparing your request..."
    
    DOWNLOADING_VIDEO = "Downloading video from URL..."
    VIDEO_DOWNLOADED = "Video downloaded successfully"
    
    TRANSCRIBING = "Transcribing audio (speech to text)..."
    TRANSCRIBED = "Transcription completed"
    
    AI_PROCESSING = "AI analyzing content for viral clips..."
    AI_PROCESSED = "AI finished generating clip ideas"
    
    GENERATING_CLIPS = "Generating {} short clips..."           # Will be updated dynamically with count
    PROCESSING_CLIP = "Processing clip {current}/{total}..." # Dynamic example
    
    PARTIALLY_COMPLETED = "Some clips generated successfully"
    COMPLETED = "All clips generated successfully ✓"
    FAILED = "Processing failed. Please try again."

class ClipGeneration(Base):
    __tablename__ = "clip_generation"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=gen_uuid)
    status: Mapped[GenerationStatus] = mapped_column(
        Enum(GenerationStatus), default=GenerationStatus.pending, nullable=False
    )
    progress: Mapped[float] = mapped_column(Float, default=0.0)    
    current_stage:Mapped[Optional[str]] =  mapped_column(String(200),nullable=True)
    created_at: Mapped[datetime] = mapped_column(default=datetime.utcnow)
    video_path: Mapped[Optional[str]] = mapped_column(String(1000), nullable=True)

    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    video_id: Mapped[str] = mapped_column(ForeignKey("video.id"), nullable=False)

    # relationships
    user: Mapped["User"] = relationship(back_populates="clip_generations")
    video: Mapped["Video"] = relationship(back_populates="clip_generations")

    # one generation job -> many output clips
    video_clips: Mapped[List["VideoClip"]] = relationship(
        back_populates="generation", cascade="all, delete-orphan"
    )


