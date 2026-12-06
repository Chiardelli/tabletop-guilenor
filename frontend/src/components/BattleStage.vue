<template>
  <div
    ref="stageRef"
    :class="[
      isGm ? 'gm-battle-stage' : 'battle-stage',
      {
        'ping-cursor': isGm && store.pingMode,
        'is-drop-target': isDropTarget,
        'draw-mode': drawActive,
        'draw-erase': drawActive && store.drawTool === 'eraser'
      }
    ]"
    @click="onStageClick"
    @pointerdown="onStagePointerDown"
    @contextmenu="onStageRightClick"
    @dragover="onDragOver"
    @dragleave="isDropTarget = false"
    @drop="onDrop"
  >
    <img
      v-if="store.activeMap"
      class="stage-map-img"
      :src="store.activeMap.src"
      :alt="store.activeMap.name"
      draggable="false"
    />
    <div v-else class="stage-blank-canvas" aria-hidden="true"></div>

    <div class="stage-grid-overlay" :style="gridStyle"></div>
    <div v-if="!isGm" class="stage-ambient-layer" aria-hidden="true"></div>

    <svg class="stage-draw-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g v-for="stroke in renderStrokes" :key="stroke.id">
        <path
          v-if="eraserActive"
          class="draw-hit"
          :d="stroke.d"
          vector-effect="non-scaling-stroke"
          @pointerdown="eraseStrokeById(stroke.id)"
          @pointerenter="onStrokePointerEnter(stroke.id)"
        />
        <path
          class="draw-stroke"
          :class="{ 'is-live': stroke.live }"
          :d="stroke.d"
          :stroke="stroke.color"
          :stroke-width="stroke.width"
          vector-effect="non-scaling-stroke"
        />
      </g>
    </svg>

    <div v-if="!store.activeMap && !visibleTokens.length" class="stage-empty-overlay">
      <div v-if="isGm" class="stage-empty-card">
        <span class="stage-empty-sigil"><SvgIcon name="map" size="xl" /></span>
        <h4>Mesa Tática Pronta</h4>
        <p>Importe seu primeiro mapa de combate ou cadastre tokens personalizados para iniciar a sessão.</p>
        <div class="stage-empty-actions">
          <button type="button" class="btn-primary-rpg" @click.stop="$emit('open-import', 'map')">
            <SvgIcon name="upload" size="xs" />
            <span>Importar Mapa</span>
          </button>
          <button type="button" class="mini-btn" @click.stop="$emit('open-import', 'token')">
            <SvgIcon name="sparkles" size="xs" />
            <span>Forjar Token</span>
          </button>
        </div>
      </div>

      <div v-else class="stage-empty-player">
        <span class="stage-empty-sigil"><SvgIcon name="sparkle-brand" size="xl" /></span>
        <h3>Terras de Guilenor</h3>
        <p>Aguardando o Mestre preparar o cenário...</p>
      </div>
    </div>

    <div class="stage-tokens-layer">
      <TokenItem
        v-for="tok in visibleTokens"
        :key="tok.id"
        :token="tok"
        :grid-cols="store.data.gridCols"
        :is-gm="isGm"
        :is-active-turn="store.data.mode === 'combat' && store.activeTurnToken?.id === tok.id"
        :is-selected="isGm && store.data.selectedTokenId === tok.id"
        :is-dragging="store.draggingTokenId === tok.id"
        @pointerdown-token="startTokenDrag"
      />
    </div>

    <div class="stage-bursts-layer">
      <div
        v-for="burst in store.bursts"
        :key="burst.id"
        class="vfx-burst"
        :class="burst.type"
        :style="{ left: `${burst.x}%`, top: `${burst.y}%` }"
      ></div>
    </div>

    <DrawingToolbar v-if="drawActive" />
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { tokensForMap } from '../domain/campaign.js';
import { buildStrokePath, strokesForMap } from '../domain/drawing.js';
import { clamp, computeGridStyle } from '../domain/grid.js';
import { useTabletopStore } from '../stores/tabletop.js';
import DrawingToolbar from './DrawingToolbar.vue';
import SvgIcon from './SvgIcon.vue';
import TokenItem from './TokenItem.vue';

const props = defineProps({
  isGm: { type: Boolean, default: false }
});

defineEmits(['open-import']);

const store = useTabletopStore();
const stageRef = ref(null);
const isDropTarget = ref(false);
const eraseDrag = ref(false);
let cleanupActiveDrag = null;
let cleanupActiveDraw = null;

onBeforeUnmount(() => {
  cleanupActiveDrag?.();
  cleanupActiveDraw?.();
});

const drawActive = computed(() => props.isGm && store.drawMode);
const eraserActive = computed(() => drawActive.value && store.drawTool === 'eraser');
const currentMapId = computed(() => store.activeMap?.id ?? null);

const renderStrokes = computed(() => {
  const committed = strokesForMap(store.data.drawings, currentMapId.value).map((s) => ({
    ...s,
    d: buildStrokePath(s.points)
  }));
  const committedIds = new Set(committed.map((s) => s.id));
  for (const remote of Object.values(store.remoteStrokes)) {
    if (remote.mapId === currentMapId.value && !committedIds.has(remote.id)) {
      committed.push({ ...remote, d: buildStrokePath(remote.points), live: true });
    }
  }
  const live = store.liveStroke;
  if (live && live.mapId === currentMapId.value && !committedIds.has(live.id)) {
    committed.push({ ...live, d: buildStrokePath(live.points), live: true });
  }
  return committed;
});

const visibleTokens = computed(() => {
  const onMap = tokensForMap(store.data.boardTokens, currentMapId.value);
  return props.isGm ? onMap : onMap.filter((t) => !t.hidden);
});

const gridStyle = computed(() =>
  computeGridStyle({
    enabled: store.data.gridEnabled,
    cols: store.data.gridCols,
    opacity: store.data.gridOpacity,
    offsetX: store.data.gridOffsetX || 0,
    offsetY: store.data.gridOffsetY || 0,
    theme: store.data.theme
  })
);

function coordsFromEvent(ev) {
  const rect = stageRef.value.getBoundingClientRect();
  return {
    x: clamp(((ev.clientX - rect.left) / rect.width) * 100, 2, 98),
    y: clamp(((ev.clientY - rect.top) / rect.height) * 100, 3, 97)
  };
}

function rawCoordsFromEvent(ev) {
  const rect = stageRef.value.getBoundingClientRect();
  return {
    x: clamp(((ev.clientX - rect.left) / rect.width) * 100, 0, 100),
    y: clamp(((ev.clientY - rect.top) / rect.height) * 100, 0, 100)
  };
}

function onStagePointerDown(ev) {
  if (!drawActive.value || ev.button !== 0) return;
  ev.preventDefault();

  if (eraserActive.value) {
    eraseDrag.value = true;
    const stopErase = () => {
      eraseDrag.value = false;
      window.removeEventListener('pointerup', stopErase);
      window.removeEventListener('pointercancel', stopErase);
      cleanupActiveDraw = null;
    };
    cleanupActiveDraw?.();
    cleanupActiveDraw = stopErase;
    window.addEventListener('pointerup', stopErase);
    window.addEventListener('pointercancel', stopErase);
    return;
  }

  const start = rawCoordsFromEvent(ev);
  store.beginStroke(start.x, start.y);

  const onMove = (moveEv) => {
    const pos = rawCoordsFromEvent(moveEv);
    store.extendStroke(pos.x, pos.y);
  };
  const cleanup = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    cleanupActiveDraw = null;
  };
  const onUp = () => {
    cleanup();
    store.finishStroke();
  };

  cleanupActiveDraw?.();
  cleanupActiveDraw = cleanup;
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

function eraseStrokeById(strokeId) {
  if (!eraserActive.value) return;
  store.eraseStroke(strokeId);
}

function onStrokePointerEnter(strokeId) {
  if (eraserActive.value && eraseDrag.value) {
    store.eraseStroke(strokeId);
  }
}

function onStageClick(ev) {
  if (!props.isGm || store.drawMode) return;
  if (!store.pingMode && !ev.shiftKey) return;
  const { x, y } = coordsFromEvent(ev);
  store.triggerBurst('ping', x, y);
}

function onStageRightClick(ev) {
  if (!props.isGm) return;
  ev.preventDefault();
  const { x, y } = coordsFromEvent(ev);
  store.triggerBurst('ping', x, y);
}

function startTokenDrag({ ev, token }) {
  if (ev.button === 2 || ev.shiftKey || store.pingMode || store.drawMode || ev.button !== 0) return;
  ev.stopPropagation();
  store.selectToken(token.id);

  const startX = ev.clientX;
  const startY = ev.clientY;
  let moved = false;
  let lastX = token.x;
  let lastY = token.y;
  let rafPending = false;

  const onMove = (moveEv) => {
    if (!moved) {
      if (Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY) < 4) return;
      moved = true;
    }
    const pos = coordsFromEvent(moveEv);
    lastX = pos.x;
    lastY = pos.y;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        store.liveDragToken(token.id, lastX, lastY, true);
      });
    }
  };

  const cleanup = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    cleanupActiveDrag = null;
  };

  const onUp = () => {
    cleanup();
    if (moved) {
      store.commitTokenPosition(token.id, lastX, lastY);
    }
  };

  cleanupActiveDrag?.();
  cleanupActiveDrag = cleanup;
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

function onDragOver(ev) {
  if (!props.isGm) return;
  if (!ev.dataTransfer?.types?.includes('application/x-guilenor-token')) return;
  ev.preventDefault();
  isDropTarget.value = true;
}

function onDrop(ev) {
  if (!props.isGm) return;
  isDropTarget.value = false;
  const libId = ev.dataTransfer?.getData('application/x-guilenor-token');
  if (!libId) return;
  ev.preventDefault();
  const libTok = store.data.libraryTokens.find((t) => t.id === libId);
  if (libTok) {
    store.addTokenFromLibrary(libTok, coordsFromEvent(ev));
  }
}
</script>
