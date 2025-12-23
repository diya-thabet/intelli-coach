from app.core.database import SessionLocal, engine
from sqlalchemy import text

def add_column():
    session = SessionLocal()
    try:
        # Check if column exists
        result = session.execute(text("PRAGMA table_info(chat_sessions)")).fetchall()
        columns = [row[1] for row in result]
        
        if "session_type" not in columns:
            print("Adding 'session_type' column to 'chat_sessions'...")
            session.execute(text("ALTER TABLE chat_sessions ADD COLUMN session_type VARCHAR DEFAULT 'academic'"))
            session.commit()
            print("Column added successfully.")
        else:
            print("Column 'session_type' already exists.")
            
    except Exception as e:
        print(f"Error: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    add_column()
