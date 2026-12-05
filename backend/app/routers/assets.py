import asyncio
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES, UPLOAD_CHUNK_BYTES
from app.database import SessionLocal, get_db
from app.models import UploadedAsset
from app.schemas import AssetDeleteIn, UploadedAssetOut
from app.security import has_valid_image_signature, rate_limit_uploads, require_gm_auth
from app.storage import delete_stored_image, store_uploaded_image

router = APIRouter(prefix="/api/assets", tags=["assets"])

ALLOWED_CATEGORIES = {"token", "monster", "map", "scene"}


@router.get("", response_model=list[UploadedAssetOut], dependencies=[Depends(require_gm_auth)])
def list_assets(db: Session = Depends(get_db)):
    rows = db.scalars(
        select(UploadedAsset).order_by(UploadedAsset.created_at.desc())
    ).all()
    return list(rows)


def _save_asset_to_disk_and_db(
    asset_id: str,
    filename: str,
    original_name: str,
    category: str,
    mime: str,
    data: bytes,
) -> UploadedAssetOut:
    public_url = store_uploaded_image(filename, category, mime, data)

    db = SessionLocal()
    try:
        record = UploadedAsset(
            id=asset_id,
            original_name=original_name,
            filename=filename,
            category=category,
            mime_type=mime,
            size_bytes=len(data),
            url=public_url,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return UploadedAssetOut.model_validate(record)
    finally:
        db.close()


@router.post(
    "/upload",
    response_model=UploadedAssetOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_gm_auth), Depends(rate_limit_uploads)],
)
async def upload_asset(
    file: UploadFile = File(...),
    category: str = Form("token"),
):
    if category not in ALLOWED_CATEGORIES:
        raise HTTPException(status_code=400, detail="Categoria inválida.")

    mime = (file.content_type or "").lower()
    if mime not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Formato não suportado. Envie PNG, JPG, WebP ou GIF.",
        )

    chunks = bytearray()
    while True:
        chunk = await file.read(UPLOAD_CHUNK_BYTES)
        if not chunk:
            break
        chunks.extend(chunk)
        if len(chunks) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="A imagem excede o limite de 15 MB.")

    data = bytes(chunks)
    if not data:
        raise HTTPException(status_code=400, detail="Arquivo vazio.")
    if not has_valid_image_signature(data, mime):
        raise HTTPException(
            status_code=400,
            detail="O conteúdo do arquivo não corresponde ao formato de imagem informado.",
        )

    asset_id = uuid.uuid4().hex
    ext = ALLOWED_IMAGE_TYPES[mime]
    filename = f"{asset_id}{ext}"
    original_name = (file.filename or f"upload{ext}")[:180]
    try:
        return await asyncio.to_thread(
            _save_asset_to_disk_and_db,
            asset_id,
            filename,
            original_name,
            category,
            mime,
            data,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/delete-by-url", dependencies=[Depends(require_gm_auth)])
def delete_asset_by_url(payload: AssetDeleteIn, db: Session = Depends(get_db)):
    """Remove o arquivo do Storage/disco e o registro no banco (limpeza de órfãos)."""
    deleted = delete_stored_image(payload.url)
    if deleted:
        row = db.scalar(select(UploadedAsset).where(UploadedAsset.url == payload.url))
        if row:
            db.delete(row)
            db.commit()
    return {"deleted": deleted}
