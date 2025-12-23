import requests
import json
import time

BASE_URL = "http://localhost:8000/api/v1"

def print_step(title, result):
    print(f"\n--- {title} ---")
    print(json.dumps(result, indent=2))

def run_demo():
    print("Waiting for server to start...")
    time.sleep(3) # Give server time to boot
    
    # 1. Get the "Mike Demo" student (ID 3 likely)
    try:
        user = requests.get(f"{BASE_URL}/students/3").json()
        print_step("Fetched Student Profile", user)
    except Exception as e:
        print(f"Error connecting: {e}")
        return

    # 2. Send a Message (Auditory Learner)
    print("\nSending message as 'Auditory' learner...")
    payload = {
        "content": "I don't understand how gravity works. It's confusing.",
        "student_id": 3
    }
    
    response = requests.post(f"{BASE_URL}/coach/chat", json=payload).json()
    print_step("AI Response (Adaptive)", response)
    
    # 3. Check Teacher Dashboard
    print("\nChecking Teacher Dashboard...")
    dashboard = requests.get(f"{BASE_URL}/teacher/dashboard").json()
    print_step("Teacher Dashboard", dashboard)

if __name__ == "__main__":
    run_demo()
