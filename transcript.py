from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class Transcript(Base):
    __tablename__ = "transcripts"

    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id", ondelete="CASCADE"), unique=True, nullable=False)
    content = Column(Text(length=16777215), nullable=False)  # MEDIUMTEXT
    detected_language = Column(String(50), nullable=True)
    word_count = Column(Integer, nullable=True)
    processing_time_seconds = Column(Float, nullable=True)
    whisper_model_used = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    upload = relationship("Upload", back_populates="transcript")
