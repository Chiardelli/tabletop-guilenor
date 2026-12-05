import logging
import httpx

from app import config

logger = logging.getLogger(__name__)


def is_supabase_storage_configured() -> bool:
    return bool(config.SUPABASE_URL and config.SUPABASE_SERVICE_ROLE_KEY and config.SUPABASE_STORAGE_BUCKET)


def store_uploaded_image(filename: str, category: str, mime_type: str, data: bytes) -> str:
    """Persiste a imagem no Supabase Storage (se configurado) ou no disco local."""
    if is_supabase_storage_configured():
        base_url = config.SUPABASE_URL.rstrip("/")
        bucket = config.SUPABASE_STORAGE_BUCKET.strip("/")
        object_path = f"{category}/{filename}"
        upload_url = f"{base_url}/storage/v1/object/{bucket}/{object_path}"
        headers = {
            "Authorization": f"Bearer {config.SUPABASE_SERVICE_ROLE_KEY}",
            "apikey": config.SUPABASE_SERVICE_ROLE_KEY,
            "Content-Type": mime_type,
            "x-upsert": "true",
            "cache-control": "31536000",
        }
        with httpx.Client(timeout=30.0) as client:
            response = client.post(upload_url, content=data, headers=headers)
            if response.status_code >= 400:
                detail = response.text[:240].strip()
                logger.error(
                    "Erro Supabase Storage (%s) em %s: %s",
                    response.status_code,
                    upload_url,
                    detail,
                )
                raise RuntimeError(
                    f"Falha ao enviar imagem para Supabase Storage (HTTP {response.status_code}): {detail}"
                )
        return f"{base_url}/storage/v1/object/public/{bucket}/{object_path}"

    if config.APP_ENV == "production":
        logger.warning("SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes em producao; salvando em disco efemero.")

    dest = config.UPLOAD_DIR / filename
    dest.write_bytes(data)
    return f"/uploads/{filename}"
