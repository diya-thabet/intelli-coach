# IntelliCoach: AI-Powered Student Success Platform 🎓✨

**Project Report & Feature Documentation**

## 1. Executive Summary
IntelliCoach is a comprehensive educational platform designed to prevent student dropout and enhance learning through **Real-Time Analytics**, **Psychological Support**, and **Adaptive AI Training**. By leveraging **FastAPI**, **React**, and **Hugging Face Transformers**, it provides a "Jury-Ready" solution for modern ed-tech needs.

---

## 2. Key Features Implemented

### 🧠 MindSpace: Adaptive Intelligence
*   **Adaptive Quizzes**: Generates personalized math quizzes (Beginner/Intermediate/Advanced) based on student performance.
    *   *Logic*: New students (Status 0) get Beginner questions (Power Rule derivatives). High performers get Advanced calculus.
    *   *AI Model*: Powered by `Mistral-7B-Instruct`.
    *   *Fallback*: Robust handling ensuring "No Data" states default to "Derivatives/Integrals".
*   **Psychological Sanctuary**: A private, safe chat space for students to express emotions, completely hidden from teachers.

### 📊 Real-Time Analytics Engine
*   **Evidence-Based Metrics**: Replaced mock data with SQL aggregations of `Submission` and `ChatSession` data.
*   **Engagement Tracking**: Calculates "Active Days" in the last week to detect dropouts early.
*   **Qualitative Analysis**: Uses LLM to read chat logs and identify "Confusion Points" (e.g., "Student struggles with Chain Rule").

### 🔮 AI Success Predictor
*   **Context-Aware Forecasting**: Predicts final grades based on:
    *   Current weighted average (50%)
    *   Study effort (Active hours) (30%)
    *   Trend trajectory (Improving ↗️ vs Declining ↘️) (20%)
*   **Actionable Tips**: "Studying 15 more mins = +5% grade."

### 💎 Crystal UI (Light/Dark Mode)
*   **Premium Aesthetics**: Implemented a "Glassmorphism" design system with teal/emerald gradients.
*   **Theme Continuity**: Fully responsive dark/light mode switching using CSS variables.

---

## 3. Technical Architecture

### Backend Stack
*   **Framework**: FastAPI (Async Python)
*   **Database**: SQLite (SQLAlchemy ORM)
*   **AI Services**:
    *   `LLMService`: Wraps Hugging Face Inference API.
    *   `MLService`: Custom linear regression model for success prediction.
    *   `AnalyticsEngine`: Async aggregator for student data.

### Frontend Stack
*   **Framework**: React (Vite)
*   **Styling**: TailwindCSS + Custom "Crystal" CSS Variables.
*   **State Management**: React Context (Auth) + Local State.
*   **Visualization**: Recharts for performance graphs.

---

## 4. Deployment Strategy
*   **Containerization**: Both Frontend and Backend are fully Dockerized.
*   **Orchestration**: Kubernetes manifests provided for scalable deployment.
*   See `DEPLOYMENT.md` for full commands.

---

## 5. Future Roadmap
*   Generic Knowledge Base expansion.
*   Voice-based AI coaching.
*   Mobile App (React Native) integration.
