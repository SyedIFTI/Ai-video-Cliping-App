from fastapi import Depends, HTTPException, APIRouter
from models.users import User
from config.sqlAchemy_db_connection import get_db
from schemas import users
from ..auth.service import auth2_scheme
from .service import get_current_user_service

router  =  APIRouter(
    prefix='/users'
)
@router.get('/get_current_user',response_model=users.GetUser)
async def get_current_user(token:str=Depends(auth2_scheme),db=Depends(get_db)):
    try:
        get_user  =  await get_current_user_service(db,token,User)
        
        if not get_user :
            raise HTTPException(status_code=404,detail='Unauthorized, User is not found')
        return {
            "id":get_user.id,
            "email":get_user.email
        }
    except Exception as e:
        print("User Middleware Error",e)
        raise HTTPException(status_code=500,detail=str(e))









#    try:
#         query= 'SELECT * from users WHERE email=%s'
#         db.execute(query,[body.email])
#         existing  =  db.fetchone()
#         print(existing)
#         if existing : 
#             raise HTTPException(status_code=409,detail="User is already registered")
#         password  = security.hash_password(body.password)
#         print("Hashed Password",password)
#         query = 'INSERT INTO users(email,password) VALUES(%s,%s) RETURNING *'
#         db.execute(query,[body.email,password])
#         new_user  = db.fetchone()
#         db.connection.commit()
#         return {"message": "registered", "id": new_user["id"]}
#    except HTTPException:
#         db.connection.rollback()
#         raise
#    except Exception as e:

