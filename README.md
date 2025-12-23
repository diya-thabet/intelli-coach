# IntelliCoach - The Adaptive AI Pedagogical Assistant 🚀🇹🇳

IntelliCoach is an award-winning Hackathon project that solves the "One-Size-Fits-All" problem in education. It uses an adaptive AI Brain (`Llama-3.2`) that detects student learning styles and emotions in real-time, adjusting its teaching method instantly.

## 🌟 The "Wow" Features
1.  **Adaptive AI**: Changes its persona (Visual, Kinesthetic, Auditory) based on who is asking.
2.  **Emotional Intelligence**: Detects "Frustration" vs "Confidence" to adjust difficulty.
3.  **Global Class Chat**: Live chat for "Math 101" students.
4.  **Teacher Super-Dashboard**: Predicts Dropout Risk and Auto-Grades Homeworks.
5.  **Premium UI**: Glassmorphism/Neon "Void" aesthetic.

## 🚀 Quick Start

### 1. Run the Backend (Doctor)
The backend manages the brain, database, and auth.
```bash
cd backend
pip install -r requirements.txt
python3 seed.py  # Creates Dhia, Rayen, and Taha
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Run the Frontend (App)
The beautiful interface.
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

## 🎮 Demo Credentials

### 👨‍🏫 Teacher
*   **Email**: `dhia@teacher.com`
*   **Password**: `dhiadhia`
*   *Role: Math Teacher*

### 👨‍🎓 Student 1 (Visual)
*   **Email**: `rayen@student.com`
*   **Password**: `rayenrayen`
*   *Role: Student (Math 1)*

### 👨‍🎓 Student 2 (Kinesthetic)
*   **Email**: `taha@student.com`
*   **Password**: `tahataha`
*   *Role: Student (Math 1)*

## 🛠 Tech Stack
-   **Backend**: FastAPI, SQLAlchemy, Hugging Face (Llama 3.2).
-   **Frontend**: React (Vite), TailwindCSS, Framer Motion.
-   **Auth**: Plain Text (Demo Mode).
