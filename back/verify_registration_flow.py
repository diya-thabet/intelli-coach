import requests

BASE_URL = "http://localhost:8000/api/v1"

def verify_flow():
    email = "test_new_student@school.com"
    password = "password123"
    
    print("1. Registering new student...")
    try:
        res = requests.post(f"{BASE_URL}/auth/register", json={
            "email": email,
            "password": password,
            "full_name": "Test Student",
            "role": "student",
            "learning_style": "Visual",
            "education_level": "High School"
        })
        if res.status_code == 200:
            print("   Registration Successful.")
            token = res.json()['access_token']
        else:
            print(f"   Registration Failed: {res.text}")
            # Try login if already exists
            res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
            token = res.json()['access_token']
    except Exception as e:
        print(f"   Error: {e}")
        return

    print("\n2. Checking Student Approval Status...")
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    data = res.json()
    is_approved = data.get('is_approved')
    print(f"   is_approved: {is_approved} (Expected: False)")
    
    if is_approved:
        print("   ❌ Error: New student should not be approved by default.")
    
    print("\n3. Teacher Login & Approval...")
    teacher_res = requests.post(f"{BASE_URL}/auth/login", json={"email": "dhia@teacher.com", "password": "dhiadhia"})
    teacher_token = teacher_res.json()['access_token']
    headers = {"Authorization": f"Bearer {teacher_token}"}
    
    # Get ID of new student
    students_res = requests.get(f"{BASE_URL}/teacher/students?pending=true", headers=headers)
    pending_list = students_res.json()
    student_id = next((s['id'] for s in pending_list if s['email'] == email), None)
    
    if student_id:
        print(f"   Found student {email} (ID: {student_id}) in pending list.")
        # Approve
        approve_res = requests.post(f"{BASE_URL}/teacher/students/{student_id}/approve", headers=headers)
        if approve_res.status_code == 200:
            print("   ✅ Student Approved Successfully.")
        else:
            print(f"   ❌ Approval Failed: {approve_res.text}")
    else:
        print("   ❌ Student not found in pending list.")

    print("\n4. Verifying Logic After Approval...")
    res = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    data = res.json()
    is_approved = data.get('is_approved')
    print(f"   is_approved: {is_approved} (Expected: True)")
    
    if is_approved:
        print("   ✅ Flow Verified!")
    else:
        print("   ❌ Error: Student should effectively be approved now.")

if __name__ == "__main__":
    verify_flow()
