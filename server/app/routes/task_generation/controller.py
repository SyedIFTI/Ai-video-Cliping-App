from fastapi import APIRouter,HTTPException,Depends
from ..user.controller import get_current_user as get_user
from config.sqlAchemy_db_connection import get_db
from models.task_generation import ClipGeneration, GenerationStatus
from schemas.videos import GetRecentVideo
from core.celery_task import app as celery_app
from .service import get_all_task_service,get_all_task_status_service

router  = APIRouter(
    prefix='/tasks'
)
@router.get('/')
async def get_all_task(user = Depends(get_user),db =  Depends(get_db)):
    tasks   =  await get_all_task_service(user,db,ClipGeneration)
    return tasks
@router.get('/status',response_model=list[GetRecentVideo]) 
async def get_task_status(user=Depends(get_user), db=Depends(get_db)):
    try:
        data  = await get_all_task_status_service(user,db)
        # state  =  await get_task_status_service(task_id,db,ClipGeneration,celery_app)
        return data
    except Exception as e:
        print(f"Task Status error",e)
        raise HTTPException(status_code=400,detail=str(e))
