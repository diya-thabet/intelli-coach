from app.core.database import SessionLocal, engine
from sqlalchemy import text

def add_homework_column():
    session = SessionLocal()
    try:
        # Check if column exists
        result = session.execute(text("PRAGMA table_info(homeworks)")).fetchall()
        columns = [row[1] for row in result]
        
        if "created_at" not in columns:
            print("Adding 'created_at' column to 'homeworks'...")
            # SQLite specific ALTER TABLE
            session.execute(text("ALTER TABLE homeworks ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP"))
            session.commit()
            print("Column added successfully.")
        else:
            print("Column 'created_at' already exists.")
            
    except Exception as e:
        print(f"Error: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    add_homework_column()
