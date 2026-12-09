"""All settings are read from environment variables (the .env file)."""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError(
        "SECRET_KEY is missing. Copy .env.example to .env (inside the backend "
        "folder) and set SECRET_KEY in it."
    )

APP_ENV = os.getenv("APP_ENV", "development").strip().lower()
if APP_ENV not in {"development", "production"}:
    raise RuntimeError("APP_ENV must be 'development' or 'production'.")
if APP_ENV == "production" and len(SECRET_KEY.encode("utf-8")) < 32:
    raise RuntimeError("Production SECRET_KEY must be at least 32 bytes long.")

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
if not 1 <= ACCESS_TOKEN_EXPIRE_MINUTES <= 1440:
    raise RuntimeError("ACCESS_TOKEN_EXPIRE_MINUTES must be between 1 and 1440.")
SIGNUP_KEY = os.getenv("SIGNUP_KEY", "")
if APP_ENV == "production" and len(SIGNUP_KEY.encode("utf-8")) < 24:
    raise RuntimeError("Production SIGNUP_KEY must be at least 24 bytes long.")

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'app.db').as_posix()}")
if APP_ENV == "production" and DATABASE_URL.startswith("sqlite"):
    raise RuntimeError("Production must use a server database; SQLite is for local development.")

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).strip()
CORS_ORIGINS = ["*"] if _origins == "*" else [o.strip() for o in _origins.split(",") if o.strip()]
if APP_ENV == "production" and "*" in CORS_ORIGINS:
    raise RuntimeError("CORS_ORIGINS cannot be '*' in production.")
