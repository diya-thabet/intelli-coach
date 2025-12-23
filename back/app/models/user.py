from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    full_name = Column(String)
    hashed_password = Column(String)
    role = Column(String, default="student") # student, teacher
    bio = Column(String, nullable=True) # User biography
    is_approved = Column(Boolean, default=False) # Access control for new students

    # Student Profile fields
    learning_style = Column(String, default="Visual") # Visual, Auditory, Kinesthetic
    education_level = Column(String, default="Beginner")
    current_mood = Column(String, default="Neutral")
    
    # Analytics
    engagement_score = Column(Float, default=0.0) # Mock score 0-1
    risk_score = Column(Float, default=0.0) # Likelihood of dropout 0-1
    
    chat_sessions = relationship("ChatSession", back_populates="user")
    submissions = relationship("Submission", back_populates="student")
    decks = relationship("FlashcardDeck", back_populates="owner", cascade="all, delete-orphan")
