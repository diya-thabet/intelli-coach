from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "IntelliCoach API"
    API_V1_STR: str = "/api/v1"
    # Updated with user provided key for Hackathon
    HUGGINGFACE_API_KEY: str = ""
    LLM_MODEL_ID: str = "meta-llama/Llama-3.2-3B-Instruct"
    DATABASE_URL: str = "sqlite:///./intellicoach.db"

    class Config:
        env_file = ".env"

settings = Settings()
