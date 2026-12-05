from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field


class CampaignStateSchema(BaseModel):
    model_config = ConfigDict(extra="allow")

    theme: str = "lava"
    mode: Literal["combat", "scene"] = "combat"
    curtain: bool = False
    round: int = Field(default=1, ge=1)
    activeTurnIndex: int = Field(default=0, ge=0)
    gridCols: int = Field(default=18, ge=6, le=60)
    gridOpacity: int = Field(default=35, ge=0, le=100)
    maps: list[dict[str, Any]] = Field(default_factory=list, max_length=200)
    scenes: list[dict[str, Any]] = Field(default_factory=list, max_length=200)
    libraryTokens: list[dict[str, Any]] = Field(default_factory=list, max_length=500)
    boardTokens: list[dict[str, Any]] = Field(default_factory=list, max_length=300)
    turnOrder: list[dict[str, Any]] = Field(default_factory=list, max_length=300)
    drawings: list[dict[str, Any]] = Field(default_factory=list, max_length=1500)


class WsTokenDragMsg(BaseModel):
    type: Literal["TOKEN_DRAG"]
    tokenId: str = Field(min_length=1, max_length=120)
    x: float = Field(ge=0, le=100)
    y: float = Field(ge=0, le=100)
    dragging: bool = True


class WsBurstMsg(BaseModel):
    type: Literal["BURST"]
    burstType: Literal["damage", "fireball", "arcane", "heal", "ping"]
    x: float = Field(ge=0, le=100)
    y: float = Field(ge=0, le=100)


class WsTurnAnnounceMsg(BaseModel):
    type: Literal["TURN_ANNOUNCE"]
    name: str = Field(min_length=1, max_length=160)


class WsDrawLiveMsg(BaseModel):
    type: Literal["DRAW_LIVE"]
    phase: Literal["start", "point", "end"]
    stroke: dict[str, Any] | None = None
    strokeId: str | None = Field(default=None, max_length=120)
    point: list[float] | None = Field(default=None, min_length=2, max_length=2)


class SessionSummaryOut(BaseModel):
    id: str
    name: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class SessionDetailOut(BaseModel):
    id: str
    name: str
    state: dict[str, Any]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SessionCreateIn(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    state: CampaignStateSchema | None = None


class SessionStateUpdateIn(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=140)
    state: CampaignStateSchema
    extra_event: dict[str, Any] | None = None


class UploadedAssetOut(BaseModel):
    id: str
    original_name: str
    category: str
    mime_type: str
    size_bytes: int
    url: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AssetDeleteIn(BaseModel):
    url: str = Field(min_length=1, max_length=500)
