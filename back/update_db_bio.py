from app.core.database import engine
from sqlalchemy import text

def add_bio_column():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN bio VARCHAR"))
            print("Successfully added 'bio' column to 'users' table.")
        except Exception as e:
            print(f"Error (maybe column exists): {e}")

if __name__ == "__main__":
    add_bio_column()
