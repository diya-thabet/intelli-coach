from sqlalchemy import Column, Integer, String, Text, ForeignKey, Float, JSON, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Homework(Base):
    __tablename__ = "homeworks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text)
    subject = Column(String) # e.g. "Math", "Physics"
    target_class = Column(String, default="Math 101")
    
    # QCM Content: [{"question": "...", "options": ["a", "b"], "correct": "a"}]
    content = Column(JSON) 
    created_at = Column(DateTime, default=datetime.utcnow)
    
    submissions = relationship("Submission", back_populates="homework")

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(Integer, primary_key=True, index=True)
    homework_id = Column(Integer, ForeignKey("homeworks.id"))
    student_id = Column(Integer, ForeignKey("users.id"))
    
    # Student Answers: {"q1": "a", "q2": "b"}
    answers = Column(JSON)
    score = Column(Float, default=0.0)
    feedback = Column(Text)
    
    homework = relationship("Homework", back_populates="submissions")
    student = relationship("User", back_populates="submissions") # Need to update User model
