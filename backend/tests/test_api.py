import asyncio
from fastapi.testclient import TestClient
import pytest

from app import config
from app.main import app
from app.realtime import ClientConnection, RealtimeManager
from app.security import rate_limiter, validate_production_config


def test_health_and_default_guilenor_seed():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        sess = client.get("/api/sessions/guilenor")
        assert sess.status_code == 200
        body = sess.json()
        assert body["id"] == "guilenor"
        assert body["state"]["theme"] in {"lava", "dark-fantasy", "parchment"}
        assert isinstance(body["state"]["maps"], list)
        assert isinstance(body["state"]["boardTokens"], list)
        assert isinstance(body["state"]["turnOrder"], list)


def test_create_update_and_delete_campaign():
    with TestClient(app) as client:
        created = client.post("/api/sessions", json={"name": "Cavernas de Basalto"})
        assert created.status_code == 201
        session_id = created.json()["id"]
        state = created.json()["state"]

        state["round"] = 4
        state["curtain"] = True
        updated = client.put(f"/api/sessions/{session_id}/state", json={"state": state})
        assert updated.status_code == 200
        assert updated.json()["state"]["round"] == 4
        assert updated.json()["state"]["curtain"] is True

        deleted = client.delete(f"/api/sessions/{session_id}")
        assert deleted.status_code == 204


def test_reject_invalid_campaign_state_payload():
    with TestClient(app) as client:
        bad = client.put(
            "/api/sessions/guilenor/state",
            json={"state": {"mode": "invalid-mode", "round": 0}},
        )
        assert bad.status_code == 422


def test_upload_image_and_reject_invalid_mime():
    with TestClient(app) as client:
        # 1x1 PNG valido
        png_bytes = (
            b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
            b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\x0aIDATx\x9cc\x00\x01"
            b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
        )
        ok = client.post(
            "/api/assets/upload",
            files={"file": ("goblin.png", png_bytes, "image/png")},
            data={"category": "monster"},
        )
        assert ok.status_code == 201
        assert ok.json()["url"].startswith("/uploads/")
        assert ok.json()["category"] == "monster"

        bad = client.post(
            "/api/assets/upload",
            files={"file": ("hack.txt", b"hello", "text/plain")},
            data={"category": "token"},
        )
        assert bad.status_code == 400

        spoofed = client.post(
            "/api/assets/upload",
            files={"file": ("fake.png", b"<html><script>alert(1)</script></html>", "image/png")},
            data={"category": "token"},
        )
        assert spoofed.status_code == 400


def test_security_headers_and_gm_key_enforcement(monkeypatch):
    rate_limiter.reset()
    monkeypatch.setattr(config, "GM_API_KEY", "segredo-mestre-123")
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.headers["x-content-type-options"] == "nosniff"
        assert health.headers["x-frame-options"] == "SAMEORIGIN"

        unauthorized = client.post("/api/sessions", json={"name": "Sem Chave"})
        assert unauthorized.status_code == 401

        authorized = client.post(
            "/api/sessions",
            json={"name": "Com Chave"},
            headers={"X-GM-Key": "segredo-mestre-123"},
        )
        assert authorized.status_code == 201
        sid = authorized.json()["id"]
        client.delete(f"/api/sessions/{sid}", headers={"X-GM-Key": "segredo-mestre-123"})


def test_gm_cookie_login_logout_and_hidden_token_filter(monkeypatch):
    rate_limiter.reset()
    monkeypatch.setattr(config, "GM_API_KEY", "senha-do-mestre")
    with TestClient(app) as client:
        status_before = client.get("/api/auth/status").json()
        assert status_before == {"authRequired": True, "authenticated": False}

        wrong = client.post("/api/auth/login", json={"password": "errada"})
        assert wrong.status_code == 401

        ok = client.post("/api/auth/login", json={"password": "senha-do-mestre"})
        assert ok.status_code == 200
        assert ok.json()["authenticated"] is True

        # Mestre salva estado com 1 token visivel e 1 oculto (emboscada)
        state = {
            "theme": "lava",
            "mode": "combat",
            "boardTokens": [
                {"id": "t-heroi", "name": "Lyra", "hidden": False},
                {"id": "t-dragao", "name": "Dragão Oculto", "hidden": True},
            ],
            "turnOrder": [
                {"tokenId": "t-heroi", "init": 18},
                {"tokenId": "t-dragao", "init": 12},
            ],
        }
        put_res = client.put("/api/sessions/guilenor/state", json={"state": state})
        assert put_res.status_code == 200

        # Mestre vê ambos os tokens
        gm_view = client.get("/api/sessions/guilenor").json()["state"]
        assert len(gm_view["boardTokens"]) == 2

        # Após logout (visão de jogador), o token oculto é filtrado no servidor
        client.post("/api/auth/logout")
        player_view = client.get("/api/sessions/guilenor").json()["state"]
        assert [t["id"] for t in player_view["boardTokens"]] == ["t-heroi"]
        assert [e["tokenId"] for e in player_view["turnOrder"]] == ["t-heroi"]

        # Limpa estado para não interferir nos outros testes
        client.post("/api/sessions/guilenor/reset", headers={"X-GM-Key": "senha-do-mestre"})


def test_fail_closed_in_production_without_gm_key(monkeypatch):
    monkeypatch.setattr(config, "APP_ENV", "production")
    monkeypatch.setattr(config, "GM_API_KEY", "")
    with pytest.raises(RuntimeError):
        validate_production_config()


def test_websocket_realtime_sync_between_gm_and_player():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/guilenor?role=player") as player_ws:
            peer_msg = player_ws.receive_json()
            assert peer_msg["type"] == "PEER_STATUS"
            assert peer_msg["playersConnected"] >= 1

            init_sync = player_ws.receive_json()
            assert init_sync["type"] == "STATE_SYNC"

            with client.websocket_connect("/ws/guilenor?role=gm") as gm_ws:
                # Drena mensagem inicial do GM (PEER_STATUS)
                gm_ws.receive_json()
                # Player recebe atualizacao de PEER_STATUS quando GM entra
                player_ws.receive_json()

                # GM envia burst em tempo real
                gm_ws.send_json({"type": "BURST", "burstType": "fireball", "x": 50, "y": 50})
                relayed = player_ws.receive_json()
                assert relayed["type"] == "BURST"
                assert relayed["burstType"] == "fireball"


def test_broadcast_isolates_slow_websocket_client(monkeypatch):
    monkeypatch.setattr(config, "WS_SEND_TIMEOUT_SECONDS", 0.05)

    class SlowSocket:
        async def send_json(self, _payload):
            await asyncio.sleep(1.0)

    class FastSocket:
        def __init__(self):
            self.received = []

        async def send_json(self, payload):
            self.received.append(payload)

    async def scenario():
        mgr = RealtimeManager()
        slow = ClientConnection(websocket=SlowSocket(), role="player")
        fast = ClientConnection(websocket=FastSocket(), role="player")
        mgr._rooms["sala-teste"] = [slow, fast]

        await mgr.broadcast("sala-teste", {"type": "BURST", "burstType": "ping", "x": 10, "y": 20})
        assert any(m["type"] == "BURST" for m in fast.websocket.received)
        assert slow not in mgr._rooms["sala-teste"]
        assert fast in mgr._rooms["sala-teste"]

    asyncio.run(scenario())


def test_supabase_storage_upload_returns_public_url(monkeypatch):
    from app import storage

    captured = {}

    class FakeResponse:
        status_code = 200

    class FakeClient:
        def __init__(self, timeout=None):
            captured["timeout"] = timeout

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def post(self, url, content, headers):
            captured["url"] = url
            captured["content"] = content
            captured["headers"] = headers
            return FakeResponse()

    monkeypatch.setattr(config, "SUPABASE_URL", "https://proj.supabase.co")
    monkeypatch.setattr(config, "SUPABASE_SERVICE_ROLE_KEY", "service-role-secret")
    monkeypatch.setattr(config, "SUPABASE_STORAGE_BUCKET", "tabletop-assets")
    monkeypatch.setattr(storage.httpx, "Client", FakeClient)

    public_url = storage.store_uploaded_image("abc123.png", "map", "image/png", b"png-bytes")
    assert public_url == "https://proj.supabase.co/storage/v1/object/public/tabletop-assets/map/abc123.png"
    assert captured["url"] == "https://proj.supabase.co/storage/v1/object/tabletop-assets/map/abc123.png"
    assert captured["headers"]["Authorization"] == "Bearer service-role-secret"
    assert captured["content"] == b"png-bytes"


def test_supabase_url_normalization_strips_api_suffixes(monkeypatch):
    import importlib

    try:
        monkeypatch.setenv("SUPABASE_URL", "https://proj.supabase.co/rest/v1")
        assert importlib.reload(config).SUPABASE_URL == "https://proj.supabase.co"

        monkeypatch.setenv("SUPABASE_URL", "https://proj.supabase.co/rest/v1/storage/v1")
        assert importlib.reload(config).SUPABASE_URL == "https://proj.supabase.co"

        monkeypatch.setenv("SUPABASE_URL", "https://proj.supabase.co/storage/v1/")
        assert importlib.reload(config).SUPABASE_URL == "https://proj.supabase.co"

        monkeypatch.setenv("SUPABASE_URL", "https://proj.supabase.co")
        assert importlib.reload(config).SUPABASE_URL == "https://proj.supabase.co"
    finally:
        monkeypatch.undo()
        importlib.reload(config)


def test_campaign_state_roundtrip_preserves_drawings():
    with TestClient(app) as client:
        created = client.post("/api/sessions", json={"name": "Sessao de Desenho"})
        assert created.status_code == 201
        session_id = created.json()["id"]
        state = created.json()["state"]

        state["drawings"] = [
            {
                "id": "drw-1",
                "mapId": "map-1",
                "color": "#d4a656",
                "width": 5,
                "points": [[10.5, 12.25], [30, 40]],
            }
        ]
        updated = client.put(f"/api/sessions/{session_id}/state", json={"state": state})
        assert updated.status_code == 200

        fetched = client.get(f"/api/sessions/{session_id}")
        assert fetched.status_code == 200
        drawings = fetched.json()["state"]["drawings"]
        assert len(drawings) == 1
        assert drawings[0]["id"] == "drw-1"
        assert drawings[0]["points"] == [[10.5, 12.25], [30, 40]]

        client.delete(f"/api/sessions/{session_id}")


def test_websocket_draw_live_relayed_from_gm_to_player():
    with TestClient(app) as client:
        with client.websocket_connect("/ws/guilenor?role=gm") as gm_ws:
            with client.websocket_connect("/ws/guilenor?role=player") as player_ws:
                gm_ws.send_json(
                    {
                        "type": "DRAW_LIVE",
                        "phase": "start",
                        "stroke": {
                            "id": "drw-teste-1",
                            "mapId": None,
                            "color": "#d4a656",
                            "width": 5,
                            "points": [[10, 10]],
                        },
                    }
                )
                gm_ws.send_json({"type": "DRAW_LIVE", "phase": "point", "strokeId": "drw-teste-1", "point": [12, 12]})
                gm_ws.send_json({"type": "DRAW_LIVE", "phase": "end", "strokeId": "drw-teste-1"})

                recebidos = []
                for _ in range(10):
                    msg = player_ws.receive_json()
                    if msg.get("type") == "DRAW_LIVE":
                        recebidos.append(msg)
                    if len(recebidos) == 3:
                        break

                assert [m["phase"] for m in recebidos] == ["start", "point", "end"]
                assert recebidos[0]["stroke"]["id"] == "drw-teste-1"
                assert recebidos[1]["point"] == [12, 12]

                # Mensagens invalidas nao derrubam a conexao nem sao retransmitidas
                gm_ws.send_json({"type": "DRAW_LIVE", "phase": "invalida"})
                gm_ws.send_json({"type": "DRAW_LIVE", "phase": "end", "strokeId": "drw-teste-1"})
                msg = player_ws.receive_json()
                while msg.get("type") != "DRAW_LIVE":
                    msg = player_ws.receive_json()
                assert msg["phase"] == "end"


def test_delete_asset_by_url_removes_local_file(monkeypatch, tmp_path):
    monkeypatch.setattr(config, "UPLOAD_DIR", tmp_path)
    target = tmp_path / "abc123.png"
    target.write_bytes(b"png-bytes")

    with TestClient(app) as client:
        res = client.post("/api/assets/delete-by-url", json={"url": "/uploads/abc123.png"})
        assert res.status_code == 200
        assert res.json() == {"deleted": True}
        assert not target.exists()

        res = client.post("/api/assets/delete-by-url", json={"url": "https://cdn.example.com/x.png"})
        assert res.status_code == 200
        assert res.json() == {"deleted": False}

        res = client.post("/api/assets/delete-by-url", json={"url": "/uploads/..\\segredo.env"})
        assert res.json() == {"deleted": False}


def test_delete_stored_image_supabase_monta_url_e_headers(monkeypatch):
    from app import storage

    captured = {}

    class FakeResponse:
        status_code = 200

    class FakeClient:
        def __init__(self, timeout=None):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def delete(self, url, headers):
            captured["url"] = url
            captured["headers"] = headers
            return FakeResponse()

    monkeypatch.setattr(config, "SUPABASE_URL", "https://proj.supabase.co")
    monkeypatch.setattr(config, "SUPABASE_SERVICE_ROLE_KEY", "service-role-secret")
    monkeypatch.setattr(config, "SUPABASE_STORAGE_BUCKET", "tabletop-assets")
    monkeypatch.setattr(storage.httpx, "Client", FakeClient)

    ok = storage.delete_stored_image(
        "https://proj.supabase.co/storage/v1/object/public/tabletop-assets/map/abc.png"
    )
    assert ok is True
    assert captured["url"] == "https://proj.supabase.co/storage/v1/object/tabletop-assets/map/abc.png"
    assert captured["headers"]["Authorization"] == "Bearer service-role-secret"

    assert storage.delete_stored_image("https://outro-cdn.example.com/x.png") is False
