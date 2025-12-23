import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

# 1. Login as Teacher
def login(email, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if res.status_code != 200:
        print(f"Login failed for {email}: {res.text}")
        return None
    return res.json()["access_token"]

def verify_features():
    print("--- Verifying New Features ---")
    
    # Login Teacher
    teacher_token = login("dhia@teacher.com", "dhiadhia")
    if not teacher_token: return
    headers_t = {"Authorization": f"Bearer {teacher_token}"}
    
    # Login Student
    student_token = login("rayen@student.com", "rayenrayen")
    if not student_token: return
    headers_s = {"Authorization": f"Bearer {student_token}"}

    # --- 1. Test Student Profile Update ---
    print("\n1. Testing Student Profile Update...")
    new_profile = {
        "full_name": "Rayen Updated",
        "learning_style": "Kinesthetic",
        "education_level": "College"
    }
    res = requests.put(f"{BASE_URL}/students/me", json=new_profile, headers=headers_s)
    if res.status_code == 200:
        print(f"✅ Profile Updated: {res.json()['full_name']} - {res.json()['learning_style']}")
    else:
        print(f"❌ Update Failed: {res.status_code} {res.text}")

    # --- 2. Test Announcement Delete ---
    print("\n2. Testing Announcement Delete...")
    # Create one first
    res = requests.post(f"{BASE_URL}/extras/announcements", json={"title": "To Delete", "content": "Bye"}, headers=headers_t)
    aid = res.json().get("id")
    if aid:
        res = requests.delete(f"{BASE_URL}/extras/announcements/{aid}", headers=headers_t)
        if res.status_code == 200:
            print("✅ Announcement Deleted")
        else:
            print(f"❌ Delete Announcement Failed: {res.status_code}")
            
    # --- 3. Test Homework Delete & Stats ---
    print("\n3. Testing Homework Features...")
    # Create Homework
    hw_data = {
        "title": "Test HW",
        "description": "Test",
        "subject": "Math",
        "content": [{"question": "1+1?", "options": ["1", "2"], "correct": "2"}]
    }
    res = requests.post(f"{BASE_URL}/teacher/homework", json=hw_data, headers=headers_t)
    hid = res.json().get("homework_id")
    
    if hid:
        # Get Stats (should be empty)
        res = requests.get(f"{BASE_URL}/teacher/homework/{hid}/stats", headers=headers_t)
        if res.status_code == 200:
            print(f"✅ Stats Fetched: {res.json()}")
        else:
            print(f"❌ Stats Failed: {res.status_code}")
            
        # Delete
        res = requests.delete(f"{BASE_URL}/teacher/homework/{hid}", headers=headers_t)
        if res.status_code == 200:
            print("✅ Homework Deleted")
        else:
            print(f"❌ Delete Homework Failed: {res.status_code}")

if __name__ == "__main__":
    verify_features()
