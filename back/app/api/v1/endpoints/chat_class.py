from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from datetime import datetime
from app.core.database import get_db
from app.models.user import User
from app.models.class_chat import ClassMessage
from app.api.deps import get_current_user

router = APIRouter()

class MsgCreate(BaseModel):
    content: str
    class_name: str = "Math 101"

class MsgResponse(BaseModel):
    id: int
    sender_name: str
    content: str
    timestamp: datetime
    is_me: bool

@router.get("/messages", response_model=List[MsgResponse])
def get_messages(class_name: str = "Math 101", current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    msgs = db.query(ClassMessage).filter(ClassMessage.class_name == class_name).order_by(ClassMessage.timestamp.asc()).all()
    return [
        MsgResponse(
            id=m.id,
            sender_name=m.sender_name,
            content=m.content,
            timestamp=m.timestamp,
            is_me=(m.sender_id == current_user.id)
        )
        for m in msgs
    ]

@router.post("/messages")
def send_message(msg: MsgCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_msg = ClassMessage(
        sender_id=current_user.id,
        sender_name=current_user.full_name,
        content=msg.content,
        class_name=msg.class_name
    )
    db.add(new_msg)
    db.commit()
    return {"status": "sent"}
