import os
import uuid
import aiofiles
from fastapi import UploadFile, HTTPException, status
from typing import Tuple
from loguru import logger
from app.core.config import settings


AUDIO_MIME_TYPES = {
    "mp3": "audio/mpeg",
    "wav": "audio/wav",
    "m4a": "audio/mp4",
}

VIDEO_MIME_TYPES = {
    "mp4": "video/mp4",
    "avi": "video/x-msvideo",
    "mov": "video/quicktime",
}

ALL_ALLOWED = {**AUDIO_MIME_TYPES, **VIDEO_MIME_TYPES}


def get_extension(filename: str) -> str:
    return filename.rsplit(".", 1)[-1].lower() if "." in filename else ""


def validate_upload_file(file: UploadFile) -> str:
    """Validate file type and return extension. Raises HTTPException on failure."""
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No filename provided",
        )

    ext = get_extension(file.filename)
    if ext not in ALL_ALLOWED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format: .{ext}. Supported: {', '.join(ALL_ALLOWED.keys())}",
        )

    return ext


async def save_upload_file(file: UploadFile, user_id: int) -> Tuple[str, str, int]:
    """
    Save uploaded file to disk.
    Returns (stored_filename, file_path, file_size)
    """
    ext = get_extension(file.filename)
    stored_filename = f"{user_id}_{uuid.uuid4().hex}.{ext}"
    user_dir = os.path.join(settings.UPLOAD_DIR, str(user_id))
    os.makedirs(user_dir, exist_ok=True)
    file_path = os.path.join(user_dir, stored_filename)

    file_size = 0
    async with aiofiles.open(file_path, "wb") as f:
        while chunk := await file.read(1024 * 1024):  # 1MB chunks
            file_size += len(chunk)
            if file_size > settings.max_file_size_bytes:
                await f.close()
                os.remove(file_path)
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB",
                )
            await f.write(chunk)

    if file_size == 0:
        os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )

    logger.info(f"Saved upload: {file_path} ({file_size} bytes)")
    return stored_filename, file_path, file_size


def delete_upload_file(file_path: str) -> None:
    """Delete file from disk if it exists."""
    if os.path.exists(file_path):
        os.remove(file_path)
        logger.info(f"Deleted file: {file_path}")
    # Also remove extracted audio if present
    audio_path = file_path.rsplit(".", 1)[0] + "_audio.wav"
    if os.path.exists(audio_path):
        os.remove(audio_path)
        logger.info(f"Deleted extracted audio: {audio_path}")


def is_video_file(extension: str) -> bool:
    return extension in VIDEO_MIME_TYPES
