from sqlalchemy import select
from fastapi import HTTPException
from ..auth.service import decode_token
async def get_current_user_service(db,token,User):

    payload =  decode_token(token)
    if not payload:
            raise HTTPException(status_code=400,detail="Payload Error,Token Invalid")
    user_id = payload.get("sub")
        # print("UserId",user_id)
    query = select(User).where(User.id==user_id)
    result =  await db.execute(query)
    get_user  =  result.scalar_one_or_none()
        # query = "SELECT * FROM users WHERE id = %s"
        # db.execute(query,[user_id])
        # user  =  db.fetchone()
    return get_user