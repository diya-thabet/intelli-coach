from sqlalchemy import Column, Integer, String, Text, DateTime
from datetime import datetime
from app.core.database import Base

class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    content = Column(Text)
    author_name = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    target_class = Column(String, default="Math 1")

class Resource(Base):
    __tablename__ = "resources"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String)
    url = Column(String) # Link to PDF or valid URL
    type = Column(String) # "PDF", "Video", "Link"
    uploaded_by = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    target_class = Column(String, default="Math 1")
