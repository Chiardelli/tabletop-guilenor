import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildBoardTokenFromLibrary,
  isValidCampaignImport,
  normalizeCampaignState,
  removeBoardTokenFromState,
  removeMapFromState,
  removeSceneFromState,
  sanitizeMediaSrc,
  toggleConditionInList,
  tokensForMap
} from '../src/domain/campaign.js';
import {
  MAX_STROKE_POINTS,
  appendStrokePoint,
  buildStrokePath,
  sanitizeDrawings,
  strokesForMap
} from '../src/domain/drawing.js';
import { computeGridMetrics, snapCoordinates } from '../src/domain/grid.js';
import {
  advanceTurnState,
  moveTurnEntryState,
  removeTurnEntryState,
  sortTurnOrderByInit
} from '../src/domain/turnOrder.js';

test('snapCoordinates snaps 1x1 tokens to cell center and 2x2 tokens to intersection', () => {
  const { cellW, cellH } = computeGridMetrics(10);
  const odd = snapCoordinates(cellW * 2.2, cellH * 1.1, 1, { snapToGrid: true, cols: 10 });
  assert.equal(odd.x, Number((2.5 * cellW).toFixed(2)));
  assert.equal(odd.y, Number((1.5 * cellH).toFixed(2)));

  const even = snapCoordinates(cellW * 2.2, cellH * 1.8, 2, { snapToGrid: true, cols: 10 });
  assert.equal(even.x, Number((2 * cellW).toFixed(2)));
  assert.equal(even.y, Number((2 * cellH).toFixed(2)));
});

test('turnOrder functions advance round, move entries preserving active turn, and sort by init', () => {
  const order = [
    { tokenId: 'a', init: 10 },
    { tokenId: 'b', init: 20 },
    { tokenId: 'c', init: 15 }
  ];

  const adv = advanceTurnState(order, 2, 1);
  assert.deepEqual(adv, { activeTurnIndex: 0, round: 2 });

  const moved = moveTurnEntryState(order, 1, 1, -1);
  assert.equal(moved.turnOrder[0].tokenId, 'b');
  assert.equal(moved.activeTurnIndex, 0);

  const sorted = sortTurnOrderByInit(order, 0);
  assert.deepEqual(sorted.turnOrder.map((e) => e.tokenId), ['b', 'c', 'a']);
  assert.equal(sorted.activeTurnIndex, 2);

  const removed = removeTurnEntryState(order, 2, 0);
  assert.equal(removed.activeTurnIndex, 1);
});

test('campaign domain normalizes state, validates imports, and removes entities cleanly', () => {
  const normalized = normalizeCampaignState({ state: { theme: 'parchment', maps: [{ id: 'm1' }] } });
  assert.equal(normalized.theme, 'parchment');
  assert.equal(normalized.maps.length, 1);
  assert.deepEqual(normalized.boardTokens, []);

  assert.equal(isValidCampaignImport({ maps: [] }), true);
  assert.equal(isValidCampaignImport({ foo: 'bar' }), false);

  const tok = buildBoardTokenFromLibrary(
    { id: 'lib-1', name: 'Goblin, Arqueiro', role: 'Monstro', src: 'x.png', defaultSize: 1 },
    { x: 50, y: 50 },
    [{ libId: 'lib-1', name: 'Goblin' }]
  );
  assert.equal(tok.name, 'Goblin #2');
  assert.equal(tok.isMonster, true);

  assert.deepEqual(toggleConditionInList(['cego'], 'caido'), ['cego', 'caido']);
  assert.deepEqual(toggleConditionInList(['cego', 'caido'], 'cego'), ['caido']);

  const state = normalizeCampaignState({
    activeMapId: 'm1',
    activeSceneId: 's1',
    mode: 'scene',
    selectedTokenId: 't1',
    activeTurnIndex: 0,
    maps: [{ id: 'm1' }],
    scenes: [{ id: 's1' }],
    boardTokens: [{ id: 't1' }],
    turnOrder: [{ tokenId: 't1', init: 12 }]
  });

  removeBoardTokenFromState(state, 't1');
  assert.equal(state.boardTokens.length, 0);
  assert.equal(state.turnOrder.length, 0);
  assert.equal(state.selectedTokenId, null);

  assert.equal(removeMapFromState(state, 'm1'), true);
  assert.equal(state.activeMapId, null);

  assert.equal(removeSceneFromState(state, 's1'), true);
  assert.equal(state.mode, 'combat');
});

test('sanitizeMediaSrc blocks unsafe schemes and preserves safe image sources', () => {
  assert.equal(sanitizeMediaSrc('/uploads/abc.png'), '/uploads/abc.png');
  assert.equal(sanitizeMediaSrc('https://cdn.example.com/map.webp'), 'https://cdn.example.com/map.webp');
  assert.equal(sanitizeMediaSrc('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(sanitizeMediaSrc('javascript:alert(1)'), '');
  assert.equal(sanitizeMediaSrc('data:image/svg+xml;base64,PHN2Zz4='), '');
  assert.equal(sanitizeMediaSrc('http://evil.example.com/tracker.png'), '');
});

test('drawing: appendStrokePoint filtra pontos proximos, arredonda e limita o traco', () => {
  const points = [];
  assert.deepEqual(appendStrokePoint(points, 10.123, 20.456), [10.12, 20.46]);
  assert.equal(appendStrokePoint(points, 10.13, 20.47), null);
  assert.deepEqual(appendStrokePoint(points, 12, 22), [12, 22]);
  assert.equal(points.length, 2);

  const cheio = Array.from({ length: MAX_STROKE_POINTS }, (_, i) => [i % 100, 0]);
  assert.equal(appendStrokePoint(cheio, 50, 50), null);
});

test('drawing: buildStrokePath gera path suavizado e trata casos degenerados', () => {
  assert.equal(buildStrokePath([]), '');
  assert.equal(buildStrokePath([[10, 10]]), 'M 10 10 L 10.01 10');

  const d = buildStrokePath([[0, 0], [10, 0], [10, 10], [20, 10]]);
  assert.ok(d.startsWith('M 0 0'));
  assert.ok(d.includes('Q 10 0 10 5'));
  assert.ok(d.endsWith('L 20 10'));
});

test('drawing: sanitizeDrawings descarta invalidos e clamp valores', () => {
  const limpo = sanitizeDrawings([
    { id: 'a', mapId: 'm1', color: '#fff', width: 99, points: [[-5, 120], [50, 50]] },
    { id: 'b', mapId: null, color: '#dc2626', width: 5, points: [] },
    { id: 'c', points: 'lixo' },
    null,
    { mapId: 'm1', points: [[1, 1]] }
  ]);
  assert.equal(limpo.length, 1);
  assert.deepEqual(limpo[0].points, [[0, 100], [50, 50]]);
  assert.equal(limpo[0].width, 20);
  assert.deepEqual(sanitizeDrawings('nao-array'), []);
});

test('drawing: estado normaliza drawings e remover mapa remove seus tracos', () => {
  const state = normalizeCampaignState({
    activeMapId: 'm1',
    maps: [{ id: 'm1' }, { id: 'm2' }],
    drawings: [
      { id: 'd1', mapId: 'm1', color: '#fff', width: 5, points: [[1, 1], [2, 2]] },
      { id: 'd2', mapId: 'm2', color: '#fff', width: 5, points: [[3, 3], [4, 4]] },
      { id: 'd3', mapId: null, color: '#fff', width: 5, points: [[5, 5]] }
    ]
  });
  assert.equal(state.drawings.length, 3);
  assert.equal(strokesForMap(state.drawings, 'm1').length, 1);
  assert.equal(strokesForMap(state.drawings, null).length, 1);

  removeMapFromState(state, 'm1');
  assert.deepEqual(state.drawings.map((d) => d.id), ['d2', 'd3']);
});

test('board tokens ficam vinculados ao mapa ativo e nao vazam entre mapas', () => {
  const tok = buildBoardTokenFromLibrary(
    { id: 'lib-1', name: 'Goblin', role: 'Monstro', src: 'x.png', defaultSize: 1 },
    { x: 50, y: 50 },
    [],
    'm1'
  );
  assert.equal(tok.mapId, 'm1');

  // Tokens legados (sem mapId) sao vinculados ao mapa ativo na normalizacao
  const state = normalizeCampaignState({
    activeMapId: 'm2',
    maps: [{ id: 'm1' }, { id: 'm2' }],
    selectedTokenId: 't1',
    activeTurnIndex: 1,
    boardTokens: [
      { id: 't1', src: 'a.png' },
      { id: 't2', src: 'b.png', mapId: 'm1' },
      { id: 't3', src: 'c.png', mapId: 'm2' }
    ],
    turnOrder: [
      { tokenId: 't2', init: 18 },
      { tokenId: 't1', init: 12 }
    ]
  });
  assert.equal(state.boardTokens.find((t) => t.id === 't1').mapId, 'm2');
  assert.equal(state.boardTokens.find((t) => t.id === 't2').mapId, 'm1');

  assert.deepEqual(tokensForMap(state.boardTokens, 'm1').map((t) => t.id), ['t2']);
  assert.deepEqual(tokensForMap(state.boardTokens, 'm2').map((t) => t.id), ['t1', 't3']);
  // Token sem mapId (mesa em branco) aparece em qualquer mapa
  assert.deepEqual(tokensForMap([{ id: 'tx' }], 'm1').map((t) => t.id), ['tx']);

  // Remover um mapa remove os tokens dele e limpa turnos/selecao
  removeMapFromState(state, 'm2');
  assert.deepEqual(state.boardTokens.map((t) => t.id), ['t2']);
  assert.deepEqual(state.turnOrder.map((e) => e.tokenId), ['t2']);
  assert.equal(state.activeTurnIndex, 0);
  assert.equal(state.selectedTokenId, null);
  assert.equal(state.activeMapId, 'm1');
});
