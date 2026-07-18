from pydantic import BaseModel,AnyHttpUrl
from fastapi import UploadFile
import uuid
from datetime import datetime
from typing import Optional
class Video(BaseModel):
    video_file:UploadFile

class Video_url(BaseModel):
    video_title:str
    video_url : str
    durationStart:int
    durationEnd:int
    frameSize:str
class Video_response(BaseModel):
    message:str
    task_id:str
    video_id:str
    user_id:str
class All_videos(BaseModel):
    video_id:str
    video_title:str
    video_thumbnail:str
    status:str
    task_id:str
    created_at:str
class video_clip(BaseModel):
    clips_id:str
    video_id:str
    clip_title:str
    clip_duration:float
    clip_url:Optional[str] = None
    clip_status:str
class download_clip (BaseModel):
    filename:str
    video_url:str


class GetRecentVideo(BaseModel):
    task_id: str
    title: str
    status: str
    thumbnail:str
    progress: float
    current_stage: str | None = None
    created_at: datetime