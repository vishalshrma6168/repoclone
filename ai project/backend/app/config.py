from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "CampusAI"
    environment: str = "development"
    secret_key: str = "unsafe-development-secret-change-me"
    access_token_minutes: int = 30
    database_url: str = "sqlite:///./campus.db"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    seed_admin_email: str = ""
    seed_admin_password: str = ""
    upload_dir: str = "uploads"
    max_upload_mb: int = 10
    llm_api_key: str = ""
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", case_sensitive=False)

    @property
    def allowed_origins(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


settings = Settings()
