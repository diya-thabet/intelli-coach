FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Set default env vars for robustness
ENV DATABASE_URL="sqlite:///./intellicoach.db"
ENV PYTHONPATH=/app

# Run usage: docker build -t intellicoach-backend . && docker run -p 8000:8000 intellicoach-backend
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
