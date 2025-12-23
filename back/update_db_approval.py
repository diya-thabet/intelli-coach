from app.core.database import engine
from sqlalchemy import text

def add_approval_column():
    with engine.connect() as conn:
        try:
            # Add column
            conn.execute(text("ALTER TABLE users ADD COLUMN is_approved BOOLEAN DEFAULT 0"))
            print("Successfully added 'is_approved' column to 'users' table.")
            
            # Auto-approve existing users (Teachers and current students)
            conn.execute(text("UPDATE users SET is_approved = 1"))
            conn.commit()
            print("Auto-approved all existing users.")
            
        except Exception as e:
            print(f"Error (maybe column exists): {e}")

if __name__ == "__main__":
    add_approval_column()
