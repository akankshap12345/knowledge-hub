from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class LectureNotes(Base):
    __tablename__ = "lecture_notes"

    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id", ondelete="CASCADE"), unique=True, nullable=False)
    short_summary = Column(Text, nullable=True)
    detailed_summary = Column(Text(length=16777215), nullable=True)
    topic_wise_notes = Column(JSON, nullable=True)        # List of {topic, notes}
    key_topics = Column(JSON, nullable=True)               # List of strings
    important_concepts = Column(JSON, nullable=True)       # List of {concept, explanation}
    important_definitions = Column(JSON, nullable=True)    # List of {term, definition}
    important_points = Column(JSON, nullable=True)         # List of strings
    study_notes = Column(Text(length=16777215), nullable=True)
    revision_notes = Column(Text(length=16777215), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    upload = relationship("Upload", back_populates="lecture_notes")
