/**
 * Camada de sincronizacao em tempo real:
 * - Usa WebSocket nativo do FastAPI (/ws/{sessionId}?role=gm|player) com reconexao automatica
 * - Mantem BroadcastChannel como fallback instantaneo no mesmo navegador (mesmo offline)
 */
export function createRealtimeClient({ sessionId, role, handlers }) {
  const channel = 'BroadcastChannel' in window
    ? new BroadcastChannel(`guilenor-vue-sync-${sessionId}`)
    : null;

  let socket = null;
  let closed = false;
  let reconnectTimer = null;

  function buildWsUrl() {
    const custom = import.meta.env.VITE_WS_URL;
    const qs = new URLSearchParams({ role }).toString();
    if (custom) {
      return `${custom.replace(/\/$/, '')}/ws/${encodeURIComponent(sessionId)}?${qs}`;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws/${encodeURIComponent(sessionId)}?${qs}`;
  }

  function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'STATE_SYNC' && msg.state) {
      handlers.onStateSync?.(msg.state, msg.extraEvent || null);
    } else if (msg.type === 'TOKEN_DRAG') {
      handlers.onTokenDrag?.(msg.tokenId, msg.x, msg.y, msg.dragging);
    } else if (msg.type === 'BURST') {
      handlers.onBurst?.(msg.burstType, msg.x, msg.y);
    } else if (msg.type === 'DRAW_LIVE') {
      handlers.onDrawLive?.(msg);
    } else if (msg.type === 'PEER_STATUS') {
      handlers.onPeerStatus?.(msg.playersConnected || 0);
    }
  }

  function connectWs() {
    if (closed) return;
    try {
      socket = new WebSocket(buildWsUrl());
      socket.onopen = () => {
        handlers.onConnectionChange?.(true);
      };
      socket.onmessage = (ev) => {
        try {
          handleMessage(JSON.parse(ev.data));
        } catch {
          // ignora frame invalido
        }
      };
      socket.onclose = () => {
        handlers.onConnectionChange?.(false);
        if (!closed) {
          reconnectTimer = setTimeout(connectWs, 2500);
        }
      };
      socket.onerror = () => {
        socket?.close();
      };
    } catch {
      handlers.onConnectionChange?.(false);
    }
  }

  if (channel) {
    channel.onmessage = (ev) => handleMessage(ev.data);
  }

  connectWs();

  function send(payload) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
    if (channel) {
      channel.postMessage(payload);
    }
  }

  return {
    send,
    close() {
      closed = true;
      clearTimeout(reconnectTimer);
      socket?.close();
      channel?.close();
    }
  };
}
