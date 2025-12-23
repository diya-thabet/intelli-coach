from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.private_chat import PrivateMessage
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

router = APIRouter()

class MessageCreate(BaseModel):
    receiver_id: int
    content: str

class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    timestamp: datetime
    is_read: bool
    is_me: bool = False # Helper for frontend

    class Config:
        from_attributes = True

class Contact(BaseModel):
    id: int
    name: str
    role: str
    last_message: Optional[str] = None
    unread_count: int = 0

@router.get("/contacts", response_model=List[Contact])
def get_contacts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get chat contacts. 
    - Teachers see all students.
    - Students see all teachers (or just their assigned one).
    """
    contacts = []
    
    if current_user.role == "teacher":
        # Get all students
        students = db.query(User).filter(User.role == "student", User.is_approved == True).all()
        for s in students:
            # Check last message
            last_msg = db.query(PrivateMessage).filter(
                or_(
                    and_(PrivateMessage.sender_id == current_user.id, PrivateMessage.receiver_id == s.id),
                    and_(PrivateMessage.sender_id == s.id, PrivateMessage.receiver_id == current_user.id)
                )
            ).order_by(PrivateMessage.timestamp.desc()).first()
            
            unread = db.query(PrivateMessage).filter(
                PrivateMessage.sender_id == s.id,
                PrivateMessage.receiver_id == current_user.id,
                PrivateMessage.is_read == False
            ).count()

            contacts.append(Contact(
                id=s.id,
                name=s.full_name,
                role="student",
                last_message=last_msg.content if last_msg else None,
                unread_count=unread
            ))
            
    else: # Student
        # Get all teachers (usually just one, but scalable)
        teachers = db.query(User).filter(User.role == "teacher").all()
        for t in teachers:
            last_msg = db.query(PrivateMessage).filter(
                or_(
                    and_(PrivateMessage.sender_id == current_user.id, PrivateMessage.receiver_id == t.id),
                    and_(PrivateMessage.sender_id == t.id, PrivateMessage.receiver_id == current_user.id)
                )
            ).order_by(PrivateMessage.timestamp.desc()).first()
            
            unread = db.query(PrivateMessage).filter(
                PrivateMessage.sender_id == t.id,
                PrivateMessage.receiver_id == current_user.id,
                PrivateMessage.is_read == False
            ).count()

            contacts.append(Contact(
                id=t.id,
                name=t.full_name, # "Instructor" if privacy needed
                role="teacher",
                last_message=last_msg.content if last_msg else None,
                unread_count=unread
            ))
            
    return contacts

@router.get("/{other_user_id}", response_model=List[MessageResponse])
def get_messages(
    other_user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get conversation history with a specific user."""
    messages = db.query(PrivateMessage).filter(
        or_(
            and_(PrivateMessage.sender_id == current_user.id, PrivateMessage.receiver_id == other_user_id),
            and_(PrivateMessage.sender_id == other_user_id, PrivateMessage.receiver_id == current_user.id)
        )
    ).order_by(PrivateMessage.timestamp.asc()).all()
    
    # Mark as read
    db.query(PrivateMessage).filter(
        PrivateMessage.sender_id == other_user_id,
        PrivateMessage.receiver_id == current_user.id,
        PrivateMessage.is_read == False
    ).update({"is_read": True})
    db.commit()

    # Add is_me flag
    result = []
    for m in messages:
        resp = MessageResponse.model_validate(m)
        resp.is_me = (m.sender_id == current_user.id)
        result.append(resp)
        
    return result

@router.post("/", response_model=MessageResponse)
def send_message(
    msg: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify receiver exists
    receiver = db.query(User).filter(User.id == msg.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="User not found")
        
    new_msg = PrivateMessage(
        sender_id=current_user.id,
        receiver_id=msg.receiver_id,
        content=msg.content
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    
    resp = MessageResponse.model_validate(new_msg)
    resp.is_me = True
    return resp
