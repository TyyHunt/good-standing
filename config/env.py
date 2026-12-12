from pydantic import PostgresDsn
from pydantic_settings import BaseSettings, SettingsConfigDict


class Env(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    secret_key: str
    allowed_hosts: list[str] = []
    debug: bool = False
    database_url: PostgresDsn
    secure_ssl_redirect: bool = True
    session_cookie_secure: bool = True
    csrf_cookie_secure: bool = True
    commit_sha: str = "unknown"
    signup_open: bool = False
    demo_enabled: bool = False
    reminders_send_enabled: bool = False
    reminder_every_seconds: int = 0
    rate_limits: dict[str, str] = {}
    email_host: str = "localhost"
    email_port: int = 25
    celery_broker_url: str = "redis://localhost:6379/0"


env = Env()
