import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Autonomous Multi-Agent AI Digital Twin Platform"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    
    # DB URL: Use PostgreSQL from environment, fallback to local SQLite for easier direct execution
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite:///./digital_twin.db"
    )
    
    # Redis URL: Fallback to local
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # LLM keys (optional)
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    
    class Config:
        case_sensitive = True

settings = Settings()
