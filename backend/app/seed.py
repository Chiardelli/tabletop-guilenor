from copy import deepcopy
from sqlalchemy.orm import Session

from app.models import CampaignSession

DEFAULT_SESSION_ID = "guilenor"

INITIAL_GUILENOR_STATE = {
    "theme": "lava",
    "mode": "combat",
    "curtain": False,
    "curtainOpenCount": 0,
    "curtainVariant": 0,
    "curtainMsgIndex": 0,
    "activeMapId": None,
    "activeSceneId": None,
    "gridEnabled": True,
    "gridCols": 18,
    "gridOpacity": 35,
    "gridOffsetX": 0,
    "gridOffsetY": 0,
    "snapToGrid": True,
    "showTurnRail": True,
    "round": 1,
    "activeTurnIndex": 0,
    "selectedTokenId": None,
    "maps": [],
    "scenes": [],
    "libraryTokens": [],
    "boardTokens": [],
    "turnOrder": [],
}


def build_default_state() -> dict:
    return deepcopy(INITIAL_GUILENOR_STATE)


def ensure_default_session(db: Session) -> CampaignSession:
    existing = db.get(CampaignSession, DEFAULT_SESSION_ID)
    if existing:
        return existing

    session = CampaignSession(
        id=DEFAULT_SESSION_ID,
        name="Campanha de Guilenor",
        state=build_default_state(),
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def get_session_or_default(db: Session, session_id: str) -> CampaignSession | None:
    if session_id == DEFAULT_SESSION_ID:
        return ensure_default_session(db)
    return db.get(CampaignSession, session_id)
