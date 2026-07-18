from fastapi import FastAPI,HTTPException
from pathlib import Path
from routes.auth import controller as auth_routes
from routes.video_fld import controller as video_routes
from routes.user import controller as user_routes
from routes.task_generation import controller as task_gen_routes
from schemas.users import ApiResponse
from fastapi.middleware.cors import CORSMiddleware
from config.sqlAchemy_db_connection import engine,Base
from config.cloudinary_config import load_cloudinary_config
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os
load_dotenv(dotenv_path=Path(__file__).resolve().parents[2] / ".env")
asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origins=["http://localhost:5173"]
)
load_cloudinary_config()

app.include_router(auth_routes.router)
app.include_router(user_routes.router)
app.include_router(video_routes.router)
app.include_router(task_gen_routes.router)

task_status={}
@app.get('/health',response_model=ApiResponse)
def check_health():
    try:
        return {
            "message":"This is health Check",
            "data":"This is the data",
            "err":"This is error",
            "password":"This is password"
        }
    except Exception as e:
        raise HTTPException(status_code=400,details=str(e))
