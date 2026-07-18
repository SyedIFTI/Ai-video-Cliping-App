import os
from pydantic_settings import BaseSettings

class Setting(BaseSettings):
    token_secret: str = os.getenv("JWT_SECRET_KEY", "change-me")
    token_expiry: int = int(os.getenv("JWT_TOKEN_EXPIRY", "60"))
    algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")

setting = Setting()