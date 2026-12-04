from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import CORS_ORIGINS, UPLOAD_DIR
from app.database import SessionLocal, init_db
from app.routers import assets, auth, sessions, ws
from app.security import validate_production_config
from app.seed import ensure_default_session


@asynccontextmanager
async def lifespan(_app: FastAPI):
    validate_production_config()
    init_db()
    db = SessionLocal()
    try:
        ensure_default_session(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Tabletop — Guilenor API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    if request.url.path.startswith("/uploads/"):
        response.headers["Content-Security-Policy"] = "default-src 'none'; img-src 'self'; sandbox"
    return response


app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.include_router(auth.router)
app.include_router(sessions.router)
app.include_router(assets.router)
app.include_router(ws.router)


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "ok", "service": "tabletop-guilenor-api"}
