import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.models.user import User
from app.models.chat import ChatSession, Message
from app.models.homework import Homework, Submission
from app.models.class_chat import ClassMessage
from app.models.extras import Announcement, Resource
from app.models.flashcards import FlashcardDeck, Flashcard
from app.core.security import get_password_hash
from datetime import datetime, timedelta
import random

def seed_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Clear existing data
    db.query(Announcement).delete()
    db.query(Resource).delete()
    db.query(ClassMessage).delete()
    db.query(Submission).delete()
    db.query(Homework).delete()
    db.query(Message).delete()
    db.query(Flashcard).delete()
    db.query(FlashcardDeck).delete()
    db.query(ChatSession).delete()
    db.query(User).delete()
    
    print("Creating Students...")
    
    # Students
    students = [
        {
            "email": "rayen@student.com",
            "full_name": "Rayen Student",
            "password": "rayenrayen",
            "role": "student",
            "learning_style": "Visual",
            "education_level": "Math 1"
        },
        {
            "email": "taha@student.com",
            "full_name": "Taha Student",
            "password": "tahataha",
            "role": "student",
            "learning_style": "Kinesthetic",
            "education_level": "Math 1"
        }
    ]

    student_objs = []
    for s in students:
        db_student = User(
            email=s["email"],
            full_name=s["full_name"],
            hashed_password=get_password_hash(s["password"]),
            role=s["role"],
            learning_style=s["learning_style"],
            education_level=s["education_level"]
        )
        db.add(db_student)
        student_objs.append(db_student)

    # Teacher
    teacher = User(
        email="dhia@teacher.com",
        full_name="Prof. Dhia",
        hashed_password=get_password_hash("dhiadhia"),
        role="teacher",
        learning_style="N/A",
        education_level="PhD"
    )
    db.add(teacher)
    
    db.commit() # Commit to get IDs

    # Reload students to get IDs
    student1 = db.query(User).filter(User.email == "rayen@student.com").first()
    teacher = db.query(User).filter(User.email == "dhia@teacher.com").first()

    # 3. Create Extras (Announcements & Resources)
    print("Creating Extras...")
    today = datetime.utcnow()
    
    a1 = Announcement(
        title="Mid-Term Exam Schedule",
        content="The Calculus Mid-Term will be held on Monday, Dec 25th at 9:00 AM. Good luck!",
        author_name="Prof. Dhia",
        target_class="Math 1",
        timestamp=today
    )
    a2 = Announcement(
        title="Welcome to IntelliCoach!",
        content="Don't forget to use the AI Coach if you are stuck. It adapts to you!",
        author_name="Prof. Dhia",
        target_class="Math 1",
        timestamp=today
    )
    db.add_all([a1, a2])

    r1 = Resource(
        title="Calculus Cheat Sheet",
        description="A summary of all derivatives and integrals.",
        url="https://tutorial.math.lamar.edu/pdf/Calculus_Cheat_Sheet_All.pdf",
        type="PDF",
        uploaded_by="Prof. Dhia",
        target_class="Math 1",
        timestamp=today
    )
    r2 = Resource(
        title="Visualizing Derivatives",
        description="Great video explanation by 3Blue1Brown.",
        url="https://www.youtube.com/watch?v=9vKqVkMQHKk",
        type="Video",
        uploaded_by="Prof. Dhia",
        target_class="Math 1",
        timestamp=today
    )
    db.add_all([r1, r2])

    # 4. Create Flashcards (For Rayen)
    print("Creating Flashcards...")
    deck1 = FlashcardDeck(title="Calculus Formulas", subject="Math", user_id=student1.id, created_at=today)
    db.add(deck1)
    db.commit()
    
    db.add(Flashcard(deck_id=deck1.id, front="d/dx (x^n)", back="n⋅x^(n-1)", created_at=today))
    db.add(Flashcard(deck_id=deck1.id, front="∫ 1/x dx", back="ln(|x|) + C", created_at=today))
    db.add(Flashcard(deck_id=deck1.id, front="d/dx (sin x)", back="cos x", created_at=today))
    db.add(Flashcard(deck_id=deck1.id, front="d/dx (e^x)", back="e^x", created_at=today))

    # 5. Create Chat History (for Engagement Score)
    print("Generating Chat History...")
    # Simulate 5 days of activity for Rayen
    for i in range(6, -1, -1):
        if i % 2 == 0: continue # Skip some days for realism
        
        day_date = today - timedelta(days=i)
        
        # Create a session
        session = ChatSession(
            user_id=student1.id,
            start_time=day_date,
            summary=f"Study Session Day {i}"
        )
        db.add(session)
        db.commit()
        
        # Add random messages (5-15)
        for _ in range(random.randint(5, 15)):
            msg_user = Message(
                session_id=session.id,
                sender="user",
                content="Help me with calculus",
                timestamp=day_date + timedelta(minutes=random.randint(1, 60))
            )
            msg_ai = Message(
                session_id=session.id,
                sender="ai",
                content="Sure! Let's solve it.",
                timestamp=day_date + timedelta(minutes=random.randint(1, 60))
            )
            db.add_all([msg_user, msg_ai])
            
    db.commit()

    # 6. Create Homework & Submissions (for Success Prediction)
    print("Generating Homework & Grades...")
    
    hw1 = Homework(
        title="Calculus I - Limits",
        description="Intro to Limits and Continuity",
        subject="Math",
        content=[{"question": "Limit of 1/x as x->inf?", "correct": "0"}], 
        created_at=today - timedelta(days=5),
        target_class="Math 1"
    )
    hw2 = Homework(
        title="Physics - Kinematics",
        description="Motion in 1D",
        subject="Physics",
        content=[{"question": "v = u + at?", "correct": "Yes"}],
        created_at=today - timedelta(days=3),
        target_class="Math 1"
    )
    db.add_all([hw1, hw2])
    db.commit()
    
    # Submissions
    sub1 = Submission(
        homework_id=hw1.id,
        student_id=student1.id,
        answers={"0": "0"},
        score=85.0, # Good score
        feedback="Great understanding of limits!",
        # timestamp=today - timedelta(days=4) # Assuming functionality exists or just relying on existence
    )
    sub2 = Submission(
        homework_id=hw2.id,
        student_id=student1.id,
        answers={"0": "Yes"},
        score=65.0, # Average score
        feedback="Good, but check your units.",
    )
    db.add_all([sub1, sub2])


    deck2 = FlashcardDeck(title="Physics Basics", subject="Physics", user_id=student1.id, created_at=today)
    db.add(deck2)
    db.commit()
    
    db.add(Flashcard(deck_id=deck2.id, front="Newton's 2nd Law", back="F = ma", created_at=today))
    db.add(Flashcard(deck_id=deck2.id, front="Kinetic Energy", back="KE = 1/2 mv^2", created_at=today))

    db.commit()
    print("✅ Seeding Complete: Dhia, Rayen, and Taha are ready!")
    db.close()

if __name__ == "__main__":
    seed_data()
