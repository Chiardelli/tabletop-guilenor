import asyncio
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import ValidationError

from app import config
from app.database import SessionLocal
from app.realtime import realtime_manager
from app.schemas import (
    CampaignStateSchema,
    WsBurstMsg,
    WsDrawLiveMsg,
    WsTokenDragMsg,
    WsTurnAnnounceMsg,
)
from app.security import is_gm_authenticated, sanitize_state_for_player
from app.seed import get_session_or_default

logger = logging.getLogger(__name__)
router = APIRouter(tags=["websocket"])


def _load_session_state(session_id: str) -> dict | None:
    db = SessionLocal()
    try:
        row = get_session_or_default(db, session_id)
        return row.state if row else None
    finally:
        db.close()


def _is_origin_allowed(websocket: WebSocket) -> bool:
    origin = websocket.headers.get("origin")
    if not origin:
        return True
    return origin in config.CORS_ORIGINS


@router.websocket("/ws/{session_id}")
async def session_websocket(websocket: WebSocket, session_id: str, role: str = "player"):
    if not _is_origin_allowed(websocket):
        await websocket.close(code=1008, reason="Origem não permitida.")
        return

    safe_role = "gm" if role == "gm" else "player"
    if safe_role == "gm":
        cookie_token = websocket.cookies.get(config.SESSION_COOKIE_NAME)
        x_gm_key = websocket.headers.get("x-gm-key")
        auth_header = websocket.headers.get("authorization")
        if not is_gm_authenticated(auth_header, x_gm_key, cookie_token):
            await websocket.close(code=1008, reason="Credencial do Mestre inválida.")
            return

    conn = await realtime_manager.connect(session_id, websocket, role=safe_role)
    if conn is None:
        return

    # Envia o estado atual para jogadores assim que conectam (o GM carrega via GET /api/sessions)
    if conn.role != "gm":
        current_state = await asyncio.to_thread(_load_session_state, session_id)
        if current_state is not None:
            out_state = sanitize_state_for_player(current_state)
            await websocket.send_json({"type": "STATE_SYNC", "state": out_state, "extraEvent": None})

    try:
        while True:
            msg = await websocket.receive_json()
            if not isinstance(msg, dict):
                continue

            msg_type = msg.get("type")
            if msg_type == "REQUEST_SYNC":
                latest = await asyncio.to_thread(_load_session_state, session_id)
                if latest is not None:
                    out_state = latest if conn.role == "gm" else sanitize_state_for_player(latest)
                    await websocket.send_json({"type": "STATE_SYNC", "state": out_state, "extraEvent": None})
                continue

            # Apenas o Mestre autenticado pode transmitir alterações de estado/efeitos
            if conn.role != "gm":
                continue

            try:
                if msg_type == "STATE_SYNC":
                    validated = CampaignStateSchema.model_validate(msg.get("state")).model_dump()
                    await realtime_manager.broadcast_state(
                        session_id,
                        validated,
                        msg.get("extraEvent"),
                        exclude=websocket,
                    )
                elif msg_type == "TOKEN_DRAG":
                    validated = WsTokenDragMsg.model_validate(msg).model_dump()
                    await realtime_manager.broadcast(session_id, validated, exclude=websocket)
                elif msg_type == "BURST":
                    validated = WsBurstMsg.model_validate(msg).model_dump()
                    await realtime_manager.broadcast(session_id, validated, exclude=websocket)
                elif msg_type == "DRAW_LIVE":
                    validated = WsDrawLiveMsg.model_validate(msg).model_dump(exclude_none=True)
                    await realtime_manager.broadcast(session_id, validated, exclude=websocket)
                elif msg_type == "TURN_ANNOUNCE":
                    validated = WsTurnAnnounceMsg.model_validate(msg).model_dump()
                    await realtime_manager.broadcast(session_id, validated, exclude=websocket)
            except ValidationError:
                continue
    except WebSocketDisconnect:
        await realtime_manager.disconnect(session_id, conn)
    except Exception:
        logger.exception("Erro inesperado no WebSocket da sessao %s", session_id)
        await realtime_manager.disconnect(session_id, conn)
