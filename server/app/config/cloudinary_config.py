import os
import cloudinary


def load_cloudinary_config() -> None:
    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME") or ""
    api_key = os.getenv("CLOUDINARY_API_KEY") or ""
    api_secret = os.getenv("CLOUDINARY_API_SECRET") or ""

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )
