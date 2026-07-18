from fastapi import Depends, HTTPException, APIRouter, Response
from sqlalchemy.ext.asyncio import AsyncSession
from ..user.controller import get_current_user as get_user
from config.sqlAchemy_db_connection import get_db
from schemas.users import UserRegister, UserLogin
from .service import register_user as register_user_service, login_user as login_user_service, logout_user as logout_user_service

router  =  APIRouter(
    prefix = '/auth'
)
@router.post('/register')
async def register_user(body:UserRegister,db:AsyncSession =  Depends(get_db)):
    try:
      newuser  =  await register_user_service(body,db)
      return {
          "message":"User is registered"
      }
       
    except Exception as e:
        raise HTTPException(status_code=400,detail=str(e))

@router.post('/login')
async def login_user(response:Response,body:UserLogin,db=Depends(get_db)):
    try:
       token = await login_user_service(response,body,db)
       return {
        "access_token": token, "token_type": "cookie"
        # "UserId":find_user.id,
        # "email":find_user.email
        }
        
    except Exception as e:
        print("Logging Error",e)
        raise HTTPException(status_code=500,detail=str(e))

@router.post('/logout')
async def logout_user(response:Response, user = Depends(get_user)):
    try:
        logout  = await logout_user_service(response)
        return{
            "message":"Logout successfuly"
        }
    except:
        raise


