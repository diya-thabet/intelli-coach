# 💻 Technology Stack

IntelliCoach is built on a modern, high-performance stack designed for real-time interaction and deep AI integration.

## 🧠 Artificial Intelligence (The Core)
- **Emotion Recognition**:
  - **Library**: `transformers` (Hugging Face)
  - **Framework**: `PyTorch`
  - **Model**: `j-hartmann/emotion-english-distilroberta-base`
  - **Function**: Runs locally to detect 7 distinct emotions with high precision (Joy, Sadness, Anger, Fear, Surprise, Disgust, Neutral).
- **Generative AI (MindSpace)**:
  - **Logic**: Custom `LLMService` architecture.
  - **Model**: `Meta-Llama-3.2-3B-Instruct` (via Inference API).
  - **Features**: Context-aware prompts based on Student Profile (Learning Style + Risk Score).

## 🔙 Backend
- **Framework**: `FastAPI` (Python 3.10+) - Chosen for high speed and native async support.
- **Database**: `SQLite` (via `SQLAlchemy` ORM) - Lightweight Relational DB for user data, chats, and analytics.
- **Data Validation**: `Pydantic` - Ensures strict type checking for all API payloads.
- **Analytics Engine**: Custom Python logic for real-time risk calculation and engagement scoring.

## 🎨 Frontend
- **Framework**: `React` (Vite) - For a blazing fast Single Page Application (SPA).
- **Styling**: `TailwindCSS` - Utility-first CSS for a custom "Void/Glassmorphism" design system.
- **Animations**: `Framer Motion` - Smooth page transitions and micro-interactions.
- **State Management**: React `Context API` (Auth and User State).
- **Icons**: `Lucide React` - Consistent and clean iconography.
- **Charts**: `Recharts` - Interactive data visualization for Teacher Analytics.

## 🚀 DevOps & Tooling
- **Package Managers**: `pip` (Backend), `npm` (Frontend).
- **Version Control**: `Git`.
- **Environment**: Linux (Fedora).
