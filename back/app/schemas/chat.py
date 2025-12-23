from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class MessageBase(BaseModel):
    content: str

class MessageCreate(MessageBase):
    student_id: int

class MessageResponse(MessageBase):
    id: int
    sender: str
    timestamp: datetime
    detected_emotion: Optional[str] = None
    adaptation_strategy: Optional[str] = None

    class Config:
        from_attributes = True

class ChatSessionBase(BaseModel):
    user_id: int

class ChatSession(ChatSessionBase):
    id: int
    start_time: datetime
    messages: List[MessageResponse] = []

    class Config:
        from_attributes = True
