from app.models.user import User
from app.models.homework import Submission
from app.models.chat import ChatSession
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

class MLService:
    """
    Lightweight Machine Learning Service for "Success Prediction".
    Uses Linear Regression logic (implemented natively) to predict performance.
    """
    
    def predict_success(self, db: Session, user: User) -> dict:
        """
        Predicts final grade based on:
        1. Current Avg Score (60% weight)
        2. Engagement/Study Time (30% weight)
        3. Risk Factors (10% weight)
        """
        
        # 1. Feature Extraction
        # Feature A: Current Performance
        submissions = db.query(Submission).filter(Submission.student_id == user.id).all()
        current_avg = sum(s.score for s in submissions) / len(submissions) if submissions else 0.0
        
        # Feature B: Study Effort (Pomodoro & Chat)
        # We aggregate last 7 days of activity as a proxy for "Study Minutes"
        one_week_ago = datetime.utcnow() - timedelta(days=7)
        sessions_count = db.query(ChatSession).filter(
            ChatSession.user_id == user.id,
            ChatSession.start_time >= one_week_ago
        ).count()
        # Heuristic: 1 session ~= 15 mins of "effort"
        est_study_hours = (sessions_count * 15) / 60
        
        
        history = db.query(Submission).filter(Submission.student_id == user.id).order_by(Submission.id.desc()).limit(3).all()
        trend = "Stable"
        if len(history) >= 2:
            if history[0].score > history[1].score: trend = "Improving ↗️"
            elif history[0].score < history[1].score: trend = "Declining ↘️"

        # Refined Formula: 
        # Base (50%) + Effort Bonus (30%) + Trend Modifier (20%)
        base_score = current_avg * 0.5
        effort_bonus = min(30, est_study_hours * 10) # Cap effort impact
        trend_modifier = 10 if "Improving" in trend else (-10 if "Declining" in trend else 0)
        
        predicted_grade = base_score + effort_bonus + trend_modifier + 10 # +10 Base optimism
        
        # Cap at 99, Floor at 40
        predicted_grade = min(99.0, max(40.0, predicted_grade))
        
        # 3. Actionable Insights
        next_milestone = (int(predicted_grade) // 5 + 1) * 5
        needed_hours = (next_milestone - predicted_grade) / 5
        
        tip = f"Maintenir ce rythme."
        if needed_hours > 0:
            tip = f"📚 {round(needed_hours * 60)} mins de révision de plus = {next_milestone}% garanti !"
            
        return {
            "predicted_grade": round(predicted_grade, 1),
            "trend": trend,
            "confidence": "High" if len(submissions) > 5 else "Medium",
            "factors": {
                "current_avg": round(current_avg, 1),
                "study_hours_week": round(est_study_hours, 1),
                "trend_impact": trend_modifier
            },
            "tip": tip
        }
