from fastapi import APIRouter,HTTPException,Depends
from ..user.controller import get_current_user
from config.sqlAchemy_db_connection import get_db
from schemas.videos import Video_response,Video_url,video_clip,download_clip,GetRecentVideo
from models.users import User
from models.task_generation import ClipGeneration
from models.videos import Video, VideoClip
from sqlalchemy.ext.asyncio import AsyncSession

from .service import get_all_generated_video_details_service,get_all_video_service, video_to_clip_service,get_all_video_clips_service,download_clip_service
import re
router  = APIRouter(
    prefix='/videos'
)

def slugify_filename(name: str) -> str:
    # keep it URL-safe; cloudinary fl_attachment:<name> goes in the URL path
    name = re.sub(r"[^a-zA-Z0-9-_]+", "-", name).strip("-")
    return name or "video"

@router.post("/spilit-video",response_model=Video_response)
async def spilit_video(body:Video_url,db:AsyncSession=Depends(get_db),user = Depends(get_current_user)):
    try:
            task_generation =   await video_to_clip_service(
                body,db,user,Video,ClipGeneration
                )
            # print(task_generation)
            return {
            "message":"Video Cliping registered",
            "task_id":task_generation.id,
            "video_id":task_generation.video_id,
            "user_id":task_generation.user_id
            }
    except Exception as e:
        await db.rollback()
        print(f"Error in spiliting video",e)
        raise HTTPException(status_code=400,detail=str(e))

@router.get('/')
async def all_video_details(db:AsyncSession = Depends(get_db),user = Depends(get_current_user)):
    video  = await get_all_video_service(
        db,
        user,
        Video
            )
    return video
    # return {
    #      "task_id" :video.id,
    #             "title": video.video_title,
    #             "status":video.status,
    #             "progress":video.progress,
    #             "current_stage":video.current_stage,
    #             "created_at":video.created_at.isoformat()
    #     }

@router.get('/clips/{video_id}',response_model=list[video_clip])
async def all_clips(video_id:str,db:AsyncSession = Depends(get_db),user =  Depends(get_current_user)):
    try:
        video_clip = await get_all_video_clips_service(video_id,db,user,VideoClip)
        
            # "status":200,
            # "message":"All clips fetched",
            # "clip_id":video_clips['id'],
            # "clip_title":video_clips['clip_title'],
            # "clip_duration":video_clips['clip_duration'],
            # "clip_url":video_clips['clip_url']
        return video_clip
    except Exception as e:
        raise HTTPException(status_code=500,detail=str({e}))

@router.post('/clips/downltoad')
def dowbload_clip(body:download_clip):
    download_url  =  download_clip_service(body)
    return {"url":download_url}


