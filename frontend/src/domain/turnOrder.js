export function advanceTurnState(turnOrder, activeTurnIndex, round) {
  if (!turnOrder.length) return { activeTurnIndex: 0, round };
  const next = activeTurnIndex + 1;
  if (next >= turnOrder.length) return { activeTurnIndex: 0, round: round + 1 };
  return { activeTurnIndex: next, round };
}

export function moveTurnEntryState(turnOrder, activeTurnIndex, fromIdx, delta) {
  const toIdx = fromIdx + delta;
  if (fromIdx < 0 || fromIdx >= turnOrder.length || toIdx < 0 || toIdx >= turnOrder.length) {
    return { turnOrder, activeTurnIndex };
  }
  const next = turnOrder.slice();
  const [item] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, item);

  let nextActive = activeTurnIndex;
  if (activeTurnIndex === fromIdx) nextActive = toIdx;
  else if (fromIdx < activeTurnIndex && toIdx >= activeTurnIndex) nextActive = activeTurnIndex - 1;
  else if (fromIdx > activeTurnIndex && toIdx <= activeTurnIndex) nextActive = activeTurnIndex + 1;

  return { turnOrder: next, activeTurnIndex: nextActive };
}

export function removeTurnEntryState(turnOrder, activeTurnIndex, removeIdx) {
  if (removeIdx < 0 || removeIdx >= turnOrder.length) return { turnOrder, activeTurnIndex };
  const next = turnOrder.slice();
  next.splice(removeIdx, 1);
  if (!next.length) return { turnOrder: next, activeTurnIndex: 0 };

  let nextActive = activeTurnIndex;
  if (removeIdx < activeTurnIndex) nextActive = activeTurnIndex - 1;
  else if (nextActive >= next.length) nextActive = 0;

  return { turnOrder: next, activeTurnIndex: nextActive };
}

export function sortTurnOrderByInit(turnOrder, activeTurnIndex) {
  if (turnOrder.length <= 1) return { turnOrder, activeTurnIndex };
  const activeId = turnOrder[activeTurnIndex]?.tokenId ?? null;
  const next = turnOrder.slice().sort((a, b) => (b.init || 0) - (a.init || 0));
  const nextActive = activeId ? Math.max(0, next.findIndex((e) => e.tokenId === activeId)) : 0;
  return { turnOrder: next, activeTurnIndex: nextActive };
}
