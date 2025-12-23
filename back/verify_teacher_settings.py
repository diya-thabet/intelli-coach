import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

def login(email, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if res.status_code != 200:
        print(f"Login failed for {email}: {res.text}")
        return None
    return res.json()["access_token"]

def verify_teacher_profile():
    print("--- Verifying Teacher Profile Settings ---")
    
    # Login Teacher
    token = login("dhia@teacher.com", "dhiadhia")
    if not token: return
    headers = {"Authorization": f"Bearer {token}"}
    
    # 1. Update Profile
    print("\n1. Testing Profile Update...")
    new_name = "Professor Dhia Updated"
    res = requests.put(f"{BASE_URL}/teacher/profile", json={"full_name": new_name}, headers=headers)
    
    if res.status_code == 200:
        updated_user = res.json()
        print(f"✅ Update Success: {updated_user['full_name']}")
        if updated_user['full_name'] == new_name:
            print("✅ Name match verified.")
        else:
            print("❌ Name mismatch.")
            
        # Revert Name
        requests.put(f"{BASE_URL}/teacher/profile", json={"full_name": "Dhia Teacher"}, headers=headers)
        print("✅ Reverted name to original.")
    else:
        print(f"❌ Update Failed: {res.status_code} {res.text}")

if __name__ == "__main__":
    verify_teacher_profile()
