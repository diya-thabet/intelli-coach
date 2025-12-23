from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.models.user import User
from app.models.chat import Message, ChatSession
from app.models.homework import Submission, Homework
from datetime import datetime, timedelta
from typing import List, Dict, Any

from app.services.llm import llm_service
from app.services.ml_service import MLService

class AnalyticsEngine:
    """
    Centralized engine for all pedagogical analytics.
    designed to be extensible for future AI features.
    """
    def __init__(self, db: Session):
        self.db = db
        self.today = datetime.utcnow().date()
        self.ml_service = MLService()

    def get_student_history(self, user_id: int) -> List[Dict[str, Any]]:
        """
        Calculates daily engagement based on real message activity.
        Handles cases with no history gracefully.
        """
        history = []
        
        # 1. Safe fetch of sessions
        user_session_ids = [s[0] for s in self.db.query(ChatSession.id).filter(ChatSession.user_id == user_id).all()]
        
        if not user_session_ids:
            # Return zero-filled history if no sessions found
            return self._generate_empty_history()

        # 2. Query messages
        stats = self.db.query(
            func.date(Message.timestamp).label('day'),
            func.count(Message.id).label('count')
        ).filter(
            Message.session_id.in_(user_session_ids),
            Message.timestamp >= self.today - timedelta(days=6)
        ).group_by('day').all()
        
        stats_map = {str(s.day): s.count for s in stats}
        
        # 3. Fill timeline
        for i in range(6, -1, -1):
            date_obj = self.today - timedelta(days=i)
            date_str = date_obj.strftime("%Y-%m-%d")
            
            msg_count = stats_map.get(date_str, 0)
            engagement_val = min(msg_count * 10, 100)
            
            history.append({
                "day": date_obj.strftime("%a"),
                "engagement": engagement_val,
                "quizzes": 0 # Extensible: Add lookup here later
            })
        
        return history

    def _generate_empty_history(self):
        return [
            {
                "day": (self.today - timedelta(days=i)).strftime("%a"),
                "engagement": 0,
                "quizzes": 0
            } for i in range(6, -1, -1)
        ]

    async def get_detailed_analytics(self, user_id: int) -> Dict[str, Any]:
        user = self._get_user(user_id)
        if not user: return None
        
        submissions = self.db.query(Submission).filter(Submission.student_id == user_id).all()
        avg_score = sum(s.score for s in submissions) / len(submissions) if submissions else 0
        
        risk_data = self.calculate_risk(user)
        
        # AI Integrations
        prediction_data = self.ml_service.predict_success(self.db, user)
        # Sync calculation if prediction model has better data
        avg_score = max(avg_score, prediction_data['factors']['current_avg']) 

        # Dynamic Recommendations
        recommendations = llm_service.recommend_resources(
            risk_profile="High" if risk_data["risk_score"] > 50 else "Low",
            learning_style=user.learning_style
        )
        
        # Qualitative Analysis (LLM)
        chat_logs = [
            m.content for m in self.db.query(Message)
            .join(ChatSession)
            .filter(ChatSession.user_id == user_id, Message.sender == "user")
            .order_by(Message.timestamp.desc())
            .limit(20)
            .all()
        ]
        # Reverse to chronological for context
        chat_logs.reverse()
        qualitative = await llm_service.analyze_student_performance(chat_logs)

        # Inferred Strengths/Weaknesses (Real Data)
        strengths, weaknesses = self._calculate_subject_performance(user_id)
        
        # Merge LLM weakness if found
        if qualitative.get("weakness") and qualitative["weakness"] not in weaknesses:
            weaknesses.append(f"{qualitative['weakness']} ( AI Detected)")

        return {
            "student": {
                "id": user.id,
                "name": user.full_name,
                "email": user.email,
                "style": user.learning_style,
                "risk": risk_data["risk_score"],
                "mood": user.current_mood,
                "observation": qualitative.get("observation", "")
            },
            "performance": {
                "average_score": round(avg_score, 1),
                "completed_assignments": len(submissions),
                "attendance": self.calculate_attendance(user_id)
            },
            "prediction": prediction_data,
            "recommendations": recommendations,
            "history": self.get_student_history(user_id),
            "strengths": strengths,
            "weaknesses": weaknesses
        }

    def calculate_attendance(self, user_id: int) -> int:
        """Calculates % of active days in last 30 days"""
        cutoff = datetime.utcnow() - timedelta(days=30)
        
        # distinct days from chat
        active_days_chat = self.db.query(func.date(ChatSession.start_time)).filter(
             ChatSession.user_id == user_id, 
             ChatSession.start_time >= cutoff
        ).distinct().all()
        
        # distinct days from submissions
        # Note: Submission model doesn't have timestamp in the snippet I saw? 
        # I recall adding submitted_at -> No I removed it because of error. 
        # I'll rely on Chat Session for "Attendance" as that is "showing up".
        
        unique_days = len(set([d[0] for d in active_days_chat]))
        # Expectation: 3 times a week = ~12 days/month = 100%
        return min(int((unique_days / 12) * 100), 100)

    def calculate_risk(self, user: User) -> Dict[str, Any]:
        """Extensible Risk Engine"""
        risk_score = 10 # Base
        
        # 1. Real Inactivity (Days since last login)
        last_session = self.db.query(ChatSession).filter(ChatSession.user_id == user.id).order_by(ChatSession.start_time.desc()).first()
        days_inactive = (datetime.utcnow() - last_session.start_time).days if last_session else 30
        
        if days_inactive > 7: risk_score += 40
        elif days_inactive > 3: risk_score += 15
            
        # 2. Performance Factor
        submissions = self.db.query(Submission).filter(Submission.student_id == user.id).all()
        if not submissions:
            risk_score += 20 # Not necessarily failing, just lazy?
        else:
            avg = sum(s.score for s in submissions) / len(submissions)
            if avg < 50: risk_score += 40
            elif avg < 70: risk_score += 10
            
        return {"risk_score": min(risk_score, 100)}

    def get_class_overview(self) -> List[Dict[str, Any]]:
        users = self.db.query(User).filter(User.role == "student").all()
        risks = []
        for u in users:
            r = self.calculate_risk(u)
            if r["risk_score"] > 50:
                risks.append({
                    "student_name": u.full_name, 
                    "risk_score": r["risk_score"],
                    "reason": "Low Engagement" if r["risk_score"] < 80 else "Critical Inactivity",
                    "recommended_action": "Schedule Review"
                })
        return risks

    def _get_user(self, user_id: int):
        return self.db.query(User).filter(User.id == user_id).first()
        
    def _calculate_subject_performance(self, user_id: int) -> (List[str], List[str]):
        """
        Aggregates submissions by Subject to determine Strengths/Weaknesses.
        """
        # Join Submission -> Homework
        results = self.db.query(
            Homework.subject,
            func.avg(Submission.score).label('avg_score')
        ).join(Submission).filter(
            Submission.student_id == user_id
        ).group_by(Homework.subject).all()
        
        strengths = []
        weaknesses = []
        
        for r in results:
            subject = r.subject or "General"
            if r.avg_score >= 75:
                strengths.append(subject)
            elif r.avg_score < 60:
                weaknesses.append(subject)
                
        # Fallbacks if no data
        if not strengths and not weaknesses:
            return ["General Potential"], ["No Data Yet"]
            
        return strengths, weaknesses

# Backward Compatibility / Convenience Wrappers
async def get_student_detailed_analytics(db: Session, user_id: int):
    return await AnalyticsEngine(db).get_detailed_analytics(user_id)

def get_class_analytics(db: Session):
    return AnalyticsEngine(db).get_class_overview()

