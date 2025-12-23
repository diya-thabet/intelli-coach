from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Optional
from pydantic import BaseModel
from app.core.database import get_db
from app.models.user import User
from app.models.homework import Homework, Submission
from app.api.deps import get_current_user

# Note: Added endpoints for homework directly in student router
router = APIRouter()

class ProfileUpdate(BaseModel):
    full_name: str
    learning_style: str
    education_level: str
    bio: Optional[str] = None

@router.get("/me")
def get_student_profile(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me")
def update_student_profile(profile: ProfileUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    current_user.full_name = profile.full_name
    current_user.learning_style = profile.learning_style
    current_user.education_level = profile.education_level
    current_user.bio = profile.bio
    db.commit()
    return current_user

@router.get("/homeworks")
def get_homeworks(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # In a real app, filter by class_id. For demo, show all homeworks.
    return db.query(Homework).all()

class SubmissionCreate(BaseModel):
    answers: Dict[str, str] # {"q1": "a", "q2": "b"}

@router.post("/homework/{hw_id}/submit")
def submit_homework(
    hw_id: int, 
    sub: SubmissionCreate, 
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    homework = db.query(Homework).filter(Homework.id == hw_id).first()
    if not homework:
        raise HTTPException(status_code=404, detail="Homework not found")

    # AI Auto-Grading Logic (Simple)
    correct_count = 0
    total_questions = len(homework.content)
    
    # Simple logic: keys in answers match indices or keys in content
    # Assuming homework.content is list of dicts with 'correct' key
    # And submission keys are indices "0", "1", etc.
    
    for idx, question in enumerate(homework.content):
        qid = str(idx)
        if qid in sub.answers and sub.answers[qid] == question['correct']:
            correct_count += 1
            
    score = (correct_count / total_questions) * 100 if total_questions > 0 else 0
    
    # AI Feedback Generation (Mocked for speed, could call LLM)
    feedback = f"Great effort! You got {correct_count}/{total_questions} correct."
    if score < 50:
        feedback += " Review the material on " + homework.subject
        
    submission = Submission(
        homework_id=hw_id,
        student_id=current_user.id,
        answers=sub.answers,
        score=score,
        feedback=feedback
    )
    db.add(submission)
    db.commit()
    
    return {"status": "submitted", "score": score, "feedback": feedback}
