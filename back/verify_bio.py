import requests
import json

BASE_URL = "http://localhost:8000/api/v1"

def login(email, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if res.status_code != 200:
        print(f"Login failed for {email}: {res.text}")
        return None
    return res.json()["access_token"]

def verify_bio():
    print("--- Verifying Bio Feature ---")
    
    # 1. Test Student Bio
    print("\n1. Testing Student Bio...")
    s_token = login("rayen@student.com", "rayenrayen")
    if s_token:
        headers_s = {"Authorization": f"Bearer {s_token}"}
        # Update
        new_bio = "I love coding and psychology!"
        payload = {
            "full_name": "Rayen Student", 
            "learning_style": "Visual", 
            "education_level": "College",
            "bio": new_bio
        }
        res = requests.put(f"{BASE_URL}/students/me", json=payload, headers=headers_s)
        if res.status_code == 200 and res.json().get("bio") == new_bio:
            print(f"✅ Student Bio Updated: {res.json()['bio']}")
        else:
            print(f"❌ Student Update Failed: {res.status_code} {res.text}")

    # 2. Test Teacher Bio
    print("\n2. Testing Teacher Bio...")
    t_token = login("dhia@teacher.com", "dhiadhia")
    if t_token:
        headers_t = {"Authorization": f"Bearer {t_token}"}
        # Update
        new_bio_t = "Passionate about AI education."
        payload_t = {
            "full_name": "Dr. Dhia", 
            "bio": new_bio_t
        }
        res = requests.put(f"{BASE_URL}/teacher/profile", json=payload_t, headers=headers_t)
        if res.status_code == 200 and res.json().get("bio") == new_bio_t:
            print(f"✅ Teacher Bio Updated: {res.json()['bio']}")
        else:
            print(f"❌ Teacher Update Failed: {res.status_code} {res.text}")

if __name__ == "__main__":
    verify_bio()
