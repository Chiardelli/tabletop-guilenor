import asyncio
import re
import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_db
from app.models import CampaignSession
from app.realtime import realtime_manager
from app.schemas import (
    SessionCreateIn,
    SessionDetailOut,
    SessionStateUpdateIn,
    SessionSummaryOut,
)
from app.seed import DEFAULT_SESSION_ID, build_default_state, ensure_default_session, get_session_or_default
from app.security import optional_is_gm, rate_limit_mutations, require_gm_auth, sanitize_state_for_player

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


def _slugify(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:48] or "sessao"
    return f"{base}-{uuid.uuid4().hex[:6]}"


@router.get("", response_model=list[SessionSummaryOut], dependencies=[Depends(require_gm_auth)])
def list_sessions(db: Session = Depends(get_db)):
    ensure_default_session(db)
    rows = db.scalars(
        select(CampaignSession).order_by(CampaignSession.updated_at.desc())
    ).all()
    return list(rows)


@router.post(
    "",
    response_model=SessionDetailOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_gm_auth), Depends(rate_limit_mutations)],
)
def create_session(payload: SessionCreateIn, db: Session = Depends(get_db)):
    session = CampaignSession(
        id=_slugify(payload.name),
        name=payload.name.strip(),
        state=payload.state.model_dump() if payload.state is not None else build_default_state(),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


@router.get("/{session_id}", response_model=SessionDetailOut)
def get_session(
    session_id: str,
    is_gm: bool = Depends(optional_is_gm),
    db: Session = Depends(get_db),
):
    session = get_session_or_default(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Sessão não encontrada.")
    if is_gm:
        return session
    return SessionDetailOut(
        id=session.id,
        name=session.name,
        state=sanitize_state_for_player(session.state),
        created_at=session.created_at,
        updated_at=session.updated_at,
    )


def _persist_session_state(
    session_id: str,
    name: str | None,
    state: dict,
) -> SessionDetailOut | None:
    db = SessionLocal()
    try:
        session = get_session_or_default(db, session_id)
        if not session:
            return None
        if name:
            session.name = name.strip()
        session.state = state
        db.commit()
        db.refresh(session)
        return SessionDetailOut.model_validate(session)
    finally:
        db.close()


def _reset_session_state(session_id: str) -> SessionDetailOut | None:
    db = SessionLocal()
    try:
        session = db.get(CampaignSession, session_id)
        if not session:
            return None
        session.state = build_default_state()
        db.commit()
        db.refresh(session)
        return SessionDetailOut.model_validate(session)
    finally:
        db.close()


@router.put(
    "/{session_id}/state",
    response_model=SessionDetailOut,
    dependencies=[Depends(require_gm_auth), Depends(rate_limit_mutations)],
)
async def update_session_state(
    session_id: str,
    payload: SessionStateUpdateIn,
):
    updated = await asyncio.to_thread(
        _persist_session_state,
        session_id,
        payload.name,
        payload.state.model_dump(),
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Sessão não encontrada.")

    await realtime_manager.broadcast_state(
        session_id,
        updated.state,
        payload.extra_event,
    )
    return updated


@router.post(
    "/{session_id}/reset",
    response_model=SessionDetailOut,
    dependencies=[Depends(require_gm_auth), Depends(rate_limit_mutations)],
)
async def reset_session(session_id: str):
    updated = await asyncio.to_thread(_reset_session_state, session_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Sessão não encontrada.")

    await realtime_manager.broadcast_state(session_id, updated.state, None)
    return updated


@router.delete(
    "/{session_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_gm_auth), Depends(rate_limit_mutations)],
)
def delete_session(session_id: str, db: Session = Depends(get_db)):
    if session_id == DEFAULT_SESSION_ID:
        raise HTTPException(status_code=400, detail="A campanha principal de Guilenor não pode ser excluída.")

    session = db.get(CampaignSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Sessão não encontrada.")

    db.delete(session)
    db.commit()
