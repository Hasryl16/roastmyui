from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_key: str = ""
    ollama_url: str = "http://localhost:11434"
    ollama_model: str = "kimi-k2.5:cloud"
    max_file_size_mb: int = 10

    class Config:
        env_file = ".env"


settings = Settings()
