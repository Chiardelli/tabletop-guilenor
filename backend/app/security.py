import base64
from collections import defaultdict, deque
from copy import deepcopy
import hashlib
import hmac
import json
import secrets
import struct
import time
from typing import Any
from fastapi import Cookie, Header, HTTPException, Request, status

from app import config

_EPHEMERAL_SECRET = secrets.token_urlsafe(32)


def _signing_secret() -> bytes:
    secret = config.AUTH_SECRET or config.GM_API_KEY or _EPHEMERAL_SECRET
    return secret.encode("utf-8")


def is_auth_required() -> bool:
    return bool(config.GM_API_KEY)


def validate_production_config() -> None:
    if config.APP_ENV == "production" and not config.GM_API_KEY:
        raise RuntimeError(
            "ENV=production exige GM_API_KEY definida para proteger o acesso do Mestre."
        )


def is_valid_gm_key(provided: str | None) -> bool:
    expected = config.GM_API_KEY
    if not expected:
        return config.APP_ENV != "production"
    if not provided:
        return False
    return hmac.compare_digest(provided.strip(), expected)


def create_gm_session_token() -> str:
    payload = {"role": "gm", "exp": int(time.time()) + config.SESSION_TTL_SECONDS}
    body = base64.urlsafe_b64encode(json.dumps(payload, separators=(",", ":")).encode("utf-8")).decode("ascii")
    sig = hmac.new(_signing_secret(), body.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{body}.{sig}"


def verify_gm_session_token(token: str | None) -> bool:
    if not token or "." not in token:
        return False
    body, sig = token.rsplit(".", 1)
    expected_sig = hmac.new(_signing_secret(), body.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return False
    try:
        padded = body + "=" * (-len(body) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        return payload.get("role") == "gm" and int(payload.get("exp", 0)) > int(time.time())
    except Exception:
        return False


def _extract_gm_key(authorization: str | None, x_gm_key: str | None) -> str:
    if x_gm_key:
        return x_gm_key.strip()
    if authorization and authorization.lower().startswith("bearer "):
        return authorization[7:].strip()
    return ""


def is_gm_authenticated(
    authorization: str | None = None,
    x_gm_key: str | None = None,
    session_cookie: str | None = None,
) -> bool:
    if not is_auth_required():
        return config.APP_ENV != "production"
    if verify_gm_session_token(session_cookie):
        return True
    provided = _extract_gm_key(authorization, x_gm_key)
    return is_valid_gm_key(provided)


def require_gm_auth(
    authorization: str | None = Header(default=None),
    x_gm_key: str | None = Header(default=None, alias="X-GM-Key"),
    session_cookie: str | None = Cookie(default=None, alias=config.SESSION_COOKIE_NAME),
) -> None:
    if not is_gm_authenticated(authorization, x_gm_key, session_cookie):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acesso restrito ao Mestre. Faça login para continuar.",
        )


def optional_is_gm(
    authorization: str | None = Header(default=None),
    x_gm_key: str | None = Header(default=None, alias="X-GM-Key"),
    session_cookie: str | None = Cookie(default=None, alias=config.SESSION_COOKIE_NAME),
) -> bool:
    return is_gm_authenticated(authorization, x_gm_key, session_cookie)


def sanitize_state_for_player(state: dict[str, Any]) -> dict[str, Any]:
    """Remove tokens ocultos (emboscada) antes de enviar o estado aos jogadores."""
    filtered = deepcopy(state)
    board_tokens = filtered.get("boardTokens")
    if isinstance(board_tokens, list):
        hidden_ids = {t.get("id") for t in board_tokens if isinstance(t, dict) and t.get("hidden")}
        if hidden_ids:
            filtered["boardTokens"] = [
                t for t in board_tokens if not (isinstance(t, dict) and t.get("hidden"))
            ]
            turn_order = filtered.get("turnOrder")
            if isinstance(turn_order, list):
                filtered["turnOrder"] = [
                    e for e in turn_order if not (isinstance(e, dict) and e.get("tokenId") in hidden_ids)
                ]
            if filtered.get("selectedTokenId") in hidden_ids:
                filtered["selectedTokenId"] = None
    return filtered


def _extract_image_dimensions(data: bytes, mime_type: str) -> tuple[int, int] | None:
    if mime_type == "image/png" and len(data) >= 24:
        w, h = struct.unpack(">II", data[16:24])
        return w, h
    if mime_type == "image/gif" and len(data) >= 10:
        w, h = struct.unpack("<HH", data[6:10])
        return w, h
    if mime_type == "image/webp" and len(data) >= 30:
        chunk = data[12:16]
        if chunk == b"VP8X":
            w = 1 + int.from_bytes(data[24:27], "little")
            h = 1 + int.from_bytes(data[27:30], "little")
            return w, h
        if chunk == b"VP8 " and len(data) >= 30:
            w, h = struct.unpack("<HH", data[26:30])
            return w & 0x3FFF, h & 0x3FFF
        if chunk == b"VP8L" and len(data) >= 25:
            bits = int.from_bytes(data[21:25], "little")
            return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    if mime_type == "image/jpeg":
        idx = 2
        length = len(data)
        while idx + 9 < length:
            if data[idx] != 0xFF:
                idx += 1
                continue
            marker = data[idx + 1]
            idx += 2
            if marker in {0xD8, 0xD9, 0x01} or 0xD0 <= marker <= 0xD7:
                continue
            if idx + 2 > length:
                break
            seg_len = struct.unpack(">H", data[idx : idx + 2])[0]
            if marker in {0xC0, 0xC1, 0xC2} and idx + 7 <= length:
                h, w = struct.unpack(">HH", data[idx + 3 : idx + 7])
                return w, h
            if seg_len < 2:
                break
            idx += seg_len
    return None


def has_valid_image_signature(data: bytes, mime_type: str) -> bool:
    if mime_type == "image/png":
        valid_sig = data.startswith(b"\x89PNG\r\n\x1a\n")
    elif mime_type == "image/jpeg":
        valid_sig = data.startswith(b"\xff\xd8\xff")
    elif mime_type == "image/gif":
        valid_sig = data.startswith((b"GIF87a", b"GIF89a"))
    elif mime_type == "image/webp":
        valid_sig = len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    else:
        return False

    if not valid_sig:
        return False

    dims = _extract_image_dimensions(data, mime_type)
    if dims is not None:
        w, h = dims
        if w <= 0 or h <= 0 or w > config.MAX_IMAGE_DIMENSION or h > config.MAX_IMAGE_DIMENSION:
            return False
    return True


class SlidingWindowRateLimiter:
    """Rate limiter leve em memória (janela deslizante de 60s por IP + bucket)."""

    def __init__(self, window_seconds: int = 60) -> None:
        self._window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int) -> None:
        if limit <= 0:
            return
        now = time.monotonic()
        cutoff = now - self._window
        bucket = self._hits[key]
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Muitas requisições em pouco tempo. Aguarde alguns segundos.",
            )
        bucket.append(now)

    def reset(self) -> None:
        self._hits.clear()


rate_limiter = SlidingWindowRateLimiter()


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit_uploads(request: Request) -> None:
    rate_limiter.check(f"upload:{_client_ip(request)}", config.RATE_LIMIT_UPLOADS_PER_MIN)


def rate_limit_mutations(request: Request) -> None:
    rate_limiter.check(f"mutate:{_client_ip(request)}", config.RATE_LIMIT_MUTATIONS_PER_MIN)


def rate_limit_login(request: Request) -> None:
    rate_limiter.check(f"login:{_client_ip(request)}", config.RATE_LIMIT_LOGIN_PER_MIN)
