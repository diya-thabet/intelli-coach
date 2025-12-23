# IntelliCoach v1.1 - Hackathon Update

This document details the new features added to the IntelliCoach platform, including the "Wow" AI features, enhanced dashboards, and technical improvements.

## 🌟 New Features Overview

### 1. 🧠 Advanced AI "MindSpace"
- **What**: A psychological support companion for students.
- **Tech**: Integrated **Hugging Face Transformer** (`j-hartmann/emotion-english-distilroberta-base`) running locally.
- **Capability**: Detects 7 distinct emotions (Joy, Sadness, Anger, Fear, Surprise, Disgust, Neutral) and adapts responses instantly.
- **Privacy**: "Teacher Reports" generated from MindSpace are privacy-preserving summaries, not full chat logs.

### 2. 👨‍🏫 Teacher Super-Dashboard
- **Complete Control**:
    - **Profile**: Update Name and Bio via new Settings modal.
    - **Content**: Create/Delete Homework, Announcements, and Resources.
    - **Trash Can**: One-click deletion for all content types.
- **Analytics**:
    - **Real-time**: Active Session counter (users currently chatting).
    - **Quiz Stats**: View average scores and per-student breakdown for every assignment.
    - **Risk Widget**: See visual distribution of "At Risk" vs "On Track" students.

### 3. 🎓 Student Experience
- **Personalization**:
    - **Settings**: Update Name, Bio, and **Learning Style** (Visual, Auditory, Kinesthetic).
    - **Pomodoro Timer**: Persistent timer in the Navbar to manage study sessions.
- **ML Predictor**: "Success Predictor" widget estimates future grades based on current engagement (Demo Logic).

## 🛠️ Installation & Setup

If you are running from the existing environment, just ensure dependencies are installed:

```bash
# 1. Backend
cd backend
pip install transformers torch
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 2. Frontend
cd frontend
npm run dev
```

> **Note**: The first time you interact with MindSpace, the backend will download the 330MB Emotion Model. Please wait ~30 seconds for the first response.

## 🧪 How to Test (Walkthrough)

### User 1: The Teacher
**Credentials**: `dhia@teacher.com` / `dhiadhia`

1.  **Update Profile**:
    *   Click **Settings** (bottom left).
    *   Change Name to "Professor AI" and add a Bio.
    *   Save and see the UI update instantly.
2.  **Manage Content**:
    *   Go to **Assign HW**. Create a new Homework.
    *   See it appear in the list. Click the **Trash Icon** 🗑️ to delete it.
3.  **Check Analytics**:
    *   Go to **Assign HW**.
    *   Click the **Chart Icon** 📊 next to an existing homework.
    *   View the "Student Results" table.

### User 2: The Student
**Credentials**: `rayen@student.com` / `rayenrayen`

1.  **Customize**:
    *   Click **Settings**. Change Learning Style to "Auditory".
    *   Update Bio.
2.  **MindSpace Chat (The "Wow" Factor)**:
    *   Go to **MindSpace** tab.
    *   Type: *"I am feeling really anxious about the math exam."*
    *   **Observe**: The AI detects **"Anxious"** (Fear) and replies with calming, validating advice rather than a generic answer.
    *   Type: *"I finally understood the concept!"*
    *   **Observe**: The AI detects **"Happy"** (Joy) and celebrates with you.
3.  **Pomodoro**:
    *   Click the **Timer** in the top navbar. Start a 25-minute focus session.

## 📦 API Endpoints Added
- `GET/PUT /api/v1/students/me` (Profile + Bio)
- `PUT /api/v1/teacher/profile` (Teacher Update)
- `DELETE /api/v1/extras/{type}/{id}` (Content Removal)
- `GET /api/v1/teacher/homework/{id}/stats` (Quiz Analytics)
