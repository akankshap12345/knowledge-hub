from sqlalchemy import Column, Integer, Text, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


class MeetingMinutes(Base):
    __tablename__ = "meeting_minutes"

    id = Column(Integer, primary_key=True, index=True)
    upload_id = Column(Integer, ForeignKey("uploads.id", ondelete="CASCADE"), unique=True, nullable=False)
    meeting_summary = Column(Text, nullable=True)
    formal_minutes = Column(Text(length=16777215), nullable=True)
    key_decisions = Column(JSON, nullable=True)     # List of strings
    action_items = Column(JSON, nullable=True)       # List of {task, assignee, deadline}
    follow_up_tasks = Column(JSON, nullable=True)    # List of {task, owner}
    discussion_topics = Column(JSON, nullable=True)  # List of {topic, summary}
    deadlines_detected = Column(JSON, nullable=True) # List of {item, deadline}
    attendees_mentioned = Column(JSON, nullable=True) # List of strings
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    upload = relationship("Upload", back_populates="meeting_minutes")
