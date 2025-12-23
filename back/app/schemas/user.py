from pydantic import BaseModel
from typing import Optional, List

class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None
    role: str = "student"
    learning_style: str = "Visual"
    education_level: str = "Beginner"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserUpdate(BaseModel):
    learning_style: Optional[str] = None
    education_level: Optional[str] = None
    current_mood: Optional[str] = None

class User(UserBase):
    id: int
    current_mood: str
    engagement_score: float
    risk_score: float
    bio: Optional[str] = None
    is_approved: bool = False

    # Do not include hashed_password in response
    class Config:
        from_attributes = True
