/**
 * Camada de desenho tatico sobre o mapa.
 * Coordenadas em percentual do palco (0-100), como os tokens — assim os
 * tracos ficam independentes de resolucao (monitor do Mestre, TV dos jogadores).
 * Cada traco pertence a um mapa (mapId) e e sincronizado no estado da sessao.
 */

export const DRAW_COLORS = [
  { color: '#f2ead9', label: 'Giz Claro' },
  { color: '#d4a656', label: 'Ouro Real' },
  { color: '#dc2626', label: 'Rubi Carmesim' },
  { color: '#3f9b5f', label: 'Esmeralda Silvestre' },
  { color: '#38bdf8', label: 'Safira Gélida' },
  { color: '#8b5cf6', label: 'Ametista Arcana' },
  { color: '#14171f', label: 'Tinta Negra' }
];

export const DRAW_WIDTHS = [
  { value: 2.5, label: 'Fino' },
  { value: 5, label: 'Médio' },
  { value: 9, label: 'Grosso' }
];

export const MAX_DRAWINGS = 1500;
export const MAX_STROKE_POINTS = 900;

// Distancia minima (em % do palco) entre pontos consecutivos: suaviza o traco
// e mantem o payload de sincronizacao pequeno.
const MIN_POINT_DIST = 0.22;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const round2 = (v) => Math.round(v * 100) / 100;

export function buildStroke({ mapId = null, color, width }) {
  return {
    id: `drw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mapId,
    color,
    width,
    points: []
  };
}

/**
 * Adiciona um ponto ao traco respeitando a distancia minima.
 * Retorna o ponto gravado ([x, y] arredondado) ou null se descartado.
 */
export function appendStrokePoint(points, x, y) {
  if (!Array.isArray(points) || points.length >= MAX_STROKE_POINTS) return null;
  const px = round2(clamp(x, 0, 100));
  const py = round2(clamp(y, 0, 100));
  const last = points[points.length - 1];
  if (last && Math.hypot(px - last[0], py - last[1]) < MIN_POINT_DIST) return null;
  points.push([px, py]);
  return [px, py];
}

/**
 * Converte os pontos em um path SVG suavizado (curvas quadraticas passando
 * pelos pontos medios), para tracos organicos em vez de polilinhas serrilhadas.
 */
export function buildStrokePath(points) {
  if (!Array.isArray(points) || !points.length) return '';
  const [x0, y0] = points[0];
  if (points.length === 1) {
    // Ponto unico: segmento infinitesimo para o linecap redondo desenhar um dot.
    return `M ${x0} ${y0} L ${x0 + 0.01} ${y0}`;
  }
  let d = `M ${x0} ${y0}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    d += ` Q ${x1} ${y1} ${round2((x1 + x2) / 2)} ${round2((y1 + y2) / 2)}`;
  }
  const [xn, yn] = points[points.length - 1];
  d += ` L ${xn} ${yn}`;
  return d;
}

function sanitizeStroke(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.id !== 'string' || !raw.id) return null;
  if (!Array.isArray(raw.points) || !raw.points.length) return null;

  const points = [];
  for (const pt of raw.points.slice(0, MAX_STROKE_POINTS)) {
    if (!Array.isArray(pt) || pt.length < 2) continue;
    const x = Number(pt[0]);
    const y = Number(pt[1]);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    points.push([round2(clamp(x, 0, 100)), round2(clamp(y, 0, 100))]);
  }
  if (!points.length) return null;

  return {
    id: raw.id.slice(0, 120),
    mapId: typeof raw.mapId === 'string' && raw.mapId ? raw.mapId.slice(0, 120) : null,
    color: typeof raw.color === 'string' && raw.color ? raw.color.slice(0, 32) : '#d4a656',
    width: Number.isFinite(Number(raw.width)) ? clamp(Number(raw.width), 1, 20) : 5,
    points
  };
}

export function sanitizeDrawings(list) {
  if (!Array.isArray(list)) return [];
  return list.slice(0, MAX_DRAWINGS).map(sanitizeStroke).filter(Boolean);
}

export function strokesForMap(drawings, mapId) {
  if (!Array.isArray(drawings)) return [];
  return drawings.filter((d) => d.mapId === mapId);
}
