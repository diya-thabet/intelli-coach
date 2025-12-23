from app.services.llm import LLMService

def verify_emotion():
    print("--- Verifying HF Emotion Model ---")
    llm = LLMService()
    
    test_cases = [
        ("I am so confused by this topic, nothing makes sense.", "Frustrated"), # Model: Anger/Sadness
        ("I finally solved it! This is amazing.", "Happy"),     # Model: Joy
        ("I am worried about the upcoming exam.", "Anxious"),   # Model: Fear
        ("This is just a regular sentence.", "Neutral")         # Model: Neutral
    ]
    
    for text, expected in test_cases:
        emotion = llm.detect_emotion(text)
        print(f"Text: '{text}' -> Detected: {emotion} (Expected: {expected})")

if __name__ == "__main__":
    verify_emotion()
