import { DEFAULT_ASPECT_RATIO } from '../constants.js';

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function computeGridMetrics(cols = 18, aspectRatio = DEFAULT_ASPECT_RATIO) {
  const safeCols = Math.max(6, cols || 18);
  const cellW = 100 / safeCols;
  const cellH = cellW * (aspectRatio || DEFAULT_ASPECT_RATIO);
  return { cellW, cellH };
}

export function computeGridStyle({ enabled, cols, opacity, offsetX = 0, offsetY = 0, theme = 'lava' }) {
  if (!enabled) {
    return { opacity: '0', backgroundImage: 'none' };
  }
  const { cellW, cellH } = computeGridMetrics(cols);
  const alpha = (clamp(opacity, 5, 100) / 100).toFixed(2);
  const lineColor = theme === 'lava'
    ? `rgba(255, 92, 72, ${alpha})`
    : theme === 'parchment'
      ? `rgba(255, 232, 180, ${alpha})`
      : `rgba(242, 206, 134, ${alpha})`;

  return {
    opacity: '1',
    backgroundSize: `${cellW}% ${cellH}%`,
    backgroundPosition: `${(offsetX / 100) * cellW}% ${(offsetY / 100) * cellH}%`,
    backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`
  };
}

export function getTokenDimensionsPct(sizeUnits, cols) {
  const { cellW, cellH } = computeGridMetrics(cols);
  const factor = (sizeUnits || 1) * 0.92;
  return { wPct: cellW * factor, hPct: cellH * factor };
}

export function snapCoordinates(xPct, yPct, sizeUnits, { snapToGrid = true, cols = 18, offsetX = 0, offsetY = 0 }) {
  const size = sizeUnits || 1;
  const { cellW, cellH } = computeGridMetrics(cols);
  const halfW = Math.min(45, (cellW * size) / 2);
  const halfH = Math.min(45, (cellH * size) / 2);

  if (!snapToGrid) {
    return { x: clamp(xPct, halfW, 100 - halfW), y: clamp(yPct, halfH, 100 - halfH) };
  }

  const shiftX = (offsetX / 100) * cellW;
  const shiftY = (offsetY / 100) * cellH;
  const isEven = Math.round(size) % 2 === 0 && Math.round(size) > 0;
  const col = isEven ? Math.round((xPct - shiftX) / cellW) : Math.floor((xPct - shiftX) / cellW) + 0.5;
  const row = isEven ? Math.round((yPct - shiftY) / cellH) : Math.floor((yPct - shiftY) / cellH) + 0.5;

  return {
    x: Number(clamp(col * cellW + shiftX, halfW, 100 - halfW).toFixed(2)),
    y: Number(clamp(row * cellH + shiftY, halfH, 100 - halfH).toFixed(2))
  };
}
