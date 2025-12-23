from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class ClassMessage(Base):
    __tablename__ = "class_messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"))
    sender_name = Column(String) # Cache name for speed
    content = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    class_name = Column(String, default="Math 101")
