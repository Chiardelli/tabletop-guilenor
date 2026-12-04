import asyncio
from collections import defaultdict
from dataclasses import dataclass
from typing import Any
from fastapi import WebSocket

from app import config
from app.security import sanitize_state_for_player


@dataclass
class ClientConnection:
    websocket: WebSocket
    role: str  # "gm" | "player"


class RealtimeManager:
    """Gerencia conexoes WebSocket por sessao para sincronizar Mestre e Jogadores."""

    def __init__(self) -> None:
        self._rooms: dict[str, list[ClientConnection]] = defaultdict(list)

    def room_size(self, session_id: str) -> int:
        return len(self._rooms.get(session_id, []))

    async def connect(self, session_id: str, websocket: WebSocket, role: str = "player") -> ClientConnection | None:
        if self.room_size(session_id) >= config.WS_MAX_CONNECTIONS_PER_ROOM:
            await websocket.close(code=1008, reason="Limite de conexões da sala atingido.")
            return None
        await websocket.accept()
        conn = ClientConnection(websocket=websocket, role=role)
        self._rooms[session_id].append(conn)
        await self.broadcast_peer_status(session_id)
        return conn

    async def disconnect(self, session_id: str, conn: ClientConnection) -> None:
        room = self._rooms.get(session_id)
        if not room:
            return
        if conn in room:
            room.remove(conn)
        if not room:
            self._rooms.pop(session_id, None)
        else:
            await self.broadcast_peer_status(session_id)

    def count_players(self, session_id: str) -> int:
        return sum(1 for c in self._rooms.get(session_id, []) if c.role == "player")

    async def broadcast_peer_status(self, session_id: str) -> None:
        await self.broadcast(
            session_id,
            {
                "type": "PEER_STATUS",
                "playersConnected": self.count_players(session_id),
            },
        )

    async def _send_with_timeout(
        self,
        conn: ClientConnection,
        payload: dict[str, Any],
    ) -> ClientConnection | None:
        try:
            await asyncio.wait_for(
                conn.websocket.send_json(payload),
                timeout=config.WS_SEND_TIMEOUT_SECONDS,
            )
            return None
        except Exception:
            return conn

    async def _dispatch_parallel(
        self,
        session_id: str,
        deliveries: list[tuple[ClientConnection, dict[str, Any]]],
    ) -> None:
        if not deliveries:
            return
        results = await asyncio.gather(
            *(self._send_with_timeout(conn, payload) for conn, payload in deliveries)
        )
        for conn in results:
            if conn is not None:
                await self.disconnect(session_id, conn)

    async def broadcast_state(
        self,
        session_id: str,
        state: dict[str, Any],
        extra_event: dict[str, Any] | None = None,
        *,
        exclude: WebSocket | None = None,
    ) -> None:
        room = list(self._rooms.get(session_id, []))
        if not room:
            return

        gm_payload = {"type": "STATE_SYNC", "state": state, "extraEvent": extra_event}
        player_payload: dict[str, Any] | None = None
        deliveries: list[tuple[ClientConnection, dict[str, Any]]] = []

        for conn in room:
            if exclude is not None and conn.websocket is exclude:
                continue
            if conn.role == "gm":
                deliveries.append((conn, gm_payload))
            else:
                if player_payload is None:
                    player_payload = {
                        "type": "STATE_SYNC",
                        "state": sanitize_state_for_player(state),
                        "extraEvent": extra_event,
                    }
                deliveries.append((conn, player_payload))

        await self._dispatch_parallel(session_id, deliveries)

    async def broadcast(
        self,
        session_id: str,
        payload: dict[str, Any],
        *,
        exclude: WebSocket | None = None,
    ) -> None:
        room = list(self._rooms.get(session_id, []))
        deliveries = [
            (conn, payload)
            for conn in room
            if exclude is None or conn.websocket is not exclude
        ]
        await self._dispatch_parallel(session_id, deliveries)


realtime_manager = RealtimeManager()
