from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'guilenor.db').as_posix()}")

_raw_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
)
CORS_ORIGINS = [origin.strip() for origin in _raw_origins.split(",") if origin.strip()]

APP_ENV = os.getenv("ENV", "development").strip().lower()
MAX_UPLOAD_BYTES = 15 * 1024 * 1024  # 15 MB
MAX_IMAGE_DIMENSION = 8192
UPLOAD_CHUNK_BYTES = 64 * 1024  # 64 KB
GM_API_KEY = os.getenv("GM_API_KEY", "").strip()
AUTH_SECRET = os.getenv("AUTH_SECRET", "").strip()
SESSION_COOKIE_NAME = "guilenor_gm_session"
SESSION_TTL_SECONDS = int(os.getenv("SESSION_TTL_SECONDS", str(60 * 60 * 24)))  # 24h
RATE_LIMIT_UPLOADS_PER_MIN = int(os.getenv("RATE_LIMIT_UPLOADS_PER_MIN", "30"))
RATE_LIMIT_MUTATIONS_PER_MIN = int(os.getenv("RATE_LIMIT_MUTATIONS_PER_MIN", "120"))
RATE_LIMIT_LOGIN_PER_MIN = int(os.getenv("RATE_LIMIT_LOGIN_PER_MIN", "10"))
WS_MAX_CONNECTIONS_PER_ROOM = int(os.getenv("WS_MAX_CONNECTIONS_PER_ROOM", "25"))
WS_SEND_TIMEOUT_SECONDS = float(os.getenv("WS_SEND_TIMEOUT_SECONDS", "2.0"))
def _normalize_supabase_url(raw: str) -> str:
    # Aceita que o valor seja a URL do projeto ("https://xxx.supabase.co") mesmo que
    # tenha sido copiada com sufixos de API ("/rest/v1", "/storage/v1", ou ambos).
    url = raw.strip().rstrip("/")
    changed = True
    while changed:
        changed = False
        for suffix in ("/rest/v1", "/storage/v1"):
            if url.lower().endswith(suffix):
                url = url[: -len(suffix)].rstrip("/")
                changed = True
    return url


SUPABASE_URL = _normalize_supabase_url(os.getenv("SUPABASE_URL", ""))
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
SUPABASE_STORAGE_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "tabletop-assets").strip()
ALLOWED_IMAGE_TYPES = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
}
