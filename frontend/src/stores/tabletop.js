import { defineStore } from 'pinia';
import { CURTAIN_SCENES, DEFAULT_SESSION_ID, createFallbackState } from '../constants.js';
import {
  buildBoardTokenFromLibrary,
  buildDuplicatedToken,
  isValidCampaignImport,
  normalizeCampaignState,
  removeBoardTokenFromState,
  removeMapFromState,
  removeSceneFromState,
  toggleConditionInList,
  tokensForMap
} from '../domain/campaign.js';
import {
  DRAW_COLORS,
  DRAW_WIDTHS,
  MAX_DRAWINGS,
  MAX_STROKE_POINTS,
  appendStrokePoint,
  buildStroke
} from '../domain/drawing.js';
import { snapCoordinates } from '../domain/grid.js';
import {
  advanceTurnState,
  moveTurnEntryState,
  removeTurnEntryState,
  sortTurnOrderByInit
} from '../domain/turnOrder.js';
import { api } from '../services/api.js';
import { optimizeImageForUpload } from '../services/imageOptimizer.js';
import { localPersistence } from '../services/localPersistence.js';
import { createRealtimeClient } from '../services/realtime.js';

const MAX_UNDO = 35;
const ASSET_CLEANUP_GRACE_MS = 10 * 60 * 1000; // janela para desfazer antes de apagar o arquivo
let nextBurstId = 1;

function clonePlain(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export const useTabletopStore = defineStore('tabletop', {
  state: () => ({
    sessionId: DEFAULT_SESSION_ID,
    backendOnline: false,
    authChecking: !import.meta.env.DEV,
    authError: '',
    authRequired: !import.meta.env.DEV,
    gmAuthenticated: import.meta.env.DEV,
    playersConnected: 0,
    data: createFallbackState(),
    bursts: [],
    turnAnnouncement: { visible: false, name: '' },
    toastMessage: '',
    pingMode: false,
    drawMode: false,
    drawTool: 'pen',
    drawColor: DRAW_COLORS[1].color,
    drawWidth: DRAW_WIDTHS[1].value,
    liveStroke: null,
    remoteStrokes: {},
    draggingTokenId: null,
    undoStack: [],
    _realtime: null,
    _saveTimer: null,
    _savePending: false,
    _saveSeq: 0,
    _announceTimer: null,
    _toastTimer: null,
    _burstTimers: new Map(),
    _pendingAssetCleanup: new Map(),
    _isPlayerOnly: false
  }),

  getters: {
    activeMap(state) {
      return state.data.maps.find((m) => m.id === state.data.activeMapId) || state.data.maps[0] || null;
    },
    activeScene(state) {
      return state.data.scenes.find((s) => s.id === state.data.activeSceneId) || state.data.scenes[0] || null;
    },
    selectedToken(state) {
      return state.data.boardTokens.find((t) => t.id === state.data.selectedTokenId) || null;
    },
    activeTurnToken(state) {
      const order = state.data.turnOrder;
      if (!order.length) return null;
      const entry = order[state.data.activeTurnIndex % order.length];
      return state.data.boardTokens.find((t) => t.id === entry?.tokenId) || null;
    },
    availableTurnTokens(state) {
      const inOrder = new Set(state.data.turnOrder.map((e) => e.tokenId));
      return tokensForMap(state.data.boardTokens, this.activeMap?.id ?? null)
        .filter((t) => !inOrder.has(t.id));
    },
    currentCurtain(state) {
      const idx = (state.data.curtainVariant || 0) % CURTAIN_SCENES.length;
      const scene = CURTAIN_SCENES[idx];
      const msgIdx = (state.data.curtainMsgIndex || 0) % scene.messages.length;
      return {
        index: idx,
        id: scene.id,
        title: scene.title,
        tag: scene.tag,
        message: scene.messages[msgIdx]
      };
    },
    canUndo(state) {
      return state.undoStack.length > 0;
    }
  },

  actions: {
    async init(sessionId = DEFAULT_SESSION_ID, isPlayerOnly = false) {
      this.dispose();
      this.sessionId = sessionId || DEFAULT_SESSION_ID;
      this._isPlayerOnly = isPlayerOnly;
      this.drawMode = false;
      this.liveStroke = null;
      this.remoteStrokes = {};

      if (!isPlayerOnly) {
        this.authChecking = true;
        this.authError = '';
        try {
          const auth = await api.getAuthStatus();
          this.backendOnline = true;
          this.authRequired = Boolean(auth.authRequired);
          this.gmAuthenticated = Boolean(auth.authenticated);
          if (this.authRequired && !this.gmAuthenticated) {
            return;
          }
        } catch {
          this.backendOnline = false;
          if (import.meta.env.DEV) {
            this.authRequired = false;
            this.gmAuthenticated = true;
          } else {
            this.authRequired = true;
            this.gmAuthenticated = false;
            this.authError = 'Não foi possível conectar ao servidor. Se estiver no plano gratuito, aguarde ~30s e tente novamente.';
            return;
          }
        } finally {
          this.authChecking = false;
        }
      }

      try {
        const session = await api.getSession(this.sessionId);
        this.data = normalizeCampaignState(session.state);
        this.backendOnline = true;
        localPersistence.save(this.sessionId, clonePlain(this.data));
      } catch {
        this.backendOnline = false;
        const cached = await localPersistence.load(this.sessionId);
        if (cached) {
          this.data = normalizeCampaignState(cached);
        }
      }

      this._realtime = createRealtimeClient({
        sessionId: this.sessionId,
        role: isPlayerOnly ? 'player' : 'gm',
        handlers: {
          onConnectionChange: (online) => {
            this.backendOnline = online;
          },
          onPeerStatus: (count) => {
            this.playersConnected = count;
          },
          onStateSync: (nextState, extraEvent) => {
            if (!isPlayerOnly && (this.draggingTokenId || this._savePending)) return;
            this.data = normalizeCampaignState(nextState);
            localPersistence.save(this.sessionId, clonePlain(this.data));
            if (extraEvent?.type === 'TURN_ANNOUNCE' && extraEvent.name) {
              this.showTurnAnnouncement(extraEvent.name);
            }
          },
          onTokenDrag: (tokenId, x, y, dragging) => {
            const tok = this.data.boardTokens.find((t) => t.id === tokenId);
            if (!tok) return;
            this.draggingTokenId = dragging ? tokenId : null;
            tok.x = x;
            tok.y = y;
          },
          onBurst: (burstType, x, y) => {
            this.pushLocalBurst(burstType, x, y);
          },
          onDrawLive: (msg) => {
            this.onRemoteDrawLive(msg);
          }
        }
      });
    },

    async loginGm(password) {
      const res = await api.loginGm(password);
      this.authRequired = Boolean(res.authRequired);
      this.gmAuthenticated = Boolean(res.authenticated);
      if (this.gmAuthenticated) {
        await this.init(this.sessionId, false);
      }
    },

    async logoutGm() {
      this.dispose();
      try {
        const res = await api.logoutGm();
        this.authRequired = Boolean(res.authRequired);
        this.gmAuthenticated = Boolean(res.authenticated);
      } catch {
        this.gmAuthenticated = !this.authRequired;
      }
    },

    dispose() {
      this._realtime?.close();
      this._realtime = null;
      this.liveStroke = null;
      this.remoteStrokes = {};
      clearTimeout(this._saveTimer);
      clearTimeout(this._announceTimer);
      clearTimeout(this._toastTimer);
      for (const timer of this._burstTimers.values()) {
        clearTimeout(timer);
      }
      this._burstTimers.clear();
      for (const timer of this._pendingAssetCleanup.values()) {
        clearTimeout(timer);
      }
      this._pendingAssetCleanup.clear();
    },

    notify(message) {
      this.toastMessage = message;
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        this.toastMessage = '';
      }, 3600);
    },

    _snap(rawX, rawY, size) {
      return snapCoordinates(rawX, rawY, size, {
        snapToGrid: this.data.snapToGrid,
        cols: this.data.gridCols,
        offsetX: this.data.gridOffsetX || 0,
        offsetY: this.data.gridOffsetY || 0
      });
    },

    _activateCurrentTurn() {
      const active = this.activeTurnToken;
      if (active) {
        this.data.selectedTokenId = active.id;
        if (!active.hidden) {
          const name = active.fullName || active.name;
          this.showTurnAnnouncement(name);
          this.syncState({ type: 'TURN_ANNOUNCE', name }, true);
          return;
        }
      }
      this.syncState(null, true);
    },

    _pushUndo() {
      this.undoStack.push(clonePlain(this.data));
      if (this.undoStack.length > MAX_UNDO) this.undoStack.shift();
    },

    undo() {
      if (!this.undoStack.length) return;
      this.data = this.undoStack.pop();
      this.syncState();
    },

    syncState(extraEvent = null, immediate = false) {
      if (this._isPlayerOnly) return;
      const snapshot = clonePlain(this.data);
      const seq = ++this._saveSeq;
      this._savePending = true;
      this._realtime?.send({ type: 'STATE_SYNC', state: snapshot, extraEvent });

      const persist = async () => {
        localPersistence.save(this.sessionId, snapshot);
        try {
          await api.saveSessionState(this.sessionId, snapshot, extraEvent);
          this.backendOnline = true;
        } catch (err) {
          if (!import.meta.env.DEV) {
            this.notify(err?.message || 'Erro ao salvar alterações no servidor.');
          }
        } finally {
          if (seq === this._saveSeq) {
            this._savePending = false;
          }
        }
      };

      clearTimeout(this._saveTimer);
      if (immediate) {
        persist();
      } else {
        this._saveTimer = setTimeout(persist, 260);
      }
    },

    pushLocalBurst(type, x, y) {
      const id = `burst-${nextBurstId++}`;
      this.bursts.push({ id, type, x, y });
      const timer = setTimeout(() => {
        this.bursts = this.bursts.filter((b) => b.id !== id);
        this._burstTimers.delete(id);
      }, 1250);
      this._burstTimers.set(id, timer);
    },

    triggerBurst(type, x, y) {
      this.pushLocalBurst(type, x, y);
      this._realtime?.send({ type: 'BURST', burstType: type, x, y });
    },

    showTurnAnnouncement(name) {
      this.turnAnnouncement = { visible: true, name };
      clearTimeout(this._announceTimer);
      this._announceTimer = setTimeout(() => {
        this.turnAnnouncement.visible = false;
      }, 2300);
    },

    setTheme(theme) {
      this.data.theme = theme;
      this.syncState();
    },

    toggleCurtain() {
      const opening = !this.data.curtain;
      this.data.curtain = opening;
      if (opening) {
        const count = this.data.curtainOpenCount || 0;
        this.data.curtainVariant = count % CURTAIN_SCENES.length;
        this.data.curtainMsgIndex = Math.floor(count / CURTAIN_SCENES.length);
        this.data.curtainOpenCount = count + 1;
      }
      this.syncState(null, true);
    },

    selectMap(mapId) {
      const map = this.data.maps.find((m) => m.id === mapId);
      if (!map) return;
      this._pushUndo();
      this.data.mode = 'combat';
      this.data.activeMapId = map.id;
      this.data.gridEnabled = Boolean(map.defaultGrid);
      if (map.defaultCols) this.data.gridCols = map.defaultCols;
      this.data.gridOffsetX = 0;
      this.data.gridOffsetY = 0;
      const selected = this.data.boardTokens.find((t) => t.id === this.data.selectedTokenId);
      if (selected?.mapId && selected.mapId !== map.id) {
        this.data.selectedTokenId = null;
      }
      this.syncState(null, true);
    },

    selectScene(sceneId) {
      const scene = this.data.scenes.find((s) => s.id === sceneId);
      if (!scene) return;
      this._pushUndo();
      this.data.mode = 'scene';
      this.data.activeSceneId = scene.id;
      this.syncState(null, true);
    },

    updateActiveScene(patch) {
      const scene = this.activeScene;
      if (!scene) return;
      Object.assign(scene, patch);
      this.syncState();
    },

    removeMap(mapId) {
      const map = this.data.maps.find((m) => m.id === mapId);
      this._pushUndo();
      if (!removeMapFromState(this.data, mapId)) {
        this.undoStack.pop();
        return;
      }
      this.syncState(null, true);
      this._releaseAssetIfOrphaned(map?.src);
    },

    removeScene(sceneId) {
      const scene = this.data.scenes.find((s) => s.id === sceneId);
      this._pushUndo();
      if (!removeSceneFromState(this.data, sceneId)) {
        this.undoStack.pop();
        return;
      }
      this.syncState(null, true);
      this._releaseAssetIfOrphaned(scene?.src);
    },

    removeLibraryToken(libId) {
      const libTok = this.data.libraryTokens.find((t) => t.id === libId);
      if (!libTok) return;
      this._pushUndo();
      this.data.libraryTokens = this.data.libraryTokens.filter((t) => t.id !== libId);
      this.syncState(null, true);
      this._releaseAssetIfOrphaned(libTok.src);
    },

    // Agenda a remocao do arquivo do Storage quando nada mais usa a imagem.
    // A exclusao so acontece apos um periodo de carencia e re-verifica as
    // referencias na hora: se o Mestre desfizer (Ctrl+Z) dentro da janela,
    // o item volta ao estado e o arquivo e preservado.
    _releaseAssetIfOrphaned(src) {
      if (typeof src !== 'string' || !src) return;
      if (!src.startsWith('/uploads/') && !src.startsWith('http')) return;
      if (this._pendingAssetCleanup.has(src)) return;
      const timer = setTimeout(() => {
        this._pendingAssetCleanup.delete(src);
        const stillUsed =
          this.data.maps.some((m) => m.src === src) ||
          this.data.scenes.some((s) => s.src === src) ||
          this.data.libraryTokens.some((t) => t.src === src) ||
          this.data.boardTokens.some((t) => t.src === src);
        if (!stillUsed) {
          api.deleteAssetByUrl(src).catch(() => {});
        }
      }, ASSET_CLEANUP_GRACE_MS);
      this._pendingAssetCleanup.set(src, timer);
    },

    importCampaignState(incomingState) {
      if (!isValidCampaignImport(incomingState)) {
        this.notify('Arquivo de backup inválido ou incompatível.');
        return false;
      }
      this._pushUndo();
      this.data = normalizeCampaignState(incomingState);
      this.syncState(null, true);
      this.notify('Campanha importada com sucesso.');
      return true;
    },

    updateGrid(patch) {
      Object.assign(this.data, patch);
      this.syncState();
    },

    togglePingMode(force = null) {
      const next = force === null ? !this.pingMode : Boolean(force);
      this.pingMode = next;
      if (next) this.toggleDrawMode(false);
    },

    toggleDrawMode(force = null) {
      const next = force === null ? !this.drawMode : Boolean(force);
      if (next === this.drawMode) return;
      this.drawMode = next;
      if (next) {
        this.pingMode = false;
      } else {
        this.cancelLiveStroke();
      }
    },

    setDrawTool(tool) {
      this.drawTool = tool === 'eraser' ? 'eraser' : 'pen';
    },

    setDrawColor(color) {
      this.drawColor = color;
      this.drawTool = 'pen';
    },

    setDrawWidth(width) {
      this.drawWidth = width;
    },

    beginStroke(x, y) {
      if (!this.drawMode || this.drawTool !== 'pen' || this._isPlayerOnly) return;
      if (this.liveStroke) this.finishStroke();
      const stroke = buildStroke({
        mapId: this.activeMap?.id ?? null,
        color: this.drawColor,
        width: this.drawWidth
      });
      if (!appendStrokePoint(stroke.points, x, y)) return;
      this.liveStroke = stroke;
      this._realtime?.send({ type: 'DRAW_LIVE', phase: 'start', stroke });
    },

    extendStroke(x, y) {
      const stroke = this.liveStroke;
      if (!stroke) return;
      const point = appendStrokePoint(stroke.points, x, y);
      if (!point) return;
      if (stroke.points.length >= MAX_STROKE_POINTS) {
        this.finishStroke();
        this.beginStroke(point[0], point[1]);
        return;
      }
      this._realtime?.send({ type: 'DRAW_LIVE', phase: 'point', strokeId: stroke.id, point });
    },

    finishStroke() {
      const stroke = this.liveStroke;
      if (!stroke) return;
      this.liveStroke = null;
      if (!stroke.points.length) {
        this._realtime?.send({ type: 'DRAW_LIVE', phase: 'end', strokeId: stroke.id });
        return;
      }
      this._pushUndo();
      if (!Array.isArray(this.data.drawings)) this.data.drawings = [];
      if (this.data.drawings.length >= MAX_DRAWINGS) this.data.drawings.shift();
      this.data.drawings.push(stroke);
      this.syncState(null, true);
      this._realtime?.send({ type: 'DRAW_LIVE', phase: 'end', strokeId: stroke.id });
    },

    cancelLiveStroke() {
      const stroke = this.liveStroke;
      if (!stroke) return;
      this.liveStroke = null;
      this._realtime?.send({ type: 'DRAW_LIVE', phase: 'end', strokeId: stroke.id });
    },

    eraseStroke(strokeId) {
      if (this._isPlayerOnly) return;
      const list = this.data.drawings;
      if (!Array.isArray(list) || !list.some((d) => d.id === strokeId)) return;
      this._pushUndo();
      this.data.drawings = list.filter((d) => d.id !== strokeId);
      this.syncState(null, true);
    },

    clearMapDrawings() {
      if (this._isPlayerOnly) return;
      const mapId = this.activeMap?.id ?? null;
      const list = Array.isArray(this.data.drawings) ? this.data.drawings : [];
      if (!list.some((d) => d.mapId === mapId)) return;
      this._pushUndo();
      this.data.drawings = list.filter((d) => d.mapId !== mapId);
      this.syncState(null, true);
      this.notify('Desenhos deste mapa foram apagados. Use Desfazer (Ctrl+Z) para recuperar.');
    },

    onRemoteDrawLive(msg) {
      if (msg.phase === 'start' && msg.stroke?.id) {
        this.remoteStrokes = { ...this.remoteStrokes, [msg.stroke.id]: msg.stroke };
      } else if (msg.phase === 'point' && msg.strokeId) {
        const stroke = this.remoteStrokes[msg.strokeId];
        if (stroke && Array.isArray(msg.point) && stroke.points.length < MAX_STROKE_POINTS) {
          stroke.points.push(msg.point);
        }
      } else if (msg.phase === 'end' && msg.strokeId) {
        const next = { ...this.remoteStrokes };
        delete next[msg.strokeId];
        this.remoteStrokes = next;
      }
    },

    selectToken(tokenId) {
      this.data.selectedTokenId = tokenId;
    },

    liveDragToken(tokenId, x, y, dragging) {
      const tok = this.data.boardTokens.find((t) => t.id === tokenId);
      if (!tok) return;
      this.draggingTokenId = dragging ? tokenId : null;
      tok.x = x;
      tok.y = y;
      this._realtime?.send({ type: 'TOKEN_DRAG', tokenId, x, y, dragging });
    },

    commitTokenPosition(tokenId, rawX, rawY) {
      const tok = this.data.boardTokens.find((t) => t.id === tokenId);
      if (!tok) return;
      this._pushUndo();
      this.draggingTokenId = null;
      const pos = this._snap(rawX, rawY, tok.size);
      tok.x = pos.x;
      tok.y = pos.y;
      this.syncState(null, true);
    },

    addTokenFromLibrary(libTok, dropCoords = null) {
      if (!libTok) return null;
      this._pushUndo();
      this.data.mode = 'combat';

      const rawX = dropCoords ? dropCoords.x : 48 + (Math.random() * 14 - 7);
      const rawY = dropCoords ? dropCoords.y : 48 + (Math.random() * 14 - 7);
      const pos = this._snap(rawX, rawY, libTok.defaultSize || 1);
      const newTok = buildBoardTokenFromLibrary(
        libTok,
        pos,
        this.data.boardTokens,
        this.activeMap?.id ?? null
      );

      this.data.boardTokens.push(newTok);
      this.data.selectedTokenId = newTok.id;
      this.syncState(null, true);
      this.triggerBurst('arcane', newTok.x, newTok.y);
      return newTok;
    },

    updateSelectedToken(patch) {
      const tok = this.selectedToken;
      if (!tok) return;
      this._pushUndo();

      if (typeof patch.fullName === 'string') {
        const clean = patch.fullName.trim() || 'Sem nome';
        tok.fullName = clean;
        tok.name = clean.split(',')[0].trim() || clean;
      }
      if (typeof patch.size === 'number') {
        tok.size = patch.size;
        const pos = this._snap(tok.x, tok.y, tok.size);
        tok.x = pos.x;
        tok.y = pos.y;
      }
      if (typeof patch.isMonster === 'boolean') tok.isMonster = patch.isMonster;
      if (typeof patch.hidden === 'boolean') tok.hidden = patch.hidden;
      if (typeof patch.border === 'string') tok.border = patch.border;
      if (typeof patch.borderStyle === 'string') tok.borderStyle = patch.borderStyle;

      this.syncState(null, true);
    },

    toggleCondition(condKey) {
      const tok = this.selectedToken;
      if (!tok) return;
      this._pushUndo();
      tok.vfx = toggleConditionInList(tok.vfx, condKey);
      this.syncState(null, true);
    },

    clearConditions() {
      const tok = this.selectedToken;
      if (!tok || !tok.vfx.length) return;
      this._pushUndo();
      tok.vfx = [];
      this.syncState(null, true);
    },

    duplicateSelectedToken() {
      const tok = this.selectedToken;
      if (!tok) return;
      this._pushUndo();
      const pos = this._snap(Math.min(92, tok.x + 5), Math.min(92, tok.y + 5), tok.size);
      const copy = buildDuplicatedToken(tok, pos, this.data.boardTokens);
      this.data.boardTokens.push(copy);
      this.data.selectedTokenId = copy.id;
      this.syncState(null, true);
      this.triggerBurst('arcane', copy.x, copy.y);
    },

    removeSelectedToken() {
      const tok = this.selectedToken;
      if (!tok) return;
      this._pushUndo();
      removeBoardTokenFromState(this.data, tok.id);
      this.syncState(null, true);
    },

    advanceTurn() {
      if (!this.data.turnOrder.length) return;
      this._pushUndo();
      const res = advanceTurnState(this.data.turnOrder, this.data.activeTurnIndex, this.data.round);
      this.data.activeTurnIndex = res.activeTurnIndex;
      this.data.round = res.round;
      this._activateCurrentTurn();
    },

    jumpToTurn(index) {
      if (index < 0 || index >= this.data.turnOrder.length) return;
      this.data.activeTurnIndex = index;
      this._activateCurrentTurn();
    },

    setInitiative(index, value) {
      const entry = this.data.turnOrder[index];
      if (!entry) return;
      entry.init = parseInt(value, 10) || 0;
      this.syncState();
    },

    moveTurnEntry(index, delta) {
      this._pushUndo();
      const res = moveTurnEntryState(this.data.turnOrder, this.data.activeTurnIndex, index, delta);
      this.data.turnOrder = res.turnOrder;
      this.data.activeTurnIndex = res.activeTurnIndex;
      this.syncState(null, true);
    },

    sortTurnOrder() {
      this._pushUndo();
      const res = sortTurnOrderByInit(this.data.turnOrder, this.data.activeTurnIndex);
      this.data.turnOrder = res.turnOrder;
      this.data.activeTurnIndex = res.activeTurnIndex;
      this.syncState(null, true);
    },

    removeTurnEntry(index) {
      this._pushUndo();
      const res = removeTurnEntryState(this.data.turnOrder, this.data.activeTurnIndex, index);
      this.data.turnOrder = res.turnOrder;
      this.data.activeTurnIndex = res.activeTurnIndex;
      this.syncState(null, true);
    },

    addToTurnOrder(tokenId, init = 12) {
      if (!tokenId || this.data.turnOrder.some((e) => e.tokenId === tokenId)) return;
      this._pushUndo();
      this.data.turnOrder.push({ tokenId, init });
      this.syncState(null, true);
    },

    resetRound() {
      this._pushUndo();
      this.data.round = 1;
      this.data.activeTurnIndex = 0;
      this.syncState(null, true);
    },

    async _resolveAssetSrc(file, fallbackDataUrl, category) {
      if (file) {
        try {
          const optimized = await optimizeImageForUpload(file, category);
          const uploaded = await api.uploadAsset(optimized, category);
          return uploaded.url;
        } catch (err) {
          if (!import.meta.env.DEV) {
            throw new Error(err?.message || 'Falha ao enviar imagem para o servidor.');
          }
        }
      }
      return fallbackDataUrl;
    },

    _appendAssetEntry({ src, name, category, border, borderStyle, defaultSize, indexOffset = 0 }) {
      const cleanName = (name || '').trim() || 'Nova Arte';
      const id = `custom-${Date.now()}-${indexOffset}-${Math.random().toString(36).slice(2, 6)}`;

      if (category === 'map') {
        this.data.maps.unshift({
          id,
          name: cleanName,
          subtitle: 'Importado do Canva / PC',
          src,
          defaultGrid: true,
          defaultCols: 18
        });
        this.data.mode = 'combat';
        this.data.activeMapId = id;
        this.data.gridEnabled = true;
        return 'maps';
      }

      if (category === 'scene') {
        this.data.scenes.unshift({
          id,
          name: cleanName,
          desc: 'Ilustração projetada em tela cheia para os jogadores.',
          src
        });
        this.data.mode = 'scene';
        this.data.activeSceneId = id;
        return 'scenes';
      }

      const isMonster = category === 'monster';
      const resolvedSize = typeof defaultSize === 'number' && defaultSize > 0 ? defaultSize : isMonster ? 2 : 1;
      const libTok = {
        id,
        name: cleanName,
        role: isMonster ? 'Monstro' : 'Herói / NPC',
        src,
        border: border || '#d4a656',
        borderStyle: isMonster ? 'classic' : borderStyle || 'classic',
        defaultSize: resolvedSize,
        isMonster
      };
      this.data.libraryTokens.unshift(libTok);
      return { tab: 'tokens', libTok };
    },

    async importAsset({ file, fallbackDataUrl, name, category, border, borderStyle, defaultSize }) {
      const src = await this._resolveAssetSrc(file, fallbackDataUrl, category);
      this._pushUndo();
      const res = this._appendAssetEntry({ src, name, category, border, borderStyle, defaultSize });
      if (typeof res === 'string') {
        this.syncState(null, true);
        return res;
      }
      this.addTokenFromLibrary(res.libTok);
      return 'tokens';
    },

    async importAssetsBatch(items, onProgress = null) {
      if (!Array.isArray(items) || !items.length) return 'scenes';
      const uploadedItems = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        onProgress?.(i + 1, items.length, item.name);
        const src = await this._resolveAssetSrc(item.file, item.fallbackDataUrl, item.category);
        uploadedItems.push({ ...item, src });
      }

      this._pushUndo();
      let lastTab = 'scenes';
      for (let i = 0; i < uploadedItems.length; i += 1) {
        const res = this._appendAssetEntry({ ...uploadedItems[i], indexOffset: i });
        lastTab = typeof res === 'string' ? res : res.tab;
      }
      this.syncState(null, true);
      return lastTab;
    },

    async resetCampaign() {
      this._pushUndo();
      await localPersistence.remove(this.sessionId);
      try {
        const fresh = await api.resetSession(this.sessionId);
        this.data = normalizeCampaignState(fresh.state);
      } catch {
        this.data = createFallbackState();
      }
      this.syncState(null, true);
    }
  }
});
