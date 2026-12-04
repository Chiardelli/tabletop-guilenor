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
  toggleConditionInList
} from '../src/domain/campaign.js';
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
