from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.chat import ChatSession, Message
from app.services.llm import LLMService
from app.services.ml_service import MLService
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

class MLResponse(BaseModel):
    predicted_grade: float
    confidence: str
    factors: Dict[str, Any]
    tip: str

@router.post("/chat")
async def chat_mindspace(req: ChatRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Private Psychological Chat ("MindSpace").
    Creates a session type "psychological" if not exists for today.
    """
    # 1. Find or create today's psych session
    today = datetime.utcnow().date()
    session = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id,
        ChatSession.session_type == "psychological"
    ).order_by(ChatSession.start_time.desc()).first()
    
    if not session or session.start_time.date() != today:
        session = ChatSession(user_id=current_user.id, session_type="psychological")
        db.add(session)
        db.commit()
        
    # 2. Save User Message
    user_msg = Message(session_id=session.id, sender="user", content=req.message)
    db.add(user_msg)
    db.commit() # Commit first to save ID
    
    # 3. Generate AI Response
    llm = LLMService()
    ai_text = await llm.generate_response(req.message, is_psychological=True)
    
    # 4. Save AI Message
    ai_msg = Message(session_id=session.id, sender="ai", content=ai_text)
    db.add(ai_msg)
    db.commit()
    
    return {"response": ai_text}

@router.get("/prediction", response_model=MLResponse)
def get_grade_prediction(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Returns ML-driven grade prediction and specific tips.
    """
    ml = MLService()
    return ml.predict_success(db, current_user)

@router.post("/quiz")
async def generate_mindspace_quiz(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Generates an adaptive quiz based on student weaknesses.
    """
    from app.services.analytics import get_student_detailed_analytics
    import random
    
    # 1. Get Analytics to find Weaknesses
    try:
        stats = await get_student_detailed_analytics(db, current_user.id)
        weaknesses = stats.get('weaknesses', [])
        # Filter out "AI Detected" suffixes for cleaner topic names
    # Filter out "AI Detected" suffixes and "No Data Yet"
        clean_weaknesses = [
            w.split('(')[0].strip() 
            for w in weaknesses 
            if w and "No Data Yet" not in w and "None" not in w
        ]
        
        avg_score = stats['performance']['average_score']
    except:
        clean_weaknesses = []
        avg_score = 0 # Default to 0 for error case to force Beginner

    # 2. Adaptive Logic
    # Strict thresholds: New students (0) or < 60 are Beginner
    difficulty = "Beginner" if avg_score <= 60 else ("Advanced" if avg_score > 85 else "Intermediate")
    
    # Priority Topics: Derivatives, Integrals (as per user request)
    fallback_topics = ["Derivatives", "Integrals"]
    
    # Use fallback if no valid weaknesses found
    topic = random.choice(clean_weaknesses) if clean_weaknesses else random.choice(fallback_topics)
    
    # 3. Generate Quiz
    llm = LLMService()
    questions = await llm.generate_quiz(topic, difficulty)
    
    return {
        "topic": topic,
        "difficulty": difficulty,
        "questions": questions
    }
