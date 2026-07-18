from sqlalchemy import select
from celery.result import AsyncResult
from models.users import User
from models.videos import Video
from models.task_generation import ClipGeneration
from ..video_fld.service import get_all_generated_video_details_service
import json
from config.redis_config import redis_client
async def get_all_task_service(user,db,ClipGeneration):
     query =  select(ClipGeneration).where(ClipGeneration.user_id==user['id'])
     result  = await db.execute(query)
     tasks  =  result.scalars().all()
     return tasks

async def get_all_task_status_service(user,db):
     key = f'user_id:{user["id"]}'
     data = redis_client.get(key)
     if data:
        print("Resposne is going from redis")
        print(json.loads(data))
        return json.loads(data)
     else:
       print("Response is going from Db")
       result =  await get_all_generated_video_details_service(db,user,User,Video,ClipGeneration)
       if result: 
           return result
     return []






















# # async def get_task_status_service(task_id,db,ClipGeneration,celery_app):     
#      query = select(ClipGeneration).where(ClipGeneration.id==task_id)
#      result  =  await db.execute(query)
#      task = result.scalar_one_or_none()
#      result  = AsyncResult(task_id,app=celery_app)
#      if result.state == "PENDING":
#             return {"status":    "pending", "task_id": task_id}
#      elif result.state == "SUCCESS":
#             return {
#                 "status": task.status if task else "success",
#                 "result": result.get(),
#             }
#      elif result.state == "FAILURE":
#             task.status=GenerationStatus.failed
#             raise HTTPException(status_code=500, detail=str(result.info))
#      await db.commit()
     