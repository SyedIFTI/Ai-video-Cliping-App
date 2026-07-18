import uuid
from sqlalchemy import select
from core.celery_task import split_video
import redis,json
from config.redis_config import update_task_status_in_redis
redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)

async def video_to_clip_service(body,db,user,Video,ClipGeneration):
      print(user)
      video_id  = str(uuid.uuid4())
      task_id  = str(uuid.uuid4())

      new_video = Video(
        id  = video_id,
        video_title=body.video_title,
        thumbnail=body.video_url,
        duration_start= body.durationStart,
            duration_end=body.durationEnd,
            framesize=body.frameSize,
            user_id =user["id"]
            )  
      print(new_video)
        
      if new_video:
            db.add(new_video)
            task_generation = ClipGeneration(
            id = task_id,
            current_stage="Generation statring",
            user_id=user['id'],
            video_id = video_id
            )
            db.add(task_generation)
            
            # Enqueue task first, before commit—if this fails, rollback catches it
            split_video.apply_async(
                args=[body.video_url,body.durationStart,body.durationEnd,body.frameSize,video_id,user["id"]],
                task_id = task_id
                )
            # Only commit if task enqueue succeeds
            await db.commit()
            await db.refresh(task_generation)
            update_task_status_in_redis(user["id"],task_data={
                "task_id" :task_id,
                "title": new_video.video_title,
                "status":task_generation.status,
                "thumbnail":new_video.thumbnail,
                "progress":task_generation.progress,
                "current_stage":task_generation.current_stage,
                "created_at":task_generation.created_at.isoformat()
            })
            return task_generation


async def get_all_video_service(db,user,Video):
      stmt  = select(Video).where(Video.user_id==user['id'])
      result = await db.execute(stmt)
      print(result)
      return result.scalars().all()
      


async def get_all_generated_video_details_service(
        db,
        user,
        User,
        Video,
        ClipGeneration):
      
      query = (
          
          select(
        ClipGeneration.id.label("task_id"),
        Video.video_title.label("title"),
        ClipGeneration.status,
        ClipGeneration.progress,
        Video.thumbnail,
        ClipGeneration.current_stage,
        ClipGeneration.created_at,
    ).join(ClipGeneration, ClipGeneration.video_id == Video.id).where(ClipGeneration.user_id == user["id"])
       )
      result  = await db.execute(query)
      video   = result.mappings().all()
      return video
async def get_all_video_clips_service(video_id,db,user,VideoClip):
      
      query = select(VideoClip).where(VideoClip.video_id==video_id)
      print("before scalar")
      result  =  await db.scalars(query)
      print("after scalar")
      video_clips = result.all()
      print (video_clips)
      return video_clips
def download_clip_service(body):
      
      from .controller import slugify_filename
      filename = slugify_filename(body.filename)
     # Case 1: public asset — just rewrite the existing URL
      download_url = body.video_url.replace(
        "/upload/", f"/upload/fl_attachment:{filename}/"
    )
      return download_url
