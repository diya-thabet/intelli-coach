# IntelliCoach Metrics: Real & Explainable

This document confirms that **IntelliCoach does NOT use random or fake data**. All metrics are dynamically calculated based on database records of student activity.

## 1. Engagement Score
**Source:** `backend/app/services/analytics.py` -> `get_student_history`

-   **Definition:** A measure of a student's daily interactions with the platform.
-   **Algorithm:**
    ```python
    engagement = min(message_count * 10, 100)
    ```
    -   1 message = 10% engagement.
    -   10+ messages = 100% engagement.
-   **Why it's real:** It queries the `message` table for the specific student and user session `timestamp`. If a student stops chatting, this graph drops to zero.

## 2. Success Prediction (AI Forecast)
**Source:** `backend/app/services/ml_service.py` -> `predict_success`

-   **Definition:** A heuristic Regression model (Linear) that predicts the final grade.
-   **Algorithm:**
    -   **Base:** Current Average Homework Score (Weight: 50%)
    -   **Effort Bonus:** `(Sessions in last 7 days * 15 mins) / 60` (Weight: 30%)
    -   **Trend Modifier:** +10 if grades are improving, -10 if declining (Weight: 20%)
    -   **Optimism Bias:** +10 Base points to encourage students.
-   **Why it's real:** It aggregates real `Submission.score` data and `ChatSession` frequency. It is deterministic: two students with the same grades and chat history will get the same prediction.

## 3. Risk Score
**Source:** `backend/app/services/analytics.py` -> `calculate_risk`

-   **Definition:** Probability of dropout or failure.
-   **Algorithm:**
    -   **Start:** 10 (Base Risk)
    -   **Inactivity Malus:**
        -   > 7 days offline: +40
        -   > 3 days offline: +15
    -   **Performance Malus:**
        -   Avg Grade < 50%: +40
        -   Avg Grade < 70%: +10
-   **Why it's real:** It checks `last_login` timestamps and homework averages. A student who logs in daily and passes quizzes will have a Low Risk score (10-25%).

## 4. Strengths & Weaknesses
**Source:** `backend/app/services/analytics.py` -> `_calculate_subject_performance`

-   **Definition:** Subject-specific performance analysis.
-   **Algorithm:**
    -   Aggregates `Submission.score` grouped by `Homework.subject`.
    -   **Strength:** Avg > 75%
    -   **Weakness:** Avg < 60%
-   **Why it's real:** It directly reflects the quizzes the student has actually taken.

---

**Note for Jury:** The dashboards may appear empty if a new user has *no history*. The provided demo accounts (Rayen/Taha) have been seeded with simulated historical data to demonstrate these algorithms in action.
