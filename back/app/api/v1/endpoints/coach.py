from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.chat import MessageCreate, MessageResponse
from app.models.user import User
from app.models.chat import ChatSession, Message
from app.services.llm import llm_service

router = APIRouter()

@router.post("/chat", response_model=MessageResponse)
async def chat_adaptive(msg: MessageCreate, db: Session = Depends(get_db)):
    # 1. Get Student Profile
    user = db.query(User).filter(User.id == msg.student_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")

    # 2. Find or Create Session
    session = db.query(ChatSession).filter(ChatSession.user_id == user.id).order_by(ChatSession.start_time.desc()).first()
    if not session:
        session = ChatSession(user_id=user.id)
        db.add(session)
        db.commit()
        db.refresh(session)

    # 3. Save User Message
    user_msg_db = Message(
        session_id=session.id,
        sender="user",
        content=msg.content
    )
    db.add(user_msg_db)
    
    # 4. Generate AI Response
    profile = {
        "learning_style": user.learning_style,
        "education_level": user.education_level
    }
    
    # RAG: Retrieve Context
    from app.services.rag_service import rag_service
    context = rag_service.retrieve(msg.content)
    
    # Prepend context to user input if exists
    final_input = msg.content
    if context:
        final_input = f"CONTEXT: {context}\n\nQUESTION: {msg.content}"

    ai_result = await llm_service.generate_response(final_input, profile)
    
    # 5. Update User Mood (Simple mechanism)
    user.current_mood = ai_result["detected_emotion"]
    
    # 6. Save AI Message
    ai_msg_db = Message(
        session_id=session.id,
        sender="ai",
        content=ai_result["response"],
        detected_emotion=ai_result["detected_emotion"],
        adaptation_strategy=ai_result["strategy"]
    )
    db.add(ai_msg_db)
    db.commit()
    db.refresh(ai_msg_db)
    
    return ai_msg_db
