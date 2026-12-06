import { createFallbackState } from '../constants.js';
import { sanitizeDrawings } from './drawing.js';
import { removeTurnEntryState } from './turnOrder.js';

const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i;

export function sanitizeMediaSrc(src) {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://localhost') || trimmed.startsWith('http://127.0.0.1')) {
    return trimmed;
  }
  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function sanitizeMediaList(list) {
  return list
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      ...item,
      src: sanitizeMediaSrc(item.src)
    }));
}

export function normalizeCampaignState(raw) {
  const base = createFallbackState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  const candidate = raw.state && typeof raw.state === 'object' && !Array.isArray(raw.state)
    ? raw.state
    : raw;

  const maps = Array.isArray(candidate.maps) ? sanitizeMediaList(candidate.maps) : base.maps;
  // Tokens antigos nao tinham mapId (eram globais): vincula ao mapa ativo
  // (ou ao primeiro mapa) para que cada cena passe a ter seus proprios tokens.
  const legacyMapId = maps.some((m) => m.id === candidate.activeMapId)
    ? candidate.activeMapId
    : maps[0]?.id ?? null;
  const boardTokens = (Array.isArray(candidate.boardTokens)
    ? sanitizeMediaList(candidate.boardTokens)
    : base.boardTokens
  ).map((t) => (t.mapId ? t : { ...t, mapId: legacyMapId }));

  return {
    ...base,
    ...candidate,
    maps,
    scenes: Array.isArray(candidate.scenes) ? sanitizeMediaList(candidate.scenes) : base.scenes,
    libraryTokens: Array.isArray(candidate.libraryTokens) ? sanitizeMediaList(candidate.libraryTokens) : base.libraryTokens,
    boardTokens,
    turnOrder: Array.isArray(candidate.turnOrder) ? candidate.turnOrder : base.turnOrder,
    drawings: Array.isArray(candidate.drawings) ? sanitizeDrawings(candidate.drawings) : base.drawings
  };
}

export function isValidCampaignImport(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const candidate = raw.state && typeof raw.state === 'object' ? raw.state : raw;
  return (
    Array.isArray(candidate.maps) ||
    Array.isArray(candidate.scenes) ||
    Array.isArray(candidate.libraryTokens) ||
    Array.isArray(candidate.boardTokens)
  );
}

export function buildBoardTokenFromLibrary(libTok, pos, existingTokens, mapId = null) {
  const countSame = existingTokens.filter((t) => t.libId === libTok.id).length;
  const suffix = countSame > 0 ? ` #${countSame + 1}` : '';
  const shortBase = libTok.name.split(',')[0].trim();

  return {
    id: `tok-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    libId: libTok.id,
    mapId,
    name: `${shortBase}${suffix}`,
    fullName: `${libTok.name}${suffix}`,
    src: libTok.src,
    border: libTok.border || '#d4a656',
    borderStyle: libTok.borderStyle || 'classic',
    x: pos.x,
    y: pos.y,
    size: libTok.defaultSize || 1,
    isMonster: Boolean(libTok.isMonster || libTok.role === 'Monstro' || libTok.role === 'Inimigo'),
    hidden: false,
    vfx: []
  };
}

export function buildDuplicatedToken(tok, pos, existingTokens) {
  const base = tok.name.replace(/\s+#\d+$/, '');
  const count = existingTokens.filter((t) => t.name.startsWith(base)).length;
  const fullBase = (tok.fullName || tok.name).replace(/\s+#\d+$/, '');

  return {
    ...JSON.parse(JSON.stringify(tok)),
    id: `tok-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    name: `${base} #${count + 1}`,
    fullName: `${fullBase} #${count + 1}`,
    x: pos.x,
    y: pos.y
  };
}

export function toggleConditionInList(vfxList, condKey) {
  return vfxList.includes(condKey)
    ? vfxList.filter((k) => k !== condKey)
    : [...vfxList, condKey];
}

// Tokens sem mapId (mesa em branco, sem mapa ativo) aparecem em qualquer mapa.
export function tokensForMap(boardTokens, mapId) {
  if (!Array.isArray(boardTokens)) return [];
  return boardTokens.filter((t) => t && (!t.mapId || t.mapId === mapId));
}

export function removeBoardTokenFromState(data, tokenId) {
  data.boardTokens = data.boardTokens.filter((t) => t.id !== tokenId);
  const turnIdx = data.turnOrder.findIndex((e) => e.tokenId === tokenId);
  if (turnIdx !== -1) {
    const res = removeTurnEntryState(data.turnOrder, data.activeTurnIndex, turnIdx);
    data.turnOrder = res.turnOrder;
    data.activeTurnIndex = res.activeTurnIndex;
  }
  if (data.selectedTokenId === tokenId) {
    data.selectedTokenId = data.boardTokens[0]?.id ?? null;
  }
}

export function removeMapFromState(data, mapId) {
  const existed = data.maps.some((m) => m.id === mapId);
  if (!existed) return false;
  data.maps = data.maps.filter((m) => m.id !== mapId);
  if (Array.isArray(data.drawings)) {
    data.drawings = data.drawings.filter((d) => d.mapId !== mapId);
  }
  const removedTokenIds = new Set(
    data.boardTokens.filter((t) => t.mapId === mapId).map((t) => t.id)
  );
  if (removedTokenIds.size) {
    data.boardTokens = data.boardTokens.filter((t) => !removedTokenIds.has(t.id));
    data.turnOrder = data.turnOrder.filter((e) => !removedTokenIds.has(e.tokenId));
    if (removedTokenIds.has(data.selectedTokenId)) {
      data.selectedTokenId = null;
    }
    if (data.activeTurnIndex >= data.turnOrder.length) {
      data.activeTurnIndex = Math.max(0, data.turnOrder.length - 1);
    }
  }
  if (data.activeMapId === mapId) {
    data.activeMapId = data.maps[0]?.id ?? null;
  }
  return true;
}

export function removeSceneFromState(data, sceneId) {
  const existed = data.scenes.some((s) => s.id === sceneId);
  if (!existed) return false;
  data.scenes = data.scenes.filter((s) => s.id !== sceneId);
  if (data.activeSceneId === sceneId) {
    data.activeSceneId = data.scenes[0]?.id ?? null;
  }
  if (!data.scenes.length && data.mode === 'scene') {
    data.mode = 'combat';
  }
  return true;
}
