from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.homework import Homework, Submission
from app.services.analytics import get_student_detailed_analytics, get_class_analytics
from app.services.llm import LLMService
from app.models.chat import ChatSession
from datetime import datetime, timedelta

router = APIRouter()

class ProfileUpdate(BaseModel):
    full_name: str
    bio: Optional[str] = None

@router.put("/profile")
def update_teacher_profile(profile: ProfileUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    current_user.full_name = profile.full_name
    current_user.bio = profile.bio
    db.commit()
    return current_user

class HomeworkCreate(BaseModel):
    title: str
    description: str
    subject: str
    content: List[Dict[str, Any]]

class ReportRequest(BaseModel):
    notes: Optional[str] = ""
@router.get("/dashboard")
def get_dashboard_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    
    students = db.query(User).filter(User.role == "student").all()
    risks = get_class_analytics(db)
    
    # Real Active Sessions (Last 1 hour)
    cutoff = datetime.utcnow() - timedelta(hours=1)
    active_count = db.query(ChatSession).filter(ChatSession.start_time >= cutoff).distinct(ChatSession.user_id).count()

    return {
        "total_students": len(students),
        "at_risk_count": len(risks),
        "student_risks": risks[:5], # Top 5 for widget
        "active_sessions": active_count
    }
@router.get("/students")
def get_students(pending: bool = False, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    
    query = db.query(User).filter(User.role == "student")
    if pending:
        query = query.filter(User.is_approved == False)
    else:
        query = query.filter(User.is_approved == True)
        

    students = query.all()
    
    results = []
    for s in students:
        # Calculate Average Grade
        subs = db.query(Submission).filter(Submission.student_id == s.id).all()
        avg = sum(sub.score for sub in subs) / len(subs) if subs else 0.0
        
        results.append({
            "id": s.id, 
            "full_name": s.full_name, 
            "email": s.email,
            "risk_score": round(s.risk_score * 100, 1) if s.risk_score else 0,
            "engagement": round(s.engagement_score * 100, 1) if s.engagement_score else 50,
            "average_grade": round(avg, 1)
        })
        
    # Sort by grade desc for convenience (though frontend can also sort)
    results.sort(key=lambda x: x["average_grade"], reverse=True)
    return results

@router.post("/students/{student_id}/approve")
def approve_student(student_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    student = db.query(User).filter(User.id == student_id).first()
    if not student: raise HTTPException(status_code=404)
    
    student.is_approved = True
    db.commit()
    return {"status": "approved", "student": student.full_name}

@router.get("/students/{student_id}/analytics")
async def get_student_analytics(student_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    stats = await get_student_detailed_analytics(db, student_id)
    if not stats: raise HTTPException(status_code=404, detail="Student not found")
    return stats

@router.post("/students/{student_id}/report")
async def generate_student_report(student_id: int, req: ReportRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    
    stats = await get_student_detailed_analytics(db, student_id)
    if not stats: raise HTTPException(status_code=404)
    
    prompt = f"""
    Generate a professional, concise teacher report for student: {stats['student']['name']}.
    
    Data:
    - Learning Style: {stats['student']['style']}
    - Risk Level: {stats['student']['risk']}% (High > 70%, Low < 30%)
    - Average Grade: {stats['performance']['average_score']}%
    - Engagement Trend: {stats['history'][-1]['engagement']}% (Current) vs {stats['history'][0]['engagement']}% (Last week)
    - Strengths: {', '.join(stats['strengths'])}
    - Weaknesses: {', '.join(stats['weaknesses'])}
    - Teacher Notes: {req.notes}
    
    Format:
    **Executive Summary**: [One sentence overview]
    **Performance Analysis**: [2-3 sentences on grades and engagement]
    **Recommendations**: [Bulleted list of 3 specific actions]
    """
    
    llm = LLMService()
    report = await llm.generate_response(prompt, system_role="You are an expert pedagogical analyst.")
    return {"report": report}

# ... Keep existing Homework endpoints ...
@router.get("/homeworks")
def get_teacher_homeworks(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    return db.query(Homework).order_by(Homework.id.desc()).all()

@router.post("/homework")
def create_homework(hw: HomeworkCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    new_hw = Homework(title=hw.title, description=hw.description, subject=hw.subject, content=hw.content, target_class="Math 101")
    db.add(new_hw)
    db.commit()
    return {"status": "assigned", "homework_id": new_hw.id}

@router.delete("/homework/{id}")
def delete_homework(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    hw = db.query(Homework).filter(Homework.id == id).first()
    if not hw: raise HTTPException(status_code=404)
    
    # Delete associated submissions first (optional if cascade is set, but safer here)
    db.query(Submission).filter(Submission.homework_id == id).delete()
    db.delete(hw)
    db.commit()
    return {"status": "deleted"}

@router.get("/homework/{id}/stats")
def get_homework_stats(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    
    hw = db.query(Homework).filter(Homework.id == id).first()
    if not hw: raise HTTPException(status_code=404)
    
    submissions = db.query(Submission).filter(Submission.homework_id == id).all()
    
    total = len(submissions)
    if total == 0:
        return {"average_score": 0, "total_submissions": 0, "student_results": []}
        
    avg_score = sum(s.score for s in submissions) / total
    
    results = []
    for sub in submissions:
        student = db.query(User).filter(User.id == sub.student_id).first()
        results.append({
            "student_name": student.full_name if student else "Unknown",
            "score": round(sub.score, 1),
            "feedback": sub.feedback
        })
        
    return {
        "title": hw.title,
        "average_score": round(avg_score, 1),
        "total_submissions": total,
        "student_results": results
    }
