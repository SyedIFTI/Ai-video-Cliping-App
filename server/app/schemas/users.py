from pydantic import BaseModel
class UserRegister(BaseModel):
    email:str
    password:str
class UserLogin(BaseModel):
    email:str
    password:str
class Token(BaseModel):
    access_token:str
    token_type:str
class ApiResponse(BaseModel):
    message:str
    data:str
    err:str
class Config:
    from_attributes = True
class GetUser(BaseModel):
    id:str
    email:str


