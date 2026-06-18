from sqlalchemy import Column, Integer, String, Enum, ForeignKey, DateTime, BigInteger, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.session import Base


class UploadType(str, enum.Enum):
    LECTURE = "lecture"
    MEETING = "meeting"


class UploadStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class LanguageChoice(str, enum.Enum):
    AUTO = "auto"
    ENGLISH = "en"
    HINDI = "hi"


class Upload(Base):
    __tablename__ = "uploads"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(500), nullable=False)
    original_filename = Column(String(500), nullable=False)
    stored_filename = Column(String(500), nullable=False)
    file_path = Column(String(1000), nullable=False)
    file_size = Column(BigInteger, nullable=False)
    file_extension = Column(String(20), nullable=False)
    upload_type = Column(Enum(UploadType), nullable=False)
    language_choice = Column(Enum(LanguageChoice), default=LanguageChoice.AUTO)
    detected_language = Column(String(50), nullable=True)
    status = Column(Enum(UploadStatus), default=UploadStatus.PENDING)
    error_message = Column(Text, nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="uploads")
    transcript = relationship("Transcript", back_populates="upload", uselist=False, cascade="all, delete-orphan")
    lecture_notes = relationship("LectureNotes", back_populates="upload", uselist=False, cascade="all, delete-orphan")
    meeting_minutes = relationship("MeetingMinutes", back_populates="upload", uselist=False, cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="upload", cascade="all, delete-orphan")
