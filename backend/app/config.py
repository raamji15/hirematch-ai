from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://hirematch:hirematch@localhost:5432/hirematch"
    secret_key: str = "change-me-in-production-use-openssl-rand"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7
    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    cors_origins: str = "http://localhost:3000"
    upload_dir: str = "uploads"

    class Config:
        env_file = ".env"


settings = Settings()
