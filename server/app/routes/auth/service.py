from fastapi import HTTPException
from models.users import User
from starlette.responses import Response
from sqlalchemy import select
from datetime import datetime, timedelta
from schemas.auth import setting
from jose import jwt, JWTError
from fastapi.security import OAuth2
from typing import Optional
from fastapi.openapi.models import OAuthFlows as OAuthFlowModel
from starlette.requests import Request
import bcrypt
def hash_password(plain_text:str):
    pwd_bytes  =  plain_text.encode('utf-8')
    salt  =  bcrypt.gensalt(
        rounds=12
    )
    hash = bcrypt.hashpw(pwd_bytes,salt)
    return hash.decode('utf-8')

def verify_password(plain_text:str,hash:str)->str:
    plain_text_bytes  = plain_text.encode('utf-8')
    hash_password_bytes  = hash.encode('utf-8')
    return bcrypt.checkpw(plain_text_bytes,hash_password_bytes)

def create_token(user_id:int)->str:
     payload = {
        "sub": str(user_id),          # "sub" = subject (standard JWT)
        "exp": datetime.utcnow() + timedelta(
                   minutes=setting.token_expiry
               )
    }
     return jwt.encode(payload,setting.token_secret,algorithm = setting.algorithm)
def decode_token(token:str)->dict:
    try:
        payload = jwt.decode(
        token,
        setting.token_secret,
        algorithms = [setting.algorithm]
        )
        return payload
    except JWTError:
        print("Error in decoded Token",JWTError)
        return None 
  
class OAuth2PasswordBarerWithCookies(OAuth2):
    def __init__(self,tokenUrl:str):
        flows = OAuthFlowModel(password={"tokenUrl":tokenUrl})
        super().__init__(flows=flows)
    async def __call__(self,request:Request)->Optional[str]:
        token = request.cookies.get("access_token")
        if not token:
            raise HTTPException(status_code=400,detail="User is not authenticated")
        return token
    
auth2_scheme=OAuth2PasswordBarerWithCookies(tokenUrl="login")

async def register_user (body,db):
     if not body.email or not body.password:
            raise HTTPException(status_code=500,detail='All fields are required!')
     query =  select(User).where(User.email==body.email)
     result  = await db.execute(query)
     existing_user = result.scalar_one_or_none()
     if existing_user:
        raise HTTPException(
                status_code=400,
                detail="Email is already registered."
        )
     hashed_password = hash_password(body.password)
     user  = User(email=body.email,password_hash=hashed_password)
     db.add(user)
     await db.commit()
     await db.refresh(user)
     return user

async def login_user(response,body,db):
     query = select(User).where(User.email==body.email)
     result = await db.execute(query)
     find_user  =  result.scalar_one_or_none()
     print(find_user)
     if  find_user is None:
         raise HTTPException(status_code=401,detail='Invalid Creditentials')
     check_pwd = verify_password(body.password,find_user.password_hash)
     if not check_pwd:
         raise HTTPException(status_code=401,detail='Invalid Creditentials')
     access_token = create_token(find_user.id)
     response.set_cookie(
         key='access_token',
         value=access_token,
         max_age= 1800,
         secure=False,        # Allow HTTP in dev
         httponly=True,
         samesite='lax',
         domain='localhost'
     )
     return access_token
async def logout_user (response):
    response.delete_cookie(
        key='access_token'
    )