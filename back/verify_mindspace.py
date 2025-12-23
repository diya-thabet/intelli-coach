import sys
import os
import asyncio
from app.core.database import SessionLocal
from app.models.user import User
from app.models.chat import ChatSession
from app.services.llm import LLMService
from app.services.ml_service import MLService

# Helper to mock DB session
db = SessionLocal()

def verify_migration():
    print("--- Verifying DB Schema ---")
    try:
        # Check if we can query the new column
        session = db.query(ChatSession).first()
        if hasattr(session, 'session_type'):
            print(f"✅ 'session_type' column exists. Value: {session.session_type}")
        else:
            print("❌ 'session_type' column MISSING!")
    except Exception as e:
        print(f"❌ DB Error: {e}")

def verify_ml():
    print("\n--- Verifying ML Service ---")
    try:
        user = db.query(User).first()
        if not user:
            print("⚠️ No user found to test ML.")
            return

        ml = MLService()
        prediction = ml.predict_success(db, user)
        print(f"✅ Prediction Generated: {prediction}")
        
        if "predicted_grade" in prediction and "tip" in prediction:
            print("✅ Response structure valid.")
        else:
            print("❌ Invalid response structure.")

    except Exception as e:
        print(f"❌ ML Service Error: {e}")

async def verify_llm():
    print("\n--- Verifying LLM Service (MindSpace) ---")
    try:
        llm = LLMService()
        # Test Psych Summary
        messages = ["I feel overwhelmed by the math homework.", "I'm scared I'll fail."]
        summary = await llm.generate_psych_summary(messages)
        print(f"✅ Psych Summary (Privacy Test): {summary}")
        
        # Test Persona
        response = await llm.generate_response("I'm sad", is_psychological=True)
        print(f"✅ Psych Persona Response: {response}")

    except Exception as e:
        print(f"❌ LLM Service Error: {e}")

if __name__ == "__main__":
    verify_migration()
    verify_ml()
    asyncio.run(verify_llm())
